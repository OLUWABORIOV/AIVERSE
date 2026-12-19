"use client";

import Link from "next/link";
import { BookOpen, Home, User, Video } from "lucide-react";
import { StudentTab } from "./types";

interface MobileBottomNavProps {
  activeTab: StudentTab;
  hasLiveAlerts?: boolean;
  onSelectTab?: (tab: StudentTab) => void;
  mode?: "dashboard" | "learn";
}

export function MobileBottomNav({
  activeTab,
  hasLiveAlerts = false,
  onSelectTab,
  mode = "dashboard",
}: MobileBottomNavProps) {
  const items: { id: StudentTab; label: string; href: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", href: "/dashboard", icon: Home },
    { id: "courses", label: "Courses", href: "/courses", icon: BookOpen },
    { id: "live", label: "Live", href: "/dashboard?tab=live", icon: Video },
    { id: "profile", label: "Profile", href: "/dashboard?tab=profile", icon: User },
  ];

  return (
    <nav
      aria-label="App bottom navigation"
      className="glass-bottom-nav fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const showDot = item.id === "live" && hasLiveAlerts;

          const inner = (
            <span className="relative flex flex-col items-center justify-center gap-0.5 py-1">
              <span
                className={`relative flex h-8 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-cobalt/12 text-cobalt" : "text-muted"
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 1.9} />
                {showDot && (
                  <span className="absolute right-2.5 top-1 h-2 w-2 rounded-full bg-amberBrand ring-2 ring-white" />
                )}
              </span>
              <span
                className={`text-[11px] leading-none ${
                  active ? "font-bold text-cobalt" : "font-medium text-muted"
                }`}
              >
                {item.label}
              </span>
            </span>
          );

          if (mode === "dashboard" && onSelectTab) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="flex min-h-[52px] items-center justify-center"
              >
                {inner}
              </button>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex min-h-[52px] items-center justify-center"
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
