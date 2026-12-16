"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  KeyRound,
  Lock,
  Play,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { SAMPLE_COURSES, formatNaira } from "@/lib/catalog";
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

export default function LockedPlayerPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const course = SAMPLE_COURSES.find((c) => c.slug === params.slug) || SAMPLE_COURSES[0];

  const [activeLesson, setActiveLesson] = useState<number>(1);
  const [progress, setProgress] = useState<ProgressResult | null>(null);
  const [lease, setLease] = useState<MediaLeaseResult | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [certPath, setCertPath] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function requestPlaybackLease() {
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/media/playback-lease`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Dev-Role": "learner",
          "X-Dev-User-Id": "learner-001",
        },
        body: JSON.stringify({
          lesson_id: `lesson-0${activeLesson}`,
          content_sha256: course.sampleSha256,
        }),
      });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      setLease(await res.json());
    } catch {
      setErrorMsg("Could not reach FastAPI at http://localhost:8000.");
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
      const res = await fetch(`${API_URL}/progress/evaluate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Dev-Role": "learner",
          "X-Dev-User-Id": "learner-001",
        },
        body: JSON.stringify({
          lesson_id: "lesson-01",
          duration_sec: 600,
          intervals,
          quiz_passed: quizPassed,
        }),
      });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      setProgress(await res.json());
    } catch {
      setErrorMsg("Could not reach FastAPI at http://localhost:8000.");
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
        setErrorMsg(
          "Sign in at /login first so your certificate is minted under your real Supabase profile!"
        );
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
      if (!res.ok) throw new Error(json.detail || "Could not mint certificate");
      setCertPath(json.verify_path);
      router.push(json.verify_path);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Certificate minting failed");
    } finally {
      setLoading(false);
    }
  }

  const lesson2Unlocked = Boolean(progress?.can_unlock_next_lesson);
  const verifiedPct = progress?.verified_pct ?? 0;

  return (
    <main className="min-h-[calc(100vh-74px)] bg-sand">
      {/* Dark Obsidian Studio Header Strip */}
      <section className="blueprint-grid border-b border-white/10 text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <Link
                href="/#courses"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-300 transition hover:text-cyanAccent"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Catalog
              </Link>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyanAccent">
                  {course.vertical} Track
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {course.creatorName} &bull; {formatNaira(course.priceNgn)}
                </span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                {course.title}
              </h1>
            </div>

            <div className="dark-glass min-w-[280px] rounded-2xl p-4">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="font-bold uppercase tracking-wider text-cyanAccent">
                  Anti-Skip Telemetry
                </span>
                <span className="text-slate-200">
                  {verifiedPct}% &bull; {progress ? progress.state : "unlocked"}
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyber to-cyanAccent transition-all duration-300"
                  style={{ width: `${verifiedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-5 py-8">
        {errorMsg && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700 shadow-card">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Clickable Sequential Locked Syllabus */}
          <aside className="rounded-3xl border border-stoneLine bg-parchment p-5 shadow-card lg:col-span-3 lg:self-start">
            <div className="flex items-center justify-between border-b border-stoneLine pb-3">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-sovereign">
                Sequential Syllabus
              </h2>
              <span className="font-mono text-[10px] font-semibold text-slate-500">
                3 Gates
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <button
                onClick={() => setActiveLesson(1)}
                className={`w-full rounded-2xl border p-3.5 text-left transition ${
                  activeLesson === 1
                    ? "border-sovereign bg-white shadow-card"
                    : "border-stoneLine bg-white/70 hover:border-cyber"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-espresso">
                  {lesson2Unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Play className="h-4 w-4 text-cyber" />
                  )}
                  01. Core AI Foundations
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  Video + Follow-Up Quiz (85% watch)
                </p>
              </button>

              <button
                disabled={!lesson2Unlocked}
                onClick={() => setActiveLesson(2)}
                className={`w-full rounded-2xl border p-3.5 text-left transition ${
                  lesson2Unlocked
                    ? activeLesson === 2
                      ? "border-emerald-600 bg-emerald-50 shadow-card"
                      : "border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50"
                    : "cursor-not-allowed border-stoneLine bg-sand/70 opacity-75"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-espresso">
                  {lesson2Unlocked ? (
                    <Unlock className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-400" />
                  )}
                  02. Deploying Your AI Agent
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {lesson2Unlocked ? "Unlocked! Click to open" : "Locked until Lesson 01 passes"}
                </p>
              </button>

              <div
                className={`rounded-2xl border p-3.5 ${
                  lesson2Unlocked
                    ? "border-sovereign/40 bg-white shadow-card"
                    : "border-stoneLine bg-sand/70 opacity-75"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-sovereign">
                  <Award className="h-4 w-4 text-cyber" />
                  03. Verified Auto-Certificate
                </div>
                {lesson2Unlocked ? (
                  <button
                    disabled={loading}
                    onClick={handleMintCertificate}
                    className="mt-3 w-full rounded-full bg-obsidian py-2.5 text-[11px] font-bold text-cyanAccent transition hover:bg-sovereign hover:text-white"
                  >
                    Mint SHA-256 Certificate &rarr;
                  </button>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Issued strictly after verification
                  </p>
                )}
              </div>
            </div>
          </aside>

          {/* Center: Dark Obsidian Video Theater + Backblaze Lease */}
          <section className="rounded-3xl border border-stoneLine bg-white p-5 shadow-card lg:col-span-6">
            <div className="blueprint-grid relative overflow-hidden rounded-2xl border border-white/10 p-6 text-white shadow-atelier">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-cyanAccent">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  LESSON 0{activeLesson} &bull; BACKBLAZE B2 HASHED HLS
                </span>
                <span className="rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-2.5 py-0.5 text-[10px]">
                  AES-128
                </span>
              </div>

              <div className="my-12 text-center">
                <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-mono text-[11px] text-slate-300">
                  Forensic Watermark: {lease?.watermark_identity || "learner@aiverse.local"}
                </div>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-200">
                  {activeLesson === 1
                    ? "Mint a 15-min HMAC URL from FastAPI or test Skip-Cheat vs. 90% Genuine Watch:"
                    : "Welcome to Lesson 02! You passed Lesson 01's anti-skip gate and can now mint your SHA-256 certificate."}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] text-slate-400">
                  <span>MERGED WATCH COVERAGE</span>
                  <span className="text-cyanAccent">{verifiedPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-cyber to-cyanAccent transition-all duration-300"
                    style={{ width: `${verifiedPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                disabled={loading}
                onClick={requestPlaybackLease}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-obsidian px-4 text-xs font-bold text-white transition hover:bg-sovereign"
              >
                <KeyRound className="h-4 w-4 text-cyanAccent" />
                1. Mint Signed B2 URL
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
              >
                <ShieldAlert className="h-4 w-4" />
                2. Simulate Skip Cheat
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-sovereign px-4 text-xs font-bold text-white transition hover:bg-cyber"
              >
                3. Watch 90% Genuinely
              </button>
            </div>

            {lease && (
              <div className="mt-4 break-all rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 font-mono text-[11px] text-sovereign">
                <strong>Live FastAPI Signed URL:</strong> {lease.manifest_url}
              </div>
            )}
            {certPath && (
              <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-700">
                Certificate minted!{" "}
                <Link href={certPath} className="underline">
                  Open Verified Certificate &rarr;
                </Link>
              </div>
            )}
          </section>

          {/* Right: Mandatory Follow-Up Checkpoint */}
          <aside className="rounded-3xl border border-stoneLine bg-parchment p-5 shadow-card lg:col-span-3 lg:self-start">
            <div className="border-b border-stoneLine pb-3">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-widest text-sovereign">
                Mandatory Follow-Up Quiz
              </h2>
            </div>

            {lesson2Unlocked && (
              <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Quiz Passed! Lesson 02 Unlocked
                </div>
                <button
                  onClick={() => setActiveLesson(2)}
                  className="mt-2.5 w-full rounded-full bg-emerald-600 py-2 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                >
                  Continue to Lesson 02 &rarr;
                </button>
              </div>
            )}

            <p className="mt-4 text-sm font-bold leading-snug text-espresso">
              Why does AIVERSE merge watch intervals on the Python server?
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 transition ${
                  selectedAnswer === "correct"
                    ? "border-sovereign bg-white shadow-card"
                    : "border-stoneLine bg-white/70 hover:border-cyber"
                }`}
              >
                <input
                  type="radio"
                  name="q1"
                  value="correct"
                  checked={selectedAnswer === "correct"}
                  onChange={() => setSelectedAnswer("correct")}
                  className="mt-0.5 accent-sovereign"
                />
                <span className="font-medium text-espresso">
                  To stop learners from skipping straight to certificates
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 transition ${
                  selectedAnswer === "wrong"
                    ? "border-sovereign bg-white shadow-card"
                    : "border-stoneLine bg-white/70 hover:border-cyber"
                }`}
              >
                <input
                  type="radio"
                  name="q1"
                  value="wrong"
                  checked={selectedAnswer === "wrong"}
                  onChange={() => setSelectedAnswer("wrong")}
                  className="mt-0.5 accent-sovereign"
                />
                <span className="font-medium text-espresso">
                  To make videos play at 5x speed automatically
                </span>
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
              className="mt-5 min-h-[46px] w-full rounded-full bg-sovereign px-4 text-xs font-bold text-white transition hover:bg-cyber disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Submit Quiz &amp; Unlock Lesson 02
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
