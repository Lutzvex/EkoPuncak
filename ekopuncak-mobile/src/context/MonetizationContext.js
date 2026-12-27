// Monetization context for EkoPuncak Mobile: server entitlement/quotas, RevenueCat billing, and AdMob ads.
// Skips fetches for guest users, guards stale responses with AbortController + sequence ID,
// throttles foreground refreshes to 60s, and suppresses promos/ads while Exam Guard is active.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getValidAccessToken } from '../config/ai-config';
import { useSyncState } from './SyncStateContext';
import { useOnboarding } from './OnboardingContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import {
  CACHE_FRESH_TTL_MS,
  FOREGROUND_REFRESH_THROTTLE_MS,
  MONETIZATION_ENDPOINT,
  applyQuotaExceededToStatus,
  canShowProPromo,
  formatQuotaPill,
  getTierBadgeMeta,
  isLegacyDemoUserId,
  isPastResetAtWib,
  normalizeQuotaExceededPayload,
  parseMonetizationPayload,
  resolveVisibleModalMode,
  shouldThrottleForegroundRefresh,
} from '../utils/monetizationHelpers';
import {
  DEFAULT_PRO_ENTITLEMENT_ID,
  classifyRevenueCatError,
  hasActiveProEntitlement,
} from '../utils/revenuecatHelpers';
import {
  getRevenueCatCustomerInfo,
  getRevenueCatOfferings,
  getSafeManagementUrl,
  identifyRevenueCatUser,
  isRevenueCatNativeAvailable,
  logoutRevenueCatUser,
  purchaseRevenueCatPackage,
  restoreRevenueCatPurchases,
  subscribeCustomerInfoUpdates,
} from '../services/revenuecatService';
import {
  canInitializeAdMob,
  canOfferRewardedAd,
  canShowInterstitial,
  classifyRewardClaimResponse,
  generateRewardClaimId,
  getCurrentWibDateString,
} from '../utils/admobHelpers';
import {
  initializeAdMobOnce,
  isAdMobNativeAvailable,
  loadRewardedAd,
  preloadInterstitial,
  showLoadedRewardedAd,
  showPreloadedInterstitial,
} from '../services/admobService';

const REQUEST_TIMEOUT_MS = 7000;
const SYNC_TIMEOUT_MS = 9000;
const CLAIM_TIMEOUT_MS = 9000;
const DELAYED_POST_PURCHASE_REFRESH_MS = 3000;
const CUSTOMER_INFO_SYNC_THROTTLE_MS = 15_000;
const STORAGE_KEY_PREFIX = 'ekopuncak_monetization_v160_';
const INTERSTITIAL_KEY_PREFIX = 'ekopuncak_admob_interstitial_v160_';
const PENDING_REWARD_KEY_PREFIX = 'ekopuncak_admob_pending_reward_v160_';
const MONETIZATION_SYNC_ENDPOINT = `${MONETIZATION_ENDPOINT}?action=sync`;
const MONETIZATION_CLAIM_REWARD_ENDPOINT = `${MONETIZATION_ENDPOINT}?action=claim-reward`;

const EMPTY_PACKAGES = Object.freeze({
  offeringId: null,
  monthly: null,
  annual: null,
});

const EMPTY_INTERSTITIAL_STATE = Object.freeze({
  shownTodayCount: 0,
  usageDateWib: '',
  lastShownAtMs: 0,
  completedSessionsCount: 0,
});

const DEFAULT_CONTEXT_VALUE = Object.freeze({
  authenticated: false,
  userId: null,
  loading: false,
  loaded: false,
  status: null,
  error: null,
  lastFetchedAt: 0,
  examGuardActive: false,
  activeModal: null,
  quotaExceededInfo: null,
  tierBadgeMeta: getTierBadgeMeta(null),
  showProPromo: false,
  selectedPlan: 'annual',
  setSelectedPlan: () => {},
  offeringsLoading: false,
  offeringsReady: false,
  offeringsError: null,
  packages: EMPTY_PACKAGES,
  isRevenueCatAvailable: false,
  isPurchasing: false,
  isRestoring: false,
  isSyncingSubscription: false,
  purchaseNotice: null,
  clearPurchaseNotice: () => {},
  isAdMobAvailable: false,
  isInterstitialShowing: false,
  isRewardedLoading: false,
  isAdFlowActive: false,
  rewardNotice: null,
  clearRewardNotice: () => {},
  pendingRewardClaim: null,
  getRewardOffer: (rewardType) => canOfferRewardedAd({ rewardType }),
  maybeShowInterstitialAfterCompletion: async () => ({ shown: false, reason: 'default_context' }),
  watchRewardedAdForReward: async () => ({ ok: false, skipped: true }),
  retryPendingRewardClaim: async () => ({ ok: false, skipped: true }),
  getQuotaPill: () => formatQuotaPill(null, 'ekotutor'),
  refreshStatus: async () => ({ ok: false, skipped: true, status: null }),
  refreshIfPastReset: async () => ({ ok: false, skipped: true, status: null }),
  syncSubscriptionWithBackend: async () => ({ ok: false, skipped: true, status: null }),
  reloadOfferings: async () => ({ ok: false, isSupported: false, packages: EMPTY_PACKAGES }),
  purchasePlan: async () => ({ ok: false, skipped: true }),
  restorePurchases: async () => ({ ok: false, skipped: true }),
  openManageSubscription: async () => ({ ok: false }),
  applyQuotaExceeded: () => null,
  openProInfoModal: () => false,
  openQuotaModalFromPill: () => false,
  closeModals: () => false,
  setExamGuardActive: () => {},
});

const MonetizationContext = createContext(DEFAULT_CONTEXT_VALUE);

function getCacheKey(uid) {
  return `${STORAGE_KEY_PREFIX}${String(uid || '').trim()}`;
}

function getInterstitialKey(uid) {
  return `${INTERSTITIAL_KEY_PREFIX}${String(uid || '').trim()}`;
}

function getPendingRewardKey(uid) {
  return `${PENDING_REWARD_KEY_PREFIX}${String(uid || '').trim()}`;
}

export function MonetizationProvider({ children }) {
  const syncCtx = useSyncState();
  const obCtx = useOnboarding();

  const rawUid = String(syncCtx?.authSession?.userId || syncCtx?.state?.user?.id || '').trim();
  const rawEmail = String(syncCtx?.state?.user?.email || '').trim();
  const isGuestOrDemo = !rawUid || isLegacyDemoUserId(rawUid, rawEmail);
  const authenticatedUid = isGuestOrDemo ? '' : rawUid;

  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(0);
  const [manualExamGuard, setManualExamGuard] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // null | 'quota' | 'pro_info'
  const [quotaExceededInfo, setQuotaExceededInfo] = useState(null);

  // RevenueCat purchase and sync state
  const [selectedPlan, setSelectedPlanState] = useState('annual');
  const [offeringsLoading, setOfferingsLoading] = useState(false);
  const [offeringsReady, setOfferingsReady] = useState(false);
  const [offeringsError, setOfferingsError] = useState(null);
  const [packages, setPackages] = useState(EMPTY_PACKAGES);
  const [isRevenueCatAvailable, setIsRevenueCatAvailable] = useState(() => {
    try {
      return isRevenueCatNativeAvailable();
    } catch (e) {
      return false;
    }
  });
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isSyncingSubscription, setIsSyncingSubscription] = useState(false);
  const [purchaseNotice, setPurchaseNotice] = useState(null);

  // AdMob interstitial and rewarded ad state
  const [isAdMobAvailable] = useState(() => {
    try {
      return isAdMobNativeAvailable();
    } catch (e) {
      return false;
    }
  });
  const [isInterstitialShowing, setIsInterstitialShowing] = useState(false);
  const [isRewardedLoading, setIsRewardedLoading] = useState(false);
  const [rewardNotice, setRewardNotice] = useState(null);
  const [pendingRewardClaim, setPendingRewardClaim] = useState(null);

  const obExamGuard = Boolean(obCtx?.examGuardActive);
  const examGuardActive = Boolean(manualExamGuard || obExamGuard);

  const isMountedRef = useRef(true);
  const requestSeqRef = useRef(0);
  const abortCtrlRef = useRef(null);
  const syncAbortCtrlRef = useRef(null);
  const claimAbortCtrlRef = useRef(null);
  const delayedSyncTimerRef = useRef(null);
  const modalTransitionHandleRef = useRef(null);
  const offeringsInFlightRef = useRef(false);
  const purchaseLockRef = useRef(false);
  const rewardLockRef = useRef(false);
  const lastListenerSyncAtRef = useRef(0);
  const hadAuthenticatedUserRef = useRef(false);
  const interstitialStateRef = useRef({ ...EMPTY_INTERSTITIAL_STATE });

  const activeUidRef = useRef(authenticatedUid);
  const statusRef = useRef(status);
  const loadedRef = useRef(loaded);
  const lastFetchedAtRef = useRef(lastFetchedAt);
  const examGuardRef = useRef(examGuardActive);
  const activeModalRef = useRef(activeModal);
  const packagesRef = useRef(packages);
  const isPurchasingRef = useRef(isPurchasing);
  const isRewardedLoadingRef = useRef(isRewardedLoading);
  const pendingRewardClaimRef = useRef(pendingRewardClaim);

  activeUidRef.current = authenticatedUid;
  statusRef.current = status;
  loadedRef.current = loaded;
  lastFetchedAtRef.current = lastFetchedAt;
  examGuardRef.current = examGuardActive;
  activeModalRef.current = activeModal;
  packagesRef.current = packages;
  isPurchasingRef.current = isPurchasing;
  isRewardedLoadingRef.current = isRewardedLoading;
  pendingRewardClaimRef.current = pendingRewardClaim;

  const clearDelayedSyncTimer = useCallback(() => {
    if (delayedSyncTimerRef.current) {
      clearTimeout(delayedSyncTimerRef.current);
      delayedSyncTimerRef.current = null;
    }
  }, []);

  const clearModalTransitionHandle = useCallback(() => {
    if (modalTransitionHandleRef.current) {
      try {
        modalTransitionHandleRef.current.cancel();
      } catch (e) {}
      modalTransitionHandleRef.current = null;
    }
  }, []);

  const abortInFlight = useCallback(() => {
    if (abortCtrlRef.current) {
      try {
        abortCtrlRef.current.abort();
      } catch (e) {}
      abortCtrlRef.current = null;
    }
    if (syncAbortCtrlRef.current) {
      try {
        syncAbortCtrlRef.current.abort();
      } catch (e) {}
      syncAbortCtrlRef.current = null;
    }
    if (claimAbortCtrlRef.current) {
      try {
        claimAbortCtrlRef.current.abort();
      } catch (e) {}
      claimAbortCtrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      requestSeqRef.current += 1;
      clearDelayedSyncTimer();
      clearModalTransitionHandle();
      abortInFlight();
    };
  }, [abortInFlight, clearDelayedSyncTimer, clearModalTransitionHandle]);

  // Close any open promo/quota modal immediately whenever Exam Guard activates
  useEffect(() => {
    if (examGuardActive) {
      setActiveModal(null);
    }
  }, [examGuardActive]);

  const setSelectedPlan = useCallback((planKey) => {
    const normalized = planKey === 'monthly' ? 'monthly' : 'annual';
    if (isMountedRef.current) {
      setSelectedPlanState(normalized);
    }
  }, []);

  const clearPurchaseNotice = useCallback(() => {
    if (isMountedRef.current) {
      setPurchaseNotice(null);
    }
  }, []);

  const clearRewardNotice = useCallback(() => {
    if (isMountedRef.current) {
      setRewardNotice(null);
    }
  }, []);

  const persistStatusSnapshot = useCallback(async (uid, parsed) => {
    try {
      await AsyncStorage.setItem(
        getCacheKey(uid),
        JSON.stringify({ savedAt: Date.now(), status: parsed })
      );
    } catch (e) {}
  }, []);

  const persistInterstitialState = useCallback(async (uid, nextState) => {
    try {
      await AsyncStorage.setItem(getInterstitialKey(uid), JSON.stringify(nextState));
    } catch (e) {}
  }, []);

  const persistPendingReward = useCallback(async (uid, claimObj) => {
    try {
      if (!claimObj) {
        await AsyncStorage.removeItem(getPendingRewardKey(uid));
      } else {
        await AsyncStorage.setItem(getPendingRewardKey(uid), JSON.stringify(claimObj));
      }
    } catch (e) {}
  }, []);

  const resetToGuest = useCallback(() => {
    requestSeqRef.current += 1;
    clearDelayedSyncTimer();
    clearModalTransitionHandle();
    abortInFlight();
    interstitialStateRef.current = { ...EMPTY_INTERSTITIAL_STATE };
    if (hadAuthenticatedUserRef.current) {
      hadAuthenticatedUserRef.current = false;
      logoutRevenueCatUser().catch(() => {});
    }
    if (!isMountedRef.current) return;
    setLoading(false);
    setLoaded(false);
    setStatus(null);
    setError(null);
    setLastFetchedAt(0);
    setActiveModal(null);
    setQuotaExceededInfo(null);
    setPurchaseNotice(null);
    setRewardNotice(null);
    setPendingRewardClaim(null);
    setOfferingsError(null);
    setOfferingsReady(false);
    setPackages(EMPTY_PACKAGES);
  }, [abortInFlight, clearDelayedSyncTimer, clearModalTransitionHandle]);

  const refreshStatus = useCallback(
    async (opts = {}) => {
      const uid = activeUidRef.current;
      // Guest guard: never call /api/monetization when logged out (zero 401 spam)
      if (!uid) {
        resetToGuest();
        return { ok: false, guest: true, status: null };
      }

      const force = Boolean(opts.force);
      const nowMs = Date.now();
      const curStatus = statusRef.current;
      const curLoaded = loadedRef.current;
      const curLastFetched = lastFetchedAtRef.current;

      if (
        !force &&
        curLoaded &&
        curStatus &&
        !isPastResetAtWib(curStatus, nowMs) &&
        nowMs - curLastFetched < CACHE_FRESH_TTL_MS
      ) {
        return { ok: true, cached: true, status: curStatus };
      }

      requestSeqRef.current += 1;
      const mySeq = requestSeqRef.current;
      if (abortCtrlRef.current) {
        try {
          abortCtrlRef.current.abort();
        } catch (e) {}
        abortCtrlRef.current = null;
      }

      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }

      let ctrl = null;
      let timeoutId = null;
      try {
        const accessToken = await getValidAccessToken(false);
        if (!isMountedRef.current || mySeq !== requestSeqRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }
        if (!accessToken) {
          if (isMountedRef.current) {
            setLoading(false);
          }
          return { ok: false, guest: true, status: statusRef.current };
        }

        if (typeof AbortController === 'function') {
          ctrl = new AbortController();
          abortCtrlRef.current = ctrl;
          timeoutId = setTimeout(() => {
            try {
              ctrl.abort();
            } catch (e) {}
          }, REQUEST_TIMEOUT_MS);
        }

        const runFetch = async (jwt) =>
          fetch(MONETIZATION_ENDPOINT, {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${jwt}`,
            },
            ...(ctrl ? { signal: ctrl.signal } : {}),
          });

        let res = await runFetch(accessToken);
        if (
          res &&
          res.status === 401 &&
          isMountedRef.current &&
          mySeq === requestSeqRef.current &&
          activeUidRef.current === uid
        ) {
          const refreshedJwt = await getValidAccessToken(true);
          if (refreshedJwt && refreshedJwt !== accessToken) {
            res = await runFetch(refreshedJwt);
          }
        }

        if (!isMountedRef.current || mySeq !== requestSeqRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }

        if (!res || !res.ok) {
          const code = Number(res?.status) || 0;
          setLoading(false);
          setError(code === 401 ? 'unauthorized' : `http_${code || 'network'}`);
          return { ok: false, degraded: true, httpStatus: code, status: statusRef.current };
        }

        const rawJson = await res.json().catch(() => null);
        if (!isMountedRef.current || mySeq !== requestSeqRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }

        const parsed = parseMonetizationPayload(rawJson);
        if (!parsed) {
          setLoading(false);
          setError('invalid_payload');
          return { ok: false, degraded: true, status: statusRef.current };
        }

        const fetchedAt = Date.now();
        setStatus(parsed);
        setLoaded(true);
        setLoading(false);
        setLastFetchedAt(fetchedAt);
        setError(null);
        persistStatusSnapshot(uid, parsed).catch(() => {});

        return { ok: true, status: parsed };
      } catch (err) {
        if (!isMountedRef.current || mySeq !== requestSeqRef.current) {
          return { ok: false, stale: true, status: statusRef.current };
        }
        setLoading(false);
        setError(err && err.name === 'AbortError' ? 'timeout' : 'network_error');
        return { ok: false, degraded: true, status: statusRef.current };
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (abortCtrlRef.current === ctrl) abortCtrlRef.current = null;
      }
    },
    [persistStatusSnapshot, resetToGuest]
  );

  // Instant server-side sync via POST /api/monetization?action=sync
  const syncSubscriptionWithBackend = useCallback(
    async (opts = {}) => {
      const uid = activeUidRef.current;
      if (!uid) {
        return { ok: false, guest: true, status: null };
      }

      const silent = Boolean(opts.silent);
      if (syncAbortCtrlRef.current) {
        try {
          syncAbortCtrlRef.current.abort();
        } catch (e) {}
        syncAbortCtrlRef.current = null;
      }

      if (isMountedRef.current && !silent) {
        setIsSyncingSubscription(true);
      }

      let ctrl = null;
      let timeoutId = null;
      try {
        const accessToken = await getValidAccessToken(false);
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }
        if (!accessToken) {
          return { ok: false, guest: true, status: statusRef.current };
        }

        if (typeof AbortController === 'function') {
          ctrl = new AbortController();
          syncAbortCtrlRef.current = ctrl;
          timeoutId = setTimeout(() => {
            try {
              ctrl.abort();
            } catch (e) {}
          }, SYNC_TIMEOUT_MS);
        }

        const runSyncFetch = async (jwt) =>
          fetch(MONETIZATION_SYNC_ENDPOINT, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              Authorization: `Bearer ${jwt}`,
            },
            body: '{}',
            ...(ctrl ? { signal: ctrl.signal } : {}),
          });

        let res = await runSyncFetch(accessToken);
        if (res && res.status === 401 && isMountedRef.current && activeUidRef.current === uid) {
          const refreshedJwt = await getValidAccessToken(true);
          if (refreshedJwt && refreshedJwt !== accessToken) {
            res = await runSyncFetch(refreshedJwt);
          }
        }

        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }

        if (!res || !res.ok) {
          return {
            ok: false,
            httpStatus: Number(res?.status) || 0,
            status: statusRef.current,
          };
        }

        const rawJson = await res.json().catch(() => null);
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true, status: statusRef.current };
        }

        const parsed = parseMonetizationPayload(rawJson);
        if (!parsed) {
          return { ok: false, status: statusRef.current };
        }

        const fetchedAt = Date.now();
        setStatus(parsed);
        setLoaded(true);
        setLastFetchedAt(fetchedAt);
        setError(null);
        persistStatusSnapshot(uid, parsed).catch(() => {});

        return {
          ok: true,
          status: parsed,
          syncedFromRevenueCat: Boolean(rawJson?.syncedFromRevenueCat),
          syncApplied: Boolean(rawJson?.syncApplied),
          syncReason: rawJson?.syncReason || null,
        };
      } catch (err) {
        return {
          ok: false,
          reason: err && err.name === 'AbortError' ? 'timeout' : 'network_error',
          status: statusRef.current,
        };
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (syncAbortCtrlRef.current === ctrl) syncAbortCtrlRef.current = null;
        if (isMountedRef.current && !silent) {
          setIsSyncingSubscription(false);
        }
      }
    },
    [persistStatusSnapshot]
  );

  // Schedules 1x delayed refresh (3s) when webhook/sync lags slightly after Google Play purchase
  const scheduleDelayedActivationRefresh = useCallback(
    (uid) => {
      clearDelayedSyncTimer();
      delayedSyncTimerRef.current = setTimeout(async () => {
        delayedSyncTimerRef.current = null;
        if (!isMountedRef.current || activeUidRef.current !== uid) return;
        const res = await refreshStatus({ force: true, silent: true }).catch(() => null);
        if (isMountedRef.current && activeUidRef.current === uid && res?.ok && res?.status?.isPro) {
          setPurchaseNotice({
            type: 'success',
            message: 'EkoPuncak Pro sudah aktif di akunmu. Selamat belajar tanpa batas harian.',
          });
        }
      }, DELAYED_POST_PURCHASE_REFRESH_MS);
    },
    [clearDelayedSyncTimer, refreshStatus]
  );

  const reloadOfferings = useCallback(async () => {
    if (offeringsInFlightRef.current) {
      return { ok: false, inFlight: true, packages: packagesRef.current };
    }

    const supported = isRevenueCatNativeAvailable();
    if (!supported) {
      if (isMountedRef.current) {
        setIsRevenueCatAvailable(false);
        setOfferingsLoading(false);
        setOfferingsReady(false);
        setOfferingsError(null);
      }
      return { ok: false, isSupported: false, packages: EMPTY_PACKAGES };
    }

    offeringsInFlightRef.current = true;
    if (isMountedRef.current) {
      setIsRevenueCatAvailable(true);
      setOfferingsLoading(true);
      setOfferingsError(null);
    }

    try {
      const uid = activeUidRef.current;
      if (uid) {
        await identifyRevenueCatUser(uid).catch(() => {});
      }
      const res = await getRevenueCatOfferings();
      if (!isMountedRef.current) {
        return { ok: false, unmounted: true, packages: EMPTY_PACKAGES };
      }

      setIsRevenueCatAvailable(Boolean(res.isSupported));
      if (!res.ok) {
        setOfferingsReady(false);
        setPackages(EMPTY_PACKAGES);
        setOfferingsError(
          res.error?.message ||
            'Paket langganan belum dapat dimuat dari Google Play. Periksa jaringan lalu muat ulang.'
        );
        return res;
      }

      const nextPackages = res.packages || EMPTY_PACKAGES;
      const hasAnyPkg = Boolean(
        (nextPackages.annual && nextPackages.annual.rawPackage) ||
          (nextPackages.monthly && nextPackages.monthly.rawPackage)
      );
      setPackages(nextPackages);
      setOfferingsReady(hasAnyPkg);
      if (!hasAnyPkg) {
        setOfferingsError(
          'Daftar paket Google Play belum tersedia saat ini. Ketuk "Muat Ulang Paket" sebentar lagi.'
        );
      } else {
        setOfferingsError(null);
      }
      return res;
    } catch (e) {
      if (isMountedRef.current) {
        setOfferingsReady(false);
        setOfferingsError('Gagal menghubungi Google Play untuk memuat harga paket.');
      }
      return { ok: false, isSupported: true, packages: EMPTY_PACKAGES };
    } finally {
      offeringsInFlightRef.current = false;
      if (isMountedRef.current) {
        setOfferingsLoading(false);
      }
    }
  }, []);

  // Hydrate cached status, interstitial counters, pending reward claim & bind RevenueCat on login
  useEffect(() => {
    if (!authenticatedUid) {
      resetToGuest();
      return undefined;
    }

    hadAuthenticatedUserRef.current = true;
    let cancelled = false;
    requestSeqRef.current += 1;
    clearDelayedSyncTimer();
    clearModalTransitionHandle();
    abortInFlight();

    setStatus(null);
    setLoaded(false);
    setError(null);
    setLastFetchedAt(0);
    setActiveModal(null);
    setQuotaExceededInfo(null);
    setPurchaseNotice(null);
    setRewardNotice(null);
    setPendingRewardClaim(null);
    interstitialStateRef.current = { ...EMPTY_INTERSTITIAL_STATE };

    // Non-blocking RevenueCat identity binding (Supabase UUID)
    identifyRevenueCatUser(authenticatedUid)
      .then((res) => {
        if (!cancelled && isMountedRef.current) {
          setIsRevenueCatAvailable(Boolean(res && res.isSupported));
        }
      })
      .catch(() => {});

    (async () => {
      try {
        const rawCache = await AsyncStorage.getItem(getCacheKey(authenticatedUid));
        if (!cancelled && isMountedRef.current && activeUidRef.current === authenticatedUid && rawCache) {
          const parsedWrap = JSON.parse(rawCache);
          const cachedStatus = parseMonetizationPayload(parsedWrap?.status);
          if (cachedStatus && !isPastResetAtWib(cachedStatus, Date.now())) {
            setStatus(cachedStatus);
            setLoaded(true);
          }
        }
      } catch (e) {}

      try {
        const rawInt = await AsyncStorage.getItem(getInterstitialKey(authenticatedUid));
        if (!cancelled && activeUidRef.current === authenticatedUid && rawInt) {
          const parsedInt = JSON.parse(rawInt);
          if (parsedInt && typeof parsedInt === 'object') {
            interstitialStateRef.current = {
              shownTodayCount: Math.max(0, Number(parsedInt.shownTodayCount) || 0),
              usageDateWib: String(parsedInt.usageDateWib || ''),
              lastShownAtMs: Math.max(0, Number(parsedInt.lastShownAtMs) || 0),
              completedSessionsCount: Math.max(0, Number(parsedInt.completedSessionsCount) || 0),
            };
          }
        }
      } catch (e) {}

      try {
        const rawPending = await AsyncStorage.getItem(getPendingRewardKey(authenticatedUid));
        if (!cancelled && isMountedRef.current && activeUidRef.current === authenticatedUid && rawPending) {
          const parsedPending = JSON.parse(rawPending);
          const todayWib = getCurrentWibDateString();
          if (
            parsedPending &&
            parsedPending.claimId &&
            parsedPending.rewardType &&
            parsedPending.usageDateWib === todayWib
          ) {
            setPendingRewardClaim(parsedPending);
          } else {
            AsyncStorage.removeItem(getPendingRewardKey(authenticatedUid)).catch(() => {});
          }
        }
      } catch (e) {}

      if (!cancelled && isMountedRef.current && activeUidRef.current === authenticatedUid) {
        refreshStatus({ force: true, silent: true }).catch(() => {});
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    abortInFlight,
    authenticatedUid,
    clearDelayedSyncTimer,
    clearModalTransitionHandle,
    refreshStatus,
    resetToGuest,
  ]);

  // Strict server-gated AdMob init & interstitial preload:
  // ZERO init when ads_enabled_android=false, pro, teacher, guest, or Exam Guard active.
  useEffect(() => {
    const allowed = canInitializeAdMob({
      isLoggedIn: Boolean(authenticatedUid),
      status,
      examGuardActive,
      isNativeAvailable: isAdMobAvailable,
    });
    if (!allowed) return undefined;

    let cancelled = false;
    initializeAdMobOnce()
      .then((res) => {
        if (cancelled || !res || !res.ok) return;
        if (
          status?.effectiveTier === 'free' &&
          status?.adsPolicy?.effectiveInterstitialActiveAndroid === true
        ) {
          preloadInterstitial().catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [authenticatedUid, status, examGuardActive, isAdMobAvailable]);

  // Lazy-load RevenueCat Offerings whenever the Pro modal opens
  useEffect(() => {
    if (activeModal !== 'pro_info' || examGuardActive) return;
    if (!isRevenueCatAvailable || offeringsReady || offeringsLoading) return;
    reloadOfferings().catch(() => {});
  }, [activeModal, examGuardActive, isRevenueCatAvailable, offeringsReady, offeringsLoading, reloadOfferings]);

  // Listen for live RevenueCat CustomerInfo updates (e.g. delayed GoPay/Alfamart settlement)
  useEffect(() => {
    if (!authenticatedUid || !isRevenueCatAvailable) return undefined;

    const unsubscribe = subscribeCustomerInfoUpdates((customerInfo) => {
      if (!isMountedRef.current || activeUidRef.current !== authenticatedUid) return;
      if (!hasActiveProEntitlement(customerInfo, DEFAULT_PRO_ENTITLEMENT_ID)) return;
      if (statusRef.current && statusRef.current.isPro === true) return;

      const nowMs = Date.now();
      if (nowMs - lastListenerSyncAtRef.current < CUSTOMER_INFO_SYNC_THROTTLE_MS) return;
      lastListenerSyncAtRef.current = nowMs;

      syncSubscriptionWithBackend({ silent: true })
        .then((syncRes) => {
          if (isMountedRef.current && syncRes?.ok && syncRes?.status?.isPro) {
            setPurchaseNotice({
              type: 'success',
              message: 'Pembayaran selesai. Status EkoPuncak Pro sudah aktif di akunmu.',
            });
          }
        })
        .catch(() => {});
    });

    return () => {
      try {
        unsubscribe();
      } catch (e) {}
    };
  }, [authenticatedUid, isRevenueCatAvailable, syncSubscriptionWithBackend]);

  // Foreground AppState refresh with mandatory >= 60s throttle (unless past WIB reset or never fetched)
  useEffect(() => {
    if (!authenticatedUid) return undefined;
    let prevState = AppState.currentState || 'active';
    const sub = AppState.addEventListener('change', (nextState) => {
      const wasBg = prevState !== 'active';
      prevState = nextState;
      if (nextState !== 'active' || !wasBg) return;
      if (!activeUidRef.current) return;
      const throttled = shouldThrottleForegroundRefresh(
        lastFetchedAtRef.current,
        Date.now(),
        statusRef.current?.quotas?.resetAtWib || '',
        FOREGROUND_REFRESH_THROTTLE_MS
      );
      if (!throttled) {
        refreshStatus({ force: true, silent: true }).catch(() => {});
      }
    });
    return () => {
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, [authenticatedUid, refreshStatus]);

  const refreshIfPastReset = useCallback(() => {
    if (activeUidRef.current && statusRef.current && isPastResetAtWib(statusRef.current, Date.now())) {
      return refreshStatus({ force: true, silent: true });
    }
    return Promise.resolve({ ok: true, skipped: true, status: statusRef.current });
  }, [refreshStatus]);

  // AdMob interstitial and rewarded ad flows
  const getRewardOffer = useCallback(
    (rewardType = 'ekotutor_quota') =>
      canOfferRewardedAd({
        status,
        isLoggedIn: Boolean(authenticatedUid),
        examGuardActive,
        isNativeAvailable: isAdMobAvailable,
        rewardType,
      }),
    [authenticatedUid, status, examGuardActive, isAdMobAvailable]
  );

  const maybeShowInterstitialAfterCompletion = useCallback(
    async (contextTag = 'mountain_pos') => {
      const uid = activeUidRef.current;
      if (
        !uid ||
        examGuardRef.current ||
        activeModalRef.current !== null ||
        obCtx?.blockingModalsMap?.streak_celebration
      ) {
        return { shown: false, reason: 'blocked_by_active_ui' };
      }
      if (purchaseLockRef.current || rewardLockRef.current) {
        return { shown: false, reason: 'busy_transaction' };
      }

      const curStatus = statusRef.current;
      const nowMs = Date.now();
      const todayWib = curStatus?.quotas?.usageDateWib || getCurrentWibDateString(nowMs);
      const prev = interstitialStateRef.current;
      const isNewWibDay = Boolean(prev.usageDateWib && prev.usageDateWib !== todayWib);
      const nextCompleted = (Number(prev.completedSessionsCount) || 0) + 1;
      const currentShownToday = isNewWibDay ? 0 : Math.max(0, Number(prev.shownTodayCount) || 0);

      interstitialStateRef.current = {
        ...prev,
        usageDateWib: todayWib,
        shownTodayCount: currentShownToday,
        completedSessionsCount: nextCompleted,
      };
      persistInterstitialState(uid, interstitialStateRef.current).catch(() => {});

      const gate = canShowInterstitial({
        status: curStatus,
        isLoggedIn: true,
        examGuardActive: examGuardRef.current,
        isNativeAvailable: isAdMobAvailable,
        completedSessionsCount: nextCompleted,
        lastShownAtMs: prev.lastShownAtMs,
        shownTodayCount: currentShownToday,
        todayWib,
        storedDateWib: prev.usageDateWib,
        nowMs,
        contextTag,
      });

      if (!gate.allowed) {
        if (
          canInitializeAdMob({
            isLoggedIn: true,
            status: curStatus,
            examGuardActive: examGuardRef.current,
            isNativeAvailable: isAdMobAvailable,
          }) &&
          curStatus?.effectiveTier === 'free' &&
          curStatus?.adsPolicy?.effectiveInterstitialActiveAndroid === true
        ) {
          preloadInterstitial().catch(() => {});
        }
        return { shown: false, reason: gate.reason };
      }

      let showRes = { shown: false, reason: 'interstitial_error' };
      if (isMountedRef.current) {
        setIsInterstitialShowing(true);
      }
      try {
        showRes = await showPreloadedInterstitial();
      } finally {
        if (isMountedRef.current) {
          setIsInterstitialShowing(false);
        }
      }
      if (showRes.shown) {
        interstitialStateRef.current = {
          ...interstitialStateRef.current,
          usageDateWib: todayWib,
          shownTodayCount: gate.effectiveShownToday + 1,
          lastShownAtMs: Date.now(),
        };
        persistInterstitialState(uid, interstitialStateRef.current).catch(() => {});
      }

      // Silently warm next interstitial in the background
      if (
        canInitializeAdMob({
          isLoggedIn: Boolean(activeUidRef.current),
          status: statusRef.current,
          examGuardActive: examGuardRef.current,
          isNativeAvailable: isAdMobAvailable,
        }) &&
        statusRef.current?.effectiveTier === 'free' &&
        statusRef.current?.adsPolicy?.effectiveInterstitialActiveAndroid === true
      ) {
        preloadInterstitial().catch(() => {});
      }

      return showRes;
    },
    [isAdMobAvailable, obCtx?.blockingModalsMap?.streak_celebration, persistInterstitialState]
  );

  const submitRewardClaimToBackend = useCallback(
    async ({ rewardType, claimId, onLocalRewardGrant } = {}) => {
      const uid = activeUidRef.current;
      if (!uid) {
        const res = classifyRewardClaimResponse(401, { code: 'AUTH_REQUIRED' });
        if (isMountedRef.current) {
          setRewardNotice({ type: 'error', message: res.message, retryable: false });
        }
        return { ok: false, classified: res };
      }

      if (claimAbortCtrlRef.current) {
        try {
          claimAbortCtrlRef.current.abort();
        } catch (e) {}
        claimAbortCtrlRef.current = null;
      }

      let ctrl = null;
      let timeoutId = null;
      try {
        const accessToken = await getValidAccessToken(false);
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }
        if (!accessToken) {
          const authClassified = classifyRewardClaimResponse(401, { code: 'AUTH_REQUIRED' });
          setRewardNotice({ type: 'error', message: authClassified.message, retryable: false });
          return { ok: false, classified: authClassified };
        }

        if (typeof AbortController === 'function') {
          ctrl = new AbortController();
          claimAbortCtrlRef.current = ctrl;
          timeoutId = setTimeout(() => {
            try {
              ctrl.abort();
            } catch (e) {}
          }, CLAIM_TIMEOUT_MS);
        }

        const runClaimFetch = async (jwt) =>
          fetch(MONETIZATION_CLAIM_REWARD_ENDPOINT, {
            method: 'POST',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              Authorization: `Bearer ${jwt}`,
            },
            body: JSON.stringify({
              rewardType,
              claimId,
              platform: 'android',
            }),
            ...(ctrl ? { signal: ctrl.signal } : {}),
          });

        let res = await runClaimFetch(accessToken);
        if (res && res.status === 401 && isMountedRef.current && activeUidRef.current === uid) {
          const refreshedJwt = await getValidAccessToken(true);
          if (refreshedJwt && refreshedJwt !== accessToken) {
            res = await runClaimFetch(refreshedJwt);
          }
        }

        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }

        const httpStatus = Number(res?.status) || 0;
        const rawJson = res ? await res.json().catch(() => null) : null;
        const classified = classifyRewardClaimResponse(httpStatus, rawJson);

        if (classified.ok) {
          if (rawJson && rawJson.status) {
            const parsedStatus = parseMonetizationPayload(rawJson.status);
            if (parsedStatus) {
              setStatus(parsedStatus);
              setLoaded(true);
              setLastFetchedAt(Date.now());
              setError(null);
              persistStatusSnapshot(uid, parsedStatus).catch(() => {});
            }
          }

          if (
            rawJson?.reward?.appliedInDb === false &&
            rawJson?.duplicate === false &&
            typeof onLocalRewardGrant === 'function'
          ) {
            try {
              await onLocalRewardGrant(rawJson.reward);
            } catch (e) {}
          }

          setPendingRewardClaim(null);
          persistPendingReward(uid, null).catch(() => {});
          setRewardNotice({
            type: 'success',
            message: classified.message,
            retryable: false,
            rewardGranted: true,
          });
          return { ok: true, reward: rawJson?.reward || null, classified };
        }

        if (classified.retryable) {
          const nextPending = {
            rewardType,
            claimId,
            usageDateWib: statusRef.current?.quotas?.usageDateWib || getCurrentWibDateString(),
          };
          setPendingRewardClaim(nextPending);
          persistPendingReward(uid, nextPending).catch(() => {});
          setRewardNotice({
            type: classified.severity === 'info' ? 'info' : 'error',
            message: classified.message,
            retryable: true,
            rewardGranted: false,
          });
        } else {
          setPendingRewardClaim(null);
          persistPendingReward(uid, null).catch(() => {});
          setRewardNotice({
            type: classified.severity === 'info' ? 'info' : 'error',
            message: classified.message,
            retryable: false,
            rewardGranted: false,
          });
        }

        return { ok: false, classified };
      } catch (err) {
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }
        const netClassified = classifyRewardClaimResponse(0, null);
        const nextPending = {
          rewardType,
          claimId,
          usageDateWib: statusRef.current?.quotas?.usageDateWib || getCurrentWibDateString(),
        };
        setPendingRewardClaim(nextPending);
        persistPendingReward(uid, nextPending).catch(() => {});
        setRewardNotice({
          type: 'error',
          message: netClassified.message,
          retryable: true,
          rewardGranted: false,
        });
        return { ok: false, classified: netClassified };
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (claimAbortCtrlRef.current === ctrl) claimAbortCtrlRef.current = null;
      }
    },
    [persistPendingReward, persistStatusSnapshot]
  );

  // Android Modal deadlock-free 2-stage Rewarded Ad flow:
  // 1) Load ad while current Modal stays visible with spinner.
  // 2) Once loaded, close Modal -> wait briefly via scheduleAfterInteractions(..., 120) -> show fullscreen ad.
  // 3) After CLOSED: claim on server if earned, else show calm reminder (never call backend if skipped).
  const watchRewardedAdForReward = useCallback(
    async (rewardType = 'ekotutor_quota', { onLocalRewardGrant } = {}) => {
      if (examGuardRef.current) {
        return { ok: false, blockedByExamGuard: true };
      }
      if (rewardLockRef.current || purchaseLockRef.current) {
        return { ok: false, busy: true };
      }

      const uid = activeUidRef.current;
      if (!uid) {
        return { ok: false, guest: true };
      }

      const offer = canOfferRewardedAd({
        status: statusRef.current,
        isLoggedIn: true,
        examGuardActive: examGuardRef.current,
        isNativeAvailable: isAdMobAvailable,
        rewardType,
      });
      if (!offer.allowed) {
        if (isMountedRef.current) {
          setRewardNotice({
            type: 'info',
            message:
              offer.reason === 'daily_limit_reached'
                ? 'Batas klaim bonus harian untuk fitur ini sudah tercapai. Akan direset pukul 00:00 WIB.'
                : 'Iklan hadiah tidak tersedia untuk akun ini saat ini.',
            retryable: false,
          });
        }
        return { ok: false, reason: offer.reason };
      }

      const previousModal = activeModalRef.current;
      rewardLockRef.current = true;
      if (isMountedRef.current) {
        setIsRewardedLoading(true);
        setRewardNotice(null);
      }

      try {
        // Stage 1: Load while modal remains visible with spinner
        const loadRes = await loadRewardedAd({ loadTimeoutMs: 12_000 });
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }

        if (!loadRes.loaded || !loadRes.adInstance) {
          setRewardNotice({
            type: 'info',
            message: 'Iklan video belum tersedia saat ini. Coba lagi beberapa saat lagi.',
            retryable: false,
          });
          return { ok: false, reason: loadRes.reason || 'load_failed' };
        }

        // Stage 2: Close RN <Modal> cleanly before launching fullscreen ad Activity on Android
        if (previousModal) {
          setActiveModal(null);
          await new Promise((resolve) => {
            clearModalTransitionHandle();
            modalTransitionHandleRef.current = scheduleAfterInteractions(() => {
              modalTransitionHandleRef.current = null;
              resolve();
            }, 120);
          });
        }

        if (!isMountedRef.current || activeUidRef.current !== uid || examGuardRef.current) {
          return { ok: false, aborted: true };
        }

        const showRes = await showLoadedRewardedAd(loadRes.adInstance);
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }

        if (!showRes.earned) {
          setRewardNotice({
            type: 'info',
            message: 'Tonton iklan hingga selesai untuk menerima bonus.',
            retryable: false,
          });
          if (previousModal && !examGuardRef.current) {
            setActiveModal(previousModal);
          }
          return { ok: false, earned: false };
        }

        const claimId = generateRewardClaimId(rewardType);
        const claimRes = await submitRewardClaimToBackend({
          rewardType,
          claimId,
          onLocalRewardGrant,
        });

        if (isMountedRef.current && previousModal && !examGuardRef.current) {
          setActiveModal(previousModal);
        }

        return claimRes;
      } catch (err) {
        if (isMountedRef.current) {
          setRewardNotice({
            type: 'error',
            message: 'Gagal memutar iklan hadiah saat ini. Coba lagi sebentar.',
            retryable: false,
          });
          if (previousModal && !examGuardRef.current) {
            setActiveModal(previousModal);
          }
        }
        return { ok: false, reason: 'unexpected_error' };
      } finally {
        rewardLockRef.current = false;
        if (isMountedRef.current) {
          setIsRewardedLoading(false);
        }
      }
    },
    [clearModalTransitionHandle, isAdMobAvailable, submitRewardClaimToBackend]
  );

  const retryPendingRewardClaim = useCallback(
    async ({ onLocalRewardGrant } = {}) => {
      if (examGuardRef.current || rewardLockRef.current || purchaseLockRef.current) {
        return { ok: false, busy: true };
      }
      const pending = pendingRewardClaimRef.current;
      if (!pending || !pending.claimId || !pending.rewardType) {
        return { ok: false, reason: 'no_pending_claim' };
      }

      rewardLockRef.current = true;
      if (isMountedRef.current) {
        setIsRewardedLoading(true);
        setRewardNotice(null);
      }

      try {
        return await submitRewardClaimToBackend({
          rewardType: pending.rewardType,
          claimId: pending.claimId,
          onLocalRewardGrant,
        });
      } finally {
        rewardLockRef.current = false;
        if (isMountedRef.current) {
          setIsRewardedLoading(false);
        }
      }
    },
    [submitRewardClaimToBackend]
  );

  // RevenueCat purchase, restore, and subscription management URL
  const purchasePlan = useCallback(
    async (planKeyInput) => {
      if (examGuardRef.current) {
        return { ok: false, blockedByExamGuard: true };
      }
      if (purchaseLockRef.current || rewardLockRef.current) {
        return { ok: false, busy: true };
      }

      const uid = activeUidRef.current;
      if (!uid) {
        const errInfo = classifyRevenueCatError({ code: 'NOT_LOGGED_IN' });
        if (isMountedRef.current) {
          setPurchaseNotice({ type: 'error', message: errInfo.message });
        }
        return { ok: false, error: errInfo };
      }

      const planKey = planKeyInput === 'monthly' ? 'monthly' : 'annual';
      const pkg = packagesRef.current && packagesRef.current[planKey];
      if (!pkg || !pkg.rawPackage) {
        if (isMountedRef.current) {
          setPurchaseNotice({
            type: 'info',
            message: 'Paket Google Play sedang dimuat ulang. Coba ketuk kembali setelah harga tampil.',
          });
        }
        reloadOfferings().catch(() => {});
        return { ok: false, reason: 'package_not_loaded' };
      }

      purchaseLockRef.current = true;
      if (isMountedRef.current) {
        setIsPurchasing(true);
        setPurchaseNotice(null);
      }

      try {
        const res = await purchaseRevenueCatPackage({
          rawPackage: pkg.rawPackage,
          supabaseUserId: uid,
        });

        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: false, stale: true };
        }

        if (!res.ok) {
          const classified = res.error || classifyRevenueCatError(null);
          if (!classified.silent && classified.message) {
            setPurchaseNotice({
              type: classified.severity === 'info' ? 'info' : 'error',
              message: classified.message,
            });
          }
          return { ok: false, error: classified };
        }

        const syncRes = await syncSubscriptionWithBackend({ silent: true });
        if (!isMountedRef.current || activeUidRef.current !== uid) {
          return { ok: true, stale: true };
        }

        if (syncRes?.ok && syncRes?.status?.isPro) {
          setPurchaseNotice({
            type: 'success',
            message: 'EkoPuncak Pro sudah aktif di akunmu. Selamat belajar tanpa batas harian.',
          });
        } else if (res.hasProEntitlement) {
          setPurchaseNotice({
            type: 'success',
            message: 'Pembelian diterima! Sedang mengaktifkan status EkoPuncak Pro...',
          });
          scheduleDelayedActivationRefresh(uid);
        } else {
          setPurchaseNotice({
            type: 'info',
            message:
              'Pembayaran diterima Google Play. Status EkoPuncak Pro akan aktif otomatis setelah verifikasi selesai.',
          });
          scheduleDelayedActivationRefresh(uid);
        }

        return { ok: true, customerInfo: res.customerInfo, status: syncRes?.status || statusRef.current };
      } catch (err) {
        const classified = classifyRevenueCatError(err);
        if (isMountedRef.current && !classified.silent && classified.message) {
          setPurchaseNotice({
            type: classified.severity === 'info' ? 'info' : 'error',
            message: classified.message,
          });
        }
        return { ok: false, error: classified };
      } finally {
        purchaseLockRef.current = false;
        if (isMountedRef.current) {
          setIsPurchasing(false);
        }
      }
    },
    [reloadOfferings, scheduleDelayedActivationRefresh, syncSubscriptionWithBackend]
  );

  const restorePurchases = useCallback(async () => {
    if (examGuardRef.current) {
      return { ok: false, blockedByExamGuard: true };
    }
    if (purchaseLockRef.current || rewardLockRef.current) {
      return { ok: false, busy: true };
    }

    const uid = activeUidRef.current;
    if (!uid) {
      const errInfo = classifyRevenueCatError({ code: 'NOT_LOGGED_IN' });
      if (isMountedRef.current) {
        setPurchaseNotice({ type: 'error', message: errInfo.message });
      }
      return { ok: false, error: errInfo };
    }

    purchaseLockRef.current = true;
    if (isMountedRef.current) {
      setIsRestoring(true);
      setPurchaseNotice(null);
    }

    try {
      const res = await restoreRevenueCatPurchases({ supabaseUserId: uid });
      if (!isMountedRef.current || activeUidRef.current !== uid) {
        return { ok: false, stale: true };
      }

      if (!res.ok) {
        const classified = res.error || classifyRevenueCatError(null);
        if (!classified.silent && classified.message) {
          setPurchaseNotice({
            type: classified.severity === 'info' ? 'info' : 'error',
            message: classified.message,
          });
        }
        return { ok: false, error: classified };
      }

      const syncRes = await syncSubscriptionWithBackend({ silent: true });
      if (!isMountedRef.current || activeUidRef.current !== uid) {
        return { ok: true, stale: true };
      }

      if (syncRes?.ok && syncRes?.status?.isPro) {
        setPurchaseNotice({
          type: 'success',
          message: 'Langganan EkoPuncak Pro berhasil dipulihkan dan aktif di akunmu.',
        });
      } else if (res.hasProEntitlement) {
        setPurchaseNotice({
          type: 'success',
          message: 'Pembelian ditemukan! Sedang mengaktifkan status EkoPuncak Pro...',
        });
        scheduleDelayedActivationRefresh(uid);
      } else {
        setPurchaseNotice({
          type: 'info',
          message: 'Tidak ditemukan langganan EkoPuncak Pro aktif pada akun Google Play ini.',
        });
      }

      return { ok: true, hasProEntitlement: Boolean(res.hasProEntitlement) };
    } catch (err) {
      const classified = classifyRevenueCatError(err);
      if (isMountedRef.current && !classified.silent && classified.message) {
        setPurchaseNotice({
          type: classified.severity === 'info' ? 'info' : 'error',
          message: classified.message,
        });
      }
      return { ok: false, error: classified };
    } finally {
      purchaseLockRef.current = false;
      if (isMountedRef.current) {
        setIsRestoring(false);
      }
    }
  }, [scheduleDelayedActivationRefresh, syncSubscriptionWithBackend]);

  const openManageSubscription = useCallback(async () => {
    try {
      const info = await getRevenueCatCustomerInfo().catch(() => null);
      const url = getSafeManagementUrl(info);
      await Linking.openURL(url);
      return { ok: true, url };
    } catch (e) {
      return { ok: false };
    }
  }, []);

  const applyQuotaExceeded = useCallback((payload429, opts = {}) => {
    const cur = statusRef.current;
    const normalized = normalizeQuotaExceededPayload(payload429, cur);
    const nextStatus = applyQuotaExceededToStatus(cur, payload429);
    if (isMountedRef.current) {
      setStatus(nextStatus);
      setLoaded(true);
      setQuotaExceededInfo(normalized);
      setRewardNotice(null);
      if (opts.openModal !== false && !examGuardRef.current) {
        setActiveModal('quota');
      }
    }
    return normalized;
  }, []);

  const openProInfoModal = useCallback(() => {
    if (examGuardRef.current) return false;
    const cur = statusRef.current;
    if (cur && cur.pricing && cur.pricing.proPaywallEnabled === false) {
      return false;
    }
    refreshIfPastReset().catch(() => {});
    if (isMountedRef.current) {
      setPurchaseNotice(null);
      setActiveModal('pro_info');
    }
    return true;
  }, [refreshIfPastReset]);

  const openQuotaModalFromPill = useCallback(
    (feature = 'ekotutor') => {
      if (examGuardRef.current) return false;
      const cur = statusRef.current;
      if (!cur) return false;
      refreshIfPastReset().catch(() => {});
      const pill = formatQuotaPill(cur, feature);
      if (!pill.visible) return false;

      if (pill.isExhausted) {
        const norm = normalizeQuotaExceededPayload(
          {
            code: 'AI_QUOTA_EXCEEDED',
            effectiveTier: cur.effectiveTier,
            feature: pill.feature,
            used: pill.used,
            baseLimit: pill.baseLimit || 0,
            bonus: pill.bonus || 0,
            remaining: 0,
            resetAtWib: cur.quotas?.resetAtWib || '',
            rewardedAllowed: Boolean(cur.adsPolicy?.rewardedEnabled),
            adsEnabledAndroid: Boolean(cur.adsPolicy?.adsEnabledAndroid),
          },
          cur
        );
        if (isMountedRef.current) {
          setQuotaExceededInfo(norm);
          setRewardNotice(null);
          setActiveModal('quota');
        }
        return true;
      }

      if (cur.effectiveTier === 'free' && cur.pricing?.proPaywallEnabled !== false) {
        if (isMountedRef.current) {
          setPurchaseNotice(null);
          setActiveModal('pro_info');
        }
        return true;
      }

      return false;
    },
    [refreshIfPastReset]
  );

  const closeModals = useCallback((opts = {}) => {
    if (!opts.force && (isPurchasingRef.current || isRewardedLoadingRef.current)) {
      return false;
    }
    if (isMountedRef.current) {
      setActiveModal(null);
      setPurchaseNotice(null);
      setRewardNotice(null);
    }
    return true;
  }, []);

  const setExamGuardActive = useCallback((active) => {
    const flag = Boolean(active);
    if (isMountedRef.current) {
      setManualExamGuard(flag);
      if (flag) {
        setActiveModal(null);
      }
    }
  }, []);

  const getQuotaPill = useCallback(
    (feature = 'ekotutor') => {
      if (!authenticatedUid || !status) return formatQuotaPill(null, feature);
      return formatQuotaPill(status, feature);
    },
    [authenticatedUid, status]
  );

  const tierBadgeMeta = useMemo(() => getTierBadgeMeta(status), [status]);
  const showProPromo = useMemo(
    () => canShowProPromo({ status, examGuardActive }),
    [status, examGuardActive]
  );
  const visibleModalMode = useMemo(
    () => resolveVisibleModalMode(activeModal, examGuardActive),
    [activeModal, examGuardActive]
  );

  const value = useMemo(
    () => ({
      authenticated: Boolean(authenticatedUid),
      userId: authenticatedUid || null,
      loading,
      loaded,
      status,
      error,
      lastFetchedAt,
      examGuardActive,
      activeModal: visibleModalMode,
      quotaExceededInfo,
      tierBadgeMeta,
      showProPromo,
      selectedPlan,
      setSelectedPlan,
      offeringsLoading,
      offeringsReady,
      offeringsError,
      packages,
      isRevenueCatAvailable,
      isPurchasing,
      isRestoring,
      isSyncingSubscription,
      purchaseNotice,
      clearPurchaseNotice,
      isAdMobAvailable,
      isInterstitialShowing,
      isRewardedLoading,
      isAdFlowActive: Boolean(isRewardedLoading || isInterstitialShowing),
      rewardNotice,
      clearRewardNotice,
      pendingRewardClaim,
      getRewardOffer,
      maybeShowInterstitialAfterCompletion,
      watchRewardedAdForReward,
      retryPendingRewardClaim,
      getQuotaPill,
      refreshStatus,
      refreshIfPastReset,
      syncSubscriptionWithBackend,
      reloadOfferings,
      purchasePlan,
      restorePurchases,
      openManageSubscription,
      applyQuotaExceeded,
      openProInfoModal,
      openQuotaModalFromPill,
      closeModals,
      setExamGuardActive,
    }),
    [
      authenticatedUid,
      loading,
      loaded,
      status,
      error,
      lastFetchedAt,
      examGuardActive,
      visibleModalMode,
      quotaExceededInfo,
      tierBadgeMeta,
      showProPromo,
      selectedPlan,
      setSelectedPlan,
      offeringsLoading,
      offeringsReady,
      offeringsError,
      packages,
      isRevenueCatAvailable,
      isPurchasing,
      isRestoring,
      isSyncingSubscription,
      purchaseNotice,
      clearPurchaseNotice,
      isAdMobAvailable,
      isInterstitialShowing,
      isRewardedLoading,
      rewardNotice,
      clearRewardNotice,
      pendingRewardClaim,
      getRewardOffer,
      maybeShowInterstitialAfterCompletion,
      watchRewardedAdForReward,
      retryPendingRewardClaim,
      getQuotaPill,
      refreshStatus,
      refreshIfPastReset,
      syncSubscriptionWithBackend,
      reloadOfferings,
      purchasePlan,
      restorePurchases,
      openManageSubscription,
      applyQuotaExceeded,
      openProInfoModal,
      openQuotaModalFromPill,
      closeModals,
      setExamGuardActive,
    ]
  );

  return (
    <MonetizationContext.Provider value={value}>
      {children}
    </MonetizationContext.Provider>
  );
}

export function useMonetization() {
  const ctx = useContext(MonetizationContext);
  return ctx || DEFAULT_CONTEXT_VALUE;
}

export default MonetizationContext;
