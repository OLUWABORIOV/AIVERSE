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
    slug: "ai-public-sector-ops",
    title: "Practical AI Productivity for Government & Teams",
    vertical: "government",
    priceNgn: 20000,
    lessonsCount: 14,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary:
      "Draft policy memos faster, review reports accurately, and keep sensitive citizen information safe.",
    sampleSha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    image: "/images/workshop-africa-class.jpg",
    duration: "5h 45m",
    level: "Teams & Public Service",
    nextLiveDate: "Tue, 23 Dec · 16:00 WAT",
    outcomes: ["Report Drafting", "Safe Data Habits", "Official Certificate"],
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

export const LIVE_WORKSHOPS: LiveWorkshopItem[] = [
  {
    id: "wk-1",
    title: "Weekend AI Clinic: Build a WhatsApp Business Helper",
    dateLabel: "Sat, 20 Dec · 18:00 WAT",
    duration: "90 mins",
    mentor: "Chidi Nwosu",
    role: "Lead Instructor",
    track: "Students",
    seatsLeft: 14,
    courseSlug: "ai-chatbot-101",
  },
  {
    id: "wk-2",
    title: "Making Realistic AI Product Videos for Nigerian Brands",
    dateLabel: "Sun, 21 Dec · 17:00 WAT",
    duration: "75 mins",
    mentor: "Tunde Bello",
    role: "Verified Teacher · Lagos",
    track: "Businesses",
    seatsLeft: 9,
    courseSlug: "ai-video-viral-ig",
  },
  {
    id: "wk-3",
    title: "Smart Lesson Planning & Exam Prep for School Teachers",
    dateLabel: "Thu, 25 Dec · 15:00 WAT",
    duration: "60 mins",
    mentor: "Amaka Okafor",
    role: "Education Lead · Abuja",
    track: "Schools",
    seatsLeft: 22,
    courseSlug: "ai-for-schools-teachers",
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
    specialty: "Office & Team Productivity",
    city: "Accra, GH",
    coursesCount: 2,
    bio: "Guides offices and agencies on clear report writing, summaries, and responsible AI use.",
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
      "Our small shop went from spending four days editing one product video to creating crisp Reels in an afternoon.",
    author: "Zainab Adeyemi",
    role: "Online Store Owner, Lagos",
    track: "Businesses",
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
      "Both work cleanly. You can watch every guided video lesson, complete check-in questions, and join live online classes from a smartphone or laptop.",
  },
  {
    question: "Can I start for free?",
    answer:
      "Yes. Starter courses like 'Create, Format & Publish Your First AI Book' cost ₦0 and include full step-by-step lessons and a completion certificate.",
  },
  {
    question: "How do the locked lessons work?",
    answer:
      "Each lesson opens in order. Once you watch at least 85% of the lesson and answer the short check-in question, the next lesson unlocks automatically.",
  },
  {
    question: "Are live online classes required?",
    answer:
      "No. Every course works 100% at your own pace. Live classes are optional group sessions where you can ask questions and get feedback from your teacher.",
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
