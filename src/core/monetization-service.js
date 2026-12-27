// Centralized 3-tier monetization store & pure helpers (Web & Desktop).
// Dual-mode UMD: attaches to window.EK.monetization in browser and exports for Node unit tests.
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.monetization = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (globalRoot) {
  'use strict';

  const DESKTOP_API_ORIGIN = 'https://www.ekopuncak.my.id';
  const MONETIZATION_PATH = '/api/monetization';
  const CACHE_TTL_MS = 45_000;
  const REQUEST_TIMEOUT_MS = 6500;
  const VALID_TIERS = new Set(['free', 'school_partner', 'pro', 'teacher']);

  const DEFAULT_PRICING = Object.freeze({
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

  function normalizeHttpsOrigin(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/\/+$/, '');
    if (!cleaned) return '';
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === 'https:') return parsed.origin;
    } catch (e) {}
    return '';
  }

  // Matches API base URL resolution in src/config/ai-config.js and useGeminiLive.ts.
  function resolveApiBaseUrl(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return '';
    const mobileBase = normalizeHttpsOrigin(w.__SOLUNA_MOBILE_API_BASE__);
    if (mobileBase) return mobileBase;

    const isDesktop = Boolean(
      (w.EKOPUNCAK_DESKTOP && w.EKOPUNCAK_DESKTOP.isDesktop === true) ||
        (w.ekopuncakDesktop && w.ekopuncakDesktop.isDesktop === true) ||
        (w.location && w.location.protocol === 'app:')
    );
    if (isDesktop) return DESKTOP_API_ORIGIN;

    if (w.location && /^https?:$/i.test(String(w.location.protocol || ''))) {
      return '';
    }
    return null;
  }

  function buildMonetizationEndpoint(win) {
    const base = resolveApiBaseUrl(win);
    if (base === null) return '';
    return base ? `${base}${MONETIZATION_PATH}` : MONETIZATION_PATH;
  }

  // Deterministic IDR currency formatter: 35000 -> "Rp35.000", 399000 -> "Rp399.000".
  function formatRupiah(amount) {
    const safe = Math.max(0, Math.round(Number(amount) || 0));
    const grouped = String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `Rp${grouped}`;
  }

  function normalizeTier(rawTier) {
    const cleaned = String(rawTier || 'free').trim().toLowerCase();
    return VALID_TIERS.has(cleaned) ? cleaned : 'free';
  }

  function normalizeFeature(rawFeature) {
    return String(rawFeature || 'ekotutor').trim().toLowerCase() === 'soluna'
      ? 'soluna'
      : 'ekotutor';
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

  // Strictly parses GET /api/monetization payload (pricing.annual, quotas, partnerSchool, etc.).
  function parseMonetizationPayload(raw) {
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

    const rawPartner = raw.partnerSchool && typeof raw.partnerSchool === 'object' ? raw.partnerSchool : null;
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
      promoFlag:
        typeof rawPricing.promoFlag === 'boolean' ? rawPricing.promoFlag : promoActive,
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
        typeof rawQuotas.enforcementEnabled === 'boolean'
          ? rawQuotas.enforcementEnabled
          : true,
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
    const adsPolicy = {
      adsEnabledAndroid: Boolean(rawAds.adsEnabledAndroid),
      adFree:
        typeof rawAds.adFree === 'boolean'
          ? rawAds.adFree
          : effectiveTier === 'pro' || effectiveTier === 'teacher',
      interstitialEnabled:
        typeof rawAds.interstitialEnabled === 'boolean'
          ? rawAds.interstitialEnabled
          : effectiveTier === 'free',
      rewardedEnabled:
        typeof rawAds.rewardedEnabled === 'boolean'
          ? rawAds.rewardedEnabled
          : effectiveTier === 'free' || effectiveTier === 'school_partner',
      effectiveInterstitialActiveAndroid: Boolean(rawAds.effectiveInterstitialActiveAndroid),
      effectiveRewardedActiveAndroid: Boolean(rawAds.effectiveRewardedActiveAndroid),
      examGuardSuppressesAllAds: rawAds.examGuardSuppressesAllAds !== false,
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
  function getTierBadgeMeta(status) {
    const st = status && typeof status === 'object' ? status : null;
    if (!st) {
      return {
        tier: 'free',
        label: 'Gratis',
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
  function formatQuotaPill(status, feature) {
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

    const baseLimit = q && q.baseLimit !== null ? toFiniteInt(q.baseLimit, 0) : (feat === 'soluna' ? (tier === 'school_partner' ? 3 : 1) : (tier === 'school_partner' ? 20 : 5));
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

  // Checks if the current WIB reset timestamp has already elapsed.
  function isPastResetAtWib(status, nowMs) {
    const resetIso = status && status.quotas && status.quotas.resetAtWib;
    if (!resetIso) return false;
    const resetMs = Date.parse(String(resetIso));
    if (!Number.isFinite(resetMs)) return false;
    const currentMs = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
    return currentMs >= resetMs;
  }

  // Normalizes HTTP 429 AI_QUOTA_EXCEEDED payload for calm tier-aware modal rendering.
  function normalizeQuotaExceededPayload(payload429, currentStatus) {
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
      partnerSchoolName,
      title,
      message,
      showProCta,
    };
  }

  // Pure immutable update when a 429 AI_QUOTA_EXCEEDED arrives.
  function applyQuotaExceededToStatus(currentStatus, payload429) {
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

  function decodeJwtPayloadSafe(jwt) {
    try {
      const parts = String(jwt || '').split('.');
      if (parts.length !== 3) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const str =
        typeof atob === 'function'
          ? atob(b64 + pad)
          : Buffer.from(b64 + pad, 'base64').toString('utf8');
      const parsed = JSON.parse(str);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function isLegacyDemoId(uid, email) {
    const idStr = String(uid || '').trim().toLowerCase();
    const emStr = String(email || '').trim().toLowerCase();
    return (
      !idStr ||
      idStr.startsWith('demo-') ||
      emStr === 'raka.pratama@ekopuncak.id' ||
      emStr === 'raka.demo@ekopuncak.id'
    );
  }

  // Default browser auth context reader (works on both app.html and soluna.html).
  async function defaultGetAuthContext(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return { authenticated: false, userId: null, accessToken: '' };

    const EK = w.EK || w.EkoPuncak || null;
    let userId = '';
    let email = '';
    let accessToken = '';

    // 1. Mobile WebView injected auth (Soluna)
    try {
      const mob = w.__SOLUNA_MOBILE_AUTH__;
      if (mob && typeof mob === 'object' && mob.accessToken) {
        const tok = String(mob.accessToken).trim();
        const claims = decodeJwtPayloadSafe(tok);
        const sub = String((claims && claims.sub) || mob.userId || '').trim();
        if (tok && sub && (!claims || claims.role === 'authenticated')) {
          return { authenticated: true, userId: sub, accessToken: tok };
        }
      }
    } catch (e) {}

    // 2. App session via EK.db.getSession()
    try {
      if (EK && EK.db && typeof EK.db.getSession === 'function') {
        const sess = EK.db.getSession();
        if (sess && sess.mode === 'demo') {
          return { authenticated: false, userId: null, accessToken: '' };
        }
        if (sess && sess.user && sess.user.id) {
          userId = String(sess.user.id).trim();
          email = String(sess.user.email || sess.email || '').trim();
        }
        if (sess && sess.accessToken) {
          accessToken = String(sess.accessToken).trim();
        }
      }
    } catch (e) {}

    // 3. Fresh Supabase JWT via EK.ai.getValidAccessToken() or Supabase client
    try {
      if (EK && EK.ai && typeof EK.ai.getValidAccessToken === 'function') {
        const fresh = String((await EK.ai.getValidAccessToken()) || '').trim();
        if (fresh) accessToken = fresh;
      } else if (EK && EK.db && typeof EK.db.getClient === 'function') {
        const sb = EK.db.getClient();
        if (sb && sb.auth && typeof sb.auth.getSession === 'function') {
          const { data } = await sb.auth.getSession();
          if (data && data.session && data.session.access_token) {
            accessToken = String(data.session.access_token).trim();
            if (!userId && data.session.user && data.session.user.id) {
              userId = String(data.session.user.id).trim();
            }
          }
        }
      }
    } catch (e) {}

    // 4. LocalStorage fallback (used on standalone soluna.html)
    if (!accessToken && w.localStorage) {
      const keys = ['ekopuncak-sb-auth', 'ekopuncak-session-v1', 'ekopuncak_session'];
      for (let i = 0; i < keys.length; i += 1) {
        try {
          const raw = w.localStorage.getItem(keys[i]);
          if (!raw) continue;
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') continue;
          if (parsed.mode === 'demo') continue;
          const curSess = parsed.currentSession && typeof parsed.currentSession === 'object' ? parsed.currentSession : null;
          const tok = String(
            parsed.access_token || parsed.accessToken || (curSess && curSess.access_token) || ''
          ).trim();
          if (tok && /^[A-Za-z0-9._-]{20,}$/.test(tok)) {
            accessToken = tok;
            if (!userId) {
              userId = String(
                (parsed.user && parsed.user.id) ||
                  parsed.userId ||
                  (curSess && curSess.user && curSess.user.id) ||
                  ''
              ).trim();
            }
            break;
          }
        } catch (e) {}
      }
    }

    if (!accessToken) {
      return { authenticated: false, userId: null, accessToken: '' };
    }

    const claims = decodeJwtPayloadSafe(accessToken);
    if (claims) {
      if (claims.role && claims.role !== 'authenticated') {
        return { authenticated: false, userId: null, accessToken: '' };
      }
      if (!userId && claims.sub) {
        userId = String(claims.sub).trim();
      }
      if (!email && claims.email) {
        email = String(claims.email).trim();
      }
    }

    if (!userId || isLegacyDemoId(userId, email)) {
      return { authenticated: false, userId: null, accessToken: '' };
    }

    return { authenticated: true, userId, accessToken };
  }

  // Factory for creating isolated monetization service instances (used by singleton + unit tests).
  function createMonetizationService(options = {}) {
    const win = options.window !== undefined ? options.window : (typeof window !== 'undefined' ? window : null);
    const fetchImpl = typeof options.fetchImpl === 'function' ? options.fetchImpl : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    const getAuthContext =
      typeof options.getAuthContext === 'function'
        ? options.getAuthContext
        : () => defaultGetAuthContext(win);
    const nowFn = typeof options.nowFn === 'function' ? options.nowFn : () => Date.now();
    const cacheTtlMs = Number.isFinite(Number(options.cacheTtlMs))
      ? Math.max(0, Number(options.cacheTtlMs))
      : CACHE_TTL_MS;

    const listeners = new Set();
    let requestSeq = 0;
    let activeAbortCtrl = null;
    let uiHooks = {
      openQuotaModal: null,
      openProModal: null,
      closeModals: null,
    };

    let state = {
      authenticated: false,
      userId: null,
      loading: false,
      loaded: false,
      status: null,
      lastFetchedAt: 0,
      lastQuotaExceeded: null,
      examGuardActive: false,
      error: null,
    };

    function getState() {
      return { ...state };
    }

    function emit() {
      const snap = getState();
      listeners.forEach((fn) => {
        try {
          fn(snap);
        } catch (e) {}
      });
    }

    function subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      listeners.add(listener);
      return function unsubscribe() {
        listeners.delete(listener);
      };
    }

    function abortInFlight() {
      if (activeAbortCtrl) {
        try {
          activeAbortCtrl.abort();
        } catch (e) {}
        activeAbortCtrl = null;
      }
    }

    function resetToGuest() {
      requestSeq += 1;
      abortInFlight();
      const hadData = state.authenticated || state.loaded || state.status !== null || state.loading;
      state = {
        authenticated: false,
        userId: null,
        loading: false,
        loaded: false,
        status: null,
        lastFetchedAt: 0,
        lastQuotaExceeded: null,
        examGuardActive: state.examGuardActive,
        error: null,
      };
      if (uiHooks.closeModals) {
        try { uiHooks.closeModals(); } catch (e) {}
      }
      if (hadData) emit();
    }

    async function refresh(refreshOpts = {}) {
      const force = Boolean(refreshOpts.force);
      const auth = await Promise.resolve(getAuthContext()).catch(() => ({
        authenticated: false,
        userId: null,
        accessToken: '',
      }));

      // Guest / unauthenticated guard: NEVER call /api/monetization (prevents 401 console spam).
      if (!auth || !auth.authenticated || !auth.userId || !auth.accessToken) {
        resetToGuest();
        return { ok: false, guest: true, status: null };
      }

      const nextUserId = String(auth.userId).trim();
      const switchedAccount = Boolean(state.userId && state.userId !== nextUserId);
      const nowMs = nowFn();

      if (switchedAccount) {
        requestSeq += 1;
        abortInFlight();
        state = {
          ...state,
          authenticated: true,
          userId: nextUserId,
          loaded: false,
          status: null,
          lastFetchedAt: 0,
          lastQuotaExceeded: null,
          error: null,
        };
        emit();
      }

      const resetPassed = isPastResetAtWib(state.status, nowMs);
      if (
        !force &&
        !switchedAccount &&
        !resetPassed &&
        state.loaded &&
        state.status &&
        state.userId === nextUserId &&
        nowMs - state.lastFetchedAt < cacheTtlMs
      ) {
        return { ok: true, cached: true, status: state.status };
      }

      const endpoint =
        typeof options.endpoint === 'string' && options.endpoint
          ? options.endpoint
          : buildMonetizationEndpoint(win);
      if (!endpoint || !fetchImpl) {
        return { ok: false, degraded: true, status: state.status };
      }

      requestSeq += 1;
      const mySeq = requestSeq;
      abortInFlight();

      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      activeAbortCtrl = ctrl;
      const timerId = ctrl
        ? setTimeout(() => {
            try { ctrl.abort(); } catch (e) {}
          }, REQUEST_TIMEOUT_MS)
        : null;

      state = {
        ...state,
        authenticated: true,
        userId: nextUserId,
        loading: true,
        error: null,
      };
      emit();

      try {
        const res = await fetchImpl(endpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${auth.accessToken}`,
          },
          cache: 'no-store',
          ...(ctrl ? { signal: ctrl.signal } : {}),
        });

        if (mySeq !== requestSeq) {
          return { ok: false, stale: true, status: state.status };
        }

        if (!res || !res.ok) {
          const httpStatus = Number(res && res.status) || 0;
          if (httpStatus === 401) {
            state = {
              ...state,
              loading: false,
              error: 'unauthorized',
            };
          } else {
            state = {
              ...state,
              loading: false,
              error: `http_${httpStatus || 'network'}`,
            };
          }
          emit();
          return { ok: false, degraded: true, httpStatus, status: state.status };
        }

        const rawJson = await res.json().catch(() => null);
        if (mySeq !== requestSeq) {
          return { ok: false, stale: true, status: state.status };
        }

        const parsed = parseMonetizationPayload(rawJson);
        if (!parsed) {
          state = { ...state, loading: false, error: 'invalid_payload' };
          emit();
          return { ok: false, degraded: true, status: state.status };
        }

        state = {
          ...state,
          authenticated: true,
          userId: nextUserId,
          loading: false,
          loaded: true,
          status: parsed,
          lastFetchedAt: nowFn(),
          error: null,
        };
        emit();
        return { ok: true, status: parsed };
      } catch (err) {
        if (mySeq !== requestSeq) {
          return { ok: false, stale: true, status: state.status };
        }
        // Silent degradation: never crash or block study flow on network failure.
        state = {
          ...state,
          loading: false,
          error: err && err.name === 'AbortError' ? 'timeout' : 'network_error',
        };
        emit();
        return { ok: false, degraded: true, status: state.status };
      } finally {
        if (timerId) clearTimeout(timerId);
        if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
      }
    }

    function refreshIfPastReset() {
      if (state.authenticated && state.status && isPastResetAtWib(state.status, nowFn())) {
        return refresh({ force: true, silent: true });
      }
      return Promise.resolve({ ok: true, status: state.status, skipped: true });
    }

    function applyQuotaExceeded(payload429, opts = {}) {
      const normalized = normalizeQuotaExceededPayload(payload429, state.status);
      const nextStatus = applyQuotaExceededToStatus(state.status, payload429);
      state = {
        ...state,
        loaded: true,
        status: nextStatus,
        lastQuotaExceeded: normalized,
      };
      emit();

      if (
        opts.openModal !== false &&
        !state.examGuardActive &&
        uiHooks &&
        typeof uiHooks.openQuotaModal === 'function'
      ) {
        try {
          uiHooks.openQuotaModal(normalized, state.status);
        } catch (e) {}
      }
      return normalized;
    }

    function setExamGuardActive(active) {
      const flag = Boolean(active);
      if (win && win.document && win.document.documentElement) {
        if (flag) {
          win.document.documentElement.dataset.examGuardActive = 'true';
        } else {
          delete win.document.documentElement.dataset.examGuardActive;
        }
      }
      if (flag && uiHooks && typeof uiHooks.closeModals === 'function') {
        try {
          uiHooks.closeModals();
        } catch (e) {}
      }
      if (state.examGuardActive !== flag) {
        state = { ...state, examGuardActive: flag };
        emit();
      }
    }

    function registerUiHooks(hooks) {
      if (!hooks || typeof hooks !== 'object') return;
      if (typeof hooks.openQuotaModal === 'function') uiHooks.openQuotaModal = hooks.openQuotaModal;
      if (typeof hooks.openProModal === 'function') uiHooks.openProModal = hooks.openProModal;
      if (typeof hooks.closeModals === 'function') uiHooks.closeModals = hooks.closeModals;
    }

    function openProInfoModal() {
      if (state.examGuardActive) return false;
      refreshIfPastReset().catch(() => {});
      if (uiHooks && typeof uiHooks.openProModal === 'function') {
        uiHooks.openProModal(state.status);
        return true;
      }
      return false;
    }

    function openQuotaExceededModal(payload429) {
      if (state.examGuardActive) return false;
      refreshIfPastReset().catch(() => {});
      const norm = payload429
        ? normalizeQuotaExceededPayload(payload429, state.status)
        : state.lastQuotaExceeded;
      if (norm && uiHooks && typeof uiHooks.openQuotaModal === 'function') {
        uiHooks.openQuotaModal(norm, state.status);
        return true;
      }
      return false;
    }

    function closeModals() {
      if (uiHooks && typeof uiHooks.closeModals === 'function') {
        uiHooks.closeModals();
      }
    }

    return {
      subscribe,
      getState,
      getStatus: () => state.status,
      isExamGuardActive: () => state.examGuardActive,
      refresh,
      refreshIfPastReset,
      resetToGuest,
      applyQuotaExceeded,
      setExamGuardActive,
      registerUiHooks,
      openProInfoModal,
      openQuotaExceededModal,
      closeModals,
    };
  }

  const singleton = createMonetizationService({
    window: globalRoot && globalRoot.window ? globalRoot.window : globalRoot,
  });

  const helpers = Object.freeze({
    DESKTOP_API_ORIGIN,
    MONETIZATION_PATH,
    DEFAULT_PRICING,
    resolveApiBaseUrl,
    buildMonetizationEndpoint,
    formatRupiah,
    parseMonetizationPayload,
    getTierBadgeMeta,
    formatQuotaPill,
    isPastResetAtWib,
    normalizeQuotaExceededPayload,
    applyQuotaExceededToStatus,
  });

  return Object.assign(singleton, {
    helpers,
    createMonetizationService,
    DESKTOP_API_ORIGIN,
    MONETIZATION_PATH,
    DEFAULT_PRICING,
    resolveApiBaseUrl,
    buildMonetizationEndpoint,
    formatRupiah,
    parseMonetizationPayload,
    getTierBadgeMeta,
    formatQuotaPill,
    isPastResetAtWib,
    normalizeQuotaExceededPayload,
    applyQuotaExceededToStatus,
  });
});
