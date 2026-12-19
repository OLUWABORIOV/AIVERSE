import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Video } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-stone bg-canvas/85">
      {/* Decorative 45-degree geometric chevron & triangle backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-24 -top-16 h-[520px] w-[520px] opacity-90 lg:-right-12 lg:h-[620px] lg:w-[620px]"
        fill="none"
      >
        <polygon fill="#E6F6FD" points="260,0 600,0 600,340 420,160" />
        <polygon fill="#45B8EC" fillOpacity="0.16" points="380,0 600,0 600,220 490,110" />
        <polygon fill="#45B8EC" fillOpacity="0.22" points="600,280 600,360 360,600 280,600" />
        <polygon fill="#E59819" fillOpacity="0.88" points="600,150 600,196 420,376 374,330" />
      </svg>

      <div className="relative mx-auto max-w-[1160px] px-[5vw] py-14 md:px-6 md:py-22">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cobalt/15 bg-iceTint/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-cobalt shadow-sm">
              <span className="h-2 w-2 rounded-full bg-amberBrand" />
              Practical AI Learning &middot; Africa
            </span>

            <h1 className="mt-h1 mt-4">
              <span>Build Real AI Skills.</span>
              <br />
              <span className="mt-hi">Finish with Proof.</span>
            </h1>

            <p className="mt-5 max-w-[520px] text-[16px] font-medium leading-[1.68] text-muted">
              Learn AI Governance, Workflow Automation, and practical AI step by step through
              prerecorded YouTube classes, downloadable policy docs, and live clinics across Africa.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/learn/ai-governance-africa" className="mt-btn">
                Try Free AI Governance &rarr;
              </Link>
              <Link href="/app" className="mt-btn-ghost min-h-[48px]">
                Open Learning App
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-stone pt-5 text-[13px] font-medium text-bodyDark">
              <span className="inline-flex items-center gap-2 font-bold text-ink">
                <span className="h-[8px] w-[8px] rounded-full bg-openGreen" />
                Free practice courses
              </span>
              <span className="text-stone">&middot;</span>
              <span>Video + downloadable docs</span>
              <span className="text-stone">&middot;</span>
              <span>Verified certificates</span>
            </div>
          </div>

          {/* Architectural Optical-Glass Stage */}
          <div className="relative lg:col-span-6">
            {/* Ambient refracted light orbs behind frosted stage */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-8 top-6 h-48 w-48 rounded-full bg-cyanBrand/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 -right-4 h-52 w-52 rounded-full bg-cobalt/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 right-12 h-32 w-32 rounded-full bg-amberBrand/20 blur-2xl"
            />

            <div className="relative rounded-2xl border border-white/85 bg-white/55 p-2.5 shadow-[0_24px_60px_-15px_rgba(18,51,156,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-3">
              {/* Crisp corner accent triangles */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                className="pointer-events-none absolute -left-2 -top-2 h-7 w-7"
              >
                <polygon fill="#45B8EC" points="0,0 36,0 0,36" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                className="pointer-events-none absolute -bottom-2 -right-2 h-7 w-7"
              >
                <polygon fill="#E59819" points="36,0 36,36 0,36" />
              </svg>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-bg">
                <Image
                  src="/images/hero-3d-glass.png"
                  alt="Architectural frosted optical glass layers in Royal Cobalt, Electric Sky Cyan, and Warm Amber Gold"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>

              {/* Floating Optical-Glass HUD Pills (anchored outside focal center) */}
              <div className="glass-float mt-3 flex items-center gap-2.5 px-3.5 py-2.5 sm:absolute sm:-left-6 sm:bottom-8 sm:mt-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt text-white shadow-sm">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-extrabold text-ink">
                    AI Governance &middot; 3 Templates
                  </div>
                  <div className="truncate text-[11px] font-medium text-muted">
                    NDPA &amp; bias audit ready
                  </div>
                </div>
              </div>

              <div className="glass-float mt-2 flex items-center gap-2.5 px-3.5 py-2.5 sm:absolute sm:-right-4 sm:top-8 sm:mt-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amberBrand text-navy shadow-sm">
                  <Video className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-extrabold text-ink">
                    Live + Prerecorded Clinics
                  </div>
                  <div className="truncate text-[11px] font-medium text-muted">
                    Alerts ahead of class
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
