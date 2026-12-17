import Image from "next/image";
import Link from "next/link";
import { LiveWorkshopItem } from "@/lib/catalog";

interface LiveClassesSectionProps {
  workshops: LiveWorkshopItem[];
}

export function LiveClassesSection({ workshops }: LiveClassesSectionProps) {
  const upcoming = workshops.slice(0, 3);

  return (
    <section id="live-classes" className="border-b border-stone bg-canvas">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="border border-line bg-white p-2.5">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-bone">
                <Image
                  src="/images/workshop-africa-class.jpg"
                  alt="African adults collaborating in a live online workshop"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="mt-tiny">Live Online Classes</p>
            <h2 className="mt-h2 mt-2">
              Optional live clinics with <span className="mt-hi">African practitioners</span>
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-muted">
              Every course works at your own pace, and you can also join live weekend sessions to
              ask questions and share your work.
            </p>

            <ol className="mt-6 border-t border-stone">
              {upcoming.map((wk) => (
                <li
                  key={wk.id}
                  className="flex flex-col justify-between gap-3 border-b border-stone py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-[12px] font-medium uppercase tracking-[0.08em] text-mutedAlt">
                      {wk.dateLabel} &middot; {wk.duration}
                    </div>
                    <strong className="mt-0.5 block text-[15px] font-semibold text-ink">
                      {wk.title}
                    </strong>
                    <span className="text-[13px] text-muted">{wk.mentor}</span>
                  </div>
                  <Link href={`/learn/${wk.courseSlug}`} className="mt-btn-ghost shrink-0">
                    Open Course &rarr;
                  </Link>
                </li>
              ))}
            </ol>

            <div className="mt-6">
              <Link href="/courses" className="mt-u text-[14px] font-semibold text-ink">
                Browse all courses &amp; clinics &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
