"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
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
        setError("Please sign in first before submitting your Creator Admin application.");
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
      setStatusMsg("Submitted! Your application is now saved in Supabase for Superadmin review.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit application.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <p className="font-mono text-xs font-bold uppercase text-cyber">Creator Marketplace</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink">
          Apply to Become a Creator Admin
        </h1>
        <p className="mt-2 text-xs text-slate-600">
          Publish locked AI courses, host scheduled live classes, and earn 75% net revenue via
          automated Paystack payouts once approved by Superadmin.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            {error}{" "}
            {error.includes("sign in") && (
              <Link href="/login" className="underline">Go to Login &rarr;</Link>
            )}
          </div>
        )}
        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {statusMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Proposed AI Course Topic</label>
            <input
              required
              value={sampleTopic}
              onChange={(e) => setSampleTopic(e.target.value)}
              placeholder="e.g. AI Video Generation for Small Businesses"
              className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Portfolio / LinkedIn / GitHub URL</label>
            <input
              required
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/yourhandle"
              className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Short Bio &amp; Teaching Experience</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell Superadmin what practical AI skills you will teach..."
              className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-slate-700">Bank Name (for Payouts)</label>
              <input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="GTBank / Kuda / Zenith"
                className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Account Number</label>
              <input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="0123456789"
                className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="min-h-[48px] w-full rounded-lg bg-sovereign text-sm font-bold text-white hover:bg-cyber disabled:opacity-60"
          >
            {loading ? "Submitting to Supabase..." : "Submit Creator Application"}
          </button>
        </form>
      </div>
    </main>
  );
}