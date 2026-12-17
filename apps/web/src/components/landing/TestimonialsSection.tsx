import { TESTIMONIALS } from "@/lib/catalog";

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="border-b border-stone bg-bg">
      <div className="mx-auto max-w-[1160px] px-[5vw] py-16 md:px-6 md:py-24">
        <p className="mt-tiny">Testimonials</p>
        <h2 className="mt-h2 mt-2">
          Real stories from learners <span className="mt-hi">across Africa</span>
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <blockquote key={t.author} className="mt-card flex flex-col justify-between p-7">
              <p className="text-[15px] leading-[1.65] text-ink">&ldquo;{t.quote}&rdquo;</p>
              <footer className="mt-6 border-t border-line pt-4">
                <div className="text-[14px] font-semibold text-ink">{t.author}</div>
                <div className="text-[13px] text-muted">{t.role}</div>
                <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-mutedAlt">
                  {t.track}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
