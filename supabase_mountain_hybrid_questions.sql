-- =============================================================================
-- EkoPuncak — Migrasi Idempotent Ekspedisi Naik Gunung & Bank Soal Hibrida
-- File: supabase_mountain_hybrid_questions.sql
-- Aman dijalankan berulang kali di SQL Editor Supabase (idempotent 100%).
-- =============================================================================

-- 1. Tabel Bank Soal Hibrida (Arsip Resmi + Hitungan Dinamis + Cache AI)
CREATE TABLE IF NOT EXISTS public.hybrid_questions (
  id                text PRIMARY KEY,
  grade             smallint NOT NULL CHECK (grade IN (10, 11, 12)),
  chapter_code      text NOT NULL DEFAULT 'umum',
  difficulty_level  smallint NOT NULL CHECK (difficulty_level BETWEEN 1 AND 10),
  bloom_level       text NOT NULL CHECK (bloom_level IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6')),
  question_text     text NOT NULL CHECK (char_length(trim(question_text)) >= 16),
  options           jsonb NOT NULL CHECK (jsonb_typeof(options) = 'array' AND jsonb_array_length(options) = 5),
  correct_index     smallint NOT NULL CHECK (correct_index BETWEEN 0 AND 4),
  explanation       text NOT NULL DEFAULT '',
  source_type       text NOT NULL CHECK (source_type IN ('official_archive', 'parametric_dynamic', 'ai_generated')),
  source_label      text NOT NULL DEFAULT '',
  source_url        text,
  is_verified       boolean NOT NULL DEFAULT false,
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- Indeks untuk query cepat berdasarkan (grade, difficulty_level, source_type)
CREATE INDEX IF NOT EXISTS idx_hybrid_questions_grade_diff
  ON public.hybrid_questions (grade, difficulty_level, source_type);

CREATE INDEX IF NOT EXISTS idx_hybrid_questions_chapter
  ON public.hybrid_questions (chapter_code);

CREATE INDEX IF NOT EXISTS idx_hybrid_questions_created_at
  ON public.hybrid_questions (created_at DESC);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE public.hybrid_questions ENABLE ROW LEVEL SECURITY;

-- Kebijakan SELECT: semua pengguna terautentikasi (dan anon read publik) boleh membaca bank soal
DROP POLICY IF EXISTS "hybrid_questions_select_authenticated" ON public.hybrid_questions;
CREATE POLICY "hybrid_questions_select_authenticated"
  ON public.hybrid_questions
  FOR SELECT
  TO authenticated, anon
  USING (true);

-- Kebijakan INSERT: pengguna terautentikasi boleh menyimpan cache soal buatan AI
-- ATURAN MUTLAK: AI DILARANG memalsukan arsip resmi -> RLS hanya izinkan source_type = 'ai_generated'
-- dengan source_label wajib 'Soal Adaptif EkoTutor AI'!
DROP POLICY IF EXISTS "hybrid_questions_insert_ai_cache" ON public.hybrid_questions;
CREATE POLICY "hybrid_questions_insert_ai_cache"
  ON public.hybrid_questions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    source_type = 'ai_generated'
    AND source_label = 'Soal Adaptif EkoTutor AI'
    AND is_verified = false
  );

-- 2. Tambah kolom JSONB Ekspedisi 27 Gunung & Riwayat Soal Terlihat pada public.user_sync_state
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'user_sync_state'
  ) THEN
    ALTER TABLE public.user_sync_state
      ADD COLUMN IF NOT EXISTS mountain_expedition_progress jsonb NOT NULL DEFAULT '{}'::jsonb;

    ALTER TABLE public.user_sync_state
      ADD COLUMN IF NOT EXISTS seen_question_ids jsonb NOT NULL DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- 3. Izinkan Realtime publication untuk tabel terkait (aman jika sudah terdaftar)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.hybrid_questions;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

-- Selesai! Jalankan query verifikasi opsional:
-- SELECT count(*) FROM public.hybrid_questions;
-- SELECT column_name, data_type FROM information_schema.columns
--   WHERE table_schema = 'public' AND table_name = 'user_sync_state'
--   AND column_name IN ('mountain_expedition_progress', 'seen_question_ids');
