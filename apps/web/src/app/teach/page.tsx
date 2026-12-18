"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { NigerianBankSelect } from "@/components/NigerianBankSelect";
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
        setError("Please sign in first before submitting your teacher application.");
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
      setStatusMsg("Application submitted! Our team will review it and notify you soon.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit application right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-bg py-12 md:py-16">
      <div className="mx-auto grid max-w-[1200px] items-start gap-12 px-[5vw] md:px-6 lg:grid-cols-12">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <p className="mt-tiny">Teachers &amp; Creators</p>

          <h1 className="mt-h1 mt-2">
            Teach Practical AI.
            <br />
            <span className="mt-hi">Keep 75% of Every Sale.</span>
          </h1>

          <p className="mt-4 max-w-xl text-[16px] leading-[1.6] text-muted">
            Publish structured video courses, host optional live online clinics, and reach learners
            across Nigeria and Africa while keeping your lessons protected.
          </p>

          <div className="mt-7 border border-line bg-white p-2.5">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-bone">
              <Image
                src="/images/workshop-africa-class.jpg"
                alt="African teachers and builders collaborating in a workshop"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <ul className="mt-7 border-t border-stone">
            <li className="border-b border-stone py-3.5">
              <strong className="flex items-start gap-2.5 text-[15px] font-semibold text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>75% creator payout in Naira</span>
              </strong>
              <small className="mt-0.5 block pl-[26px] text-[14px] text-muted">
                See every course sale clearly and receive scheduled payouts directly to your
                Nigerian bank account.
              </small>
            </li>
            <li className="border-b border-stone py-3.5">
              <strong className="flex items-start gap-2.5 text-[15px] font-semibold text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>Protected lesson videos</span>
              </strong>
              <small className="mt-0.5 block pl-[26px] text-[14px] text-muted">
                Your lesson videos and workbooks stay private to enrolled students only.
              </small>
            </li>
            <li className="border-b border-stone py-3.5">
              <strong className="flex items-start gap-2.5 text-[15px] font-semibold text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>Optional live classes</span>
              </strong>
              <small className="mt-0.5 block pl-[26px] text-[14px] text-muted">
                Host weekend Q&amp;A sessions and live workshops directly from your teacher studio.
              </small>
            </li>
          </ul>
        </div>

        {/* Right Application Card */}
        <div className="mt-card p-7 md:p-9 lg:col-span-6">
          <p className="mt-tiny">Direct Application</p>
          <h2 className="mt-h2 mt-1.5">Apply to Teach on AIVERSE</h2>
          <p className="mt-2 text-[14px] text-muted">
            Share what practical AI skill you want to teach and your bank details for payouts.
          </p>

          {error && (
            <div className="mt-5 border border-ink bg-canvas p-3.5 text-[13px] font-medium text-ink">
              {error}{" "}
              {error.includes("sign in") && (
                <Link href="/login" className="mt-u font-semibold">
                  Go to Sign In &rarr;
                </Link>
              )}
            </div>
          )}
          {statusMsg && (
            <div className="mt-5 flex items-start gap-2.5 border border-ink bg-accent/25 p-3.5 text-[13px] font-semibold text-ink">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <span>{statusMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-ink">
                Proposed AI Course Topic
              </label>
              <input
                required
                value={sampleTopic}
                onChange={(e) => setSampleTopic(e.target.value)}
                placeholder="e.g. AI Video Generation for Small Businesses"
                className="mt-input mt-1.5"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink">
                Portfolio, Website, or Social Link
              </label>
              <input
                required
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourwebsite.com or LinkedIn profile"
                className="mt-input mt-1.5"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink">
                Short Bio &amp; Teaching Experience
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share what practical skills students will build in your course..."
                className="mt-input mt-1.5 min-h-[110px] py-3"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="bank-name" className="block text-[13px] font-semibold text-ink">
                  Bank Name (for Payouts)
                </label>
                <NigerianBankSelect id="bank-name" value={bankName} onChange={setBankName} />
              </div>
              <div>
                <label htmlFor="account-number" className="block text-[13px] font-semibold text-ink">
                  Account Number (10 digits)
                </label>
                <input
                  id="account-number"
                  inputMode="numeric"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="0123456789"
                  className="mt-input mt-1.5"
                />
              </div>
            </div>

            <button disabled={loading} className="mt-btn mt-2 w-full">
              {loading ? "Submitting..." : "Submit Teacher Application"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
