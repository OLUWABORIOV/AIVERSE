"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { AdminDeskView } from "@/components/dashboard/AdminDeskView";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { LiveClassNotificationBanner } from "@/components/dashboard/LiveClassNotificationBanner";
import { MobileBottomNav } from "@/components/dashboard/MobileBottomNav";
import { StudentPortalView } from "@/components/dashboard/StudentPortalView";
import { TeacherStudioView } from "@/components/dashboard/TeacherStudioView";
import { AdminOverview, RoleMode, StudentTab } from "@/components/dashboard/types";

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
          { id: "learner", label: "Student" },
        ]
      : role === "creator_admin"
      ? [
          { id: "creator_admin", label: "Studio" },
          { id: "learner", label: "Student" },
        ]
      : [];

  if (!authChecked) {
    return <DashboardSkeleton />;
  }

  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-bg px-[5vw] py-16">
        <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-stone bg-white shadow-sm">
          <div className="border-b border-line px-8 py-8">
            <p className="mt-tiny">Member Workspace</p>
            <h1 className="mt-h2 mt-2">
              Sign in to open your <span className="mt-hi">AIVERSE Dashboard</span>
            </h1>
            <p className="mt-2 text-[14px] text-muted">
              Access your courses, live class reminders, study documents, and profile in one clean
              workspace.
            </p>
          </div>
          <div className="space-y-4 p-8">
            <div className="flex flex-wrap gap-3">
              <Link href="/login" className="mt-btn flex-1 rounded-full">
                Sign In
              </Link>
              <Link href="/signup" className="mt-btn-ghost min-h-[48px] flex-1 rounded-full">
                Create Account
              </Link>
            </div>
            <div className="border-t border-line pt-4 text-center text-[13px] text-muted">
              Want to browse first?{" "}
              <Link href="/courses" className="font-bold text-cobalt hover:underline">
                Explore All Courses &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-bg pb-24 lg:pb-14">
      <div className="mx-auto flex max-w-[1280px] gap-6 px-[5vw] pt-6 md:px-6">
        {/* Desktop Left Sidebar */}
        <DashboardSidebar
          fullName={fullName}
          email={email}
          role={role}
          avatarUrl={avatarUrl}
          roleMode={roleMode}
          onSelectRoleMode={setRoleMode}
          activeTab={studentTab}
          onSelectTab={setStudentTab}
          coursesCount={courses.length}
          liveCount={liveClasses.length}
          busy={busy}
          onRefresh={handleRefresh}
          onUploadAvatar={uploadAvatar}
          onNotice={setNotice}
        />

        {/* Main Workspace Column */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* Mobile Multi-Role Switcher (only shown when user has multiple roles) */}
          {allowedModes.length > 1 && (
            <div className="flex flex-wrap gap-1.5 lg:hidden">
              {allowedModes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleMode(r.id)}
                  className={`min-h-[34px] rounded-full border px-3.5 text-[12px] font-bold transition ${
                    roleMode === r.id
                      ? "border-cobalt bg-cobalt text-white"
                      : "border-stone bg-white text-ink"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}

          {/* Ahead-of-Class Live Alert */}
          <div className="-mx-[5vw] -mt-5 md:-mx-6 lg:mx-0 lg:mt-0 [&>div]:mt-0 [&>div]:max-w-none [&>div]:px-0">
            <LiveClassNotificationBanner alerts={upcomingAlerts} onDismiss={dismissAlert} />
          </div>

          {notice && (
            <div className="flex items-center justify-between rounded-xl border border-amberBrand/60 bg-amberBrand/15 px-4 py-3 text-[13px] font-bold text-ink">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                className="text-[18px] leading-none text-ink"
              >
                &times;
              </button>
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
              busy={busy}
              onRefresh={handleRefresh}
              onUploadAvatar={uploadAvatar}
              onNotice={setNotice}
            />
          )}
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation */}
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
