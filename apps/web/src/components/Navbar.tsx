"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { initialsFor } from "@/components/dashboard/types";

const MARKETING_LINKS = [
  { href: "/courses", label: "Courses", match: "/courses", icon: BookOpen },
  { href: "/#how-it-works", label: "How It Works", match: "/#how-it-works", icon: Compass },
  { href: "/#testimonials", label: "Testimonials", match: "/#testimonials", icon: Sparkles },
  { href: "/teach", label: "Teach", match: "/teach", icon: GraduationCap },
];

const APP_LINKS = [
  { href: "/dashboard", label: "Portal", match: "/dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "All Courses", match: "/courses", icon: BookOpen },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { email, fullName, avatarUrl, signOut } = useAppContext();
  const { theme, mounted, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const logoSrc =
    mounted && theme === "dark" ? "/brand/aiverse-logo-dark.svg" : "/brand/aiverse-logo-light.svg";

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
      <header className="glass-nav sticky top-0 z-50 h-[72px] text-ink print:hidden">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-[5vw] md:px-6">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="AIVERSE Africa Home">
            <img src={logoSrc} alt="AIVERSE Africa" className="h-9 w-auto" />
          </Link>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone bg-white text-ink transition hover:border-cobalt hover:text-cobalt"
            >
              {mounted && theme === "dark" ? (
                <Sun className="h-4 w-4 text-amberBrand" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center rounded-full border border-stone bg-white px-4 text-[13px] font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
            >
              &larr; Back to Website
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const navLinks = isAppRoute ? APP_LINKS : MARKETING_LINKS;

  return (
    <header className="glass-nav sticky top-0 z-50 h-[72px] text-ink print:hidden">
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
            <img src={logoSrc} alt="AIVERSE Africa" className="h-9 w-auto" />
          )}
        </Link>

        {/* Rounded-full floating pill capsule nav (sms.ai4africa.app style) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-stone/90 bg-white px-2 py-1.5 shadow-[0_2px_12px_rgba(10,29,92,0.06)] md:flex"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.match === "/learn"
                ? pathname.startsWith("/learn")
                : pathname === item.match;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition ${
                  isActive
                    ? "bg-iceTint font-bold text-cobalt"
                    : "font-medium text-muted hover:bg-bg hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Day mode" : "Night mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone bg-white text-ink transition hover:border-cobalt hover:text-cobalt"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4 text-amberBrand" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {email ? (
            <div className="flex items-center gap-2.5">
              {!isAppRoute ? (
                <Link
                  href="/app"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-cobalt px-5 text-[13px] font-bold text-white shadow-sm transition hover:bg-navy"
                >
                  Open App
                </Link>
              ) : (
                <Link
                  href="/dashboard?tab=profile"
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-white py-1 pl-1 pr-3.5 transition hover:border-cobalt"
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
              <button
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-stone bg-white px-4 text-[13px] font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-stone bg-white px-4 text-[13px] font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                Log in
              </Link>
              <Link
                href="/app"
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-cobalt px-5 text-[13px] font-bold text-white shadow-sm transition hover:bg-navy"
              >
                Open App
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone bg-white text-ink"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4 text-amberBrand" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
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
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-stone bg-white text-cobalt"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-stone bg-white px-[5vw] pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1 border-t border-line pt-3">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-full px-3.5 text-[14px] font-bold text-ink transition hover:bg-iceTint hover:text-cobalt"
                >
                  <Icon className="h-4 w-4 text-cobalt" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4">
            {email ? (
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-full bg-cobalt px-5 text-[13px] font-bold text-white"
                >
                  Open App
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-stone bg-white px-4 text-[13px] font-semibold text-ink"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-stone bg-white px-4 text-[13px] font-semibold text-ink"
                >
                  Log in
                </Link>
                <Link
                  href="/app"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-cobalt px-5 text-[13px] font-bold text-white"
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
