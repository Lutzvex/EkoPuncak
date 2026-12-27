// Pure JS helpers for AdMob Android integration (zero React Native imports for Node unit tests).
// Enforces dev TestIds safety, prod unit ID validation (blocks Google test IDs),
// strict tier & Exam Guard gates (0 ads for pro, teacher, Exam Guard; 0 interstitial for school_partner),
// WIB daily counters, claimId generation matching backend regex, and calm Indonesian response mapping.

export const GOOGLE_TEST_APP_ID_ANDROID = 'ca-app-pub-3940256099942544~3347511713';
export const GOOGLE_TEST_PUBLISHER_PREFIX = 'ca-app-pub-3940256099942544/';

export const GOOGLE_TEST_AD_UNIT_IDS = Object.freeze({
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
});

export const DEFAULT_INTERSTITIAL_DAILY_CAP = 6;

const AD_UNIT_ID_REGEX = /^ca-app-pub-\d+\/\d+$/;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export const REWARD_META = Object.freeze({
  ekotutor_quota: Object.freeze({
    rewardType: 'ekotutor_quota',
    policyKey: 'ekotutor',
    claimsKey: 'ekotutorQuota',
    defaultAmount: 3,
    defaultMaxPerDay: 3,
    shortLabel: '+3 Pesan EkoTutor',
    buttonLabel: 'Tonton Iklan (+3 Pesan EkoTutor)',
    grantedLabel: '+3 pesan EkoTutor AI',
  }),
  soluna_quota: Object.freeze({
    rewardType: 'soluna_quota',
    policyKey: 'soluna',
    claimsKey: 'solunaQuota',
    defaultAmount: 1,
    defaultMaxPerDay: 2,
    shortLabel: '+1 Sesi Soluna 3D',
    buttonLabel: 'Tonton Iklan (+1 Sesi Soluna 3D)',
    grantedLabel: '+1 sesi Soluna 3D',
  }),
  streak_freeze: Object.freeze({
    rewardType: 'streak_freeze',
    policyKey: 'streakFreeze',
    claimsKey: 'streakFreeze',
    defaultAmount: 1,
    defaultMaxPerDay: 1,
    shortLabel: '+1 Streak Freeze',
    buttonLabel: 'Tonton Iklan (+1 Streak Freeze)',
    grantedLabel: '+1 Streak Freeze',
  }),
  mascot_energy: Object.freeze({
    rewardType: 'mascot_energy',
    policyKey: 'mascotEnergy',
    claimsKey: 'mascotEnergy',
    defaultAmount: 1,
    defaultMaxPerDay: 3,
    shortLabel: '+1 Energi Maskot',
    buttonLabel: 'Tonton Iklan (+1 Energi Maskot)',
    grantedLabel: '+1 Energi Maskot',
  }),
});

function cleanString(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim();
}

function toNonNegInt(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.floor(n));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

// Pure Asia/Jakarta (WIB, UTC+7) YYYY-MM-DD calculator for local daily counters.
export function getCurrentWibDateString(nowMs = Date.now()) {
  const safeMs = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const wib = new Date(safeMs + WIB_OFFSET_MS);
  return `${wib.getUTCFullYear()}-${pad2(wib.getUTCMonth() + 1)}-${pad2(wib.getUTCDate())}`;
}

// Resolves AdMob unit ID safely:
// - Dev: ALWAYS returns Google official TestIds (protects AdMob account from self-click ban)
// - Production: validates format ca-app-pub-XXXX/YYYY and strictly blocks Google test publisher ID
export function resolveAdUnitId({ isDev = false, adType = 'interstitial', prodUnitId = '' } = {}) {
  const normalizedType = adType === 'rewarded' ? 'rewarded' : 'interstitial';

  if (isDev) {
    return {
      unitId: GOOGLE_TEST_AD_UNIT_IDS[normalizedType],
      isTestUnit: true,
      reason: 'dev_test_unit',
    };
  }

  const cleanProd = cleanString(prodUnitId);
  if (!cleanProd) {
    return {
      unitId: null,
      isTestUnit: false,
      reason: 'missing_prod_unit_id',
    };
  }

  if (!AD_UNIT_ID_REGEX.test(cleanProd)) {
    return {
      unitId: null,
      isTestUnit: false,
      reason: 'invalid_unit_id_format',
    };
  }

  if (cleanProd.startsWith(GOOGLE_TEST_PUBLISHER_PREFIX)) {
    return {
      unitId: null,
      isTestUnit: false,
      reason: 'test_unit_blocked_in_prod',
    };
  }

  return {
    unitId: cleanProd,
    isTestUnit: false,
    reason: 'ok',
  };
}

// Strict gate before initializing MobileAds SDK:
// ZERO initialization for guests, Exam Guard, ads_enabled_android=false, pro, or teacher.
export function canInitializeAdMob({
  isLoggedIn = false,
  status = null,
  examGuardActive = false,
  isNativeAvailable = false,
} = {}) {
  if (isNativeAvailable !== true) return false;
  if (isLoggedIn !== true) return false;
  if (examGuardActive === true) return false;
  if (!status || typeof status !== 'object') return false;
  const tier = cleanString(status.effectiveTier).toLowerCase();
  if (tier === 'pro' || tier === 'teacher') return false;
  const policy = status.adsPolicy;
  if (!policy || typeof policy !== 'object') return false;
  if (policy.adsEnabledAndroid !== true) return false;
  if (policy.adFree === true) return false;
  return true;
}

// Interstitial eligibility check matching server adsPolicy.interstitial:
// - Free tier only (never shown to school_partner, pro, or teacher accounts)
// - Enforces gracePosts, everyNPosts, afterHots, cooldownSeconds, and daily WIB cap
export function canShowInterstitial({
  status = null,
  isLoggedIn = false,
  examGuardActive = false,
  isNativeAvailable = false,
  completedSessionsCount = 0,
  lastShownAtMs = 0,
  shownTodayCount = 0,
  todayWib = '',
  storedDateWib = '',
  nowMs = Date.now(),
  contextTag = 'mountain_pos',
} = {}) {
  const effectiveToday = cleanString(todayWib) || getCurrentWibDateString(nowMs);
  const cleanStoredDate = cleanString(storedDateWib);
  const isNewWibDay = Boolean(cleanStoredDate && cleanStoredDate !== effectiveToday);
  const effectiveShownToday = isNewWibDay ? 0 : toNonNegInt(shownTodayCount, 0);

  const deny = (reason, extra = {}) => ({
    allowed: false,
    reason,
    effectiveShownToday,
    cooldownRemainingSec: 0,
    ...extra,
  });

  if (isNativeAvailable !== true) return deny('native_unavailable');
  if (isLoggedIn !== true) return deny('guest_user');
  if (examGuardActive === true) return deny('exam_guard_active');
  if (!status || typeof status !== 'object' || !status.adsPolicy) return deny('missing_status');

  const tier = cleanString(status.effectiveTier).toLowerCase();
  if (tier !== 'free') return deny('tier_no_interstitial');

  const policy = status.adsPolicy;
  if (policy.adFree === true) return deny('ad_free_tier');
  if (policy.adsEnabledAndroid !== true || policy.effectiveInterstitialActiveAndroid !== true) {
    return deny('interstitial_disabled');
  }

  const intCfg = policy.interstitial && typeof policy.interstitial === 'object' ? policy.interstitial : {};
  if (intCfg.enabled === false) return deny('interstitial_disabled');

  const gracePosts = toNonNegInt(intCfg.gracePosts, 3);
  const everyNPosts = Math.max(1, toNonNegInt(intCfg.everyNPosts, 2));
  const afterHots = intCfg.afterHots !== false;
  const cooldownSeconds = toNonNegInt(intCfg.cooldownSeconds, 240);
  const maxPerDay = Math.max(1, toNonNegInt(intCfg.maxPerDay, DEFAULT_INTERSTITIAL_DAILY_CAP));

  if (effectiveShownToday >= maxPerDay) {
    return deny('daily_cap_reached');
  }

  const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const safeLastShown = Number(lastShownAtMs) || 0;
  if (safeLastShown > 0 && cooldownSeconds > 0) {
    const elapsedMs = safeNow - safeLastShown;
    const cooldownMs = cooldownSeconds * 1000;
    if (elapsedMs >= 0 && elapsedMs < cooldownMs) {
      return deny('cooldown_active', {
        cooldownRemainingSec: Math.max(1, Math.ceil((cooldownMs - elapsedMs) / 1000)),
      });
    }
  }

  const sessions = toNonNegInt(completedSessionsCount, 0);
  if (sessions <= gracePosts) {
    return deny('grace_period');
  }

  if (contextTag === 'hots_complete') {
    if (!afterHots) return deny('after_hots_disabled');
    return {
      allowed: true,
      reason: 'ok',
      effectiveShownToday,
      cooldownRemainingSec: 0,
    };
  }

  if ((sessions - gracePosts) % everyNPosts !== 0) {
    return deny('interval_not_reached');
  }

  return {
    allowed: true,
    reason: 'ok',
    effectiveShownToday,
    cooldownRemainingSec: 0,
  };
}

// Voluntary Rewarded Ad eligibility check for free & school_partner (0 for pro, teacher, Exam Guard).
export function canOfferRewardedAd({
  status = null,
  isLoggedIn = false,
  examGuardActive = false,
  isNativeAvailable = false,
  rewardType = 'ekotutor_quota',
} = {}) {
  const cleanType = cleanString(rewardType).toLowerCase();
  const meta = REWARD_META[cleanType] || null;
  if (!meta) {
    return {
      allowed: false,
      reason: 'invalid_reward_type',
      rewardType: cleanType,
      amount: 0,
      usedToday: 0,
      maxPerDay: 0,
      remainingClaimsToday: 0,
    };
  }

  const policy = status && typeof status === 'object' ? status.adsPolicy : null;
  const rewardCfg =
    policy && policy.rewarded && typeof policy.rewarded === 'object'
      ? policy.rewarded[meta.policyKey] || null
      : null;
  const claimsObj =
    status &&
    status.quotas &&
    status.quotas.rewardClaimsToday &&
    typeof status.quotas.rewardClaimsToday === 'object'
      ? status.quotas.rewardClaimsToday[meta.claimsKey] || null
      : null;

  const amount = rewardCfg ? toNonNegInt(rewardCfg.amount, meta.defaultAmount) : meta.defaultAmount;
  const maxPerDay = claimsObj
    ? toNonNegInt(claimsObj.max, rewardCfg ? toNonNegInt(rewardCfg.maxPerDay, meta.defaultMaxPerDay) : meta.defaultMaxPerDay)
    : rewardCfg
      ? toNonNegInt(rewardCfg.maxPerDay, meta.defaultMaxPerDay)
      : meta.defaultMaxPerDay;
  const usedToday = claimsObj ? toNonNegInt(claimsObj.used, 0) : 0;
  const remainingClaimsToday = claimsObj
    ? toNonNegInt(claimsObj.remaining, Math.max(0, maxPerDay - usedToday))
    : Math.max(0, maxPerDay - usedToday);

  const base = {
    rewardType: meta.rewardType,
    shortLabel: meta.shortLabel,
    buttonLabel: meta.buttonLabel,
    grantedLabel: meta.grantedLabel,
    amount,
    usedToday,
    maxPerDay,
    remainingClaimsToday,
  };

  if (isNativeAvailable !== true) return { ...base, allowed: false, reason: 'native_unavailable' };
  if (isLoggedIn !== true) return { ...base, allowed: false, reason: 'guest_user' };
  if (examGuardActive === true) return { ...base, allowed: false, reason: 'exam_guard_active' };
  if (!status || !policy) return { ...base, allowed: false, reason: 'missing_status' };

  const tier = cleanString(status.effectiveTier).toLowerCase();
  if (policy.adFree === true || tier === 'pro' || tier === 'teacher') {
    return { ...base, allowed: false, reason: 'ad_free_tier' };
  }

  if (policy.adsEnabledAndroid !== true || policy.effectiveRewardedActiveAndroid !== true) {
    return { ...base, allowed: false, reason: 'rewarded_disabled' };
  }

  if (amount < 1 || maxPerDay < 1) {
    return { ...base, allowed: false, reason: 'reward_disabled' };
  }

  if (remainingClaimsToday <= 0) {
    return { ...base, allowed: false, reason: 'daily_limit_reached' };
  }

  return { ...base, allowed: true, reason: 'ok' };
}

// Generates a backend-compliant claimId matching /^[A-Za-z0-9:_-]{8,128}$/.
export function generateRewardClaimId(
  rewardType = 'ekotutor_quota',
  nowMs = Date.now(),
  randomSuffix = null
) {
  const prefixMap = {
    ekotutor_quota: 'eko',
    soluna_quota: 'sol',
    streak_freeze: 'frz',
    mascot_energy: 'eng',
  };
  const prefix = prefixMap[cleanString(rewardType).toLowerCase()] || 'rwd';
  const safeNow = Number.isFinite(Number(nowMs)) && Number(nowMs) > 0 ? Math.floor(Number(nowMs)) : Date.now();
  const tsPart = safeNow.toString(36);
  const rawRand =
    randomSuffix !== null && randomSuffix !== undefined
      ? cleanString(randomSuffix).replace(/[^A-Za-z0-9_-]/g, '')
      : Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  const safeRand = rawRand.length >= 4 ? rawRand.slice(0, 24) : `${rawRand}0000`.slice(0, 8);
  return `adm_${prefix}_${tsPart}_${safeRand}`.slice(0, 128);
}

// Maps POST /api/monetization?action=claim-reward responses into calm Indonesian UI notices.
export function classifyRewardClaimResponse(httpStatus, payload = null) {
  const status = Number(httpStatus) || 0;
  const body = payload && typeof payload === 'object' ? payload : {};
  const code = cleanString(body.code).toUpperCase();

  if (status === 200 && body.ok === true) {
    const rw = body.reward && typeof body.reward === 'object' ? body.reward : {};
    const rwType = cleanString(rw.rewardType).toLowerCase();
    const meta = REWARD_META[rwType] || null;
    const isDuplicate = Boolean(body.duplicate);
    const grantedLabel = meta ? meta.grantedLabel : 'bonus harian';

    return {
      ok: true,
      duplicate: isDuplicate,
      category: isDuplicate ? 'duplicate' : 'success',
      severity: 'success',
      retryable: false,
      message: isDuplicate
        ? `Bonus ${grantedLabel} dari iklan ini sudah masuk ke akunmu sebelumnya.`
        : `Bonus ${grantedLabel} berhasil ditambahkan ke akunmu.`,
    };
  }

  if (status === 403 || code === 'ADS_DISABLED') {
    return {
      ok: false,
      duplicate: false,
      category: 'ads_disabled',
      severity: 'info',
      retryable: false,
      message: cleanString(body.error) || 'Fitur iklan hadiah sedang tidak aktif saat ini.',
    };
  }

  if (status === 409 && (code === 'AD_FREE_TIER' || code === 'ALREADY_UNLIMITED')) {
    return {
      ok: false,
      duplicate: false,
      category: 'ad_free',
      severity: 'info',
      retryable: false,
      message:
        cleanString(body.error) ||
        'Akunmu sudah memiliki akses tanpa iklan dan kuota AI tanpa batas.',
    };
  }

  if (status === 409 && code === 'CLAIM_ID_CONFLICT') {
    return {
      ok: false,
      duplicate: false,
      category: 'conflict',
      severity: 'error',
      retryable: false,
      message:
        cleanString(body.error) ||
        'Klaim hadiah ini sudah tercatat untuk fitur lain. Coba muat ulang status kuota.',
    };
  }

  if (status === 429 && code === 'REWARD_COOLDOWN') {
    const retryAfterSeconds = Math.max(1, toNonNegInt(body.retryAfterSeconds, 15));
    return {
      ok: false,
      duplicate: false,
      category: 'cooldown',
      severity: 'info',
      retryable: true,
      retryAfterSeconds,
      message: `Tunggu ${retryAfterSeconds} detik lalu ketuk "Coba Klaim Lagi" untuk mencairkan bonusmu.`,
    };
  }

  if (status === 429 && code === 'REWARD_DAILY_LIMIT_REACHED') {
    return {
      ok: false,
      duplicate: false,
      category: 'daily_limit',
      severity: 'info',
      retryable: false,
      message:
        cleanString(body.error) ||
        'Batas klaim bonus harian untuk fitur ini sudah tercapai. Akan direset pukul 00:00 WIB.',
    };
  }

  if (status === 401 || code === 'AUTH_REQUIRED') {
    return {
      ok: false,
      duplicate: false,
      category: 'auth_required',
      severity: 'error',
      retryable: false,
      message: 'Sesi login perlu diperbarui sebelum mencairkan bonus. Silakan muat ulang atau masuk kembali.',
    };
  }

  if (status === 400) {
    return {
      ok: false,
      duplicate: false,
      category: 'invalid_request',
      severity: 'error',
      retryable: false,
      message: cleanString(body.error) || 'Permintaan klaim bonus tidak dapat diproses.',
    };
  }

  return {
    ok: false,
    duplicate: false,
    category: 'retryable_error',
    severity: 'error',
    retryable: true,
    message:
      'Koneksi terganggu saat mencairkan bonus. Ketuk "Coba Klaim Lagi" tanpa perlu menonton ulang iklan.',
  };
}

export default {
  GOOGLE_TEST_APP_ID_ANDROID,
  GOOGLE_TEST_AD_UNIT_IDS,
  DEFAULT_INTERSTITIAL_DAILY_CAP,
  REWARD_META,
  getCurrentWibDateString,
  resolveAdUnitId,
  canInitializeAdMob,
  canShowInterstitial,
  canOfferRewardedAd,
  generateRewardClaimId,
  classifyRewardClaimResponse,
};
