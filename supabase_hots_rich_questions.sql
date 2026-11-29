-- =============================================================================
-- EkoPuncak — Skema & Migrasi Idempotent Bank Soal HOTS Kaya Media (3 Sumber)
-- File: supabase_hots_rich_questions.sql
-- Aman dijalankan ulang berkali-kali di SQL Editor Supabase (100% idempotent).
-- Mendukung:
--   * 3 Sumber Terverifikasi: 'textbook' | 'internet_archive' | 'ai_generated'
--   * 4 Tipe Soal: 'mcq' | 'true_false_table' | 'multi_select' | 'cause_effect'
--   * Stimulus Visual JSONB: 'image' | 'table' | 'chart' | 'diagram'
--   * Aturan Anti-Pemalsuan Sumber (CHECK + RLS)
-- =============================================================================

-- 1. Buat tabel public.hots_questions bila belum ada
CREATE TABLE IF NOT EXISTS public.hots_questions (
  id                text PRIMARY KEY,
  grade             smallint NOT NULL CHECK (grade IN (10, 11, 12)),
  chapter_code      text NOT NULL,
  subchapter_code   text NOT NULL DEFAULT '',
  subchapter_title  text NOT NULL DEFAULT '',
  difficulty        text NOT NULL DEFAULT 'menengah' CHECK (difficulty IN ('standar', 'menengah', 'ekstrem')),
  bloom_level       text NOT NULL DEFAULT 'C4' CHECK (bloom_level IN ('C4', 'C5', 'C6')),
  question_type     text NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'true_false_table', 'multi_select', 'cause_effect')),
  stem              text NOT NULL CHECK (char_length(trim(stem)) >= 12),
  options_json      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(options_json) = 'array'),
  statements_json   jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(statements_json) = 'array'),
  correct_index     smallint,
  correct_indices   jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(correct_indices) = 'array'),
  formula_hint      text NOT NULL DEFAULT '',
  explanation       text NOT NULL DEFAULT '',
  stimulus_media    jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(stimulus_media) = 'array'),
  source_type       text NOT NULL CHECK (source_type IN ('textbook', 'internet_archive', 'ai_generated')),
  source_name       text NOT NULL CHECK (char_length(trim(source_name)) >= 3),
  source_detail     text NOT NULL DEFAULT '',
  source_url        text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- 2. Pastikan seluruh kolom & constraint hadir bila tabel sudah ada sebelumnya (idempotent)
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS grade smallint;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS chapter_code text;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS subchapter_code text NOT NULL DEFAULT '';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS subchapter_title text NOT NULL DEFAULT '';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS difficulty text NOT NULL DEFAULT 'menengah';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS bloom_level text NOT NULL DEFAULT 'C4';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS question_type text NOT NULL DEFAULT 'mcq';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS stem text;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS options_json jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS statements_json jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS correct_index smallint;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS correct_indices jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS formula_hint text NOT NULL DEFAULT '';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS explanation text NOT NULL DEFAULT '';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS stimulus_media jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS source_type text NOT NULL DEFAULT 'ai_generated';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS source_name text NOT NULL DEFAULT 'Soal Adaptif EkoTutor AI';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS source_detail text NOT NULL DEFAULT '';
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS source_url text;
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.hots_questions ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- 3. Aturan Integritas Anti-Pemalsuan Sumber (Database-level CHECK)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_hots_questions_source_integrity'
      AND conrelid = 'public.hots_questions'::regclass
  ) THEN
    ALTER TABLE public.hots_questions
      ADD CONSTRAINT chk_hots_questions_source_integrity CHECK (
        (
          source_type = 'internet_archive'
          AND source_url IS NOT NULL
          AND source_url ~ '^https://.+'
          AND char_length(trim(source_name)) >= 3
        )
        OR (
          source_type = 'textbook'
          AND char_length(trim(source_name)) >= 5
          AND char_length(trim(source_detail)) >= 3
        )
        OR (
          source_type = 'ai_generated'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_hots_questions_answer_shape'
      AND conrelid = 'public.hots_questions'::regclass
  ) THEN
    ALTER TABLE public.hots_questions
      ADD CONSTRAINT chk_hots_questions_answer_shape CHECK (
        (
          question_type IN ('mcq', 'cause_effect')
          AND jsonb_array_length(options_json) >= 4
          AND correct_index IS NOT NULL
          AND correct_index >= 0
        )
        OR (
          question_type = 'true_false_table'
          AND jsonb_array_length(statements_json) >= 2
        )
        OR (
          question_type = 'multi_select'
          AND jsonb_array_length(options_json) >= 4
          AND jsonb_array_length(correct_indices) >= 1
        )
      );
  END IF;
END $$;

-- 4. Indeks Pencarian Cepat (Grade, Sub-Bab, Sumber, Tipe Soal, Tingkat Kesulitan)
CREATE INDEX IF NOT EXISTS idx_hots_questions_grade_sub_src
  ON public.hots_questions (grade, subchapter_code, source_type);

CREATE INDEX IF NOT EXISTS idx_hots_questions_chapter_diff
  ON public.hots_questions (chapter_code, difficulty);

CREATE INDEX IF NOT EXISTS idx_hots_questions_type_source
  ON public.hots_questions (question_type, source_type);

CREATE INDEX IF NOT EXISTS idx_hots_questions_media_gin
  ON public.hots_questions USING GIN (stimulus_media);

-- 5. Trigger updated_at otomatis
CREATE OR REPLACE FUNCTION public.tg_hots_questions_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_hots_questions_updated_at ON public.hots_questions;
CREATE TRIGGER trg_hots_questions_updated_at
  BEFORE UPDATE ON public.hots_questions
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_hots_questions_touch_updated_at();

-- 6. Row Level Security (RLS)
ALTER TABLE public.hots_questions ENABLE ROW LEVEL SECURITY;

-- Policy SELECT: semua pengguna terautentikasi (dan akses baca anonim untuk pre-load) boleh membaca soal
DROP POLICY IF EXISTS "hots_questions_select_authenticated" ON public.hots_questions;
CREATE POLICY "hots_questions_select_authenticated"
  ON public.hots_questions
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Policy INSERT: pengguna terautentikasi HANYA boleh menambahkan cache soal bertipe 'ai_generated'
-- (DILARANG memalsukan soal AI menjadi 'textbook' atau 'internet_archive'!)
DROP POLICY IF EXISTS "hots_questions_insert_ai_only" ON public.hots_questions;
CREATE POLICY "hots_questions_insert_ai_only"
  ON public.hots_questions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    source_type = 'ai_generated'
    AND (source_url IS NULL OR source_url = '')
  );

-- 7. Perluas public.user_question_attempts dengan kolom opsional answer_payload untuk Tabel Benar/Salah & Multi-Select
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_question_attempts'
  ) THEN
    ALTER TABLE public.user_question_attempts
      ADD COLUMN IF NOT EXISTS answer_payload jsonb;
  END IF;
END $$;

-- 8. Daftarkan publikasi Realtime bila tersedia (idempotent)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.hots_questions;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

-- Verifikasi opsional:
-- SELECT source_type, question_type, count(*) FROM public.hots_questions GROUP BY 1, 2;
