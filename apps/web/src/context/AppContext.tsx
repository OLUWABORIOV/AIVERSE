"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LIVE_WORKSHOPS, SAMPLE_COURSES } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

let apiDownUntil = 0;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 1200
): Promise<Response | null> {
  if (Date.now() < apiDownUntil) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    apiDownUntil = Date.now() + 60_000;
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export interface ApiCourseRow {
  id: string;
  title: string;
  slug: string;
  vertical: string;
  price_kobo: number;
  status: string;
  is_official: boolean;
  summary?: string;
}

export interface ApiLiveClassRow {
  id: string;
  title: string;
  starts_at: string;
  duration_min: number;
  meeting_url: string;
  course_slug?: string;
}

export interface UpcomingAlert {
  id: string;
  title: string;
  countdownLabel: string;
  startsAtIso: string;
  meetingUrl: string;
  courseSlug: string;
}

interface AppContextValue {
  authChecked: boolean;
  busy: boolean;
  token: string | null;
  userId: string | null;
  email: string | null;
  fullName: string;
  role: string;
  avatarUrl: string | null;
  courses: ApiCourseRow[];
  liveClasses: ApiLiveClassRow[];
  upcomingAlerts: UpcomingAlert[];
  dismissedAlertIds: string[];
  refreshAll: (explicitToken?: string | null) => Promise<void>;
  uploadAvatar: (file: File) => Promise<{ ok: boolean; message: string }>;
  dismissAlert: (id: string) => void;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function computeCountdown(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(diffMs)) return "Upcoming Live Class";
  if (diffMs <= 0) return "Live Now";
  const totalMin = Math.round(diffMs / 60000);
  if (totalMin < 60) return `Starts in ${totalMin} min`;
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs < 24) return mins > 0 ? `Starts in ${hrs}h ${mins}m` : `Starts in ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? "Starts tomorrow" : `Starts in ${days} days`;
}

const SAMPLE_API_COURSES: ApiCourseRow[] = SAMPLE_COURSES.map((c) => ({
  id: `sample-${c.slug}`,
  title: c.title,
  slug: c.slug,
  vertical: c.vertical,
  price_kobo: c.priceNgn * 100,
  status: "published",
  is_official: c.isOfficial,
  summary: c.summary,
}));

const SAMPLE_LIVE_ROWS: ApiLiveClassRow[] = LIVE_WORKSHOPS.map((w) => ({
  id: w.id,
  title: w.title,
  starts_at: w.startsAtIso,
  duration_min: 60,
  meeting_url: w.meetingUrl || "https://meet.jit.si/aiverse-live-clinic",
  course_slug: w.courseSlug,
}));

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Selected file is not a valid image."));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        // Center-crop square avatar so faces look clean & balanced
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authChecked, setAuthChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string>("");
  const [role, setRole] = useState<string>("learner");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [courses, setCourses] = useState<ApiCourseRow[]>(SAMPLE_API_COURSES);
  const [liveClasses, setLiveClasses] = useState<ApiLiveClassRow[]>(SAMPLE_LIVE_ROWS);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  const loadLocalAvatar = useCallback((uid: string | null) => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(uid ? `aiverse_avatar_${uid}` : "aiverse_avatar_guest");
    } catch {
      return null;
    }
  }, []);

  const refreshAll = useCallback(
    async (explicitToken?: string | null) => {
      setBusy(true);
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const activeToken =
          explicitToken !== undefined
            ? explicitToken
            : sessionData.session?.access_token ?? null;

        setToken(activeToken);

        if (activeToken && sessionData.session?.user) {
          const sUser = sessionData.session.user;
          setUserId(sUser.id);
          setEmail(sUser.email ?? null);
          const fallbackName =
            (sUser.user_metadata?.full_name as string | undefined) ||
            (sUser.email ? sUser.email.split("@")[0] : "Learner");
          setFullName(fallbackName);
          const localPic = loadLocalAvatar(sUser.id);
          if (localPic) setAvatarUrl(localPic);
        } else {
          setUserId(null);
          setEmail(null);
          setFullName("");
          setRole("learner");
          setAvatarUrl(loadLocalAvatar(null));
        }

        // Unblock the UI immediately once session is resolved (~20ms)
        setAuthChecked(true);

        const isAppRoute =
          typeof window !== "undefined" &&
          (window.location.pathname.startsWith("/dashboard") ||
            window.location.pathname.startsWith("/learn") ||
            window.location.pathname.startsWith("/teach") ||
            window.location.pathname.startsWith("/admin"));

        // Skip backend API polling on marketing routes unless authenticated, and honor 60s offline backoff
        if ((!activeToken && !isAppRoute) || Date.now() < apiDownUntil) {
          return;
        }

        // Fetch public courses, live classes, and profile in parallel with fast 1.2s timeout
        const [cRes, lRes, meRes] = await Promise.all([
          fetchWithTimeout(`${API_URL}/courses`, {}, 1200),
          fetchWithTimeout(`${API_URL}/courses/live-classes`, {}, 1200),
          activeToken
            ? fetchWithTimeout(
                `${API_URL}/auth/me`,
                { headers: { Authorization: `Bearer ${activeToken}` } },
                1200
              )
            : Promise.resolve(null),
        ]);

        if (cRes && cRes.ok) {
          const apiList: ApiCourseRow[] = await cRes.json();
          const apiSlugs = new Set((apiList || []).map((c) => c.slug));
          const merged = [
            ...(apiList || []),
            ...SAMPLE_API_COURSES.filter((c) => !apiSlugs.has(c.slug)),
          ];
          setCourses(merged);
        } else {
          setCourses(SAMPLE_API_COURSES);
        }

        if (lRes && lRes.ok) {
          const apiLive: ApiLiveClassRow[] = await lRes.json();
          const apiIds = new Set((apiLive || []).map((l) => l.id));
          setLiveClasses([
            ...(apiLive || []),
            ...SAMPLE_LIVE_ROWS.filter((l) => !apiIds.has(l.id)),
          ]);
        } else {
          setLiveClasses(SAMPLE_LIVE_ROWS);
        }

        if (meRes && meRes.ok) {
          const me = await meRes.json();
          setRole(me.role || "learner");
          if (me.full_name) setFullName(me.full_name);
          if (me.avatar_url) setAvatarUrl(me.avatar_url);
        }
      } finally {
        setBusy(false);
        setAuthChecked(true);
      }
    },
    [loadLocalAvatar]
  );

  useEffect(() => {
    refreshAll();
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        refreshAll(session?.access_token ?? null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refreshAll]);

  const uploadAvatar = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      if (!file.type.startsWith("image/")) {
        return { ok: false, message: "Please select a JPG, PNG, or WebP photo." };
      }
      if (file.size > 5 * 1024 * 1024) {
        return { ok: false, message: "Please choose an image smaller than 5 MB." };
      }
      try {
        const dataUrl = await resizeImageToDataUrl(file);
        setAvatarUrl(dataUrl);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(
            userId ? `aiverse_avatar_${userId}` : "aiverse_avatar_guest",
            dataUrl
          );
        }
        // Best-effort sync to Supabase profiles.avatar_url (safe if migration not yet run)
        if (userId) {
          supabase
            .from("profiles")
            .update({ avatar_url: dataUrl })
            .eq("id", userId)
            .then(() => undefined);
        }
        return { ok: true, message: "Profile photo updated!" };
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : "Could not update photo.",
        };
      }
    },
    [userId]
  );

  const dismissAlert = useCallback((id: string) => {
    setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setToken(null);
    setUserId(null);
    setEmail(null);
    setFullName("");
    setRole("learner");
    setAvatarUrl(null);
  }, []);

  const upcomingAlerts = useMemo<UpcomingAlert[]>(() => {
    return liveClasses
      .filter((lc) => !dismissedAlertIds.includes(lc.id))
      .slice(0, 3)
      .map((lc) => ({
        id: lc.id,
        title: lc.title,
        countdownLabel: computeCountdown(lc.starts_at),
        startsAtIso: lc.starts_at,
        meetingUrl: lc.meeting_url,
        courseSlug: lc.course_slug || "ai-governance-africa",
      }));
  }, [liveClasses, dismissedAlertIds]);

  const value = useMemo<AppContextValue>(
    () => ({
      authChecked,
      busy,
      token,
      userId,
      email,
      fullName,
      role,
      avatarUrl,
      courses,
      liveClasses,
      upcomingAlerts,
      dismissedAlertIds,
      refreshAll,
      uploadAvatar,
      dismissAlert,
      signOut,
    }),
    [
      authChecked,
      busy,
      token,
      userId,
      email,
      fullName,
      role,
      avatarUrl,
      courses,
      liveClasses,
      upcomingAlerts,
      dismissedAlertIds,
      refreshAll,
      uploadAvatar,
      dismissAlert,
      signOut,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside <AppProvider>.");
  }
  return ctx;
}
