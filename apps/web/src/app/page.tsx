"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Fingerprint,
  Layers,
  Lock,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import {
  CourseItem,
  FAQ_ITEMS,
  INSTRUCTORS,
  LIVE_WORKSHOPS,
  LiveWorkshopItem,
  SAMPLE_COURSES,
  TESTIMONIALS,
  VERTICALS,
  VerticalId,
  formatNaira,
} from "@/lib/catalog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

function imageForVertical(vertical: string): string {
  if (vertical === "business") return "/images/track-creative-media.jpg";
  if (vertical === "government" || vertical === "school") return "/images/track-institution.jpg";
  return "/images/track-ai-systems.jpg";
}

export default function HomePage() {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [courses, setCourses] = useState<CourseItem[]>(SAMPLE_COURSES);
  const [workshops, setWorkshops] = useState<LiveWorkshopItem[]>(LIVE_WORKSHOPS);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/courses`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API_URL}/courses/live-classes`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([apiCourses, apiLive]: [
        Array<{
          id: string;
          slug: string;
          title: string;
          vertical: string;
          price_kobo: number;
          status?: string;
          summary?: string;
          is_official?: boolean;
        }>,
        Array<{
          id: string;
          course_id: string;
          title: string;
          starts_at: string;
          duration_min: number;
        }>
      ]) => {
        const sampleSlugs = new Set(SAMPLE_COURSES.map((c) => c.slug));
        const livePublished: CourseItem[] = (apiCourses || [])
          .filter((c) => (!c.status || c.status === "published") && !sampleSlugs.has(c.slug))
          .map((c) => {
            const vertical = (["student", "business", "government", "school", "kid"].includes(c.vertical)
              ? c.vertical
              : "student") as CourseItem["vertical"];
            return {
              slug: c.slug,
              title: c.title,
              vertical,
              priceNgn: Math.round((c.price_kobo || 0) / 100),
              lessonsCount: 10,
              hasLiveClass: true,
              creatorName: c.is_official ? "AIVERSE Official" : "Verified Creator",
              isOfficial: Boolean(c.is_official),
              summary: c.summary || "Applied AI course with anti-skip checkpoints and verifiable credential.",
              sampleSha256: SAMPLE_COURSES[0].sampleSha256,
              image: imageForVertical(vertical),
              duration: "4h 00m",
              level: "Live Catalog • Guided",
              outcomes: ["Guided Steps", "Comprehension Gate", "SHA-256 Certificate"],
            };
          });

        if (livePublished.length > 0) {
          setCourses([...livePublished, ...SAMPLE_COURSES]);
        }

        const courseById = new Map((apiCourses || []).map((c) => [c.id, c]));
        const liveMapped: LiveWorkshopItem[] = (apiLive || []).map((lc) => {
          const linked = courseById.get(lc.course_id);
          return {
            id: lc.id,
            title: lc.title,
            dateLabel: new Date(lc.starts_at).toLocaleString("en-GB", {
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }),
            duration: `${lc.duration_min || 60} mins`,
            mentor: linked?.is_official ? "AIVERSE Faculty" : "Verified Creator",
            role: "Live Online Clinic",
            track: linked?.vertical || "Applied AI",
            seatsLeft: 18,
            courseSlug: linked?.slug || SAMPLE_COURSES[0].slug,
          };
        });

        if (liveMapped.length > 0) {
          setWorkshops([...liveMapped, ...LIVE_WORKSHOPS]);
        }
      })
      .catch(() => {
        // Fallback to static sample catalog
      });
  }, []);

  const filtered =
    selectedVertical === "all"
      ? courses
      : courses.filter((c) => c.vertical === selectedVertical);

  return (
    <main className="overflow-x-hidden">
      {/* 1. HERO — Futuron Dark Obsidian Tech Atelier */}
      <section className="blueprint-grid relative border-b border-white/10 text-white">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-cyanAccent">
                <Sparkles className="h-3.5 w-3.5" />
                AI-First Learning &amp; Creator Atelier &bull; Africa
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[58px]">
                Build Real AI Skills, Not{" "}
                <span className="font-serif italic font-normal text-cyanAccent">
                  Passive Watch Time.
                </span>{" "}
                Verified Step by Step.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
                Self-paced AI courses (Free &amp; ₦4,000–₦20,000+) paired with intimate
                creator-led live workshops — backed by anti-skip lesson gates, encrypted media
                leases, and instant SHA-256 credentials.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/learn/ai-chatbot-101"
                  className="inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-cyanAccent px-7 text-sm font-bold text-obsidian shadow-glowCyan transition hover:-translate-y-0.5 hover:bg-white"
                >
                  Try Free Interactive Lesson
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/teach"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 text-sm font-semibold text-white transition hover:border-cyanAccent/60 hover:bg-white/[0.08]"
                >
                  Apply as Creator
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-7">
                <div>
                  <div className="font-display text-2xl font-extrabold text-white md:text-3xl">
                    85%
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Watch Gate Required
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-cyanAccent md:text-3xl">
                    SHA-256
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Verifiable Credentials
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-white md:text-3xl">
                    75%
                  </div>
                  <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Net Creator Payout
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-obsidianElevated p-3 shadow-atelier">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                  <Image
                    src="/images/hero-atelier.jpg"
                    alt="Sculptural glass AI prism in dark obsidian studio"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-obsidian/75 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    B2 HMAC Lease Active
                  </div>
                </div>

                {/* Floating Dark-Glass Telemetry Preview */}
                <div className="dark-glass mt-3 rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyanAccent">
                      Live Anti-Skip Telemetry
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      90% Verified
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[90%] rounded-full bg-gradient-to-r from-cyber to-cyanAccent" />
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-slate-300">
                    <span>Interval: 00:00 &rarr; 09:00</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Certificate Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VERIFICATION ARCHITECTURE BENTO — Warm Sand Chapter */}
      <section className="bg-sand py-20">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-sovereign">
                Verification Architecture
              </p>
              <h2 className="mt-2 max-w-2xl font-display text-3xl font-extrabold leading-tight text-espresso md:text-4xl">
                Built like a{" "}
                <span className="font-serif italic font-normal text-sovereign">
                  modern craft studio
                </span>
                , enforced like sovereign infrastructure.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">
              Every AIVERSE lesson blends editorial clarity with server-side telemetry so
              learners prove real skill and creators protect intellectual property.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Bento A: Server-Merged Anti-Skip FSM */}
            <div className="flex flex-col justify-between rounded-3xl border border-stoneLine bg-parchment p-7 shadow-card lg:col-span-7">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-stoneLine bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase text-sovereign">
                  <Lock className="h-3.5 w-3.5 text-cyber" />
                  Server-Merged Anti-Skip FSM
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-espresso">
                  Skip-proof progress that rewards genuine comprehension.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Our Python FastAPI engine merges overlapping watch intervals on the server and
                  pairs coverage with mandatory follow-up questions before unlocking Lesson 02.
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold text-rose-700">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4" />
                      Skip Attempt
                    </span>
                    <span>1.6%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-rose-200/70">
                    <div className="h-full w-[5%] rounded-full bg-rose-500" />
                  </div>
                  <p className="mt-2 text-xs font-medium text-rose-800">
                    Jumped 00:05 &rarr; 09:55 &bull; Gate remains locked.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold text-emerald-700">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" />
                      Verified Watch
                    </span>
                    <span>90%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-emerald-200/70">
                    <div className="h-full w-[90%] rounded-full bg-emerald-600" />
                  </div>
                  <p className="mt-2 text-xs font-medium text-emerald-800">
                    Continuous intervals merged &bull; Next lesson unlocked.
                  </p>
                </div>
              </div>
            </div>

            {/* Bento B: Encrypted B2 Hashed HLS */}
            <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-obsidian p-7 text-white shadow-atelier lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-3 py-1 font-mono text-[11px] font-bold uppercase text-cyanAccent">
                  <Fingerprint className="h-3.5 w-3.5" />
                  B2 Hashed HLS Edge
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold">
                  15-minute HMAC leases &amp; forensic watermarks.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Videos and workbooks are SHA-256 fingerprinted, AES-128 encrypted, and delivered
                  through Cloudflare edge verification with zero piracy exposure.
                </p>
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 font-mono text-[11px] text-cyanAccent">
                <div className="text-slate-400">EDGE_LEASE_SIGNATURE</div>
                <div className="mt-1 truncate">
                  hmac_sha256=8f94e2c1...b2_edge_verified
                </div>
              </div>
            </div>

            {/* Bento C: Public SHA-256 Certificates */}
            <div className="rounded-3xl border border-stoneLine bg-parchment p-7 shadow-card lg:col-span-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-stoneLine bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase text-sovereign">
                    <Award className="h-3.5 w-3.5 text-cyber" />
                    Public Verification
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-espresso">
                    Instant SHA-256 Credentials
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Minted strictly after verified lesson completion. Every graduate receives a
                    print-ready official diploma with a public cryptographic verification link.
                  </p>
                </div>
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sovereign/10 text-sovereign sm:flex">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Bento D: Paystack 75/25 Creator Engine */}
            <div className="rounded-3xl border border-stoneLine bg-parchment p-7 shadow-card lg:col-span-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-terracotta/25 bg-terracottaSoft px-3 py-1 font-mono text-[11px] font-bold uppercase text-terracotta">
                    <Wallet className="h-3.5 w-3.5" />
                    Paystack Split Ledger
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold text-espresso">
                    Transparent 75% Creator Payouts
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Creators retain 75% net revenue by default with automated commission accounting,
                    scheduled Naira settlements, and optional live workshop hosting.
                  </p>
                </div>
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-terracottaSoft text-terracotta sm:flex">
                  <Layers className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TAILORED TRACKS CATALOG — Warm Parchment Gallery */}
      <section id="courses" className="border-y border-stoneLine bg-parchment py-20">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyber">
                Tailored Tracks Across Africa
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-espresso md:text-4xl">
                Built for Students, Businesses,{" "}
                <span className="font-serif italic font-normal text-sovereign">
                  Government, Schools &amp; Kids
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {VERTICALS.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVertical(v.id)}
                  className={`min-h-[40px] rounded-full px-4 text-xs font-bold transition ${
                    selectedVertical === v.id
                      ? "bg-obsidian text-cyanAccent shadow-sm"
                      : "border border-stoneLine bg-white text-slate-700 hover:border-sovereign hover:text-sovereign"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <article
                key={course.slug}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-stoneLine bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-cardHover"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                    <Image
                      src={course.image}
                      alt={course.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="rounded-full bg-obsidian/80 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cyanAccent backdrop-blur-md">
                        {course.vertical}
                      </span>
                      {course.isOfficial && (
                        <span className="rounded-full border border-white/20 bg-white/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white backdrop-blur-md">
                          Official
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between font-mono text-[11px] text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-cyanAccent" />
                        {course.lessonsCount} Guided Steps
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-300" />
                        {course.duration}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {course.level}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-extrabold leading-snug text-espresso">
                      {course.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.summary}</p>

                    <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-sovereign">
                        <Award className="h-3.5 w-3.5 text-cyber" />
                        Auto Certificate
                      </span>
                      {course.hasLiveClass && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-terracottaSoft px-2.5 py-1 text-terracotta">
                          <Calendar className="h-3.5 w-3.5" />
                          Optional Live Class
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-stoneLine/80 bg-parchment/60 px-6 py-4">
                  <div>
                    <div className="font-display text-lg font-extrabold text-sovereign">
                      {formatNaira(course.priceNgn)}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      {course.creatorName}
                    </div>
                  </div>
                  <Link
                    href={`/learn/${course.slug}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-obsidian px-4 text-xs font-bold text-white transition hover:bg-sovereign"
                  >
                    <PlayCircle className="h-4 w-4 text-cyanAccent" />
                    Start Learning
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIVE WORKSHOPS & MENTORS — Workshop Editorial Chapter */}
      <section id="workshops" className="bg-sand py-20">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-stoneLine bg-white p-3 shadow-card">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                  <Image
                    src="/images/workshop-studio.jpg"
                    alt="African creators collaborating in a sunlit design workshop"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-slate-600">
                  <span className="font-serif italic text-base text-espresso">
                    Intimate, hands-on AI clinics led by vetted builders.
                  </span>
                  <span className="rounded-full bg-terracottaSoft px-3 py-1 font-mono text-[10px] font-bold uppercase text-terracotta">
                    Live Cohort Clinics
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-terracotta">
                Live Workshops &amp; Mentorship
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight text-espresso md:text-4xl">
                Human craft meets{" "}
                <span className="font-serif italic font-normal text-sovereign">
                  structured practice.
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Self-paced mastery is the foundation. When you want direct critique, join an
                upcoming creator workshop to ship live workflows alongside peers across Africa.
              </p>

              <div className="mt-6 space-y-3.5">
                {workshops.map((wk) => (
                  <div
                    key={wk.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-stoneLine bg-parchment p-5 shadow-card sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                        <span className="text-sovereign">{wk.dateLabel}</span>
                        <span className="text-slate-400">&bull;</span>
                        <span className="text-terracotta">{wk.seatsLeft} seats left</span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-espresso">
                        {wk.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {wk.mentor} ({wk.role}) &bull; {wk.duration}
                      </p>
                    </div>
                    <Link
                      href={`/learn/${wk.courseSlug}`}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-sovereign bg-white px-4 text-xs font-bold text-sovereign transition hover:bg-sovereign hover:text-white"
                    >
                      View Track &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mentor Spotlight */}
          <div className="mt-16 border-t border-stoneLine pt-12">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-sovereign">
                  Verified Creator Faculty
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-espresso">
                  Practitioners building real systems across the continent
                </h3>
              </div>
              <Link
                href="/teach"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sovereign hover:underline"
              >
                Apply to join faculty &rarr;
              </Link>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {INSTRUCTORS.map((inst) => (
                <div
                  key={inst.name}
                  className="rounded-3xl border border-stoneLine bg-parchment p-6 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-obsidian font-display text-sm font-extrabold text-cyanAccent">
                      {inst.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <span className="rounded-full border border-stoneLine bg-white px-3 py-1 font-mono text-[10px] font-bold uppercase text-slate-600">
                      {inst.city}
                    </span>
                  </div>
                  <h4 className="mt-4 font-display text-lg font-extrabold text-espresso">
                    {inst.name}
                  </h4>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyber">
                    {inst.role}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{inst.bio}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-stoneLine pt-3 text-xs font-semibold text-slate-500">
                    <span>{inst.specialty}</span>
                    <span className="inline-flex items-center gap-1 text-sovereign">
                      <Users className="h-3.5 w-3.5" />
                      {inst.coursesCount} Tracks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. LEARNER JOURNEY & SOCIAL PROOF — Futuron Dark Obsidian Band */}
      <section className="blueprint-grid border-y border-white/10 py-20 text-white">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyanAccent">
              The Mastery Protocol
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight md:text-4xl">
              Three strict gates from{" "}
              <span className="font-serif italic font-normal text-cyanAccent">
                curiosity to proof.
              </span>
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Verified Video Lease",
                desc: "Stream encrypted lessons on a 15-minute signed URL while the server logs authentic watch intervals.",
              },
              {
                step: "02",
                title: "Comprehension Gate",
                desc: "Pass the mandatory follow-up checkpoint after reaching 85% coverage to unlock the next module.",
              },
              {
                step: "03",
                title: "Public SHA-256 Credential",
                desc: "Mint a tamper-proof certificate with a public verification URL trusted by employers and schools.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm"
              >
                <div className="font-mono text-xs font-bold tracking-widest text-cyanAccent">
                  STEP {item.step}
                </div>
                <h3 className="mt-3 font-display text-xl font-extrabold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.author}
                className="flex flex-col justify-between rounded-3xl border border-white/10 bg-obsidianElevated/90 p-6"
              >
                <p className="font-serif text-lg italic leading-relaxed text-slate-100">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-6 border-t border-white/10 pt-4">
                  <div className="font-display text-sm font-bold text-white">{t.author}</div>
                  <div className="text-xs text-slate-400">{t.role}</div>
                  <div className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyanAccent">
                    {t.track}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION & FINAL CONVERSION CTA — Warm Sand */}
      <section className="bg-sand py-20">
        <div className="mx-auto max-w-[1240px] px-5">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-sovereign">
                Questions &amp; Answers
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight text-espresso md:text-4xl">
                Everything to know before{" "}
                <span className="font-serif italic font-normal text-sovereign">
                  you begin.
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Clear rules on anti-skip verification, free vs. Naira tracks, live clinics, and
                creator revenue splits.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.question}
                    className="overflow-hidden rounded-2xl border border-stoneLine bg-parchment transition"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-display text-base font-bold text-espresso">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-sovereign transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-stoneLine/70 px-6 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Dual CTA Banner */}
          <div className="blueprint-grid mt-20 overflow-hidden rounded-3xl border border-white/15 p-8 text-white shadow-atelier md:p-14">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyanAccent">
                  Start Today &bull; Free Track Available
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight md:text-4xl">
                  Ready to build verified AI skills or{" "}
                  <span className="font-serif italic font-normal text-cyanAccent">
                    teach the next cohort?
                  </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 md:text-base">
                  Start with our free AI Book Creation track, test the live anti-skip player, or
                  apply as a Verified Creator keeping 75% net revenue.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/learn/ai-book-creation"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-cyanAccent px-6 text-sm font-bold text-obsidian transition hover:bg-white"
                >
                  Start Free Track
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/teach"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-cyanAccent"
                >
                  Apply to Teach
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
