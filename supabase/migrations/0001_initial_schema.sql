-- ============================================================================
-- AIVERSE — Migration 0001: Core 12-Table Relational Schema (PostgreSQL 16)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE public.user_role AS ENUM ('learner', 'creator_admin', 'superadmin');
CREATE TYPE public.audience_vertical AS ENUM ('student', 'business', 'government', 'school', 'kid');
CREATE TYPE public.course_status AS ENUM ('draft', 'in_review', 'published', 'suspended');
CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.lesson_type AS ENUM ('video', 'pdf', 'guide');
CREATE TYPE public.lesson_state AS ENUM ('locked', 'unlocked', 'in_progress', 'checkpoint_ready', 'completed');
CREATE TYPE public.tx_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

-- 1. Profiles (1-to-1 with Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'learner',
  vertical public.audience_vertical NOT NULL DEFAULT 'student',
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  whatsapp TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-create learner profile whenever a new user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'learner'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Creator Applications (vetted by Superadmin)
CREATE TABLE public.creator_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  bio TEXT NOT NULL,
  portfolio_url TEXT NOT NULL,
  sample_topic TEXT NOT NULL,
  status public.application_status NOT NULL DEFAULT 'pending',
  platform_commission_pct NUMERIC(5,2) NOT NULL DEFAULT 25.00 CHECK (platform_commission_pct BETWEEN 0 AND 100),
  bank_name TEXT,
  account_number TEXT,
  paystack_recipient_code TEXT,
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Courses (First-Party AI4Africa/AIVERSE + Third-Party Creator Marketplace)
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id),
  is_official BOOLEAN NOT NULL DEFAULT false,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL DEFAULT '',
  vertical public.audience_vertical NOT NULL DEFAULT 'student',
  price_kobo BIGINT NOT NULL DEFAULT 0 CHECK (price_kobo >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  status public.course_status NOT NULL DEFAULT 'draft',
  thumbnail_b2_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Modules
CREATE TABLE public.modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  sort_order INT NOT NULL CHECK (sort_order > 0),
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (course_id, sort_order)
);

-- 5. Lessons (Backblaze B2 SHA-256 content-addressed media)
CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  global_order INT NOT NULL CHECK (global_order > 0),
  title TEXT NOT NULL,
  content_type public.lesson_type NOT NULL DEFAULT 'video',
  b2_sha256_hash CHAR(64),
  pdf_b2_key TEXT,
  guide_markdown TEXT,
  duration_sec INT NOT NULL DEFAULT 0 CHECK (duration_sec >= 0),
  is_free_preview BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (course_id, global_order)
);

-- 6. Lesson Checkpoints (Follow-up Questions; graded strictly server-side)
CREATE TABLE public.lesson_checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE UNIQUE,
  questions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  answer_key_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  pass_score_pct NUMERIC(5,2) NOT NULL DEFAULT 70.00 CHECK (pass_score_pct BETWEEN 50 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Enrollments
CREATE TABLE public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'revoked')) DEFAULT 'active',
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

-- 8. Server-Authoritative Anti-Skip Progress Ledger
CREATE TABLE public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  watched_intervals JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (verified_pct BETWEEN 0 AND 100),
  quiz_score_pct NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  quiz_passed BOOLEAN NOT NULL DEFAULT false,
  state public.lesson_state NOT NULL DEFAULT 'locked',
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

-- 9. Verifiable Automatic Certificates
CREATE TABLE public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  cert_sha256_hash CHAR(64) NOT NULL UNIQUE,
  pdf_b2_key TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

-- 10. Optional Creator-Scheduled Live Online Classes
CREATE TABLE public.live_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id),
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  duration_min INT NOT NULL DEFAULT 60,
  meeting_url TEXT NOT NULL,
  recording_b2_sha256 CHAR(64),
  slides_b2_key TEXT,
  reminder_24h_sent BOOLEAN NOT NULL DEFAULT false,
  reminder_1h_sent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Paystack Transactions (Idempotent on paystack_reference)
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paystack_reference TEXT NOT NULL UNIQUE,
  learner_id UUID NOT NULL REFERENCES public.profiles(id),
  course_id UUID NOT NULL REFERENCES public.courses(id),
  gross_kobo BIGINT NOT NULL CHECK (gross_kobo > 0),
  gateway_fee_kobo BIGINT NOT NULL DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  status public.tx_status NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Append-Only Double-Entry Payout Ledger
CREATE TABLE public.payout_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES public.transactions(id) UNIQUE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id),
  course_id UUID NOT NULL REFERENCES public.courses(id),
  gross_kobo BIGINT NOT NULL,
  gateway_fee_kobo BIGINT NOT NULL,
  platform_commission_pct NUMERIC(5,2) NOT NULL,
  platform_fee_kobo BIGINT NOT NULL,
  creator_net_kobo BIGINT NOT NULL,
  eligible_at TIMESTAMPTZ NOT NULL,
  payout_batch_id UUID,
  paystack_transfer_code TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Performance Indexes
CREATE INDEX idx_courses_vertical_status ON public.courses(vertical, status);
CREATE INDEX idx_lessons_course_order ON public.lessons(course_id, global_order);
CREATE INDEX idx_enrollments_user ON public.enrollments(user_id);
CREATE INDEX idx_progress_user_course ON public.lesson_progress(user_id, course_id);
CREATE INDEX idx_live_classes_starts_at ON public.live_classes(starts_at);
CREATE INDEX idx_payout_ledger_creator_unpaid ON public.payout_ledger(creator_id) WHERE paid_at IS NULL;