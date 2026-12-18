"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { CourseItem, SAMPLE_COURSES, formatNaira } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";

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
  if (vertical === "business") return "/images/track-business-africa.jpg";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  if (vertical === "government") return "/images/workshop-africa-class.jpg";
  return "/images/track-students-africa.jpg";
}

export default function LockedPlayerPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const fallbackCourse = SAMPLE_COURSES.find((c) => c.slug === params.slug) || SAMPLE_COURSES[0];
  const [course, setCourse] = useState<CourseItem>(fallbackCourse);

  const [activeLesson, setActiveLesson] = useState<number>(1);
  const [progress, setProgress] = useState<ProgressResult | null>(null);
  const [lease, setLease] = useState<MediaLeaseResult | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [certPath, setCertPath] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const matchedSample = SAMPLE_COURSES.find((c) => c.slug === params.slug);
    if (matchedSample) setCourse(matchedSample);

    fetch(`${API_URL}/courses`)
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
          const validVertical = ([
            "student",
            "business",
            "government",
            "school",
            "kid",
          ].includes(found.vertical)
            ? found.vertical
            : "student") as CourseItem["vertical"];
          setCourse({
            slug: found.slug,
            title: found.title,
            vertical: validVertical,
            priceNgn: Math.round((found.price_kobo || 0) / 100),
            lessonsCount: matchedSample?.lessonsCount ?? 10,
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
              "Check-in Questions",
              "Completion Certificate",
            ],
          });
        }
      )
      .catch(() => {
        // Keep fallback course when offline
      });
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
          lesson_id: `lesson-0${activeLesson}`,
          content_sha256: course.sampleSha256,
        }),
      });
      if (res.status === 401) {
        setErrorMsg("Please sign in first to start this lesson video and save your progress.");
        return;
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setLease(await res.json());
    } catch {
      setErrorMsg("Could not load the lesson right now. Please try again in a moment.");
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
      setErrorMsg("Could not update your lesson progress right now. Please try again.");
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

  const lesson2Unlocked = Boolean(progress?.can_unlock_next_lesson);
  const verifiedPct = progress?.verified_pct ?? 0;

  return (
    <main className="min-h-[calc(100vh-60px)] bg-bg pb-16">
      {/* Header Band */}
      <section className="border-b border-stone bg-canvas">
        <div className="mx-auto max-w-[1200px] px-[5vw] py-7 md:px-6">
          <Link
            href="/courses"
            className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-medium text-ink"
          >
            <span aria-hidden="true">&larr;</span> All courses
          </Link>

          <div className="mt-2 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mt-tiny">
                {course.vertical} &middot; {course.creatorName} &middot;{" "}
                {formatNaira(course.priceNgn)}
              </p>
              <h1 className="mt-h2 mt-1.5">{course.title}</h1>
            </div>

            <div className="min-w-[260px] border border-line bg-white p-4">
              <div className="flex items-center justify-between text-[13px] font-semibold text-ink">
                <span>Lesson progress</span>
                <span>{verifiedPct}% watched</span>
              </div>
              <div className="mt-2.5 h-[3px] w-full bg-stone">
                <div
                  className="h-full bg-ink transition-all duration-300"
                  style={{ width: `${verifiedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-[5vw] pt-8 md:px-6">
        {errorMsg && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-ink bg-white px-5 py-3.5 text-[14px] font-medium text-ink">
            <span>{errorMsg}</span>
            {errorMsg.toLowerCase().includes("sign in") && (
              <Link href="/login" className="mt-u font-semibold text-ink">
                Go to Sign In &rarr;
              </Link>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Sequential Lesson Outline */}
          <aside className="mt-card p-5 lg:col-span-3 lg:self-start">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="mt-tiny">Course Outline</h2>
              <span className="text-[12px] text-mutedAlt">3 steps</span>
            </div>

            <div className="mt-4 space-y-3">
              <button
                onClick={() => setActiveLesson(1)}
                className={`w-full border p-3.5 text-left transition ${
                  activeLesson === 1
                    ? "border-ink bg-canvas"
                    : "border-line bg-white hover:border-ink"
                }`}
              >
                <div className="text-[14px] font-semibold text-ink">
                  {lesson2Unlocked ? "✓ " : ""}01. Core AI Foundations
                </div>
                <p className="mt-1 text-[13px] text-muted">
                  Lesson video + short check-in question
                </p>
              </button>

              <button
                disabled={!lesson2Unlocked}
                onClick={() => setActiveLesson(2)}
                className={`w-full border p-3.5 text-left transition ${
                  lesson2Unlocked
                    ? activeLesson === 2
                      ? "border-ink bg-accent/20"
                      : "border-ink bg-white hover:bg-canvas"
                    : "cursor-not-allowed border-line bg-bone opacity-75"
                }`}
              >
                <div className="text-[14px] font-semibold text-ink">
                  02. Putting It Into Practice
                </div>
                <p className="mt-1 text-[13px] text-muted">
                  {lesson2Unlocked
                    ? "Unlocked — click to open"
                    : "Unlocks after Lesson 01"}
                </p>
              </button>

              <div
                className={`border p-3.5 ${
                  lesson2Unlocked ? "border-ink bg-white" : "border-line bg-bone opacity-75"
                }`}
              >
                <div className="text-[14px] font-semibold text-ink">
                  03. Completion Certificate
                </div>
                {lesson2Unlocked ? (
                  <button
                    disabled={loading}
                    onClick={handleMintCertificate}
                    className="mt-btn-sm mt-3 w-full"
                  >
                    Get My Certificate &rarr;
                  </button>
                ) : (
                  <p className="mt-1 text-[13px] text-muted">
                    Available after completing all lessons
                  </p>
                )}
              </div>
            </div>
          </aside>

          {/* Center: Lesson Video Player */}
          <section className="mt-card p-5 lg:col-span-6">
            <div className="bg-ink p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] uppercase tracking-[0.14em] text-stone">
                <span>Lesson 0{activeLesson} &middot; Protected Video</span>
                <span className="border border-stone/40 px-2 py-0.5 text-[11px] text-accent">
                  Guided Mode
                </span>
              </div>

              <div className="my-10 text-center">
                <p className="mx-auto max-w-md text-[15px] leading-[1.6] text-bg">
                  {activeLesson === 1
                    ? "Start the lesson video below, watch at least 85%, and answer the check-in question to unlock Lesson 02."
                    : "Welcome to Lesson 02! You completed Lesson 01 and can now claim your completion certificate."}
                </p>
                {lease && (
                  <p className="mt-3 text-[13px] text-accent">
                    Video access ready for {lease.watermark_identity || "your account"}.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px] text-stone">
                  <span>Progress</span>
                  <span className="text-accent">{verifiedPct}%</span>
                </div>
                <div className="h-[3px] w-full bg-white/20">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${verifiedPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                disabled={loading}
                onClick={requestPlaybackLease}
                className="mt-btn-sm"
              >
                1. Start Lesson Video
              </button>
              <button
                disabled={loading}
                onClick={() =>
                  runTelemetry(
                    [
                      { start_sec: 0, end_sec: 5 },
                      { start_sec: 595, end_sec: 600 },
                    ],
                    true
                  )
                }
                className="mt-btn-ghost"
              >
                2. Test Quick Skip
              </button>
              <button
                disabled={loading}
                onClick={() =>
                  runTelemetry(
                    [
                      { start_sec: 0, end_sec: 300 },
                      { start_sec: 290, end_sec: 540 },
                    ],
                    false
                  )
                }
                className="mt-btn-sm"
              >
                3. Complete Full Lesson (90%)
              </button>
            </div>

            {progress && !lesson2Unlocked && (
              <div className="mt-4 border border-stone bg-canvas p-3.5 text-[13px] text-bodyDark">
                Watched {progress.verified_pct}%.{" "}
                {progress.verified_pct < 85
                  ? "Watch at least 85% of the video before submitting your check-in answer."
                  : "Great — now submit the check-in question on the right to unlock Lesson 02."}
              </div>
            )}

            {certPath && (
              <div className="mt-3 border border-ink bg-accent/25 p-3.5 text-[14px] font-medium text-ink">
                Your certificate is ready!{" "}
                <Link href={certPath} className="mt-u font-semibold">
                  Open Verified Certificate &rarr;
                </Link>
              </div>
            )}
          </section>

          {/* Right: Check-In Question */}
          <aside className="mt-card p-5 lg:col-span-3 lg:self-start">
            <div className="border-b border-line pb-3">
              <h2 className="mt-tiny">Quick Check-In</h2>
            </div>

            {lesson2Unlocked && (
              <div className="mt-4 border border-ink bg-canvas p-3.5 text-[13px] text-ink">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Check className="h-4 w-4 shrink-0 text-ink" />
                  <span>Lesson 02 Unlocked</span>
                </div>
                <button
                  onClick={() => setActiveLesson(2)}
                  className="mt-btn-sm mt-3 w-full"
                >
                  Open Lesson 02 &rarr;
                </button>
              </div>
            )}

            <p className="mt-4 text-[14px] font-semibold leading-[1.45] text-ink">
              Why does AIVERSE check that you watched each lesson before unlocking the next one?
            </p>

            <div className="mt-4 space-y-2.5 text-[13px]">
              <label
                className={`flex cursor-pointer items-start gap-2.5 border p-3 transition ${
                  selectedAnswer === "correct"
                    ? "border-ink bg-canvas"
                    : "border-line bg-white hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name="q1"
                  value="correct"
                  checked={selectedAnswer === "correct"}
                  onChange={() => setSelectedAnswer("correct")}
                  className="mt-0.5 accent-ink"
                />
                <span className="text-ink">
                  So learners build real understanding before earning a certificate
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-2.5 border p-3 transition ${
                  selectedAnswer === "wrong"
                    ? "border-ink bg-canvas"
                    : "border-line bg-white hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name="q1"
                  value="wrong"
                  checked={selectedAnswer === "wrong"}
                  onChange={() => setSelectedAnswer("wrong")}
                  className="mt-0.5 accent-ink"
                />
                <span className="text-ink">To speed up videos automatically</span>
              </label>
            </div>

            <button
              disabled={loading || selectedAnswer !== "correct"}
              onClick={() =>
                runTelemetry(
                  [
                    { start_sec: 0, end_sec: 300 },
                    { start_sec: 290, end_sec: 540 },
                  ],
                  true
                )
              }
              className="mt-btn mt-5 w-full"
            >
              Submit &amp; Unlock Lesson 02
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
