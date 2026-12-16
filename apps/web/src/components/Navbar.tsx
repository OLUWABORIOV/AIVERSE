"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const NAV_LINKS = [
  { href: "/#courses", label: "Courses", match: "/#courses" },
  { href: "/#workshops", label: "Workshops", match: "/#workshops" },
  { href: "/learn/ai-chatbot-101", label: "Try a Lesson", match: "/learn" },
  { href: "/teach", label: "Teach", match: "/teach" },
  { href: "/dashboard", label: "Dashboard", match: "/dashboard" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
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
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-obsidian/90 text-white backdrop-blur-xl print:hidden">
      <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyanAccent/35 bg-obsidianCard text-cyanAccent shadow-glowCyan">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              AIVERSE
            </span>
            <span className="rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-cyanAccent">
              AFRICA
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.match === "/learn"
                ? pathname.startsWith("/learn")
                : pathname === item.match;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative py-1 transition hover:text-white ${
                  isActive ? "font-semibold text-cyanAccent" : ""
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full bg-cyanAccent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {userEmail ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="max-w-[180px] truncate text-xs font-semibold text-white">
                  {userEmail}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-cyanAccent">
                  {(userRole || "learner").replace("_", " ")}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition hover:border-cyanAccent/40 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center rounded-full border border-white/15 px-4 text-xs font-semibold text-slate-200 transition hover:border-white/35 hover:text-white"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[40px] items-center rounded-full bg-cyanAccent px-4.5 px-5 text-xs font-bold text-obsidian transition hover:bg-white"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-obsidianElevated px-5 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.match === "/learn"
                  ? pathname.startsWith("/learn")
                  : pathname === item.match;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-sovereign/40 text-cyanAccent"
                      : "text-slate-200 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            {userEmail ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">{userEmail}</div>
                  <div className="font-mono text-[10px] uppercase text-cyanAccent">
                    {(userRole || "learner").replace("_", " ")}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 px-3.5 text-xs font-semibold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/15 text-xs font-semibold text-white"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-cyanAccent text-xs font-bold text-obsidian"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
