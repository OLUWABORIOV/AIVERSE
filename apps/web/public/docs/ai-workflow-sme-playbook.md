# AI Workflow Automation Playbook for African FinTech & SMEs

> **AIVERSE Africa Study Guide** · Companion Blueprint for `ai-sme-workflow-automation` · Practical, low-cost workflows that save hours every week.

---

## 1. Pick the Right First Workflow (ICE Scoring)

Score candidate processes from 1–5 on **Impact**, **Clarity** (clear steps & templates), and **Ease** (minimal risky integrations):

| Workflow Candidate | Typical Time Saved | Recommended Guardrail |
| :--- | :--- | :--- |
| **WhatsApp Customer Triage & FAQ** | 8–15 hrs / week | Route payment disputes & refunds directly to a human agent |
| **Invoice & Receipt Extraction** | 4–8 hrs / week | Require staff approval before updating accounting ledgers |
| **Weekly Executive Summary** | 3–5 hrs / week | Cite source sheet row / ticket IDs for every KPI |
| **Product Content & Caption Drafts** | 5–10 hrs / week | Brand voice review before publishing |

---

## 2. Blueprint 1 — Safe WhatsApp Customer Triage

1. **Trigger:** Incoming customer message on WhatsApp Business.
2. **Classify Intent:** Group into `Pricing`, `Order Status`, `Technical Issue`, `Refund/Dispute`, or `General`.
3. **Respond or Escalate:**
   - Answer `Pricing` and `General` from an approved FAQ sheet.
   - Immediately tag `Refund/Dispute` and alert a human agent — **never** let AI promise refunds or credit reversals autonomously.
4. **Log Safely:** Store ticket summary without sensitive PINs, card numbers, or OTPs.

---

## 3. Blueprint 2 — Invoice & Order Summary Pipeline

1. **Input:** PDF/photo receipt uploaded to a dedicated operations folder.
2. **Extract Structured Fields:** `vendor_name`, `invoice_number`, `date`, `currency (NGN/KES/GHS)`, `subtotal`, `vat`, `total`.
3. **Validation Gate:** Flag any row where `subtotal + vat != total` or amount exceeds threshold (`₦250,000` equivalent) for manual check.
4. **Output:** Append verified draft row into Google Sheets / ERP staging tab.

---

## 4. Blueprint 3 — Monday Executive Brief

Feed last week's **orders, open tickets, and top customer questions** into a structured prompt:
- *Top 3 Wins (with numbers)*
- *Top 3 Bottlenecks to Fix This Week*
- *Recommended Owner & Next Action*

---

## 5. Pilot Metrics to Track (First 30 Days)

- **Median First Response Time** (target: under 2 minutes for Tier 1 FAQs).
- **Human Escalation Accuracy** (percentage of risky queries properly handed off).
- **Hours Saved per Team Member** (log weekly for 4 weeks to prove ROI).
- **Error Rate** (corrections needed per 100 automated drafts).
