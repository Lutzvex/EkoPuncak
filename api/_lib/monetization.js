// Shared monetization, entitlement, pricing, ads policy, and AI quota helper library.
// Lives under api/_lib/ (underscore-prefixed directories are not counted as Vercel Functions).
// Pure helpers are separated from Supabase I/O so business logic can be unit-tested directly.

'use strict';

const https = require('node:https');

const DEFAULT_SUPABASE_ORIGIN = 'https://tpmlnvzildurclxxdqkj.supabase.co';
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const AUTH_FETCH_TIMEOUT_MS = 2500;
const AUTH_FALLBACK_TIMEOUT_MS = 2000;
const RPC_TIMEOUT_MS = 3500;
const VALID_FEATURES = Object.freeze(['ekotutor', 'soluna']);
const VALID_REWARD_TYPES = Object.freeze([
  'ekotutor_quota',
  'soluna_quota',
  'streak_freeze',
  'mascot_energy',
]);
const CLAIM_ID_REGEX = /^[A-Za-z0-9:_-]{8,128}$/;

const DEFAULT_ALLOWED_ORIGINS = Object.freeze([
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
]);

const DEFAULT_MONETIZATION_CONFIG = Object.freeze({
  id: 'default',
  currency: 'IDR',
  monthly_price_idr: 50000,
  annual_price_idr: 399000,
  promo_monthly_price_idr: 35000,
  promo_annual_price_idr: 279000,
  promo_discount_percent: 30,
  promo_label: 'Promo Launch 6 Bulan (-30%)',
  promo_active: true,
  promo_starts_at: null,
  promo_ends_at: null,
  quota_enforcement_enabled: true,
  pro_paywall_enabled: true,
  free_ekotutor_daily_limit: 5,
  free_soluna_daily_limit: 1,
  partner_ekotutor_daily_limit: 20,
  partner_soluna_daily_limit: 3,
  rewarded_ekotutor_amount: 3,
  rewarded_ekotutor_max_per_day: 3,
  rewarded_soluna_amount: 1,
  rewarded_soluna_max_per_day: 2,
  rewarded_streak_freeze_amount: 1,
  rewarded_streak_freeze_max_per_day: 1,
  rewarded_mascot_energy_amount: 1,
  rewarded_mascot_energy_max_per_day: 3,
  ads_enabled_android: false,
  interstitial_grace_posts: 3,
  interstitial_every_n_posts: 2,
  interstitial_after_hots: true,
  interstitial_cooldown_seconds: 240,
  partner_interstitial_enabled: false,
  partner_rewarded_enabled: true,
});

const tokenUserCache = new Map();
let testOverrides = null;

function setTestOverrides(overrides) {
  testOverrides = overrides && typeof overrides === 'object' ? { ...overrides } : null;
}

function clearTestOverrides() {
  testOverrides = null;
  tokenUserCache.clear();
}

function cleanEnv(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
}

function normalizeSupabaseOrigin(rawInput) {
  const cleaned = cleanEnv(rawInput);
  if (!cleaned) return DEFAULT_SUPABASE_ORIGIN;
  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch (e) {}
  return DEFAULT_SUPABASE_ORIGIN;
}

function getSupabaseEnv() {
  const url = normalizeSupabaseOrigin(
    process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      DEFAULT_SUPABASE_ORIGIN
  );
  const anonKey =
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return { url, anonKey, serviceRoleKey };
}

function redactSensitive(text) {
  return String(text || '')
    .replace(/\bBearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(
      /\b(?:eyJ[A-Za-z0-9._-]{10,}|sb_[A-Za-z0-9._-]{10,}|sbp_[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|gsk_[0-9A-Za-z_-]{10,})\b/g,
      '[REDACTED]'
    )
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 180);
}

function getHeaderCaseInsensitive(headers, name) {
  if (!headers || typeof headers !== 'object') return '';
  const lower = String(name || '').toLowerCase();
  const direct = headers[lower] ?? headers[name];
  if (direct !== undefined && direct !== null) {
    return Array.isArray(direct) ? String(direct[0] || '') : String(direct);
  }
  for (const [k, v] of Object.entries(headers)) {
    if (String(k).toLowerCase() === lower) {
      return Array.isArray(v) ? String(v[0] || '') : String(v ?? '');
    }
  }
  return '';
}

function normalizeOriginValue(rawOrigin) {
  return cleanEnv(rawOrigin).replace(/\/+$/, '').toLowerCase();
}

function getExtraAllowedOrigins() {
  return String(process.env.ALLOWED_ORIGINS || '')
    .split(/[\r\n,;]+/)
    .map((s) => normalizeOriginValue(s))
    .filter(Boolean);
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  const clean = normalizeOriginValue(origin);
  if (!clean) return false;
  if (DEFAULT_ALLOWED_ORIGINS.includes(clean) || getExtraAllowedOrigins().includes(clean)) {
    return true;
  }
  if (/^https:\/\/ekopuncak(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (/^https:\/\/[a-z0-9-]+-ekopuncak[a-z0-9-]*\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (
    process.env.VERCEL_ENV !== 'production' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)
  ) {
    return true;
  }
  return false;
}

function applySecurityAndCorsHeaders(req, res, allowedMethods = 'GET, OPTIONS') {
  const origin = getHeaderCaseInsensitive(req && req.headers, 'origin').trim();
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');

  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', allowedMethods);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
    return { originAllowed: true, hasOrigin: true };
  }
  return { originAllowed: !origin, hasOrigin: Boolean(origin) };
}

function toSafeInt(value, fallback, min = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.floor(num));
}

function toSafeBool(value, fallback) {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

function mergeConfig(rawConfig) {
  const src = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  return {
    id: 'default',
    currency: String(src.currency || DEFAULT_MONETIZATION_CONFIG.currency).trim() || 'IDR',
    monthly_price_idr: toSafeInt(src.monthly_price_idr, DEFAULT_MONETIZATION_CONFIG.monthly_price_idr),
    annual_price_idr: toSafeInt(src.annual_price_idr, DEFAULT_MONETIZATION_CONFIG.annual_price_idr),
    promo_monthly_price_idr: toSafeInt(
      src.promo_monthly_price_idr,
      DEFAULT_MONETIZATION_CONFIG.promo_monthly_price_idr
    ),
    promo_annual_price_idr: toSafeInt(
      src.promo_annual_price_idr,
      DEFAULT_MONETIZATION_CONFIG.promo_annual_price_idr
    ),
    promo_discount_percent: Math.min(
      100,
      toSafeInt(src.promo_discount_percent, DEFAULT_MONETIZATION_CONFIG.promo_discount_percent)
    ),
    promo_label:
      String(src.promo_label || DEFAULT_MONETIZATION_CONFIG.promo_label).trim() ||
      DEFAULT_MONETIZATION_CONFIG.promo_label,
    promo_active: toSafeBool(src.promo_active, DEFAULT_MONETIZATION_CONFIG.promo_active),
    promo_starts_at: src.promo_starts_at || null,
    promo_ends_at: src.promo_ends_at || null,
    quota_enforcement_enabled: toSafeBool(
      src.quota_enforcement_enabled,
      DEFAULT_MONETIZATION_CONFIG.quota_enforcement_enabled
    ),
    pro_paywall_enabled: toSafeBool(
      src.pro_paywall_enabled,
      DEFAULT_MONETIZATION_CONFIG.pro_paywall_enabled
    ),
    free_ekotutor_daily_limit: toSafeInt(
      src.free_ekotutor_daily_limit,
      DEFAULT_MONETIZATION_CONFIG.free_ekotutor_daily_limit
    ),
    free_soluna_daily_limit: toSafeInt(
      src.free_soluna_daily_limit,
      DEFAULT_MONETIZATION_CONFIG.free_soluna_daily_limit
    ),
    partner_ekotutor_daily_limit: toSafeInt(
      src.partner_ekotutor_daily_limit,
      DEFAULT_MONETIZATION_CONFIG.partner_ekotutor_daily_limit
    ),
    partner_soluna_daily_limit: toSafeInt(
      src.partner_soluna_daily_limit,
      DEFAULT_MONETIZATION_CONFIG.partner_soluna_daily_limit
    ),
    rewarded_ekotutor_amount: toSafeInt(
      src.rewarded_ekotutor_amount,
      DEFAULT_MONETIZATION_CONFIG.rewarded_ekotutor_amount
    ),
    rewarded_ekotutor_max_per_day: toSafeInt(
      src.rewarded_ekotutor_max_per_day,
      DEFAULT_MONETIZATION_CONFIG.rewarded_ekotutor_max_per_day
    ),
    rewarded_soluna_amount: toSafeInt(
      src.rewarded_soluna_amount,
      DEFAULT_MONETIZATION_CONFIG.rewarded_soluna_amount
    ),
    rewarded_soluna_max_per_day: toSafeInt(
      src.rewarded_soluna_max_per_day,
      DEFAULT_MONETIZATION_CONFIG.rewarded_soluna_max_per_day
    ),
    rewarded_streak_freeze_amount: toSafeInt(
      src.rewarded_streak_freeze_amount,
      DEFAULT_MONETIZATION_CONFIG.rewarded_streak_freeze_amount
    ),
    rewarded_streak_freeze_max_per_day: toSafeInt(
      src.rewarded_streak_freeze_max_per_day,
      DEFAULT_MONETIZATION_CONFIG.rewarded_streak_freeze_max_per_day
    ),
    rewarded_mascot_energy_amount: toSafeInt(
      src.rewarded_mascot_energy_amount,
      DEFAULT_MONETIZATION_CONFIG.rewarded_mascot_energy_amount
    ),
    rewarded_mascot_energy_max_per_day: toSafeInt(
      src.rewarded_mascot_energy_max_per_day,
      DEFAULT_MONETIZATION_CONFIG.rewarded_mascot_energy_max_per_day
    ),
    ads_enabled_android: toSafeBool(
      src.ads_enabled_android,
      DEFAULT_MONETIZATION_CONFIG.ads_enabled_android
    ),
    interstitial_grace_posts: toSafeInt(
      src.interstitial_grace_posts,
      DEFAULT_MONETIZATION_CONFIG.interstitial_grace_posts
    ),
    interstitial_every_n_posts: toSafeInt(
      src.interstitial_every_n_posts,
      DEFAULT_MONETIZATION_CONFIG.interstitial_every_n_posts,
      1
    ),
    interstitial_after_hots: toSafeBool(
      src.interstitial_after_hots,
      DEFAULT_MONETIZATION_CONFIG.interstitial_after_hots
    ),
    interstitial_cooldown_seconds: toSafeInt(
      src.interstitial_cooldown_seconds,
      DEFAULT_MONETIZATION_CONFIG.interstitial_cooldown_seconds
    ),
    partner_interstitial_enabled: toSafeBool(
      src.partner_interstitial_enabled,
      DEFAULT_MONETIZATION_CONFIG.partner_interstitial_enabled
    ),
    partner_rewarded_enabled: toSafeBool(
      src.partner_rewarded_enabled,
      DEFAULT_MONETIZATION_CONFIG.partner_rewarded_enabled
    ),
  };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseTimestampMs(input) {
  if (input === null || input === undefined || input === '') return null;
  if (input instanceof Date) {
    const t = input.getTime();
    return Number.isFinite(t) ? t : null;
  }
  if (typeof input === 'number') {
    return Number.isFinite(input) ? input : null;
  }
  const parsed = Date.parse(String(input));
  return Number.isFinite(parsed) ? parsed : null;
}

// Pure formatter: renders any instant as ISO-8601 in Asia/Jakarta (+07:00, no DST).
function formatIsoInWib(dateInput) {
  const ms = parseTimestampMs(dateInput);
  const safeMs = ms !== null ? ms : Date.now();
  const wib = new Date(safeMs + WIB_OFFSET_MS);
  const yyyy = wib.getUTCFullYear();
  const mm = pad2(wib.getUTCMonth() + 1);
  const dd = pad2(wib.getUTCDate());
  const hh = pad2(wib.getUTCHours());
  const mi = pad2(wib.getUTCMinutes());
  const ss = pad2(wib.getUTCSeconds());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}+07:00`;
}

// Pure WIB clock and next midnight reset calculator (00:00 WIB / Asia/Jakarta).
function getWibTimeInfo(nowInput = Date.now()) {
  const parsedMs = parseTimestampMs(nowInput);
  const nowMs = parsedMs !== null ? parsedMs : Date.now();
  const wibNow = new Date(nowMs + WIB_OFFSET_MS);
  const yyyy = wibNow.getUTCFullYear();
  const mm = wibNow.getUTCMonth();
  const dd = wibNow.getUTCDate();

  const wibDate = `${yyyy}-${pad2(mm + 1)}-${pad2(dd)}`;
  const nextMidnightWibAsUtcMs = Date.UTC(yyyy, mm, dd + 1, 0, 0, 0) - WIB_OFFSET_MS;
  const nextWib = new Date(nextMidnightWibAsUtcMs + WIB_OFFSET_MS);
  const resetDateStr = `${nextWib.getUTCFullYear()}-${pad2(nextWib.getUTCMonth() + 1)}-${pad2(nextWib.getUTCDate())}`;

  const resetAtWib = `${resetDateStr}T00:00:00+07:00`;
  const resetAtUtc = new Date(nextMidnightWibAsUtcMs).toISOString();
  const secondsUntilReset = Math.max(1, Math.ceil((nextMidnightWibAsUtcMs - nowMs) / 1000));

  return {
    wibDate,
    serverTimeWib: formatIsoInWib(nowMs),
    resetAtWib,
    resetAtUtc,
    secondsUntilReset,
  };
}

// Pure server-driven pricing and launch promo (-30%) calculator.
function computePricing(rawConfig, nowInput = Date.now()) {
  const cfg = mergeConfig(rawConfig);
  const parsedNow = parseTimestampMs(nowInput);
  const nowMs = parsedNow !== null ? parsedNow : Date.now();
  const startsMs = parseTimestampMs(cfg.promo_starts_at);
  const endsMs = parseTimestampMs(cfg.promo_ends_at);

  const startsOk = startsMs === null || nowMs >= startsMs;
  const endsOk = endsMs === null || nowMs < endsMs;
  const isPromoActiveNow = Boolean(cfg.promo_active && startsOk && endsOk);

  const monthlyActiveIdr = isPromoActiveNow ? cfg.promo_monthly_price_idr : cfg.monthly_price_idr;
  const annualActiveIdr = isPromoActiveNow ? cfg.promo_annual_price_idr : cfg.annual_price_idr;
  const effectiveDiscount = isPromoActiveNow ? cfg.promo_discount_percent : 0;

  return {
    currency: cfg.currency,
    proPaywallEnabled: cfg.pro_paywall_enabled,
    promoActive: isPromoActiveNow,
    promoFlag: cfg.promo_active,
    promoLabel: cfg.promo_label,
    promoDiscountPercent: effectiveDiscount,
    promoStartsAt: cfg.promo_starts_at || null,
    promoEndsAt: cfg.promo_ends_at || null,
    monthly: {
      normalIdr: cfg.monthly_price_idr,
      promoIdr: cfg.promo_monthly_price_idr,
      activeIdr: monthlyActiveIdr,
      discountPercent: effectiveDiscount,
    },
    annual: {
      normalIdr: cfg.annual_price_idr,
      promoIdr: cfg.promo_annual_price_idr,
      activeIdr: annualActiveIdr,
      discountPercent: effectiveDiscount,
    },
  };
}

function normalizeEffectiveTier(rawTier) {
  const cleaned = String(rawTier || 'free').trim().toLowerCase();
  if (cleaned === 'pro' || cleaned === 'teacher' || cleaned === 'school_partner') {
    return cleaned;
  }
  return 'free';
}

// Pure server-driven ads policy calculator for all 4 statuses: free, school_partner, pro, teacher.
function computeAdsPolicy(rawTier, rawConfig) {
  const cfg = mergeConfig(rawConfig);
  const effectiveTier = normalizeEffectiveTier(rawTier);
  const adsEnabledAndroid = Boolean(cfg.ads_enabled_android);

  if (effectiveTier === 'pro' || effectiveTier === 'teacher') {
    return {
      adsEnabledAndroid,
      adFree: true,
      interstitialEnabled: false,
      rewardedEnabled: false,
      effectiveInterstitialActiveAndroid: false,
      effectiveRewardedActiveAndroid: false,
      examGuardSuppressesAllAds: true,
      interstitial: {
        enabled: false,
        gracePosts: 0,
        everyNPosts: 0,
        afterHots: false,
        cooldownSeconds: 0,
      },
      rewarded: {
        enabled: false,
        ekotutor: { amount: 0, maxPerDay: 0 },
        soluna: { amount: 0, maxPerDay: 0 },
        streakFreeze: { amount: 0, maxPerDay: 0 },
        mascotEnergy: { amount: 0, maxPerDay: 0 },
      },
    };
  }

  const isPartner = effectiveTier === 'school_partner';
  const interstitialEnabled = isPartner ? Boolean(cfg.partner_interstitial_enabled) : true;
  const rewardedEnabled = isPartner ? Boolean(cfg.partner_rewarded_enabled) : true;

  return {
    adsEnabledAndroid,
    adFree: false,
    interstitialEnabled,
    rewardedEnabled,
    effectiveInterstitialActiveAndroid: Boolean(adsEnabledAndroid && interstitialEnabled),
    effectiveRewardedActiveAndroid: Boolean(adsEnabledAndroid && rewardedEnabled),
    examGuardSuppressesAllAds: true,
    interstitial: interstitialEnabled
      ? {
          enabled: true,
          gracePosts: cfg.interstitial_grace_posts,
          everyNPosts: cfg.interstitial_every_n_posts,
          afterHots: cfg.interstitial_after_hots,
          cooldownSeconds: cfg.interstitial_cooldown_seconds,
        }
      : {
          enabled: false,
          gracePosts: 0,
          everyNPosts: 0,
          afterHots: false,
          cooldownSeconds: 0,
        },
    rewarded: rewardedEnabled
      ? {
          enabled: true,
          ekotutor: {
            amount: cfg.rewarded_ekotutor_amount,
            maxPerDay: cfg.rewarded_ekotutor_max_per_day,
          },
          soluna: {
            amount: cfg.rewarded_soluna_amount,
            maxPerDay: cfg.rewarded_soluna_max_per_day,
          },
          streakFreeze: {
            amount: cfg.rewarded_streak_freeze_amount,
            maxPerDay: cfg.rewarded_streak_freeze_max_per_day,
          },
          mascotEnergy: {
            amount: cfg.rewarded_mascot_energy_amount,
            maxPerDay: cfg.rewarded_mascot_energy_max_per_day,
          },
        }
      : {
          enabled: false,
          ekotutor: { amount: 0, maxPerDay: 0 },
          soluna: { amount: 0, maxPerDay: 0 },
          streakFreeze: { amount: 0, maxPerDay: 0 },
          mascotEnergy: { amount: 0, maxPerDay: 0 },
        },
  };
}

// Pure daily AI quotas & rewarded claims summary builder.
function computeQuotasSummary(rawTier, rawUsage, rawRewardClaims, rawConfig, nowInput = Date.now()) {
  const cfg = mergeConfig(rawConfig);
  const effectiveTier = normalizeEffectiveTier(rawTier);
  const isUnlimited = effectiveTier === 'pro' || effectiveTier === 'teacher';
  const wibInfo = getWibTimeInfo(nowInput);
  const usage = rawUsage && typeof rawUsage === 'object' ? rawUsage : {};
  const claims = rawRewardClaims && typeof rawRewardClaims === 'object' ? rawRewardClaims : {};

  const ekoUsed = toSafeInt(usage.ekotutor_used, 0);
  const ekoBonus = toSafeInt(usage.ekotutor_bonus, 0);
  const solUsed = toSafeInt(usage.soluna_used, 0);
  const solBonus = toSafeInt(usage.soluna_bonus, 0);

  const ekoBase = isUnlimited
    ? null
    : effectiveTier === 'school_partner'
      ? cfg.partner_ekotutor_daily_limit
      : cfg.free_ekotutor_daily_limit;
  const solBase = isUnlimited
    ? null
    : effectiveTier === 'school_partner'
      ? cfg.partner_soluna_daily_limit
      : cfg.free_soluna_daily_limit;

  const rwEkoUsed = toSafeInt(claims.ekotutor_quota, 0);
  const rwSolUsed = toSafeInt(claims.soluna_quota, 0);
  const rwFreezeUsed = toSafeInt(claims.streak_freeze, 0);
  const rwEnergyUsed = toSafeInt(claims.mascot_energy, 0);

  return {
    enforcementEnabled: cfg.quota_enforcement_enabled,
    usageDateWib: wibInfo.wibDate,
    resetAtWib: wibInfo.resetAtWib,
    ekotutor: {
      unlimited: isUnlimited,
      used: ekoUsed,
      baseLimit: ekoBase,
      bonus: ekoBonus,
      totalLimit: isUnlimited ? null : ekoBase + ekoBonus,
      remaining: isUnlimited ? null : Math.max(0, ekoBase + ekoBonus - ekoUsed),
    },
    soluna: {
      unlimited: isUnlimited,
      used: solUsed,
      baseLimit: solBase,
      bonus: solBonus,
      totalLimit: isUnlimited ? null : solBase + solBonus,
      remaining: isUnlimited ? null : Math.max(0, solBase + solBonus - solUsed),
    },
    rewardClaimsToday: {
      ekotutorQuota: {
        used: rwEkoUsed,
        max: cfg.rewarded_ekotutor_max_per_day,
        remaining: Math.max(0, cfg.rewarded_ekotutor_max_per_day - rwEkoUsed),
      },
      solunaQuota: {
        used: rwSolUsed,
        max: cfg.rewarded_soluna_max_per_day,
        remaining: Math.max(0, cfg.rewarded_soluna_max_per_day - rwSolUsed),
      },
      streakFreeze: {
        used: rwFreezeUsed,
        max: cfg.rewarded_streak_freeze_max_per_day,
        remaining: Math.max(0, cfg.rewarded_streak_freeze_max_per_day - rwFreezeUsed),
      },
      mascotEnergy: {
        used: rwEnergyUsed,
        max: cfg.rewarded_mascot_energy_max_per_day,
        remaining: Math.max(0, cfg.rewarded_mascot_energy_max_per_day - rwEnergyUsed),
      },
    },
  };
}

function mapPartnerSchool(rawPartner) {
  if (!rawPartner || typeof rawPartner !== 'object') return null;
  return {
    id: rawPartner.id || null,
    slug: rawPartner.slug || null,
    name: String(rawPartner.name || '').trim() || 'Sekolah Mitra',
    city: String(rawPartner.city || '').trim(),
    accessExpiresAt: rawPartner.access_expires_at || null,
    verificationSource: rawPartner.verification_source || null,
    classId: rawPartner.class_id || null,
    className: rawPartner.class_name || null,
  };
}

function mapSubscription(rawSub) {
  if (!rawSub || typeof rawSub !== 'object') return null;
  return {
    planTier: rawSub.plan_tier || 'free',
    status: rawSub.status || 'inactive',
    billingPeriod: rawSub.billing_period || null,
    provider: rawSub.provider || null,
    entitlementId: rawSub.entitlement_id || 'ekopuncak_pro',
    partnerSchoolId: rawSub.partner_school_id || null,
    productId: rawSub.product_id || null,
    startedAt: rawSub.started_at || null,
    expiresAt: rawSub.expires_at || null,
    willRenew: Boolean(rawSub.will_renew),
    updatedAt: rawSub.updated_at || null,
  };
}

// Pure stable JSON contract builder for GET /api/monetization.
function buildMonetizationStatusPayload(entitlementRow, nowInput = Date.now()) {
  const row = entitlementRow && typeof entitlementRow === 'object' ? entitlementRow : {};
  const effectiveNow = row.server_time_utc || nowInput;
  const wibInfo = getWibTimeInfo(effectiveNow);
  const cfg = mergeConfig(row.config);
  const effectiveTier = normalizeEffectiveTier(row.effective_tier);
  const isPro = effectiveTier === 'pro';
  const isSchoolPartner = effectiveTier === 'school_partner';
  const isTeacher = typeof row.is_teacher === 'boolean' ? row.is_teacher : effectiveTier === 'teacher';
  const hasPremiumAccess = isPro || isSchoolPartner || isTeacher;

  const quotas = computeQuotasSummary(
    effectiveTier,
    row.usage,
    row.reward_claims_today,
    cfg,
    effectiveNow
  );
  if (row.usage_date) {
    quotas.usageDateWib = String(row.usage_date).slice(0, 10);
  }
  if (row.reset_at_wib) {
    quotas.resetAtWib = formatIsoInWib(row.reset_at_wib);
  }

  return {
    ok: true,
    effectiveTier,
    isPro,
    isSchoolPartner,
    isTeacher,
    hasPremiumAccess,
    partnerSchool: mapPartnerSchool(row.partner_school),
    subscription: mapSubscription(row.subscription),
    pricing: computePricing(cfg, effectiveNow),
    quotas,
    adsPolicy: computeAdsPolicy(effectiveTier, cfg),
    serverTimeWib: wibInfo.serverTimeWib,
  };
}

// Pure HTTP 429 AI_QUOTA_EXCEEDED payload builder.
function buildQuotaExceededPayload(quotaRow, nowInput = Date.now()) {
  const row = quotaRow && typeof quotaRow === 'object' ? quotaRow : {};
  const feature = String(row.feature || 'ekotutor').toLowerCase() === 'soluna' ? 'soluna' : 'ekotutor';
  const effectiveTier = normalizeEffectiveTier(row.effective_tier);
  const baseLimit = toSafeInt(
    row.base_limit,
    feature === 'soluna'
      ? effectiveTier === 'school_partner'
        ? DEFAULT_MONETIZATION_CONFIG.partner_soluna_daily_limit
        : DEFAULT_MONETIZATION_CONFIG.free_soluna_daily_limit
      : effectiveTier === 'school_partner'
        ? DEFAULT_MONETIZATION_CONFIG.partner_ekotutor_daily_limit
        : DEFAULT_MONETIZATION_CONFIG.free_ekotutor_daily_limit
  );
  const bonus = toSafeInt(row.bonus, 0);
  const used = toSafeInt(row.used, baseLimit + bonus);
  const wibInfo = getWibTimeInfo(nowInput);
  const resetAtWib = row.reset_at_wib ? formatIsoInWib(row.reset_at_wib) : wibInfo.resetAtWib;
  const adsEnabledAndroid = Boolean(row.ads_enabled_android);
  const rewardedAllowed =
    effectiveTier === 'pro' || effectiveTier === 'teacher'
      ? false
      : typeof row.rewarded_allowed === 'boolean'
        ? row.rewarded_allowed
        : true;

  let errorMessage;
  if (effectiveTier === 'school_partner') {
    errorMessage =
      feature === 'soluna'
        ? 'Batas pemakaian wajar (FUP) harian sesi Soluna 3D mitra sekolahmu sudah tercapai. Kuota akan direset otomatis pukul 00:00 WIB.'
        : 'Batas pemakaian wajar (FUP) harian pesan EkoTutor AI mitra sekolahmu sudah tercapai. Kuota akan direset otomatis pukul 00:00 WIB.';
  } else {
    errorMessage =
      feature === 'soluna'
        ? 'Kuota sesi Soluna 3D harianmu sudah habis. Kuota direset otomatis pukul 00:00 WIB atau tingkatkan ke EkoPuncak Pro.'
        : 'Kuota pesan EkoTutor AI harianmu sudah habis. Kuota direset otomatis pukul 00:00 WIB atau tingkatkan ke EkoPuncak Pro.';
  }

  return {
    ok: false,
    error: errorMessage,
    code: 'AI_QUOTA_EXCEEDED',
    effectiveTier,
    feature,
    used,
    baseLimit,
    bonus,
    remaining: 0,
    resetAtWib,
    rewardedAllowed,
    adsEnabledAndroid,
  };
}

function isMissingMonetizationSchemaError(status, errPayloadOrText) {
  const rawCode =
    errPayloadOrText && typeof errPayloadOrText === 'object'
      ? String(errPayloadOrText.code || '')
      : '';
  const rawText =
    typeof errPayloadOrText === 'string'
      ? errPayloadOrText
      : JSON.stringify(errPayloadOrText || '');
  if (rawCode === '42P01' || rawCode === '42883' || rawCode === 'PGRST202' || rawCode === 'PGRST205') {
    return true;
  }
  if (
    status === 404 &&
    /PGRST202|PGRST205|42P01|42883|does not exist|Could not find the function|Could not find the table/i.test(
      rawText
    )
  ) {
    return true;
  }
  return /\b(?:42P01|42883|PGRST202|PGRST205)\b/.test(rawText);
}

function httpsGetJsonFallback(targetUrl, headers, timeoutMs = AUTH_FALLBACK_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (e) {
      reject(e);
      return;
    }
    const req = https.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: `${parsed.pathname}${parsed.search}`,
        method: 'GET',
        headers,
        family: 4,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          const status = Number(res.statusCode) || 502;
          resolve({ ok: status >= 200 && status < 300, status, text });
        });
      }
    );
    req.on('timeout', () => {
      const err = new Error('https request timeout');
      err.code = 'ETIMEDOUT';
      req.destroy(err);
    });
    req.on('error', (err) => reject(err));
    req.end();
  });
}

// Verifies Supabase JWT server-side. Never trusts client tier/role headers or body flags.
async function verifySupabaseJwt(authInput, opts = {}) {
  const effectiveVerify =
    (opts && typeof opts.verifyJwt === 'function' && opts.verifyJwt) ||
    (testOverrides && typeof testOverrides.verifyJwt === 'function' && testOverrides.verifyJwt) ||
    null;
  if (effectiveVerify) {
    return effectiveVerify(authInput);
  }

  const rawHeader =
    typeof authInput === 'string'
      ? authInput
      : getHeaderCaseInsensitive(authInput, 'authorization');
  const trimmedHeader = String(rawHeader || '').trim();
  const match = trimmedHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/i);
  if (!match) {
    return { ok: false, userId: null, reason: 'missing_bearer', status: 401 };
  }

  const token = match[1];
  const { url: cleanSupabaseUrl, anonKey: cleanAnonKey } = getSupabaseEnv();
  if (!cleanSupabaseUrl || !cleanAnonKey) {
    console.warn('[Monetization Auth] verify_failed reason=missing_supabase_env');
    return { ok: false, userId: null, reason: 'missing_env', status: 503 };
  }

  const cacheKey = `${cleanSupabaseUrl}|${token.slice(-32)}`;
  const cached = tokenUserCache.get(cacheKey);
  if (cached && cached.exp > Date.now()) {
    return { ok: true, userId: cached.userId, email: cached.email, token };
  }

  const fetchImpl = (opts && opts.fetchImpl) || (testOverrides && testOverrides.fetchImpl) || fetch;
  const authUrl = new URL('/auth/v1/user', cleanSupabaseUrl).toString();
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    apikey: cleanAnonKey,
    Accept: 'application/json',
  };

  let status = 0;
  let ok = false;
  let dataObj = null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_FETCH_TIMEOUT_MS);
  try {
    let res = null;
    try {
      res = await fetchImpl(authUrl, {
        method: 'GET',
        headers: authHeaders,
        signal: controller.signal,
      });
    } catch (fetchErr) {
      try {
        const fbRes = await httpsGetJsonFallback(authUrl, authHeaders, AUTH_FALLBACK_TIMEOUT_MS);
        status = fbRes.status;
        ok = fbRes.ok;
        try {
          dataObj = JSON.parse(fbRes.text || '{}');
        } catch (e) {
          dataObj = null;
        }
      } catch (httpsErr) {
        console.warn('[Monetization Auth] verify_failed reason=network_error');
        return { ok: false, userId: null, reason: 'network_error', status: 503 };
      }
    }

    if (res) {
      status = Number(res.status) || 500;
      ok = Boolean(res.ok);
      try {
        if (typeof res.json === 'function') {
          dataObj = await res.json();
        } else if (typeof res.text === 'function') {
          dataObj = JSON.parse((await res.text()) || '{}');
        }
      } catch (e) {
        dataObj = null;
      }
    }
  } finally {
    clearTimeout(timer);
  }

  if (!ok || !dataObj || !dataObj.id) {
    return { ok: false, userId: null, reason: `supabase_status_${status || 401}`, status: 401 };
  }

  const userId = String(dataObj.id);
  const email = String(dataObj.email || '').trim().toLowerCase();
  if (tokenUserCache.size > 1000) tokenUserCache.clear();
  tokenUserCache.set(cacheKey, { userId, email, exp: Date.now() + 120_000 });
  return { ok: true, userId, email, token };
}

// Executes a Supabase service_role RPC with fail-safe handling for missing key or unmigrated schema.
async function callServiceRpc(fnName, params, opts = {}) {
  const supabaseClient =
    (opts && opts.supabaseClient) || (testOverrides && testOverrides.supabaseClient) || null;

  if (supabaseClient && typeof supabaseClient.rpc === 'function') {
    try {
      const rpcResult = await supabaseClient.rpc(fnName, params);
      if (rpcResult && rpcResult.error) {
        const errStatus = Number(rpcResult.status) || 500;
        if (isMissingMonetizationSchemaError(errStatus, rpcResult.error)) {
          console.warn(
            `[Monetization Fail-Safe] rpc=${fnName} reason=schema_not_migrated code=${rpcResult.error.code || 'unknown'}`
          );
          return {
            ok: false,
            degraded: true,
            reason: 'schema_not_migrated',
            code: rpcResult.error.code || null,
          };
        }
        console.warn(
          `[Monetization Fail-Safe] rpc=${fnName} reason=rpc_error detail=${redactSensitive(rpcResult.error.message || rpcResult.error.code || 'unknown')}`
        );
        return {
          ok: false,
          degraded: true,
          reason: 'rpc_error',
          code: rpcResult.error.code || null,
        };
      }
      return { ok: true, degraded: false, data: rpcResult ? rpcResult.data : null };
    } catch (err) {
      console.warn(
        `[Monetization Fail-Safe] rpc=${fnName} reason=rpc_exception detail=${redactSensitive(err && err.message)}`
      );
      return { ok: false, degraded: true, reason: 'rpc_exception' };
    }
  }

  const { url, serviceRoleKey } = getSupabaseEnv();
  if (!url || !serviceRoleKey) {
    console.warn(
      `[Monetization Fail-Safe] rpc=${fnName} reason=missing_service_role_key action=degrade_safely`
    );
    return { ok: false, degraded: true, reason: 'missing_service_role_key' };
  }

  const fetchImpl = (opts && opts.fetchImpl) || (testOverrides && testOverrides.fetchImpl) || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs || RPC_TIMEOUT_MS);

  try {
    const res = await fetchImpl(`${url}/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(params || {}),
      signal: controller.signal,
    });

    if (!res || !res.ok) {
      const status = Number(res && res.status) || 502;
      let errPayload = null;
      let errText = '';
      try {
        if (res && typeof res.text === 'function') {
          errText = await res.text();
          try {
            errPayload = JSON.parse(errText);
          } catch (e) {
            errPayload = null;
          }
        } else if (res && typeof res.json === 'function') {
          errPayload = await res.json();
          errText = JSON.stringify(errPayload || {});
        }
      } catch (e) {}

      if (isMissingMonetizationSchemaError(status, errPayload || errText)) {
        console.warn(
          `[Monetization Fail-Safe] rpc=${fnName} reason=schema_not_migrated status=${status} code=${(errPayload && errPayload.code) || 'unknown'}`
        );
        return {
          ok: false,
          degraded: true,
          reason: 'schema_not_migrated',
          code: (errPayload && errPayload.code) || null,
        };
      }

      console.warn(
        `[Monetization Fail-Safe] rpc=${fnName} reason=http_${status} detail=${redactSensitive(errText)}`
      );
      return {
        ok: false,
        degraded: true,
        reason: `rpc_http_${status}`,
        code: (errPayload && errPayload.code) || null,
      };
    }

    let data = null;
    if (typeof res.json === 'function') {
      data = await res.json().catch(() => null);
    } else if (typeof res.text === 'function') {
      const txt = await res.text().catch(() => '');
      try {
        data = txt ? JSON.parse(txt) : null;
      } catch (e) {
        data = null;
      }
    }

    return { ok: true, degraded: false, data };
  } catch (err) {
    const isAbort = Boolean(err && err.name === 'AbortError');
    console.warn(
      `[Monetization Fail-Safe] rpc=${fnName} reason=${isAbort ? 'timeout' : 'network_error'} detail=${redactSensitive(err && err.message)}`
    );
    return { ok: false, degraded: true, reason: isAbort ? 'rpc_timeout' : 'rpc_network_error' };
  } finally {
    clearTimeout(timer);
  }
}

// Fetches monetization status for an authenticated user, degrading safely if SQL/key not ready.
async function getUserMonetizationStatus(userId, opts = {}) {
  const nowInput = opts.now !== undefined ? opts.now : Date.now();
  const rpcRes = await callServiceRpc('resolve_user_entitlement', { p_user_id: userId }, opts);

  if (rpcRes.ok && rpcRes.data && typeof rpcRes.data === 'object' && rpcRes.data.effective_tier) {
    return buildMonetizationStatusPayload(rpcRes.data, nowInput);
  }

  const fallbackPayload = buildMonetizationStatusPayload(
    {
      user_id: userId,
      effective_tier: 'free',
      is_teacher: false,
      partner_school: null,
      subscription: null,
      usage: { ekotutor_used: 0, ekotutor_bonus: 0, soluna_used: 0, soluna_bonus: 0 },
      reward_claims_today: { ekotutor_quota: 0, soluna_quota: 0, streak_freeze: 0, mascot_energy: 0 },
      config: DEFAULT_MONETIZATION_CONFIG,
    },
    nowInput
  );

  return {
    ...fallbackPayload,
    degraded: true,
    degradedReason: rpcRes.reason || 'invalid_entitlement_response',
  };
}

// Consumes 1 unit of daily AI quota atomically for authenticated users.
// Degrades safely (allows request without blocking live v1.5.9) if SQL/key not yet provisioned.
async function consumeAiQuotaForUser(userId, feature, opts = {}) {
  const cleanFeature = String(feature || '').trim().toLowerCase();
  if (!VALID_FEATURES.includes(cleanFeature)) {
    return { allowed: true, consumed: false, degraded: true, reason: 'invalid_feature' };
  }
  if (!userId) {
    return { allowed: true, consumed: false, degraded: false, reason: 'anonymous_request' };
  }

  const nowInput = opts.now !== undefined ? opts.now : Date.now();
  const rpcRes = await callServiceRpc(
    'consume_ai_quota',
    { p_user_id: userId, p_feature: cleanFeature },
    opts
  );

  if (!rpcRes.ok) {
    return {
      allowed: true,
      consumed: false,
      degraded: true,
      reason: rpcRes.reason || 'rpc_degraded',
    };
  }

  const data = rpcRes.data;
  if (!data || typeof data !== 'object' || typeof data.allowed !== 'boolean') {
    console.warn(
      `[Monetization Fail-Safe] rpc=consume_ai_quota feature=${cleanFeature} reason=malformed_payload`
    );
    return {
      allowed: true,
      consumed: false,
      degraded: true,
      reason: 'malformed_payload',
    };
  }

  if (!data.allowed) {
    return {
      allowed: false,
      consumed: false,
      degraded: false,
      data,
      payload: buildQuotaExceededPayload(data, nowInput),
    };
  }

  return {
    allowed: true,
    consumed: Boolean(data.consumed),
    degraded: false,
    usageDate: data.usage_date || getWibTimeInfo(nowInput).wibDate,
    data,
  };
}

// Pure validator for POST /api/monetization?action=claim-reward request body.
function validateClaimRewardRequest(rawBody) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PAYLOAD',
      error: 'Body JSON permintaan klaim hadiah wajib berupa objek.',
    };
  }

  const rewardType = String(rawBody.rewardType ?? rawBody.reward_type ?? '')
    .trim()
    .toLowerCase();
  if (!VALID_REWARD_TYPES.includes(rewardType)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_REWARD_TYPE',
      error:
        'Jenis hadiah tidak valid. Gunakan ekotutor_quota, soluna_quota, streak_freeze, atau mascot_energy.',
    };
  }

  const claimId = String(rawBody.claimId ?? rawBody.claim_id ?? '').trim();
  if (!CLAIM_ID_REGEX.test(claimId)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_CLAIM_ID',
      error:
        'Parameter claimId wajib diisi (8 sampai 128 karakter huruf, angka, titik dua, garis bawah, atau tanda hubung).',
    };
  }

  const platform = String(rawBody.platform ?? '')
    .trim()
    .toLowerCase();
  if (platform !== 'android') {
    return {
      ok: false,
      status: 400,
      code: 'UNSUPPORTED_PLATFORM',
      error: 'Klaim iklan hadiah hanya didukung pada aplikasi Android resmi.',
    };
  }

  return {
    ok: true,
    data: {
      rewardType,
      claimId,
      platform,
    },
  };
}

// Pure mapper from claim_ad_reward RPC output into stable HTTP status & response contract.
function mapClaimRewardRpcResult(rpcResult, statusSnapshot = null) {
  if (!rpcResult || typeof rpcResult !== 'object') {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'REWARD_STORAGE_UNAVAILABLE',
        error: 'Layanan pencairan hadiah sedang tidak tersedia. Coba beberapa saat lagi.',
      },
    };
  }

  if (rpcResult.ok === true) {
    const rewardType = String(rpcResult.rewardType ?? rpcResult.reward_type ?? '').trim();
    return {
      status: 200,
      body: {
        ok: true,
        duplicate: Boolean(rpcResult.duplicate),
        reward: {
          claimId: String(rpcResult.claimId ?? rpcResult.claim_id ?? '').trim(),
          rewardType,
          grantedAmount: toSafeInt(rpcResult.grantedAmount ?? rpcResult.granted_amount, 0),
          appliedInDb: Boolean(rpcResult.appliedInDb ?? rpcResult.applied_in_db),
          usedToday: toSafeInt(rpcResult.usedToday ?? rpcResult.used_today, 0),
          maxPerDay: toSafeInt(rpcResult.maxPerDay ?? rpcResult.max_per_day, 0),
          remainingClaimsToday: toSafeInt(
            rpcResult.remainingClaimsToday ?? rpcResult.remaining_claims_today,
            0
          ),
          usageDateWib: String(rpcResult.usageDateWib ?? rpcResult.usage_date_wib ?? '').slice(
            0,
            10
          ),
        },
        status: statusSnapshot || null,
      },
    };
  }

  const code = String(rpcResult.code || 'REWARD_CLAIM_FAILED').trim().toUpperCase();

  if (code === 'INVALID_REWARD_TYPE') {
    return {
      status: 400,
      body: {
        ok: false,
        code,
        error:
          'Jenis hadiah tidak valid. Gunakan ekotutor_quota, soluna_quota, streak_freeze, atau mascot_energy.',
      },
    };
  }

  if (code === 'INVALID_CLAIM_ID') {
    return {
      status: 400,
      body: {
        ok: false,
        code,
        error: 'Parameter claimId tidak valid. Gunakan ID klaim unik 8 sampai 128 karakter.',
      },
    };
  }

  if (code === 'UNSUPPORTED_PLATFORM') {
    return {
      status: 400,
      body: {
        ok: false,
        code,
        error: 'Klaim iklan hadiah hanya didukung pada aplikasi Android resmi.',
      },
    };
  }

  if (code === 'USER_NOT_FOUND') {
    return {
      status: 404,
      body: {
        ok: false,
        code,
        error: 'Akun pengguna tidak ditemukan untuk mencairkan hadiah.',
      },
    };
  }

  if (code === 'ADS_DISABLED') {
    return {
      status: 403,
      body: {
        ok: false,
        code,
        error: 'Fitur iklan hadiah sedang tidak aktif saat ini.',
      },
    };
  }

  if (code === 'AD_FREE_TIER') {
    return {
      status: 409,
      body: {
        ok: false,
        code,
        error: 'Akunmu berstatus bebas iklan penuh sehingga tidak perlu mengklaim iklan hadiah.',
      },
    };
  }

  if (code === 'ALREADY_UNLIMITED') {
    return {
      status: 409,
      body: {
        ok: false,
        code,
        error: 'Kuota AI harian pada akunmu sudah tanpa batas.',
      },
    };
  }

  if (code === 'CLAIM_ID_CONFLICT') {
    return {
      status: 409,
      body: {
        ok: false,
        code,
        error: 'ID klaim ini sudah pernah dipakai untuk jenis hadiah yang berbeda.',
      },
    };
  }

  if (code === 'REWARD_COOLDOWN') {
    const retryAfterSeconds = Math.max(
      1,
      toSafeInt(rpcResult.retryAfterSeconds ?? rpcResult.retry_after_seconds, 15, 1)
    );
    return {
      status: 429,
      retryAfterSeconds,
      body: {
        ok: false,
        code,
        retryAfterSeconds,
        error: `Tunggu ${retryAfterSeconds} detik sebelum mengklaim hadiah berikutnya.`,
      },
    };
  }

  if (code === 'REWARD_DAILY_LIMIT_REACHED') {
    const usedToday = toSafeInt(rpcResult.usedToday ?? rpcResult.used_today, 0);
    const maxPerDay = toSafeInt(rpcResult.maxPerDay ?? rpcResult.max_per_day, 0);
    return {
      status: 429,
      body: {
        ok: false,
        code,
        usedToday,
        maxPerDay,
        error:
          'Batas klaim harian untuk hadiah ini sudah tercapai. Batas akan terisi ulang otomatis pukul 00:00 WIB.',
      },
    };
  }

  return {
    status: 500,
    body: {
      ok: false,
      code,
      error: 'Gagal memproses klaim hadiah saat ini. Coba beberapa saat lagi.',
    },
  };
}

// Executes atomic claim_ad_reward RPC via Supabase service_role.
async function claimAdRewardForUser(userId, { rewardType, claimId, platform = 'android' }, opts = {}) {
  const rpcRes = await callServiceRpc(
    'claim_ad_reward',
    {
      p_user_id: userId,
      p_reward_type: rewardType,
      p_claim_id: claimId,
      p_platform: platform,
    },
    opts
  );

  if (!rpcRes.ok) {
    return {
      ok: false,
      unavailable: true,
      reason: rpcRes.reason || 'rpc_unavailable',
    };
  }

  return {
    ok: true,
    unavailable: false,
    data: rpcRes.data,
  };
}

// Refunds 1 unit of daily AI quota if the upstream AI call fails before producing a valid response.
async function refundAiQuotaForUser(userId, feature, usageDate, opts = {}) {
  const cleanFeature = String(feature || '').trim().toLowerCase();
  if (!userId || !VALID_FEATURES.includes(cleanFeature)) {
    return { ok: false, refunded: false };
  }

  const targetDate = usageDate || getWibTimeInfo(opts.now !== undefined ? opts.now : Date.now()).wibDate;
  const rpcRes = await callServiceRpc(
    'refund_ai_quota',
    {
      p_user_id: userId,
      p_feature: cleanFeature,
      p_usage_date: targetDate,
    },
    opts
  );

  if (!rpcRes.ok) {
    console.warn(
      `[Monetization Refund] failed feature=${cleanFeature} reason=${rpcRes.reason || 'unknown'}`
    );
    return { ok: false, refunded: false, degraded: true, reason: rpcRes.reason };
  }

  return {
    ok: true,
    refunded: Boolean(rpcRes.data && rpcRes.data.refunded),
    data: rpcRes.data || null,
  };
}

module.exports = {
  DEFAULT_SUPABASE_ORIGIN,
  DEFAULT_ALLOWED_ORIGINS,
  DEFAULT_MONETIZATION_CONFIG,
  VALID_FEATURES,
  VALID_REWARD_TYPES,
  CLAIM_ID_REGEX,
  cleanEnv,
  normalizeSupabaseOrigin,
  getSupabaseEnv,
  getHeaderCaseInsensitive,
  isAllowedOrigin,
  applySecurityAndCorsHeaders,
  formatIsoInWib,
  getWibTimeInfo,
  computePricing,
  computeAdsPolicy,
  computeQuotasSummary,
  buildMonetizationStatusPayload,
  buildQuotaExceededPayload,
  validateClaimRewardRequest,
  mapClaimRewardRpcResult,
  isMissingMonetizationSchemaError,
  verifySupabaseJwt,
  callServiceRpc,
  getUserMonetizationStatus,
  consumeAiQuotaForUser,
  claimAdRewardForUser,
  refundAiQuotaForUser,
  _setTestOverrides: setTestOverrides,
  _clearTestOverrides: clearTestOverrides,
};
