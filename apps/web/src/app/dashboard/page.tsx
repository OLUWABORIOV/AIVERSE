"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { AdminDeskView } from "@/components/dashboard/AdminDeskView";
import { LiveClassNotificationBanner } from "@/components/dashboard/LiveClassNotificationBanner";
import { MobileBottomNav } from "@/components/dashboard/MobileBottomNav";
import { StudentPortalView } from "@/components/dashboard/StudentPortalView";
import { TeacherStudioView } from "@/components/dashboard/TeacherStudioView";
import {
  AdminOverview,
  RoleMode,
  roleLabel,
  StudentTab,
} from "@/components/dashboard/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

function DashboardContent() {
  const searchParams = useSearchParams();
  const {
    authChecked,
    busy,
    token,
    email,
    fullName,
    role,
    avatarUrl,
    courses,
    liveClasses,
    upcomingAlerts,
    refreshAll,
    uploadAvatar,
    dismissAlert,
  } = useAppContext();

  const initialTab = (searchParams.get("tab") as StudentTab | null) || "home";
  const [studentTab, setStudentTab] = useState<StudentTab>(
    ["home", "courses", "live", "profile"].includes(initialTab) ? initialTab : "home"
  );
  const [roleMode, setRoleMode] = useState<RoleMode>("learner");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [notice, setNotice] = useState<string>("");

  const fetchAdminOverview = useCallback(async (activeToken: string | null, activeRole: string) => {
    if (!activeToken || activeRole !== "superadmin") {
      setOverview(null);
      return;
    }
    try {
      const ovRes = await fetch(`${API_URL}/admin/overview`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (ovRes.ok) {
        setOverview(await ovRes.json());
      }
    } catch {
      // Keep previous overview on transient error
    }
  }, []);

  useEffect(() => {
    if (role === "superadmin") {
      setRoleMode("superadmin");
      fetchAdminOverview(token, role);
    } else if (role === "creator_admin") {
      setRoleMode("creator_admin");
    } else {
      setRoleMode("learner");
    }
  }, [role, token, fetchAdminOverview]);

  async function handleRefresh() {
    await refreshAll();
    await fetchAdminOverview(token, role);
  }

  const allowedModes: { id: RoleMode; label: string }[] =
    role === "superadmin"
      ? [
          { id: "superadmin", label: "Admin" },
          { id: "creator_admin", label: "Studio" },
          { id: "learner", label: "Student Portal" },
        ]
      : role === "creator_admin"
      ? [
          { id: "creator_admin", label: "Teacher Studio" },
          { id: "learner", label: "Student Portal" },
        ]
      : [{ id: "learner", label: "Student Portal" }];

  if (!authChecked) {
    return <DashboardSkeleton />;
  }

  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-68px)] items-center justify-center bg-bg px-[5vw] py-16">
        <div className="glass-card w-full max-w-lg overflow-hidden">
          <div className="border-b border-line bg-white/80 px-8 py-8">
            <p className="mt-tiny">Member Workspace</p>
            <h1 className="mt-h2 mt-2">
              Sign in to open your <span className="mt-hi">AIVERSE Portal</span>
            </h1>
            <p className="mt-2 text-[14px] text-muted">
              Track your AI Governance &amp; Workflow Automation courses, upload your profile photo,
              and receive ahead-of-class live alerts.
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
              Want to practice right away?{" "}
              <Link href="/learn/ai-governance-africa" className="mt-u font-bold text-cobalt">
                Open Free AI Governance Course &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-68px)] bg-bg pb-24 md:pb-16">
      {/* Clean Responsive Workspace Bar */}
      <div className="border-b border-stone bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2.5 px-[5vw] py-3 md:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/25 bg-iceTint px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-cobalt">
              <span className="h-[7px] w-[7px] rounded-full bg-openGreen" />
              {roleLabel(role)}
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-stone bg-white px-3 text-[12px] font-bold text-ink transition hover:border-cobalt"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin text-cobalt" : ""}`} />
              Refresh
            </button>
          </div>

          {allowedModes.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {allowedModes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleMode(r.id)}
                  className={`min-h-[34px] rounded-full border px-3.5 text-[12px] font-bold transition ${
                    roleMode === r.id
                      ? "border-cobalt bg-cobalt text-white"
                      : "border-stone bg-white text-ink hover:border-cobalt"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ahead-of-Class Live Drop Notifications */}
      <LiveClassNotificationBanner alerts={upcomingAlerts} onDismiss={dismissAlert} />

      {notice && (
        <div className="mx-auto mt-4 max-w-[1200px] px-[5vw] md:px-6">
          <div className="flex items-center justify-between rounded-xl border border-amberBrand/60 bg-amberBrand/15 px-5 py-3 text-[13px] font-bold text-ink">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="text-[18px] leading-none text-ink"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {roleMode === "superadmin" && role === "superadmin" && (
        <AdminDeskView
          token={token}
          overview={overview}
          onRefresh={handleRefresh}
          onNotice={setNotice}
          onOpenStudio={() => setRoleMode("creator_admin")}
        />
      )}

      {roleMode === "creator_admin" && (role === "creator_admin" || role === "superadmin") && (
        <TeacherStudioView
          token={token}
          courses={overview?.courses || courses}
          onRefresh={handleRefresh}
          onNotice={setNotice}
        />
      )}

      {roleMode === "learner" && (
        <StudentPortalView
          activeTab={studentTab}
          onSelectTab={setStudentTab}
          fullName={fullName}
          email={email}
          role={role}
          avatarUrl={avatarUrl}
          courses={courses}
          liveClasses={liveClasses}
          onUploadAvatar={uploadAvatar}
          onNotice={setNotice}
        />
      )}

      {/* Fixed Glassmorphic Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={studentTab}
        hasLiveAlerts={upcomingAlerts.length > 0}
        onSelectTab={(tab) => {
          setRoleMode("learner");
          setStudentTab(tab);
        }}
        mode="dashboard"
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
