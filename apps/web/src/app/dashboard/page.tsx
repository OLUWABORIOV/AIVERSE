"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  Banknote,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileKey2,
  Layers,
  Lock,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

type RoleMode = "superadmin" | "creator_admin" | "learner";
type AdminSection = "overview" | "approvals" | "courses" | "users" | "finance";

interface AdminOverview {
  metrics: {
    total_users: number;
    learners: number;
    creators: number;
    superadmins: number;
    total_courses: number;
    published_courses: number;
    pending_applications: number;
    scheduled_live_classes: number;
    gmv_kobo: number;
    platform_commission_kobo: number;
    creator_net_kobo: number;
    default_commission_pct: number;
  };
  profiles: {
    id: string;
    full_name: string;
    email: string;
    role: string;
    vertical: string;
    created_at: string;
  }[];
  courses: {
    id: string;
    title: string;
    slug: string;
    vertical: string;
    price_kobo: number;
    status: string;
    is_official: boolean;
  }[];
  applications: {
    id: string;
    sample_topic: string;
    portfolio_url: string;
    bio: string;
    status: string;
    bank_name: string | null;
    account_number: string | null;
    platform_commission_pct: number;
    profiles?: { full_name: string; email: string; role: string } | null;
  }[];
  ledger: {
    id: string;
    gross_kobo: number;
    gateway_fee_kobo: number;
    platform_commission_pct: number;
    platform_fee_kobo: number;
    creator_net_kobo: number;
    eligible_at: string;
    paid_at: string | null;
    created_at: string;
  }[];
  live_classes: {
    id: string;
    title: string;
    starts_at: string;
    duration_min: number;
    meeting_url: string;
  }[];
}

function naira(kobo: number): string {
  return `₦${Math.round(kobo / 100).toLocaleString("en-NG")}`;
}

export default function ExecutiveCommandCenter() {
  const [roleMode, setRoleMode] = useState<RoleMode>("superadmin");
  const [adminTab, setAdminTab] = useState<AdminSection>("overview");
  const [token, setToken] = useState<string | null>(null);
  const [myRole, setMyRole] = useState<string>("learner");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [publicCourses, setPublicCourses] = useState<AdminOverview["courses"]>([]);
  const [publicLive, setPublicLive] = useState<AdminOverview["live_classes"]>([]);
  const [commissionInputs, setCommissionInputs] = useState<Record<string, string>>({});
  const [appFilter, setAppFilter] = useState<string>("all");
  const [userSearch, setUserSearch] = useState<string>("");
  const [notice, setNotice] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  // Creator forms
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSummary, setCourseSummary] = useState("");
  const [courseVertical, setCourseVertical] = useState("student");
  const [coursePrice, setCoursePrice] = useState("10000");

  const [liveCourseId, setLiveCourseId] = useState("");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDate, setLiveDate] = useState("2026-12-20T18:00");
  const [liveUrl, setLiveUrl] = useState("https://meet.jit.si/aiverse-live-clinic");

  const [hashResult, setHashResult] = useState<{
    filename: string;
    size_bytes: number;
    content_sha256: string;
    b2_private_object_path: string;
    signed_preview_url: string;
  } | null>(null);

  async function refreshData(accessToken: string | null) {
    setBusy(true);
    try {
      const [cRes, lRes] = await Promise.all([
        fetch(`${API_URL}/courses`),
        fetch(`${API_URL}/courses/live-classes`),
      ]);
      if (cRes.ok) {
        const list = await cRes.json();
        setPublicCourses(list);
        if (list.length > 0 && !liveCourseId) setLiveCourseId(list[0].id);
      }
      if (lRes.ok) setPublicLive(await lRes.json());

      if (accessToken) {
        const meRes = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          setMyRole(me.role);
          if (me.role === "superadmin") {
            const ovRes = await fetch(`${API_URL}/admin/overview`, {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (ovRes.ok) {
              const data: AdminOverview = await ovRes.json();
              setOverview(data);
              if (data.courses.length > 0 && !liveCourseId) setLiveCourseId(data.courses[0].id);
            }
          }
        }
      }
    } catch {
      setNotice("Could not sync with FastAPI right now — check Terminal 1 and click Sync DB.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const t = data.session?.access_token ?? null;
      setToken(t);
      refreshData(t);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleReview(appId: string, approve: boolean) {
    if (!token) return;
    const pct = Number(commissionInputs[appId] ?? "25");
    const res = await fetch(`${API_URL}/auth/creator-applications/${appId}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ approve, platform_commission_pct: pct }),
    });
    const json = await res.json();
    setNotice(res.ok ? `${json.message} (Platform split: ${pct}%)` : json.detail || "Failed");
    refreshData(token);
  }

  async function handleRoleChange(userId: string, role: string) {
    if (!token) return;
    const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ role }),
    });
    const json = await res.json();
    setNotice(res.ok ? json.message : json.detail || "Failed");
    refreshData(token);
  }

  async function handleCourseStatus(courseId: string, status: string) {
    if (!token) return;
    const res = await fetch(`${API_URL}/admin/courses/${courseId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    setNotice(res.ok ? json.message : json.detail || "Failed");
    refreshData(token);
  }

  async function handleSimulateSale() {
    if (!token || !overview || overview.courses.length === 0) {
      setNotice("Publish at least one course in Creator Studio first to simulate a Paystack sale!");
      return;
    }
    const targetCourse = overview.courses[0];
    const res = await fetch(`${API_URL}/admin/simulate-sale`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ course_id: targetCourse.id, commission_pct: 25.0 }),
    });
    const json = await res.json();
    setNotice(res.ok ? json.message : json.detail || "Sale simulation failed");
    refreshData(token);
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const res = await fetch(`${API_URL}/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: courseTitle,
        summary: courseSummary,
        vertical: courseVertical,
        price_ngn: Number(coursePrice) || 0,
      }),
    });
    const json = await res.json();
    setNotice(res.ok ? `Course "${json.course.title}" published to PostgreSQL!` : json.detail || "Failed");
    if (res.ok) {
      setCourseTitle("");
      setCourseSummary("");
      refreshData(token);
    }
  }

  async function handleScheduleLive(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !liveCourseId) return;
    const res = await fetch(`${API_URL}/courses/live-classes`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        course_id: liveCourseId,
        title: liveTitle,
        starts_at: new Date(liveDate).toISOString(),
        duration_min: 60,
        meeting_url: liveUrl,
      }),
    });
    const json = await res.json();
    setNotice(res.ok ? `Live class "${json.live_class.title}" scheduled!` : json.detail || "Failed");
    if (res.ok) {
      setLiveTitle("");
      refreshData(token);
    }
  }

  async function handleHashFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setNotice("Computing SHA-256 digest in Python FastAPI...");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_URL}/media/hash-asset`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const json = await res.json();
    if (res.ok) {
      setHashResult(json);
      setNotice(`Hashed "${json.filename}" (${(json.size_bytes / 1024).toFixed(1)} KB) for Backblaze B2!`);
    } else {
      setNotice(json.detail || "Hashing failed");
    }
  }

  const m = overview?.metrics;
  const filteredApps = (overview?.applications || []).filter((a) =>
    appFilter === "all" ? true : a.status === appFilter
  );
  const filteredUsers = (overview?.profiles || []).filter(
    (p) =>
      p.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      p.full_name.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-72px)] bg-ice">
      {/* Top Role Workspace Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-obsidian px-3 py-1 font-mono text-[11px] font-bold uppercase text-cyanAccent">
              <ShieldCheck className="h-3.5 w-3.5" />
              DB Role: {myRole}
            </span>
            <button
              onClick={() => refreshData(token)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin text-cyber" : ""}`} />
              Sync DB
            </button>
          </div>

          <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: "superadmin", label: "Superadmin Command" },
                { id: "creator_admin", label: "Creator Studio" },
                { id: "learner", label: "Learner Portal" },
              ] as { id: RoleMode; label: string }[]
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => setRoleMode(r.id)}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition ${
                  roleMode === r.id
                    ? "bg-obsidian text-cyanAccent shadow-sm"
                    : "text-slate-600 hover:text-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notice && (
        <div className="mx-auto mt-4 max-w-[1320px] px-5">
          <div className="flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-sovereign">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} className="text-slate-400 hover:text-ink">
              &times;
            </button>
          </div>
        </div>
      )}

      {/* ==================== SUPERADMIN EXECUTIVE COMMAND CENTER ==================== */}
      {roleMode === "superadmin" && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-6 lg:grid-cols-12">
          {/* Dark Obsidian Left Sidebar */}
          <aside className="rounded-2xl bg-obsidian p-4 text-slate-200 shadow-card lg:col-span-3 lg:self-start">
            <div className="border-b border-slate-800 pb-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
                Governance Console
              </div>
              <div className="mt-0.5 font-display text-base font-extrabold text-white">
                Superadmin HQ
              </div>
            </div>

            <nav className="mt-3 space-y-1">
              {(
                [
                  { id: "overview", label: "Executive Overview", icon: Activity, badge: null },
                  {
                    id: "approvals",
                    label: "Creator Approvals",
                    icon: UserCheck,
                    badge: m?.pending_applications ?? 0,
                  },
                  {
                    id: "courses",
                    label: "Course Moderation",
                    icon: BookOpen,
                    badge: m?.total_courses ?? 0,
                  },
                  {
                    id: "users",
                    label: "Users & RBAC",
                    icon: Users,
                    badge: m?.total_users ?? 0,
                  },
                  {
                    id: "finance",
                    label: "Finance & Payouts",
                    icon: Banknote,
                    badge: overview?.ledger.length ?? 0,
                  },
                ] as { id: AdminSection; label: string; icon: typeof Activity; badge: number | null }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setAdminTab(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                      active
                        ? "bg-sovereign text-white shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? "text-cyanAccent" : "text-slate-400"}`} />
                      {item.label}
                    </span>
                    {item.badge !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          active ? "bg-obsidian text-cyanAccent" : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* System Security Posture */}
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-[11px]">
              <div className="font-mono text-[10px] font-bold uppercase text-cyanAccent">
                Security Telemetry
              </div>
              <ul className="mt-2 space-y-1.5 text-slate-300">
                <li className="flex items-center justify-between">
                  <span>PostgreSQL 17 RLS</span>
                  <span className="font-mono text-emerald-400">12/12 ON</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>B2 Media Token TTL</span>
                  <span className="font-mono text-cyanAccent">15 min</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Anti-Skip Gate</span>
                  <span className="font-mono text-emerald-400">&ge;85% + Quiz</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Payout Hold</span>
                  <span className="font-mono text-amber-300">7-Day Lock</span>
                </li>
              </ul>
            </div>
          </aside>

          {/* Main Executive Workspace */}
          <main className="space-y-6 lg:col-span-9">
            {/* 4 Executive KPI Cards (Always visible at top of Superadmin) */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl bg-obsidian p-5 text-white shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase text-cyanAccent">
                  Platform GMV (Live)
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold">
                  {naira(m?.gmv_kobo ?? 0)}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Commission Retained: <strong className="text-emerald-400">{naira(m?.platform_commission_kobo ?? 0)}</strong>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
                  Total Registered Users
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-ink">
                  {m?.total_users ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {m?.learners ?? 0} Learners &bull; {m?.creators ?? 0} Creators &bull; {m?.superadmins ?? 0} Admin
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
                  Pending Creator Queue
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-amber-600">
                  {m?.pending_applications ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Requires KYC &amp; commission approval
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase text-slate-500">
                  Courses &amp; Live Classes
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-sovereign">
                  {m?.published_courses ?? 0} / {m?.total_courses ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Published &bull; {m?.scheduled_live_classes ?? 0} Live Sessions
                </div>
              </div>
            </div>

            {/* OVERVIEW VIEW */}
            {adminTab === "overview" && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-extrabold text-ink">
                      Quick Action: Creator Queue
                    </h2>
                    <button
                      onClick={() => setAdminTab("approvals")}
                      className="text-xs font-bold text-cyber hover:underline"
                    >
                      Open All &rarr;
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(overview?.applications || []).slice(0, 3).map((a) => (
                      <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div>
                          <div className="text-xs font-bold text-ink">{a.sample_topic}</div>
                          <div className="text-[11px] text-slate-500">
                            {a.profiles?.email} &bull; {a.bank_name || "No bank"}
                          </div>
                        </div>
                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-sovereign">
                          {a.status}
                        </span>
                      </div>
                    ))}
                    {(overview?.applications || []).length === 0 && (
                      <p className="text-xs text-slate-500">No creator applications submitted yet.</p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-extrabold text-ink">
                      Revenue Split &amp; Sandbox Test
                    </h2>
                    <button
                      onClick={handleSimulateSale}
                      className="inline-flex items-center gap-1 rounded-lg bg-sovereign px-3 py-1.5 text-[11px] font-bold text-white hover:bg-cyber"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-cyanAccent" />
                      Simulate Sale
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Click <strong>Simulate Sale</strong> to execute a real double-entry Paystack split into PostgreSQL (1.5% + ₦100 gateway fee &rarr; 25% Platform / 75% Creator + 7-day cooling hold).
                  </p>
                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Commission Retained</span>
                      <strong className="text-sovereign">{naira(m?.platform_commission_kobo ?? 0)}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Creator Net Payable</span>
                      <strong className="text-emerald-700">{naira(m?.creator_net_kobo ?? 0)}</strong>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="flex h-full w-full">
                        <div className="h-full w-1/4 bg-sovereign" title="25% Platform" />
                        <div className="h-full w-3/4 bg-cyber" title="75% Creator" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CREATOR APPROVALS VIEW */}
            {adminTab === "approvals" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Creator Applications &amp; Commission Split Gate
                  </h2>
                  <div className="flex gap-1.5">
                    {["all", "pending", "approved", "rejected"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAppFilter(f)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                          appFilter === f ? "bg-sovereign text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {filteredApps.map((a) => (
                    <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-ink">{a.sample_topic}</span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                a.status === "approved"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : a.status === "rejected"
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600">
                            <strong>{a.profiles?.full_name || a.profiles?.email}</strong> ({a.profiles?.email}) &bull;{" "}
                            <a href={a.portfolio_url} target="_blank" rel="noreferrer" className="text-sovereign underline">
                              Portfolio
                            </a>
                          </div>
                          <p className="text-xs text-slate-600">{a.bio}</p>
                          <div className="font-mono text-[11px] text-slate-500">
                            Payout Bank: {a.bank_name || "N/A"} &bull; Acct: {a.account_number || "N/A"} &bull; Split: {a.platform_commission_pct}% Platform
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
                            <span className="font-semibold text-slate-500">Platform %:</span>
                            <input
                              type="number"
                              min={0}
                              max={80}
                              value={commissionInputs[a.id] ?? String(a.platform_commission_pct ?? 25)}
                              onChange={(e) =>
                                setCommissionInputs((prev) => ({ ...prev, [a.id]: e.target.value }))
                              }
                              className="w-12 font-mono font-bold text-ink focus:outline-none"
                            />
                          </label>
                          <button
                            onClick={() => handleReview(a.id, true)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Approve
                          </button>
                          <button
                            onClick={() => handleReview(a.id, false)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredApps.length === 0 && (
                    <p className="text-xs text-slate-500">No applications matching filter "{appFilter}".</p>
                  )}
                </div>
              </div>
            )}

            {/* COURSE MODERATION VIEW */}
            {adminTab === "courses" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    Course Quality &amp; Publishing Governance
                  </h2>
                  <button
                    onClick={() => setRoleMode("creator_admin")}
                    className="rounded-lg bg-sovereign px-3 py-1.5 text-xs font-bold text-white hover:bg-cyber"
                  >
                    + Create Official Course
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">Course Title</th>
                        <th className="py-2.5">Vertical</th>
                        <th className="py-2.5">Price</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(overview?.courses || []).map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 font-bold text-ink">
                            {c.title}
                            {c.is_official && (
                              <span className="ml-2 rounded bg-obsidian px-1.5 py-0.5 font-mono text-[9px] text-cyanAccent">
                                OFFICIAL
                              </span>
                            )}
                          </td>
                          <td className="py-3 capitalize text-slate-600">{c.vertical}</td>
                          <td className="py-3 font-mono font-bold text-sovereign">{naira(c.price_kobo)}</td>
                          <td className="py-3">
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-sovereign">
                              {c.status}
                            </span>
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              onClick={() => handleCourseStatus(c.id, "published")}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              Publish
                            </button>
                            <button
                              onClick={() => handleCourseStatus(c.id, "suspended")}
                              className="rounded-md bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-200"
                            >
                              Suspend
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(overview?.courses || []).length === 0 && (
                    <p className="mt-4 text-xs text-slate-500">No courses created yet. Click "+ Create Official Course" to seed one!</p>
                  )}
                </div>
              </div>
            )}

            {/* USERS & RBAC VIEW */}
            {adminTab === "users" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-ink">
                    User Directory &amp; Live RBAC Role Switcher
                  </h2>
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search email or name..."
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">User</th>
                        <th className="py-2.5">Email</th>
                        <th className="py-2.5">Vertical</th>
                        <th className="py-2.5 text-right">Assigned Role (Live DB)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="py-3 font-bold text-ink">{u.full_name || "Unnamed"}</td>
                          <td className="py-3 font-mono text-slate-600">{u.email}</td>
                          <td className="py-3 capitalize text-slate-600">{u.vertical}</td>
                          <td className="py-3 text-right">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-sovereign"
                            >
                              <option value="learner">learner</option>
                              <option value="creator_admin">creator_admin</option>
                              <option value="superadmin">superadmin</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* FINANCE & DOUBLE-ENTRY PAYOUT LEDGER VIEW */}
            {adminTab === "finance" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-ink">
                      Append-Only Double-Entry Payout Ledger
                    </h2>
                    <p className="text-xs text-slate-500">
                      Every Paystack sale splits Gateway Fee, Platform Commission %, and Creator Net with a 7-day cooling lock.
                    </p>
                  </div>
                  <button
                    onClick={handleSimulateSale}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sovereign px-4 text-xs font-bold text-white hover:bg-cyber"
                  >
                    <Sparkles className="h-4 w-4 text-cyanAccent" />
                    Simulate Paystack Sale
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">Gross Sale</th>
                        <th className="py-2.5">Paystack Fee</th>
                        <th className="py-2.5">Platform Split</th>
                        <th className="py-2.5">Creator Net</th>
                        <th className="py-2.5">Payout Eligible</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(overview?.ledger || []).map((row) => (
                        <tr key={row.id}>
                          <td className="py-3 font-mono font-bold text-ink">{naira(row.gross_kobo)}</td>
                          <td className="py-3 font-mono text-slate-500">{naira(row.gateway_fee_kobo)}</td>
                          <td className="py-3 font-mono font-bold text-sovereign">
                            {naira(row.platform_fee_kobo)} ({row.platform_commission_pct}%)
                          </td>
                          <td className="py-3 font-mono font-bold text-emerald-700">
                            {naira(row.creator_net_kobo)}
                          </td>
                          <td className="py-3 text-slate-500">
                            {new Date(row.eligible_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-right">
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                              {row.paid_at ? "PAID" : "7D COOLING"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {(overview?.ledger || []).length === 0 && (
                    <p className="mt-4 text-xs text-slate-500">
                      No ledger rows yet — create a course in Creator Studio, then click <strong>Simulate Paystack Sale</strong> above!
                    </p>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* ==================== CREATOR ADMIN STUDIO ==================== */}
      {roleMode === "creator_admin" && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-6 lg:grid-cols-2">
          <form onSubmit={handleCreateCourse} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
              <PlusCircle className="h-5 w-5 text-cyber" /> Publish New AI Course (Live PostgreSQL)
            </h2>
            <div>
              <label className="text-xs font-bold text-slate-700">Course Title</label>
              <input
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="AI Mastering from 0 to 100"
                className="mt-1 min-h-[46px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Summary</label>
              <textarea
                required
                rows={2}
                value={courseSummary}
                onChange={(e) => setCourseSummary(e.target.value)}
                placeholder="Hands-on locked lessons with hashed videos, PDFs, follow-up quizzes and auto certificate."
                className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Audience Vertical</label>
                <select
                  value={courseVertical}
                  onChange={(e) => setCourseVertical(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                >
                  <option value="student">Students</option>
                  <option value="business">Businesses</option>
                  <option value="government">Government</option>
                  <option value="school">Schools</option>
                  <option value="kid">Kids AI Lab</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Price (NGN ₦)</label>
                <input
                  type="number"
                  min={0}
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-lg border border-slate-300 px-3.5 text-sm"
                />
              </div>
            </div>
            <button className="min-h-[46px] w-full rounded-lg bg-sovereign text-sm font-bold text-white hover:bg-cyber">
              Save Course to Supabase
            </button>
          </form>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
                <FileKey2 className="h-5 w-5 text-cyber" /> Backblaze B2 SHA-256 Media Hasher
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Drop any local video or PDF — Python FastAPI computes its real SHA-256 digest and mints a 15-min HMAC playback lease.
              </p>
              <input
                type="file"
                onChange={handleHashFile}
                className="mt-3 block w-full rounded-lg border border-dashed border-slate-300 p-3 text-xs"
              />
              {hashResult && (
                <div className="mt-3 space-y-1.5 rounded-xl bg-obsidian p-3.5 font-mono text-[11px] text-cyanAccent break-all">
                  <div><strong className="text-white">SHA-256:</strong> {hashResult.content_sha256}</div>
                  <div><strong className="text-white">B2 Path:</strong> {hashResult.b2_private_object_path}</div>
                </div>
              )}
            </div>

            <form onSubmit={handleScheduleLive} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-ink">
                <Calendar className="h-5 w-5 text-cyber" /> Schedule Optional Live Online Class
              </h2>
              <select
                value={liveCourseId}
                onChange={(e) => setLiveCourseId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-xs"
              >
                <option value="">Select a published course...</option>
                {(overview?.courses || publicCourses).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                required
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder="Live Session Title (e.g. Weekend Prompt Clinic)"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="datetime-local"
                  required
                  value={liveDate}
                  onChange={(e) => setLiveDate(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-300 px-3 text-xs"
                />
                <input
                  required
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="Meeting URL"
                  className="min-h-[44px] rounded-lg border border-slate-300 px-3 text-xs"
                />
              </div>
              <button className="min-h-[44px] w-full rounded-lg bg-obsidian text-xs font-bold text-cyanAccent hover:bg-sovereign hover:text-white">
                Publish Live Class Schedule
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== LEARNER PORTAL ==================== */}
      {roleMode === "learner" && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
              <Layers className="h-5 w-5 text-cyber" /> Live Database Courses ({publicCourses.length})
            </h2>
            <div className="mt-4 space-y-3">
              {publicCourses.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                  <div>
                    <div className="text-sm font-bold text-ink">{c.title}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {c.vertical} &bull; {naira(c.price_kobo)} &bull; <Lock className="inline h-3 w-3" /> Anti-Skip Active
                    </div>
                  </div>
                  <Link href={`/learn/${c.slug}`} className="rounded-lg bg-sovereign px-3.5 py-2 text-xs font-bold text-white hover:bg-cyber">
                    Launch
                  </Link>
                </div>
              ))}
              {publicCourses.length === 0 && (
                <p className="text-xs text-slate-500">Publish your first course in Creator Studio to see it live here!</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-obsidian p-6 text-white shadow-card">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyanAccent">
              <Calendar className="h-4 w-4" /> UPCOMING LIVE CLASSES ({publicLive.length})
            </div>
            <div className="mt-4 space-y-3">
              {publicLive.map((lc) => (
                <div key={lc.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                  <div className="text-sm font-bold text-white">{lc.title}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {new Date(lc.starts_at).toLocaleString()} ({lc.duration_min} mins)
                  </div>
                  <a
                    href={lc.meeting_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block rounded-md bg-cyber px-3 py-1 text-[11px] font-bold text-white"
                  >
                    Join Live Class &rarr;
                  </a>
                </div>
              ))}
              {publicLive.length === 0 && (
                <p className="text-xs text-slate-400">No live sessions scheduled yet — add one inside Creator Studio!</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}