"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Radio, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export function Navbar() {
  const router = useRouter();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((res) => setApiOnline(res.ok))
      .catch(() => setApiOnline(false));

    async function syncSession() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) {
        setUserEmail(null);
        setUserRole(null);
        return;
      }
      setUserEmail(session.user.email ?? null);
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) {
          const me = await res.json();
          setUserRole(me.role);
        }
      } catch {
        setUserRole("learner");
      }
    }

    syncSession();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      syncSession();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUserEmail(null);
    setUserRole(null);
    router.push("/");
  }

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

        <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-700 md:flex">
          <Link href="/#courses" className="hover:text-sovereign">Courses</Link>
          <Link href="/learn/ai-chatbot-101" className="hover:text-sovereign">Locked Player</Link>
          <Link href="/teach" className="hover:text-sovereign">Teach on AIVERSE</Link>
          <Link href="/dashboard" className="hover:text-sovereign">Dashboard</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <span
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold lg:inline-flex ${
              apiOnline
                ? "bg-emerald-50 text-emerald-700"
                : apiOnline === false
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Radio className="h-3 w-3" />
            {apiOnline ? "FastAPI Live" : apiOnline === false ? "API Offline" : "Checking..."}
          </span>

          {userEmail ? (
            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <div className="text-xs font-bold text-ink">{userEmail}</div>
                <div className="font-mono text-[10px] uppercase text-cyber">
                  {userRole || "learner"}
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 px-3.5 text-xs font-bold text-ink hover:border-sovereign"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[42px] items-center rounded-lg bg-sovereign px-4 text-xs font-bold text-white hover:bg-cyber"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}