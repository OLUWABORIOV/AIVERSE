"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Calendar, CheckCircle2, Lock, Wallet } from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function TeachApplyPage() {
  const [bio, setBio] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [sampleTopic, setSampleTopic] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setError("Please sign in first before submitting your creator application.");
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_URL}/auth/creator-apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          bio,
          portfolio_url: portfolioUrl,
          sample_topic: sampleTopic,
          bank_name: bankName,
          account_number: accountNumber,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Submission failed");
      setStatusMsg("Application submitted! Our review team will notify you once approved.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit application right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-sand py-14 md:py-20">
      <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-5 lg:grid-cols-12">
        {/* Left Editorial Storytelling Column (Workshop Template Inspiration) */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-terracotta/25 bg-terracottaSoft px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-terracotta">
            Creator Faculty Application
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-espresso md:text-5xl">
            Teach Applied AI.{" "}
            <span className="font-serif italic font-normal text-sovereign">
              Earn 75% Net.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Publish structured courses, run intimate live workshops, and protect your video IP
            with Backblaze B2 fingerprinting and forensic learner watermarks.
          </p>

          <div className="mt-7 overflow-hidden rounded-3xl border border-stoneLine bg-white p-3 shadow-card">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/workshop-studio.jpg"
                alt="AIVERSE Creator Studio Workshop"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stoneLine bg-parchment p-4">
              <Wallet className="h-5 w-5 text-terracotta" />
              <div className="mt-2 font-display text-base font-extrabold text-espresso">
                75% Creator Split
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Automated Naira settlements on a transparent 7-day hold ledger.
              </p>
            </div>
            <div className="rounded-2xl border border-stoneLine bg-parchment p-4">
              <Lock className="h-5 w-5 text-sovereign" />
              <div className="mt-2 font-display text-base font-extrabold text-espresso">
                Encrypted Media
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                SHA-256 asset hashing and 15-min signed HLS leases prevent leaks.
              </p>
            </div>
            <div className="rounded-2xl border border-stoneLine bg-parchment p-4">
              <Calendar className="h-5 w-5 text-cyber" />
              <div className="mt-2 font-display text-base font-extrabold text-espresso">
                Live Clinics
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Schedule optional interactive workshops right inside Creator Studio.
              </p>
            </div>
          </div>
        </div>

        {/* Right Application Card */}
        <div className="rounded-3xl border border-stoneLine bg-white p-7 shadow-atelier md:p-9 lg:col-span-6">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyber">
            Direct Application
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-espresso">
            Apply to Teach on AIVERSE
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Tell us what practical AI workflow you want to teach and where your automated payouts
            should settle.
          </p>

          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
              {error}{" "}
              {error.includes("sign in") && (
                <Link href="/login" className="underline">
                  Go to Login &rarr;
                </Link>
              )}
            </div>
          )}
          {statusMsg && (
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold text-espresso">Proposed AI Course Topic</label>
              <input
                required
                value={sampleTopic}
                onChange={(e) => setSampleTopic(e.target.value)}
                placeholder="e.g. AI Video Generation for Small Businesses"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-espresso">
                Portfolio / LinkedIn / GitHub URL
              </label>
              <input
                required
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/yourhandle"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-espresso">
                Short Bio &amp; Teaching Experience
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share what practical AI skills you will teach..."
                className="mt-1.5 w-full rounded-xl border border-stoneLine bg-parchment p-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-espresso">
                  Bank Name (for Payouts)
                </label>
                <input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="GTBank / Opay / Kuda"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-espresso">Account Number</label>
                <input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="0123456789"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              disabled={loading}
              className="mt-2 min-h-[50px] w-full rounded-full bg-obsidian text-sm font-bold text-white transition hover:bg-sovereign disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Creator Application"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
