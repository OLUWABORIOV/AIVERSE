"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Award, Calendar, Lock, PlayCircle, Sparkles } from "lucide-react";
import { formatNaira, SAMPLE_COURSES, VERTICALS, VerticalId } from "@/lib/catalog";

export default function HomePage() {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>("all");

  const filtered =
    selectedVertical === "all"
      ? SAMPLE_COURSES
      : SAMPLE_COURSES.filter((c) => c.vertical === selectedVertical);

  return (
    <main>
      {/* Hero Band */}
      <section className="blueprint-grid text-white">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:py-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-FIRST LEARNING &amp; CREATOR MARKETPLACE FOR AFRICA
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Build Real AI Products, Not Passive Watch Time.{" "}
            <span className="text-cyanAccent">Verified Step by Step.</span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
            Self-paced AI courses (Free &amp; ₦4,000–₦20,000+) and optional creator-led live
            classes — secured with hashed Backblaze B2 streaming, server-enforced anti-skip
            checkpoints, and automatic verifiable PDF certificates.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/learn/ai-chatbot-101"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-cyber px-6 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-cyanAccent"
            >
              Test Locked Anti-Skip Player
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-slate-600 bg-slate-900/60 px-6 text-sm font-semibold text-slate-100 transition hover:border-cyanAccent"
            >
              Explore 3 Role Dashboards
            </Link>
          </div>
        </div>
      </section>

      {/* Audience Vertical Switcher + Catalog */}
      <section id="courses" className="mx-auto max-w-[1200px] px-5 py-14">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyber">
              Tailored Tracks Across Africa
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink md:text-3xl">
              Built for Students, Businesses, Government, Schools &amp; Kids
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {VERTICALS.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVertical(v.id)}
                className={`min-h-[40px] rounded-full px-4 text-xs font-bold transition ${
                  selectedVertical === v.id
                    ? "bg-sovereign text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-cyber"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <div
              key={course.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-cardHover"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-sovereign">
                    {course.vertical}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Lock className="h-3.5 w-3.5 text-cyber" />
                    {course.lessonsCount} Locked Steps
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-ink">{course.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.summary}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                    <Award className="h-3.5 w-3.5 text-emerald-600" />
                    Auto Certificate
                  </span>
                  {course.hasLiveClass && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                      <Calendar className="h-3.5 w-3.5 text-sovereign" />
                      Optional Live Class
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <div className="font-display text-lg font-extrabold text-sovereign">
                    {formatNaira(course.priceNgn)}
                  </div>
                  <div className="text-[11px] text-slate-500">{course.creatorName}</div>
                </div>
                <Link
                  href={`/learn/${course.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-obsidian px-4 text-xs font-bold text-white transition hover:bg-sovereign"
                >
                  <PlayCircle className="h-4 w-4 text-cyanAccent" />
                  Open Player
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
