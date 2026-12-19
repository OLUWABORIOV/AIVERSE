"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CourseItem,
  SAMPLE_COURSES,
  VERTICALS,
  VerticalId,
  formatNaira,
} from "@/lib/catalog";
import { CourseCardSkeleton } from "@/components/ui/Skeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

function imageForVertical(vertical: string): string {
  if (vertical === "business") return "/images/course-ai-automation-3d.png";
  if (vertical === "government") return "/images/course-ai-governance-3d.png";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  return "/images/track-students-africa.jpg";
}

export default function AllCoursesPage() {
  const [selectedVertical, setSelectedVertical] = useState<VerticalId>("all");
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState<CourseItem[]>(SAMPLE_COURSES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/courses`)
      .then((r) => (r.ok ? r.json() : []))
      .then(
        (
          apiCourses: Array<{
            slug: string;
            title: string;
            vertical: string;
            price_kobo: number;
            status?: string;
            summary?: string;
            is_official?: boolean;
          }>
        ) => {
          const sampleSlugs = new Set(SAMPLE_COURSES.map((c) => c.slug));
          const livePublished: CourseItem[] = (apiCourses || [])
            .filter((c) => (!c.status || c.status === "published") && !sampleSlugs.has(c.slug))
            .map((c) => {
              const vertical = (
                ["student", "business", "government", "school", "kid"].includes(c.vertical)
                  ? c.vertical
                  : "student"
              ) as CourseItem["vertical"];
              return {
                slug: c.slug,
                title: c.title,
                vertical,
                priceNgn: Math.round((c.price_kobo || 0) / 100),
                lessonsCount: 4,
                hasLiveClass: true,
                creatorName: c.is_official ? "AIVERSE Official" : "Verified Teacher",
                isOfficial: Boolean(c.is_official),
                summary:
                  c.summary ||
                  "Step-by-step AI course with check-in questions and a verified completion certificate.",
                sampleSha256: SAMPLE_COURSES[0].sampleSha256,
                image: imageForVertical(vertical),
                duration: "4h 00m",
                level: "Live Catalog · Step by Step",
                outcomes: ["Guided Steps", "Check-in Questions", "Completion Certificate"],
              };
            });

          if (livePublished.length > 0) {
            setCourses([...SAMPLE_COURSES, ...livePublished]);
          }
        }
      )
      .catch(() => {
        // Keep static catalog when offline
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter((c) => {
    const matchesVertical = selectedVertical === "all" || c.vertical === selectedVertical;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q);
    return matchesVertical && matchesQuery;
  });

  return (
    <main className="min-h-[calc(100vh-68px)] bg-bg pb-20">
      {/* Catalog Top Header */}
      <section className="border-b border-stone bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-[5vw] py-10 md:px-6 md:py-14">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-bold text-cobalt"
          >
            <span aria-hidden="true">&larr;</span> Back to Home
          </Link>

          <p className="mt-tiny mt-3">Full Course Catalog</p>
          <h1 className="mt-h1 mt-2">
            All <span className="mt-hi">AI Courses</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-[1.6] text-muted">
            Start free with AI Governance or SME Workflow Automation, or explore tracks for
            students, schools, and kids. Every course includes video lessons, docs, and certificates.
          </p>

          <div className="mt-7 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {VERTICALS.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVertical(v.id)}
                  className={`min-h-[40px] rounded-full border px-4 text-[13px] font-bold transition ${
                    selectedVertical === v.id
                      ? "border-cobalt bg-cobalt text-white"
                      : "border-stone bg-white text-ink hover:border-cobalt"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="mt-input min-h-[42px] md:max-w-[260px]"
            />
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="mx-auto max-w-[1160px] px-[5vw] pt-10 md:px-6 md:pt-12">
        <div className="mb-6 flex items-center justify-between text-[13px] text-muted">
          <span>
            Showing <strong className="text-ink">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "course" : "courses"}
          </span>
          <Link href="/app" className="mt-u font-bold text-cobalt">
            Open Learning App &rarr;
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [1, 2, 3].map((n) => <CourseCardSkeleton key={n} />)
            : filtered.map((course) => (
                <article
                  key={course.slug}
                  className="glass-card group flex flex-col justify-between overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-cobalt/35 hover:shadow-[0_24px_48px_-14px_rgba(10,29,92,0.18)]"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-iceTint">
                      <Image
                        src={course.image}
                        alt={course.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-white/80 bg-white/80 px-3 py-1 text-[11px] font-extrabold text-cobalt shadow-sm backdrop-blur-md">
                        {formatNaira(course.priceNgn)}
                      </span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
                        <span className="inline-flex items-center gap-1.5 text-cobalt">
                          <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                          {course.vertical}
                        </span>
                        <span className="text-muted">
                          {course.lessonsCount} lessons &middot; {course.duration}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-display text-[20px] font-extrabold leading-[1.2] tracking-[-0.02em] text-ink">
                        {course.title}
                      </h2>

                      <p className="mt-2 text-[14px] leading-[1.6] text-muted">{course.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-line bg-white/75 px-6 py-4">
                    <div>
                      <div className="font-display text-[19px] font-extrabold leading-none tracking-[-0.03em] text-ink">
                        {formatNaira(course.priceNgn)}
                      </div>
                      <div className="mt-1 text-[12px] font-medium text-muted">
                        {course.creatorName}
                      </div>
                    </div>
                    <Link href={`/learn/${course.slug}`} className="mt-btn-sm">
                      Start Course
                    </Link>
                  </div>
                </article>
              ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="glass-card p-10 text-center">
            <p className="text-[15px] font-bold text-ink">No courses match that search yet.</p>
            <button
              onClick={() => {
                setSelectedVertical("all");
                setSearch("");
              }}
              className="mt-btn-ghost mt-4"
            >
              Show All Courses
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
