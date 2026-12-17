"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const MARKETING_LINKS = [
  { href: "/courses", label: "Courses", match: "/courses" },
  { href: "/#how-it-works", label: "How It Works", match: "/#how-it-works" },
  { href: "/#testimonials", label: "Testimonials", match: "/#testimonials" },
  { href: "/teach", label: "Teach", match: "/teach" },
];

const APP_LINKS = [
  { href: "/dashboard", label: "Dashboard", match: "/dashboard" },
  { href: "/courses", label: "All Courses", match: "/courses" },
  { href: "/learn/ai-chatbot-101", label: "Try a Lesson", match: "/learn" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAppRoute = pathname.startsWith("/dashboard") || pathname.startsWith("/learn");
  const isAuthRoute = pathname === "/login" || pathname === "/signup";

  useEffect(() => {
    async function syncSession() {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) {
        setUserEmail(null);
        return;
      }
      setUserEmail(session.user.email ?? null);
      try {
        await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
      } catch {
        // Ignore transient network errors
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
    setMobileOpen(false);
    router.push("/");
  }

  if (isAuthRoute) {
    return (
      <header className="sticky top-0 z-50 h-[60px] border-b border-stone bg-[#EDEBE6]/95 text-ink backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-[5vw] md:px-6">
          <Link
            href="/"
            className="whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.22em] text-ink"
          >
            AIVERSE <span className="mt-u font-normal">AFRICA</span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-ink"
          >
            &larr; <span className="mt-u ml-1.5">Back to Website</span>
          </Link>
        </div>
      </header>
    );
  }

  const navLinks = isAppRoute ? APP_LINKS : MARKETING_LINKS;

  return (
    <header className="sticky top-0 z-50 h-[60px] border-b border-stone bg-[#EDEBE6]/95 text-ink backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-3 px-[5vw] md:px-6">
        <Link
          href={isAppRoute ? "/dashboard" : "/"}
          className="whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.22em] text-ink"
          onClick={() => setMobileOpen(false)}
        >
          AIVERSE{" "}
          <span className="mt-u font-normal">{isAppRoute ? "APP" : "AFRICA"}</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => {
            const isActive =
              item.match === "/learn"
                ? pathname.startsWith("/learn")
                : pathname === item.match;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex min-h-[44px] items-center text-[14px] transition hover:shadow-[inset_0_-2px_0_#FFE500] ${
                  isActive ? "mt-u font-medium text-ink" : "font-normal text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAppRoute && (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center px-2 text-[13px] font-medium text-muted hover:text-ink"
            >
              Website &nearr;
            </Link>
          )}

          {userEmail ? (
            <div className="flex items-center gap-3">
              {!isAppRoute ? (
                <Link href="/dashboard" className="mt-btn-sm">
                  Open App
                </Link>
              ) : (
                <span className="max-w-[180px] truncate text-[13px] font-medium text-muted">
                  {userEmail}
                </span>
              )}
              <button onClick={handleLogout} className="mt-btn-ghost min-h-[40px] px-4 text-[13px]">
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center px-2 text-[14px] font-medium text-ink"
              >
                <span className="mt-u">Log in</span>
              </Link>
              <Link href="/signup" className="mt-btn-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-[44px] w-[44px] items-center justify-center border border-stone bg-white text-ink md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-stone bg-bg px-[5vw] pb-5 pt-3 md:hidden">
          <nav className="flex flex-col border-t border-stone">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-stone text-[14px] font-medium text-ink"
              >
                {item.label}
              </Link>
            ))}
            {isAppRoute && (
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-stone text-[14px] font-medium text-muted"
              >
                Website &nearr;
              </Link>
            )}
          </nav>

          <div className="mt-4">
            {userEmail ? (
              <div className="flex items-center justify-between gap-3">
                {!isAppRoute ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="mt-btn-sm"
                  >
                    Open App
                  </Link>
                ) : (
                  <span className="truncate text-[13px] text-muted">{userEmail}</span>
                )}
                <button
                  onClick={handleLogout}
                  className="mt-btn-ghost min-h-[40px] px-4 text-[13px]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-btn-ghost"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="mt-btn-sm"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
