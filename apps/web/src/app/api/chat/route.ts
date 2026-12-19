import { NextRequest } from "next/server";
import {
  buildAiverseSystemPrompt,
  ChatTurn,
  generateGroundedLocalReply,
} from "@/lib/ai-assistant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lightweight per-IP rate limit (20 requests per 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function streamTextResponse(text: string): Response {
  const encoder = new TextEncoder();
  const words = text.split(/(\s+)/);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (let i = 0; i < words.length; i += 2) {
        const chunk = words.slice(i, i + 2).join("");
        controller.enqueue(encoder.encode(chunk));
        await new Promise((resolve) => setTimeout(resolve, 14));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Aiverse-Chat-Mode": "grounded-local",
    },
  });
}

function parseSseDeltaStream(
  upstream: Response,
  extractDelta: (json: Record<string, unknown>) => string | null,
  modeHeader: string
): Response {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body?.getReader();
      if (!reader) {
        controller.close();
        return;
      }
      let buffer = "";
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            try {
              const parsed = JSON.parse(payload) as Record<string, unknown>;
              const delta = extractDelta(parsed);
              if (delta) {
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // Ignore malformed partial SSE frame
            }
          }
        }
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Aiverse-Chat-Mode": modeHeader,
    },
  });
}

async function tryGeminiStream(
  apiKey: string,
  systemPrompt: string,
  messages: ChatTurn[]
): Promise<Response | null> {
  try {
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
        }),
      }
    );

    if (!res.ok || !res.body) return null;

    return parseSseDeltaStream(
      res,
      (json) => {
        const candidates = json.candidates as
          | Array<{ content?: { parts?: Array<{ text?: string }> } }>
          | undefined;
        return candidates?.[0]?.content?.parts?.[0]?.text ?? null;
      },
      "gemini-2.5-flash"
    );
  } catch {
    return null;
  }
}

async function tryOpenAiCompatibleStream(
  endpoint: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ChatTurn[],
  modeHeader: string
): Promise<Response | null> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.4,
        max_tokens: 700,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!res.ok || !res.body) return null;

    return parseSseDeltaStream(
      res,
      (json) => {
        const choices = json.choices as
          | Array<{ delta?: { content?: string } }>
          | undefined;
        return choices?.[0]?.delta?.content ?? null;
      },
      modeHeader
    );
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (!checkRateLimit(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many messages right now. Please wait a few minutes." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: { messages?: unknown; pathname?: unknown };
  try {
    body = (await req.json()) as { messages?: unknown; pathname?: unknown };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatTurn[] = rawMessages
    .slice(-10)
    .map((m): ChatTurn | null => {
      if (!m || typeof m !== "object") return null;
      const obj = m as { role?: unknown; content?: unknown };
      if (obj.role !== "user" && obj.role !== "assistant") return null;
      if (typeof obj.content !== "string") return null;
      const trimmed = obj.content.trim().slice(0, 1500);
      if (!trimmed) return null;
      return { role: obj.role, content: trimmed };
    })
    .filter((m): m is ChatTurn => m !== null);

  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: "Message cannot be empty." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const pathname = typeof body.pathname === "string" ? body.pathname.slice(0, 160) : "/";
  const systemPrompt = buildAiverseSystemPrompt(pathname);

  // 1. Prefer Google Gemini if GEMINI_API_KEY is configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const streamed = await tryGeminiStream(geminiKey, systemPrompt, messages);
    if (streamed) return streamed;
  }

  // 2. Vercel AI Gateway fallback if AI_GATEWAY_API_KEY is configured
  const gatewayKey = process.env.AI_GATEWAY_API_KEY;
  if (gatewayKey) {
    const streamed = await tryOpenAiCompatibleStream(
      "https://ai-gateway.vercel.sh/v1/chat/completions",
      gatewayKey,
      "google/gemini-2.5-flash",
      systemPrompt,
      messages,
      "vercel-ai-gateway"
    );
    if (streamed) return streamed;
  }

  // 3. OpenAI fallback if OPENAI_API_KEY is configured
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const streamed = await tryOpenAiCompatibleStream(
      "https://api.openai.com/v1/chat/completions",
      openAiKey,
      "gpt-4o-mini",
      systemPrompt,
      messages,
      "openai-gpt-4o-mini"
    );
    if (streamed) return streamed;
  }

  // 4. Built-in grounded AIVERSE knowledge fallback (works immediately with zero API keys!)
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  return streamTextResponse(generateGroundedLocalReply(lastUser, pathname));
}
