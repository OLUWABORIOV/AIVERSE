export interface Env {
  B2_ORIGIN_URL: string;
  MEDIA_HMAC_SECRET: string;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const uid = url.searchParams.get("uid") || "";
    const lid = url.searchParams.get("lid") || "";
    const exp = Number(url.searchParams.get("exp") || "0");
    const sig = url.searchParams.get("sig") || "";

    const nowSec = Math.floor(Date.now() / 1000);
    if (!uid || !lid || !sig || nowSec > exp) {
      return new Response("Playback lease expired or invalid", { status: 403 });
    }

    // Extract /v1/<sha256_hash> prefix from pathname
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 3 || parts[0] !== "v1") {
      return new Response("Invalid hashed media path", { status: 400 });
    }
    const objectPrefix = `/${parts[0]}/${parts[1]}`;
    const expected = await hmacSha256Hex(
      env.MEDIA_HMAC_SECRET,
      `${objectPrefix}:${uid}:${lid}:${exp}`
    );

    if (expected !== sig) {
      return new Response("HMAC signature mismatch", { status: 403 });
    }

    // Fetch from Backblaze B2 via Cloudflare Bandwidth Alliance ($0.00/GB egress)
    const upstreamUrl = `${env.B2_ORIGIN_URL.replace(/\/$/, "")}${url.pathname}`;
    const upstream = await fetch(upstreamUrl, { cf: { cacheTtl: 3600, cacheEverything: true } });

    const headers = new Headers(upstream.headers);
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Cache-Control", "private, max-age=300");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};