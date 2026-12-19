"use client";

import Link from "next/link";

function renderFormattedLine(line: string, lineKey: string, onNavigate?: () => void) {
  // Safely tokenize markdown links [label](url) and **bold** spans (no raw HTML injection)
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
  const parts = line.split(tokenRegex);

  return (
    <span key={lineKey}>
      {parts.map((part, idx) => {
        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, label, href] = linkMatch;
          const isInternal = href.startsWith("/");
          const isDoc = href.startsWith("/docs/");
          if (isDoc) {
            return (
              <a
                key={`${lineKey}-${idx}`}
                href={href}
                download
                className="font-bold text-cobalt underline decoration-cyanBrand underline-offset-2 hover:opacity-80"
              >
                {label}
              </a>
            );
          }
          if (isInternal) {
            return (
              <Link
                key={`${lineKey}-${idx}`}
                href={href}
                onClick={onNavigate}
                className="font-bold text-cobalt underline decoration-cyanBrand underline-offset-2 hover:opacity-80"
              >
                {label}
              </Link>
            );
          }
          return (
            <a
              key={`${lineKey}-${idx}`}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-cobalt underline decoration-cyanBrand underline-offset-2 hover:opacity-80"
            >
              {label}
            </a>
          );
        }

        const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return (
            <strong key={`${lineKey}-${idx}`} className="font-extrabold">
              {boldMatch[1]}
            </strong>
          );
        }

        return <span key={`${lineKey}-${idx}`}>{part}</span>;
      })}
    </span>
  );
}

interface ChatMessageViewProps {
  content: string;
  size?: "compact" | "full";
  onNavigate?: () => void;
}

export function ChatMessageView({
  content,
  size = "compact",
  onNavigate,
}: ChatMessageViewProps) {
  const lines = content.split("\n");
  const textClass =
    size === "full"
      ? "space-y-2.5 text-[15px] leading-[1.7]"
      : "space-y-1.5 text-[13.5px] leading-[1.6]";

  return (
    <div className={textClass}>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={`gap-${i}`} className={size === "full" ? "h-1.5" : "h-1"} />;
        if (trimmed.startsWith("- ")) {
          return (
            <div key={`li-${i}`} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amberBrand" />
              <span>{renderFormattedLine(trimmed.slice(2), `li-${i}`, onNavigate)}</span>
            </div>
          );
        }
        return <p key={`p-${i}`}>{renderFormattedLine(trimmed, `p-${i}`, onNavigate)}</p>;
      })}
    </div>
  );
}
