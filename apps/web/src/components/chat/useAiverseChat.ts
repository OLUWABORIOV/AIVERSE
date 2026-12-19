"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChatTurn } from "@/lib/ai-assistant";

export interface UiChatMessage extends ChatTurn {
  id: string;
}

const SESSION_KEY = "aiverse_chat_v1";

export function useAiverseChat(pathname: string) {
  const [messages, setMessages] = useState<UiChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  // Hydrate conversation from sessionStorage so Expand keeps context seamlessly
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UiChatMessage[];
        if (Array.isArray(parsed)) {
          setMessages(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, hydrated]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  const resetChat = useCallback(() => {
    stopStreaming();
    setMessages([]);
    setErrorMsg("");
    setInput("");
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [stopStreaming]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || streaming) return;

      setErrorMsg("");
      setInput("");

      const userMsg: UiChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: text,
      };
      const assistantId = `a-${Date.now() + 1}`;
      const nextHistory = [...messages, userMsg];

      setMessages([...nextHistory, { id: assistantId, role: "assistant", content: "" }]);
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pathname,
            messages: nextHistory.map(({ role, content }) => ({ role, content })),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errJson = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(errJson?.error || "Could not reach the assistant right now.");
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("Streaming response unavailable.");

        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
          );
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          const fallback =
            err instanceof Error ? err.message : "Something went wrong. Please try again.";
          setErrorMsg(fallback);
          setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
      }
    },
    [messages, pathname, streaming]
  );

  return {
    messages,
    input,
    setInput,
    streaming,
    errorMsg,
    sendMessage,
    stopStreaming,
    resetChat,
  };
}
