import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-obsidian text-slate-300 print:hidden">
      <div className="mx-auto max-w-[1240px] px-5 py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyanAccent/30 bg-obsidianCard text-cyanAccent shadow-glowCyan">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  AIVERSE
                </span>
                <span className="rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
                  AFRICA
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-md font-display text-2xl font-bold leading-snug text-white">
              Applied AI mastery,{" "}
              <span className="font-serif italic font-normal text-cyanAccent">
                crafted with rigor
              </span>{" "}
              across Africa.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Guided self-paced courses, intimate live creator clinics, anti-skip comprehension gates,
              and tamper-proof SHA-256 credentials built for builders, schools, and teams.
            </p>

            <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Anti-Skip FSM &bull; B2 Hashed HLS &bull; Paystack Ledger
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyanAccent">
                Learning Tracks
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link href="/#courses" className="transition hover:text-white">
                    Students &amp; Builders
                  </Link>
                </li>
                <li>
                  <Link href="/#courses" className="transition hover:text-white">
                    Business &amp; Creators
                  </Link>
                </li>
                <li>
                  <Link href="/#courses" className="transition hover:text-white">
                    Government &amp; Civil Service
                  </Link>
                </li>
                <li>
                  <Link href="/#courses" className="transition hover:text-white">
                    Schools &amp; Kids AI Lab
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyanAccent">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link href="/learn/ai-chatbot-101" className="transition hover:text-white">
                    Interactive Locked Player
                  </Link>
                </li>
                <li>
                  <Link href="/#workshops" className="transition hover:text-white">
                    Live Creator Workshops
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="transition hover:text-white">
                    Executive Command Center
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-white">
                    Member Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyanAccent">
                Creators
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link href="/teach" className="transition hover:text-white">
                    Apply to Teach (75% Net)
                  </Link>
                </li>
                <li>
                  <Link href="/teach" className="transition hover:text-white">
                    Media Encryption &amp; Watermark
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="transition hover:text-white">
                    Create Free Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} AIVERSE Africa. Verified Applied AI Education.</p>
          <p className="font-mono text-[11px] text-slate-400">
            LAGOS &bull; NAIROBI &bull; ACCRA &bull; KIGALI
          </p>
        </div>
      </div>
    </footer>
  );
}
