export type RoleMode = "superadmin" | "creator_admin" | "learner";
export type AdminSection = "overview" | "approvals" | "courses" | "users" | "finance";
export type StudentTab = "home" | "courses" | "live" | "profile";

export interface AdminOverview {
  metrics: {
    total_users: number;
    learners: number;
    creators: number;
    superadmins: number;
    total_courses: number;
    published_courses: number;
    pending_applications: number;
    scheduled_live_classes: number;
    gmv_kobo: number;
    platform_commission_kobo: number;
    creator_net_kobo: number;
    default_commission_pct: number;
  };
  profiles: {
    id: string;
    full_name: string;
    email: string;
    role: string;
    vertical: string;
    created_at: string;
  }[];
  courses: {
    id: string;
    title: string;
    slug: string;
    vertical: string;
    price_kobo: number;
    status: string;
    is_official: boolean;
  }[];
  applications: {
    id: string;
    sample_topic: string;
    portfolio_url: string;
    bio: string;
    status: string;
    bank_name: string | null;
    account_number: string | null;
    platform_commission_pct: number;
    profiles?: { full_name: string; email: string; role: string } | null;
  }[];
  ledger: {
    id: string;
    gross_kobo: number;
    gateway_fee_kobo: number;
    platform_commission_pct: number;
    platform_fee_kobo: number;
    creator_net_kobo: number;
    eligible_at: string;
    paid_at: string | null;
    created_at: string;
  }[];
  live_classes: {
    id: string;
    title: string;
    starts_at: string;
    duration_min: number;
    meeting_url: string;
  }[];
}

export function naira(kobo: number): string {
  if (kobo === 0) return "Free (₦0)";
  return `₦${Math.round(kobo / 100).toLocaleString("en-NG")}`;
}

export function roleLabel(role: string): string {
  if (role === "superadmin") return "Platform Admin";
  if (role === "creator_admin") return "Verified Teacher";
  return "Student";
}

export function timeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function initialsFor(name: string, email: string | null): string {
  const source = (name || email || "A").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
