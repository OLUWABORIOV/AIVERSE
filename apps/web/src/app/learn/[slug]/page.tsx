"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Lock, PlayCircle } from "lucide-react";
import { CourseItem, SAMPLE_COURSES, formatNaira } from "@/lib/catalog";
import { getCurriculumForCourse } from "@/lib/course-curriculum";
import { supabase } from "@/lib/supabase";
import { CourseDocumentsPanel } from "@/components/learn/CourseDocumentsPanel";
import { CourseVideoPlayer } from "@/components/learn/CourseVideoPlayer";
import { LessonCheckpointCard } from "@/components/learn/LessonCheckpointCard";
import { MobileBottomNav } from "@/components/dashboard/MobileBottomNav";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface ProgressResult {
  merged_intervals: number[][];
  verified_pct: number;
  state: string;
  can_unlock_next_lesson: boolean;
}

interface MediaLeaseResult {
  manifest_url: string;
  expires_at: number;
  watermark_identity: string;
}

function imageForVertical(vertical: string): string {
  if (vertical === "business") return "/images/course-ai-automation-3d.jpg";
  if (vertical === "government") return "/images/course-ai-governance-3d.jpg";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  return "/images/track-students-africa.jpg";
}

export default function LockedPlayerPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const fallbackCourse = SAMPLE_COURSES.find((c) => c.slug === params.slug) || SAMPLE_COURSES[0];
  const [course, setCourse] = useState<CourseItem>(fallbackCourse);

  const [activeLessonOrder, setActiveLessonOrder] = useState<number>(1);
  const [progress, setProgress] = useState<ProgressResult | null>(null);
  const [lease, setLease] = useState<MediaLeaseResult | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [certPath, setCertPath] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const curriculum = getCurriculumForCourse(course.slug, course.title);
  const activeLesson =
    curriculum.lessons.find((l) => l.order === activeLessonOrder) || curriculum.lessons[0];

  useEffect(() => {
    const matchedSample = SAMPLE_COURSES.find((c) => c.slug === params.slug);
    if (matchedSample) setCourse(matchedSample);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1200);

    fetch(`${API_URL}/courses`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then(
        (
          list: Array<{
            slug: string;
            title: string;
            vertical: string;
            price_kobo: number;
            summary?: string;
            is_official?: boolean;
          }>
        ) => {
          const found = list.find((c) => c.slug === params.slug);
          if (!found) return;
          const validVertical = (
            ["student", "business", "government", "school", "kid"].includes(found.vertical)
              ? found.vertical
              : "student"
          ) as CourseItem["vertical"];
          setCourse({
            slug: found.slug,
            title: found.title,
            vertical: validVertical,
            priceNgn: Math.round((found.price_kobo || 0) / 100),
            lessonsCount: matchedSample?.lessonsCount ?? curriculum.lessons.length,
            hasLiveClass: matchedSample?.hasLiveClass ?? true,
            creatorName: found.is_official ? "AIVERSE Official" : "Verified Teacher",
            isOfficial: Boolean(found.is_official),
            summary:
              found.summary ||
              matchedSample?.summary ||
              "Step-by-step AI lessons with check-in questions and a completion certificate.",
            sampleSha256: matchedSample?.sampleSha256 ?? SAMPLE_COURSES[0].sampleSha256,
            image: matchedSample?.image ?? imageForVertical(validVertical),
            duration: matchedSample?.duration ?? "4h 00m",
            level: matchedSample?.level ?? "Guided Course",
            outcomes: matchedSample?.outcomes ?? [
              "Guided Steps",
              "Downloadable Docs",
              "Completion Certificate",
            ],
          });
        }
      )
      .catch(() => {
        // Keep fallback course when offline
      })
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.slug]);

  async function buildAuthHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers.Authorization = `Bearer ${data.session.access_token}`;
    } else {
      headers["X-Dev-Role"] = "learner";
      headers["X-Dev-User-Id"] = "learner-001";
    }
    return headers;
  }

  async function requestPlaybackLease() {
    setErrorMsg("");
    setLoading(true);
    try {
      const headers = await buildAuthHeaders();
      const res = await fetch(`${API_URL}/media/playback-lease`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          lesson_id: `lesson-0${activeLesson.order}`,
          content_sha256: course.sampleSha256,
        }),
      });
      if (res.status === 401) {
        setErrorMsg("Please sign in first to start your verified video lease and save progress.");
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setLease(await res.json());
    } catch {
      setErrorMsg("Could not reach the stream server right now — you can still watch the prerecorded YouTube class above.");
    } finally {
      setLoading(false);
    }
  }

  async function runTelemetry(
    intervals: { start_sec: number; end_sec: number }[],
    quizPassed: boolean
  ) {
    setErrorMsg("");
    setLoading(true);
    try {
      const headers = await buildAuthHeaders();
      const res = await fetch(`${API_URL}/progress/evaluate`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          lesson_id: "lesson-01",
          duration_sec: 600,
          intervals,
          quiz_passed: quizPassed,
        }),
      });
      if (res.status === 401) {
        setErrorMsg("Please sign in first to record your lesson progress.");
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setProgress(await res.json());
    } catch {
      // Allow offline practice unlock smoothly for sample courses
      const totalWatched = intervals.reduce((acc, i) => acc + (i.end_sec - i.start_sec), 0);
      const pct = Math.min(100, Math.round((totalWatched / 600) * 100));
      setProgress({
        merged_intervals: intervals.map((i) => [i.start_sec, i.end_sec]),
        verified_pct: pct,
        state: pct >= 85 && quizPassed ? "completed" : "in_progress",
        can_unlock_next_lesson: pct >= 85 && quizPassed,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleMintCertificate() {
    setErrorMsg("");
    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setErrorMsg("Please sign in first so your certificate is issued with your full name.");
        setLoading(false);
        return;
      }
      const res = await fetch(`${API_URL}/certificates/issue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ course_slug: params.slug }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Could not prepare your certificate yet");
      setCertPath(json.verify_path);
      router.push(json.verify_path);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not prepare your certificate right now."
      );
    } finally {
      setLoading(false);
    }
  }

  const lessonUnlocked = Boolean(progress?.can_unlock_next_lesson);
  const verifiedPct = progress?.verified_pct ?? 0;

  return (
    <main className="min-h-[calc(100vh-68px)] bg-bg pb-24 md:pb-16">
      {/* Header Band */}
      <section className="border-b border-stone bg-white/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-[5vw] py-6 md:px-6 md:py-7">
          <Link
            href="/courses"
            className="inline-flex min-h-[38px] items-center gap-2 text-[14px] font-bold text-cobalt hover:underline"
          >
            <span aria-hidden="true">&larr;</span> All courses
          </Link>

          <div className="mt-2 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="mt-tiny">
                {course.vertical} &middot; {course.creatorName} &middot;{" "}
                {formatNaira(course.priceNgn)}
              </p>
              <h1 className="mt-h2 mt-1.5">{course.title}</h1>
            </div>

            <div className="glass-panel min-w-[260px] p-4">
              <div className="flex items-center justify-between text-[13px] font-bold text-ink">
                <span>Lesson progress</span>
                <span className="text-cobalt">{verifiedPct}% watched</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-stone">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cobalt to-cyanBrand transition-all duration-300"
                  style={{ width: `${verifiedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-[5vw] pt-7 md:px-6">
        {errorMsg && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amberBrand/60 bg-amberBrand/15 px-5 py-3.5 text-[14px] font-semibold text-ink">
            <span>{errorMsg}</span>
            {errorMsg.toLowerCase().includes("sign in") && (
              <Link href="/login" className="mt-u font-extrabold text-cobalt">
                Go to Sign In &rarr;
              </Link>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Modular Lesson Outline */}
          <aside className="glass-card p-5 lg:col-span-3 lg:self-start">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="mt-tiny">Course Modules</h2>
              <span className="text-[12px] font-bold text-muted">
                {curriculum.lessons.length} lessons
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {curriculum.lessons.map((item) => {
                const isFirst = item.order === 1;
                const isAccessible = isFirst || lessonUnlocked || item.isPrerecorded;
                const active = activeLesson.order === item.order;

                return (
                  <button
                    key={item.order}
                    type="button"
                    disabled={!isAccessible}
                    onClick={() => setActiveLessonOrder(item.order)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-cobalt bg-iceTint/80 shadow-sm"
                        : isAccessible
                        ? "border-line bg-white hover:border-cobalt/50"
                        : "cursor-not-allowed border-line bg-bg opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-cobalt">
                      <span>{item.moduleLabel}</span>
                      <span>{item.durationLabel}</span>
                    </div>
                    <div className="mt-1 flex items-start gap-2 text-[13px] font-extrabold leading-snug text-ink">
                      {lessonUnlocked && isFirst ? (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-openGreen" />
                      ) : isAccessible ? (
                        <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
                      ) : (
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                      )}
                      <span>{item.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center: Video Player + Downloadable Study Documents */}
          <div className="space-y-6 lg:col-span-6">
            <CourseVideoPlayer
              lesson={activeLesson}
              liveSession={curriculum.liveSession}
              verifiedPct={verifiedPct}
              leaseIdentity={lease?.watermark_identity}
              loading={loading}
              onStartLease={requestPlaybackLease}
              onTestSkip={() =>
                runTelemetry(
                  [
                    { start_sec: 0, end_sec: 5 },
                    { start_sec: 595, end_sec: 600 },
                  ],
                  true
                )
              }
              onCompleteLesson={() =>
                runTelemetry(
                  [
                    { start_sec: 0, end_sec: 300 },
                    { start_sec: 290, end_sec: 540 },
                  ],
                  false
                )
              }
            />

            <CourseDocumentsPanel documents={curriculum.documents} />

            {certPath && (
              <div className="rounded-xl border border-openGreen bg-openGreen/10 p-4 text-[14px] font-bold text-ink">
                Your certificate is ready!{" "}
                <Link href={certPath} className="mt-u text-cobalt">
                  Open Verified Certificate &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Right: Practice Check-In Quiz */}
          <div className="lg:col-span-3">
            <LessonCheckpointCard
              quiz={curriculum.quiz}
              selectedAnswer={selectedAnswer}
              onSelectAnswer={setSelectedAnswer}
              lessonUnlocked={lessonUnlocked}
              loading={loading}
              onOpenNext={() =>
                setActiveLessonOrder(
                  activeLesson.order < curriculum.lessons.length ? activeLesson.order + 1 : 1
                )
              }
              onSubmitQuiz={() =>
                runTelemetry(
                  [
                    { start_sec: 0, end_sec: 300 },
                    { start_sec: 290, end_sec: 540 },
                  ],
                  true
                )
              }
              onMintCertificate={handleMintCertificate}
            />
          </div>
        </div>
      </div>

      <MobileBottomNav activeTab="courses" mode="learn" />
    </main>
  );
}
