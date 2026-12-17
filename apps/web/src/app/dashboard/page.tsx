"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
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

function roleLabel(role: string): string {
  if (role === "superadmin") return "Platform Admin";
  if (role === "creator_admin") return "Verified Teacher";
  return "Student";
}

export default function DashboardPage() {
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
      setNotice("Temporarily unable to load updates — please click Refresh in a moment.");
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
      setNotice("Could not complete that action right now. Please try again in a moment.");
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
      setNotice("Publish at least one course in Teacher Studio first.");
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
          ? "Test sale recorded and payout split calculated!"
          : json.detail || "Test sale failed"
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
        res.ok
          ? `Live session "${json.live_class.title}" scheduled!`
          : json.detail || "Scheduling failed"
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
      setNotice("Preparing your lesson file for private student playback...");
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
        setNotice(`"${json.filename}" is saved and ready for your course!`);
      } else {
        setNotice(json.detail || "File upload failed");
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
          { id: "superadmin", label: "Platform Admin" },
          { id: "creator_admin", label: "Teacher Studio" },
          { id: "learner", label: "Student Portal" },
        ]
      : myRole === "creator_admin"
      ? [
          { id: "creator_admin", label: "Teacher Studio" },
          { id: "learner", label: "Student Portal" },
        ]
      : [{ id: "learner", label: "Student Portal" }];

  if (!authChecked) {
    return (
      <div className="flex min-h-[calc(100vh-60px)] items-center justify-center bg-bg px-[5vw] py-16">
        <div className="mt-card w-full max-w-md p-8 text-center">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-ink" />
          <h1 className="mt-4 text-[18px] font-semibold text-ink">Loading Your Dashboard</h1>
          <p className="mt-1 text-[13px] text-muted">
            Checking your account and loading your latest courses...
          </p>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-60px)] items-center justify-center bg-bg px-[5vw] py-16">
        <div className="mt-card w-full max-w-lg overflow-hidden">
          <div className="border-b border-line bg-canvas px-8 py-8">
            <p className="mt-tiny">Member Workspace</p>
            <h1 className="mt-h2 mt-2">
              Sign in to open your <span className="mt-hi">AIVERSE Dashboard</span>
            </h1>
            <p className="mt-2 text-[14px] text-muted">
              Your dashboard shows your courses, upcoming live classes, and teaching tools based
              on your account.
            </p>
          </div>
          <div className="space-y-4 p-8">
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="mt-btn flex-1">
                Sign In
              </Link>
              <Link href="/signup" className="mt-btn-ghost min-h-[48px] flex-1">
                Create Account
              </Link>
            </div>
            <div className="border-t border-line pt-4 text-center text-[13px] text-muted">
              Want to try a lesson first?{" "}
              <Link href="/learn/ai-book-creation" className="mt-u font-semibold text-ink">
                Start Free AI Course &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-60px)] bg-bg pb-16">
      {/* Top Workspace Bar */}
      <div className="border-b border-stone bg-canvas">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-[5vw] py-3.5 md:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 border border-ink bg-white px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">
              <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
              {roleLabel(myRole)}
            </span>
            <button
              onClick={() => refreshData(token)}
              className="mt-btn-ghost min-h-[38px] px-3.5 text-[13px]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {allowedModes.map((r) => (
              <button
                key={r.id}
                onClick={() => setRoleMode(r.id)}
                className={`min-h-[38px] border px-4 text-[13px] font-medium transition ${
                  roleMode === r.id
                    ? "border-ink bg-ink text-white"
                    : "border-stone bg-white text-ink hover:border-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notice && (
        <div className="mx-auto mt-5 max-w-[1200px] px-[5vw] md:px-6">
          <div className="flex items-center justify-between border border-ink bg-accent/25 px-5 py-3 text-[13px] font-semibold text-ink">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} className="text-[18px] leading-none text-ink">
              &times;
            </button>
          </div>
        </div>
      )}

      {roleMode === "superadmin" && myRole === "superadmin" && (
        <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-7 md:px-6 lg:grid-cols-12">
          <aside className="mt-card p-5 lg:col-span-3 lg:self-start">
            <div className="border-b border-line pb-4">
              <div className="mt-tiny">Platform Management</div>
              <div className="mt-1 text-[18px] font-semibold text-ink">
                Admin <span className="mt-u">Desk</span>
              </div>
            </div>

            <nav className="mt-4 space-y-1.5">
              {(
                [
                  { id: "overview", label: "Summary Overview", badge: null },
                  {
                    id: "approvals",
                    label: "Teacher Applications",
                    badge: m?.pending_applications ?? 0,
                  },
                  {
                    id: "courses",
                    label: "Course Review",
                    badge: m?.total_courses ?? 0,
                  },
                  {
                    id: "users",
                    label: "Members & Roles",
                    badge: m?.total_users ?? 0,
                  },
                  {
                    id: "finance",
                    label: "Earnings & Payouts",
                    badge: overview?.ledger.length ?? 0,
                  },
                ] as { id: AdminSection; label: string; badge: number | null }[]
              ).map((item) => {
                const active = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setAdminTab(item.id)}
                    className={`flex w-full items-center justify-between border px-3.5 py-2.5 text-[13px] font-medium transition ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-transparent bg-transparent text-ink hover:border-stone hover:bg-canvas"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge !== null && (
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold ${
                          active ? "bg-accent text-ink" : "bg-bg text-ink"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-stone pt-4 text-[12px]">
              <div className="mt-tiny">Platform Standards</div>
              <ul className="mt-2.5 space-y-2 text-bodyDark">
                <li className="flex items-center justify-between">
                  <span>Member Accounts</span>
                  <span className="font-semibold text-ink">Active</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Protected Videos</span>
                  <span className="font-semibold text-ink">Enabled</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Guided Progression</span>
                  <span className="font-semibold text-ink">On</span>
                </li>
                <li className="flex items-center justify-between">
                  <span>Payout Schedule</span>
                  <span className="font-semibold text-ink">7-Day Hold</span>
                </li>
              </ul>
            </div>
          </aside>

          <main className="space-y-6 lg:col-span-9">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="mt-card border-ink bg-ink p-5 text-white">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
                  Total Sales
                </div>
                <div className="mt-2 text-[26px] font-semibold tracking-[-0.03em]">
                  {naira(m?.gmv_kobo ?? 0)}
                </div>
                <div className="mt-1 text-[12px] text-stone">
                  Platform Share:{" "}
                  <strong className="text-accent">
                    {naira(m?.platform_commission_kobo ?? 0)}
                  </strong>
                </div>
              </div>

              <div className="mt-card p-5">
                <div className="mt-tiny">Registered Members</div>
                <div className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-ink">
                  {m?.total_users ?? 0}
                </div>
                <div className="mt-1 text-[12px] text-muted">
                  {m?.learners ?? 0} Students &middot; {m?.creators ?? 0} Teachers &middot;{" "}
                  {m?.superadmins ?? 0} Admin
                </div>
              </div>

              <div className="mt-card p-5">
                <div className="mt-tiny">Pending Review</div>
                <div className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-ink">
                  {m?.pending_applications ?? 0}
                </div>
                <div className="mt-1 text-[12px] text-muted">
                  Teacher applications awaiting approval
                </div>
              </div>

              <div className="mt-card p-5">
                <div className="mt-tiny">Course Catalog</div>
                <div className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-ink">
                  {m?.published_courses ?? 0} / {m?.total_courses ?? 0}
                </div>
                <div className="mt-1 text-[12px] text-muted">
                  Published &middot; {m?.scheduled_live_classes ?? 0} Live Sessions
                </div>
              </div>
            </div>

            {adminTab === "overview" && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="mt-card p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[18px] font-semibold text-ink">
                      Recent Teacher Applications
                    </h2>
                    <button
                      onClick={() => setAdminTab("approvals")}
                      className="mt-u text-[13px] font-semibold text-ink"
                    >
                      View all &rarr;
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-stone border-t border-stone">
                    {(overview?.applications || []).slice(0, 3).map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-3 py-3.5">
                        <div>
                          <div className="text-[14px] font-semibold text-ink">
                            {a.sample_topic}
                          </div>
                          <div className="text-[12px] text-muted">
                            {a.profiles?.email} &middot; {a.bank_name || "No bank added"}
                          </div>
                        </div>
                        <span className="border border-stone bg-canvas px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
                          {a.status}
                        </span>
                      </div>
                    ))}
                    {(overview?.applications || []).length === 0 && (
                      <p className="py-4 text-[13px] text-muted">No applications yet.</p>
                    )}
                  </div>
                </div>

                <div className="mt-card p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[18px] font-semibold text-ink">
                      Revenue &amp; Payout Split
                    </h2>
                    <button onClick={handleSimulateSale} className="mt-btn-sm">
                      Record Test Sale
                    </button>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-[1.6] text-muted">
                    Calculates payment processing fees, platform share (25%), and teacher net
                    earnings (75%) with a 7-day payout schedule.
                  </p>
                  <div className="mt-5 space-y-2.5 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-muted">Platform Share</span>
                      <strong className="text-ink">
                        {naira(m?.platform_commission_kobo ?? 0)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Teacher Earnings Payable</span>
                      <strong className="text-ink">{naira(m?.creator_net_kobo ?? 0)}</strong>
                    </div>
                    <div className="h-2.5 w-full bg-bg">
                      <div className="flex h-full w-full">
                        <div className="h-full w-1/4 bg-ink" />
                        <div className="h-full w-3/4 bg-accent" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {adminTab === "approvals" && (
              <div className="mt-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[18px] font-semibold text-ink">
                    Teacher Applications &amp; Payout Terms
                  </h2>
                  <div className="flex gap-1.5">
                    {["all", "pending", "approved", "rejected"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAppFilter(f)}
                        className={`border px-3.5 py-1 text-[12px] font-medium capitalize ${
                          appFilter === f
                            ? "border-ink bg-ink text-white"
                            : "border-stone bg-white text-ink"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-5 space-y-3.5">
                  {filteredApps.map((a) => (
                    <div key={a.id} className="border border-stone bg-canvas p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2.5">
                            <span className="text-[15px] font-semibold text-ink">
                              {a.sample_topic}
                            </span>
                            <span className="border border-ink bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
                              {a.status}
                            </span>
                          </div>
                          <div className="text-[13px] text-bodyDark">
                            <strong>{a.profiles?.full_name || a.profiles?.email}</strong> (
                            {a.profiles?.email}) &middot;{" "}
                            <a
                              href={a.portfolio_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-u font-semibold text-ink"
                            >
                              Portfolio
                            </a>
                          </div>
                          <p className="text-[13px] text-muted">{a.bio}</p>
                          <div className="text-[12px] text-mutedAlt">
                            Bank: {a.bank_name || "N/A"} &middot; Account:{" "}
                            {a.account_number || "N/A"} &middot; Platform share:{" "}
                            {a.platform_commission_pct}%
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex items-center gap-1.5 border border-stone bg-white px-3 py-1.5 text-[13px]">
                            <span className="text-muted">Platform %:</span>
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
                              className="w-12 font-semibold text-ink focus:outline-none"
                            />
                          </label>
                          <button
                            onClick={() => handleReview(a.id, true)}
                            className="mt-btn-sm min-h-[38px]"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReview(a.id, false)}
                            className="mt-btn-ghost min-h-[38px]"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminTab === "courses" && (
              <div className="mt-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] font-semibold text-ink">Course Catalog Review</h2>
                  <button onClick={() => setRoleMode("creator_admin")} className="mt-btn-sm">
                    + New Course
                  </button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-muted">
                        <th className="py-2.5">Title</th>
                        <th className="py-2.5">Track</th>
                        <th className="py-2.5">Price</th>
                        <th className="py-2.5">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone/60">
                      {(overview?.courses || []).map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 font-semibold text-ink">
                            {c.title}
                            {c.is_official && (
                              <span className="ml-2 bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase text-ink">
                                Official
                              </span>
                            )}
                          </td>
                          <td className="py-3 capitalize text-muted">{c.vertical}</td>
                          <td className="py-3 font-semibold text-ink">{naira(c.price_kobo)}</td>
                          <td className="py-3">
                            <span className="border border-stone bg-canvas px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
                              {c.status}
                            </span>
                          </td>
                          <td className="space-x-2 py-3 text-right">
                            <button
                              onClick={() => handleCourseStatus(c.id, "published")}
                              className="mt-btn-sm min-h-[32px] px-3 text-[12px]"
                            >
                              Publish
                            </button>
                            <button
                              onClick={() => handleCourseStatus(c.id, "suspended")}
                              className="mt-btn-ghost min-h-[32px] px-3 text-[12px]"
                            >
                              Pause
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
              <div className="mt-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[18px] font-semibold text-ink">Members &amp; Permissions</h2>
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="mt-input max-w-[260px] min-h-[40px] text-[13px]"
                  />
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-muted">
                        <th className="py-2.5">Name</th>
                        <th className="py-2.5">Email</th>
                        <th className="py-2.5">Track</th>
                        <th className="py-2.5 text-right">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone/60">
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td className="py-3 font-semibold text-ink">
                            {u.full_name || "Unnamed"}
                          </td>
                          <td className="py-3 text-muted">{u.email}</td>
                          <td className="py-3 capitalize text-muted">{u.vertical}</td>
                          <td className="py-3 text-right">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="border border-stone bg-white px-3 py-1.5 text-[12px] font-semibold text-ink"
                            >
                              <option value="learner">Student</option>
                              <option value="creator_admin">Verified Teacher</option>
                              <option value="superadmin">Platform Admin</option>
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
              <div className="mt-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-semibold text-ink">
                      Earnings &amp; Teacher Payouts
                    </h2>
                    <p className="text-[13px] text-muted">
                      Every course sale automatically calculates platform share and schedules
                      teacher payouts.
                    </p>
                  </div>
                  <button onClick={handleSimulateSale} className="mt-btn-sm">
                    Record Test Sale
                  </button>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-muted">
                        <th className="py-2.5">Sale Amount</th>
                        <th className="py-2.5">Processing Fee</th>
                        <th className="py-2.5">Platform Share</th>
                        <th className="py-2.5">Teacher Net</th>
                        <th className="py-2.5">Payout Date</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone/60">
                      {(overview?.ledger || []).map((row) => (
                        <tr key={row.id}>
                          <td className="py-3 font-semibold text-ink">{naira(row.gross_kobo)}</td>
                          <td className="py-3 text-muted">{naira(row.gateway_fee_kobo)}</td>
                          <td className="py-3 font-semibold text-ink">
                            {naira(row.platform_fee_kobo)} ({row.platform_commission_pct}%)
                          </td>
                          <td className="py-3 font-semibold text-ink">
                            {naira(row.creator_net_kobo)}
                          </td>
                          <td className="py-3 text-muted">
                            {new Date(row.eligible_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-right">
                            <span className="border border-stone bg-canvas px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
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

      {roleMode === "creator_admin" &&
        (myRole === "creator_admin" || myRole === "superadmin") && (
          <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-7 md:px-6 lg:grid-cols-2">
            <form onSubmit={handleCreateCourse} className="mt-card space-y-4 p-7">
              <h2 className="text-[20px] font-semibold text-ink">Create New Course</h2>
              <div>
                <label className="block text-[13px] font-semibold text-ink">Course Title</label>
                <input
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Practical AI Tools for Business Owners"
                  className="mt-input mt-1.5"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-ink">Course Overview</label>
                <textarea
                  required
                  rows={3}
                  value={courseSummary}
                  onChange={(e) => setCourseSummary(e.target.value)}
                  placeholder="Step-by-step lessons with videos, workbooks, check-in questions, and a certificate."
                  className="mt-input mt-1.5 min-h-[96px] py-3"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-semibold text-ink">
                    Audience Track
                  </label>
                  <select
                    value={courseVertical}
                    onChange={(e) => setCourseVertical(e.target.value)}
                    className="mt-input mt-1.5"
                  >
                    <option value="student">Students</option>
                    <option value="business">Businesses</option>
                    <option value="government">Government</option>
                    <option value="school">Schools</option>
                    <option value="kid">Kids AI Lab</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-ink">Price (NGN ₦)</label>
                  <input
                    type="number"
                    min={0}
                    value={coursePrice}
                    onChange={(e) => setCoursePrice(e.target.value)}
                    className="mt-input mt-1.5"
                  />
                </div>
              </div>
              <button className="mt-btn w-full">Publish Course</button>
            </form>

            <div className="space-y-6">
              <div className="mt-card p-7">
                <h2 className="text-[20px] font-semibold text-ink">
                  Upload Lesson Video or Guide
                </h2>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">
                  Upload a lesson video or workbook — AIVERSE keeps your course files private to
                  enrolled students.
                </p>
                <input
                  type="file"
                  onChange={handleUploadAsset}
                  className="mt-4 block w-full border border-dashed border-stone bg-canvas p-4 text-[13px]"
                />
                {uploadResult && (
                  <div className="mt-4 space-y-1 border border-ink bg-canvas p-4 text-[13px] text-ink">
                    <div>
                      <strong>Saved File:</strong> {uploadResult.filename}
                    </div>
                    <div>
                      <strong>Status:</strong> Ready for private student playback
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleScheduleLive} className="mt-card space-y-3 p-7">
                <h2 className="text-[18px] font-semibold text-ink">Schedule Live Online Class</h2>
                <select
                  value={liveCourseId}
                  onChange={(e) => setLiveCourseId(e.target.value)}
                  className="mt-input"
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
                  placeholder="Live Session Title (e.g. Weekend AI Clinic)"
                  className="mt-input"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    required
                    value={liveDate}
                    onChange={(e) => setLiveDate(e.target.value)}
                    className="mt-input text-[13px]"
                  />
                  <input
                    required
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="Meeting Link"
                    className="mt-input text-[13px]"
                  />
                </div>
                <button className="mt-btn w-full">Schedule Live Class</button>
              </form>
            </div>
          </div>
        )}

      {roleMode === "learner" && (
        <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-7 md:grid-cols-2 md:px-6">
          <div className="mt-card p-7">
            <h2 className="text-[20px] font-semibold text-ink">
              Available Courses ({publicCourses.length})
            </h2>
            <div className="mt-4 divide-y divide-stone border-t border-stone">
              {publicCourses.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 py-4">
                  <div>
                    <div className="text-[15px] font-semibold text-ink">{c.title}</div>
                    <div className="mt-0.5 text-[12px] text-muted">
                      {c.vertical} &middot; {naira(c.price_kobo)} &middot; Guided Lessons
                    </div>
                  </div>
                  <Link href={`/learn/${c.slug}`} className="mt-btn-sm shrink-0">
                    Open
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-card p-7">
            <p className="mt-tiny">Live Schedule</p>
            <h2 className="mt-1 text-[20px] font-semibold text-ink">
              Upcoming Live Classes ({publicLive.length})
            </h2>
            <div className="mt-4 space-y-3">
              {publicLive.map((lc) => (
                <div key={lc.id} className="border border-line bg-canvas p-4">
                  <div className="text-[15px] font-semibold text-ink">{lc.title}</div>
                  <div className="mt-1 text-[13px] text-muted">
                    {new Date(lc.starts_at).toLocaleString()} ({lc.duration_min} mins)
                  </div>
                  <a
                    href={lc.meeting_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-btn-sm mt-3"
                  >
                    Join Live Class &rarr;
                  </a>
                </div>
              ))}
              {publicLive.length === 0 && (
                <p className="py-4 text-[13px] text-muted">
                  No live classes scheduled yet — check back soon.
                </p>
              )}
            </div>
          </div>

          {myRole === "learner" && (
            <div className="mt-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center md:col-span-2">
              <div>
                <p className="mt-tiny">Teachers &amp; Creators</p>
                <div className="mt-1 text-[17px] font-semibold text-ink">
                  Want to teach AI courses &amp; keep 75% of every sale?
                </div>
              </div>
              <Link href="/teach" className="mt-btn shrink-0">
                Apply to Teach &rarr;
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
