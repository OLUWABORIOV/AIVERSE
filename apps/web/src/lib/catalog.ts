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
  image: string;
  duration: string;
  level: string;
  nextLiveDate?: string;
  outcomes: string[];
}

export interface LiveWorkshopItem {
  id: string;
  title: string;
  dateLabel: string;
  duration: string;
  mentor: string;
  role: string;
  track: string;
  seatsLeft: number;
  courseSlug: string;
}

export interface InstructorItem {
  name: string;
  role: string;
  specialty: string;
  city: string;
  coursesCount: number;
  bio: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  track: string;
}

export interface FaqItem {
  question: string;
  answer: string;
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
    summary:
      "Step-by-step videos, PDFs, and locked checkpoints to build and deploy a working AI chatbot.",
    sampleSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    image: "/images/track-ai-systems.jpg",
    duration: "4h 30m",
    level: "Beginner • Guided",
    nextLiveDate: "Sat, 20 Dec • 18:00 WAT",
    outcomes: ["WhatsApp Webhook Bot", "Prompt Guardrails", "SHA-256 Certificate"],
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
    summary:
      "Generate studio-grade AI product videos, hooks, and Reels that convert across African markets.",
    sampleSha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    image: "/images/track-creative-media.jpg",
    duration: "6h 15m",
    level: "Intermediate • Studio",
    nextLiveDate: "Sun, 21 Dec • 17:00 WAT",
    outcomes: ["AI Product Reels", "Hook Scripting", "Campaign Playbook"],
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
    summary:
      "Free starter track with locked chapters, follow-up questions, and an automatic verified certificate.",
    sampleSha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    image: "/images/track-creative-media.jpg",
    duration: "2h 40m",
    level: "Open Starter • Free",
    outcomes: ["Structured Manuscript", "Editorial Cover Art", "Verified Starter Cert"],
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
    summary:
      "Policy memo drafting, data auditing, and safe AI workflows tailored for ministries and agencies.",
    sampleSha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    image: "/images/track-institution.jpg",
    duration: "5h 45m",
    level: "Executive • Policy",
    nextLiveDate: "Tue, 23 Dec • 16:00 WAT",
    outcomes: ["Policy Audit Prompts", "PII Redaction SOP", "Ministry Credential"],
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
    summary:
      "Equip secondary school educators with AI worksheets, quiz generators, and student diagnostics.",
    sampleSha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
    image: "/images/track-institution.jpg",
    duration: "3h 50m",
    level: "Educators • Practical",
    nextLiveDate: "Thu, 25 Dec • 15:00 WAT",
    outcomes: ["WAEC/NECO Prep Kits", "Rubric Automation", "Educator Certificate"],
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
    summary:
      "Guided, parent-safe interactive AI creativity track designed for ages 9 to 15.",
    sampleSha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    image: "/images/track-ai-systems.jpg",
    duration: "3h 10m",
    level: "Ages 9–15 • Guarded",
    nextLiveDate: "Sat, 27 Dec • 11:00 WAT",
    outcomes: ["Illustrated Comic Book", "Safe Prompting", "Young Builder Badge"],
  },
];

export const LIVE_WORKSHOPS: LiveWorkshopItem[] = [
  {
    id: "wk-1",
    title: "Weekend AI Agent Clinic: WhatsApp Automation Live",
    dateLabel: "Sat, Dec 20 • 18:00 WAT",
    duration: "90 mins",
    mentor: "Chidi Nwosu",
    role: "Lead AI Systems Architect",
    track: "Students & Builders",
    seatsLeft: 14,
    courseSlug: "ai-chatbot-101",
  },
  {
    id: "wk-2",
    title: "Commercial AI Video Direction for African Brands",
    dateLabel: "Sun, Dec 21 • 17:00 WAT",
    duration: "75 mins",
    mentor: "Tunde Bello",
    role: "Verified Creator • Lagos",
    track: "Business & Media",
    seatsLeft: 9,
    courseSlug: "ai-video-viral-ig",
  },
  {
    id: "wk-3",
    title: "AI Assessment & Curriculum Lab for School Heads",
    dateLabel: "Thu, Dec 25 • 15:00 WAT",
    duration: "60 mins",
    mentor: "Amaka Okafor",
    role: "EdTech Lead • Abuja",
    track: "Schools",
    seatsLeft: 22,
    courseSlug: "ai-for-schools-teachers",
  },
];

export const INSTRUCTORS: InstructorItem[] = [
  {
    name: "Tunde Bello",
    role: "AI Creative Director",
    specialty: "Generative Video & Commerce",
    city: "Lagos, NG",
    coursesCount: 4,
    bio: "Directs generative product films for fast-growing D2C brands across West Africa.",
  },
  {
    name: "Amaka Okafor",
    role: "Curriculum Strategist",
    specialty: "K-12 AI Pedagogy",
    city: "Abuja, NG",
    coursesCount: 3,
    bio: "Trained 1,400+ secondary teachers on safe AI lesson design and formative grading.",
  },
  {
    name: "Dr. Kwame Mensah",
    role: "Public Sector AI Advisor",
    specialty: "Civic Automation & Audit",
    city: "Accra, GH",
    coursesCount: 2,
    bio: "Advises agencies on document synthesis, policy verification, and zero-PII workflows.",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "You cannot scrub to the end and claim a badge. That single rule made our entire cohort actually build and deploy working bots.",
    author: "Ibrahim Musa",
    role: "Final-Year CS Student, Ahmadu Bello University",
    track: "Students Track",
  },
  {
    quote:
      "Our marketing team cut product Reel turnaround from four days to three hours while keeping authentic Lagos visual storytelling.",
    author: "Zainab Adeyemi",
    role: "Growth Lead, Kora Atelier",
    track: "Business Track",
  },
  {
    quote:
      "Having SHA-256 verification links on every teacher certificate gave our school board immediate confidence in staff upskilling.",
    author: "Grace Wanjiku",
    role: "Academic Director, Rift Valley Academy",
    track: "Schools Track",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does the AIVERSE anti-skip verification actually work?",
    answer:
      "While you watch a lesson, the player streams encrypted HLS segments via a short-lived HMAC lease and posts watch intervals to our FastAPI backend. The server merges overlapping intervals to calculate genuine watch coverage (85%+ required) and pairs it with a mandatory comprehension quiz before unlocking the next lesson or minting a certificate.",
  },
  {
    question: "Can I start learning for free before paying in Naira?",
    answer:
      "Yes. Starter tracks like 'Create, Format & Publish Your First AI Book' are ₦0 and include full anti-skip checkpoints plus a verifiable SHA-256 certificate. Paid tracks range from ₦4,000 to ₦20,000+ via Paystack.",
  },
  {
    question: "Are live workshops mandatory to finish a course?",
    answer:
      "No. Every course works 100% self-paced with locked sequential steps. Creator-led live clinics are optional interactive workshops where you get live feedback on your builds.",
  },
  {
    question: "How do creators earn and get paid on AIVERSE?",
    answer:
      "Verified creators keep 75% net revenue by default (with custom splits configurable by Superadmin). Every sale automatically computes gateway fees, platform commission, and schedules payouts with a 7-day settlement window.",
  },
  {
    question: "How can employers or schools verify a learner's certificate?",
    answer:
      "Every issued credential has a unique SHA-256 hash and public /verify/[hash] URL displaying the learner's name, completed track, issue timestamp, and print-ready official layout.",
  },
];

export function formatNaira(amount: number): string {
  if (amount === 0) return "Free (₦0)";
  return `₦${amount.toLocaleString("en-NG")}`;
}
