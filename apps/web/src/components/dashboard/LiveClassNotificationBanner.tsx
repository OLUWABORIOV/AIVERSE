"use client";

import Link from "next/link";
import { Bell, Video, X } from "lucide-react";
import { UpcomingAlert } from "@/context/AppContext";

interface LiveClassNotificationBannerProps {
  alerts: UpcomingAlert[];
  onDismiss: (id: string) => void;
}

export function LiveClassNotificationBanner({
  alerts,
  onDismiss,
}: LiveClassNotificationBannerProps) {
  if (alerts.length === 0) return null;
  const top = alerts[0];

  return (
    <div className="mx-auto mt-5 max-w-[1200px] px-[5vw] md:px-6">
      <div className="relative overflow-hidden rounded-xl border border-cyanBrand/40 bg-gradient-to-r from-cobalt via-cobalt to-[#1945B8] px-4 py-3.5 text-white shadow-[0_12px_28px_rgba(18,51,156,0.18)] sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amberBrand text-navy shadow-sm">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cyanBrand/25 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-cyanBrand">
                  {top.countdownLabel}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                  Live Class Alert
                </span>
              </div>
              <p className="mt-1 text-[14px] font-bold leading-snug text-white">{top.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <a
              href={top.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amberBrand px-3.5 text-[12px] font-extrabold text-navy transition hover:bg-[#F0A629]"
            >
              <Video className="h-3.5 w-3.5" />
              Join Live
            </a>
            <Link
              href={`/learn/${top.courseSlug}`}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/35 px-3 text-[12px] font-semibold text-white transition hover:bg-white/15"
            >
              Prep Course
            </Link>
            <button
              type="button"
              onClick={() => onDismiss(top.id)}
              aria-label="Dismiss live class alert"
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
