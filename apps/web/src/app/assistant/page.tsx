"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowLeft, RotateCcw, Send, Sparkles, Square } from "lucide-react";
import { getStarterPrompts } from "@/lib/ai-assistant";
import { ChatMessageView } from "@/components/chat/ChatMessageView";
import { useAiverseChat } from "@/components/chat/useAiverseChat";

const PROMPT_SUBTITLES: Record<string, string> = {
  "Recommend a free course for me": "Explore ₦0 tracks with downloadable study playbooks",
  "Tell me about the WhatsApp AI Chatbot course": "Step-by-step AI4Africa assistant build & guardrails",
  "When is the next live class?": "Check upcoming live clinics & Q&A schedules",
  "How do teachers earn 75%?": "Learn about instructor onboarding & Naira payouts",
};

export default function AssistantPage() {
  const {
    messages,
    input,
    setInput,
    streaming,
    errorMsg,
    sendMessage,
    stopStreaming,
    resetChat,
  } = useAiverseChat("/assistant");

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const starters = getStarterPrompts("/assistant");

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <main className="flex min-h-[calc(100vh-72px)] flex-col bg-bg">
      {/* Minimal Workspace Sub-Header */}
      <div className="border-b border-stone bg-white/90">
        <div className="mx-auto flex max-w-[820px] items-center justify-between gap-3 px-[5vw] py-3.5 md:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone bg-white text-ink transition hover:border-cobalt hover:text-cobalt"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-iceTint p-1.5">
                <img src="/brand/aiverse-mark.svg" alt="AIVERSE" className="h-full w-full" />
              </span>
              <div>
                <h1 className="flex items-center gap-1.5 font-display text-[15px] font-extrabold leading-tight text-ink">
                  <span>AIVERSE Assistant</span>
                  <Sparkles className="h-3.5 w-3.5 text-amberBrand" />
                </h1>
                <p className="text-[11px] font-semibold text-muted">
                  Your AI guide for courses, docs &amp; live clinics
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={resetChat}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 text-[12px] font-bold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Chat
              </button>
            )}
            <Link
              href="/courses"
              className="hidden min-h-[36px] items-center rounded-full bg-iceTint px-3.5 text-[12px] font-bold text-cobalt transition hover:bg-cobalt hover:text-white sm:inline-flex"
            >
              Courses
            </Link>
          </div>
        </div>
      </div>

      {/* Spacious Centered Reading Column */}
      <div className="mx-auto flex w-full max-w-[820px] flex-1 flex-col px-[5vw] py-8 md:px-6">
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col items-center py-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-stone bg-white p-3 shadow-sm">
              <img src="/brand/aiverse-mark.svg" alt="AIVERSE" className="h-full w-full" />
            </div>
            <h2 className="mt-5 font-display text-[26px] font-extrabold tracking-[-0.025em] text-ink sm:text-[32px]">
              How can I help you learn today?
            </h2>
            <p className="mt-2 max-w-lg text-[15px] leading-[1.6] text-muted">
              Get course recommendations, break down policy documents, check live clinic schedules,
              or ask about earning 75% as an AIVERSE instructor.
            </p>

            {/* 2x2 Spacious Prompt Cards */}
            <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
              {starters.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="group rounded-2xl border border-stone bg-white p-5 text-left shadow-[0_2px_10px_rgba(10,29,92,0.03)] transition hover:-translate-y-0.5 hover:border-cobalt/50 hover:shadow-md"
                >
                  <div className="text-[14px] font-extrabold text-ink group-hover:text-cobalt">
                    {prompt}
                  </div>
                  <div className="mt-1 text-[12.5px] text-muted">
                    {PROMPT_SUBTITLES[prompt] || "Ask the AIVERSE Assistant"}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-6">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone bg-white p-1.5">
                      <img src="/brand/aiverse-mark.svg" alt="AIVERSE" className="h-full w-full" />
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-3.5 ${
                      isUser
                        ? "bg-cobalt text-[15px] font-medium text-white shadow-sm"
                        : "border border-stone bg-white text-ink shadow-[0_2px_12px_rgba(10,29,92,0.04)]"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-[1.6]">{msg.content}</p>
                    ) : msg.content ? (
                      <ChatMessageView content={msg.content} size="full" />
                    ) : (
                      <span className="inline-flex items-center gap-2 py-0.5 text-[13px] font-medium text-muted">
                        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyanBrand" />
                        Thinking...
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {errorMsg && (
              <div className="rounded-xl border border-amberBrand/60 bg-amberBrand/15 px-4 py-3 text-[13px] font-semibold text-ink">
                {errorMsg}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Sticky Spacious Bottom Composer */}
      <div className="sticky bottom-0 border-t border-stone bg-white/95 backdrop-blur-md">
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-[820px] px-[5vw] py-4 md:px-6"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-stone bg-bg/70 py-2 pl-5 pr-2 transition focus-within:border-cobalt focus-within:bg-white focus-within:ring-2 focus-within:ring-cyanBrand/25">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about courses, AI guides, live clinics, or teaching..."
              maxLength={1500}
              className="w-full bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-muted/75"
            />
            {streaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                aria-label="Stop response"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amberBrand text-navy transition hover:opacity-90"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white transition hover:bg-navy disabled:bg-stone disabled:text-muted"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] font-medium text-muted">
            Never share BVN, NIN, OTPs, or passwords.
          </p>
        </form>
      </div>
    </main>
  );
}
