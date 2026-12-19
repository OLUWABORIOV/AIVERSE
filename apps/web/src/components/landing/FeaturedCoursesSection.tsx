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
    <section id="courses" className="border-b border-stone bg-bg/60">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mt-tiny">Courses</p>
            <h2 className="mt-h2 mt-2">
              Popular tracks to <span className="mt-hi">start with</span>
            </h2>
          </div>

          <Link href="/courses" className="mt-u self-start text-[14px] font-bold text-cobalt sm:self-auto">
            View all courses &rarr;
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featured.map((course) => (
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
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-white/80 bg-white/80 px-3 py-1 text-[11px] font-extrabold text-cobalt shadow-sm backdrop-blur-md">
                    {formatNaira(course.priceNgn)}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-cobalt">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                      {course.vertical}
                    </span>
                    <span className="text-muted">{course.duration}</span>
                  </div>

                  <h3 className="mt-2.5 font-display text-[19px] font-extrabold leading-[1.25] tracking-[-0.02em] text-ink">
                    {course.title}
                  </h3>

                  <p className="mt-2 text-[14px] leading-[1.6] text-muted">{course.summary}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line bg-white/75 px-6 py-4">
                <span className="font-display text-[18px] font-extrabold tracking-[-0.02em] text-ink">
                  {formatNaira(course.priceNgn)}
                </span>
                <Link href={`/learn/${course.slug}`} className="mt-btn-sm">
                  Start &rarr;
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
