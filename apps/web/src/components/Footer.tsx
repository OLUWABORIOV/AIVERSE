"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  const hideFooter =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/learn") ||
    pathname === "/login" ||
    pathname === "/signup";

  if (hideFooter) {
    return null;
  }

  return (
    <footer className="border-t border-line bg-bg text-[13px] text-muted print:hidden">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-8 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <Link
            href="/"
            className="text-[12px] font-semibold uppercase tracking-[0.22em] text-ink"
          >
            AIVERSE <span className="mt-u font-normal">AFRICA</span>
          </Link>

          <nav className="flex flex-wrap gap-x-6 gap-y-1 text-[14px]" aria-label="Footer">
            <Link href="/courses" className="inline-flex min-h-[44px] items-center hover:text-ink">
              Courses
            </Link>
            <Link
              href="/#how-it-works"
              className="inline-flex min-h-[44px] items-center hover:text-ink"
            >
              How It Works
            </Link>
            <Link
              href="/#testimonials"
              className="inline-flex min-h-[44px] items-center hover:text-ink"
            >
              Testimonials
            </Link>
            <Link href="/teach" className="inline-flex min-h-[44px] items-center hover:text-ink">
              Teach
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center hover:text-ink"
            >
              Open App
            </Link>
            <Link href="/login" className="inline-flex min-h-[44px] items-center hover:text-ink">
              Student Login
            </Link>
          </nav>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[12px]">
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
