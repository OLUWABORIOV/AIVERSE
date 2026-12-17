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

        <div className="mt-card mt-16 flex flex-col justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="mt-tiny">Ready to Begin</p>
            <h2 className="mt-h2 mt-2">
              Start learning free, or <span className="mt-hi">teach what you know.</span>
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-muted">
              Try a complete starter course at ₦0, or apply as a verified teacher and keep 75% of
              every course sale.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/learn/ai-book-creation" className="mt-btn">
              Start Free Course &rarr;
            </Link>
            <Link href="/teach" className="mt-btn-ghost min-h-[48px]">
              Teach on AIVERSE
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
