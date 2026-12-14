export type VerticalId = "all" | "student" | "business" | "government" | "school" | "kid";

export interface CourseItem {
  slug: string;
  title: string;
  vertical: Exclude<VerticalId, "all">;
  priceNgn: number;
  lessonsCount: number;
  hasLiveClass: boolean;
  creatorName: string;
  isOfficial: boolean;
  summary: string;
  sampleSha256: string;
}

export const VERTICALS: { id: VerticalId; label: string }[] = [
  { id: "all", label: "All Tracks" },
  { id: "student", label: "Students" },
  { id: "business", label: "Businesses" },
  { id: "government", label: "Government" },
  { id: "school", label: "Schools" },
  { id: "kid", label: "Kids AI Lab" },
];

export const SAMPLE_COURSES: CourseItem[] = [
  {
    slug: "ai-chatbot-101",
    title: "Build Your First AI Chatbot (Zero to WhatsApp)",
    vertical: "student",
    priceNgn: 5000,
    lessonsCount: 12,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary: "Step-by-step videos, PDFs, and locked checkpoints to build and deploy a working AI chatbot.",
    sampleSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  },
  {
    slug: "ai-video-viral-ig",
    title: "AI Video Generation & Viral Instagram Content",
    vertical: "business",
    priceNgn: 10000,
    lessonsCount: 16,
    hasLiveClass: true,
    creatorName: "Tunde Bello (Verified Creator)",
    isOfficial: false,
    summary: "Generate studio-grade AI product videos, hooks, and Reels that convert across African markets.",
    sampleSha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  },
  {
    slug: "ai-book-creation",
    title: "Create, Format & Publish Your First AI Book",
    vertical: "student",
    priceNgn: 0,
    lessonsCount: 8,
    hasLiveClass: false,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary: "Free starter track with locked chapters, follow-up questions, and an automatic verified certificate.",
    sampleSha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
  },
  {
    slug: "ai-public-sector-ops",
    title: "Applied AI Productivity for Government & Civil Service",
    vertical: "government",
    priceNgn: 20000,
    lessonsCount: 14,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary: "Policy memo drafting, data auditing, and safe AI workflows tailored for ministries and agencies.",
    sampleSha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
  },
  {
    slug: "ai-for-schools-teachers",
    title: "AI Lesson Planning & Smart Grading for Schools",
    vertical: "school",
    priceNgn: 4000,
    lessonsCount: 10,
    hasLiveClass: true,
    creatorName: "Amaka Okafor (Verified Creator)",
    isOfficial: false,
    summary: "Equip secondary school educators with AI worksheets, quiz generators, and student diagnostics.",
    sampleSha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
  },
  {
    slug: "kids-ai-story-builder",
    title: "Kids AI Lab: Build Stories, Comics & Safe Mini-Games",
    vertical: "kid",
    priceNgn: 5000,
    lessonsCount: 9,
    hasLiveClass: true,
    creatorName: "AIVERSE Kids Studio",
    isOfficial: true,
    summary: "Guided, parent-safe interactive AI creativity track designed for ages 9 to 15.",
    sampleSha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
  },
];

export function formatNaira(amount: number): string {
  if (amount === 0) return "Free (₦0)";
  return `₦${amount.toLocaleString("en-NG")}`;
}
