"use client";

import { useState } from "react";
import { AdminOverview, AdminSection, naira } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface AdminDeskViewProps {
  token: string;
  overview: AdminOverview | null;
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
  onOpenStudio: () => void;
}

export function AdminDeskView({
  token,
  overview,
  onRefresh,
  onNotice,
  onOpenStudio,
}: AdminDeskViewProps) {
  const [adminTab, setAdminTab] = useState<AdminSection>("overview");
  const [commissionInputs, setCommissionInputs] = useState<Record<string, string>>({});
  const [appFilter, setAppFilter] = useState<string>("all");
  const [userSearch, setUserSearch] = useState<string>("");

  const m = overview?.metrics;
  const filteredApps = (overview?.applications || []).filter((a) =>
    appFilter === "all" ? true : a.status === appFilter
  );
  const filteredUsers = (overview?.profiles || []).filter(
    (p) =>
      p.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      p.full_name.toLowerCase().includes(userSearch.toLowerCase())
  );

  async function safeAction(fn: () => Promise<void>) {
    onNotice("");
    try {
      await fn();
    } catch {
      onNotice("Could not complete that action right now. Please try again.");
    }
  }

  async function handleReview(appId: string, approve: boolean) {
    await safeAction(async () => {
      const pct = Number(commissionInputs[appId] ?? "25");
      const res = await fetch(`${API_URL}/auth/creator-applications/${appId}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ approve, platform_commission_pct: pct }),
      });
      const json = await res.json();
      onNotice(
        res.ok ? `${json.message} (Platform split: ${pct}%)` : json.detail || "Review failed"
      );
      await onRefresh();
    });
  }

  async function handleRoleChange(userId: string, role: string) {
    await safeAction(async () => {
      const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role }),
      });
      const json = await res.json();
      onNotice(res.ok ? json.message : json.detail || "Role update failed");
      await onRefresh();
    });
  }

  async function handleCourseStatus(courseId: string, status: string) {
    await safeAction(async () => {
      const res = await fetch(`${API_URL}/admin/courses/${courseId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      onNotice(res.ok ? json.message : json.detail || "Status update failed");
      await onRefresh();
    });
  }

  async function handleSimulateSale() {
    if (!overview || overview.courses.length === 0) {
      onNotice("Publish at least one course in Teacher Studio first.");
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
      onNotice(
        res.ok ? "Test sale recorded and payout split calculated!" : json.detail || "Test sale failed"
      );
      await onRefresh();
    });
  }

  return (
    <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-7 md:px-6 lg:grid-cols-12">
      <aside className="glass-card p-5 lg:col-span-3 lg:self-start">
        <div className="border-b border-line pb-4">
          <div className="mt-tiny">Platform Management</div>
          <div className="mt-1 font-display text-[19px] font-extrabold text-ink">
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
              { id: "courses", label: "Course Review", badge: m?.total_courses ?? 0 },
              { id: "users", label: "Members & Roles", badge: m?.total_users ?? 0 },
              { id: "finance", label: "Earnings & Payouts", badge: overview?.ledger.length ?? 0 },
            ] as { id: AdminSection; label: string; badge: number | null }[]
          ).map((item) => {
            const active = adminTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-[13px] font-semibold transition ${
                  active
                    ? "border-cobalt bg-cobalt text-white"
                    : "border-transparent bg-transparent text-ink hover:border-stone hover:bg-white/70"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? "bg-amberBrand text-navy" : "bg-iceTint text-cobalt"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="space-y-6 lg:col-span-9">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl bg-navy p-5 text-white shadow-md">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-cyanBrand">
              Total Sales
            </div>
            <div className="mt-2 font-display text-[24px] font-extrabold">
              {naira(m?.gmv_kobo ?? 0)}
            </div>
            <div className="mt-1 text-[12px] text-white/75">
              Share:{" "}
              <strong className="text-amberBrand">{naira(m?.platform_commission_kobo ?? 0)}</strong>
            </div>
          </div>

          <div className="glass-panel p-5">
            <div className="mt-tiny">Members</div>
            <div className="mt-2 font-display text-[24px] font-extrabold text-ink">
              {m?.total_users ?? 0}
            </div>
            <div className="mt-1 text-[12px] text-muted">
              {m?.learners ?? 0} Students &middot; {m?.creators ?? 0} Teachers
            </div>
          </div>

          <div className="glass-panel p-5">
            <div className="mt-tiny">Pending</div>
            <div className="mt-2 font-display text-[24px] font-extrabold text-ink">
              {m?.pending_applications ?? 0}
            </div>
            <div className="mt-1 text-[12px] text-muted">Teacher applications</div>
          </div>

          <div className="glass-panel p-5">
            <div className="mt-tiny">Catalog</div>
            <div className="mt-2 font-display text-[24px] font-extrabold text-ink">
              {m?.published_courses ?? 0} / {m?.total_courses ?? 0}
            </div>
            <div className="mt-1 text-[12px] text-muted">
              {m?.scheduled_live_classes ?? 0} Live Sessions
            </div>
          </div>
        </div>

        {adminTab === "overview" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-extrabold text-ink">Recent Applications</h2>
                <button
                  onClick={() => setAdminTab("approvals")}
                  className="mt-u text-[13px] font-bold text-cobalt"
                >
                  View all &rarr;
                </button>
              </div>
              <div className="mt-4 divide-y divide-line border-t border-line">
                {(overview?.applications || []).slice(0, 3).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div>
                      <div className="text-[14px] font-bold text-ink">{a.sample_topic}</div>
                      <div className="text-[12px] text-muted">{a.profiles?.email}</div>
                    </div>
                    <span className="rounded-full bg-iceTint px-2.5 py-0.5 text-[11px] font-bold uppercase text-cobalt">
                      {a.status}
                    </span>
                  </div>
                ))}
                {(overview?.applications || []).length === 0 && (
                  <p className="py-4 text-[13px] text-muted">No applications yet.</p>
                )}
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-extrabold text-ink">Revenue &amp; Split</h2>
                <button onClick={handleSimulateSale} className="mt-btn-sm">
                  Record Test Sale
                </button>
              </div>
              <div className="mt-5 space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-muted">Platform Share (25%)</span>
                  <strong className="text-ink">{naira(m?.platform_commission_kobo ?? 0)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Teacher Payable (75%)</span>
                  <strong className="text-ink">{naira(m?.creator_net_kobo ?? 0)}</strong>
                </div>
                <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-bg">
                  <div className="h-full w-1/4 bg-cobalt" />
                  <div className="h-full w-3/4 bg-amberBrand" />
                </div>
              </div>
            </div>
          </div>
        )}

        {adminTab === "approvals" && (
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[18px] font-extrabold text-ink">Teacher Applications</h2>
              <div className="flex flex-wrap gap-1.5">
                {["all", "pending", "approved", "rejected"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setAppFilter(f)}
                    className={`rounded-full border px-3 py-1 text-[12px] font-bold capitalize ${
                      appFilter === f
                        ? "border-cobalt bg-cobalt text-white"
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
                <div key={a.id} className="rounded-xl border border-line bg-white/85 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[15px] font-bold text-ink">{a.sample_topic}</div>
                      <div className="text-[13px] text-muted">{a.profiles?.email}</div>
                      <p className="text-[13px] text-bodyDark">{a.bio}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={80}
                        value={commissionInputs[a.id] ?? String(a.platform_commission_pct ?? 25)}
                        onChange={(e) =>
                          setCommissionInputs((prev) => ({ ...prev, [a.id]: e.target.value }))
                        }
                        className="mt-input min-h-[38px] w-20 text-[13px]"
                      />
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
          <div className="glass-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-ink">Course Review</h2>
              <button onClick={onOpenStudio} className="mt-btn-sm">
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
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(overview?.courses || []).map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 font-bold text-ink">{c.title}</td>
                      <td className="py-3 capitalize text-muted">{c.vertical}</td>
                      <td className="py-3 font-semibold text-ink">{naira(c.price_kobo)}</td>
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
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[18px] font-extrabold text-ink">Members &amp; Roles</h2>
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name or email..."
                className="mt-input min-h-[40px] max-w-[260px] text-[13px]"
              />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-muted">
                    <th className="py-2.5">Name</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5 text-right">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 font-bold text-ink">{u.full_name || "Unnamed"}</td>
                      <td className="py-3 text-muted">{u.email}</td>
                      <td className="py-3 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="rounded-lg border border-stone bg-white px-3 py-1.5 text-[12px] font-bold text-ink"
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
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[18px] font-extrabold text-ink">Earnings &amp; Payouts</h2>
              <button onClick={handleSimulateSale} className="mt-btn-sm">
                Record Test Sale
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-muted">
                    <th className="py-2.5">Sale</th>
                    <th className="py-2.5">Share</th>
                    <th className="py-2.5">Teacher Net</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(overview?.ledger || []).map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 font-bold text-ink">{naira(row.gross_kobo)}</td>
                      <td className="py-3 text-ink">{naira(row.platform_fee_kobo)}</td>
                      <td className="py-3 font-bold text-ink">{naira(row.creator_net_kobo)}</td>
                      <td className="py-3 text-right">
                        <span className="rounded-full bg-iceTint px-2.5 py-0.5 text-[11px] font-bold uppercase text-cobalt">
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
  );
}
