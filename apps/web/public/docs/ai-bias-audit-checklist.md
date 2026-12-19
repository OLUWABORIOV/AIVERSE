# AI Bias, Privacy & Fairness Audit Checklist

> **AIVERSE Africa Study Guide** · Module 2 Practical Lab · Use before launching any customer-facing or high-impact AI system.

---

## Section A — Dataset & Context Readiness

- [ ] **Local Representation:** Does the test dataset include African names, regional accents, currencies, and local scenarios (not only US/EU benchmarks)?
- [ ] **Data Minimization:** Have unnecessary sensitive fields (BVN, NIN, exact home address, password hashes, medical IDs) been stripped before inference?
- [ ] **Consent & Lawful Basis:** Were users informed when their data is used for training, fine-tuning, or automated scoring?
- [ ] **Data Retention Limit:** Is there an automated deletion schedule for raw prompts, chat logs, and uploaded files?

---

## Section B — Fairness & Accuracy Testing

- [ ] **Subgroup Error Comparison:** Compare accuracy, false positives, and false negatives across gender, age bracket, urban vs. rural region, and language where lawful.
- [ ] **Hallucination Stress Test:** Run 20 adversarial/edge-case prompts to confirm the system refuses to fabricate regulatory, medical, or financial facts.
- [ ] **Citation & Grounding Check:** For policy or FAQ bots, verify responses link back to an approved knowledge source.
- [ ] **Language Clarity Test:** Confirm outputs remain respectful, plain, and culturally appropriate.

---

## Section C — Human Oversight & Appeals

- [ ] **Clear AI Disclosure:** Does the interface tell the user when they are interacting with an AI assistant?
- [ ] **Human-in-the-Loop Gate:** Can a trained staff member approve, modify, or reject Tier 3 decisions before they affect a person?
- [ ] **Fast Appeal Channel:** Can customers request a human review within 24–48 hours?
- [ ] **Kill Switch Ready:** Can engineering pause the AI workflow immediately if unexpected outputs spike?

---

## Sign-Off Record

| Role | Name | Decision (`Approve` / `Remediate`) | Date |
| :--- | :--- | :--- | :--- |
| Product / Process Owner | ______________________ | ______________________ | ____-__-__ |
| Data Protection Officer (DPO) | ______________________ | ______________________ | ____-__-__ |
| Security / Technical Lead | ______________________ | ______________________ | ____-__-__ |
