"use client";

import { useState } from "react";
import { Award, Calendar, CheckCircle, DollarSign, Shield, Users } from "lucide-react";

type RoleTab = "learner" | "creator_admin" | "superadmin";

export default function DashboardPreviewPage() {
  const [role, setRole] = useState<RoleTab>("learner");

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-cyber">3-Tier RBAC Preview</p>
          <h1 className="font-display text-3xl font-extrabold text-ink">Role-Based Dashboards</h1>
        </div>
        <div className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1.5">
          {(["learner", "creator_admin", "superadmin"] as RoleTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setRole(tab)}
              className={`min-h-[40px] rounded-lg px-4 text-xs font-bold capitalize transition ${
                role === tab ? "bg-sovereign text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {role === "learner" && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="font-display text-base font-bold text-sovereign">Active Progress</h2>
            <p className="mt-2 text-sm text-slate-600">Build Your First AI Chatbot (7 / 12 Steps)</p>
            <div className="mt-3 h-2.5 rounded-full bg-slate-200">
              <div className="h-2.5 w-[58%] rounded-full bg-cyber" />
            </div>
          </div>
          <div className="rounded-2xl bg-obsidian p-6 text-white shadow-card">
            <div className="flex items-center gap-2 font-mono text-xs text-cyanAccent">
              <Calendar className="h-4 w-4" /> UPCOMING LIVE CLASS
            </div>
            <h2 className="mt-2 font-display text-base font-bold">Prompt Debugging Clinic</h2>
            <p className="mt-1 text-xs text-slate-300">Thu 19:00 WAT &bull; Email Reminder Sent</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 font-display text-base font-bold text-emerald-700">
              <Award className="h-5 w-5" /> Earned Certificates
            </div>
            <p className="mt-2 text-sm text-slate-700">Create &amp; Publish AI Books</p>
            <p className="mt-1 font-mono text-xs text-cyber">SHA-256 Verified &bull; QR Active</p>
          </div>
        </div>
      )}

      {role === "creator_admin" && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
              <Users className="h-4 w-4 text-cyber" /> Enrolled / Paid Learners
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-sovereign">142 / 98</div>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-800">
              <DollarSign className="h-4 w-4" /> Net Creator Earnings (75%)
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold text-emerald-700">₦686,000</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="text-xs font-bold uppercase text-slate-500">Payout Schedule</div>
            <div className="mt-2 font-display text-lg font-bold text-ink">Next Payout: Friday</div>
            <p className="mt-1 text-xs text-slate-500">Platform Commission: 25% &bull; Paystack Verified</p>
          </div>
        </div>
      )}

      {role === "superadmin" && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-obsidian p-6 text-white shadow-card">
            <div className="flex items-center gap-2 font-mono text-xs text-cyanAccent">
              <Shield className="h-4 w-4" /> PLATFORM GMV
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold">₦4,820,000</div>
            <p className="mt-1 text-xs text-slate-300">25% Commission Retained: ₦1,205,000</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 shadow-card">
            <div className="text-xs font-bold uppercase text-amber-800">Creator Approval Queue</div>
            <p className="mt-2 text-sm font-bold text-ink">3 Pending Applications</p>
            <p className="mt-1 text-xs text-slate-600">Review portfolio &amp; KYC before granting Creator Admin</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-700">
              <CheckCircle className="h-4 w-4" /> Scheduled Payout Batches
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">Weekly Friday Disbursement</p>
            <p className="mt-1 text-xs text-slate-500">7-day cooling window enforced via PostgreSQL Ledger</p>
          </div>
        </div>
      )}
    </main>
  );
}
