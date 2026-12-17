import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="border-b border-stone bg-canvas">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-14 md:px-6 md:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="mt-tiny">Practical AI Learning &middot; Africa</p>

            <h1 className="mt-h1 mt-3">
              <span>Build Real AI Skills.</span>
              <br />
              <span className="mt-hi">Finish with Proof.</span>
            </h1>

            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.65] text-muted">
              Learn practical AI step by step through guided lessons and optional live classes for
              students, businesses, schools, and teams across Africa.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/courses" className="mt-btn">
                Explore Courses &rarr;
              </Link>
              <Link href="/dashboard" className="mt-btn-ghost min-h-[48px]">
                Open Learning App
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-stone pt-5 text-[13px] text-bodyDark">
              <span className="inline-flex items-center gap-2 font-medium text-ink">
                <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                Free starter course
              </span>
              <span className="text-[#9D978D]">&middot;</span>
              <span>Phone or laptop</span>
              <span className="text-[#9D978D]">&middot;</span>
              <span>Verified certificates</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-line bg-white p-2.5">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-bone">
                <Image
                  src="/images/hero-africa-learner.jpg"
                  alt="Young African woman learning practical AI on her laptop"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
