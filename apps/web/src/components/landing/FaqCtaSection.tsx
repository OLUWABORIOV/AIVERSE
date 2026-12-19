import Link from "next/link";
import { FAQ_ITEMS } from "@/lib/catalog";

export function FaqCtaSection() {
  return (
    <section id="faq" className="bg-bg">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <p className="mt-tiny">Questions</p>
        <h2 className="mt-h2 mt-2">Quick answers</h2>

        <div className="mt-6 grid border-t border-stone md:grid-cols-2 md:gap-x-10">
          {FAQ_ITEMS.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="mt-details border-b border-stone">
              <summary>{item.question}</summary>
              <p className="max-w-[65ch] pb-4 text-[14px] leading-[1.65] text-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="relative mt-16 overflow-hidden rounded-xl bg-cobalt p-8 text-white shadow-[0_18px_44px_rgba(10,29,92,0.18)] md:p-11">
          {/* Decorative 45-degree geometric corner accents */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 260"
            className="pointer-events-none absolute -bottom-10 -right-10 h-[260px] w-[320px] opacity-95"
            fill="none"
          >
            <polygon fill="#0A1D5C" fillOpacity="0.6" points="110,260 320,50 320,260" />
            <polygon fill="#45B8EC" points="170,260 320,110 320,165 225,260" />
            <polygon fill="#E59819" points="250,260 320,190 320,260" />
          </svg>

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-cyanBrand">
                Ready to Begin
              </p>
              <h2 className="mt-2 font-display text-[clamp(24px,2.6vw,34px)] font-bold leading-[1.15] tracking-[-0.025em] text-white">
                Start learning free, or{" "}
                <span className="shadow-[inset_0_-0.14em_0_#E59819]">teach what you know.</span>
              </h2>
              <p className="mt-2.5 max-w-xl text-[15px] text-white/80">
                Try a complete starter course at ₦0, or apply as a verified teacher and keep 75% of
                every course sale.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/learn/prompt-engineering-productivity" className="mt-btn-amber rounded-full">
                Start Free Course &rarr;
              </Link>
              <Link
                href="/teach"
                className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-white/80 px-5 text-[14px] font-semibold text-white transition hover:bg-white hover:text-cobalt"
              >
                Teach on AIVERSE
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
