-- EkoPuncak v1.6.0: Webhook RevenueCat Idempoten & Sinkronisasi Subscription Server-Side
-- Idempotent migration (bergantung pada 20261226_monetization_foundation_v160.sql).

-- 1. Kolom pelacakan webhook pada public.user_subscriptions
ALTER TABLE public.user_subscriptions
  ADD COLUMN IF NOT EXISTS last_event_timestamp_ms BIGINT NULL;

ALTER TABLE public.user_subscriptions
  ADD COLUMN IF NOT EXISTS environment TEXT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_subscriptions_environment_check'
      AND conrelid = 'public.user_subscriptions'::regclass
  ) THEN
    ALTER TABLE public.user_subscriptions
      ADD CONSTRAINT user_subscriptions_environment_check
      CHECK (environment IS NULL OR environment IN ('PRODUCTION', 'SANDBOX'));
  END IF;
END;
$$;

-- 2. Tabel audit & idempotensi webhook: public.revenuecat_webhook_events
CREATE TABLE IF NOT EXISTS public.revenuecat_webhook_events (
  event_id           TEXT PRIMARY KEY,
  event_type         TEXT NOT NULL,
  app_user_id        TEXT NULL,
  resolved_user_id   UUID NULL,
  environment        TEXT NULL
                     CONSTRAINT revenuecat_webhook_events_environment_check
                     CHECK (environment IS NULL OR environment IN ('PRODUCTION', 'SANDBOX')),
  product_id         TEXT NULL,
  entitlement_ids    JSONB NULL,
  event_timestamp_ms BIGINT NULL,
  processing_status  TEXT NOT NULL
                     CONSTRAINT revenuecat_webhook_events_status_check
                     CHECK (processing_status IN ('processed', 'ignored', 'failed')),
  note               TEXT NULL,
  payload            JSONB NULL,
  processed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rc_webhook_events_user_processed
  ON public.revenuecat_webhook_events (resolved_user_id, processed_at DESC);

CREATE INDEX IF NOT EXISTS idx_rc_webhook_events_type_processed
  ON public.revenuecat_webhook_events (event_type, processed_at DESC);

-- RLS KETAT: tidak ada akses untuk anon maupun authenticated (service_role only)
ALTER TABLE public.revenuecat_webhook_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.revenuecat_webhook_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.revenuecat_webhook_events TO service_role;

DROP POLICY IF EXISTS "revenuecat_webhook_events_select_public" ON public.revenuecat_webhook_events;
DROP POLICY IF EXISTS "revenuecat_webhook_events_select_own" ON public.revenuecat_webhook_events;

-- 3. RPC atomik pemrosesan webhook RevenueCat: public.process_revenuecat_webhook_event(...)
-- Menjaga idempotensi event_id, transfer akun, proteksi out-of-order, dan grant manual/mitra sekolah.
CREATE OR REPLACE FUNCTION public.process_revenuecat_webhook_event(
  p_event_id TEXT,
  p_event_type TEXT,
  p_app_user_id TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_transfer_from_user_id UUID DEFAULT NULL,
  p_transfer_to_user_id UUID DEFAULT NULL,
  p_environment TEXT DEFAULT NULL,
  p_entitlement_id TEXT DEFAULT 'ekopuncak_pro',
  p_entitlement_ids JSONB DEFAULT NULL,
  p_product_id TEXT DEFAULT NULL,
  p_billing_period TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_started_at TIMESTAMPTZ DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_will_renew BOOLEAN DEFAULT false,
  p_event_timestamp_ms BIGINT DEFAULT NULL,
  p_action TEXT DEFAULT 'upsert',
  p_ignore_reason TEXT DEFAULT NULL,
  p_payload JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_event_id TEXT := NULLIF(TRIM(COALESCE(p_event_id, '')), '');
  v_event_type TEXT := UPPER(NULLIF(TRIM(COALESCE(p_event_type, '')), ''));
  v_action TEXT := LOWER(TRIM(COALESCE(p_action, 'upsert')));
  v_env TEXT := UPPER(NULLIF(TRIM(COALESCE(p_environment, '')), ''));
  v_entitlement_id TEXT := COALESCE(NULLIF(TRIM(COALESCE(p_entitlement_id, '')), ''), 'ekopuncak_pro');
  v_billing_raw TEXT := LOWER(NULLIF(TRIM(COALESCE(p_billing_period, '')), ''));
  v_billing TEXT := NULL;
  v_status TEXT := LOWER(NULLIF(TRIM(COALESCE(p_status, '')), ''));
  v_event_ts BIGINT := COALESCE(p_event_timestamp_ms, (EXTRACT(EPOCH FROM v_now) * 1000)::BIGINT);
  v_resolved_uid UUID := CASE WHEN v_action = 'transfer' THEN p_transfer_to_user_id ELSE p_user_id END;
  v_user_exists BOOLEAN := false;
  v_existing public.user_subscriptions%ROWTYPE;
  v_has_existing BOOLEAN := false;
  v_from_sub public.user_subscriptions%ROWTYPE;
  v_has_from_sub BOOLEAN := false;
  v_to_sub public.user_subscriptions%ROWTYPE;
  v_has_to_sub BOOLEAN := false;
BEGIN
  IF v_event_id IS NULL THEN
    RAISE EXCEPTION 'EVENT_ID_REQUIRED: p_event_id wajib diisi.'
      USING ERRCODE = '22023';
  END IF;

  IF v_event_type IS NULL THEN
    RAISE EXCEPTION 'EVENT_TYPE_REQUIRED: p_event_type wajib diisi.'
      USING ERRCODE = '22023';
  END IF;

  IF v_action NOT IN ('upsert', 'transfer', 'ignore') THEN
    RAISE EXCEPTION 'INVALID_ACTION: p_action harus upsert, transfer, atau ignore.'
      USING ERRCODE = '22023';
  END IF;

  IF v_env IS NOT NULL AND v_env NOT IN ('PRODUCTION', 'SANDBOX') THEN
    v_env := NULL;
  END IF;

  -- Normalisasi billing_period sesuai CHECK constraint user_subscriptions
  IF v_billing_raw IN ('yearly', 'annual') THEN
    v_billing := 'annual';
  ELSIF v_billing_raw IN ('monthly', 'school_grant', 'lifetime') THEN
    v_billing := v_billing_raw;
  ELSE
    v_billing := NULL;
  END IF;

  -- 1. Idempotensi atomik: kunci event_id pada awal transaksi
  INSERT INTO public.revenuecat_webhook_events (
    event_id,
    event_type,
    app_user_id,
    resolved_user_id,
    environment,
    product_id,
    entitlement_ids,
    event_timestamp_ms,
    processing_status,
    note,
    payload
  )
  VALUES (
    v_event_id,
    v_event_type,
    NULLIF(TRIM(COALESCE(p_app_user_id, '')), ''),
    v_resolved_uid,
    v_env,
    NULLIF(TRIM(COALESCE(p_product_id, '')), ''),
    p_entitlement_ids,
    v_event_ts,
    CASE WHEN v_action = 'ignore' THEN 'ignored' ELSE 'processed' END,
    NULLIF(TRIM(COALESCE(p_ignore_reason, '')), ''),
    p_payload
  )
  ON CONFLICT (event_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', true,
      'applied', false,
      'ignored', false,
      'event_id', v_event_id,
      'event_type', v_event_type
    );
  END IF;

  -- 2. Event yang sengaja diabaikan oleh pemetaan (sandbox disabled, entitlement lain, dsb.)
  IF v_action = 'ignore' THEN
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', COALESCE(NULLIF(TRIM(COALESCE(p_ignore_reason, '')), ''), 'ignored'),
      'event_id', v_event_id,
      'event_type', v_event_type
    );
  END IF;

  -- 3. Penanganan khusus TRANSFER atomik (1 event memindahkan kepemilikan antar 2 UUID)
  IF v_action = 'transfer' THEN
    IF p_transfer_to_user_id IS NULL THEN
      UPDATE public.revenuecat_webhook_events
         SET processing_status = 'ignored',
             note = 'transfer_target_missing'
       WHERE event_id = v_event_id;
      RETURN jsonb_build_object(
        'ok', true,
        'duplicate', false,
        'applied', false,
        'ignored', true,
        'reason', 'transfer_target_missing',
        'event_id', v_event_id
      );
    END IF;

    SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id = p_transfer_to_user_id)
      INTO v_user_exists;
    IF NOT v_user_exists THEN
      UPDATE public.revenuecat_webhook_events
         SET processing_status = 'ignored',
             resolved_user_id = NULL,
             note = 'user_not_found'
       WHERE event_id = v_event_id;
      RETURN jsonb_build_object(
        'ok', true,
        'duplicate', false,
        'applied', false,
        'ignored', true,
        'reason', 'user_not_found',
        'event_id', v_event_id
      );
    END IF;

    IF p_transfer_from_user_id IS NULL OR p_transfer_from_user_id = p_transfer_to_user_id THEN
      UPDATE public.revenuecat_webhook_events
         SET processing_status = 'ignored',
             note = 'transfer_no_source_subscription'
       WHERE event_id = v_event_id;
      RETURN jsonb_build_object(
        'ok', true,
        'duplicate', false,
        'applied', false,
        'ignored', true,
        'reason', 'transfer_no_source_subscription',
        'event_id', v_event_id
      );
    END IF;

    -- Kunci baris sumber & target dalam urutan deterministik (user_id ASC) untuk cegah deadlock
    IF p_transfer_from_user_id::text < p_transfer_to_user_id::text THEN
      SELECT * INTO v_from_sub
      FROM public.user_subscriptions s
      WHERE s.user_id = p_transfer_from_user_id
      FOR UPDATE;
      v_has_from_sub := FOUND;

      SELECT * INTO v_to_sub
      FROM public.user_subscriptions s
      WHERE s.user_id = p_transfer_to_user_id
      FOR UPDATE;
      v_has_to_sub := FOUND;
    ELSE
      SELECT * INTO v_to_sub
      FROM public.user_subscriptions s
      WHERE s.user_id = p_transfer_to_user_id
      FOR UPDATE;
      v_has_to_sub := FOUND;

      SELECT * INTO v_from_sub
      FROM public.user_subscriptions s
      WHERE s.user_id = p_transfer_from_user_id
      FOR UPDATE;
      v_has_from_sub := FOUND;
    END IF;

    -- Validasi sumber benar-benar memiliki langganan RevenueCat aktif dengan masa berlaku valid
    -- (JANGAN pernah menyalin atau meng-upsert status active dengan expires_at NULL kecuali lifetime)
    IF NOT v_has_from_sub
       OR v_from_sub.provider IS DISTINCT FROM 'revenuecat'
       OR v_from_sub.plan_tier IS DISTINCT FROM 'pro'
       OR v_from_sub.status NOT IN ('active', 'grace_period')
       OR (
         v_from_sub.expires_at IS NULL
         AND COALESCE(v_from_sub.billing_period, '') <> 'lifetime'
       )
       OR (
         v_from_sub.expires_at IS NOT NULL
         AND v_from_sub.expires_at <= v_now
       )
    THEN
      UPDATE public.revenuecat_webhook_events
         SET processing_status = 'ignored',
             note = 'transfer_no_source_subscription'
       WHERE event_id = v_event_id;
      RETURN jsonb_build_object(
        'ok', true,
        'duplicate', false,
        'applied', false,
        'ignored', true,
        'reason', 'transfer_no_source_subscription',
        'event_id', v_event_id
      );
    END IF;

    -- Cegah menimpa target jika target sudah punya event RevenueCat lebih baru
    IF v_has_to_sub
       AND v_to_sub.provider = 'revenuecat'
       AND COALESCE(v_to_sub.last_event_timestamp_ms, 0) > v_event_ts
    THEN
      UPDATE public.revenuecat_webhook_events
         SET processing_status = 'ignored',
             note = 'stale_out_of_order'
       WHERE event_id = v_event_id;
      RETURN jsonb_build_object(
        'ok', true,
        'duplicate', false,
        'applied', false,
        'ignored', true,
        'reason', 'stale_out_of_order',
        'event_id', v_event_id
      );
    END IF;

    -- Salin langganan aktif ke akun baru (tetap pertahankan partner_school_id bila ada)
    INSERT INTO public.user_subscriptions (
      user_id,
      plan_tier,
      status,
      billing_period,
      provider,
      entitlement_id,
      product_id,
      revenuecat_app_user_id,
      started_at,
      expires_at,
      will_renew,
      environment,
      last_event_timestamp_ms,
      updated_at
    )
    VALUES (
      p_transfer_to_user_id,
      'pro',
      v_from_sub.status,
      v_from_sub.billing_period,
      'revenuecat',
      COALESCE(v_from_sub.entitlement_id, v_entitlement_id),
      v_from_sub.product_id,
      p_transfer_to_user_id::text,
      v_from_sub.started_at,
      v_from_sub.expires_at,
      v_from_sub.will_renew,
      COALESCE(v_env, v_from_sub.environment),
      v_event_ts,
      v_now
    )
    ON CONFLICT (user_id) DO UPDATE
    SET plan_tier               = EXCLUDED.plan_tier,
        status                  = EXCLUDED.status,
        billing_period          = EXCLUDED.billing_period,
        provider                = 'revenuecat',
        entitlement_id          = EXCLUDED.entitlement_id,
        partner_school_id       = public.user_subscriptions.partner_school_id,
        product_id              = EXCLUDED.product_id,
        revenuecat_app_user_id  = EXCLUDED.revenuecat_app_user_id,
        started_at              = EXCLUDED.started_at,
        expires_at              = EXCLUDED.expires_at,
        will_renew              = EXCLUDED.will_renew,
        environment             = EXCLUDED.environment,
        last_event_timestamp_ms = GREATEST(
          COALESCE(public.user_subscriptions.last_event_timestamp_ms, 0),
          EXCLUDED.last_event_timestamp_ms
        ),
        updated_at              = v_now;

    -- Nonaktifkan langganan RevenueCat pada akun lama (melindungi grant manual/school_partner)
    UPDATE public.user_subscriptions
       SET status = 'expired',
           will_renew = false,
           last_event_timestamp_ms = GREATEST(COALESCE(last_event_timestamp_ms, 0), v_event_ts),
           updated_at = v_now
     WHERE user_id = p_transfer_from_user_id
       AND provider = 'revenuecat';

    UPDATE public.revenuecat_webhook_events
       SET note = 'transfer_completed'
     WHERE event_id = v_event_id;

    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', true,
      'ignored', false,
      'action', 'transfer',
      'event_id', v_event_id,
      'from_user_id', p_transfer_from_user_id,
      'to_user_id', p_transfer_to_user_id,
      'expires_at', v_from_sub.expires_at
    );
  END IF;

  -- 4. Event non-TRANSFER: validasi user pada auth.users(id)
  IF p_user_id IS NULL THEN
    UPDATE public.revenuecat_webhook_events
       SET processing_status = 'ignored',
           resolved_user_id = NULL,
           note = 'user_not_found'
     WHERE event_id = v_event_id;
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', 'user_not_found',
      'event_id', v_event_id
    );
  END IF;

  SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id = p_user_id)
    INTO v_user_exists;
  IF NOT v_user_exists THEN
    UPDATE public.revenuecat_webhook_events
       SET processing_status = 'ignored',
           resolved_user_id = NULL,
           note = 'user_not_found'
     WHERE event_id = v_event_id;
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', 'user_not_found',
      'event_id', v_event_id
    );
  END IF;

  IF v_status IS NULL OR v_status NOT IN ('inactive', 'active', 'grace_period', 'expired', 'cancelled') THEN
    RAISE EXCEPTION 'INVALID_STATUS: p_status tidak valid (%).', COALESCE(p_status, 'NULL')
      USING ERRCODE = '22023';
  END IF;

  -- Proteksi wajib: larang active/grace_period dengan expires_at NULL untuk langganan berulang
  IF v_status IN ('active', 'grace_period')
     AND p_expires_at IS NULL
     AND COALESCE(v_billing, '') <> 'lifetime'
     AND v_event_type <> 'NON_RENEWING_PURCHASE'
  THEN
    UPDATE public.revenuecat_webhook_events
       SET processing_status = 'ignored',
           note = 'missing_expiration_for_recurring'
     WHERE event_id = v_event_id;
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', 'missing_expiration_for_recurring',
      'event_id', v_event_id
    );
  END IF;

  SELECT *
    INTO v_existing
  FROM public.user_subscriptions s
  WHERE s.user_id = p_user_id
  FOR UPDATE;
  v_has_existing := FOUND;

  -- Proteksi out-of-order webhook
  IF v_has_existing
     AND v_existing.provider = 'revenuecat'
     AND COALESCE(v_existing.last_event_timestamp_ms, 0) > v_event_ts
  THEN
    UPDATE public.revenuecat_webhook_events
       SET processing_status = 'ignored',
           note = 'stale_out_of_order'
     WHERE event_id = v_event_id;
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', 'stale_out_of_order',
      'event_id', v_event_id
    );
  END IF;

  -- Proteksi grant manual / school_partner / admin_grant agar tidak ditimpa status nonaktif
  IF v_has_existing
     AND v_status IN ('expired', 'cancelled', 'inactive')
     AND v_existing.provider IN ('manual', 'school_partner', 'admin_grant')
     AND v_existing.status IN ('active', 'grace_period')
  THEN
    UPDATE public.revenuecat_webhook_events
       SET processing_status = 'ignored',
           note = 'preserved_non_revenuecat_grant'
     WHERE event_id = v_event_id;
    RETURN jsonb_build_object(
      'ok', true,
      'duplicate', false,
      'applied', false,
      'ignored', true,
      'reason', 'preserved_non_revenuecat_grant',
      'event_id', v_event_id
    );
  END IF;

  -- Upsert atomik ke public.user_subscriptions (mempertahankan partner_school_id)
  INSERT INTO public.user_subscriptions (
    user_id,
    plan_tier,
    status,
    billing_period,
    provider,
    entitlement_id,
    product_id,
    revenuecat_app_user_id,
    started_at,
    expires_at,
    will_renew,
    environment,
    last_event_timestamp_ms,
    updated_at
  )
  VALUES (
    p_user_id,
    'pro',
    v_status,
    v_billing,
    'revenuecat',
    v_entitlement_id,
    NULLIF(TRIM(COALESCE(p_product_id, '')), ''),
    COALESCE(NULLIF(TRIM(COALESCE(p_app_user_id, '')), ''), p_user_id::text),
    p_started_at,
    p_expires_at,
    COALESCE(p_will_renew, false),
    v_env,
    v_event_ts,
    v_now
  )
  ON CONFLICT (user_id) DO UPDATE
  SET plan_tier               = EXCLUDED.plan_tier,
      status                  = EXCLUDED.status,
      billing_period          = COALESCE(EXCLUDED.billing_period, public.user_subscriptions.billing_period),
      provider                = EXCLUDED.provider,
      entitlement_id          = EXCLUDED.entitlement_id,
      partner_school_id       = public.user_subscriptions.partner_school_id,
      product_id              = COALESCE(EXCLUDED.product_id, public.user_subscriptions.product_id),
      revenuecat_app_user_id  = COALESCE(EXCLUDED.revenuecat_app_user_id, public.user_subscriptions.revenuecat_app_user_id),
      started_at              = COALESCE(EXCLUDED.started_at, public.user_subscriptions.started_at),
      expires_at              = CASE
        WHEN EXCLUDED.billing_period = 'lifetime' AND EXCLUDED.expires_at IS NULL THEN NULL
        ELSE COALESCE(EXCLUDED.expires_at, public.user_subscriptions.expires_at)
      END,
      will_renew              = EXCLUDED.will_renew,
      environment             = COALESCE(EXCLUDED.environment, public.user_subscriptions.environment),
      last_event_timestamp_ms = GREATEST(
        COALESCE(public.user_subscriptions.last_event_timestamp_ms, 0),
        COALESCE(EXCLUDED.last_event_timestamp_ms, 0)
      ),
      updated_at              = v_now;

  RETURN jsonb_build_object(
    'ok', true,
    'duplicate', false,
    'applied', true,
    'ignored', false,
    'event_id', v_event_id,
    'event_type', v_event_type,
    'user_id', p_user_id,
    'status', v_status,
    'will_renew', COALESCE(p_will_renew, false),
    'expires_at', p_expires_at
  );
END;
$$;

-- 4. RPC sinkronisasi langsung subscriber untuk POST /api/monetization?action=sync
CREATE OR REPLACE FUNCTION public.sync_revenuecat_subscriber_state(
  p_user_id UUID,
  p_entitlement_id TEXT DEFAULT 'ekopuncak_pro',
  p_status TEXT DEFAULT 'inactive',
  p_billing_period TEXT DEFAULT NULL,
  p_product_id TEXT DEFAULT NULL,
  p_revenuecat_app_user_id TEXT DEFAULT NULL,
  p_started_at TIMESTAMPTZ DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_will_renew BOOLEAN DEFAULT false,
  p_environment TEXT DEFAULT NULL,
  p_synced_at_ms BIGINT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_status TEXT := LOWER(NULLIF(TRIM(COALESCE(p_status, '')), ''));
  v_env TEXT := UPPER(NULLIF(TRIM(COALESCE(p_environment, '')), ''));
  v_entitlement_id TEXT := COALESCE(NULLIF(TRIM(COALESCE(p_entitlement_id, '')), ''), 'ekopuncak_pro');
  v_billing_raw TEXT := LOWER(NULLIF(TRIM(COALESCE(p_billing_period, '')), ''));
  v_billing TEXT := NULL;
  v_synced_ts BIGINT := COALESCE(p_synced_at_ms, (EXTRACT(EPOCH FROM v_now) * 1000)::BIGINT);
  v_user_exists BOOLEAN := false;
  v_existing public.user_subscriptions%ROWTYPE;
  v_has_existing BOOLEAN := false;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'USER_ID_REQUIRED: p_user_id wajib diisi.'
      USING ERRCODE = '22023';
  END IF;

  IF v_status IS NULL OR v_status NOT IN ('inactive', 'active', 'grace_period', 'expired', 'cancelled') THEN
    RAISE EXCEPTION 'INVALID_STATUS: p_status tidak valid (%).', COALESCE(p_status, 'NULL')
      USING ERRCODE = '22023';
  END IF;

  IF v_env IS NOT NULL AND v_env NOT IN ('PRODUCTION', 'SANDBOX') THEN
    v_env := NULL;
  END IF;

  IF v_billing_raw IN ('yearly', 'annual') THEN
    v_billing := 'annual';
  ELSIF v_billing_raw IN ('monthly', 'school_grant', 'lifetime') THEN
    v_billing := v_billing_raw;
  ELSE
    v_billing := NULL;
  END IF;

  SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id = p_user_id)
    INTO v_user_exists;
  IF NOT v_user_exists THEN
    RETURN jsonb_build_object(
      'ok', true,
      'applied', false,
      'reason', 'user_not_found'
    );
  END IF;

  IF v_status IN ('active', 'grace_period')
     AND p_expires_at IS NULL
     AND COALESCE(v_billing, '') <> 'lifetime'
  THEN
    RETURN jsonb_build_object(
      'ok', true,
      'applied', false,
      'reason', 'missing_expiration_for_recurring'
    );
  END IF;

  SELECT *
    INTO v_existing
  FROM public.user_subscriptions s
  WHERE s.user_id = p_user_id
  FOR UPDATE;
  v_has_existing := FOUND;

  -- Lindungi grant manual / school_partner / admin_grant aktif dari status nonaktif RevenueCat
  IF v_has_existing
     AND v_status IN ('expired', 'cancelled', 'inactive')
     AND v_existing.provider IN ('manual', 'school_partner', 'admin_grant')
     AND v_existing.status IN ('active', 'grace_period')
  THEN
    RETURN jsonb_build_object(
      'ok', true,
      'applied', false,
      'reason', 'preserved_non_revenuecat_grant'
    );
  END IF;

  -- Jangan timpa bila data webhook RevenueCat yang tercatat lebih baru
  IF v_has_existing
     AND v_existing.provider = 'revenuecat'
     AND COALESCE(v_existing.last_event_timestamp_ms, 0) > v_synced_ts
  THEN
    RETURN jsonb_build_object(
      'ok', true,
      'applied', false,
      'reason', 'newer_webhook_present'
    );
  END IF;

  -- Jika pengguna memang belum pernah berlangganan RevenueCat dan status inactive, tidak perlu sisip baris kosong
  IF v_status = 'inactive' AND (NOT v_has_existing OR v_existing.provider IS DISTINCT FROM 'revenuecat') THEN
    RETURN jsonb_build_object(
      'ok', true,
      'applied', false,
      'reason', 'no_revenuecat_subscription'
    );
  END IF;

  INSERT INTO public.user_subscriptions (
    user_id,
    plan_tier,
    status,
    billing_period,
    provider,
    entitlement_id,
    product_id,
    revenuecat_app_user_id,
    started_at,
    expires_at,
    will_renew,
    environment,
    last_event_timestamp_ms,
    updated_at
  )
  VALUES (
    p_user_id,
    'pro',
    v_status,
    v_billing,
    'revenuecat',
    v_entitlement_id,
    NULLIF(TRIM(COALESCE(p_product_id, '')), ''),
    COALESCE(NULLIF(TRIM(COALESCE(p_revenuecat_app_user_id, '')), ''), p_user_id::text),
    p_started_at,
    p_expires_at,
    COALESCE(p_will_renew, false),
    v_env,
    v_synced_ts,
    v_now
  )
  ON CONFLICT (user_id) DO UPDATE
  SET plan_tier               = EXCLUDED.plan_tier,
      status                  = EXCLUDED.status,
      billing_period          = COALESCE(EXCLUDED.billing_period, public.user_subscriptions.billing_period),
      provider                = EXCLUDED.provider,
      entitlement_id          = EXCLUDED.entitlement_id,
      partner_school_id       = public.user_subscriptions.partner_school_id,
      product_id              = COALESCE(EXCLUDED.product_id, public.user_subscriptions.product_id),
      revenuecat_app_user_id  = COALESCE(EXCLUDED.revenuecat_app_user_id, public.user_subscriptions.revenuecat_app_user_id),
      started_at              = COALESCE(EXCLUDED.started_at, public.user_subscriptions.started_at),
      expires_at              = CASE
        WHEN EXCLUDED.billing_period = 'lifetime' AND EXCLUDED.expires_at IS NULL THEN NULL
        ELSE COALESCE(EXCLUDED.expires_at, public.user_subscriptions.expires_at)
      END,
      will_renew              = EXCLUDED.will_renew,
      environment             = COALESCE(EXCLUDED.environment, public.user_subscriptions.environment),
      last_event_timestamp_ms = GREATEST(
        COALESCE(public.user_subscriptions.last_event_timestamp_ms, 0),
        COALESCE(EXCLUDED.last_event_timestamp_ms, 0)
      ),
      updated_at              = v_now;

  RETURN jsonb_build_object(
    'ok', true,
    'applied', true,
    'user_id', p_user_id,
    'status', v_status,
    'will_renew', COALESCE(p_will_renew, false),
    'expires_at', p_expires_at
  );
END;
$$;

-- 5. Batasi eksekusi RPC hanya untuk service_role
REVOKE ALL ON FUNCTION public.process_revenuecat_webhook_event(
  TEXT, TEXT, TEXT, UUID, UUID, UUID, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, BOOLEAN, BIGINT, TEXT, TEXT, JSONB
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.process_revenuecat_webhook_event(
  TEXT, TEXT, TEXT, UUID, UUID, UUID, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, BOOLEAN, BIGINT, TEXT, TEXT, JSONB
) TO service_role;

REVOKE ALL ON FUNCTION public.sync_revenuecat_subscriber_state(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, BOOLEAN, TEXT, BIGINT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.sync_revenuecat_subscriber_state(
  UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, BOOLEAN, TEXT, BIGINT
) TO service_role;

-- Segarkan schema cache PostgREST agar tabel & RPC baru langsung tersedia
NOTIFY pgrst, 'reload schema';
