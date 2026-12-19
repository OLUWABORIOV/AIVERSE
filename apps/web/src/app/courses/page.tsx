"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  CourseItem,
  SAMPLE_COURSES,
  formatNaira,
} from "@/lib/catalog";
import { CourseCardSkeleton } from "@/components/ui/Skeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

type PriceFilter = "all" | "free" | "paid";
type SortOption = "featured" | "price_asc" | "lessons_desc";

function imageForVertical(vertical: string): string {
  if (vertical === "business") return "/images/course-ai-automation-3d.png";
  if (vertical === "government") return "/images/course-ai-governance-3d.png";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  return "/images/track-students-africa.jpg";
}

export default function AllCoursesPage() {
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState<CourseItem[]>(SAMPLE_COURSES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);

    fetch(`${API_URL}/courses`, { signal: controller.signal })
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
        // Keep static catalog immediately when API is offline or times out
      })
      .finally(() => {
        window.clearTimeout(timer);
        setLoading(false);
      });

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "free" && c.priceNgn === 0) ||
        (priceFilter === "paid" && c.priceNgn > 0);
      const matchesQuery =
        !q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q);
      return matchesPrice && matchesQuery;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.priceNgn - b.priceNgn);
    }
    if (sortBy === "lessons_desc") {
      return [...list].sort((a, b) => b.lessonsCount - a.lessonsCount);
    }
    return list;
  }, [courses, priceFilter, sortBy, search]);

  return (
    <main className="min-h-[calc(100vh-68px)] bg-bg pb-20">
      {/* Minimal Single-Row Search & Filter Bar */}
      <section className="border-b border-stone bg-white/90">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-[5vw] py-3.5 md:px-6">
          {/* Flex-Aligned Search Input (prevents icon/placeholder overlap) */}
          <div className="flex min-h-[42px] w-full flex-1 items-center gap-2.5 rounded-lg border border-stone bg-white px-3.5 transition focus-within:border-cobalt focus-within:ring-2 focus-within:ring-cyanBrand/25 sm:max-w-[360px]">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, skills..."
              className="w-full bg-transparent text-[13px] font-medium text-ink outline-none placeholder:text-muted/75"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Price Segmented Toggle */}
            <div className="inline-flex rounded-lg border border-stone bg-bg/80 p-0.5 text-[12px] font-bold">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "free", label: "Free" },
                  { id: "paid", label: "Paid" },
                ] as { id: PriceFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPriceFilter(opt.id)}
                  className={`min-h-[34px] rounded-md px-3 transition ${
                    priceFilter === opt.id
                      ? "bg-white text-cobalt shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort courses"
              className="min-h-[40px] rounded-lg border border-stone bg-white px-3 text-[12px] font-bold text-ink outline-none focus:border-cobalt"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="lessons_desc">Most Lessons</option>
            </select>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="mx-auto max-w-[1160px] px-[5vw] pt-8 md:px-6">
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
                    </div>

                    <div className="p-5">
                      <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                        {course.lessonsCount} lessons &middot; {course.duration}
                      </div>

                      <h2 className="mt-2 font-display text-[18px] font-extrabold leading-[1.25] tracking-[-0.02em] text-ink">
                        {course.title}
                      </h2>

                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.6] text-muted">
                        {course.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-line bg-white/75 px-5 py-3.5">
                    <div className="min-w-0">
                      <div className="font-display text-[17px] font-extrabold leading-none tracking-[-0.02em] text-ink">
                        {formatNaira(course.priceNgn)}
                      </div>
                      <div className="mt-1 truncate text-[12px] font-semibold text-muted">
                        {course.creatorName}
                      </div>
                    </div>
                    <Link href={`/learn/${course.slug}`} className="mt-btn-sm min-h-[38px] shrink-0 px-4">
                      Start Course
                    </Link>
                  </div>
                </article>
              ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="glass-card p-10 text-center">
            <p className="text-[15px] font-bold text-ink">No courses match those filters.</p>
            <button
              onClick={() => {
                setPriceFilter("all");
                setSearch("");
              }}
              className="mt-btn-ghost mt-4"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
