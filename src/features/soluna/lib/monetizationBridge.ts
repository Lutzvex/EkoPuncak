// Strict TypeScript bridge for EkoPuncak 3-tier monetization in Soluna 3D.
// Delegates to window.EK.monetization when loaded by soluna.html, and provides a
// self-contained fallback with identical contract for standalone Vite / WebView builds.

export type EffectiveTier = "free" | "school_partner" | "pro" | "teacher";
export type AiFeatureKey = "ekotutor" | "soluna";

export interface PartnerSchoolInfo {
  id: string | null;
  slug: string | null;
  name: string;
  city: string;
  accessExpiresAt: string | null;
  verificationSource: string | null;
  classId: string | null;
  className: string | null;
}

export interface PricingPlanEntry {
  normalIdr: number;
  promoIdr: number;
  activeIdr: number;
  discountPercent: number;
}

export interface MonetizationPricing {
  currency: string;
  proPaywallEnabled: boolean;
  promoActive: boolean;
  promoFlag: boolean;
  promoLabel: string;
  promoDiscountPercent: number;
  promoStartsAt: string | null;
  promoEndsAt: string | null;
  monthly: PricingPlanEntry;
  annual: PricingPlanEntry;
}

export interface FeatureQuotaInfo {
  unlimited: boolean;
  used: number;
  baseLimit: number | null;
  bonus: number;
  totalLimit: number | null;
  remaining: number | null;
}

export interface MonetizationQuotas {
  enforcementEnabled: boolean;
  usageDateWib: string;
  resetAtWib: string;
  ekotutor: FeatureQuotaInfo;
  soluna: FeatureQuotaInfo;
  rewardClaimsToday: Record<string, unknown> | null;
}

export interface MonetizationAdsPolicy {
  adsEnabledAndroid: boolean;
  adFree: boolean;
  interstitialEnabled: boolean;
  rewardedEnabled: boolean;
  effectiveInterstitialActiveAndroid: boolean;
  effectiveRewardedActiveAndroid: boolean;
  examGuardSuppressesAllAds: boolean;
}

export interface MonetizationStatusPayload {
  effectiveTier: EffectiveTier;
  isPro: boolean;
  isSchoolPartner: boolean;
  isTeacher: boolean;
  hasPremiumAccess: boolean;
  partnerSchool: PartnerSchoolInfo | null;
  subscription: Record<string, unknown> | null;
  pricing: MonetizationPricing;
  quotas: MonetizationQuotas;
  adsPolicy: MonetizationAdsPolicy;
  serverTimeWib: string;
  degraded?: boolean;
}

export interface QuotaExceeded429Payload {
  ok?: false;
  error?: string;
  code: "AI_QUOTA_EXCEEDED";
  effectiveTier: EffectiveTier;
  feature: AiFeatureKey;
  used: number;
  baseLimit: number;
  bonus: number;
  remaining: 0;
  resetAtWib: string;
  rewardedAllowed: boolean;
  adsEnabledAndroid: boolean;
}

export interface NormalizedQuotaExceededInfo {
  code: "AI_QUOTA_EXCEEDED";
  effectiveTier: EffectiveTier;
  feature: AiFeatureKey;
  featureLabel: string;
  used: number;
  baseLimit: number;
  bonus: number;
  totalLimit: number;
  remaining: 0;
  resetAtWib: string;
  rewardedAllowed: boolean;
  adsEnabledAndroid: boolean;
  partnerSchoolName: string;
  title: string;
  message: string;
  showProCta: boolean;
}

export interface QuotaPillDisplay {
  visible: boolean;
  feature: AiFeatureKey;
  text: string;
  compactText: string;
  ariaLabel: string;
  tone: "neutral" | "partner" | "pro" | "teacher" | "exhausted";
  isUnlimited: boolean;
  isExhausted: boolean;
  remaining: number | null;
  totalLimit: number | null;
  used: number;
  baseLimit: number | null;
  bonus: number;
}

export interface MonetizationStoreSnapshot {
  authenticated: boolean;
  userId: string | null;
  loading: boolean;
  loaded: boolean;
  status: MonetizationStatusPayload | null;
  lastFetchedAt: number;
  lastQuotaExceeded: NormalizedQuotaExceededInfo | null;
  examGuardActive: boolean;
  error: string | null;
}

interface GlobalMonetizationApi {
  subscribe: (listener: (snap: MonetizationStoreSnapshot) => void) => () => void;
  getState: () => MonetizationStoreSnapshot;
  refresh: (opts?: { force?: boolean; silent?: boolean }) => Promise<unknown>;
  refreshIfPastReset: () => Promise<unknown>;
  resetToGuest: () => void;
  applyQuotaExceeded: (
    payload: QuotaExceeded429Payload,
    opts?: { openModal?: boolean }
  ) => NormalizedQuotaExceededInfo;
  formatRupiah: (amount: number) => string;
  formatQuotaPill: (
    status: MonetizationStatusPayload | null,
    feature: AiFeatureKey
  ) => QuotaPillDisplay;
  normalizeQuotaExceededPayload: (
    payload: QuotaExceeded429Payload,
    status: MonetizationStatusPayload | null
  ) => NormalizedQuotaExceededInfo;
  isPastResetAtWib: (
    status: MonetizationStatusPayload | null,
    nowMs?: number
  ) => boolean;
}

type SolunaMonetizationWindow = Window & {
  EK?: { monetization?: GlobalMonetizationApi };
  EkoPuncak?: { monetization?: GlobalMonetizationApi };
  EKOPUNCAK_DESKTOP?: { isDesktop?: boolean };
  __SOLUNA_MOBILE_API_BASE__?: string;
  __SOLUNA_MOBILE_AUTH__?: { accessToken?: string; userId?: string } | null;
};

const DESKTOP_API_ORIGIN = "https://www.ekopuncak.my.id";
const MONETIZATION_PATH = "/api/monetization";
const CACHE_TTL_MS = 45_000;

const FALLBACK_DEFAULT_PRICING: MonetizationPricing = {
  currency: "IDR",
  proPaywallEnabled: true,
  promoActive: true,
  promoFlag: true,
  promoLabel: "Promo Launch 6 Bulan (-30%)",
  promoDiscountPercent: 30,
  promoStartsAt: null,
  promoEndsAt: null,
  monthly: {
    normalIdr: 50000,
    promoIdr: 35000,
    activeIdr: 35000,
    discountPercent: 30,
  },
  annual: {
    normalIdr: 399000,
    promoIdr: 279000,
    activeIdr: 279000,
    discountPercent: 30,
  },
};

function getGlobalService(): GlobalMonetizationApi | null {
  if (typeof window === "undefined") return null;
  const w = window as SolunaMonetizationWindow;
  const svc = w.EK?.monetization ?? w.EkoPuncak?.monetization ?? null;
  if (svc && typeof svc.subscribe === "function" && typeof svc.refresh === "function") {
    return svc;
  }
  return null;
}

export function formatRupiah(amount: number): string {
  const globalSvc = getGlobalService();
  if (globalSvc && typeof globalSvc.formatRupiah === "function") {
    return globalSvc.formatRupiah(amount);
  }
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  return `Rp${String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function isPastResetAtWib(
  status: MonetizationStatusPayload | null,
  nowMs = Date.now()
): boolean {
  const globalSvc = getGlobalService();
  if (globalSvc && typeof globalSvc.isPastResetAtWib === "function") {
    return globalSvc.isPastResetAtWib(status, nowMs);
  }
  const iso = status?.quotas?.resetAtWib;
  if (!iso) return false;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) && nowMs >= parsed;
}

export function formatQuotaPill(
  status: MonetizationStatusPayload | null,
  feature: AiFeatureKey = "soluna"
): QuotaPillDisplay {
  const globalSvc = getGlobalService();
  if (globalSvc && typeof globalSvc.formatQuotaPill === "function") {
    return globalSvc.formatQuotaPill(status, feature);
  }
  const featLabel = feature === "soluna" ? "Soluna" : "EkoTutor";
  if (!status || !status.quotas || !status.quotas.enforcementEnabled) {
    return {
      visible: false,
      feature,
      text: "",
      compactText: "",
      ariaLabel: "",
      tone: "neutral",
      isUnlimited: false,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: 0,
      baseLimit: null,
      bonus: 0,
    };
  }
  if (status.effectiveTier === "pro") {
    return {
      visible: true,
      feature,
      text: "PRO · Unlimited",
      compactText: "Unlimited",
      ariaLabel: `Kuota ${featLabel} tanpa batas harian untuk akun Pro`,
      tone: "pro",
      isUnlimited: true,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: status.quotas[feature]?.used ?? 0,
      baseLimit: null,
      bonus: 0,
    };
  }
  if (status.effectiveTier === "teacher") {
    return {
      visible: true,
      feature,
      text: "Guru · Unlimited",
      compactText: "Unlimited",
      ariaLabel: `Kuota ${featLabel} tanpa batas harian untuk akun Guru`,
      tone: "teacher",
      isUnlimited: true,
      isExhausted: false,
      remaining: null,
      totalLimit: null,
      used: status.quotas[feature]?.used ?? 0,
      baseLimit: null,
      bonus: 0,
    };
  }
  const q = status.quotas[feature];
  const baseLimit = q?.baseLimit ?? (status.effectiveTier === "school_partner" ? 3 : 1);
  const bonus = q?.bonus ?? 0;
  const totalLimit = q?.totalLimit ?? baseLimit + bonus;
  const used = q?.used ?? 0;
  const remaining = q?.remaining ?? Math.max(0, totalLimit - used);
  const isExhausted = remaining <= 0;
  return {
    visible: true,
    feature,
    text: `${featLabel} ${remaining}/${totalLimit}`,
    compactText: `${remaining}/${totalLimit}`,
    ariaLabel: `Sisa kuota harian ${featLabel}: ${remaining} dari ${totalLimit}`,
    tone: isExhausted
      ? "exhausted"
      : status.effectiveTier === "school_partner"
        ? "partner"
        : "neutral",
    isUnlimited: false,
    isExhausted,
    remaining,
    totalLimit,
    used,
    baseLimit,
    bonus,
  };
}

export function normalizeQuotaExceededPayload(
  payload: QuotaExceeded429Payload,
  status: MonetizationStatusPayload | null
): NormalizedQuotaExceededInfo {
  const globalSvc = getGlobalService();
  if (globalSvc && typeof globalSvc.normalizeQuotaExceededPayload === "function") {
    return globalSvc.normalizeQuotaExceededPayload(payload, status);
  }
  const tier: EffectiveTier = payload.effectiveTier || status?.effectiveTier || "free";
  const feature: AiFeatureKey = payload.feature === "ekotutor" ? "ekotutor" : "soluna";
  const featureLabel = feature === "soluna" ? "Soluna 3D" : "EkoTutor AI";
  const isPartner = tier === "school_partner";
  const baseLimit = Math.max(0, Math.floor(Number(payload.baseLimit) || (isPartner ? 3 : 1)));
  const bonus = Math.max(0, Math.floor(Number(payload.bonus) || 0));
  const totalLimit = baseLimit + bonus;
  const used = Math.max(0, Math.floor(Number(payload.used) || totalLimit));
  const partnerSchoolName = status?.partnerSchool?.name?.trim() || "";
  const proPaywallEnabled = status?.pricing?.proPaywallEnabled !== false;

  const title = isPartner
    ? "Batas Pemakaian Harian Mitra Tercapai"
    : `Kuota Harian ${featureLabel} Habis`;
  const message = isPartner
    ? payload.error?.trim() ||
      `Batas pemakaian wajar (FUP) harian ${featureLabel} mitra sekolah${partnerSchoolName ? ` ${partnerSchoolName}` : ""} sudah tercapai (${used}/${totalLimit}). Kuota akan terisi ulang otomatis pukul 00:00 WIB.`
    : payload.error?.trim() ||
      `Kuota harian ${featureLabel} kamu sudah tercapai (${used}/${totalLimit}). Kuota akan terisi ulang otomatis pukul 00:00 WIB.`;

  return {
    code: "AI_QUOTA_EXCEEDED",
    effectiveTier: tier,
    feature,
    featureLabel,
    used,
    baseLimit,
    bonus,
    totalLimit,
    remaining: 0,
    resetAtWib: payload.resetAtWib || status?.quotas?.resetAtWib || "",
    rewardedAllowed: Boolean(payload.rewardedAllowed),
    adsEnabledAndroid: Boolean(payload.adsEnabledAndroid),
    partnerSchoolName,
    title,
    message,
    showProCta: tier === "free" && proPaywallEnabled,
  };
}

// Local standalone fallback store (only active when window.EK.monetization is absent).
const fallbackListeners = new Set<(snap: MonetizationStoreSnapshot) => void>();
let fallbackSeq = 0;
let fallbackAbort: AbortController | null = null;
let fallbackState: MonetizationStoreSnapshot = {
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

function emitFallback() {
  const snap: MonetizationStoreSnapshot = { ...fallbackState };
  fallbackListeners.forEach((fn) => {
    try {
      fn(snap);
    } catch {
      // ignore listener errors
    }
  });
}

function readSolunaTokenAndUid(): { token: string; userId: string } {
  if (typeof window === "undefined") return { token: "", userId: "" };
  const w = window as SolunaMonetizationWindow;
  const decodeSub = (jwt: string): { valid: boolean; sub: string } => {
    try {
      const parts = jwt.split(".");
      if (parts.length !== 3) return { valid: false, sub: "" };
      const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
      const parsed = JSON.parse(atob(b64 + pad)) as Record<string, unknown>;
      const sub = typeof parsed.sub === "string" ? parsed.sub.trim() : "";
      const role = typeof parsed.role === "string" ? parsed.role : "";
      return { valid: Boolean(sub) && (!role || role === "authenticated"), sub };
    } catch {
      return { valid: false, sub: "" };
    }
  };

  const mobTok = String(w.__SOLUNA_MOBILE_AUTH__?.accessToken || "").trim();
  if (mobTok) {
    const d = decodeSub(mobTok);
    const uid = d.sub || String(w.__SOLUNA_MOBILE_AUTH__?.userId || "").trim();
    if (d.valid && uid) return { token: mobTok, userId: uid };
  }

  for (const key of ["ekopuncak-sb-auth", "ekopuncak-session-v1", "ekopuncak_session"]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (!parsed || typeof parsed !== "object" || parsed.mode === "demo") continue;
      const curSess =
        parsed.currentSession && typeof parsed.currentSession === "object"
          ? (parsed.currentSession as Record<string, unknown>)
          : null;
      const tok = String(
        parsed.access_token || parsed.accessToken || curSess?.access_token || ""
      ).trim();
      if (!tok || !/^[A-Za-z0-9._-]{20,}$/.test(tok)) continue;
      const d = decodeSub(tok);
      if (d.valid && d.sub) return { token: tok, userId: d.sub };
    } catch {
      // continue next slot
    }
  }
  return { token: "", userId: "" };
}

function resolveFallbackEndpoint(): string {
  if (typeof window === "undefined") return "";
  const w = window as SolunaMonetizationWindow;
  const mobileBase = String(w.__SOLUNA_MOBILE_API_BASE__ || "").trim().replace(/\/+$/, "");
  if (mobileBase && /^https:\/\//i.test(mobileBase)) {
    return `${mobileBase}${MONETIZATION_PATH}`;
  }
  const isDesktop =
    Boolean(w.EKOPUNCAK_DESKTOP?.isDesktop) || window.location?.protocol === "app:";
  if (isDesktop) return `${DESKTOP_API_ORIGIN}${MONETIZATION_PATH}`;
  if (/^https?:$/i.test(window.location?.protocol || "")) {
    return MONETIZATION_PATH;
  }
  return "";
}

export const solunaMonetization = {
  getState(): MonetizationStoreSnapshot {
    const globalSvc = getGlobalService();
    if (globalSvc) return globalSvc.getState();
    return { ...fallbackState };
  },

  subscribe(listener: (snap: MonetizationStoreSnapshot) => void): () => void {
    const globalSvc = getGlobalService();
    if (globalSvc) return globalSvc.subscribe(listener);
    fallbackListeners.add(listener);
    return () => {
      fallbackListeners.delete(listener);
    };
  },

  async refresh(opts?: { force?: boolean; silent?: boolean }): Promise<void> {
    const globalSvc = getGlobalService();
    if (globalSvc) {
      await globalSvc.refresh(opts);
      return;
    }
    const { token, userId } = readSolunaTokenAndUid();
    if (!token || !userId) {
      fallbackSeq += 1;
      fallbackAbort?.abort();
      fallbackAbort = null;
      if (fallbackState.authenticated || fallbackState.status) {
        fallbackState = {
          ...fallbackState,
          authenticated: false,
          userId: null,
          loading: false,
          loaded: false,
          status: null,
          lastFetchedAt: 0,
        };
        emitFallback();
      }
      return;
    }

    const now = Date.now();
    if (
      !opts?.force &&
      fallbackState.loaded &&
      fallbackState.status &&
      fallbackState.userId === userId &&
      !isPastResetAtWib(fallbackState.status, now) &&
      now - fallbackState.lastFetchedAt < CACHE_TTL_MS
    ) {
      return;
    }

    const endpoint = resolveFallbackEndpoint();
    if (!endpoint) return;

    fallbackSeq += 1;
    const seq = fallbackSeq;
    fallbackAbort?.abort();
    const ctrl = new AbortController();
    fallbackAbort = ctrl;
    const timer = window.setTimeout(() => ctrl.abort(), 6500);

    fallbackState = { ...fallbackState, authenticated: true, userId, loading: true };
    emitFallback();

    try {
      const res = await fetch(endpoint, {
        method: "GET",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: ctrl.signal,
      });
      if (seq !== fallbackSeq) return;
      if (!res.ok) {
        fallbackState = { ...fallbackState, loading: false, error: `http_${res.status}` };
        emitFallback();
        return;
      }
      const data = (await res.json().catch(() => null)) as MonetizationStatusPayload | null;
      if (seq !== fallbackSeq || !data || typeof data !== "object") {
        fallbackState = { ...fallbackState, loading: false };
        emitFallback();
        return;
      }
      const tier: EffectiveTier =
        data.effectiveTier === "pro" ||
        data.effectiveTier === "teacher" ||
        data.effectiveTier === "school_partner"
          ? data.effectiveTier
          : "free";
      const normalizedStatus: MonetizationStatusPayload = {
        ...data,
        effectiveTier: tier,
        isPro: tier === "pro",
        isSchoolPartner: tier === "school_partner",
        isTeacher: Boolean(data.isTeacher || tier === "teacher"),
        hasPremiumAccess: tier === "pro" || tier === "school_partner" || Boolean(data.isTeacher || tier === "teacher"),
        pricing: data.pricing ?? FALLBACK_DEFAULT_PRICING,
      };
      fallbackState = {
        ...fallbackState,
        authenticated: true,
        userId,
        loading: false,
        loaded: true,
        status: normalizedStatus,
        lastFetchedAt: Date.now(),
        error: null,
      };
      emitFallback();
    } catch {
      if (seq !== fallbackSeq) return;
      fallbackState = { ...fallbackState, loading: false, error: "network_error" };
      emitFallback();
    } finally {
      window.clearTimeout(timer);
      if (fallbackAbort === ctrl) fallbackAbort = null;
    }
  },

  async refreshIfPastReset(): Promise<void> {
    const globalSvc = getGlobalService();
    if (globalSvc) {
      await globalSvc.refreshIfPastReset();
      return;
    }
    if (fallbackState.status && isPastResetAtWib(fallbackState.status)) {
      await this.refresh({ force: true, silent: true });
    }
  },

  applyQuotaExceeded(payload: QuotaExceeded429Payload): NormalizedQuotaExceededInfo {
    const globalSvc = getGlobalService();
    if (globalSvc) {
      // Do not open DOM modal from global service inside Soluna React stage; Soluna renders its own React modal.
      return globalSvc.applyQuotaExceeded(payload, { openModal: false });
    }
    const norm = normalizeQuotaExceededPayload(payload, fallbackState.status);
    const cur = fallbackState.status;
    const nextQuota: FeatureQuotaInfo = {
      unlimited: false,
      used: Math.max(norm.used, norm.totalLimit),
      baseLimit: norm.baseLimit,
      bonus: norm.bonus,
      totalLimit: norm.totalLimit,
      remaining: 0,
    };
    if (cur) {
      fallbackState = {
        ...fallbackState,
        loaded: true,
        status: {
          ...cur,
          effectiveTier: norm.effectiveTier,
          quotas: {
            ...cur.quotas,
            enforcementEnabled: true,
            resetAtWib: norm.resetAtWib || cur.quotas.resetAtWib,
            [norm.feature]: nextQuota,
          },
        },
        lastQuotaExceeded: norm,
      };
    } else {
      fallbackState = { ...fallbackState, lastQuotaExceeded: norm };
    }
    emitFallback();
    return norm;
  },
};
