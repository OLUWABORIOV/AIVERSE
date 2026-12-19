"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { initialsFor } from "@/components/dashboard/types";

const MARKETING_LINKS = [
  { href: "/courses", label: "Courses", match: "/courses" },
  { href: "/learn/ai-governance-africa", label: "AI Governance", match: "/learn/ai-governance-africa" },
  { href: "/#how-it-works", label: "How It Works", match: "/#how-it-works" },
  { href: "/teach", label: "Teach", match: "/teach" },
];

const APP_LINKS = [
  { href: "/dashboard", label: "Portal", match: "/dashboard" },
  { href: "/courses", label: "All Courses", match: "/courses" },
  { href: "/learn/ai-governance-africa", label: "AI Governance", match: "/learn" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { email, fullName, avatarUrl, signOut } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAppRoute =
    pathname.startsWith("/dashboard") || pathname.startsWith("/learn") || pathname === "/app";
  const isAuthRoute = pathname === "/login" || pathname === "/signup";
  const isSplashRoute = pathname === "/app";

  if (isSplashRoute) return null;

  async function handleLogout() {
    await signOut();
    setMobileOpen(false);
    router.push("/");
  }

  const displayName = fullName || (email ? email.split("@")[0] : "Learner");
  const initials = initialsFor(fullName, email);

  if (isAuthRoute) {
    return (
      <header className="glass-nav sticky top-0 z-50 h-[68px] text-ink print:hidden">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-[5vw] md:px-6">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="AIVERSE Africa Home">
            <img src="/brand/aiverse-logo-light.svg" alt="AIVERSE Africa" className="h-9 w-auto" />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-ink transition hover:text-cobalt"
          >
            &larr; <span className="mt-u ml-1.5">Back to Website</span>
          </Link>
        </div>
      </header>
    );
  }

  const navLinks = isAppRoute ? APP_LINKS : MARKETING_LINKS;

  return (
    <header className="glass-nav sticky top-0 z-50 h-[68px] text-ink print:hidden">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-3 px-[5vw] md:px-6">
        <Link
          href={isAppRoute ? "/dashboard" : "/"}
          className="inline-flex shrink-0 items-center gap-2.5"
          onClick={() => setMobileOpen(false)}
          aria-label={isAppRoute ? "AIVERSE App Dashboard" : "AIVERSE Africa Home"}
        >
          {isAppRoute ? (
            <>
              <img src="/brand/aiverse-mark.svg" alt="AIVERSE" className="h-8 w-8" />
              <span className="text-[15px] font-extrabold tracking-[0.08em] text-cobalt">
                AIVERSE
              </span>
              <span className="rounded-full bg-iceTint px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-cobalt">
                APP
              </span>
            </>
          ) : (
            <img src="/brand/aiverse-logo-light.svg" alt="AIVERSE Africa" className="h-9 w-auto" />
          )}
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
                className={`inline-flex min-h-[44px] items-center text-[14px] transition hover:text-cobalt hover:shadow-[inset_0_-2px_0_#45B8EC] ${
                  isActive ? "mt-u font-bold text-cobalt" : "font-semibold text-ink"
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
              className="inline-flex min-h-[44px] items-center px-2 text-[13px] font-semibold text-muted hover:text-cobalt"
            >
              Website ↗
            </Link>
          )}

          {email ? (
            <div className="flex items-center gap-3">
              {!isAppRoute ? (
                <Link href="/app" className="mt-btn-sm">
                  Open App
                </Link>
              ) : (
                <Link
                  href="/dashboard?tab=profile"
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-white/85 py-1 pl-1 pr-3 transition hover:border-cobalt"
                >
                  <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-cobalt text-[11px] font-extrabold text-white">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="max-w-[120px] truncate text-[12px] font-bold text-ink">
                    {displayName}
                  </span>
                </Link>
              )}
              <button onClick={handleLogout} className="mt-btn-ghost min-h-[38px] px-3.5 text-[12px]">
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center px-2 text-[14px] font-semibold text-ink hover:text-cobalt"
              >
                <span className="mt-u">Log in</span>
              </Link>
              <Link href="/app" className="mt-btn-sm">
                Open App
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {email && (
            <Link
              href="/dashboard?tab=profile"
              aria-label="Profile photo"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-cobalt text-[12px] font-extrabold text-white"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-stone bg-white/90 text-cobalt"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-stone bg-white/95 px-[5vw] pb-5 pt-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col border-t border-line">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-line text-[14px] font-bold text-ink"
              >
                {item.label}
              </Link>
            ))}
            {isAppRoute && (
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-line text-[14px] font-semibold text-muted"
              >
                Website ↗
              </Link>
            )}
          </nav>

          <div className="mt-4">
            {email ? (
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="mt-btn-sm flex-1"
                >
                  Open App
                </Link>
                <button
                  onClick={handleLogout}
                  className="mt-btn-ghost min-h-[42px] px-4 text-[13px]"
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
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="mt-btn-sm"
                >
                  Open App
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
