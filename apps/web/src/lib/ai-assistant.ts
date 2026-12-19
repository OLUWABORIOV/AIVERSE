import { FAQ_ITEMS, LIVE_WORKSHOPS, SAMPLE_COURSES, formatNaira } from "./catalog";
import { COURSE_CURRICULA } from "./course-curriculum";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export function extractCourseSlug(pathname: string): string | null {
  const match = pathname.match(/^\/learn\/([a-z0-9-]+)/i);
  return match ? match[1] : null;
}

export function getPageLabel(pathname: string): string {
  const slug = extractCourseSlug(pathname);
  if (slug) {
    const course = SAMPLE_COURSES.find((c) => c.slug === slug);
    return course ? course.title : "Course Player";
  }
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/courses")) return "Courses Catalog";
  if (pathname.startsWith("/teach")) return "Teach on AIVERSE";
  return "AIVERSE Africa";
}

export function getStarterPrompts(pathname: string): string[] {
  const slug = extractCourseSlug(pathname);
  if (slug) {
    return [
      "Summarize this course's modules",
      "Where are the downloadable docs?",
      "How do I unlock the next lesson?",
      "When is the live clinic for this course?",
    ];
  }
  return [
    "Recommend a free course for me",
    "Tell me about the WhatsApp AI Chatbot course",
    "When is the next live class?",
    "How do teachers earn 75%?",
  ];
}

export function buildAiverseSystemPrompt(pathname: string): string {
  const slug = extractCourseSlug(pathname);
  const catalogSummary = SAMPLE_COURSES.map(
    (c) =>
      `- **${c.title}** | Price: ${formatNaira(c.priceNgn)} | Lessons: ${c.lessonsCount} (${c.duration}) | Link: /learn/${c.slug} | Summary: ${c.summary}`
  ).join("\n");

  const workshopsSummary = LIVE_WORKSHOPS.map(
    (w) =>
      `- **${w.title}** (${w.duration}) hosted by ${w.mentor} | Link: /learn/${w.courseSlug}`
  ).join("\n");

  const faqSummary = FAQ_ITEMS.map((f) => `- Q: ${f.question}\n  A: ${f.answer}`).join("\n");

  let activeCourseBlock = "";
  if (slug && COURSE_CURRICULA[slug]) {
    const cur = COURSE_CURRICULA[slug];
    const lessonLines = cur.lessons
      .map(
        (l) =>
          `  - ${l.moduleLabel}: ${l.title} (${l.durationLabel}) — ${l.summary} Practice task: ${l.practiceTask}`
      )
      .join("\n");
    const docLines = cur.documents
      .map((d) => `  - [${d.title}](${d.downloadUrl}) (${d.subtitle})`)
      .join("\n");

    activeCourseBlock = `
Currently viewed course: \`${slug}\`
Modules:
${lessonLines}
Downloadable documents:
${docLines}
Live clinic: ${cur.liveSession.title} (${cur.liveSession.duration}, host: ${cur.liveSession.host})
`;
  }

  return `You are **AIVERSE Assistant**, the friendly, concise AI learning & navigation guide for **AIVERSE Africa** (an AI learning & creator marketplace built for Africa).

Rules:
1. Keep replies crisp, practical, and easy to scan (short paragraphs or bullet points).
2. Always link to real AIVERSE routes using markdown links like [Course Name](/learn/slug), [Courses](/courses), [Dashboard](/dashboard), or [Teach on AIVERSE](/teach). Never invent fake courses, fake prices, or fake URLs.
3. If a user asks about the page they are currently on (${pathname}), prioritize that course's details.
4. Stay focused on AIVERSE courses, practical AI learning, certificates, live clinics, and creator onboarding.
5. Privacy guardrail: never ask for or accept sensitive personal data (BVN, NIN, passwords, OTPs, card numbers). Remind users if they mention sharing any.

Current AIVERSE Course Catalog:
${catalogSummary}

Upcoming Live Online Clinics:
${workshopsSummary}

Key FAQs:
${faqSummary}
${activeCourseBlock}`;
}

export function generateGroundedLocalReply(userMessage: string, pathname: string): string {
  const q = userMessage.toLowerCase().trim();
  const slug = extractCourseSlug(pathname);
  const currentCourse = slug ? SAMPLE_COURSES.find((c) => c.slug === slug) : undefined;
  const currentCurriculum = slug ? COURSE_CURRICULA[slug] : undefined;

  // Privacy guard
  if (/\b(bvn|nin|otp|password|pin|card number|cvv)\b/.test(q)) {
    return "For your safety, please **never share BVN, NIN, OTPs, passwords, or card numbers** in chat. AIVERSE only handles payments securely through checkout and never asks for sensitive credentials here.";
  }

  // Current course summary / modules
  if (
    currentCurriculum &&
    currentCourse &&
    /(this course|module|summar|lesson|outline|what will i learn)/.test(q)
  ) {
    const lines = currentCurriculum.lessons.map(
      (l) => `- **${l.moduleLabel}: ${l.title}** (${l.durationLabel}) — ${l.summary}`
    );
    return `Here is the breakdown for **${currentCourse.title}**:\n\n${lines.join("\n")}\n\nFinish each lesson and pass the **Practice Check-In** on the right to unlock the next step and certificate.`;
  }

  // Downloadable docs / templates
  if (/(doc|template|download|pdf|playbook|checklist|policy|resource)/.test(q)) {
    if (currentCurriculum && currentCurriculum.documents.length > 0) {
      const docs = currentCurriculum.documents
        .map((d) => `- [${d.title}](${d.downloadUrl}) — ${d.subtitle}`)
        .join("\n");
      return `You can preview or download these documents right below the video player:\n\n${docs}`;
    }
    return "Our free practice courses include ready-to-use guides and templates:\n\n- [AI Governance Framework for Africa](/docs/ai-governance-framework-africa.md)\n- [AI Bias & Fairness Audit Checklist](/docs/ai-bias-audit-checklist.md)\n- [Enterprise AI Acceptable Use Policy](/docs/enterprise-ai-acceptable-use-policy.md)\n- [SME AI Workflow Playbook](/docs/ai-workflow-sme-playbook.md)";
  }

  // Unlock next lesson / anti-skip
  if (/(unlock|skip|next lesson|progress|check-?in|quiz)/.test(q)) {
    return "To unlock the next lesson:\n\n1. Watch at least **85%** of the current lesson video.\n2. Answer the **Practice Check-In** quiz on the right side of the player.\n3. Click **Submit & Unlock Next**.\n\nYou can also switch between **Prerecorded Class**, **Live Video Class**, and **Protected Stream** tabs inside the player.";
  }

  // Free courses / recommendation
  if (/(free|recommend|start|beginner|which course|zero|₦0)/.test(q)) {
    const free = SAMPLE_COURSES.filter((c) => c.priceNgn === 0);
    const list = free
      .map((c) => `- [${c.title}](/learn/${c.slug}) — **Free (₦0)** · ${c.lessonsCount} lessons`)
      .join("\n");
    return `Here are our best **free (₦0)** courses to start practicing right away:\n\n${list}\n\nWant to browse everything? Open [Courses](/courses).`;
  }

  // WhatsApp chatbot course
  if (/(whatsapp|chatbot|bot|ai4africa)/.test(q)) {
    return "**[Build Your First AI Chatbot (Zero to WhatsApp)](/learn/ai-chatbot-101)** (₦5,000 · 3 modules) includes:\n\n- **Module 01:** Step-by-step AI4Africa video walkthrough for building an AI WhatsApp assistant\n- **Module 02:** Automating flows & memory with AI agents\n- **Module 03:** Responsible AI & human escalation guardrails\n- Downloadable **SME Workflow Playbook** + quiz + live clinic";
  }

  // Governance
  if (/(governance|compliance|ndpa|bias|audit|policy|ethics)/.test(q)) {
    return "**[AI Governance & Responsible AI Compliance for Africa](/learn/ai-governance-africa)** is **Free (₦0)** and covers:\n\n- AI risk classification (Tier 1–4) & Nigeria NDPA / Kenya DPA alignment\n- Bias auditing & dataset readiness lab\n- 3 downloadable policy & checklist templates\n- Optional live governance Q&A clinic";
  }

  // Automation / Data / Prompt Engineering
  if (/(automation|workflow|sme|fintech)/.test(q)) {
    return "**[AI Workflow Automation for African FinTech & SMEs](/learn/ai-sme-workflow-automation)** is **Free (₦0)** and teaches safe WhatsApp customer triage, invoice extraction pipelines, and weekly executive briefs — with a downloadable playbook.";
  }

  if (/(data|analytics|report|spreadsheet|kpi)/.test(q)) {
    return "**[Applied AI for Data Analysis & Executive Reporting](/learn/ai-data-analytics-decisions)** (₦10,000 · 8 lessons) shows you how to turn raw spreadsheets and operational logs into crisp board-ready briefs and KPI audits.";
  }

  if (/(prompt|productivity|daily)/.test(q)) {
    return "**[Prompt Engineering & Daily AI Systems for Professionals](/learn/prompt-engineering-productivity)** is **Free (₦0)** and helps you build structured, repeatable prompts with strong verification habits.";
  }

  // Live classes / clinics
  if (/(live|clinic|schedule|workshop|zoom|meet|when)/.test(q)) {
    if (currentCurriculum) {
      return `The live clinic for this course is **${currentCurriculum.liveSession.title}** (${currentCurriculum.liveSession.duration}), hosted by **${currentCurriculum.liveSession.host}**.\n\nOpen the **Live Video Class** tab in the player or check [Dashboard → Live Classes](/dashboard?tab=live) for alerts.`;
    }
    const items = LIVE_WORKSHOPS.map(
      (w) => `- **${w.title}** (${w.duration}) — ${w.mentor} · [Prep course](/learn/${w.courseSlug})`
    ).join("\n");
    return `Here are the upcoming live online clinics:\n\n${items}\n\nOpen your [Dashboard](/dashboard?tab=live) to see live countdown reminders.`;
  }

  // Certificates
  if (/(certif|proof|verify|verification|link)/.test(q)) {
    return "Every completed course unlocks a **verified completion certificate** with its own unique verification URL and Certificate ID. Employers and schools can open the link anytime to verify your name, course, and completion date.";
  }

  // Teach / Creators / 75% payout
  if (/(teach|creator|instructor|earn|75|payout|bank|apply|sell)/.test(q)) {
    return "Approved teachers on AIVERSE keep **75% of every course sale** in Naira with scheduled payouts to Nigerian bank accounts and protected student-only video playback.\n\nSubmit your application here: [Apply to Teach](/teach).";
  }

  // Theme / Dark mode
  if (/(dark|night|light|day|theme|mode)/.test(q)) {
    return "Tap the **Moon / Sun icon** in the top-right navbar (or the **Night Mode / Day Mode** button in the dashboard sidebar) to switch between Day and Night Mode anytime.";
  }

  // Default helpful greeting / directory
  return `I can help you navigate **AIVERSE Africa** and get the most out of your courses! Try asking me:\n\n- **Free courses to start:** [AI Governance](/learn/ai-governance-africa), [SME Automation](/learn/ai-sme-workflow-automation), or [Prompt Engineering](/learn/prompt-engineering-productivity)\n- **WhatsApp Assistant:** [Build Your First AI Chatbot](/learn/ai-chatbot-101)\n- **Browse everything:** [All Courses](/courses) or [Your Dashboard](/dashboard)\n- **Teach & earn 75%:** [Apply to Teach](/teach)`;
}
