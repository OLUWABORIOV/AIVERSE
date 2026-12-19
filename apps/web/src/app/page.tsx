"use client";

import { useEffect, useState } from "react";
import { FaqCtaSection } from "@/components/landing/FaqCtaSection";
import { FeaturedCoursesSection } from "@/components/landing/FeaturedCoursesSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LiveClassesSection } from "@/components/landing/LiveClassesSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import {
  CourseItem,
  LIVE_WORKSHOPS,
  LiveWorkshopItem,
  SAMPLE_COURSES,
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
                  "Step-by-step AI course with check-in questions and a completion certificate.",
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
              startsAtIso: lc.starts_at,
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

  return (
    <main className="overflow-x-hidden bg-bg">
      <HeroSection />
      <FeaturedCoursesSection courses={courses} totalCount={courses.length} />
      <HowItWorksSection />
      <TestimonialsSection />
      <LiveClassesSection workshops={workshops} />
      <FaqCtaSection />
    </main>
  );
}
