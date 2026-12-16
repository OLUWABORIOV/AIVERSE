"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, Printer, ShieldCheck } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface CertData {
  valid: boolean;
  cert_sha256_hash: string;
  issued_at: string;
  learner_name: string;
  course_title: string;
  vertical: string;
}

export default function VerifyCertificatePage() {
  const params = useParams<{ hash: string }>();
  const [cert, setCert] = useState<CertData | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!params.hash) return;
    fetch(`${API_URL}/certificates/verify/${params.hash}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Invalid certificate hash");
        setCert(data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Verification failed"));
  }, [params.hash]);

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-bold text-rose-700">
          {error}
        </div>
      )}

      {cert && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Cryptographically Verified by AIVERSE PostgreSQL Registry
            </span>
            <button
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sovereign px-4 text-xs font-bold text-white hover:bg-cyber"
            >
              <Printer className="h-4 w-4" /> Print / Save Certificate PDF
            </button>
          </div>

          {/* Printable Executive Certificate Card */}
          <div className="overflow-hidden rounded-2xl border-2 border-sovereign bg-white shadow-card">
            <div className="blueprint-grid px-8 py-7 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-7 w-7 text-cyanAccent" />
                  <span className="font-display text-xl font-extrabold tracking-wide">AIVERSE AFRICA</span>
                </div>
                <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-cyan-300">
                  Anti-Skip Verified Credential
                </span>
              </div>
              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">
                Certificate of Verified Completion
              </h1>
            </div>

            <div className="p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                This certifies that
              </p>
              <div className="mt-2 font-display text-3xl font-extrabold text-sovereign">
                {cert.learner_name}
              </div>
              <p className="mt-4 text-sm text-slate-600">
                has genuinely completed all locked lessons, interval-verified media sessions, and mandatory follow-up assessments for:
              </p>
              <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/60 p-4 font-display text-xl font-extrabold text-ink">
                {cert.course_title}
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">Issued Date</div>
                  <div className="mt-1 text-sm font-bold text-ink">
                    {new Date(cert.issued_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">Audience Track</div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-bold capitalize text-sovereign">
                    <Award className="h-4 w-4 text-cyber" /> {cert.vertical} AI Track
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] text-cyanAccent break-all">
                <span className="text-slate-400">SHA-256 Digest: </span>
                {cert.cert_sha256_hash}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}