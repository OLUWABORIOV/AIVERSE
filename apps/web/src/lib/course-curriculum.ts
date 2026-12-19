export interface LessonModule {
  order: number;
  title: string;
  moduleLabel: string;
  durationLabel: string;
  youtubeId: string;
  youtubeTitle: string;
  summary: string;
  practiceTask: string;
  isPrerecorded: boolean;
  docId?: string;
}

export interface StudyDocument {
  id: string;
  title: string;
  subtitle: string;
  downloadUrl: string;
  fileName: string;
  previewSections: { heading: string; body: string }[];
}

export interface CourseQuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string; isCorrect: boolean }[];
}

export interface LiveSessionInfo {
  title: string;
  dateLabel: string;
  duration: string;
  host: string;
  meetingUrl: string;
  startsAtIso: string;
}

export interface CourseCurriculum {
  slug: string;
  lessons: LessonModule[];
  documents: StudyDocument[];
  quiz: CourseQuizQuestion;
  liveSession: LiveSessionInfo;
}

const GOVERNANCE_DOCS: StudyDocument[] = [
  {
    id: "gov-framework",
    title: "AI Governance Framework for African Organizations",
    subtitle: "AU Strategy · Nigeria NDPA 2023 · 4-Tier Risk Classification",
    downloadUrl: "/docs/ai-governance-framework-africa.md",
    fileName: "ai-governance-framework-africa.md",
    previewSections: [
      {
        heading: "Regional Regulatory Alignment",
        body: "Maps Nigeria NDPA 2023, Kenya DPA 2019, South Africa POPIA, and the AU Continental AI Strategy against ISO/IEC 42001 & NIST AI RMF controls.",
      },
      {
        heading: "Four-Tier Risk Classification",
        body: "Tier 1 (Minimal) internal drafts, Tier 2 (Limited) disclosed chatbots, Tier 3 (High) credit/HR/grading requiring DPIAs & human review, Tier 4 (Prohibited).",
      },
      {
        heading: "Core Governance Roles",
        body: "Defines responsibilities for the Executive Sponsor, Data Protection Officer (DPO), Model Owner, and Human Reviewer with a 30-day quick-start checklist.",
      },
    ],
  },
  {
    id: "bias-checklist",
    title: "AI Bias, Privacy & Fairness Audit Checklist",
    subtitle: "Dataset Check · Hallucination Stress Test · Human Oversight",
    downloadUrl: "/docs/ai-bias-audit-checklist.md",
    fileName: "ai-bias-audit-checklist.md",
    previewSections: [
      {
        heading: "Dataset & Context Readiness",
        body: "Verify African names/accents representation, strip sensitive PII (NIN/BVN/medical IDs), document lawful basis, and enforce data retention limits.",
      },
      {
        heading: "Fairness & Accuracy Testing",
        body: "Compare subgroup error rates, run 20 adversarial hallucination prompts, check grounding citations, and verify plain cultural clarity.",
      },
      {
        heading: "Sign-Off Record",
        body: "Ready-to-print approval table for Product Owner, DPO, and Technical Lead before launch.",
      },
    ],
  },
  {
    id: "policy-template",
    title: "Enterprise AI Acceptable Use Policy (Template)",
    subtitle: "Editable Policy · Approved Inputs · Incident Escalation SLA",
    downloadUrl: "/docs/enterprise-ai-acceptable-use-policy.md",
    fileName: "enterprise-ai-acceptable-use-policy.md",
    previewSections: [
      {
        heading: "Approved vs. Restricted Inputs",
        body: "Clear green/red lists separating safe public drafts from prohibited citizen/customer PII, unreleased financials, and API secrets.",
      },
      {
        heading: "Incident Escalation Matrix",
        body: "Low (same day), Medium (within 4 hours), High/Critical data leak (under 1 hour to DPO, CISO, and Executive Sponsor).",
      },
      {
        heading: "Vendor Onboarding Terms",
        body: "Confirms zero training on your customer data, TLS 1.2+ / AES-256 encryption, and clear data deletion rights.",
      },
    ],
  },
];

const AUTOMATION_DOCS: StudyDocument[] = [
  {
    id: "sme-playbook",
    title: "AI Workflow Automation Playbook for African SMEs",
    subtitle: "WhatsApp Triage · Invoice Extraction · Weekly Exec Briefs",
    downloadUrl: "/docs/ai-workflow-sme-playbook.md",
    fileName: "ai-workflow-sme-playbook.md",
    previewSections: [
      {
        heading: "ICE Workflow Prioritization",
        body: "Score repetitive weekly processes on Impact, Clarity, and Ease so you launch high-ROI automations first.",
      },
      {
        heading: "Safe WhatsApp Customer Triage",
        body: "Classify Pricing, Order Status, Technical, and Refund tickets—always routing disputes & reversals to a human agent.",
      },
      {
        heading: "Invoice Extraction & Validation Gate",
        body: "Extract NGN/KES/GHS totals into staging sheets and flag mismatches or high-value invoices for manual review.",
      },
    ],
  },
  GOVERNANCE_DOCS[2],
];

const DEFAULT_HOURS_AHEAD_2 = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
const DEFAULT_HOURS_AHEAD_26 = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();

export const COURSE_CURRICULA: Record<string, CourseCurriculum> = {
  "ai-governance-africa": {
    slug: "ai-governance-africa",
    lessons: [
      {
        order: 1,
        moduleLabel: "Module 01",
        title: "What Is AI Governance & Why It Matters",
        durationLabel: "12 mins",
        youtubeId: "F07Q8vQ9G4o",
        youtubeTitle: "The Importance of AI Governance (IBM Technology)",
        summary:
          "Understand the four pillars of AI governance—accountability, transparency, safety, and fairness—and map how African organizations apply them under NDPA, DPA, and POPIA.",
        practiceTask:
          "List three AI tools currently used in your workplace or school and assign each one to Risk Tier 1–4 using the AI Governance Framework guide.",
        isPrerecorded: true,
        docId: "gov-framework",
      },
      {
        order: 2,
        moduleLabel: "Module 02",
        title: "AI Ethics, Dataset Bias & Fairness Audits",
        durationLabel: "11 mins",
        youtubeId: "A-5L5xW3sMA",
        youtubeTitle: "What is AI Ethics? (IBM Technology)",
        summary:
          "See how skewed datasets create hidden failures in credit scoring, hiring, and education, and run a structured fairness audit before deployment.",
        practiceTask:
          "Download the Bias Audit Checklist and score one sample customer-facing chatbot or automated workflow.",
        isPrerecorded: true,
        docId: "bias-checklist",
      },
      {
        order: 3,
        moduleLabel: "Module 03",
        title: "Implementing Guardrails & Acceptable Use Policy",
        durationLabel: "13 mins",
        youtubeId: "68t9Kk9-1Q0",
        youtubeTitle: "How to Implement AI Ethics (IBM Technology)",
        summary:
          "Turn principles into day-to-day operational rules: PII redaction, human-in-the-loop sign-off, vendor review checklists, and rapid incident escalation.",
        practiceTask:
          "Customize Section 2 and Section 4 of the Enterprise AI Acceptable Use Policy template for your team or ministry.",
        isPrerecorded: true,
        docId: "policy-template",
      },
      {
        order: 4,
        moduleLabel: "Module 04",
        title: "Responsible AI Leadership & Compliance Readiness",
        durationLabel: "11 mins",
        youtubeId: "B97G11h5j6I",
        youtubeTitle: "Responsible AI: Governance, Ethics & Best Practices (IBM Technology)",
        summary:
          "Prepare executive briefings, quarterly risk reviews, and measurable governance KPIs so leadership backs safe AI innovation.",
        practiceTask:
          "Complete the 30-Day Quick-Start Checklist inside the Framework document and claim your verified completion certificate.",
        isPrerecorded: true,
        docId: "gov-framework",
      },
    ],
    documents: GOVERNANCE_DOCS,
    quiz: {
      id: "gov-q1",
      prompt:
        "Before deploying an AI credit-scoring or hiring tool under African data protection standards (e.g., NDPA / DPA), what should your team do first?",
      options: [
        {
          id: "correct",
          label: "Classify its risk tier, run a bias & privacy audit, and require human review on adverse decisions",
          isCorrect: true,
        },
        {
          id: "wrong-1",
          label: "Feed unredacted customer IDs directly into any free public chatbot to test faster",
          isCorrect: false,
        },
        {
          id: "wrong-2",
          label: "Disable AI disclosures so applicants cannot tell automation was used",
          isCorrect: false,
        },
      ],
    },
    liveSession: {
      title: "Live Clinic: Drafting Your Organization's AI Policy",
      dateLabel: "Upcoming · Live Q&A & Policy Review",
      duration: "75 mins",
      host: "Dr. Kwame Mensah",
      meetingUrl: "https://meet.jit.si/aiverse-ai-governance-clinic",
      startsAtIso: DEFAULT_HOURS_AHEAD_2,
    },
  },
  "ai-sme-workflow-automation": {
    slug: "ai-sme-workflow-automation",
    lessons: [
      {
        order: 1,
        moduleLabel: "Module 01",
        title: "Foundations of AI Agents & Workflow Automation",
        durationLabel: "10 mins",
        youtubeId: "-Mip_TAht3M",
        youtubeTitle: "AI Agents & Generative AI Workflows (IBM Technology)",
        summary:
          "Break down repetitive customer support, invoice tracking, and reporting tasks to pick high-impact workflows suited for African SMEs.",
        practiceTask:
          "Score 3 weekly tasks using the ICE framework inside the SME Automation Playbook.",
        isPrerecorded: true,
        docId: "sme-playbook",
      },
      {
        order: 2,
        moduleLabel: "Module 02",
        title: "Governance Guardrails for Live Automations",
        durationLabel: "12 mins",
        youtubeId: "F07Q8vQ9G4o",
        youtubeTitle: "The Importance of AI Governance (IBM Technology)",
        summary:
          "Add human escalation rules, spending caps, and safe fallback messages before connecting AI bots to WhatsApp or accounting folders.",
        practiceTask:
          "Define the exact escalation trigger for refund requests and high-value invoice checks.",
        isPrerecorded: true,
        docId: "sme-playbook",
      },
      {
        order: 3,
        moduleLabel: "Module 03",
        title: "Measuring ROI & Responsible Team Adoption",
        durationLabel: "11 mins",
        youtubeId: "B97G11h5j6I",
        youtubeTitle: "Responsible AI & Best Practices (IBM Technology)",
        summary:
          "Track first-response speed, hours saved, and error rates over 30 days while keeping your team compliant with your Acceptable Use Policy.",
        practiceTask:
          "Adopt the Monday Executive Brief template and review weekly automation wins with your team.",
        isPrerecorded: true,
        docId: "policy-template",
      },
    ],
    documents: AUTOMATION_DOCS,
    quiz: {
      id: "auto-q1",
      prompt:
        "When automating WhatsApp customer support for an African SME, which rule keeps the workflow safe and trustworthy?",
      options: [
        {
          id: "correct",
          label: "Let AI handle routine FAQs from an approved sheet and immediately escalate payment disputes or refunds to a human agent",
          isCorrect: true,
        },
        {
          id: "wrong-1",
          label: "Allow the bot to issue unlimited automatic bank refunds with zero approval",
          isCorrect: false,
        },
        {
          id: "wrong-2",
          label: "Store customer OTPs and card numbers inside prompt chat logs",
          isCorrect: false,
        },
      ],
    },
    liveSession: {
      title: "Live Lab: Automating WhatsApp Triage & Weekly Reports",
      dateLabel: "Upcoming · Hands-On Build Session",
      duration: "60 mins",
      host: "Chidi Nwosu",
      meetingUrl: "https://meet.jit.si/aiverse-sme-automation-lab",
      startsAtIso: DEFAULT_HOURS_AHEAD_26,
    },
  },
};

export function getCurriculumForCourse(slug: string, fallbackTitle: string): CourseCurriculum {
  if (COURSE_CURRICULA[slug]) return COURSE_CURRICULA[slug];

  return {
    slug,
    lessons: [
      {
        order: 1,
        moduleLabel: "Module 01",
        title: `Core Foundations: ${fallbackTitle}`,
        durationLabel: "10 mins",
        youtubeId: "F07Q8vQ9G4o",
        youtubeTitle: "Practical AI Foundations & Governance",
        summary:
          "Walk through the key concepts, safe prompting habits, and real African examples for this track.",
        practiceTask:
          "Watch the prerecorded lesson, download the quick-start policy sheet, and complete the check-in quiz.",
        isPrerecorded: true,
        docId: "gov-framework",
      },
      {
        order: 2,
        moduleLabel: "Module 02",
        title: "Hands-On Practice & Responsible Checks",
        durationLabel: "11 mins",
        youtubeId: "B97G11h5j6I",
        youtubeTitle: "Responsible AI Best Practices",
        summary:
          "Put your learning into action with structured workflows, quality review gates, and team sharing.",
        practiceTask:
          "Complete one practical exercise and submit your answer to unlock your completion certificate.",
        isPrerecorded: true,
        docId: "policy-template",
      },
    ],
    documents: [GOVERNANCE_DOCS[0], GOVERNANCE_DOCS[2]],
    quiz: {
      id: `${slug}-q1`,
      prompt:
        "Why does AIVERSE check that you completed each lesson before unlocking the next one?",
      options: [
        {
          id: "correct",
          label: "So learners build real practical understanding before earning a verified certificate",
          isCorrect: true,
        },
        {
          id: "wrong-1",
          label: "To skip straight to the certificate without practicing",
          isCorrect: false,
        },
      ],
    },
    liveSession: {
      title: `Live Q&A Clinic: ${fallbackTitle}`,
      dateLabel: "Weekly Weekend Clinic",
      duration: "60 mins",
      host: "AIVERSE Faculty",
      meetingUrl: "https://meet.jit.si/aiverse-live-clinic",
      startsAtIso: DEFAULT_HOURS_AHEAD_26,
    },
  };
}
