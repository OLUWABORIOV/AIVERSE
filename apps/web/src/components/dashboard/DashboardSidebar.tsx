"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  BookOpen,
  Camera,
  GraduationCap,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Shield,
  Sparkles,
  Sun,
  User,
  Video,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { initialsFor, RoleMode, roleLabel, StudentTab } from "./types";

interface DashboardSidebarProps {
  fullName: string;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  roleMode: RoleMode;
  onSelectRoleMode: (mode: RoleMode) => void;
  activeTab: StudentTab;
  onSelectTab: (tab: StudentTab) => void;
  coursesCount: number;
  liveCount: number;
  busy: boolean;
  onRefresh: () => void;
  onUploadAvatar: (file: File) => Promise<{ ok: boolean; message: string }>;
  onNotice: (msg: string) => void;
}

export function DashboardSidebar({
  fullName,
  email,
  role,
  avatarUrl,
  roleMode,
  onSelectRoleMode,
  activeTab,
  onSelectTab,
  coursesCount,
  liveCount,
  busy,
  onRefresh,
  onUploadAvatar,
  onNotice,
}: DashboardSidebarProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { theme, mounted, toggleTheme } = useTheme();
  const displayName = fullName || (email ? email.split("@")[0] : "Learner");
  const initials = initialsFor(fullName, email);

  const navItems: {
    id: StudentTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    dot?: boolean;
  }[] = [
    { id: "home", label: "Overview", icon: LayoutDashboard },
    { id: "courses", label: "Courses", icon: BookOpen, badge: coursesCount },
    { id: "live", label: "Live Classes", icon: Video, dot: liveCount > 0 },
    { id: "profile", label: "Profile", icon: User },
  ];

  const allowedModes: { id: RoleMode; label: string; icon: typeof Shield }[] =
    role === "superadmin"
      ? [
          { id: "superadmin", label: "Admin Desk", icon: Shield },
          { id: "creator_admin", label: "Teacher Studio", icon: GraduationCap },
          { id: "learner", label: "Student Portal", icon: LayoutDashboard },
        ]
      : role === "creator_admin"
      ? [
          { id: "creator_admin", label: "Teacher Studio", icon: GraduationCap },
          { id: "learner", label: "Student Portal", icon: LayoutDashboard },
        ]
      : [];

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onUploadAvatar(file);
    onNotice(res.message);
    e.target.value = "";
  }

  return (
    <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col">
      <div className="sticky top-[92px] flex flex-col gap-5 rounded-2xl border border-stone bg-white p-4 shadow-[0_8px_24px_rgba(10,29,92,0.04)]">
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Profile Header (Left-Side Face Photo) */}
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Upload profile photo"
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-gradient-to-br from-cobalt to-cyanBrand text-[14px] font-extrabold text-white"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                <span>{initials}</span>
              )}
            </button>
            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-amberBrand text-navy">
              <Camera className="h-2.5 w-2.5" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-extrabold text-ink">{displayName}</div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-openGreen" />
              {roleLabel(role)}
            </div>
          </div>
        </div>

        {/* Primary Student Navigation */}
        <nav aria-label="Dashboard navigation" className="space-y-1">
          <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = roleMode === "learner" && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectRoleMode("learner");
                  onSelectTab(item.id);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition ${
                  active
                    ? "bg-cobalt font-bold text-white shadow-sm"
                    : "font-semibold text-muted hover:bg-bg hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-white/20 text-white" : "bg-bg text-ink"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {item.dot && (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? "bg-amberBrand" : "bg-amberBrand"
                    }`}
                  />
                )}
              </button>
            );
          })}
          <Link
            href="/assistant"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-muted transition hover:bg-bg hover:text-cobalt"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amberBrand" />
            AI Assistant
          </Link>
        </nav>

        {/* Multi-Role Switcher (only for creators / superadmins) */}
        {allowedModes.length > 0 && (
          <div className="space-y-1 border-t border-line pt-4">
            <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              Workspaces
            </p>
            {allowedModes.map((m) => {
              const Icon = m.icon;
              const active = roleMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectRoleMode(m.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-bold transition ${
                    active
                      ? "bg-iceTint text-cobalt"
                      : "text-muted hover:bg-bg hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {m.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Utility Footer */}
        <div className="space-y-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-stone bg-white py-2 text-[12px] font-bold text-ink transition hover:border-cobalt hover:text-cobalt"
          >
            {mounted && theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amberBrand" />
                Day Mode
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Night Mode
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-stone bg-white py-2 text-[12px] font-bold text-ink transition hover:border-cobalt hover:text-cobalt"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin text-cobalt" : ""}`} />
            Refresh Data
          </button>

          {role === "learner" && (
            <Link
              href="/teach"
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-iceTint py-2 text-[12px] font-bold text-cobalt transition hover:bg-cobalt hover:text-white"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Teach on AIVERSE
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
