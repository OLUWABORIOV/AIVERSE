"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, Check, CheckCircle2, Copy, Printer, ShieldCheck } from "lucide-react";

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
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!params.hash) return;
    fetch(`${API_URL}/certificates/verify/${params.hash}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Invalid certificate ID");
        setCert(data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Verification failed"));
  }, [params.hash]);

  async function handleCopyLink() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-74px)] bg-sand px-5 py-12">
      <div className="mx-auto max-w-3xl">
        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-7 text-center text-sm font-bold text-rose-700 shadow-card">
            {error}
          </div>
        )}

        {cert && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Verified Authentic AIVERSE Credential
              </span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={handleCopyLink}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-stoneLine bg-white px-4 text-xs font-bold text-espresso transition hover:border-sovereign"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied Link" : "Copy Verify Link"}
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-obsidian px-5 text-xs font-bold text-white transition hover:bg-sovereign"
                >
                  <Printer className="h-4 w-4 text-cyanAccent" /> Print / Save PDF
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border-2 border-sovereign bg-parchment shadow-atelier">
              <div className="blueprint-grid px-8 py-9 text-white md:px-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyanAccent/35 bg-obsidianCard text-cyanAccent">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <span className="font-display text-xl font-extrabold tracking-wide">
                      AIVERSE AFRICA
                    </span>
                  </div>
                  <span className="rounded-full border border-cyanAccent/40 bg-cyanAccent/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
                    Verified Completion
                  </span>
                </div>
                <h1 className="mt-6 font-serif text-4xl italic tracking-tight text-white md:text-5xl">
                  Certificate of Achievement
                </h1>
              </div>

              <div className="bg-white p-8 md:p-10">
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  Awarded To
                </p>
                <div className="mt-2 font-display text-3xl font-extrabold text-sovereign md:text-4xl">
                  {cert.learner_name}
                </div>
                <p className="mt-4 text-sm text-slate-600">
                  for successfully completing all verified anti-skip modules and mandatory
                  comprehension assessments in:
                </p>
                <div className="mt-4 rounded-2xl border border-stoneLine bg-parchment p-5 font-display text-xl font-extrabold text-espresso">
                  {cert.course_title}
                </div>

                <div className="mt-7 grid gap-5 border-t border-stoneLine pt-6 sm:grid-cols-2">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Date Issued
                    </div>
                    <div className="mt-1 text-sm font-bold text-espresso">
                      {new Date(cert.issued_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Program Track
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm font-bold capitalize text-sovereign">
                      <Award className="h-4 w-4 text-cyber" /> {cert.vertical} AI Track
                    </div>
                  </div>
                </div>

                <div className="mt-7 break-all rounded-2xl bg-obsidian p-4 font-mono text-[11px] text-cyanAccent">
                  <span className="text-slate-400">SHA-256 Verification ID: </span>
                  {cert.cert_sha256_hash}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
