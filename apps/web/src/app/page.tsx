"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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
  if (vertical === "business") return "/images/track-business-africa.jpg";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  if (vertical === "government") return "/images/workshop-africa-class.jpg";
  return "/images/track-students-africa.jpg";
}

export default function HomePage() {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>("all");
  const [showIncludedDetails, setShowIncludedDetails] = useState(false);
  const [courses, setCourses] = useState<CourseItem[]>(SAMPLE_COURSES);
  const [workshops, setWorkshops] = useState<LiveWorkshopItem[]>(LIVE_WORKSHOPS);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/courses`).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API_URL}/courses/live-classes`).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(
        ([apiCourses, apiLive]: [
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
          }>,
        ]) => {
          const sampleSlugs = new Set(SAMPLE_COURSES.map((c) => c.slug));
          const livePublished: CourseItem[] = (apiCourses || [])
            .filter((c) => (!c.status || c.status === "published") && !sampleSlugs.has(c.slug))
            .map((c) => {
              const vertical = (["student", "business", "government", "school", "kid"].includes(
                c.vertical
              )
                ? c.vertical
                : "student") as CourseItem["vertical"];
              return {
                slug: c.slug,
                title: c.title,
                vertical,
                priceNgn: Math.round((c.price_kobo || 0) / 100),
                lessonsCount: 10,
                hasLiveClass: true,
                creatorName: c.is_official ? "AIVERSE Official" : "Verified Teacher",
                isOfficial: Boolean(c.is_official),
                summary:
                  c.summary ||
                  "Step-by-step applied AI course with check-in questions and a completion certificate.",
                sampleSha256: SAMPLE_COURSES[0].sampleSha256,
                image: imageForVertical(vertical),
                duration: "4h 00m",
                level: "Live Catalog · Step by Step",
                outcomes: ["Guided Steps", "Check-in Questions", "Completion Certificate"],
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
              mentor: linked?.is_official ? "AIVERSE Faculty" : "Verified Teacher",
              role: "Live Online Class",
              track: linked?.vertical || "Practical AI",
              seatsLeft: 18,
              courseSlug: linked?.slug || SAMPLE_COURSES[0].slug,
            };
          });

          if (liveMapped.length > 0) {
            setWorkshops([...liveMapped, ...LIVE_WORKSHOPS]);
          }
        }
      )
      .catch(() => {
        // Keep static catalog when offline
      });
  }, []);

  const filtered =
    selectedVertical === "all" ? courses : courses.filter((c) => c.vertical === selectedVertical);

  const includedItems = [
    {
      title: "Guided video lessons",
      detail: "Short, clear lessons you can follow on your phone or laptop at your own pace.",
    },
    {
      title: "Step-by-step checkpoints",
      detail: "Each lesson builds on the last with quick questions to help the skills stick.",
    },
    {
      title: "Optional live classes",
      detail: "Join live online workshops with African practitioners for direct feedback.",
    },
    {
      title: "Practice workbooks",
      detail: "Downloadable prompts, templates, and checklists you can use immediately.",
    },
    {
      title: "Free starter track",
      detail: "Try a complete course at ₦0 before choosing any paid programme.",
    },
    {
      title: "Verified certificate",
      detail: "Earn a printable certificate with a public verification link when you finish.",
    },
  ];

  return (
    <main className="overflow-x-hidden bg-bg">
      {/* 1. HERO — Warm Off-White Canvas (#FBFAF7) */}
      <section className="border-b border-stone bg-canvas">
        <div className="mx-auto max-w-[1200px] px-[5vw] py-10 md:px-6 md:py-16">
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="mt-tiny">Practical AI Learning &middot; Across Africa</p>

              <h1 className="mt-h1 mt-2">
                <span>Build Real AI Skills.</span>
                <br />
                <span className="mt-hi">Finish with Proof.</span>
              </h1>

              <p className="mt-4 max-w-[620px] text-[16px] font-normal leading-[1.6] text-muted">
                Learn practical AI step by step through guided lessons, quick comprehension checks,
                and live online classes for students, businesses, schools, and teams. Finish with
                real projects and a verified certificate.
              </p>

              {/* Quick-start summary box matching MissTechy .trk */}
              <div className="mt-card mt-6 max-w-[620px] p-5 md:p-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-bodyDark">
                  <span>Free &amp; ₦4,000+</span>
                  <span className="text-[#9D978D]">&middot;</span>
                  <span>Self-paced + Live</span>
                  <span className="text-[#9D978D]">&middot;</span>
                  <span>Phone or laptop</span>
                  <span className="text-[#9D978D]">&middot;</span>
                  <span>Verified certificate</span>
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-line pt-3.5 text-[13px] leading-[1.5] text-bodyDark">
                  <li className="relative pl-4 before:absolute before:left-0.5 before:top-[0.55em] before:h-[5px] before:w-[5px] before:rounded-full before:bg-ink">
                    Start free with our starter course, or join any specialised track.
                  </li>
                  <li className="relative pl-4 before:absolute before:left-0.5 before:top-[0.55em] before:h-[5px] before:w-[5px] before:rounded-full before:bg-ink">
                    Each lesson unlocks sequentially after you complete the previous step.
                  </li>
                  <li className="relative pl-4 before:absolute before:left-0.5 before:top-[0.55em] before:h-[5px] before:w-[5px] before:rounded-full before:bg-ink">
                    Join optional live classes on weekends or learn anytime on your schedule.
                  </li>
                </ul>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/learn/ai-chatbot-101" className="mt-btn">
                    Try a Free Lesson &rarr;
                  </Link>
                  <Link href="/teach" className="mt-btn-ghost min-h-[48px]">
                    Teach on AIVERSE
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-line bg-white p-2.5">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-bone">
                  <Image
                    src="/images/hero-africa-learner.jpg"
                    alt="Young African woman learning AI skills on her laptop"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-1.5 pt-2.5 text-[12px] text-muted">
                  <span>Real African builders &amp; creators</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                    Registration open
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COURSES CATALOG (#courses) — Warm Stone Background (#EDEBE6) */}
      <section id="courses" className="mx-auto max-w-[1200px] px-[5vw] pt-14 md:px-6 md:pt-16">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mt-tiny">Courses &middot; Choose Your Track</p>
            <h2 className="mt-h2 mt-1.5">
              Built for students, businesses,{" "}
              <span className="mt-hi">schools &amp; teams</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {VERTICALS.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVertical(v.id)}
                className={`min-h-[40px] border px-4 text-[13px] font-medium transition ${
                  selectedVertical === v.id
                    ? "border-ink bg-ink text-white"
                    : "border-stone bg-white text-ink hover:border-ink"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <article key={course.slug} className="mt-card flex flex-col justify-between">
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-bone">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em] text-mutedAlt">
                      <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                      {course.vertical}
                    </span>
                    <span className="text-mutedAlt">
                      {course.lessonsCount} lessons &middot; {course.duration}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
                    {course.title}
                  </h3>

                  <p className="mt-2 text-[15px] leading-[1.55] text-muted">{course.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-[13px] text-bodyDark">
                    <span>&check; Certificate included</span>
                    {course.hasLiveClass && <span>&check; Optional live class</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line bg-canvas px-6 py-4">
                <div>
                  <div className="text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">
                    {formatNaira(course.priceNgn)}
                  </div>
                  <div className="mt-1 text-[12px] text-mutedAlt">{course.creatorName}</div>
                </div>
                <Link href={`/learn/${course.slug}`} className="mt-btn-sm">
                  Start Learning
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. WHAT YOU GET & HOW IT WORKS — MissTechy Lined Checklist + 6-Step Panel */}
      <section className="mx-auto max-w-[1200px] px-[5vw] pt-14 md:px-6 md:pt-16">
        <p className="mt-tiny">Included in Every Course</p>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="mt-h2 mt-1.5">What you get</h2>
          <button
            type="button"
            onClick={() => setShowIncludedDetails((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-ink"
          >
            {showIncludedDetails ? "Hide details" : "Show details"}{" "}
            <span className="text-[18px] font-normal text-muted">
              {showIncludedDetails ? "–" : "+"}
            </span>
          </button>
        </div>

        <ul className="mt-4 grid border-t border-stone sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
          {includedItems.map((item) => (
            <li key={item.title} className="border-b border-stone py-3.5">
              <strong className="block text-[15px] font-medium text-ink">
                <span className="mr-2 font-semibold">&check;</span>
                {item.title}
              </strong>
              {showIncludedDetails && (
                <small className="mt-1 block pl-6 text-[14px] leading-[1.5] text-muted">
                  {item.detail}
                </small>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <p className="mt-tiny">Step by Step</p>
          <h2 className="mt-h2 mt-1.5">How learning works on AIVERSE</h2>

          <div className="mt-4 border border-line bg-white px-5 py-2 md:px-8">
            <div className="grid md:grid-cols-2 md:gap-x-10">
              {[
                {
                  num: "1",
                  title: "Pick a track that fits your goal",
                  desc: "Start free or choose a course for students, businesses, schools, or kids.",
                },
                {
                  num: "2",
                  title: "Watch each guided lesson",
                  desc: "Follow clear video walkthroughs on your phone or laptop without rushing.",
                },
                {
                  num: "3",
                  title: "Answer the quick check-in",
                  desc: "Pass a short question at the end of each lesson to unlock the next step.",
                },
                {
                  num: "4",
                  title: "Join an optional live class",
                  desc: "Ask questions and build alongside real practitioners during weekend clinics.",
                },
                {
                  num: "5",
                  title: "Finish your practical project",
                  desc: "Leave with real work you can show clients, employers, or your school.",
                },
                {
                  num: "6",
                  title: "Get your verified certificate",
                  desc: "Download and share your completion certificate with a public verification link.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="flex items-center gap-4 border-b border-rowLine py-4 last:border-b-0"
                >
                  <span className="mt-num">{step.num}</span>
                  <div>
                    <strong className="block text-[16px] font-semibold text-ink">
                      {step.title}
                    </strong>
                    <small className="mt-0.5 block text-[14px] leading-[1.5] text-muted">
                      {step.desc}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. LIVE ONLINE CLASSES & TEACHERS (#workshops) */}
      <section id="workshops" className="mx-auto max-w-[1200px] px-[5vw] pt-14 md:px-6 md:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="border border-line bg-white p-2.5">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bone">
                <Image
                  src="/images/workshop-africa-class.jpg"
                  alt="African adults learning AI together in a live workshop"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pt-2.5 text-[13px] text-muted">
                <span>Live online clinics led by African practitioners</span>
                <span className="mt-u font-medium text-ink">Optional · Recorded</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="mt-tiny">Live Online Classes</p>
            <h2 className="mt-h2 mt-1.5">
              Learn together, ask questions <span className="mt-hi">live</span>
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-muted">
              Every course works self-paced, and you can also join live sessions with teachers to
              review your work and get unstuck.
            </p>

            <ol className="mt-5 border-t border-stone">
              {workshops.map((wk) => (
                <li
                  key={wk.id}
                  className="flex flex-col justify-between gap-3 border-b border-stone py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-mutedAlt">
                      {wk.dateLabel} &middot; {wk.seatsLeft} seats left
                    </div>
                    <strong className="mt-0.5 block text-[15px] font-semibold text-ink">
                      {wk.title}
                    </strong>
                    <small className="text-[13px] text-muted">
                      {wk.mentor} ({wk.role}) &middot; {wk.duration}
                    </small>
                  </div>
                  <Link href={`/learn/${wk.courseSlug}`} className="mt-btn-ghost shrink-0">
                    Open Track &rarr;
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Teachers & Reviews */}
        <div className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="mt-tiny">Teachers &amp; Creators</p>
              <h2 className="mt-h2 mt-1.5">Practitioners across Africa</h2>
            </div>
            <Link href="/teach" className="mt-u text-[14px] font-semibold text-ink">
              Apply to teach &rarr;
            </Link>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {INSTRUCTORS.map((inst) => (
              <div key={inst.name} className="mt-card p-6">
                <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.12em] text-mutedAlt">
                  <span>{inst.city}</span>
                  <span>{inst.coursesCount} courses</span>
                </div>
                <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-ink">
                  {inst.name}
                </h3>
                <p className="text-[13px] font-medium text-ink">
                  <span className="mt-u">{inst.role}</span>
                </p>
                <p className="mt-3 text-[14px] leading-[1.55] text-muted">{inst.bio}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <blockquote key={t.author} className="mt-card flex flex-col justify-between p-6">
              <p className="text-[15px] leading-[1.6] text-ink">&ldquo;{t.quote}&rdquo;</p>
              <footer className="mt-5 border-t border-line pt-3">
                <div className="text-[14px] font-semibold text-ink">{t.author}</div>
                <div className="text-[12px] text-muted">{t.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 5. QUICK ANSWERS (#faq) & FINAL CALLOUT */}
      <section id="faq" className="mx-auto max-w-[1200px] px-[5vw] py-14 md:px-6 md:py-16">
        <p className="mt-tiny">Questions</p>
        <h2 className="mt-h2 mt-1.5">Quick answers</h2>

        <div className="mt-5 grid border-t border-stone md:grid-cols-2 md:gap-x-10">
          {FAQ_ITEMS.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="mt-details border-b border-stone">
              <summary>{item.question}</summary>
              <p className="max-w-[65ch] pb-4 text-[14px] leading-[1.65] text-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-card mt-14 flex flex-col justify-between gap-6 p-7 md:flex-row md:items-center md:p-9">
          <div>
            <p className="mt-tiny">Start Today</p>
            <h2 className="mt-h2 mt-1.5">
              Ready to build practical skills or{" "}
              <span className="mt-hi">teach what you know?</span>
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-muted">
              Start free with our starter course, or apply as a verified teacher and keep 75% of
              every sale.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/learn/ai-book-creation" className="mt-btn">
              Start Free Track &rarr;
            </Link>
            <Link href="/teach" className="mt-btn-ghost min-h-[48px]">
              Apply to Teach
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
