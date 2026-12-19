"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Maximize2, RotateCcw, Send, Sparkles, Square, X } from "lucide-react";
import { getPageLabel, getStarterPrompts } from "@/lib/ai-assistant";
import { ChatMessageView } from "./ChatMessageView";
import { useAiverseChat } from "./useAiverseChat";

export function AiverseChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const {
    messages,
    input,
    setInput,
    streaming,
    errorMsg,
    sendMessage,
    stopStreaming,
    resetChat,
  } = useAiverseChat(pathname);

  const isInApp = pathname.startsWith("/dashboard") || pathname.startsWith("/learn");
  const isHidden = pathname === "/app" || pathname === "/assistant";

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streaming, open]);

  if (isHidden) return null;

  const starterPrompts = getStarterPrompts(pathname).slice(0, 3);
  const pageLabel = getPageLabel(pathname);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <>
      {/* Floating Rounded-Full Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AIVERSE Assistant" : "Open AIVERSE Assistant"}
        className={`fixed right-4 z-40 inline-flex items-center gap-2 rounded-full bg-cobalt px-4 py-2.5 text-[13px] font-extrabold text-white shadow-[0_14px_32px_rgba(10,29,92,0.34)] ring-2 ring-white transition hover:bg-navy ${
          isInApp ? "bottom-20 lg:bottom-6 lg:right-6" : "bottom-5 md:bottom-6 md:right-6"
        }`}
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white p-1">
          <img src="/brand/aiverse-mark.svg" alt="" className="h-full w-full object-contain" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amberBrand ring-2 ring-white" />
        </span>
        <span>{open ? "Close" : "Ask AIVERSE"}</span>
      </button>

      {/* Spacious Compact Quick-Help Popup */}
      {open && (
        <div
          role="dialog"
          aria-label="AIVERSE Assistant"
          className={`fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-stone bg-white shadow-[0_24px_64px_rgba(10,29,92,0.28)] ${
            isInApp
              ? "bottom-36 left-3 right-3 h-[min(540px,calc(100vh-160px))] sm:left-auto sm:right-6 sm:w-[400px] lg:bottom-20 lg:h-[min(560px,calc(100vh-140px))]"
              : "bottom-20 left-3 right-3 h-[min(540px,calc(100vh-140px))] sm:left-auto sm:right-6 sm:w-[400px]"
          }`}
        >
          {/* Header with Expand to /assistant button */}
          <div className="flex items-center justify-between border-b border-line bg-navy px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white p-1">
                <img src="/brand/aiverse-mark.svg" alt="AIVERSE" className="h-full w-full" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[14px] font-extrabold leading-tight">
                  <span>AIVERSE Assistant</span>
                  <Sparkles className="h-3.5 w-3.5 text-amberBrand" />
                </div>
                <div className="truncate text-[11px] font-medium text-cyanBrand">
                  Helping on: {pageLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Link
                href="/assistant"
                onClick={() => setOpen(false)}
                title="Expand to full page"
                aria-label="Expand chat to full page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetChat}
                  title="New chat"
                  aria-label="Reset conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Roomy Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-bg p-5">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-line bg-white p-4 text-[13.5px] leading-[1.6] text-ink shadow-sm">
                  <p className="font-extrabold">Hi! How can I help?</p>
                  <p className="mt-1 text-muted">
                    Ask about courses, study guides, live clinics, or verified certificates.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                    Quick questions
                  </p>
                  <div className="flex flex-col gap-2">
                    {starterPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-xl border border-stone bg-white px-4 py-2.5 text-left text-[13px] font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                        isUser
                          ? "bg-cobalt text-[13.5px] font-medium text-white shadow-sm"
                          : "border border-line bg-white text-ink shadow-sm"
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-[1.55]">{msg.content}</p>
                      ) : msg.content ? (
                        <ChatMessageView
                          content={msg.content}
                          size="compact"
                          onNavigate={() => setOpen(false)}
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 py-0.5 text-[12px] font-medium text-muted">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-cyanBrand" />
                          Thinking...
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {errorMsg && (
              <div className="rounded-xl border border-amberBrand/60 bg-amberBrand/15 px-3.5 py-2.5 text-[12px] font-semibold text-ink">
                {errorMsg}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Spacious Input Bar */}
          <form onSubmit={handleSubmit} className="border-t border-line bg-white px-4 py-3">
            <div className="flex items-center gap-2 rounded-full border border-stone bg-bg/70 py-1.5 pl-4 pr-1.5 focus-within:border-cobalt focus-within:bg-white">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about AIVERSE..."
                maxLength={1500}
                className="w-full bg-transparent text-[13px] font-medium text-ink outline-none placeholder:text-muted/75"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop response"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amberBrand text-navy transition hover:opacity-90"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cobalt text-white transition hover:bg-navy disabled:bg-stone disabled:text-muted"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <p className="mt-2 text-center text-[10.5px] font-medium text-muted">
              Never share BVN, NIN, OTPs, or passwords.
            </p>
          </form>
        </div>
      )}
    </>
  );
}
