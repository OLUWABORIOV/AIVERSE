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
  startsAtIso: string;
  duration: string;
  mentor: string;
  role: string;
  track: string;
  seatsLeft: number;
  courseSlug: string;
  meetingUrl?: string;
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
  { id: "government", label: "AI Governance" },
  { id: "business", label: "Businesses" },
  { id: "student", label: "Students" },
  { id: "school", label: "Schools" },
  { id: "kid", label: "Kids AI Lab" },
];

export const SAMPLE_COURSES: CourseItem[] = [
  {
    slug: "ai-governance-africa",
    title: "AI Governance & Responsible AI Compliance for Africa",
    vertical: "government",
    priceNgn: 0,
    lessonsCount: 4,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary:
      "Breakdown of AI risk tiers, Nigeria NDPA & Kenya DPA readiness, bias auditing, YouTube prerecorded lessons, and 3 downloadable policy templates.",
    sampleSha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    image: "/images/course-ai-governance-3d.png",
    duration: "4h 15m",
    level: "Free Practice Course · Docs + Live",
    nextLiveDate: "Starts Soon · Live Clinic",
    outcomes: ["3 Policy Templates", "Bias Audit Lab", "Verified Certificate"],
  },
  {
    slug: "ai-sme-workflow-automation",
    title: "AI Workflow Automation for African FinTech & SMEs",
    vertical: "business",
    priceNgn: 0,
    lessonsCount: 3,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary:
      "Build safe WhatsApp customer triage, invoice extraction pipelines, and weekly executive briefs with YouTube lessons and a downloadable SME playbook.",
    sampleSha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    image: "/images/course-ai-automation-3d.png",
    duration: "3h 30m",
    level: "Free Practice Course · Playbook + Live",
    nextLiveDate: "Tomorrow · Hands-On Lab",
    outcomes: ["WhatsApp Triage", "Invoice Pipeline", "Verified Certificate"],
  },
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
      "Step-by-step videos, workbooks, and short check-in questions to help you build and launch a working WhatsApp assistant.",
    sampleSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    image: "/images/track-students-africa.jpg",
    duration: "4h 30m",
    level: "Beginner · Step by Step",
    nextLiveDate: "Sat, 20 Dec · 18:00 WAT",
    outcomes: ["WhatsApp Assistant", "Clear Prompt Habits", "Completion Certificate"],
  },
  {
    slug: "ai-video-viral-ig",
    title: "AI Video Creation & Instagram Product Content",
    vertical: "business",
    priceNgn: 10000,
    lessonsCount: 16,
    hasLiveClass: true,
    creatorName: "Tunde Bello (Verified Teacher)",
    isOfficial: false,
    summary:
      "Create clear product videos, hooks, and Instagram Reels that connect with customers across African markets.",
    sampleSha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    image: "/images/track-business-africa.jpg",
    duration: "6h 15m",
    level: "Business & Creators",
    nextLiveDate: "Sun, 21 Dec · 17:00 WAT",
    outcomes: ["Product Reels", "Story Scripts", "Customer Campaign Plan"],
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
      "Free starter course with guided chapters, simple review questions, and an official completion certificate.",
    sampleSha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    image: "/images/track-students-africa.jpg",
    duration: "2h 40m",
    level: "Open Starter · Free",
    outcomes: ["Complete Book Draft", "Clean Book Cover", "Starter Certificate"],
  },
  {
    slug: "ai-for-schools-teachers",
    title: "AI Lesson Planning & Smart Grading for Schools",
    vertical: "school",
    priceNgn: 4000,
    lessonsCount: 10,
    hasLiveClass: true,
    creatorName: "Amaka Okafor (Verified Teacher)",
    isOfficial: false,
    summary:
      "Save hours each week with AI lesson plans, practice worksheets, quiz helpers, and student feedback.",
    sampleSha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
    image: "/images/track-schools-africa.jpg",
    duration: "3h 50m",
    level: "Teachers & Schools",
    nextLiveDate: "Thu, 25 Dec · 15:00 WAT",
    outcomes: ["Weekly Lesson Kits", "Quiz Templates", "Educator Certificate"],
  },
  {
    slug: "kids-ai-story-builder",
    title: "Kids AI Lab: Build Stories, Comics & Mini-Games",
    vertical: "kid",
    priceNgn: 5000,
    lessonsCount: 9,
    hasLiveClass: true,
    creatorName: "AIVERSE Kids Studio",
    isOfficial: true,
    summary:
      "Safe, guided creative AI lessons designed for young learners ages 9 to 15 with parent-friendly checkpoints.",
    sampleSha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    image: "/images/track-kids-africa.jpg",
    duration: "3h 10m",
    level: "Ages 9–15 · Guided",
    nextLiveDate: "Sat, 27 Dec · 11:00 WAT",
    outcomes: ["Illustrated Comic", "Safe AI Habits", "Young Creator Badge"],
  },
];

const IN_2_HOURS = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
const IN_26_HOURS = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();
const IN_72_HOURS = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

export const LIVE_WORKSHOPS: LiveWorkshopItem[] = [
  {
    id: "wk-gov",
    title: "Live Clinic: Drafting Your Organization's AI Policy",
    dateLabel: "Today · Live Governance Clinic",
    startsAtIso: IN_2_HOURS,
    duration: "75 mins",
    mentor: "Dr. Kwame Mensah",
    role: "AI Governance Lead · Accra",
    track: "AI Governance",
    seatsLeft: 16,
    courseSlug: "ai-governance-africa",
    meetingUrl: "https://meet.jit.si/aiverse-ai-governance-clinic",
  },
  {
    id: "wk-auto",
    title: "Live Lab: Automating WhatsApp Triage & Weekly Reports",
    dateLabel: "Tomorrow · Hands-On Clinic",
    startsAtIso: IN_26_HOURS,
    duration: "60 mins",
    mentor: "Chidi Nwosu",
    role: "Automation Architect · Lagos",
    track: "Businesses",
    seatsLeft: 12,
    courseSlug: "ai-sme-workflow-automation",
    meetingUrl: "https://meet.jit.si/aiverse-sme-automation-lab",
  },
  {
    id: "wk-3",
    title: "Smart Lesson Planning & Exam Prep for School Teachers",
    dateLabel: "Upcoming · Educator Clinic",
    startsAtIso: IN_72_HOURS,
    duration: "60 mins",
    mentor: "Amaka Okafor",
    role: "Education Lead · Abuja",
    track: "Schools",
    seatsLeft: 22,
    courseSlug: "ai-for-schools-teachers",
    meetingUrl: "https://meet.jit.si/aiverse-schools-clinic",
  },
];

export const INSTRUCTORS: InstructorItem[] = [
  {
    name: "Tunde Bello",
    role: "Video & Brand Creator",
    specialty: "AI Product Video & Reels",
    city: "Lagos, NG",
    coursesCount: 4,
    bio: "Helps small businesses turn simple phone photos into clean, high-converting product videos.",
  },
  {
    name: "Amaka Okafor",
    role: "School Curriculum Coach",
    specialty: "Classroom AI Tools",
    city: "Abuja, NG",
    coursesCount: 3,
    bio: "Trained over 1,400 secondary teachers across Nigeria on practical lesson planning and grading.",
  },
  {
    name: "Dr. Kwame Mensah",
    role: "Workplace AI Advisor",
    specialty: "AI Governance & Compliance",
    city: "Accra, GH",
    coursesCount: 2,
    bio: "Guides ministries, banks, and teams on clear AI policy drafting, bias auditing, and responsible use.",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "You actually have to watch each lesson and answer the check-in question before moving on. That kept our whole study group focused until we launched real projects.",
    author: "Ibrahim Musa",
    role: "University Student, Zaria",
    track: "Students",
  },
  {
    quote:
      "The AI Governance templates saved our compliance team three weeks. We adapted the Acceptable Use Policy for our Lagos office the very same week.",
    author: "Zainab Adeyemi",
    role: "Operations & Risk Lead, Lagos",
    track: "AI Governance",
  },
  {
    quote:
      "Every teacher on our staff finished with practical worksheets they used in class the very next Monday.",
    author: "Grace Wanjiku",
    role: "School Principal, Nakuru",
    track: "Schools",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Phone or laptop?",
    answer:
      "Both work cleanly. You can watch every prerecorded YouTube lesson, download policy guides, answer check-in questions, and join live online classes from a smartphone or laptop.",
  },
  {
    question: "Can I start for free?",
    answer:
      "Yes. Practice courses like 'AI Governance & Responsible AI Compliance for Africa' and 'AI Workflow Automation for African FinTech & SMEs' cost ₦0 and include downloadable playbooks and live clinics.",
  },
  {
    question: "How do the locked lessons work?",
    answer:
      "Each lesson opens in order. Once you watch at least 85% of the lesson and answer the short check-in question, the next lesson unlocks automatically.",
  },
  {
    question: "Are live online classes required?",
    answer:
      "No. Every course works 100% at your own pace with prerecorded video classes. Live classes are optional sessions with ahead-of-class alerts so you never miss a clinic.",
  },
  {
    question: "How do teachers earn on AIVERSE?",
    answer:
      "Approved creators keep 75% of every course sale in Naira, with transparent earnings tracking and scheduled payouts.",
  },
  {
    question: "How do employers or schools verify a certificate?",
    answer:
      "Every certificate comes with its own unique verification link and Certificate ID that anyone can open to confirm your name, course, and date completed.",
  },
];

export function formatNaira(amount: number): string {
  if (amount === 0) return "Free (₦0)";
  return `₦${amount.toLocaleString("en-NG")}`;
}
