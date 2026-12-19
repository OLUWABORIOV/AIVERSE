"use client";

import { ChevronDown, Download, FileText } from "lucide-react";
import { useState } from "react";
import { StudyDocument } from "@/lib/course-curriculum";

interface CourseDocumentsPanelProps {
  documents: StudyDocument[];
}

export function CourseDocumentsPanel({ documents }: CourseDocumentsPanelProps) {
  const [openId, setOpenId] = useState<string | null>(documents[0]?.id ?? null);

  return (
    <section className="glass-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <p className="mt-tiny">Study Materials</p>
          <h2 className="mt-0.5 font-display text-[19px] font-extrabold text-ink">
            Downloadable Documents &amp; Templates
          </h2>
        </div>
        <span className="rounded-full bg-iceTint px-3 py-1 text-[11px] font-bold text-cobalt">
          {documents.length} {documents.length === 1 ? "doc" : "docs"}
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {documents.map((doc) => {
          const isOpen = openId === doc.id;
          return (
            <div
              key={doc.id}
              className="overflow-hidden rounded-xl border border-stone bg-white/90"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : doc.id)}
                  className="flex flex-1 items-start gap-3 text-left"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-iceTint text-cobalt">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[14px] font-extrabold text-ink">{doc.title}</div>
                    <div className="text-[12px] text-muted">{doc.subtitle}</div>
                  </div>
                  <ChevronDown
                    className={`ml-auto h-4 w-4 shrink-0 text-cobalt transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <a
                  href={doc.downloadUrl}
                  download={doc.fileName}
                  className="mt-btn-sm min-h-[36px] px-3.5 text-[12px]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>

              {isOpen && (
                <div className="space-y-3 border-t border-line bg-bg/60 px-4 py-4">
                  {doc.previewSections.map((sec) => (
                    <div key={sec.heading}>
                      <div className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-cobalt">
                        {sec.heading}
                      </div>
                      <p className="mt-0.5 text-[13px] leading-[1.6] text-bodyDark">{sec.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
