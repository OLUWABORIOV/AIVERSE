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
  { id: "all", label: "All" },
  { id: "government", label: "Governance" },
  { id: "business", label: "Automation & Data" },
  { id: "student", label: "Builders" },
  { id: "school", label: "Educators" },
  { id: "kid", label: "Youth" },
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
      "Master AI risk tiers, Nigeria NDPA & Kenya DPA alignment, bias auditing, and ready-to-use organizational AI policy templates.",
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
      "Architect dependable WhatsApp customer triage, invoice extraction pipelines, and weekly executive briefs with human-in-the-loop controls.",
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
    lessonsCount: 3,
    hasLiveClass: true,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary:
      "Follow a practical AI4Africa walkthrough to design, connect, and launch a working WhatsApp assistant with safe human hand-offs.",
    sampleSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    image: "/images/track-students-africa.jpg",
    duration: "2h 45m",
    level: "Guided Build · Beginner Friendly",
    nextLiveDate: "Sat, 20 Dec · 18:00 WAT",
    outcomes: ["WhatsApp Assistant", "FAQ Knowledge Flow", "Completion Certificate"],
  },
  {
    slug: "ai-data-analytics-decisions",
    title: "Applied AI for Data Analysis & Executive Reporting",
    vertical: "business",
    priceNgn: 10000,
    lessonsCount: 8,
    hasLiveClass: true,
    creatorName: "Amina Osei (Faculty Lead)",
    isOfficial: false,
    summary:
      "Turn raw spreadsheets, sales logs, and operations feedback into crisp board-ready briefs, KPI summaries, and forecast checks.",
    sampleSha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    image: "/images/track-business-africa.jpg",
    duration: "5h 15m",
    level: "Managers & Analysts",
    nextLiveDate: "Sun, 21 Dec · 17:00 WAT",
    outcomes: ["Executive Briefs", "KPI Audit Workflow", "Verified Certificate"],
  },
  {
    slug: "prompt-engineering-productivity",
    title: "Prompt Engineering & Daily AI Systems for Professionals",
    vertical: "student",
    priceNgn: 0,
    lessonsCount: 6,
    hasLiveClass: false,
    creatorName: "AIVERSE Official",
    isOfficial: true,
    summary:
      "Build repeatable structured prompts for research, technical writing, meeting synthesis, and stakeholder communications with quality checks.",
    sampleSha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
    image: "/images/workshop-studio.jpg",
    duration: "3h 00m",
    level: "Open Foundation · Free",
    outcomes: ["Reusable Prompt Kit", "Verification Habits", "Foundation Certificate"],
  },
  {
    slug: "ai-educators-curriculum",
    title: "AI-Assisted Teaching, Curriculum Design & Assessment",
    vertical: "school",
    priceNgn: 6000,
    lessonsCount: 8,
    hasLiveClass: true,
    creatorName: "Dr. Amaka Okafor (Education Lead)",
    isOfficial: false,
    summary:
      "Design structured lesson modules, rubric-aligned assessments, and differentiated study guides while upholding academic integrity.",
    sampleSha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
    image: "/images/track-schools-africa.jpg",
    duration: "4h 00m",
    level: "Educators & Institutions",
    nextLiveDate: "Thu, 25 Dec · 15:00 WAT",
    outcomes: ["Modular Syllabi", "Grading Rubrics", "Educator Certificate"],
  },
  {
    slug: "ai-foundations-young-builders",
    title: "AI Literacy & Creative Problem-Solving for Young Builders",
    vertical: "kid",
    priceNgn: 5000,
    lessonsCount: 6,
    hasLiveClass: true,
    creatorName: "AIVERSE Youth Academy",
    isOfficial: true,
    summary:
      "A safe, project-driven introduction to how AI works, digital safety, critical thinking, and guided mini-projects for ages 10 to 16.",
    sampleSha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
    image: "/images/track-kids-africa.jpg",
    duration: "3h 10m",
    level: "Ages 10–16 · Guided",
    nextLiveDate: "Sat, 27 Dec · 11:00 WAT",
    outcomes: ["Digital Safety", "Mini Research Project", "Youth Builder Badge"],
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
    role: "AI Policy & Risk Lead · Accra",
    track: "Governance",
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
    track: "Automation & Data",
    seatsLeft: 12,
    courseSlug: "ai-sme-workflow-automation",
    meetingUrl: "https://meet.jit.si/aiverse-sme-automation-lab",
  },
  {
    id: "wk-edu",
    title: "Curriculum Clinic: AI-Ready Teaching & Rubric Design",
    dateLabel: "Upcoming · Educator Clinic",
    startsAtIso: IN_72_HOURS,
    duration: "60 mins",
    mentor: "Dr. Amaka Okafor",
    role: "Education Lead · Abuja",
    track: "Educators",
    seatsLeft: 22,
    courseSlug: "ai-educators-curriculum",
    meetingUrl: "https://meet.jit.si/aiverse-schools-clinic",
  },
];

export const INSTRUCTORS: InstructorItem[] = [
  {
    name: "Amina Osei",
    role: "Applied Analytics Lead",
    specialty: "Executive Reporting & Decision Intelligence",
    city: "Accra, GH",
    coursesCount: 3,
    bio: "Advises operations and finance teams across West Africa on turning raw spreadsheets into clear weekly decisions.",
  },
  {
    name: "Dr. Amaka Okafor",
    role: "Education & Curriculum Lead",
    specialty: "AI-Assisted Pedagogy & Assessment",
    city: "Abuja, NG",
    coursesCount: 4,
    bio: "Trained over 1,400 lecturers and secondary educators on structured lesson design and responsible classroom AI use.",
  },
  {
    name: "Dr. Kwame Mensah",
    role: "Workplace AI Advisor",
    specialty: "AI Governance & Compliance",
    city: "Kigali, RW",
    coursesCount: 2,
    bio: "Guides ministries, banks, and growing enterprises on AI policy drafting, bias auditing, and regulatory readiness.",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "Having prerecorded walkthroughs paired with practical checklists kept our entire product team aligned from lesson one through deployment.",
    author: "David K. Mensah",
    role: "Product Operations Lead, Accra",
    track: "Automation & Data",
  },
  {
    quote:
      "The policy templates saved our compliance team three weeks. We adapted the Acceptable Use Policy for our Lagos office the very same week.",
    author: "Zainab Adeyemi",
    role: "Risk & Compliance Manager, Lagos",
    track: "Governance",
  },
  {
    quote:
      "Our faculty finished with practical grading rubrics and lesson frameworks they put into use in class the following Monday.",
    author: "Grace Wanjiku",
    role: "Academic Director, Nairobi",
    track: "Educators",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Phone or laptop?",
    answer:
      "Both work cleanly. You can watch every prerecorded lesson, download study guides, answer check-in questions, and join live clinics from a smartphone or laptop.",
  },
  {
    question: "Can I start for free?",
    answer:
      "Yes. Practice tracks including AI Governance, SME Workflow Automation, and Prompt Engineering Foundations cost ₦0 and include downloadable playbooks.",
  },
  {
    question: "How do the guided lessons work?",
    answer:
      "Each lesson opens in sequence with concise video instruction, a hands-on exercise, and a short check-in question to confirm real understanding.",
  },
  {
    question: "Are live online clinics required?",
    answer:
      "No. Every course works 100% at your own pace. Live clinics are optional interactive sessions with ahead-of-class alerts so you never miss a Q&A.",
  },
  {
    question: "How do instructors earn on AIVERSE?",
    answer:
      "Approved instructors keep 75% of every course sale in Naira, with transparent earnings tracking and scheduled payouts directly to Nigerian bank accounts.",
  },
  {
    question: "How do employers or schools verify a certificate?",
    answer:
      "Every certificate includes a unique verification link and Certificate ID so anyone can instantly confirm your name, completed course, and issue date.",
  },
];

export function formatNaira(amount: number): string {
  if (amount === 0) return "Free (₦0)";
  return `₦${amount.toLocaleString("en-NG")}`;
}
