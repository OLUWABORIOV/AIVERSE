"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Award, CheckCircle2, KeyRound, Lock, Play, ShieldAlert, Unlock } from "lucide-react";
import { SAMPLE_COURSES } from "@/lib/catalog";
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
        setErrorMsg("Sign in at /login first so your certificate is minted under your real Supabase profile!");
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

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-cyber">
            Live Anti-Skip &amp; Hashed B2 Security Workspace
          </p>
          <h1 className="font-display text-2xl font-extrabold text-ink">{course.title}</h1>
        </div>
        <div className="rounded-full bg-obsidian px-4 py-1.5 font-mono text-xs font-bold text-cyanAccent">
          Verified Watch: {progress ? `${progress.verified_pct}%` : "0%"} &bull; State:{" "}
          {progress ? progress.state : "unlocked"}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Clickable Sequential Locked Syllabus */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-sovereign">
            Sequential Syllabus
          </h2>
          <div className="mt-4 space-y-3">
            <button
              onClick={() => setActiveLesson(1)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                activeLesson === 1 ? "border-cyber bg-teal-50/70" : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-sovereign">
                {lesson2Unlocked ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Play className="h-4 w-4 text-cyber" />
                )}
                01. Core AI Foundations
              </div>
              <p className="mt-1 text-[11px] text-slate-600">Video + Follow-Up Quiz (85% watch)</p>
            </button>

            <button
              disabled={!lesson2Unlocked}
              onClick={() => setActiveLesson(2)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                lesson2Unlocked
                  ? activeLesson === 2
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-emerald-300 bg-emerald-50/60 hover:bg-emerald-50"
                  : "cursor-not-allowed border-slate-200 bg-slate-50 opacity-75"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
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
              className={`rounded-xl border p-3 ${
                lesson2Unlocked ? "border-teal-300 bg-teal-50/60" : "border-slate-200 bg-slate-50 opacity-70"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-sovereign">
                <Award className="h-4 w-4 text-cyber" />
                03. Verified Auto-Certificate
              </div>
              {lesson2Unlocked ? (
                <button
                  disabled={loading}
                  onClick={handleMintCertificate}
                  className="mt-2 w-full rounded-lg bg-sovereign py-2 text-[11px] font-bold text-white hover:bg-cyber"
                >
                  Mint SHA-256 Certificate &rarr;
                </button>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">Issued strictly after verification</p>
              )}
            </div>
          </div>
        </aside>

        {/* Center: Video Player + Backblaze Lease */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6">
          <div className="relative overflow-hidden rounded-xl bg-obsidian p-6 text-white">
            <div className="flex items-center justify-between font-mono text-[11px] text-cyanAccent">
              <span>LESSON 0{activeLesson} &bull; BACKBLAZE B2 HASHED HLS</span>
              <span>AES-128</span>
            </div>

            <div className="my-10 text-center">
              <p className="font-mono text-xs text-slate-400">
                Forensic Watermark: {lease?.watermark_identity || "learner@aiverse.local"}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                {activeLesson === 1
                  ? "Mint a 15-min HMAC URL from FastAPI or test Skip-Cheat vs. 90% Genuine Watch:"
                  : "Welcome to Lesson 02! You passed Lesson 01's anti-skip gate and can now mint your SHA-256 certificate."}
              </p>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full bg-cyanAccent transition-all duration-300"
                style={{ width: `${progress?.verified_pct ?? 0}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              disabled={loading}
              onClick={requestPlaybackLease}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-obsidian px-4 text-xs font-bold text-white hover:bg-sovereign"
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
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-4 text-xs font-bold text-rose-700 hover:bg-rose-100"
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
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-cyber px-4 text-xs font-bold text-white hover:bg-sovereign"
            >
              3. Watch 90% Genuinely
            </button>
          </div>

          {lease && (
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-3 font-mono text-[11px] text-sovereign break-all">
              <strong>Live FastAPI Signed URL:</strong> {lease.manifest_url}
            </div>
          )}
          {certPath && (
            <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
              Certificate minted! <Link href={certPath} className="underline">Open Verified Certificate &rarr;</Link>
            </div>
          )}
        </section>

        {/* Right: Mandatory Follow-Up Checkpoint */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-3">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-sovereign">
            Mandatory Follow-Up Quiz
          </h2>

          {lesson2Unlocked && (
            <div className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Quiz Passed! Lesson 02 Unlocked
              </div>
              <button
                onClick={() => setActiveLesson(2)}
                className="mt-2 w-full rounded-lg bg-emerald-600 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
              >
                Continue to Lesson 02 &rarr;
              </button>
            </div>
          )}

          <p className="mt-3 text-xs font-semibold text-ink">
            Why does AIVERSE merge watch intervals on the Python server?
          </p>

          <div className="mt-3 space-y-2 text-xs">
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 p-2.5 hover:border-cyber">
              <input
                type="radio"
                name="q1"
                value="correct"
                checked={selectedAnswer === "correct"}
                onChange={() => setSelectedAnswer("correct")}
                className="mt-0.5"
              />
              <span>To stop learners from skipping straight to certificates</span>
            </label>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 p-2.5 hover:border-cyber">
              <input
                type="radio"
                name="q1"
                value="wrong"
                checked={selectedAnswer === "wrong"}
                onChange={() => setSelectedAnswer("wrong")}
                className="mt-0.5"
              />
              <span>To make videos play at 5x speed automatically</span>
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
            className="mt-4 w-full min-h-[44px] rounded-lg bg-sovereign px-4 text-xs font-bold text-white transition hover:bg-cyber disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Submit Quiz &amp; Unlock Lesson 02
          </button>
        </aside>
      </div>
    </main>
  );
}