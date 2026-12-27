// Pure JS helpers for EkoPuncak Mobile 3-tier monetization (zero React Native imports for Node unit tests).
// Matches backend GET /api/monetization and HTTP 429 AI_QUOTA_EXCEEDED contracts 100%.

export const MONETIZATION_API_ORIGIN = 'https://www.ekopuncak.my.id';
export const MONETIZATION_API_PATH = '/api/monetization';
export const MONETIZATION_ENDPOINT = `${MONETIZATION_API_ORIGIN}${MONETIZATION_API_PATH}`;
export const FOREGROUND_REFRESH_THROTTLE_MS = 60_000;
export const CACHE_FRESH_TTL_MS = 45_000;

const VALID_TIERS = new Set(['free', 'school_partner', 'pro', 'teacher']);

export const DEFAULT_PRICING = Object.freeze({
  currency: 'IDR',
  proPaywallEnabled: true,
  promoActive: true,
  promoFlag: true,
  promoLabel: 'Promo Launch 6 Bulan (-30%)',
  promoDiscountPercent: 30,
  promoStartsAt: null,
  promoEndsAt: null,
  monthly: Object.freeze({
    normalIdr: 50000,
    promoIdr: 35000,
    activeIdr: 35000,
    discountPercent: 30,
  }),
  annual: Object.freeze({
    normalIdr: 399000,
    promoIdr: 279000,
    activeIdr: 279000,
    discountPercent: 30,
  }),
});

function toFiniteInt(val, fallback = 0, min = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.floor(n));
}

function toNullableInt(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
}

export function normalizeTier(rawTier) {
  const cleaned = String(rawTier || 'free').trim().toLowerCase();
  return VALID_TIERS.has(cleaned) ? cleaned : 'free';
}

export function normalizeFeature(rawFeature) {
  return String(rawFeature || 'ekotutor').trim().toLowerCase() === 'soluna'
    ? 'soluna'
    : 'ekotutor';
}

export function isLegacyDemoUserId(userId, email = '') {
  const uid = String(userId || '').trim().toLowerCase();
  const em = String(email || '').trim().toLowerCase();
  return (
    !uid ||
    uid.startsWith('demo-') ||
    em === 'raka.pratama@ekopuncak.id' ||
    em === 'raka.demo@ekopuncak.id'
  );
}

// Deterministic IDR currency formatter: 35000 -> "Rp35.000", 279000 -> "Rp279.000".
export function formatRupiah(amount) {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  const grouped = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp${grouped}`;
}

function parsePricingPlan(rawPlan, fallbackPlan) {
  const p = rawPlan && typeof rawPlan === 'object' ? rawPlan : {};
  const normalIdr = toFiniteInt(p.normalIdr, fallbackPlan.normalIdr);
  const promoIdr = toFiniteInt(p.promoIdr, fallbackPlan.promoIdr);
  const activeIdr = toFiniteInt(p.activeIdr, fallbackPlan.activeIdr);
  const discountPercent = Math.min(100, toFiniteInt(p.discountPercent, fallbackPlan.discountPercent));
  return { normalIdr, promoIdr, activeIdr, discountPercent };
}

function parseFeatureQuota(rawQuota, isUnlimited, fallbackLimit) {
  const q = rawQuota && typeof rawQuota === 'object' ? rawQuota : {};
  const unlimited = typeof q.unlimited === 'boolean' ? q.unlimited : Boolean(isUnlimited);
  const used = toFiniteInt(q.used, 0);
  const bonus = toFiniteInt(q.bonus, 0);
  if (unlimited) {
    return {
      unlimited: true,
      used,
      baseLimit: null,
      bonus,
      totalLimit: null,
      remaining: null,
    };
  }
  const baseLimit = toNullableInt(q.baseLimit);
  const resolvedBase = baseLimit !== null ? baseLimit : fallbackLimit;
  const rawTotal = toNullableInt(q.totalLimit);
  const totalLimit = rawTotal !== null ? rawTotal : resolvedBase + bonus;
  const rawRemaining = toNullableInt(q.remaining);
  const remaining = rawRemaining !== null ? rawRemaining : Math.max(0, totalLimit - used);
  return {
    unlimited: false,
    used,
    baseLimit: resolvedBase,
    bonus,
    totalLimit,
    remaining,
  };
}

// Strictly parses GET /api/monetization payload (monthly + annual pricing, 4 tiers, quotas, adsPolicy).
export function parseMonetizationPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const effectiveTier = normalizeTier(raw.effectiveTier);
  const isPro = typeof raw.isPro === 'boolean' ? raw.isPro : effectiveTier === 'pro';
  const isSchoolPartner =
    typeof raw.isSchoolPartner === 'boolean'
      ? raw.isSchoolPartner
      : effectiveTier === 'school_partner';
  const isTeacher =
    typeof raw.isTeacher === 'boolean' ? raw.isTeacher : effectiveTier === 'teacher';
  const hasPremiumAccess = Boolean(
    typeof raw.hasPremiumAccess === 'boolean'
      ? raw.hasPremiumAccess || isPro || isSchoolPartner || isTeacher
      : isPro || isSchoolPartner || isTeacher
  );

  const rawPartner =
    raw.partnerSchool && typeof raw.partnerSchool === 'object' ? raw.partnerSchool : null;
  const partnerSchool = rawPartner
    ? {
        id: rawPartner.id || null,
        slug: rawPartner.slug || null,
        name: String(rawPartner.name || '').trim() || 'Sekolah Mitra',
        city: String(rawPartner.city || '').trim(),
        accessExpiresAt: rawPartner.accessExpiresAt || null,
        verificationSource: rawPartner.verificationSource || null,
        classId: rawPartner.classId || null,
        className: rawPartner.className || null,
      }
    : null;

  const subscription =
    raw.subscription && typeof raw.subscription === 'object' ? { ...raw.subscription } : null;

  const rawPricing = raw.pricing && typeof raw.pricing === 'object' ? raw.pricing : {};
  const promoActive =
    typeof rawPricing.promoActive === 'boolean'
      ? rawPricing.promoActive
      : DEFAULT_PRICING.promoActive;
  const pricing = {
    currency: String(rawPricing.currency || DEFAULT_PRICING.currency).trim() || 'IDR',
    proPaywallEnabled:
      typeof rawPricing.proPaywallEnabled === 'boolean'
        ? rawPricing.proPaywallEnabled
        : DEFAULT_PRICING.proPaywallEnabled,
    promoActive,
    promoFlag: typeof rawPricing.promoFlag === 'boolean' ? rawPricing.promoFlag : promoActive,
    promoLabel:
      String(rawPricing.promoLabel || DEFAULT_PRICING.promoLabel).trim() ||
      DEFAULT_PRICING.promoLabel,
    promoDiscountPercent: promoActive
      ? Math.min(100, toFiniteInt(rawPricing.promoDiscountPercent, DEFAULT_PRICING.promoDiscountPercent))
      : 0,
    promoStartsAt: rawPricing.promoStartsAt || null,
    promoEndsAt: rawPricing.promoEndsAt || null,
    monthly: parsePricingPlan(rawPricing.monthly, {
      ...DEFAULT_PRICING.monthly,
      activeIdr: promoActive ? DEFAULT_PRICING.monthly.promoIdr : DEFAULT_PRICING.monthly.normalIdr,
      discountPercent: promoActive ? 30 : 0,
    }),
    annual: parsePricingPlan(rawPricing.annual, {
      ...DEFAULT_PRICING.annual,
      activeIdr: promoActive ? DEFAULT_PRICING.annual.promoIdr : DEFAULT_PRICING.annual.normalIdr,
      discountPercent: promoActive ? 30 : 0,
    }),
  };

  const isUnlimited = effectiveTier === 'pro' || effectiveTier === 'teacher';
  const rawQuotas = raw.quotas && typeof raw.quotas === 'object' ? raw.quotas : {};
  const ekoFallback = effectiveTier === 'school_partner' ? 20 : 5;
  const solFallback = effectiveTier === 'school_partner' ? 3 : 1;

  const quotas = {
    enforcementEnabled:
      typeof rawQuotas.enforcementEnabled === 'boolean' ? rawQuotas.enforcementEnabled : true,
    usageDateWib: String(rawQuotas.usageDateWib || ''),
    resetAtWib: String(rawQuotas.resetAtWib || ''),
    ekotutor: parseFeatureQuota(rawQuotas.ekotutor, isUnlimited, ekoFallback),
    soluna: parseFeatureQuota(rawQuotas.soluna, isUnlimited, solFallback),
    rewardClaimsToday:
      rawQuotas.rewardClaimsToday && typeof rawQuotas.rewardClaimsToday === 'object'
        ? { ...rawQuotas.rewardClaimsToday }
        : null,
  };

  const rawAds = raw.adsPolicy && typeof raw.adsPolicy === 'object' ? raw.adsPolicy : {};
  const adsEnabledAndroid = Boolean(rawAds.adsEnabledAndroid);
  const adFree =
    typeof rawAds.adFree === 'boolean'
      ? rawAds.adFree
      : effectiveTier === 'pro' || effectiveTier === 'teacher';
  const interstitialEnabled =
    typeof rawAds.interstitialEnabled === 'boolean'
      ? rawAds.interstitialEnabled
      : effectiveTier === 'free';
  const rewardedEnabled =
    typeof rawAds.rewardedEnabled === 'boolean'
      ? rawAds.rewardedEnabled
      : effectiveTier === 'free' || effectiveTier === 'school_partner';

  const adsPolicy = {
    adsEnabledAndroid,
    adFree,
    interstitialEnabled,
    rewardedEnabled,
    effectiveInterstitialActiveAndroid:
      typeof rawAds.effectiveInterstitialActiveAndroid === 'boolean'
        ? rawAds.effectiveInterstitialActiveAndroid
        : Boolean(adsEnabledAndroid && !adFree && interstitialEnabled),
    effectiveRewardedActiveAndroid:
      typeof rawAds.effectiveRewardedActiveAndroid === 'boolean'
        ? rawAds.effectiveRewardedActiveAndroid
        : Boolean(adsEnabledAndroid && !adFree && rewardedEnabled),
    examGuardSuppressesAllAds: rawAds.examGuardSuppressesAllAds !== false,
    interstitial:
      rawAds.interstitial && typeof rawAds.interstitial === 'object'
        ? { ...rawAds.interstitial }
        : null,
    rewarded:
      rawAds.rewarded && typeof rawAds.rewarded === 'object' ? { ...rawAds.rewarded } : null,
  };

  return {
    effectiveTier,
    isPro,
    isSchoolPartner,
    isTeacher,
    hasPremiumAccess,
    partnerSchool,
    subscription,
    pricing,
    quotas,
    adsPolicy,
    serverTimeWib: String(raw.serverTimeWib || ''),
    degraded: Boolean(raw.degraded),
  };
}

// Maps all 4 account tiers into calm, ADHD-friendly badge metadata.
export function getTierBadgeMeta(status) {
  const st = status && typeof status === 'object' ? status : null;
  if (!st) {
    return {
      tier: 'free',
      label: 'Paket Gratis',
      shortLabel: 'Gratis',
      tone: 'free',
      hasPremiumAccess: false,
      showUpgradeCta: false,
      showPartnerInfo: false,
      summary: 'Status paket sedang disiapkan.',
    };
  }

  const tier = normalizeTier(st.effectiveTier);
  if (tier === 'pro') {
    return {
      tier: 'pro',
      label: 'PRO',
      shortLabel: 'PRO',
      tone: 'pro',
      hasPremiumAccess: true,
      showUpgradeCta: false,
      showPartnerInfo: false,
      summary: 'EkoPuncak Pro aktif. EkoTutor AI dan Soluna 3D tersedia tanpa batas harian.',
    };
  }

  if (tier === 'teacher') {
    return {
      tier: 'teacher',
      label: 'Akun Guru',
      shortLabel: 'Guru',
      tone: 'teacher',
      hasPremiumAccess: true,
      showUpgradeCta: false,
      showPartnerInfo: false,
      summary: 'Akun Pendidik aktif. EkoTutor AI tersedia tanpa batas harian untuk perangkat ajar.',
    };
  }

  if (tier === 'school_partner') {
    const schoolName = String((st.partnerSchool && st.partnerSchool.name) || '').trim();
    const label = schoolName ? `Mitra ${schoolName}` : 'Mitra Sekolah';
    return {
      tier: 'school_partner',
      label,
      shortLabel: label,
      tone: 'partner',
      hasPremiumAccess: true,
      showUpgradeCta: false,
      showPartnerInfo: true,
      summary: schoolName
        ? `Akses fitur premium gratis aktif melalui kemitraan ${schoolName} dengan batas pemakaian wajar (FUP) harian.`
        : 'Akses fitur premium gratis aktif melalui kemitraan sekolah dengan batas pemakaian wajar (FUP) harian.',
    };
  }

  const paywallEnabled = !(st.pricing && st.pricing.proPaywallEnabled === false);
  return {
    tier: 'free',
    label: 'Paket Gratis',
    shortLabel: 'Gratis',
    tone: 'free',
    hasPremiumAccess: false,
    showUpgradeCta: paywallEnabled,
    showPartnerInfo: false,
    summary: 'Kuota EkoTutor AI dan Soluna 3D terisi ulang otomatis setiap pukul 00:00 WIB.',
  };
}

// Formats calm quota pill display for EkoTutor or Soluna.
export function formatQuotaPill(status, feature) {
  const feat = normalizeFeature(feature);
  const featLabel = feat === 'soluna' ? 'Soluna' : 'EkoTutor';
  if (!status || !status.quotas || status.quotas.enforcementEnabled !== true) {
    return {
      visible: false,
      feature: feat,
      text: '',
      compactText: '',
      ariaLabel: '',
      tone: 'neutral',
      isUnlimited: false,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: 0,
      baseLimit: null,
      bonus: 0,
    };
  }

  const tier = normalizeTier(status.effectiveTier);
  const q = status.quotas[feat] || null;
  if (tier === 'pro' || (q && q.unlimited && tier !== 'teacher')) {
    return {
      visible: true,
      feature: feat,
      text: 'PRO · Unlimited',
      compactText: 'Unlimited',
      ariaLabel: `Kuota ${featLabel} tanpa batas harian untuk akun Pro`,
      tone: 'pro',
      isUnlimited: true,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: q ? toFiniteInt(q.used, 0) : 0,
      baseLimit: null,
      bonus: q ? toFiniteInt(q.bonus, 0) : 0,
    };
  }

  if (tier === 'teacher') {
    return {
      visible: true,
      feature: feat,
      text: 'Guru · Unlimited',
      compactText: 'Unlimited',
      ariaLabel: `Kuota ${featLabel} tanpa batas harian untuk akun Guru`,
      tone: 'teacher',
      isUnlimited: true,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: q ? toFiniteInt(q.used, 0) : 0,
      baseLimit: null,
      bonus: q ? toFiniteInt(q.bonus, 0) : 0,
    };
  }

  const fallbackBase =
    feat === 'soluna'
      ? tier === 'school_partner'
        ? 3
        : 1
      : tier === 'school_partner'
        ? 20
        : 5;
  const baseLimit = q && q.baseLimit !== null ? toFiniteInt(q.baseLimit, fallbackBase) : fallbackBase;
  const bonus = q ? toFiniteInt(q.bonus, 0) : 0;
  const totalLimit = q && q.totalLimit !== null ? toFiniteInt(q.totalLimit, baseLimit + bonus) : baseLimit + bonus;
  const used = q ? toFiniteInt(q.used, 0) : 0;
  const remaining = q && q.remaining !== null ? toFiniteInt(q.remaining, 0) : Math.max(0, totalLimit - used);
  const isExhausted = remaining <= 0;

  return {
    visible: true,
    feature: feat,
    text: `${featLabel} ${remaining}/${totalLimit}`,
    compactText: `${remaining}/${totalLimit}`,
    ariaLabel: `Sisa kuota harian ${featLabel}: ${remaining} dari ${totalLimit}`,
    tone: isExhausted ? 'exhausted' : tier === 'school_partner' ? 'partner' : 'neutral',
    isUnlimited: false,
    isExhausted,
    remaining,
    totalLimit,
    used,
    baseLimit,
    bonus,
  };
}

// Checks whether the WIB midnight reset timestamp has already passed.
export function isPastResetAtWib(statusOrIso, nowMs = Date.now()) {
  const iso =
    typeof statusOrIso === 'string'
      ? statusOrIso
      : statusOrIso && statusOrIso.quotas && statusOrIso.quotas.resetAtWib;
  if (!iso) return false;
  const resetMs = Date.parse(String(iso));
  if (!Number.isFinite(resetMs)) return false;
  const currentMs = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
  return currentMs >= resetMs;
}

// Returns true when an AppState foreground refresh should be skipped to prevent API spam.
// Always allows refresh if never fetched yet or if resetAtWib has elapsed.
export function shouldThrottleForegroundRefresh(
  lastFetchedAt,
  nowMs = Date.now(),
  resetAtWib = '',
  minIntervalMs = FOREGROUND_REFRESH_THROTTLE_MS
) {
  const last = Number(lastFetchedAt) || 0;
  if (last <= 0) return false;
  if (resetAtWib && isPastResetAtWib(resetAtWib, nowMs)) return false;
  const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
  const interval = Math.max(0, Number(minIntervalMs) || FOREGROUND_REFRESH_THROTTLE_MS);
  return safeNow - last < interval;
}

// Normalizes HTTP 429 AI_QUOTA_EXCEEDED payload for tier-aware Mobile modal rendering.
export function normalizeQuotaExceededPayload(payload429, currentStatus) {
  const p = payload429 && typeof payload429 === 'object' ? payload429 : {};
  const st = currentStatus && typeof currentStatus === 'object' ? currentStatus : null;
  const feature = normalizeFeature(p.feature);
  const featureLabel = feature === 'soluna' ? 'Soluna 3D' : 'EkoTutor AI';
  const effectiveTier = normalizeTier(p.effectiveTier || (st && st.effectiveTier) || 'free');
  const isPartner = effectiveTier === 'school_partner';
  const fallbackBase =
    feature === 'soluna' ? (isPartner ? 3 : 1) : isPartner ? 20 : 5;
  const baseLimit = toFiniteInt(p.baseLimit, fallbackBase);
  const bonus = toFiniteInt(p.bonus, 0);
  const totalLimit = baseLimit + bonus;
  const used = toFiniteInt(p.used, totalLimit);
  const resetAtWib = String(p.resetAtWib || (st && st.quotas && st.quotas.resetAtWib) || '');
  const partnerSchoolName = String(
    (st && st.partnerSchool && st.partnerSchool.name) || ''
  ).trim();
  const proPaywallEnabled = !(st && st.pricing && st.pricing.proPaywallEnabled === false);

  const rewardedSlotVisible = Boolean(
    st &&
      st.adsPolicy &&
      st.adsPolicy.effectiveRewardedActiveAndroid === true &&
      p.rewardedAllowed !== false
  );

  let title;
  let message;
  let showProCta;

  if (isPartner) {
    title = 'Batas Pemakaian Harian Mitra Tercapai';
    const schoolClause = partnerSchoolName ? ` ${partnerSchoolName}` : '';
    message =
      String(p.error || '').trim() ||
      `Batas pemakaian wajar (FUP) harian ${featureLabel} mitra sekolah${schoolClause} sudah tercapai (${used}/${totalLimit}). Kuota akan terisi ulang otomatis pukul 00:00 WIB.`;
    showProCta = false;
  } else {
    title = `Kuota Harian ${featureLabel} Habis`;
    message =
      String(p.error || '').trim() ||
      `Kuota harian ${featureLabel} kamu sudah tercapai (${used}/${totalLimit}). Kuota akan terisi ulang otomatis pukul 00:00 WIB.`;
    showProCta = effectiveTier === 'free' && proPaywallEnabled;
  }

  return {
    code: 'AI_QUOTA_EXCEEDED',
    effectiveTier,
    feature,
    featureLabel,
    used,
    baseLimit,
    bonus,
    totalLimit,
    remaining: 0,
    resetAtWib,
    rewardedAllowed: Boolean(p.rewardedAllowed),
    adsEnabledAndroid: Boolean(p.adsEnabledAndroid),
    rewardedSlotVisible,
    partnerSchoolName,
    title,
    message,
    showProCta,
  };
}

// Immutable local update when a 429 AI_QUOTA_EXCEEDED response arrives.
export function applyQuotaExceededToStatus(currentStatus, payload429) {
  const norm = normalizeQuotaExceededPayload(payload429, currentStatus);
  const base =
    currentStatus && typeof currentStatus === 'object'
      ? currentStatus
      : parseMonetizationPayload({
          effectiveTier: norm.effectiveTier,
          isPro: false,
          isSchoolPartner: norm.effectiveTier === 'school_partner',
          isTeacher: false,
          hasPremiumAccess: norm.effectiveTier === 'school_partner',
          partnerSchool: norm.partnerSchoolName ? { name: norm.partnerSchoolName } : null,
          pricing: DEFAULT_PRICING,
          quotas: {
            enforcementEnabled: true,
            resetAtWib: norm.resetAtWib,
          },
          adsPolicy: {
            adsEnabledAndroid: norm.adsEnabledAndroid,
            effectiveRewardedActiveAndroid: false,
          },
        });

  const nextFeatureQuota = {
    unlimited: false,
    used: Math.max(norm.used, norm.totalLimit),
    baseLimit: norm.baseLimit,
    bonus: norm.bonus,
    totalLimit: norm.totalLimit,
    remaining: 0,
  };

  const nextTier = norm.effectiveTier || base.effectiveTier;
  const nextIsPro = nextTier === 'pro';
  const nextIsPartner = nextTier === 'school_partner';
  const nextIsTeacher = nextTier === 'teacher';

  return {
    ...base,
    effectiveTier: nextTier,
    isPro: nextIsPro,
    isSchoolPartner: nextIsPartner,
    isTeacher: nextIsTeacher,
    hasPremiumAccess: nextIsPro || nextIsPartner || nextIsTeacher,
    quotas: {
      ...base.quotas,
      enforcementEnabled: true,
      resetAtWib: norm.resetAtWib || base.quotas.resetAtWib,
      [norm.feature]: nextFeatureQuota,
    },
  };
}

// Evaluates Exam Guard suppression rules cleanly for UI & unit tests.
export function canShowProPromo({ status, examGuardActive = false }) {
  if (examGuardActive) return false;
  if (!status) return false;
  const meta = getTierBadgeMeta(status);
  return Boolean(meta.showUpgradeCta);
}

export function resolveVisibleModalMode(activeModal, examGuardActive = false) {
  if (examGuardActive) return null;
  if (activeModal === 'quota' || activeModal === 'pro_info') return activeModal;
  return null;
}

export default {
  MONETIZATION_API_ORIGIN,
  MONETIZATION_API_PATH,
  MONETIZATION_ENDPOINT,
  FOREGROUND_REFRESH_THROTTLE_MS,
  CACHE_FRESH_TTL_MS,
  DEFAULT_PRICING,
  normalizeTier,
  normalizeFeature,
  isLegacyDemoUserId,
  formatRupiah,
  parseMonetizationPayload,
  getTierBadgeMeta,
  formatQuotaPill,
  isPastResetAtWib,
  shouldThrottleForegroundRefresh,
  normalizeQuotaExceededPayload,
  applyQuotaExceededToStatus,
  canShowProPromo,
  resolveVisibleModalMode,
};
