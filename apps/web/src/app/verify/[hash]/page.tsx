"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Copy, Printer } from "lucide-react";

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
    <main className="min-h-[calc(100vh-60px)] bg-bg px-[5vw] py-12 md:px-6">
      <div className="mx-auto max-w-3xl">
        {error && (
          <div className="mt-card border-ink p-7 text-center text-[15px] font-medium text-ink">
            {error}
          </div>
        )}

        {cert && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <span className="inline-flex items-center gap-2 border border-line bg-white px-4 py-2 text-[13px] font-semibold text-ink">
                <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
                Verified AIVERSE Completion Certificate
              </span>
              <div className="flex flex-wrap gap-2.5">
                <button onClick={handleCopyLink} className="mt-btn-ghost">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied Link" : "Copy Link"}
                </button>
                <button onClick={() => window.print()} className="mt-btn-sm">
                  <Printer className="h-4 w-4" /> Print / Save PDF
                </button>
              </div>
            </div>

            <div className="border-2 border-ink bg-white">
              <div className="h-2 w-full bg-accent" />
              <div className="border-b border-line bg-canvas px-8 py-8 md:px-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.22em] text-ink">
                    AIVERSE <span className="mt-u font-normal">AFRICA</span>
                  </span>
                  <span className="border border-ink bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                    Verified Completion
                  </span>
                </div>
                <h1 className="mt-h1 mt-6">
                  Certificate of <span className="mt-hi">Achievement</span>
                </h1>
              </div>

              <div className="p-8 md:p-10">
                <p className="mt-tiny">Awarded To</p>
                <div className="mt-2 text-[30px] font-semibold tracking-[-0.03em] text-ink md:text-[36px]">
                  {cert.learner_name}
                </div>
                <p className="mt-4 text-[15px] text-muted">
                  for successfully completing all guided lessons and practical check-ins in:
                </p>
                <div className="mt-4 border border-stone bg-canvas p-5 text-[20px] font-semibold tracking-[-0.02em] text-ink">
                  {cert.course_title}
                </div>

                <div className="mt-7 grid gap-5 border-t border-stone pt-6 sm:grid-cols-2">
                  <div>
                    <div className="mt-tiny">Date Issued</div>
                    <div className="mt-1 text-[15px] font-semibold text-ink">
                      {new Date(cert.issued_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="mt-tiny">Program Track</div>
                    <div className="mt-1 text-[15px] font-semibold capitalize text-ink">
                      {cert.vertical} Track
                    </div>
                  </div>
                </div>

                <div className="mt-7 break-all border border-stone bg-bg p-4 text-[12px] text-bodyDark">
                  <span className="font-semibold text-ink">Certificate ID: </span>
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
