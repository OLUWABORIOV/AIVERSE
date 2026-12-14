"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck, Radio } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export function Navbar() {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => setApiOnline(res.ok))
      .catch(() => setApiOnline(false));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian text-cyanAccent">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-sovereign">
              AIVERSE
            </span>
            <span className="ml-1.5 rounded-full bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-bold text-cyber">
              AFRICA
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-700 md:flex">
          <Link href="/#courses" className="hover:text-sovereign">Courses</Link>
          <Link href="/learn/ai-chatbot-101" className="hover:text-sovereign">Locked Player Demo</Link>
          <Link href="/dashboard" className="hover:text-sovereign">Tri-Role Dashboard</Link>
        </nav>

        <div className="flex items-center gap-3">
          <span
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold sm:inline-flex ${
              apiOnline
                ? "bg-emerald-50 text-emerald-700"
                : apiOnline === false
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Radio className="h-3 w-3" />
            {apiOnline ? "FastAPI Live" : apiOnline === false ? "API Offline" : "Checking API..."}
          </span>
          <Link
            href="/learn/ai-chatbot-101"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-sovereign px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyber"
          >
            Try Live Player
          </Link>
        </div>
      </div>
    </header>
  );
}
