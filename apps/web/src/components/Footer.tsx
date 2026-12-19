"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  const hideFooter =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/learn") ||
    pathname === "/assistant" ||
    pathname === "/login" ||
    pathname === "/signup";

  if (hideFooter) {
    return null;
  }

  return (
    <footer className="bg-navy text-[13px] text-white/75 print:hidden">
      <div className="flex h-1 w-full" aria-hidden="true">
        <span className="h-full flex-1 bg-cobalt" />
        <span className="h-full w-1/4 bg-cyanBrand" />
        <span className="h-full w-1/6 bg-amberBrand" />
      </div>

      <div className="mx-auto max-w-[1160px] px-[5vw] py-10 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="AIVERSE Africa Home">
            <img
              src="/brand/aiverse-logo-dark.svg"
              alt="AIVERSE Africa"
              className="h-9 w-auto"
            />
          </Link>

          <nav className="flex flex-wrap gap-x-6 gap-y-1 text-[14px]" aria-label="Footer">
            <Link
              href="/courses"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              Courses
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              How It Works
            </Link>
            <Link
              href="/#testimonials"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              Testimonials
            </Link>
            <Link
              href="/teach"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              Teach
            </Link>
            <Link
              href="/app"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              Open App
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center text-white/85 transition hover:text-cyanBrand"
            >
              Student Login
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-[12px] text-white/60">
          <span>
            &copy; {new Date().getFullYear()} AIVERSE Africa &middot; Guided Lessons &middot; Live
            Online Classes &middot; Verified Certificates
          </span>
          <span>Lagos &middot; Nairobi &middot; Accra &middot; Kigali</span>
        </div>
      </div>
    </footer>
  );
}
