-- EkoPuncak v1.6.0: Fondasi Monetisasi 3-Tier & Penegakan Kuota AI
-- Tier: Free, School Partner (SMAN 24 Bandung FUP), Pro (ekopuncak_pro), & Teacher (Unlimited).
-- Idempotent migration: aman dijalankan ulang di Supabase SQL Editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Trigger helper untuk pembaruan kolom updated_at
CREATE OR REPLACE FUNCTION public.monetization_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

-- 1. Konfigurasi monetisasi server-driven: public.app_monetization_config
CREATE TABLE IF NOT EXISTS public.app_monetization_config (
  id                                TEXT PRIMARY KEY DEFAULT 'default'
                                    CONSTRAINT app_monetization_config_singleton_check
                                    CHECK (id = 'default'),
  currency                          TEXT NOT NULL DEFAULT 'IDR',
  monthly_price_idr                 INTEGER NOT NULL DEFAULT 50000
                                    CONSTRAINT app_monetization_config_monthly_price_check
                                    CHECK (monthly_price_idr >= 0),
  annual_price_idr                  INTEGER NOT NULL DEFAULT 399000
                                    CONSTRAINT app_monetization_config_annual_price_check
                                    CHECK (annual_price_idr >= 0),
  promo_monthly_price_idr           INTEGER NOT NULL DEFAULT 35000
                                    CONSTRAINT app_monetization_config_promo_monthly_check
                                    CHECK (promo_monthly_price_idr >= 0),
  promo_annual_price_idr            INTEGER NOT NULL DEFAULT 279000
                                    CONSTRAINT app_monetization_config_promo_annual_check
                                    CHECK (promo_annual_price_idr >= 0),
  promo_discount_percent            INTEGER NOT NULL DEFAULT 30
                                    CONSTRAINT app_monetization_config_promo_discount_check
                                    CHECK (promo_discount_percent BETWEEN 0 AND 100),
  promo_label                       TEXT NOT NULL DEFAULT 'Promo Launch 6 Bulan (-30%)',
  promo_active                      BOOLEAN NOT NULL DEFAULT true,
  promo_starts_at                   TIMESTAMPTZ NULL DEFAULT NULL,
  promo_ends_at                     TIMESTAMPTZ NULL DEFAULT NULL,
  quota_enforcement_enabled         BOOLEAN NOT NULL DEFAULT true,
  pro_paywall_enabled               BOOLEAN NOT NULL DEFAULT true,
  free_ekotutor_daily_limit         INTEGER NOT NULL DEFAULT 5
                                    CONSTRAINT app_monetization_config_free_ekotutor_check
                                    CHECK (free_ekotutor_daily_limit >= 0),
  free_soluna_daily_limit           INTEGER NOT NULL DEFAULT 1
                                    CONSTRAINT app_monetization_config_free_soluna_check
                                    CHECK (free_soluna_daily_limit >= 0),
  partner_ekotutor_daily_limit      INTEGER NOT NULL DEFAULT 20
                                    CONSTRAINT app_monetization_config_partner_ekotutor_check
                                    CHECK (partner_ekotutor_daily_limit >= 0),
  partner_soluna_daily_limit        INTEGER NOT NULL DEFAULT 3
                                    CONSTRAINT app_monetization_config_partner_soluna_check
                                    CHECK (partner_soluna_daily_limit >= 0),
  rewarded_ekotutor_amount          INTEGER NOT NULL DEFAULT 3
                                    CONSTRAINT app_monetization_config_rw_ekotutor_amt_check
                                    CHECK (rewarded_ekotutor_amount >= 0),
  rewarded_ekotutor_max_per_day     INTEGER NOT NULL DEFAULT 3
                                    CONSTRAINT app_monetization_config_rw_ekotutor_max_check
                                    CHECK (rewarded_ekotutor_max_per_day >= 0),
  rewarded_soluna_amount            INTEGER NOT NULL DEFAULT 1
                                    CONSTRAINT app_monetization_config_rw_soluna_amt_check
                                    CHECK (rewarded_soluna_amount >= 0),
  rewarded_soluna_max_per_day       INTEGER NOT NULL DEFAULT 2
                                    CONSTRAINT app_monetization_config_rw_soluna_max_check
                                    CHECK (rewarded_soluna_max_per_day >= 0),
  rewarded_streak_freeze_amount     INTEGER NOT NULL DEFAULT 1
                                    CONSTRAINT app_monetization_config_rw_freeze_amt_check
                                    CHECK (rewarded_streak_freeze_amount >= 0),
  rewarded_streak_freeze_max_per_day INTEGER NOT NULL DEFAULT 1
                                    CONSTRAINT app_monetization_config_rw_freeze_max_check
                                    CHECK (rewarded_streak_freeze_max_per_day >= 0),
  rewarded_mascot_energy_amount     INTEGER NOT NULL DEFAULT 1
                                    CONSTRAINT app_monetization_config_rw_energy_amt_check
                                    CHECK (rewarded_mascot_energy_amount >= 0),
  rewarded_mascot_energy_max_per_day INTEGER NOT NULL DEFAULT 3
                                    CONSTRAINT app_monetization_config_rw_energy_max_check
                                    CHECK (rewarded_mascot_energy_max_per_day >= 0),
  ads_enabled_android               BOOLEAN NOT NULL DEFAULT false,
  interstitial_grace_posts          INTEGER NOT NULL DEFAULT 3
                                    CONSTRAINT app_monetization_config_int_grace_check
                                    CHECK (interstitial_grace_posts >= 0),
  interstitial_every_n_posts        INTEGER NOT NULL DEFAULT 2
                                    CONSTRAINT app_monetization_config_int_every_check
                                    CHECK (interstitial_every_n_posts >= 1),
  interstitial_after_hots           BOOLEAN NOT NULL DEFAULT true,
  interstitial_cooldown_seconds     INTEGER NOT NULL DEFAULT 240
                                    CONSTRAINT app_monetization_config_int_cooldown_check
                                    CHECK (interstitial_cooldown_seconds >= 0),
  partner_interstitial_enabled      BOOLEAN NOT NULL DEFAULT false,
  partner_rewarded_enabled          BOOLEAN NOT NULL DEFAULT true,
  updated_at                        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.app_monetization_config (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS trg_app_monetization_config_updated_at ON public.app_monetization_config;
CREATE TRIGGER trg_app_monetization_config_updated_at
  BEFORE UPDATE ON public.app_monetization_config
  FOR EACH ROW
  EXECUTE FUNCTION public.monetization_set_updated_at();

ALTER TABLE public.app_monetization_config ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.app_monetization_config FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.app_monetization_config TO anon, authenticated;
GRANT ALL ON TABLE public.app_monetization_config TO service_role;

DROP POLICY IF EXISTS "app_monetization_config_select_public" ON public.app_monetization_config;
CREATE POLICY "app_monetization_config_select_public"
  ON public.app_monetization_config
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 2. Daftar sekolah mitra: public.partner_schools
CREATE TABLE IF NOT EXISTS public.partner_schools (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  city              TEXT NOT NULL DEFAULT '',
  province          TEXT NOT NULL DEFAULT '',
  npsn              TEXT NULL,
  is_active         BOOLEAN NOT NULL DEFAULT true,
  access_starts_at  TIMESTAMPTZ NULL DEFAULT NOW(),
  access_expires_at TIMESTAMPTZ NULL,
  notes             TEXT NOT NULL DEFAULT '',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partner_schools_active_expires
  ON public.partner_schools (is_active, access_expires_at);

INSERT INTO public.partner_schools (
  slug,
  name,
  city,
  province,
  is_active,
  access_starts_at,
  access_expires_at,
  notes
)
VALUES (
  'sman-24-bandung',
  'SMAN 24 Bandung',
  'Bandung',
  'Jawa Barat',
  true,
  NOW(),
  NOW() + INTERVAL '12 months',
  'Sekolah mitra perintis EkoPuncak (School Partner FUP).'
)
ON CONFLICT (slug) DO NOTHING;

DROP TRIGGER IF EXISTS trg_partner_schools_updated_at ON public.partner_schools;
CREATE TRIGGER trg_partner_schools_updated_at
  BEFORE UPDATE ON public.partner_schools
  FOR EACH ROW
  EXECUTE FUNCTION public.monetization_set_updated_at();

ALTER TABLE public.partner_schools ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.partner_schools FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.partner_schools TO authenticated;
GRANT ALL ON TABLE public.partner_schools TO service_role;

DROP POLICY IF EXISTS "partner_schools_select_authenticated" ON public.partner_schools;
CREATE POLICY "partner_schools_select_authenticated"
  ON public.partner_schools
  FOR SELECT
  TO authenticated
  USING (true);

-- 3. Daftar guru mitra terverifikasi: public.partner_school_teachers
CREATE TABLE IF NOT EXISTS public.partner_school_teachers (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_school_id UUID NOT NULL REFERENCES public.partner_schools(id) ON DELETE CASCADE,
  teacher_user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active         BOOLEAN NOT NULL DEFAULT true,
  verified_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at        TIMESTAMPTZ NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT partner_school_teachers_school_teacher_unique UNIQUE (partner_school_id, teacher_user_id)
);

CREATE INDEX IF NOT EXISTS idx_partner_school_teachers_teacher_user_id
  ON public.partner_school_teachers (teacher_user_id);

CREATE INDEX IF NOT EXISTS idx_partner_school_teachers_active_lookup
  ON public.partner_school_teachers (teacher_user_id, is_active, expires_at);

CREATE INDEX IF NOT EXISTS idx_partner_school_teachers_school_id
  ON public.partner_school_teachers (partner_school_id);

DROP TRIGGER IF EXISTS trg_partner_school_teachers_updated_at ON public.partner_school_teachers;
CREATE TRIGGER trg_partner_school_teachers_updated_at
  BEFORE UPDATE ON public.partner_school_teachers
  FOR EACH ROW
  EXECUTE FUNCTION public.monetization_set_updated_at();

ALTER TABLE public.partner_school_teachers ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.partner_school_teachers FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.partner_school_teachers TO authenticated;
GRANT ALL ON TABLE public.partner_school_teachers TO service_role;

DROP POLICY IF EXISTS "partner_school_teachers_select_own" ON public.partner_school_teachers;
CREATE POLICY "partner_school_teachers_select_own"
  ON public.partner_school_teachers
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = teacher_user_id);

-- 4. Langganan dan grant pengguna: public.user_subscriptions
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  user_id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_tier              TEXT NOT NULL DEFAULT 'free'
                         CONSTRAINT user_subscriptions_plan_tier_check
                         CHECK (plan_tier IN ('free', 'school_partner', 'pro')),
  status                 TEXT NOT NULL DEFAULT 'inactive'
                         CONSTRAINT user_subscriptions_status_check
                         CHECK (status IN ('inactive', 'active', 'grace_period', 'expired', 'cancelled')),
  billing_period         TEXT NULL
                         CONSTRAINT user_subscriptions_billing_period_check
                         CHECK (billing_period IS NULL OR billing_period IN ('monthly', 'annual', 'school_grant', 'lifetime')),
  provider               TEXT NULL
                         CONSTRAINT user_subscriptions_provider_check
                         CHECK (provider IS NULL OR provider IN ('revenuecat', 'google_play', 'app_store', 'school_partner', 'admin_grant', 'manual')),
  entitlement_id         TEXT NOT NULL DEFAULT 'ekopuncak_pro',
  partner_school_id      UUID NULL REFERENCES public.partner_schools(id) ON DELETE SET NULL,
  product_id             TEXT NULL,
  revenuecat_app_user_id TEXT NULL,
  started_at             TIMESTAMPTZ NULL,
  expires_at             TIMESTAMPTZ NULL,
  will_renew             BOOLEAN NOT NULL DEFAULT false,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_tier_status_expires
  ON public.user_subscriptions (plan_tier, status, expires_at);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_partner_school
  ON public.user_subscriptions (partner_school_id)
  WHERE partner_school_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_rc_user
  ON public.user_subscriptions (revenuecat_app_user_id)
  WHERE revenuecat_app_user_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_user_subscriptions_updated_at ON public.user_subscriptions;
CREATE TRIGGER trg_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.monetization_set_updated_at();

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.user_subscriptions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.user_subscriptions TO authenticated;
GRANT ALL ON TABLE public.user_subscriptions TO service_role;

DROP POLICY IF EXISTS "user_subscriptions_select_own" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_select_own"
  ON public.user_subscriptions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 5. Pemakaian kuota AI harian (WIB): public.daily_ai_usage
CREATE TABLE IF NOT EXISTS public.daily_ai_usage (
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date     DATE NOT NULL DEFAULT ((NOW() AT TIME ZONE 'Asia/Jakarta')::date),
  ekotutor_used  INTEGER NOT NULL DEFAULT 0
                 CONSTRAINT daily_ai_usage_ekotutor_used_check
                 CHECK (ekotutor_used >= 0),
  ekotutor_bonus INTEGER NOT NULL DEFAULT 0
                 CONSTRAINT daily_ai_usage_ekotutor_bonus_check
                 CHECK (ekotutor_bonus >= 0),
  soluna_used    INTEGER NOT NULL DEFAULT 0
                 CONSTRAINT daily_ai_usage_soluna_used_check
                 CHECK (soluna_used >= 0),
  soluna_bonus   INTEGER NOT NULL DEFAULT 0
                 CONSTRAINT daily_ai_usage_soluna_bonus_check
                 CHECK (soluna_bonus >= 0),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, usage_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_ai_usage_date
  ON public.daily_ai_usage (usage_date DESC);

DROP TRIGGER IF EXISTS trg_daily_ai_usage_updated_at ON public.daily_ai_usage;
CREATE TRIGGER trg_daily_ai_usage_updated_at
  BEFORE UPDATE ON public.daily_ai_usage
  FOR EACH ROW
  EXECUTE FUNCTION public.monetization_set_updated_at();

ALTER TABLE public.daily_ai_usage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.daily_ai_usage FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.daily_ai_usage TO authenticated;
GRANT ALL ON TABLE public.daily_ai_usage TO service_role;

DROP POLICY IF EXISTS "daily_ai_usage_select_own" ON public.daily_ai_usage;
CREATE POLICY "daily_ai_usage_select_own"
  ON public.daily_ai_usage
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 6. Log klaim rewarded video harian: public.ad_reward_claims
CREATE TABLE IF NOT EXISTS public.ad_reward_claims (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  claim_date  DATE NOT NULL DEFAULT ((NOW() AT TIME ZONE 'Asia/Jakarta')::date),
  reward_type TEXT NOT NULL
              CONSTRAINT ad_reward_claims_reward_type_check
              CHECK (reward_type IN ('ekotutor_quota', 'soluna_quota', 'streak_freeze', 'mascot_energy')),
  amount      INTEGER NOT NULL DEFAULT 1
              CONSTRAINT ad_reward_claims_amount_check
              CHECK (amount >= 1),
  platform    TEXT NOT NULL DEFAULT 'android'
              CONSTRAINT ad_reward_claims_platform_check
              CHECK (platform IN ('android', 'ios', 'web', 'desktop')),
  ad_network  TEXT NOT NULL DEFAULT 'admob',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ad_reward_claims_user_date_type
  ON public.ad_reward_claims (user_id, claim_date, reward_type);

ALTER TABLE public.ad_reward_claims ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ad_reward_claims FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.ad_reward_claims TO authenticated;
GRANT ALL ON TABLE public.ad_reward_claims TO service_role;

DROP POLICY IF EXISTS "ad_reward_claims_select_own" ON public.ad_reward_claims;
CREATE POLICY "ad_reward_claims_select_own"
  ON public.ad_reward_claims
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 7. Fungsi RPC monetisasi & kuota AI (SECURITY DEFINER + search_path = public, pg_temp)

-- 7A. Tanggal harian WIB (Asia/Jakarta, reset 00:00 WIB)
CREATE OR REPLACE FUNCTION public.get_wib_date()
RETURNS DATE
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT (NOW() AT TIME ZONE 'Asia/Jakarta')::date;
$$;

-- 7B. Resolusi Entitlement 3-Tier + Teacher dengan Prioritas Ketat:
--     1) pro aktif (ekopuncak_pro)
--     2) teacher (public.profiles.role = 'teacher')
--     3) school_partner (siswa aktif di kelas aktif milik guru mitra aktif, ATAU grant aktif)
--     4) free
CREATE OR REPLACE FUNCTION public.resolve_user_entitlement(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_wib_date DATE := public.get_wib_date();
  v_reset_at_wib TIMESTAMPTZ := ((v_wib_date + 1)::timestamp AT TIME ZONE 'Asia/Jakarta');
  v_cfg public.app_monetization_config%ROWTYPE;
  v_has_cfg BOOLEAN := false;
  v_sub public.user_subscriptions%ROWTYPE;
  v_has_sub BOOLEAN := false;
  v_profile_role TEXT := 'student';
  v_is_teacher BOOLEAN := false;
  v_is_pro_active BOOLEAN := false;
  v_has_partner BOOLEAN := false;
  v_partner_school JSONB := NULL;
  v_partner_rec RECORD;
  v_grant_school RECORD;
  v_effective_tier TEXT := 'free';
  v_usage public.daily_ai_usage%ROWTYPE;
  v_has_usage BOOLEAN := false;
  v_rw_ekotutor INTEGER := 0;
  v_rw_soluna INTEGER := 0;
  v_rw_freeze INTEGER := 0;
  v_rw_energy INTEGER := 0;
  v_cfg_json JSONB;
  v_sub_json JSONB := NULL;
  v_ekotutor_limit INTEGER;
  v_soluna_limit INTEGER;
BEGIN
  SELECT *
    INTO v_cfg
  FROM public.app_monetization_config c
  WHERE c.id = 'default'
  LIMIT 1;
  v_has_cfg := FOUND;

  IF v_has_cfg THEN
    v_cfg_json := to_jsonb(v_cfg);
  ELSE
    v_cfg_json := jsonb_build_object(
      'id', 'default',
      'currency', 'IDR',
      'monthly_price_idr', 50000,
      'annual_price_idr', 399000,
      'promo_monthly_price_idr', 35000,
      'promo_annual_price_idr', 279000,
      'promo_discount_percent', 30,
      'promo_label', 'Promo Launch 6 Bulan (-30%)',
      'promo_active', true,
      'promo_starts_at', NULL,
      'promo_ends_at', NULL,
      'quota_enforcement_enabled', true,
      'pro_paywall_enabled', true,
      'free_ekotutor_daily_limit', 5,
      'free_soluna_daily_limit', 1,
      'partner_ekotutor_daily_limit', 20,
      'partner_soluna_daily_limit', 3,
      'rewarded_ekotutor_amount', 3,
      'rewarded_ekotutor_max_per_day', 3,
      'rewarded_soluna_amount', 1,
      'rewarded_soluna_max_per_day', 2,
      'rewarded_streak_freeze_amount', 1,
      'rewarded_streak_freeze_max_per_day', 1,
      'rewarded_mascot_energy_amount', 1,
      'rewarded_mascot_energy_max_per_day', 3,
      'ads_enabled_android', false,
      'interstitial_grace_posts', 3,
      'interstitial_every_n_posts', 2,
      'interstitial_after_hots', true,
      'interstitial_cooldown_seconds', 240,
      'partner_interstitial_enabled', false,
      'partner_rewarded_enabled', true
    );
  END IF;

  IF p_user_id IS NOT NULL THEN
    -- 1. Cek langganan / grant di public.user_subscriptions
    SELECT *
      INTO v_sub
    FROM public.user_subscriptions s
    WHERE s.user_id = p_user_id
    LIMIT 1;
    v_has_sub := FOUND;

    IF v_has_sub THEN
      v_sub_json := jsonb_build_object(
        'plan_tier', v_sub.plan_tier,
        'status', v_sub.status,
        'billing_period', v_sub.billing_period,
        'provider', v_sub.provider,
        'entitlement_id', v_sub.entitlement_id,
        'partner_school_id', v_sub.partner_school_id,
        'product_id', v_sub.product_id,
        'started_at', v_sub.started_at,
        'expires_at', v_sub.expires_at,
        'will_renew', v_sub.will_renew,
        'updated_at', v_sub.updated_at
      );

      IF v_sub.plan_tier = 'pro'
         AND COALESCE(v_sub.entitlement_id, 'ekopuncak_pro') = 'ekopuncak_pro'
         AND v_sub.status IN ('active', 'grace_period')
         AND (v_sub.expires_at IS NULL OR v_sub.expires_at > v_now)
      THEN
        v_is_pro_active := true;
      END IF;
    END IF;

    -- 2. Cek peran guru pada public.profiles (schema aktual Portal Guru)
    IF to_regclass('public.profiles') IS NOT NULL THEN
      SELECT LOWER(TRIM(COALESCE(p.role, 'student')))
        INTO v_profile_role
      FROM public.profiles p
      WHERE p.id::text = p_user_id::text
      LIMIT 1;
      v_is_teacher := (COALESCE(v_profile_role, 'student') = 'teacher');
    END IF;

    -- 3A. Verifikasi anti-abuse School Partner via kelas aktif (is_archived = false)
    --     milik guru mitra aktif di partner_school_teachers & sekolah aktif belum kadaluarsa.
    --     WAJIB memakai ORDER BY ... LIMIT 1 agar aman bila siswa berada di 2+ kelas mitra.
    IF to_regclass('public.classes') IS NOT NULL AND to_regclass('public.class_members') IS NOT NULL THEN
      SELECT
        ps.id AS school_id,
        ps.slug AS school_slug,
        ps.name AS school_name,
        ps.city AS school_city,
        CASE
          WHEN ps.access_expires_at IS NULL THEN pst.expires_at
          WHEN pst.expires_at IS NULL THEN ps.access_expires_at
          ELSE LEAST(ps.access_expires_at, pst.expires_at)
        END AS school_expires_at,
        c.id AS class_id,
        c.name AS class_name
        INTO v_partner_rec
      FROM public.class_members cm
      JOIN public.classes c
        ON c.id = cm.class_id
      JOIN public.partner_school_teachers pst
        ON pst.teacher_user_id::text = c.teacher_id::text
      JOIN public.partner_schools ps
        ON ps.id = pst.partner_school_id
      WHERE cm.student_id::text = p_user_id::text
        AND COALESCE(c.is_archived, false) = false
        AND pst.is_active = true
        AND (pst.expires_at IS NULL OR pst.expires_at > v_now)
        AND ps.is_active = true
        AND (ps.access_starts_at IS NULL OR ps.access_starts_at <= v_now)
        AND (ps.access_expires_at IS NULL OR ps.access_expires_at > v_now)
      ORDER BY
        ps.access_expires_at DESC NULLS FIRST,
        cm.joined_at ASC,
        c.created_at ASC,
        ps.id ASC
      LIMIT 1;

      IF FOUND THEN
        v_has_partner := true;
        v_partner_school := jsonb_build_object(
          'id', v_partner_rec.school_id,
          'slug', v_partner_rec.school_slug,
          'name', v_partner_rec.school_name,
          'city', v_partner_rec.school_city,
          'access_expires_at', v_partner_rec.school_expires_at,
          'verification_source', 'class_membership',
          'class_id', v_partner_rec.class_id,
          'class_name', v_partner_rec.class_name
        );
      END IF;
    END IF;

    -- 3B. Fallback grant aktif School Partner di public.user_subscriptions
    IF NOT v_has_partner
       AND v_has_sub
       AND v_sub.plan_tier = 'school_partner'
       AND v_sub.status IN ('active', 'grace_period')
       AND (v_sub.expires_at IS NULL OR v_sub.expires_at > v_now)
    THEN
      IF v_sub.partner_school_id IS NOT NULL THEN
        SELECT
          ps.id AS school_id,
          ps.slug AS school_slug,
          ps.name AS school_name,
          ps.city AS school_city,
          ps.access_expires_at AS school_expires_at
          INTO v_grant_school
        FROM public.partner_schools ps
        WHERE ps.id = v_sub.partner_school_id
          AND ps.is_active = true
          AND (ps.access_starts_at IS NULL OR ps.access_starts_at <= v_now)
          AND (ps.access_expires_at IS NULL OR ps.access_expires_at > v_now)
        LIMIT 1;

        IF FOUND THEN
          v_has_partner := true;
          v_partner_school := jsonb_build_object(
            'id', v_grant_school.school_id,
            'slug', v_grant_school.school_slug,
            'name', v_grant_school.school_name,
            'city', v_grant_school.school_city,
            'access_expires_at', CASE
              WHEN v_sub.expires_at IS NULL THEN v_grant_school.school_expires_at
              WHEN v_grant_school.school_expires_at IS NULL THEN v_sub.expires_at
              ELSE LEAST(v_sub.expires_at, v_grant_school.school_expires_at)
            END,
            'verification_source', 'subscription_grant',
            'class_id', NULL,
            'class_name', NULL
          );
        END IF;
      ELSE
        v_has_partner := true;
        v_partner_school := jsonb_build_object(
          'id', NULL,
          'slug', NULL,
          'name', 'Sekolah Mitra EkoPuncak',
          'city', '',
          'access_expires_at', v_sub.expires_at,
          'verification_source', 'subscription_grant',
          'class_id', NULL,
          'class_name', NULL
        );
      END IF;
    END IF;

    -- 3C. Informasi sekolah mitra untuk akun guru mitra sendiri (tanpa menurunkan tier teacher)
    IF v_is_teacher AND v_partner_school IS NULL THEN
      SELECT
        ps.id AS school_id,
        ps.slug AS school_slug,
        ps.name AS school_name,
        ps.city AS school_city,
        ps.access_expires_at AS school_expires_at
        INTO v_grant_school
      FROM public.partner_school_teachers pst
      JOIN public.partner_schools ps
        ON ps.id = pst.partner_school_id
      WHERE pst.teacher_user_id = p_user_id
        AND pst.is_active = true
        AND (pst.expires_at IS NULL OR pst.expires_at > v_now)
        AND ps.is_active = true
        AND (ps.access_starts_at IS NULL OR ps.access_starts_at <= v_now)
        AND (ps.access_expires_at IS NULL OR ps.access_expires_at > v_now)
      ORDER BY ps.access_expires_at DESC NULLS FIRST, pst.verified_at ASC, ps.id ASC
      LIMIT 1;

      IF FOUND THEN
        v_partner_school := jsonb_build_object(
          'id', v_grant_school.school_id,
          'slug', v_grant_school.school_slug,
          'name', v_grant_school.school_name,
          'city', v_grant_school.school_city,
          'access_expires_at', v_grant_school.school_expires_at,
          'verification_source', 'partner_teacher',
          'class_id', NULL,
          'class_name', NULL
        );
      END IF;
    END IF;

    -- 4. Ambil pemakaian AI & klaim rewarded hari ini (WIB)
    SELECT *
      INTO v_usage
    FROM public.daily_ai_usage u
    WHERE u.user_id = p_user_id
      AND u.usage_date = v_wib_date
    LIMIT 1;
    v_has_usage := FOUND;

    SELECT
      COUNT(*) FILTER (WHERE rc.reward_type = 'ekotutor_quota'),
      COUNT(*) FILTER (WHERE rc.reward_type = 'soluna_quota'),
      COUNT(*) FILTER (WHERE rc.reward_type = 'streak_freeze'),
      COUNT(*) FILTER (WHERE rc.reward_type = 'mascot_energy')
      INTO v_rw_ekotutor, v_rw_soluna, v_rw_freeze, v_rw_energy
    FROM public.ad_reward_claims rc
    WHERE rc.user_id = p_user_id
      AND rc.claim_date = v_wib_date;
  END IF;

  -- Prioritas ketat: pro aktif -> teacher -> school_partner -> free
  IF v_is_pro_active THEN
    v_effective_tier := 'pro';
  ELSIF v_is_teacher THEN
    v_effective_tier := 'teacher';
  ELSIF v_has_partner THEN
    v_effective_tier := 'school_partner';
  ELSE
    v_effective_tier := 'free';
  END IF;

  IF v_effective_tier IN ('pro', 'teacher') THEN
    v_ekotutor_limit := NULL;
    v_soluna_limit := NULL;
  ELSIF v_effective_tier = 'school_partner' THEN
    v_ekotutor_limit := COALESCE((v_cfg_json->>'partner_ekotutor_daily_limit')::integer, 20);
    v_soluna_limit := COALESCE((v_cfg_json->>'partner_soluna_daily_limit')::integer, 3);
  ELSE
    v_ekotutor_limit := COALESCE((v_cfg_json->>'free_ekotutor_daily_limit')::integer, 5);
    v_soluna_limit := COALESCE((v_cfg_json->>'free_soluna_daily_limit')::integer, 1);
  END IF;

  RETURN jsonb_build_object(
    'user_id', p_user_id,
    'effective_tier', v_effective_tier,
    'is_pro', (v_effective_tier = 'pro'),
    'is_school_partner', (v_effective_tier = 'school_partner'),
    'is_teacher', v_is_teacher,
    'has_premium_access', (v_effective_tier IN ('pro', 'school_partner', 'teacher')),
    'is_unlimited_ai', (v_effective_tier IN ('pro', 'teacher')),
    'ekotutor_base_limit', v_ekotutor_limit,
    'soluna_base_limit', v_soluna_limit,
    'partner_school', v_partner_school,
    'subscription', v_sub_json,
    'usage_date', v_wib_date,
    'reset_at_wib', v_reset_at_wib,
    'usage', jsonb_build_object(
      'ekotutor_used', CASE WHEN v_has_usage THEN v_usage.ekotutor_used ELSE 0 END,
      'ekotutor_bonus', CASE WHEN v_has_usage THEN v_usage.ekotutor_bonus ELSE 0 END,
      'soluna_used', CASE WHEN v_has_usage THEN v_usage.soluna_used ELSE 0 END,
      'soluna_bonus', CASE WHEN v_has_usage THEN v_usage.soluna_bonus ELSE 0 END
    ),
    'reward_claims_today', jsonb_build_object(
      'ekotutor_quota', COALESCE(v_rw_ekotutor, 0),
      'soluna_quota', COALESCE(v_rw_soluna, 0),
      'streak_freeze', COALESCE(v_rw_freeze, 0),
      'mascot_energy', COALESCE(v_rw_energy, 0)
    ),
    'config', v_cfg_json,
    'server_time_utc', v_now
  );
END;
$$;

-- 7C. Konsumsi Kuota AI Atomik (Anti Race-Condition Paralel)
CREATE OR REPLACE FUNCTION public.consume_ai_quota(
  p_user_id UUID,
  p_feature TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_feature TEXT := LOWER(TRIM(COALESCE(p_feature, '')));
  v_usage_date DATE := public.get_wib_date();
  v_reset_at_wib TIMESTAMPTZ := ((v_usage_date + 1)::timestamp AT TIME ZONE 'Asia/Jakarta');
  v_entitlement JSONB;
  v_effective_tier TEXT;
  v_enforcement_enabled BOOLEAN := true;
  v_ads_enabled_android BOOLEAN := false;
  v_partner_rewarded_enabled BOOLEAN := true;
  v_base_limit INTEGER;
  v_used INTEGER := 0;
  v_bonus INTEGER := 0;
  v_remaining INTEGER := 0;
  v_allowed BOOLEAN := false;
  v_consumed BOOLEAN := false;
  v_rw_claims_used INTEGER := 0;
  v_rw_claims_max INTEGER := 0;
  v_rewarded_allowed BOOLEAN := false;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'USER_ID_REQUIRED: p_user_id wajib diisi.'
      USING ERRCODE = '22023';
  END IF;

  IF v_feature NOT IN ('ekotutor', 'soluna') THEN
    RAISE EXCEPTION 'INVALID_FEATURE: p_feature harus ekotutor atau soluna.'
      USING ERRCODE = '22023';
  END IF;

  v_entitlement := public.resolve_user_entitlement(p_user_id);
  v_effective_tier := COALESCE(v_entitlement->>'effective_tier', 'free');
  v_enforcement_enabled := COALESCE((v_entitlement->'config'->>'quota_enforcement_enabled')::boolean, true);
  v_ads_enabled_android := COALESCE((v_entitlement->'config'->>'ads_enabled_android')::boolean, false);
  v_partner_rewarded_enabled := COALESCE((v_entitlement->'config'->>'partner_rewarded_enabled')::boolean, true);

  IF v_feature = 'ekotutor' THEN
    v_used := COALESCE((v_entitlement->'usage'->>'ekotutor_used')::integer, 0);
    v_bonus := COALESCE((v_entitlement->'usage'->>'ekotutor_bonus')::integer, 0);
    v_rw_claims_used := COALESCE((v_entitlement->'reward_claims_today'->>'ekotutor_quota')::integer, 0);
    v_rw_claims_max := COALESCE((v_entitlement->'config'->>'rewarded_ekotutor_max_per_day')::integer, 3);
  ELSE
    v_used := COALESCE((v_entitlement->'usage'->>'soluna_used')::integer, 0);
    v_bonus := COALESCE((v_entitlement->'usage'->>'soluna_bonus')::integer, 0);
    v_rw_claims_used := COALESCE((v_entitlement->'reward_claims_today'->>'soluna_quota')::integer, 0);
    v_rw_claims_max := COALESCE((v_entitlement->'config'->>'rewarded_soluna_max_per_day')::integer, 2);
  END IF;

  -- Jalur Pro, Teacher, atau saat quota_enforcement_enabled = false
  IF v_effective_tier IN ('pro', 'teacher') OR NOT v_enforcement_enabled THEN
    v_base_limit := CASE
      WHEN v_effective_tier IN ('pro', 'teacher') THEN NULL
      WHEN v_feature = 'ekotutor' AND v_effective_tier = 'school_partner'
        THEN COALESCE((v_entitlement->'config'->>'partner_ekotutor_daily_limit')::integer, 20)
      WHEN v_feature = 'ekotutor'
        THEN COALESCE((v_entitlement->'config'->>'free_ekotutor_daily_limit')::integer, 5)
      WHEN v_effective_tier = 'school_partner'
        THEN COALESCE((v_entitlement->'config'->>'partner_soluna_daily_limit')::integer, 3)
      ELSE COALESCE((v_entitlement->'config'->>'free_soluna_daily_limit')::integer, 1)
    END;

    RETURN jsonb_build_object(
      'allowed', true,
      'consumed', false,
      'unlimited', (v_effective_tier IN ('pro', 'teacher')),
      'enforcement_enabled', v_enforcement_enabled,
      'effective_tier', v_effective_tier,
      'feature', v_feature,
      'used', v_used,
      'base_limit', v_base_limit,
      'bonus', v_bonus,
      'remaining', CASE WHEN v_base_limit IS NULL THEN NULL ELSE GREATEST((v_base_limit + v_bonus) - v_used, 0) END,
      'usage_date', v_usage_date,
      'reset_at_wib', v_reset_at_wib,
      'rewarded_allowed', false,
      'ads_enabled_android', v_ads_enabled_android
    );
  END IF;

  -- Tentukan batas dasar untuk free / school_partner
  IF v_feature = 'ekotutor' THEN
    v_base_limit := CASE
      WHEN v_effective_tier = 'school_partner'
        THEN COALESCE((v_entitlement->'config'->>'partner_ekotutor_daily_limit')::integer, 20)
      ELSE COALESCE((v_entitlement->'config'->>'free_ekotutor_daily_limit')::integer, 5)
    END;
  ELSE
    v_base_limit := CASE
      WHEN v_effective_tier = 'school_partner'
        THEN COALESCE((v_entitlement->'config'->>'partner_soluna_daily_limit')::integer, 3)
      ELSE COALESCE((v_entitlement->'config'->>'free_soluna_daily_limit')::integer, 1)
    END;
  END IF;

  -- Pastikan baris pemakaian harian WIB tersedia secara aman
  INSERT INTO public.daily_ai_usage (user_id, usage_date)
  VALUES (p_user_id, v_usage_date)
  ON CONFLICT (user_id, usage_date) DO NOTHING;

  -- SATU atomic UPDATE bersyarat agar dua request paralel tidak dapat menembus kuota
  IF v_feature = 'ekotutor' THEN
    UPDATE public.daily_ai_usage
       SET ekotutor_used = ekotutor_used + 1,
           updated_at = NOW()
     WHERE user_id = p_user_id
       AND usage_date = v_usage_date
       AND ekotutor_used < (v_base_limit + ekotutor_bonus)
    RETURNING ekotutor_used, ekotutor_bonus
      INTO v_used, v_bonus;
  ELSE
    UPDATE public.daily_ai_usage
       SET soluna_used = soluna_used + 1,
           updated_at = NOW()
     WHERE user_id = p_user_id
       AND usage_date = v_usage_date
       AND soluna_used < (v_base_limit + soluna_bonus)
    RETURNING soluna_used, soluna_bonus
      INTO v_used, v_bonus;
  END IF;

  IF FOUND THEN
    v_allowed := true;
    v_consumed := true;
    v_remaining := GREATEST((v_base_limit + COALESCE(v_bonus, 0)) - COALESCE(v_used, 0), 0);
  ELSE
    v_allowed := false;
    v_consumed := false;
    v_remaining := 0;

    IF v_feature = 'ekotutor' THEN
      SELECT u.ekotutor_used, u.ekotutor_bonus
        INTO v_used, v_bonus
      FROM public.daily_ai_usage u
      WHERE u.user_id = p_user_id
        AND u.usage_date = v_usage_date
      LIMIT 1;
    ELSE
      SELECT u.soluna_used, u.soluna_bonus
        INTO v_used, v_bonus
      FROM public.daily_ai_usage u
      WHERE u.user_id = p_user_id
        AND u.usage_date = v_usage_date
      LIMIT 1;
    END IF;
  END IF;

  v_rewarded_allowed := (
    (v_effective_tier = 'free' OR (v_effective_tier = 'school_partner' AND v_partner_rewarded_enabled))
    AND v_rw_claims_used < v_rw_claims_max
  );

  RETURN jsonb_build_object(
    'allowed', v_allowed,
    'consumed', v_consumed,
    'unlimited', false,
    'enforcement_enabled', v_enforcement_enabled,
    'effective_tier', v_effective_tier,
    'feature', v_feature,
    'used', COALESCE(v_used, 0),
    'base_limit', v_base_limit,
    'bonus', COALESCE(v_bonus, 0),
    'total_limit', v_base_limit + COALESCE(v_bonus, 0),
    'remaining', v_remaining,
    'usage_date', v_usage_date,
    'reset_at_wib', v_reset_at_wib,
    'rewarded_allowed', v_rewarded_allowed,
    'rewarded_claims_used', v_rw_claims_used,
    'rewarded_claims_max', v_rw_claims_max,
    'ads_enabled_android', v_ads_enabled_android
  );
END;
$$;

-- 7D. Refund Atomik Kuota AI bila Upstream AI Gagal Sebelum Respons Terbentuk
CREATE OR REPLACE FUNCTION public.refund_ai_quota(
  p_user_id UUID,
  p_feature TEXT,
  p_usage_date DATE DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_feature TEXT := LOWER(TRIM(COALESCE(p_feature, '')));
  v_target_date DATE := COALESCE(p_usage_date, public.get_wib_date());
  v_used INTEGER := 0;
  v_bonus INTEGER := 0;
  v_refunded BOOLEAN := false;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'USER_ID_REQUIRED: p_user_id wajib diisi.'
      USING ERRCODE = '22023';
  END IF;

  IF v_feature NOT IN ('ekotutor', 'soluna') THEN
    RAISE EXCEPTION 'INVALID_FEATURE: p_feature harus ekotutor atau soluna.'
      USING ERRCODE = '22023';
  END IF;

  IF v_feature = 'ekotutor' THEN
    UPDATE public.daily_ai_usage
       SET ekotutor_used = GREATEST(ekotutor_used - 1, 0),
           updated_at = NOW()
     WHERE user_id = p_user_id
       AND usage_date = v_target_date
    RETURNING ekotutor_used, ekotutor_bonus
      INTO v_used, v_bonus;
    v_refunded := FOUND;
  ELSE
    UPDATE public.daily_ai_usage
       SET soluna_used = GREATEST(soluna_used - 1, 0),
           updated_at = NOW()
     WHERE user_id = p_user_id
       AND usage_date = v_target_date
    RETURNING soluna_used, soluna_bonus
      INTO v_used, v_bonus;
    v_refunded := FOUND;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'refunded', v_refunded,
    'user_id', p_user_id,
    'feature', v_feature,
    'usage_date', v_target_date,
    'used', COALESCE(v_used, 0),
    'bonus', COALESCE(v_bonus, 0)
  );
END;
$$;

-- 8. Batasi eksekusi RPC hanya untuk service_role
REVOKE ALL ON FUNCTION public.monetization_set_updated_at() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.monetization_set_updated_at() TO service_role;

REVOKE ALL ON FUNCTION public.get_wib_date() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_wib_date() TO service_role;

REVOKE ALL ON FUNCTION public.resolve_user_entitlement(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_user_entitlement(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.consume_ai_quota(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_quota(UUID, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.refund_ai_quota(UUID, TEXT, DATE) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_ai_quota(UUID, TEXT, DATE) TO service_role;

-- Segarkan schema cache PostgREST agar tabel & RPC baru langsung tersedia
NOTIFY pgrst, 'reload schema';
