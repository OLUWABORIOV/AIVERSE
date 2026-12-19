"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";

export default function AppEntryPage() {
  const router = useRouter();
  const { refreshAll } = useAppContext();

  useEffect(() => {
    refreshAll();
    const timer = window.setTimeout(() => {
      router.replace("/dashboard");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [router, refreshAll]);

  return (
    <main className="relative flex min-h-[calc(100vh-68px)] items-center justify-center overflow-hidden bg-gradient-to-br from-navy via-cobalt to-[#1A4CC9] px-6 py-16">
      {/* Subtle 45-degree geometric corner accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] opacity-30"
        fill="none"
      >
        <polygon fill="#45B8EC" points="160,0 420,0 420,260 290,130" />
        <polygon fill="#E59819" points="280,0 420,0 420,140" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 360 360"
        className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] opacity-25"
        fill="none"
      >
        <polygon fill="#45B8EC" points="0,120 240,360 0,360" />
      </svg>

      <div className="relative flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/25 bg-white/15 px-8 py-12 text-center shadow-[0_24px_60px_rgba(10,29,92,0.38)] backdrop-blur-xl">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 shadow-[0_12px_30px_rgba(10,29,92,0.28)]">
          <img
            src="/brand/aiverse-mark.svg"
            alt="AIVERSE Africa"
            className="h-full w-full object-contain"
          />
        </div>

        <h1 className="mt-6 font-display text-[24px] font-extrabold tracking-[0.06em] text-white">
          AIVERSE
        </h1>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.3em] text-cyanBrand">
          AFRICA &middot; LEARNING APP
        </p>

        <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-white/20">
          <div className="animate-splash-bar h-full w-2/3 rounded-full bg-gradient-to-r from-cyanBrand via-white to-amberBrand" />
        </div>

        <p className="mt-4 text-[13px] font-medium text-white/80">
          Preparing your workspace &amp; live classes...
        </p>
      </div>
    </main>
  );
}
