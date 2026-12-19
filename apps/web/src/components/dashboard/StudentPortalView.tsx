"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  Award,
  Bell,
  BookOpen,
  Camera,
  FileText,
  PlayCircle,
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
  onUploadAvatar: (file: File) => Promise<{ ok: boolean; message: string }>;
  onNotice: (msg: string) => void;
}

function coverForCourse(slug: string, vertical: string): string {
  const matched = SAMPLE_COURSES.find((c) => c.slug === slug);
  if (matched) return matched.image;
  if (vertical === "government") return "/images/course-ai-governance-3d.png";
  if (vertical === "business") return "/images/course-ai-automation-3d.png";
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
    return (
      c.title.toLowerCase().includes(q) ||
      c.vertical.toLowerCase().includes(q) ||
      (c.summary || "").toLowerCase().includes(q)
    );
  });

  const featuredPractice = courses.slice(0, 2);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-[5vw] pt-6 md:px-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Personalized Hero Greeting with Left-Side Profile Photo (WhatsApp AI for Africa style) */}
      <section className="glass-card relative overflow-hidden p-5 sm:p-7">
        <svg
          aria-hidden="true"
          viewBox="0 0 260 180"
          className="pointer-events-none absolute -right-10 -top-8 h-[180px] w-[260px] opacity-60"
          fill="none"
        >
          <polygon fill="#E6F6FD" points="100,0 260,0 260,160" />
          <polygon fill="#45B8EC" fillOpacity="0.2" points="160,0 260,0 260,100" />
          <polygon fill="#E59819" fillOpacity="0.85" points="210,0 260,0 260,50" />
        </svg>

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* Avatar on the LEFT hand side with tap-to-upload face photo */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload your profile photo"
                className="group relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-gradient-to-br from-cobalt to-cyanBrand text-[20px] font-extrabold text-white shadow-[0_8px_20px_rgba(18,51,156,0.22)] ring-4 ring-iceTint transition hover:scale-[1.03] sm:h-[72px] sm:w-[72px]"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${displayName} profile photo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                title="Upload profile photo"
                className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amberBrand text-navy shadow-sm transition hover:bg-[#F0A629]"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cobalt">
                {roleLabel(role)} &middot; Student Portal
              </p>
              <h1 className="mt-0.5 font-display text-[22px] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[26px]">
                {timeGreeting()}, {displayName}
              </h1>
              <p className="mt-1 text-[13px] text-muted">
                {avatarUrl
                  ? "Pick up your prerecorded classes, policy docs & live clinics."
                  : "Tap your photo on the left to add your face to your portal."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/learn/ai-governance-africa" className="mt-btn-sm min-h-[44px]">
              <PlayCircle className="h-4 w-4" />
              Practice AI Governance
            </Link>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-btn-ghost min-h-[44px]"
            >
              <Camera className="h-4 w-4" />
              {avatarUrl ? "Change Photo" : "Upload Photo"}
            </button>
          </div>
        </div>
      </section>

      {/* Desktop Section Tabs (mirrors mobile bottom nav) */}
      <div className="hidden gap-2 md:flex">
        {(
          [
            { id: "home", label: "Overview" },
            { id: "courses", label: `All Courses (${courses.length})` },
            { id: "live", label: `Live Classes (${liveClasses.length})` },
            { id: "profile", label: "Profile & Photo" },
          ] as { id: StudentTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`min-h-[40px] rounded-full border px-4 text-[13px] font-bold transition ${
              activeTab === tab.id
                ? "border-cobalt bg-cobalt text-white shadow-sm"
                : "border-stone bg-white/75 text-ink hover:border-cobalt"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Section: HOME */}
      {activeTab === "home" && (
        <div className="space-y-6">
          {/* Quick Stats Row */}
          <div className="grid grid-cols-3 gap-3 md:gap-5">
            <div className="glass-panel p-4 md:p-5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <BookOpen className="h-3.5 w-3.5 text-cobalt" />
                <span>Courses</span>
              </div>
              <div className="mt-1.5 font-display text-[24px] font-extrabold text-ink md:text-[28px]">
                {courses.length}
              </div>
            </div>

            <div className="glass-panel p-4 md:p-5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <Video className="h-3.5 w-3.5 text-amberBrand" />
                <span>Live</span>
              </div>
              <div className="mt-1.5 font-display text-[24px] font-extrabold text-ink md:text-[28px]">
                {liveClasses.length}
              </div>
            </div>

            <div className="glass-panel p-4 md:p-5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <Award className="h-3.5 w-3.5 text-openGreen" />
                <span>Docs</span>
              </div>
              <div className="mt-1.5 font-display text-[24px] font-extrabold text-ink md:text-[28px]">
                4
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Featured Practice Courses */}
            <div className="glass-card p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="mt-tiny">Practice Ready</p>
                  <h2 className="mt-1 font-display text-[20px] font-extrabold text-ink">
                    Featured AI Courses
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab("courses")}
                  className="mt-u text-[13px] font-bold text-cobalt"
                >
                  See all &rarr;
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {featuredPractice.map((c) => (
                  <article
                    key={c.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-stone bg-white/90 transition hover:border-cobalt/50 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-iceTint">
                      <Image
                        src={coverForCourse(c.slug, c.vertical)}
                        alt={c.title}
                        fill
                        sizes="(max-width: 640px) 90vw, 28vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.1em] text-cobalt">
                          <span>{c.vertical}</span>
                          <span className="text-openGreen">{naira(c.price_kobo)}</span>
                        </div>
                        <h3 className="mt-1.5 text-[15px] font-extrabold leading-snug text-ink">
                          {c.title}
                        </h3>
                      </div>
                      <Link
                        href={`/learn/${c.slug}`}
                        className="mt-btn-sm mt-4 w-full"
                      >
                        Open Course &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Upcoming Live Classes */}
            <div className="glass-card p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="mt-tiny">Live Schedule</p>
                  <h2 className="mt-1 font-display text-[20px] font-extrabold text-ink">
                    Upcoming Live Classes
                  </h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amberBrand/15 text-amberBrand">
                  <Bell className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {liveClasses.slice(0, 3).map((lc) => (
                  <div
                    key={lc.id}
                    className="rounded-xl border border-line bg-white/85 p-4 transition hover:border-cyanBrand"
                  >
                    <div className="text-[14px] font-extrabold text-ink">{lc.title}</div>
                    <div className="mt-1 text-[12px] font-medium text-muted">
                      {new Date(lc.starts_at).toLocaleString()} &middot; {lc.duration_min} mins
                    </div>
                    <a
                      href={lc.meeting_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-btn-sm mt-3 min-h-[38px]"
                    >
                      Join Live Class &rarr;
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {role === "learner" && (
            <div className="glass-card flex flex-col justify-between gap-4 border-cobalt/20 bg-gradient-to-r from-white to-iceTint/70 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="mt-tiny">Teachers &amp; Creators</p>
                <div className="mt-1 font-display text-[18px] font-extrabold text-ink">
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

      {/* Section: COURSES */}
      {activeTab === "courses" && (
        <div className="glass-card p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mt-tiny">Course Library</p>
              <h2 className="mt-1 font-display text-[22px] font-extrabold text-ink">
                Available Courses ({filteredCourses.length})
              </h2>
            </div>
            <div className="relative w-full sm:max-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="mt-input min-h-[42px] pl-9 text-[13px]"
              />
            </div>
          </div>

          <div className="mt-5 divide-y divide-line border-t border-line">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-iceTint">
                    <Image
                      src={coverForCourse(c.slug, c.vertical)}
                      alt={c.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-[15px] font-extrabold text-ink">{c.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-muted">
                      <span className="font-bold uppercase tracking-[0.08em] text-cobalt">
                        {c.vertical}
                      </span>
                      <span>&middot;</span>
                      <span className="font-semibold text-openGreen">{naira(c.price_kobo)}</span>
                      <span>&middot;</span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3 w-3" /> Video + Docs
                      </span>
                    </div>
                  </div>
                </div>
                <Link href={`/learn/${c.slug}`} className="mt-btn-sm shrink-0 self-start sm:self-center">
                  Open Course
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section: LIVE */}
      {activeTab === "live" && (
        <div className="glass-card p-5 sm:p-7">
          <p className="mt-tiny">Live Schedule &amp; Reminders</p>
          <h2 className="mt-1 font-display text-[22px] font-extrabold text-ink">
            Upcoming Live Video Classes ({liveClasses.length})
          </h2>
          <p className="mt-1.5 text-[14px] text-muted">
            Ahead-of-class alerts appear at the top of your Student Portal before every session.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {liveClasses.map((lc) => (
              <div key={lc.id} className="rounded-xl border border-line bg-white/90 p-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amberBrand/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-navy">
                  <Bell className="h-3 w-3 text-amberBrand" />
                  Reminder Active
                </span>
                <div className="mt-3 text-[16px] font-extrabold text-ink">{lc.title}</div>
                <div className="mt-1 text-[13px] text-muted">
                  {new Date(lc.starts_at).toLocaleString()} ({lc.duration_min} mins)
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={lc.meeting_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-btn-sm min-h-[38px]"
                  >
                    Join Live Class &rarr;
                  </a>
                  {lc.course_slug && (
                    <Link
                      href={`/learn/${lc.course_slug}`}
                      className="mt-btn-ghost min-h-[38px]"
                    >
                      Open Docs
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section: PROFILE */}
      {activeTab === "profile" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card p-6">
            <p className="mt-tiny">Your Face &amp; Identity</p>
            <h2 className="mt-1 font-display text-[20px] font-extrabold text-ink">
              Student Profile Photo
            </h2>
            <p className="mt-1.5 text-[13px] text-muted">
              Upload a clear face photo so your teachers and classmates recognize you in live
              clinics and across the portal.
            </p>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-cobalt bg-gradient-to-br from-cobalt to-cyanBrand text-[24px] font-extrabold text-white ring-4 ring-iceTint">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-btn-sm"
                >
                  <Camera className="h-4 w-4" />
                  {uploadingPhoto ? "Saving..." : avatarUrl ? "Replace Photo" : "Upload Photo"}
                </button>
                <p className="text-[12px] text-muted">JPG, PNG, or WebP &middot; max 5 MB</p>
              </div>
            </div>
          </div>

          <div className="glass-card space-y-3 p-6">
            <p className="mt-tiny">Account Details</p>
            <h2 className="mt-1 font-display text-[20px] font-extrabold text-ink">
              {displayName}
            </h2>
            <div className="space-y-2 border-t border-line pt-3 text-[14px]">
              <div className="flex justify-between">
                <span className="text-muted">Email</span>
                <span className="font-semibold text-ink">{email || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Account Role</span>
                <span className="font-semibold text-cobalt">{roleLabel(role)}</span>
              </div>
            </div>
            <div className="pt-2">
              <Link href="/teach" className="mt-btn-ghost w-full">
                Apply to Teach on AIVERSE &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
