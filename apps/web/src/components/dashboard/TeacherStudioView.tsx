"use client";

import { useState } from "react";
import { ApiCourseRow } from "@/context/AppContext";
import { AdminOverview } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface TeacherStudioViewProps {
  token: string;
  courses: AdminOverview["courses"] | ApiCourseRow[];
  onRefresh: () => Promise<void>;
  onNotice: (msg: string) => void;
}

export function TeacherStudioView({
  token,
  courses,
  onRefresh,
  onNotice,
}: TeacherStudioViewProps) {
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSummary, setCourseSummary] = useState("");
  const [courseVertical, setCourseVertical] = useState("student");
  const [coursePrice, setCoursePrice] = useState("10000");

  const [liveCourseId, setLiveCourseId] = useState(courses[0]?.id ?? "");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDate, setLiveDate] = useState("2026-12-20T18:00");
  const [liveUrl, setLiveUrl] = useState("https://meet.jit.si/aiverse-live-clinic");

  const [uploadResult, setUploadResult] = useState<{
    filename: string;
    size_bytes: number;
    content_sha256: string;
  } | null>(null);

  async function safeAction(fn: () => Promise<void>) {
    onNotice("");
    try {
      await fn();
    } catch {
      onNotice("Could not complete that action right now. Please try again in a moment.");
    }
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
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
      onNotice(
        res.ok
          ? `Course "${json.course.title}" published!`
          : json.detail || "Could not publish course"
      );
      if (res.ok) {
        setCourseTitle("");
        setCourseSummary("");
        await onRefresh();
      }
    });
  }

  async function handleScheduleLive(e: React.FormEvent) {
    e.preventDefault();
    if (!liveCourseId) return;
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
      onNotice(
        res.ok
          ? `Live session "${json.live_class.title}" scheduled!`
          : json.detail || "Scheduling failed"
      );
      if (res.ok) {
        setLiveTitle("");
        await onRefresh();
      }
    });
  }

  async function handleUploadAsset(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await safeAction(async () => {
      onNotice("Preparing your lesson file for private student playback...");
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
        onNotice(`"${json.filename}" is saved and ready for your course!`);
      } else {
        onNotice(json.detail || "File upload failed");
      }
    });
  }

  return (
    <div className="mx-auto grid max-w-[1200px] gap-6 px-[5vw] pt-7 md:px-6 lg:grid-cols-2">
      <form onSubmit={handleCreateCourse} className="glass-card space-y-4 p-6 sm:p-7">
        <p className="mt-tiny">Teacher Studio</p>
        <h2 className="font-display text-[22px] font-extrabold text-ink">Create New Course</h2>
        <div>
          <label className="block text-[13px] font-bold text-ink">Course Title</label>
          <input
            required
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            placeholder="e.g. Practical AI Tools for Business Owners"
            className="mt-input mt-1.5"
          />
        </div>
        <div>
          <label className="block text-[13px] font-bold text-ink">Course Overview</label>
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
            <label className="block text-[13px] font-bold text-ink">Audience Track</label>
            <select
              value={courseVertical}
              onChange={(e) => setCourseVertical(e.target.value)}
              className="mt-input mt-1.5"
            >
              <option value="student">Students</option>
              <option value="business">Businesses</option>
              <option value="government">Governance &amp; Policy</option>
              <option value="school">Schools</option>
              <option value="kid">Youth &amp; Beginners</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-bold text-ink">Price (NGN ₦)</label>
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
        <div className="glass-card p-6 sm:p-7">
          <h2 className="font-display text-[20px] font-extrabold text-ink">
            Upload Lesson Video or Guide
          </h2>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">
            Upload a lesson video or workbook — AIVERSE keeps your course files private to enrolled
            students.
          </p>
          <input
            type="file"
            onChange={handleUploadAsset}
            className="mt-4 block w-full rounded-xl border border-dashed border-cobalt/40 bg-iceTint/40 p-4 text-[13px]"
          />
          {uploadResult && (
            <div className="mt-4 space-y-1 rounded-xl border border-cobalt bg-iceTint p-4 text-[13px] text-ink">
              <div>
                <strong>Saved File:</strong> {uploadResult.filename}
              </div>
              <div>
                <strong>Status:</strong> Ready for private student playback
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleScheduleLive} className="glass-card space-y-3 p-6 sm:p-7">
          <h2 className="font-display text-[19px] font-extrabold text-ink">
            Schedule Live Online Class
          </h2>
          <select
            value={liveCourseId}
            onChange={(e) => setLiveCourseId(e.target.value)}
            className="mt-input"
          >
            <option value="">Select a course...</option>
            {courses.map((c) => (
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
  );
}
