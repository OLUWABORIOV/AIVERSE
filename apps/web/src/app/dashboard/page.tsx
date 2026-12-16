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
  const [roleMode, setRoleMode] = useState<RoleMode>("learner");
  const [authChecked, setAuthChecked] = useState<boolean>(false);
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

  const [courseTitle, setCourseTitle] = useState("");
  const [courseSummary, setCourseSummary] = useState("");
  const [courseVertical, setCourseVertical] = useState("student");
  const [coursePrice, setCoursePrice] = useState("10000");

  const [liveCourseId, setLiveCourseId] = useState("");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDate, setLiveDate] = useState("2026-12-20T18:00");
  const [liveUrl, setLiveUrl] = useState("https://meet.jit.si/aiverse-live-clinic");

  const [uploadResult, setUploadResult] = useState<{
    filename: string;
    size_bytes: number;
    content_sha256: string;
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
            setRoleMode("superadmin");
            const ovRes = await fetch(`${API_URL}/admin/overview`, {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (ovRes.ok) {
              const data: AdminOverview = await ovRes.json();
              setOverview(data);
              if (data.courses.length > 0 && !liveCourseId) setLiveCourseId(data.courses[0].id);
            }
          } else if (me.role === "creator_admin") {
            setRoleMode("creator_admin");
          } else {
            setRoleMode("learner");
          }
        }
      } else {
        setMyRole("learner");
        setRoleMode("learner");
      }
    } catch {
      setNotice("Temporarily unable to reach the server — please click Refresh in a moment.");
    } finally {
      setBusy(false);
      setAuthChecked(true);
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

  async function safeAction(fn: () => Promise<void>) {
    setNotice("");
    try {
      await fn();
    } catch {
      setNotice(
        "Action could not complete — check that the backend server is running and try again."
      );
    }
  }

  async function handleReview(appId: string, approve: boolean) {
    if (!token) return;
    await safeAction(async () => {
      const pct = Number(commissionInputs[appId] ?? "25");
      const res = await fetch(`${API_URL}/auth/creator-applications/${appId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ approve, platform_commission_pct: pct }),
      });
      const json = await res.json();
      setNotice(
        res.ok ? `${json.message} (Platform split: ${pct}%)` : json.detail || "Review failed"
      );
      await refreshData(token);
    });
  }

  async function handleRoleChange(userId: string, role: string) {
    if (!token) return;
    await safeAction(async () => {
      const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role }),
      });
      const json = await res.json();
      setNotice(res.ok ? json.message : json.detail || "Role update failed");
      await refreshData(token);
    });
  }

  async function handleCourseStatus(courseId: string, status: string) {
    if (!token) return;
    await safeAction(async () => {
      const res = await fetch(`${API_URL}/admin/courses/${courseId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      setNotice(res.ok ? json.message : json.detail || "Status update failed");
      await refreshData(token);
    });
  }

  async function handleSimulateSale() {
    if (!token || !overview || overview.courses.length === 0) {
      setNotice("Publish at least one course in Creator Studio first.");
      return;
    }
    await safeAction(async () => {
      const targetCourse = overview.courses[0];
      const res = await fetch(`${API_URL}/admin/simulate-sale`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ course_id: targetCourse.id, commission_pct: 25.0 }),
      });
      const json = await res.json();
      setNotice(
        res.ok
          ? "Test sale recorded and revenue split calculated!"
          : json.detail || "Sale test failed"
      );
      await refreshData(token);
    });
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await safeAction(async () => {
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
      setNotice(
        res.ok
          ? `Course "${json.course.title}" published!`
          : json.detail || "Could not publish course"
      );
      if (res.ok) {
        setCourseTitle("");
        setCourseSummary("");
        await refreshData(token);
      }
    });
  }

  async function handleScheduleLive(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !liveCourseId) return;
    await safeAction(async () => {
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
      setNotice(
        res.ok ? `Live session "${json.live_class.title}" scheduled!` : json.detail || "Scheduling failed"
      );
      if (res.ok) {
        setLiveTitle("");
        await refreshData(token);
      }
    });
  }

  async function handleUploadAsset(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    await safeAction(async () => {
      setNotice("Securing and fingerprinting media asset...");
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API_URL}/media/hash-asset`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const json = await res.json();
      if (res.ok) {
        setUploadResult(json);
        setNotice(`"${json.filename}" encrypted and ready for protected streaming!`);
      } else {
        setNotice(json.detail || "Media upload failed");
      }
    });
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

  const allowedModes: { id: RoleMode; label: string }[] =
    myRole === "superadmin"
      ? [
          { id: "superadmin", label: "Admin Console" },
          { id: "creator_admin", label: "Creator Studio" },
          { id: "learner", label: "Learner Portal" },
        ]
      : myRole === "creator_admin"
      ? [
          { id: "creator_admin", label: "Creator Studio" },
          { id: "learner", label: "Learner Portal" },
        ]
      : [{ id: "learner", label: "Learner Portal" }];

  if (!authChecked) {
    return (
      <div className="flex min-h-[calc(100vh-74px)] items-center justify-center bg-sand px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border border-stoneLine bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-obsidian text-cyanAccent">
            <RefreshCw className="h-5 w-5 animate-spin" />
          </div>
          <h1 className="mt-4 font-display text-lg font-extrabold text-espresso">
            Loading Your Command Center
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Verifying your AIVERSE role and fetching live workspace data...
          </p>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-74px)] items-center justify-center bg-sand px-5 py-16">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-stoneLine bg-white shadow-atelier">
          <div className="blueprint-grid px-8 py-8 text-white">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role-Protected Workspace
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold md:text-3xl">
              Sign in to access your{" "}
              <span className="font-serif italic font-normal text-cyanAccent">
                AIVERSE Dashboard
              </span>
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Your dashboard adapts automatically to your account role — Learner Portal, Creator
              Studio, or Superadmin HQ.
            </p>
          </div>
          <div className="space-y-4 p-8">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-obsidian px-6 text-xs font-bold text-white transition hover:bg-sovereign"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full border border-stoneLine bg-parchment px-6 text-xs font-bold text-espresso transition hover:border-sovereign"
              >
                Create Account
              </Link>
            </div>
            <div className="border-t border-stoneLine pt-4 text-center text-xs text-slate-500">
              Want to try the player first?{" "}
              <Link href="/learn/ai-book-creation" className="font-bold text-sovereign hover:underline">
                Launch Free AI Starter Track &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-74px)] bg-sand">
      {/* Command Bar */}
      <div className="border-b border-stoneLine bg-parchment/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyanAccent">
              <ShieldCheck className="h-3.5 w-3.5" />
              {myRole.replace("_", " ")}
            </span>
            <button
              onClick={() => refreshData(token)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-stoneLine bg-white px-3.5 text-xs font-semibold text-espresso transition hover:border-sovereign"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin text-cyber" : ""}`} />
              Refresh
            </button>
          </div>

          <div className="flex gap-1.5 rounded-full border border-stoneLine bg-sand p-1">
            {allowedModes.map((r) => (
              <button
                key={r.id}
                onClick={() => setRoleMode(r.id)}
                className={`min-h-[36px] rounded-full px-4 text-xs font-bold transition ${
                  roleMode === r.id
                    ? "bg-obsidian text-cyanAccent shadow-sm"
                    : "text-slate-600 hover:text-espresso"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notice && (
        <div className="mx-auto mt-5 max-w-[1320px] px-5">
          <div className="flex items-center justify-between rounded-2xl border border-teal-200 bg-teal-50 px-5 py-3 text-xs font-bold text-sovereign shadow-card">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} className="text-slate-500 hover:text-espresso">
              &times;
            </button>
          </div>
        </div>
      )}

      {roleMode === "superadmin" && myRole === "superadmin" && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-7 lg:grid-cols-12">
          <aside className="rounded-3xl border border-white/10 bg-obsidian p-5 text-slate-200 shadow-atelier lg:col-span-3 lg:self-start">
            <div className="border-b border-white/10 pb-4">
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
                Governance Console
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">
                Superadmin{" "}
                <span className="font-serif italic font-normal text-cyanAccent">HQ</span>
              </div>
            </div>

            <nav className="mt-4 space-y-1.5">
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
                    label: "Users & Roles",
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
                    className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                      active
                        ? "bg-sovereign text-white shadow-sm"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? "text-cyanAccent" : "text-slate-400"}`} />
                      {item.label}
                    </span>
                    {item.badge !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          active
                            ? "bg-obsidian text-cyanAccent"
                            : "bg-white/10 text-slate-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-[11px]">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyanAccent">
                Platform Safeguards
              </div>
              <ul className="mt-2.5 space-y-2 text-slate-300">
                <li className="flex items-center justify-between">
                  <span>Role Isolation</span>
                  <span className="font-mono text-emerald-400">Active</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Video Protection</span>
                  <span className="font-mono text-cyanAccent">Encrypted</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Anti-Skip Policy</span>
                  <span className="font-mono text-emerald-400">Enforced</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Payout Settlement</span>
                  <span className="font-mono text-amber-300">7-Day Hold</span>
                </li>
              </ul>
            </div>
          </aside>

          <main className="space-y-6 lg:col-span-9">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-3xl border border-white/10 bg-obsidian p-5 text-white shadow-atelier">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
                  Gross Revenue
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold">
                  {naira(m?.gmv_kobo ?? 0)}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Platform Share:{" "}
                  <strong className="text-emerald-400">
                    {naira(m?.platform_commission_kobo ?? 0)}
                  </strong>
                </div>
              </div>

              <div className="rounded-3xl border border-stoneLine bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Registered Accounts
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-espresso">
                  {m?.total_users ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {m?.learners ?? 0} Learners &bull; {m?.creators ?? 0} Creators &bull;{" "}
                  {m?.superadmins ?? 0} Admin
                </div>
              </div>

              <div className="rounded-3xl border border-stoneLine bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Pending Approvals
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-terracotta">
                  {m?.pending_applications ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Awaiting review &amp; payout split
                </div>
              </div>

              <div className="rounded-3xl border border-stoneLine bg-white p-5 shadow-card">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Active Catalog
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-sovereign">
                  {m?.published_courses ?? 0} / {m?.total_courses ?? 0}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Published &bull; {m?.scheduled_live_classes ?? 0} Live Sessions
                </div>
              </div>
            </div>

            {adminTab === "overview" && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-extrabold text-espresso">
                      Recent Creator Applications
                    </h2>
                    <button
                      onClick={() => setAdminTab("approvals")}
                      className="text-xs font-bold text-sovereign hover:underline"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(overview?.applications || []).slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-2xl border border-stoneLine bg-parchment p-3.5"
                      >
                        <div>
                          <div className="text-xs font-bold text-espresso">{a.sample_topic}</div>
                          <div className="text-[11px] text-slate-500">
                            {a.profiles?.email} &bull; {a.bank_name || "No bank"}
                          </div>
                        </div>
                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-sovereign">
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-extrabold text-espresso">
                      Revenue &amp; Payout Split
                    </h2>
                    <button
                      onClick={handleSimulateSale}
                      className="inline-flex items-center gap-1.5 rounded-full bg-obsidian px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-sovereign"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-cyanAccent" />
                      Record Test Sale
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    Automatically calculates payment gateway fees, platform commission (25%), and
                    creator net payouts (75%) with a 7-day settlement window.
                  </p>
                  <div className="mt-5 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Commission Retained</span>
                      <strong className="text-sovereign">
                        {naira(m?.platform_commission_kobo ?? 0)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Creator Net Payable</span>
                      <strong className="text-emerald-700">
                        {naira(m?.creator_net_kobo ?? 0)}
                      </strong>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand">
                      <div className="flex h-full w-full">
                        <div className="h-full w-1/4 bg-obsidian" />
                        <div className="h-full w-3/4 bg-cyber" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {adminTab === "approvals" && (
              <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-espresso">
                    Creator Applications &amp; Commission Terms
                  </h2>
                  <div className="flex gap-1.5">
                    {["all", "pending", "approved", "rejected"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAppFilter(f)}
                        className={`rounded-full px-3.5 py-1 text-[11px] font-bold capitalize transition ${
                          appFilter === f
                            ? "bg-obsidian text-cyanAccent"
                            : "border border-stoneLine bg-parchment text-slate-600"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-5 space-y-3.5">
                  {filteredApps.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border border-stoneLine bg-parchment p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-espresso">
                              {a.sample_topic}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                a.status === "approved"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : a.status === "rejected"
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-terracottaSoft text-terracotta"
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-600">
                            <strong>{a.profiles?.full_name || a.profiles?.email}</strong> (
                            {a.profiles?.email}) &bull;{" "}
                            <a
                              href={a.portfolio_url}
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-sovereign underline"
                            >
                              Portfolio
                            </a>
                          </div>
                          <p className="text-xs text-slate-600">{a.bio}</p>
                          <div className="font-mono text-[11px] text-slate-500">
                            Bank: {a.bank_name || "N/A"} &bull; Account:{" "}
                            {a.account_number || "N/A"} &bull; Split: {a.platform_commission_pct}%
                            Platform
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex items-center gap-1.5 rounded-full border border-stoneLine bg-white px-3 py-1.5 text-xs">
                            <span className="font-semibold text-slate-500">Platform %:</span>
                            <input
                              type="number"
                              min={0}
                              max={80}
                              value={
                                commissionInputs[a.id] ?? String(a.platform_commission_pct ?? 25)
                              }
                              onChange={(e) =>
                                setCommissionInputs((prev) => ({
                                  ...prev,
                                  [a.id]: e.target.value,
                                }))
                              }
                              className="w-12 font-mono font-bold text-espresso focus:outline-none"
                            />
                          </label>
                          <button
                            onClick={() => handleReview(a.id, true)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Approve
                          </button>
                          <button
                            onClick={() => handleReview(a.id, false)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-rose-600 px-3.5 text-xs font-bold text-white transition hover:bg-rose-700"
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === "courses" && (
              <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-espresso">
                    Course Catalog Governance
                  </h2>
                  <button
                    onClick={() => setRoleMode("creator_admin")}
                    className="rounded-full bg-obsidian px-4 py-1.5 text-xs font-bold text-cyanAccent transition hover:bg-sovereign hover:text-white"
                  >
                    + New Course
                  </button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stoneLine font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">Title</th>
                        <th className="py-2.5">Track</th>
                        <th className="py-2.5">Price</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stoneLine/60">
                      {(overview?.courses || []).map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 font-bold text-espresso">
                            {c.title}
                            {c.is_official && (
                              <span className="ml-2 rounded-full bg-obsidian px-2 py-0.5 font-mono text-[9px] text-cyanAccent">
                                OFFICIAL
                              </span>
                            )}
                          </td>
                          <td className="py-3 capitalize text-slate-600">{c.vertical}</td>
                          <td className="py-3 font-mono font-bold text-sovereign">
                            {naira(c.price_kobo)}
                          </td>
                          <td className="py-3">
                            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-sovereign">
                              {c.status}
                            </span>
                          </td>
                          <td className="space-x-2 py-3 text-right">
                            <button
                              onClick={() => handleCourseStatus(c.id, "published")}
                              className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white"
                            >
                              Publish
                            </button>
                            <button
                              onClick={() => handleCourseStatus(c.id, "suspended")}
                              className="rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold text-rose-700"
                            >
                              Suspend
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "users" && (
              <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-espresso">
                    Accounts &amp; Role Permissions
                  </h2>
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="min-h-[38px] rounded-full border border-stoneLine bg-parchment px-4 text-xs focus:border-sovereign focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stoneLine font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">Name</th>
                        <th className="py-2.5">Email</th>
                        <th className="py-2.5">Track</th>
                        <th className="py-2.5 text-right">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stoneLine/60">
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="py-3 font-bold text-espresso">
                            {u.full_name || "Unnamed"}
                          </td>
                          <td className="py-3 font-mono text-slate-600">{u.email}</td>
                          <td className="py-3 capitalize text-slate-600">{u.vertical}</td>
                          <td className="py-3 text-right">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="rounded-full border border-stoneLine bg-parchment px-3 py-1 font-mono text-xs font-bold text-sovereign"
                            >
                              <option value="learner">Learner</option>
                              <option value="creator_admin">Creator Admin</option>
                              <option value="superadmin">Superadmin</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === "finance" && (
              <div className="rounded-3xl border border-stoneLine bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-espresso">
                      Revenue &amp; Creator Payout Ledger
                    </h2>
                    <p className="text-xs text-slate-500">
                      Every enrollment sale automatically splits platform commission and schedules
                      creator payouts.
                    </p>
                  </div>
                  <button
                    onClick={handleSimulateSale}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-obsidian px-4 text-xs font-bold text-white transition hover:bg-sovereign"
                  >
                    <Sparkles className="h-4 w-4 text-cyanAccent" />
                    Record Test Sale
                  </button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stoneLine font-mono text-[11px] uppercase text-slate-500">
                        <th className="py-2.5">Gross Sale</th>
                        <th className="py-2.5">Gateway Fee</th>
                        <th className="py-2.5">Platform Split</th>
                        <th className="py-2.5">Creator Net</th>
                        <th className="py-2.5">Payout Date</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stoneLine/60">
                      {(overview?.ledger || []).map((row) => (
                        <tr key={row.id}>
                          <td className="py-3 font-mono font-bold text-espresso">
                            {naira(row.gross_kobo)}
                          </td>
                          <td className="py-3 font-mono text-slate-500">
                            {naira(row.gateway_fee_kobo)}
                          </td>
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
                            <span className="rounded-full bg-terracottaSoft px-2.5 py-0.5 font-mono text-[10px] font-bold text-terracotta">
                              {row.paid_at ? "PAID" : "SCHEDULED"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {roleMode === "creator_admin" && (myRole === "creator_admin" || myRole === "superadmin") && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-7 lg:grid-cols-2">
          <form
            onSubmit={handleCreateCourse}
            className="space-y-4 rounded-3xl border border-stoneLine bg-white p-7 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-espresso">
              <PlusCircle className="h-5 w-5 text-cyber" /> Create New Course
            </h2>
            <div>
              <label className="text-xs font-bold text-espresso">Course Title</label>
              <input
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g. AI Mastering from 0 to 100"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-espresso">Course Overview</label>
              <textarea
                required
                rows={2}
                value={courseSummary}
                onChange={(e) => setCourseSummary(e.target.value)}
                placeholder="Step-by-step lessons with videos, workbooks, follow-up checks, and automatic certificate."
                className="mt-1.5 w-full rounded-xl border border-stoneLine bg-parchment p-3 text-sm focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-espresso">Audience Track</label>
                <select
                  value={courseVertical}
                  onChange={(e) => setCourseVertical(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stoneLine bg-parchment px-3 text-sm"
                >
                  <option value="student">Students</option>
                  <option value="business">Businesses</option>
                  <option value="government">Government</option>
                  <option value="school">Schools</option>
                  <option value="kid">Kids AI Lab</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-espresso">Price (NGN ₦)</label>
                <input
                  type="number"
                  min={0}
                  value={coursePrice}
                  onChange={(e) => setCoursePrice(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm"
                />
              </div>
            </div>
            <button className="min-h-[48px] w-full rounded-full bg-obsidian text-sm font-bold text-white transition hover:bg-sovereign">
              Publish Course
            </button>
          </form>

          <div className="space-y-6">
            <div className="rounded-3xl border border-stoneLine bg-white p-7 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-espresso">
                <FileKey2 className="h-5 w-5 text-cyber" /> Protected Course Media Upload
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Upload a lesson video or PDF workbook — AIVERSE automatically fingerprints and
                encrypts your content to prevent piracy.
              </p>
              <input
                type="file"
                onChange={handleUploadAsset}
                className="mt-4 block w-full rounded-2xl border border-dashed border-stoneLine bg-parchment p-3.5 text-xs"
              />
              {uploadResult && (
                <div className="mt-4 space-y-1 break-all rounded-2xl bg-obsidian p-4 font-mono text-[11px] text-cyanAccent">
                  <div>
                    <strong className="text-white">Asset:</strong> {uploadResult.filename}
                  </div>
                  <div>
                    <strong className="text-white">Content Fingerprint:</strong>{" "}
                    {uploadResult.content_sha256}
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleScheduleLive}
              className="space-y-3 rounded-3xl border border-stoneLine bg-white p-7 shadow-card"
            >
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-espresso">
                <Calendar className="h-5 w-5 text-cyber" /> Schedule Live Online Class
              </h2>
              <select
                value={liveCourseId}
                onChange={(e) => setLiveCourseId(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-stoneLine bg-parchment px-3 text-xs"
              >
                <option value="">Select a course...</option>
                {(overview?.courses || publicCourses).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                required
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder="Live Session Title (e.g. Weekend AI Lab)"
                className="min-h-[44px] w-full rounded-xl border border-stoneLine bg-parchment px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="datetime-local"
                  required
                  value={liveDate}
                  onChange={(e) => setLiveDate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-stoneLine bg-parchment px-3 text-xs"
                />
                <input
                  required
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="Meeting Link"
                  className="min-h-[44px] rounded-xl border border-stoneLine bg-parchment px-3 text-xs"
                />
              </div>
              <button className="min-h-[46px] w-full rounded-full bg-obsidian text-xs font-bold text-cyanAccent transition hover:bg-sovereign hover:text-white">
                Schedule Live Class
              </button>
            </form>
          </div>
        </div>
      )}

      {roleMode === "learner" && (
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-7 md:grid-cols-2">
          <div className="rounded-3xl border border-stoneLine bg-white p-7 shadow-card">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-espresso">
              <Layers className="h-5 w-5 text-cyber" /> Available Courses ({publicCourses.length})
            </h2>
            <div className="mt-4 space-y-3">
              {publicCourses.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stoneLine bg-parchment p-4"
                >
                  <div>
                    <div className="text-sm font-bold text-espresso">{c.title}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {c.vertical} &bull; {naira(c.price_kobo)} &bull;{" "}
                      <Lock className="inline h-3 w-3" /> Guided Lessons
                    </div>
                  </div>
                  <Link
                    href={`/learn/${c.slug}`}
                    className="shrink-0 rounded-full bg-obsidian px-4 py-2 text-xs font-bold text-white transition hover:bg-sovereign"
                  >
                    Launch
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="blueprint-grid rounded-3xl border border-white/10 p-7 text-white shadow-atelier">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-cyanAccent">
              <Calendar className="h-4 w-4" /> Upcoming Live Classes ({publicLive.length})
            </div>
            <div className="mt-4 space-y-3">
              {publicLive.map((lc) => (
                <div
                  key={lc.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
                >
                  <div className="text-sm font-bold text-white">{lc.title}</div>
                  <div className="mt-1 text-xs text-slate-300">
                    {new Date(lc.starts_at).toLocaleString()} ({lc.duration_min} mins)
                  </div>
                  <a
                    href={lc.meeting_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block rounded-full bg-cyanAccent px-4 py-1.5 text-[11px] font-bold text-obsidian transition hover:bg-white"
                  >
                    Join Live Class &rarr;
                  </a>
                </div>
              ))}
            </div>
          </div>

          {myRole === "learner" && (
            <div className="md:col-span-2 flex flex-col justify-between gap-4 rounded-3xl border border-stoneLine bg-parchment p-6 shadow-card sm:flex-row sm:items-center">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-terracotta">
                  Creator Program
                </div>
                <div className="mt-1 font-display text-base font-extrabold text-espresso">
                  Want to publish courses &amp; keep 75% net?
                </div>
              </div>
              <Link
                href="/teach"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full bg-obsidian px-5 text-xs font-bold text-white transition hover:bg-sovereign"
              >
                Apply as a Creator &rarr;
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
