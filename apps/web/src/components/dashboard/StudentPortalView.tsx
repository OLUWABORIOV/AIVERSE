"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  FileText,
  RefreshCw,
  Search,
  Video,
} from "lucide-react";
import { ApiCourseRow, ApiLiveClassRow } from "@/context/AppContext";
import { SAMPLE_COURSES } from "@/lib/catalog";
import { initialsFor, naira, roleLabel, StudentTab, timeGreeting } from "./types";

interface StudentPortalViewProps {
  activeTab: StudentTab;
  onSelectTab: (tab: StudentTab) => void;
  fullName: string;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  courses: ApiCourseRow[];
  liveClasses: ApiLiveClassRow[];
  busy: boolean;
  onRefresh: () => void;
  onUploadAvatar: (file: File) => Promise<{ ok: boolean; message: string }>;
  onNotice: (msg: string) => void;
}

function coverForCourse(slug: string, vertical: string): string {
  const matched = SAMPLE_COURSES.find((c) => c.slug === slug);
  if (matched) return matched.image;
  if (vertical === "government") return "/images/course-ai-governance-3d.jpg";
  if (vertical === "business") return "/images/course-ai-automation-3d.jpg";
  if (vertical === "school") return "/images/track-schools-africa.jpg";
  if (vertical === "kid") return "/images/track-kids-africa.jpg";
  return "/images/track-students-africa.jpg";
}

export function StudentPortalView({
  activeTab,
  onSelectTab,
  fullName,
  email,
  role,
  avatarUrl,
  courses,
  liveClasses,
  busy,
  onRefresh,
  onUploadAvatar,
  onNotice,
}: StudentPortalViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const displayName = fullName || (email ? email.split("@")[0] : "Learner");
  const initials = initialsFor(fullName, email);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const result = await onUploadAvatar(file);
    setUploadingPhoto(false);
    onNotice(result.message);
    e.target.value = "";
  }

  const filteredCourses = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || (c.summary || "").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Clean Focused Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          {/* Mobile-only Left-Side Face Photo (desktop shows it in Sidebar) */}
          <div className="relative shrink-0 lg:hidden">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload your profile photo"
              className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-gradient-to-br from-cobalt to-cyanBrand text-[15px] font-extrabold text-white"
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

          <div>
            <h1 className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[26px]">
              {timeGreeting()}, {displayName}
            </h1>
            <p className="mt-0.5 text-[13px] font-medium text-muted">
              Your courses, study guides, and live classes at a glance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh dashboard"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone bg-white text-ink transition hover:border-cobalt hover:text-cobalt lg:hidden"
          >
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin text-cobalt" : ""}`} />
          </button>
          <Link
            href="/courses"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-cobalt px-5 text-[13px] font-bold text-white shadow-sm transition hover:bg-navy"
          >
            Browse Courses
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "home" && (
        <div className="space-y-6">
          {/* 3 Crisp KPI Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <div className="rounded-2xl border border-stone bg-white p-4 shadow-[0_2px_10px_rgba(10,29,92,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Courses
                </span>
                <span className="hidden h-8 w-8 items-center justify-center rounded-lg bg-iceTint text-cobalt sm:flex">
                  <BookOpen className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 font-display text-[26px] font-extrabold leading-none text-ink sm:text-[30px]">
                {courses.length}
              </div>
            </div>

            <div className="rounded-2xl border border-stone bg-white p-4 shadow-[0_2px_10px_rgba(10,29,92,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Live
                </span>
                <span className="hidden h-8 w-8 items-center justify-center rounded-lg bg-amberBrand/15 text-amberBrand sm:flex">
                  <Video className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 font-display text-[26px] font-extrabold leading-none text-ink sm:text-[30px]">
                {liveClasses.length}
              </div>
            </div>

            <div className="rounded-2xl border border-stone bg-white p-4 shadow-[0_2px_10px_rgba(10,29,92,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Guides
                </span>
                <span className="hidden h-8 w-8 items-center justify-center rounded-lg bg-openGreen/15 text-openGreen sm:flex">
                  <FileText className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 font-display text-[26px] font-extrabold leading-none text-ink sm:text-[30px]">
                4
              </div>
            </div>
          </div>

          {/* Main 12-Col Workspace Split */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Courses List */}
            <section className="rounded-2xl border border-stone bg-white p-5 shadow-[0_4px_18px_rgba(10,29,92,0.04)] sm:p-6 xl:col-span-8">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <h2 className="font-display text-[17px] font-extrabold text-ink">Courses</h2>
                <button
                  type="button"
                  onClick={() => onSelectTab("courses")}
                  className="text-[13px] font-bold text-cobalt hover:underline"
                >
                  View all &rarr;
                </button>
              </div>

              <div className="divide-y divide-line">
                {courses.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-bg">
                        <Image
                          src={coverForCourse(c.slug, c.vertical)}
                          alt={c.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-[14px] font-extrabold text-ink sm:text-[15px]">
                          {c.title}
                        </h3>
                        <p className="mt-0.5 text-[12px] font-semibold text-muted">
                          {naira(c.price_kobo)} &middot; Guided lessons &amp; docs
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/learn/${c.slug}`}
                      className="inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-full bg-cobalt px-4 text-[12px] font-bold text-white transition hover:bg-navy"
                    >
                      Open &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Upcoming Live Sessions */}
            <section className="rounded-2xl border border-stone bg-white p-5 shadow-[0_4px_18px_rgba(10,29,92,0.04)] sm:p-6 xl:col-span-4">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <h2 className="font-display text-[17px] font-extrabold text-ink">Upcoming Live</h2>
                <button
                  type="button"
                  onClick={() => onSelectTab("live")}
                  className="text-[13px] font-bold text-cobalt hover:underline"
                >
                  All &rarr;
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {liveClasses.slice(0, 3).map((lc) => (
                  <div
                    key={lc.id}
                    className="rounded-xl border border-line bg-bg/60 p-4 transition hover:border-cobalt/40"
                  >
                    <div className="text-[14px] font-extrabold leading-snug text-ink">
                      {lc.title}
                    </div>
                    <div className="mt-1 text-[12px] font-medium text-muted">
                      {new Date(lc.starts_at).toLocaleString()} &middot; {lc.duration_min} mins
                    </div>
                    <a
                      href={lc.meeting_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex min-h-[34px] items-center rounded-full border border-cobalt/30 bg-white px-3.5 text-[12px] font-bold text-cobalt transition hover:bg-cobalt hover:text-white"
                    >
                      Join Live &rarr;
                    </a>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* COURSES TAB */}
      {activeTab === "courses" && (
        <section className="rounded-2xl border border-stone bg-white p-5 shadow-[0_4px_18px_rgba(10,29,92,0.04)] sm:p-6">
          <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-[19px] font-extrabold text-ink">
              All Courses ({filteredCourses.length})
            </h2>
            <div className="flex min-h-[40px] w-full items-center gap-2.5 rounded-full border border-stone bg-bg/50 px-4 focus-within:border-cobalt focus-within:bg-white sm:max-w-[280px]">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="w-full bg-transparent text-[13px] font-medium text-ink outline-none placeholder:text-muted/75"
              />
            </div>
          </div>

          <div className="divide-y divide-line">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-bg">
                    <Image
                      src={coverForCourse(c.slug, c.vertical)}
                      alt={c.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-extrabold text-ink">{c.title}</div>
                    <div className="mt-0.5 text-[12px] font-semibold text-muted">
                      <span className="text-openGreen">{naira(c.price_kobo)}</span> &middot; Video
                      &amp; Study Docs
                    </div>
                  </div>
                </div>
                <Link
                  href={`/learn/${c.slug}`}
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center self-start rounded-full bg-cobalt px-4 text-[12px] font-bold text-white hover:bg-navy sm:self-center"
                >
                  Open Course
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LIVE TAB */}
      {activeTab === "live" && (
        <section className="rounded-2xl border border-stone bg-white p-5 shadow-[0_4px_18px_rgba(10,29,92,0.04)] sm:p-6">
          <h2 className="font-display text-[19px] font-extrabold text-ink">
            Live Video Classes ({liveClasses.length})
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Alerts appear automatically before each scheduled session.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {liveClasses.map((lc) => (
              <div key={lc.id} className="rounded-xl border border-line bg-bg/50 p-5">
                <div className="text-[15px] font-extrabold text-ink">{lc.title}</div>
                <div className="mt-1 text-[13px] text-muted">
                  {new Date(lc.starts_at).toLocaleString()} ({lc.duration_min} mins)
                </div>
                <a
                  href={lc.meeting_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-[38px] items-center rounded-full bg-cobalt px-4 text-[12px] font-bold text-white transition hover:bg-navy"
                >
                  Join Live Class &rarr;
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PROFILE TAB */}
      {activeTab === "profile" && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-stone bg-white p-6 shadow-[0_4px_18px_rgba(10,29,92,0.04)]">
            <h2 className="font-display text-[18px] font-extrabold text-ink">Profile Photo</h2>
            <p className="mt-1 text-[13px] text-muted">
              Upload your photo so teachers and classmates recognize you in live classes.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-gradient-to-br from-cobalt to-cyanBrand text-[24px] font-extrabold text-white">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-cobalt px-4 text-[12px] font-bold text-white hover:bg-navy"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {uploadingPhoto ? "Saving..." : avatarUrl ? "Replace Photo" : "Upload Photo"}
                </button>
                <p className="text-[12px] text-muted">JPG, PNG, or WebP &middot; max 5 MB</p>
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl border border-stone bg-white p-6 shadow-[0_4px_18px_rgba(10,29,92,0.04)]">
            <h2 className="font-display text-[18px] font-extrabold text-ink">Account</h2>
            <div className="space-y-2 border-t border-line pt-3 text-[13px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Name</span>
                <span className="font-bold text-ink">{displayName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Email</span>
                <span className="truncate font-bold text-ink">{email || "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Role</span>
                <span className="font-bold text-cobalt">{roleLabel(role)}</span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/teach"
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-full border border-stone bg-white text-[13px] font-bold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                Apply to Teach on AIVERSE &rarr;
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
