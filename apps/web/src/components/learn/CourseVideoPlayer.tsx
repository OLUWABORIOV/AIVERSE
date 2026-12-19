"use client";

import { useEffect, useState } from "react";
import { Bell, ExternalLink, Lock, Play, PlayCircle, Radio } from "lucide-react";
import { LessonModule, LiveSessionInfo } from "@/lib/course-curriculum";

type PlayerTab = "youtube" | "protected" | "live";

interface CourseVideoPlayerProps {
  lesson: LessonModule;
  liveSession: LiveSessionInfo;
  verifiedPct: number;
  leaseIdentity?: string;
  loading: boolean;
  onStartLease: () => void;
  onTestSkip: () => void;
  onCompleteLesson: () => void;
}

export function CourseVideoPlayer({
  lesson,
  liveSession,
  verifiedPct,
  leaseIdentity,
  loading,
  onStartLease,
  onTestSkip,
  onCompleteLesson,
}: CourseVideoPlayerProps) {
  const [tab, setTab] = useState<PlayerTab>("youtube");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(false);
  }, [lesson.youtubeId]);

  return (
    <section className="glass-card p-4 sm:p-6">
      {/* Mode Switcher Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("youtube")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-bold transition ${
            tab === "youtube"
              ? "border-cobalt bg-cobalt text-white"
              : "border-stone bg-white/80 text-ink hover:border-cobalt"
          }`}
        >
          <PlayCircle className="h-3.5 w-3.5" />
          Prerecorded Class
        </button>
        <button
          type="button"
          onClick={() => setTab("live")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-bold transition ${
            tab === "live"
              ? "border-amberBrand bg-amberBrand text-navy"
              : "border-stone bg-white/80 text-ink hover:border-amberBrand"
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          Live Video Class
        </button>
        <button
          type="button"
          onClick={() => setTab("protected")}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-bold transition ${
            tab === "protected"
              ? "border-navy bg-navy text-white"
              : "border-stone bg-white/80 text-ink hover:border-navy"
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          Protected Stream
        </button>
      </div>

      {/* Tab 1: Prerecorded YouTube Class */}
      {tab === "youtube" && (
        <div>
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-stone bg-navy shadow-inner">
            {playing ? (
              <iframe
                src={`https://www.youtube.com/embed/${lesson.youtubeId}?rel=0&autoplay=1`}
                title={lesson.youtubeTitle}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full"
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`Play ${lesson.youtubeTitle}`}
                className="group relative h-full w-full cursor-pointer overflow-hidden text-left"
              >
                <img
                  src={`https://i.ytimg.com/vi/${lesson.youtubeId}/hqdefault.jpg`}
                  alt={lesson.youtubeTitle}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/25 to-navy/10 transition-opacity group-hover:via-navy/15" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/50 bg-cobalt/90 text-white shadow-[0_12px_32px_rgba(10,29,92,0.55)] backdrop-blur-md transition duration-200 group-hover:scale-105 group-hover:bg-amberBrand group-hover:text-navy">
                    <Play className="ml-0.5 h-7 w-7 fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-3 left-3 right-3 truncate rounded-lg bg-navy/70 px-3 py-1.5 text-[12px] font-bold text-white backdrop-blur-md">
                  Click to stream lesson &middot; {lesson.durationLabel}
                </span>
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-cobalt">
                {lesson.moduleLabel} &middot; {lesson.durationLabel} &middot; Prerecorded
              </span>
              <h2 className="mt-1 font-display text-[19px] font-extrabold text-ink">
                {lesson.title}
              </h2>
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${lesson.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone bg-white px-3 text-[12px] font-bold text-cobalt transition hover:border-cobalt"
            >
              Watch on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <p className="mt-2 text-[14px] leading-[1.65] text-muted">{lesson.summary}</p>

          <div className="mt-4 rounded-xl border border-cyanBrand/40 bg-iceTint/65 p-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-cobalt">
              Hands-On Practice Task
            </div>
            <p className="mt-1 text-[13px] font-medium text-ink">{lesson.practiceTask}</p>
          </div>
        </div>
      )}

      {/* Tab 2: Live Video Class */}
      {tab === "live" && (
        <div className="rounded-xl bg-gradient-to-br from-navy via-cobalt to-[#1C47BA] p-6 text-white sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-amberBrand px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-navy">
            <Bell className="h-3.5 w-3.5" />
            Reminder Enabled Ahead of Class
          </div>
          <h3 className="mt-4 font-display text-[22px] font-extrabold leading-tight">
            {liveSession.title}
          </h3>
          <p className="mt-2 text-[14px] text-white/80">
            {liveSession.dateLabel} &middot; {liveSession.duration} &middot; Hosted by{" "}
            <strong className="text-white">{liveSession.host}</strong>
          </p>
          <p className="mt-3 text-[13px] text-white/75">
            Notifications drop automatically on your Student Portal dashboard before every live
            clinic so you can prepare your questions and download the templates in advance.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={liveSession.meetingUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-btn-amber min-h-[44px]"
            >
              Join Live Video Class &rarr;
            </a>
          </div>
        </div>
      )}

      {/* Tab 3: Protected B2 Lease Stream (Anti-Skip Engine) */}
      {tab === "protected" && (
        <div className="rounded-xl bg-navy p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] uppercase tracking-[0.14em] text-cyanBrand">
            <span>Lesson 0{lesson.order} &middot; Protected Stream</span>
            <span className="rounded border border-cyanBrand/40 px-2 py-0.5 text-[11px] text-amberBrand">
              Guided Mode
            </span>
          </div>

          <div className="my-8 text-center">
            <p className="mx-auto max-w-md text-[14px] leading-[1.65] text-white/85">
              Start your signed lesson stream, watch at least 85%, and submit the check-in quiz to
              unlock the next lesson and verified certificate.
            </p>
            {leaseIdentity && (
              <p className="mt-3 text-[13px] font-semibold text-amberBrand">
                Video access ready for {leaseIdentity}.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[12px] text-white/75">
              <span>Verified Watch Progress</span>
              <span className="font-bold text-amberBrand">{verifiedPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyanBrand to-amberBrand transition-all duration-300"
                style={{ width: `${verifiedPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Progress Action Bar */}
      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
        <button disabled={loading} onClick={onStartLease} className="mt-btn-sm">
          Start Verified Stream
        </button>
        <button disabled={loading} onClick={onTestSkip} className="mt-btn-ghost">
          Test Skip Guard
        </button>
        <button disabled={loading} onClick={onCompleteLesson} className="mt-btn-sm">
          Mark Lesson Watched (90%)
        </button>
      </div>
    </section>
  );
}
