-- EkoPuncak v1.6.0: Rewarded Ads Anti-Farming & RPC Atomik claim_ad_reward
-- Idempotent migration (bergantung pada 20261226_monetization_foundation_v160.sql).
-- Menggunakan tabel:
--   - public.app_monetization_config (id = 'default')
--   - public.daily_ai_usage (ekotutor_bonus, soluna_bonus)
--   - public.ad_reward_claims (claim_date, reward_type, amount, platform, ad_network, created_at)

-- 1. Kolom idempotensi & index anti-farming pada public.ad_reward_claims
ALTER TABLE public.ad_reward_claims
  ADD COLUMN IF NOT EXISTS claim_id TEXT NULL;

-- Unique index parsial untuk idempotensi per-user (mengizinkan baris legacy dengan claim_id NULL)
CREATE UNIQUE INDEX IF NOT EXISTS uq_ad_reward_claims_user_claim_id
  ON public.ad_reward_claims (user_id, claim_id)
  WHERE claim_id IS NOT NULL;

-- Index komposit batas harian WIB
CREATE INDEX IF NOT EXISTS idx_ad_reward_claims_user_date_type
  ON public.ad_reward_claims (user_id, claim_date, reward_type);

-- Index cepat untuk pengecekan cooldown anti-bot 15 detik per-user
CREATE INDEX IF NOT EXISTS idx_ad_reward_claims_user_created_at
  ON public.ad_reward_claims (user_id, created_at DESC);

-- Pertahankan RLS ketat: authenticated hanya boleh SELECT baris sendiri; mutasi service_role only
ALTER TABLE public.ad_reward_claims ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.ad_reward_claims FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.ad_reward_claims TO authenticated;
GRANT ALL ON TABLE public.ad_reward_claims TO service_role;

DROP POLICY IF EXISTS "ad_reward_claims_insert_own" ON public.ad_reward_claims;
DROP POLICY IF EXISTS "ad_reward_claims_update_own" ON public.ad_reward_claims;
DROP POLICY IF EXISTS "ad_reward_claims_delete_own" ON public.ad_reward_claims;

-- 2. RPC atomik klaim reward harian: public.claim_ad_reward(...)
-- Menggunakan pg_advisory_xact_lock per-user untuk idempotensi claim_id, cooldown 15 detik, dan batas harian WIB.
CREATE OR REPLACE FUNCTION public.claim_ad_reward(
  p_user_id UUID,
  p_reward_type TEXT,
  p_claim_id TEXT,
  p_platform TEXT DEFAULT 'android'
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_wib_date DATE := public.get_wib_date();
  v_reward_type TEXT := LOWER(TRIM(COALESCE(p_reward_type, '')));
  v_claim_id TEXT := TRIM(COALESCE(p_claim_id, ''));
  v_platform TEXT := LOWER(TRIM(COALESCE(p_platform, '')));
  v_user_exists BOOLEAN := false;
  v_entitlement JSONB;
  v_effective_tier TEXT := 'free';
  v_cfg_json JSONB;
  v_ads_enabled_android BOOLEAN := false;
  v_partner_rewarded_enabled BOOLEAN := true;
  v_existing_claim public.ad_reward_claims%ROWTYPE;
  v_last_claim_at TIMESTAMPTZ;
  v_elapsed_sec NUMERIC;
  v_retry_after INTEGER := 0;
  v_amount INTEGER := 1;
  v_max_per_day INTEGER := 1;
  v_used_today INTEGER := 0;
  v_applied_in_db BOOLEAN := false;
  v_cooldown_seconds CONSTANT INTEGER := 15;
BEGIN
  -- 1. Validasi input dasar
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'USER_NOT_FOUND'
    );
  END IF;

  SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id = p_user_id)
    INTO v_user_exists;
  IF NOT v_user_exists THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'USER_NOT_FOUND'
    );
  END IF;

  IF v_platform <> 'android' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'UNSUPPORTED_PLATFORM'
    );
  END IF;

  IF v_reward_type NOT IN ('ekotutor_quota', 'soluna_quota', 'streak_freeze', 'mascot_energy') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_REWARD_TYPE'
    );
  END IF;

  IF char_length(v_claim_id) < 8
     OR char_length(v_claim_id) > 128
     OR v_claim_id !~ '^[A-Za-z0-9:_-]+$'
  THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'INVALID_CLAIM_ID'
    );
  END IF;

  -- Kunci transaksi per-user agar request paralel tidak dapat menembus cooldown maupun batas harian
  PERFORM pg_advisory_xact_lock(hashtextextended('claim_ad_reward:' || p_user_id::text, 0));

  -- Resolusi entitlement & konfigurasi aktif dari resolve_user_entitlement
  v_entitlement := public.resolve_user_entitlement(p_user_id);
  v_effective_tier := COALESCE(v_entitlement->>'effective_tier', 'free');
  v_cfg_json := COALESCE(v_entitlement->'config', '{}'::jsonb);
  v_ads_enabled_android := COALESCE((v_cfg_json->>'ads_enabled_android')::boolean, false);
  v_partner_rewarded_enabled := COALESCE((v_cfg_json->>'partner_rewarded_enabled')::boolean, true);

  -- Baca nominal hadiah & batas harian WIB dari public.app_monetization_config (dengan fallback resmi)
  IF v_reward_type = 'ekotutor_quota' THEN
    v_amount := COALESCE((v_cfg_json->>'rewarded_ekotutor_amount')::integer, 3);
    v_max_per_day := COALESCE((v_cfg_json->>'rewarded_ekotutor_max_per_day')::integer, 3);
  ELSIF v_reward_type = 'soluna_quota' THEN
    v_amount := COALESCE((v_cfg_json->>'rewarded_soluna_amount')::integer, 1);
    v_max_per_day := COALESCE((v_cfg_json->>'rewarded_soluna_max_per_day')::integer, 2);
  ELSIF v_reward_type = 'streak_freeze' THEN
    v_amount := COALESCE((v_cfg_json->>'rewarded_streak_freeze_amount')::integer, 1);
    v_max_per_day := COALESCE((v_cfg_json->>'rewarded_streak_freeze_max_per_day')::integer, 1);
  ELSE
    v_amount := COALESCE((v_cfg_json->>'rewarded_mascot_energy_amount')::integer, 1);
    v_max_per_day := COALESCE((v_cfg_json->>'rewarded_mascot_energy_max_per_day')::integer, 3);
  END IF;

  -- 2. Idempotensi claim_id (dievaluasi SEBELUM saklar, cooldown, & batas harian agar retry aman)
  SELECT *
    INTO v_existing_claim
  FROM public.ad_reward_claims rc
  WHERE rc.user_id = p_user_id
    AND rc.claim_id = v_claim_id
  LIMIT 1;

  IF FOUND THEN
    IF v_existing_claim.reward_type <> v_reward_type THEN
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'CLAIM_ID_CONFLICT'
      );
    END IF;

    SELECT COUNT(*)::integer
      INTO v_used_today
    FROM public.ad_reward_claims rc
    WHERE rc.user_id = p_user_id
      AND rc.claim_date = v_existing_claim.claim_date
      AND rc.reward_type = v_existing_claim.reward_type;

    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'claimId', v_claim_id,
      'rewardType', v_existing_claim.reward_type,
      'grantedAmount', v_existing_claim.amount,
      'appliedInDb', (v_existing_claim.reward_type IN ('ekotutor_quota', 'soluna_quota')),
      'usedToday', COALESCE(v_used_today, 0),
      'maxPerDay', v_max_per_day,
      'remainingClaimsToday', GREATEST(v_max_per_day - COALESCE(v_used_today, 0), 0),
      'usageDateWib', v_existing_claim.claim_date
    );
  END IF;

  -- 3. Cek saklar global & kebijakan tier (100% konsisten dengan adsPolicy GET /api/monetization)
  IF NOT v_ads_enabled_android THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'ADS_DISABLED'
    );
  END IF;

  IF v_effective_tier IN ('pro', 'teacher') THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'AD_FREE_TIER'
    );
  END IF;

  IF v_effective_tier = 'school_partner' AND NOT v_partner_rewarded_enabled THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'ADS_DISABLED'
    );
  END IF;

  IF v_amount < 1 OR v_max_per_day < 1 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'ADS_DISABLED'
    );
  END IF;

  -- 4. Cooldown anti-bot 15 detik antar klaim per-user
  SELECT MAX(rc.created_at)
    INTO v_last_claim_at
  FROM public.ad_reward_claims rc
  WHERE rc.user_id = p_user_id;

  IF v_last_claim_at IS NOT NULL THEN
    v_elapsed_sec := EXTRACT(EPOCH FROM (v_now - v_last_claim_at));
    IF v_elapsed_sec < v_cooldown_seconds THEN
      v_retry_after := GREATEST(1, CEIL(v_cooldown_seconds - v_elapsed_sec)::integer);
      RETURN jsonb_build_object(
        'ok', false,
        'code', 'REWARD_COOLDOWN',
        'retryAfterSeconds', v_retry_after
      );
    END IF;
  END IF;

  -- 5. Cek batas harian WIB
  SELECT COUNT(*)::integer
    INTO v_used_today
  FROM public.ad_reward_claims rc
  WHERE rc.user_id = p_user_id
    AND rc.claim_date = v_wib_date
    AND rc.reward_type = v_reward_type;

  IF COALESCE(v_used_today, 0) >= v_max_per_day THEN
    RETURN jsonb_build_object(
      'ok', false,
      'code', 'REWARD_DAILY_LIMIT_REACHED',
      'usedToday', COALESCE(v_used_today, 0),
      'maxPerDay', v_max_per_day,
      'usageDateWib', v_wib_date
    );
  END IF;

  -- 6. Pencairan atomik: catat klaim + terapkan bonus ke public.daily_ai_usage untuk kuota AI
  INSERT INTO public.ad_reward_claims (
    user_id,
    claim_date,
    reward_type,
    amount,
    platform,
    ad_network,
    claim_id,
    created_at
  )
  VALUES (
    p_user_id,
    v_wib_date,
    v_reward_type,
    v_amount,
    v_platform,
    'admob',
    v_claim_id,
    v_now
  );

  IF v_reward_type = 'ekotutor_quota' THEN
    INSERT INTO public.daily_ai_usage (user_id, usage_date, ekotutor_bonus, updated_at)
    VALUES (p_user_id, v_wib_date, v_amount, v_now)
    ON CONFLICT (user_id, usage_date) DO UPDATE
    SET ekotutor_bonus = public.daily_ai_usage.ekotutor_bonus + EXCLUDED.ekotutor_bonus,
        updated_at     = v_now;
    v_applied_in_db := true;
  ELSIF v_reward_type = 'soluna_quota' THEN
    INSERT INTO public.daily_ai_usage (user_id, usage_date, soluna_bonus, updated_at)
    VALUES (p_user_id, v_wib_date, v_amount, v_now)
    ON CONFLICT (user_id, usage_date) DO UPDATE
    SET soluna_bonus = public.daily_ai_usage.soluna_bonus + EXCLUDED.soluna_bonus,
        updated_at   = v_now;
    v_applied_in_db := true;
  ELSE
    -- streak_freeze dan mascot_energy tidak memiliki kolom numerik terpisah di skema DB;
    -- klien Mobile menerapkan grantedAmount tepat 1x saat duplicate = false.
    v_applied_in_db := false;
  END IF;

  v_used_today := COALESCE(v_used_today, 0) + 1;

  -- 7. Kembalikan payload terstruktur
  RETURN jsonb_build_object(
    'ok', true,
    'duplicate', false,
    'claimId', v_claim_id,
    'rewardType', v_reward_type,
    'grantedAmount', v_amount,
    'appliedInDb', v_applied_in_db,
    'usedToday', v_used_today,
    'maxPerDay', v_max_per_day,
    'remainingClaimsToday', GREATEST(v_max_per_day - v_used_today, 0),
    'usageDateWib', v_wib_date
  );
END;
$$;

-- 3. Batasi eksekusi RPC hanya untuk service_role
REVOKE ALL ON FUNCTION public.claim_ad_reward(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_ad_reward(UUID, TEXT, TEXT, TEXT) TO service_role;

-- Segarkan schema cache PostgREST agar kolom claim_id & RPC baru langsung tersedia
NOTIFY pgrst, 'reload schema';
