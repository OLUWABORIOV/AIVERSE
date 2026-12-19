-- ============================================================================
-- AIVERSE — Migration 0004: Avatar Photo, YouTube/Docs Metadata & Seed Courses
-- ============================================================================

-- 1. Add profile photo support for Student Portal (WhatsApp AI for Africa style)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 2. Add prerecorded YouTube video & downloadable study doc support on lessons
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS youtube_url TEXT,
  ADD COLUMN IF NOT EXISTS doc_url TEXT,
  ADD COLUMN IF NOT EXISTS is_prerecorded BOOLEAN NOT NULL DEFAULT true;

-- 3. Idempotent seed of two practice-ready courses with modules, lessons,
--    checkpoints, and upcoming live classes.
--    Safely skips with a notice if no profiles exist in the database yet.
DO $$
DECLARE
  v_creator_id UUID;
  v_gov_course_id UUID;
  v_auto_course_id UUID;
  v_mod_id UUID;
  v_lesson_id UUID;
BEGIN
  SELECT id INTO v_creator_id
  FROM public.profiles
  WHERE role = 'superadmin'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_creator_id IS NULL THEN
    SELECT id INTO v_creator_id
    FROM public.profiles
    ORDER BY created_at ASC
    LIMIT 1;
  END IF;

  IF v_creator_id IS NULL THEN
    RAISE NOTICE 'AIVERSE seed skipped: no rows in public.profiles yet. Sign up first, then re-run this migration.';
    RETURN;
  END IF;

  -- --------------------------------------------------------------------------
  -- Course 1: AI Governance & Responsible AI Compliance for Africa (Free)
  -- --------------------------------------------------------------------------
  INSERT INTO public.courses (
    creator_id, is_official, title, slug, summary, vertical, price_kobo, currency, status
  )
  VALUES (
    v_creator_id,
    true,
    'AI Governance & Responsible AI Compliance for Africa',
    'ai-governance-africa',
    'Practical step-by-step course covering AI risk classification, Nigeria NDPA & Kenya DPA readiness, bias auditing, and ready-to-use enterprise AI policies with downloadable templates and live clinics.',
    'government',
    0,
    'NGN',
    'published'
  )
  ON CONFLICT (slug) DO UPDATE
    SET title = EXCLUDED.title,
        summary = EXCLUDED.summary,
        vertical = EXCLUDED.vertical,
        status = 'published',
        is_official = true,
        updated_at = now()
  RETURNING id INTO v_gov_course_id;

  -- Governance Modules & Lessons (4 modules, 4 lessons)
  -- Module 1
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_gov_course_id, 1, 'Foundations of AI Governance in Africa')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_gov_course_id, v_mod_id, 1,
    'What Is AI Governance & Why It Matters',
    'video',
    'https://www.youtube.com/watch?v=f6dx3Yh-Tww',
    '/docs/ai-governance-framework-africa.md',
    true,
    'Explore the core pillars of AI governance—accountability, transparency, safety, and fairness—and map how they align with the AU Continental AI Strategy.',
    720, true
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown
  RETURNING id INTO v_lesson_id;

  INSERT INTO public.lesson_checkpoints (lesson_id, questions_json, answer_key_json, pass_score_pct)
  VALUES (
    v_lesson_id,
    '[{"id":"q1","prompt":"What is the primary goal of AI Governance in an organization?","options":["Ensure AI systems are safe, accountable, transparent, and compliant","Replace every human decision maker with automation","Block all employees from testing modern tools"]}]'::jsonb,
    '{"q1":0}'::jsonb,
    70.00
  )
  ON CONFLICT (lesson_id) DO UPDATE
    SET questions_json = EXCLUDED.questions_json,
        answer_key_json = EXCLUDED.answer_key_json;

  -- Module 2
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_gov_course_id, 2, 'AI Ethics, Bias & Fairness Auditing')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_gov_course_id, v_mod_id, 2,
    'Identifying Dataset Bias & Ethical Risks',
    'video',
    'https://www.youtube.com/watch?v=aGwYtUzMQUk',
    '/docs/ai-bias-audit-checklist.md',
    true,
    'Learn how unrepresentative datasets distort lending, hiring, and healthcare decisions, and practice scoring a sample model with the Bias Audit Checklist.',
    660, false
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown
  RETURNING id INTO v_lesson_id;

  INSERT INTO public.lesson_checkpoints (lesson_id, questions_json, answer_key_json, pass_score_pct)
  VALUES (
    v_lesson_id,
    '[{"id":"q1","prompt":"Which action best reduces bias before deploying an AI credit-scoring tool?","options":["Test model performance across demographic groups and verify dataset representation","Hide model outputs from compliance teams","Skip human review for speed"]}]'::jsonb,
    '{"q1":0}'::jsonb,
    70.00
  )
  ON CONFLICT (lesson_id) DO UPDATE
    SET questions_json = EXCLUDED.questions_json,
        answer_key_json = EXCLUDED.answer_key_json;

  -- Module 3
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_gov_course_id, 3, 'Implementing Controls & Policies')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_gov_course_id, v_mod_id, 3,
    'Implementing AI Ethics & Risk Guardrails',
    'video',
    'https://www.youtube.com/watch?v=vRuFgodfAQs',
    '/docs/enterprise-ai-acceptable-use-policy.md',
    true,
    'Translate principles into enforceable policy: human-in-the-loop sign-off, PII redaction rules, vendor review questionnaires, and incident escalation.',
    780, false
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown;

  -- Module 4
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_gov_course_id, 4, 'Compliance Readiness & Board Reporting')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_gov_course_id, v_mod_id, 4,
    'Responsible AI Best Practices & Leadership Alignment',
    'video',
    'https://www.youtube.com/watch?v=w_3L1Bf2P_g',
    '/docs/ai-governance-framework-africa.md',
    true,
    'Build an executive AI governance charter aligned with Nigeria NDPA 2023, Kenya DPA, and South Africa POPIA principles.',
    690, false
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown;

  -- Seed upcoming live class for AI Governance if none exists
  IF NOT EXISTS (
    SELECT 1 FROM public.live_classes
    WHERE course_id = v_gov_course_id AND title = 'Live Clinic: Drafting Your Organization''s AI Policy'
  ) THEN
    INSERT INTO public.live_classes (course_id, creator_id, title, starts_at, duration_min, meeting_url)
    VALUES (
      v_gov_course_id,
      v_creator_id,
      'Live Clinic: Drafting Your Organization''s AI Policy',
      now() + interval '2 days',
      75,
      'https://meet.jit.si/aiverse-ai-governance-clinic'
    );
  END IF;

  -- --------------------------------------------------------------------------
  -- Course 2: AI Workflow Automation for African FinTech & SMEs (Free)
  -- --------------------------------------------------------------------------
  INSERT INTO public.courses (
    creator_id, is_official, title, slug, summary, vertical, price_kobo, currency, status
  )
  VALUES (
    v_creator_id,
    true,
    'AI Workflow Automation for African FinTech & SMEs',
    'ai-sme-workflow-automation',
    'Design practical AI workflows that automate WhatsApp customer triage, invoice data extraction, and weekly executive summaries safely without heavy engineering.',
    'business',
    0,
    'NGN',
    'published'
  )
  ON CONFLICT (slug) DO UPDATE
    SET title = EXCLUDED.title,
        summary = EXCLUDED.summary,
        vertical = EXCLUDED.vertical,
        status = 'published',
        is_official = true,
        updated_at = now()
  RETURNING id INTO v_auto_course_id;

  -- Module 1
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_auto_course_id, 1, 'Mapping High-Value SME Workflows')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_auto_course_id, v_mod_id, 1,
    'Foundations of AI Agents & Workflow Automation',
    'video',
    'https://www.youtube.com/watch?v=GuaKeDS6UKU',
    '/docs/ai-workflow-sme-playbook.md',
    true,
    'Audit repetitive weekly tasks across sales, support, and bookkeeping to pick your highest-ROI automation sprint.',
    640, true
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown
  RETURNING id INTO v_lesson_id;

  INSERT INTO public.lesson_checkpoints (lesson_id, questions_json, answer_key_json, pass_score_pct)
  VALUES (
    v_lesson_id,
    '[{"id":"q1","prompt":"Which business process is the strongest candidate for an initial AI workflow pilot?","options":["High-volume repetitive inquiries with clear escalation rules","Unstructured legal disputes with zero documentation","One-off strategic acquisitions"]}]'::jsonb,
    '{"q1":0}'::jsonb,
    70.00
  )
  ON CONFLICT (lesson_id) DO UPDATE
    SET questions_json = EXCLUDED.questions_json,
        answer_key_json = EXCLUDED.answer_key_json;

  -- Module 2
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_auto_course_id, 2, 'Guardrails & Safe Customer Automation')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_auto_course_id, v_mod_id, 2,
    'Governance Guardrails for Automated Workflows',
    'video',
    'https://www.youtube.com/watch?v=f6dx3Yh-Tww',
    '/docs/ai-workflow-sme-playbook.md',
    true,
    'Add approval checkpoints, rate limits, and clean fallback messages before connecting AI assistants to live WhatsApp or payment channels.',
    600, false
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown;

  -- Module 3
  INSERT INTO public.modules (course_id, sort_order, title)
  VALUES (v_auto_course_id, 3, 'Measuring ROI & Scaling Teams')
  ON CONFLICT (course_id, sort_order) DO UPDATE SET title = EXCLUDED.title
  RETURNING id INTO v_mod_id;

  INSERT INTO public.lessons (
    course_id, module_id, global_order, title, content_type,
    youtube_url, doc_url, is_prerecorded, guide_markdown, duration_sec, is_free_preview
  )
  VALUES (
    v_auto_course_id, v_mod_id, 3,
    'Best Practices for Responsible Team Adoption',
    'video',
    'https://www.youtube.com/watch?v=w_3L1Bf2P_g',
    '/docs/enterprise-ai-acceptable-use-policy.md',
    true,
    'Track hours saved, response-time improvements, and escalation accuracy so leadership can confidently expand AI automation.',
    630, false
  )
  ON CONFLICT (course_id, global_order) DO UPDATE
    SET title = EXCLUDED.title,
        youtube_url = EXCLUDED.youtube_url,
        doc_url = EXCLUDED.doc_url,
        guide_markdown = EXCLUDED.guide_markdown;

  -- Seed upcoming live class for AI Workflow Automation if none exists
  IF NOT EXISTS (
    SELECT 1 FROM public.live_classes
    WHERE course_id = v_auto_course_id AND title = 'Live Lab: Automating WhatsApp Triage & Weekly Reports'
  ) THEN
    INSERT INTO public.live_classes (course_id, creator_id, title, starts_at, duration_min, meeting_url)
    VALUES (
      v_auto_course_id,
      v_creator_id,
      'Live Lab: Automating WhatsApp Triage & Weekly Reports',
      now() + interval '4 days',
      60,
      'https://meet.jit.si/aiverse-sme-automation-lab'
    );
  END IF;
END;
$$;
