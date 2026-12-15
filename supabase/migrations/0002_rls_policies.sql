-- ============================================================================
-- AIVERSE — Migration 0002: Zero-Trust 3-Role Row-Level Security (RLS)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_ledger ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users read own profile or superadmin reads all"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.current_user_role() = 'superadmin');

CREATE POLICY "Users update own basic profile fields"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = public.current_user_role());

-- CREATOR APPLICATIONS
CREATE POLICY "Applicants see own application; superadmin sees all"
  ON public.creator_applications FOR SELECT
  USING (user_id = auth.uid() OR public.current_user_role() = 'superadmin');

CREATE POLICY "Learners can submit their own creator application"
  ON public.creator_applications FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Only superadmin can review creator applications"
  ON public.creator_applications FOR UPDATE
  USING (public.current_user_role() = 'superadmin');

-- COURSES (Public sees published; Creators manage own; Superadmin manages all)
CREATE POLICY "Public reads published courses; creators read own; superadmin reads all"
  ON public.courses FOR SELECT
  USING (
    status = 'published'
    OR creator_id = auth.uid()
    OR public.current_user_role() = 'superadmin'
  );

CREATE POLICY "Approved creators and superadmin can create courses"
  ON public.courses FOR INSERT
  WITH CHECK (
    creator_id = auth.uid()
    AND public.current_user_role() IN ('creator_admin', 'superadmin')
  );

CREATE POLICY "Creators update own courses; superadmin updates any"
  ON public.courses FOR UPDATE
  USING (creator_id = auth.uid() OR public.current_user_role() = 'superadmin');

-- MODULES & LESSONS
CREATE POLICY "Modules visible for published courses or owner/admin"
  ON public.modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = modules.course_id
        AND (c.status = 'published' OR c.creator_id = auth.uid() OR public.current_user_role() = 'superadmin')
    )
  );

CREATE POLICY "Lessons visible for published courses or owner/admin"
  ON public.lessons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = lessons.course_id
        AND (c.status = 'published' OR c.creator_id = auth.uid() OR public.current_user_role() = 'superadmin')
    )
  );

-- CHECKPOINTS (Answer keys NEVER exposed directly to learners via PostgREST; graded via FastAPI)
CREATE POLICY "Only course creator or superadmin reads raw checkpoint keys"
  ON public.lesson_checkpoints FOR SELECT
  USING (
    public.current_user_role() = 'superadmin'
    OR EXISTS (
      SELECT 1 FROM public.lessons l
      JOIN public.courses c ON c.id = l.course_id
      WHERE l.id = lesson_checkpoints.lesson_id AND c.creator_id = auth.uid()
    )
  );

-- ENROLLMENTS
CREATE POLICY "Learners read own enrollments; creators read own course enrollments; admin reads all"
  ON public.enrollments FOR SELECT
  USING (
    user_id = auth.uid()
    OR public.current_user_role() = 'superadmin'
    OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = enrollments.course_id AND c.creator_id = auth.uid()
    )
  );

-- ANTI-SKIP LESSON PROGRESS (Read-only for learners; writes strictly via FastAPI service role)
CREATE POLICY "Learners read own verified progress; superadmin reads all"
  ON public.lesson_progress FOR SELECT
  USING (user_id = auth.uid() OR public.current_user_role() = 'superadmin');

-- CERTIFICATES (Public can verify by hash via FastAPI; learners read own)
CREATE POLICY "Learners read own certificates; superadmin reads all"
  ON public.certificates FOR SELECT
  USING (user_id = auth.uid() OR public.current_user_role() = 'superadmin');

-- LIVE CLASSES
CREATE POLICY "Enrolled learners, course creator, and superadmin read live classes"
  ON public.live_classes FOR SELECT
  USING (
    creator_id = auth.uid()
    OR public.current_user_role() = 'superadmin'
    OR EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.course_id = live_classes.course_id
        AND e.user_id = auth.uid()
        AND e.status = 'active'
    )
  );

CREATE POLICY "Creators schedule live classes for own courses"
  ON public.live_classes FOR INSERT
  WITH CHECK (
    creator_id = auth.uid()
    AND public.current_user_role() IN ('creator_admin', 'superadmin')
  );

-- TRANSACTIONS & PAYOUT LEDGER (Immutable financial privacy)
CREATE POLICY "Learners see own transactions; superadmin sees all"
  ON public.transactions FOR SELECT
  USING (learner_id = auth.uid() OR public.current_user_role() = 'superadmin');

CREATE POLICY "Creators see only own payout ledger; superadmin sees all"
  ON public.payout_ledger FOR SELECT
  USING (creator_id = auth.uid() OR public.current_user_role() = 'superadmin');