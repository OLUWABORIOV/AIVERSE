import Image from "next/image";
import Link from "next/link";
import { CourseItem, formatNaira } from "@/lib/catalog";

interface FeaturedCoursesSectionProps {
  courses: CourseItem[];
  totalCount: number;
}

export function FeaturedCoursesSection({
  courses,
  totalCount,
}: FeaturedCoursesSectionProps) {
  const featured = courses.slice(0, 3);

  return (
    <section id="courses" className="border-b border-stone bg-bg">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mt-tiny">Courses</p>
            <h2 className="mt-h2 mt-2">
              Popular tracks to <span className="mt-hi">start with</span>
            </h2>
          </div>

          <Link href="/courses" className="mt-u self-start text-[14px] font-semibold text-ink sm:self-auto">
            View all courses &rarr;
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featured.map((course) => (
            <article key={course.slug} className="mt-card flex flex-col justify-between">
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-bone">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 text-[12px] text-mutedAlt">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em]">
                      <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                      {course.vertical}
                    </span>
                    <span>{course.duration}</span>
                  </div>

                  <h3 className="mt-2.5 text-[19px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                    {course.title}
                  </h3>

                  <p className="mt-2 text-[14px] leading-[1.6] text-muted">{course.summary}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line bg-canvas px-6 py-4">
                <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                  {formatNaira(course.priceNgn)}
                </span>
                <Link href={`/learn/${course.slug}`} className="mt-btn-sm">
                  Start
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/courses" className="mt-btn">
            View All Courses ({totalCount}) &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
