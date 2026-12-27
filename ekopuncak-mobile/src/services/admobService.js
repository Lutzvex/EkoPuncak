// Safe native wrapper around react-native-google-mobile-ads (v17.6+) for Android.
// Checks TurboModuleRegistry.get('RNGoogleMobileAdsModule') / NativeModules BEFORE lazy require
// so Expo Go and non-native builds never crash. Enforces student-safe RequestConfiguration (MaxAdContentRating.T,
// non-personalized ads default), single-init guard, non-blocking interstitial preload/show,
// and 2-stage rewarded load (RewardedAdEventType.LOADED) -> show (EARNED_REWARD + CLOSED).

import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import { resolveAdUnitId } from '../utils/admobHelpers';

const DEFAULT_REWARDED_LOAD_TIMEOUT_MS = 12_000;
const INTERSTITIAL_SHOW_SAFETY_TIMEOUT_MS = 45_000;
const REWARDED_SHOW_SAFETY_TIMEOUT_MS = 120_000;

let cachedAdMobModule = undefined;
let isSdkInitialized = false;
let initInFlightPromise = null;

let interstitialInstance = null;
let interstitialLoaded = false;
let interstitialLoading = false;
let interstitialCleanupFns = [];

function isDevRuntime() {
  return typeof __DEV__ !== 'undefined' ? Boolean(__DEV__) : false;
}

// Static dot-notation reads so Expo/Metro inlines EXPO_PUBLIC_ADMOB_* variables at bundle time.
function readPublicAdUnitIds() {
  const interstitialUnitId =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID || ''
      : '';
  const rewardedUnitId =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID || ''
      : '';
  return { interstitialUnitId, rewardedUnitId };
}

function hasNativeAdMobTurboModule() {
  try {
    if (Platform.OS !== 'android') return false;
    if (TurboModuleRegistry && typeof TurboModuleRegistry.get === 'function') {
      if (TurboModuleRegistry.get('RNGoogleMobileAdsModule')) {
        return true;
      }
    }
    return Boolean(NativeModules && NativeModules.RNGoogleMobileAdsModule);
  } catch (e) {
    return false;
  }
}

function loadAdMobModule() {
  if (cachedAdMobModule !== undefined) {
    return cachedAdMobModule;
  }
  try {
    if (!hasNativeAdMobTurboModule()) {
      cachedAdMobModule = null;
      return null;
    }
    // Lazy require avoids crashing in Expo Go where RNGoogleMobileAdsModule is absent
    // eslint-disable-next-line global-require
    const mod = require('react-native-google-mobile-ads');
    const mobileAds = mod && (mod.default || mod.MobileAds);
    if (
      !mod ||
      typeof mobileAds !== 'function' ||
      !mod.InterstitialAd ||
      !mod.RewardedAd ||
      !mod.AdEventType ||
      !mod.RewardedAdEventType
    ) {
      cachedAdMobModule = null;
      return null;
    }
    cachedAdMobModule = {
      mobileAds,
      InterstitialAd: mod.InterstitialAd,
      RewardedAd: mod.RewardedAd,
      AdEventType: mod.AdEventType,
      RewardedAdEventType: mod.RewardedAdEventType,
      MaxAdContentRating: mod.MaxAdContentRating || { T: 'T' },
    };
    return cachedAdMobModule;
  } catch (e) {
    cachedAdMobModule = null;
    return null;
  }
}

export function isAdMobNativeAvailable() {
  try {
    if (!hasNativeAdMobTurboModule()) return false;
    return Boolean(loadAdMobModule());
  } catch (e) {
    return false;
  }
}

export function getResolvedAdMobUnitIds() {
  const { interstitialUnitId, rewardedUnitId } = readPublicAdUnitIds();
  const isDev = isDevRuntime();
  return {
    interstitial: resolveAdUnitId({ isDev, adType: 'interstitial', prodUnitId: interstitialUnitId }),
    rewarded: resolveAdUnitId({ isDev, adType: 'rewarded', prodUnitId: rewardedUnitId }),
  };
}

// Idempotent single-init with in-flight guard.
// Sets teen-safe MaxAdContentRating.T BEFORE calling mobileAds().initialize().
export async function initializeAdMobOnce() {
  const sdk = loadAdMobModule();
  if (!sdk) {
    return { ok: false, isSupported: false, reason: 'native_module_unavailable' };
  }

  if (isSdkInitialized) {
    return { ok: true, isSupported: true, alreadyInitialized: true };
  }

  if (initInFlightPromise) {
    return initInFlightPromise;
  }

  initInFlightPromise = (async () => {
    try {
      const ads = sdk.mobileAds();
      if (typeof ads.setRequestConfiguration === 'function') {
        await ads.setRequestConfiguration({
          maxAdContentRating: sdk.MaxAdContentRating.T || 'T',
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
        });
      }
      await ads.initialize();
      isSdkInitialized = true;
      return { ok: true, isSupported: true, alreadyInitialized: false };
    } catch (err) {
      return { ok: false, isSupported: true, reason: 'initialize_failed' };
    } finally {
      initInFlightPromise = null;
    }
  })();

  return initInFlightPromise;
}

function clearInterstitialListeners() {
  for (let i = 0; i < interstitialCleanupFns.length; i += 1) {
    try {
      interstitialCleanupFns[i]();
    } catch (e) {}
  }
  interstitialCleanupFns = [];
}

function resetInterstitialState() {
  clearInterstitialListeners();
  interstitialInstance = null;
  interstitialLoaded = false;
  interstitialLoading = false;
}

export function isInterstitialReady() {
  return Boolean(interstitialInstance && interstitialLoaded);
}

// Silently preloads a fresh InterstitialAd instance in the background (non-personalized ads default).
export async function preloadInterstitial() {
  if (interstitialLoaded && interstitialInstance) {
    return { ok: true, loaded: true };
  }
  if (interstitialLoading) {
    return { ok: true, loading: true };
  }

  const initRes = await initializeAdMobOnce();
  if (!initRes.ok) {
    return { ok: false, reason: initRes.reason };
  }

  const sdk = loadAdMobModule();
  if (!sdk) {
    return { ok: false, reason: 'native_module_unavailable' };
  }

  const { interstitial } = getResolvedAdMobUnitIds();
  if (!interstitial.unitId) {
    return { ok: false, reason: interstitial.reason || 'missing_unit_id' };
  }

  resetInterstitialState();
  interstitialLoading = true;

  try {
    const ad = sdk.InterstitialAd.createForAdRequest(interstitial.unitId, {
      requestNonPersonalizedAdsOnly: true,
    });
    interstitialInstance = ad;

    const unsubLoaded = ad.addAdEventListener(sdk.AdEventType.LOADED, () => {
      if (interstitialInstance !== ad) return;
      interstitialLoaded = true;
      interstitialLoading = false;
    });

    const unsubError = ad.addAdEventListener(sdk.AdEventType.ERROR, () => {
      if (interstitialInstance !== ad) return;
      resetInterstitialState();
    });

    interstitialCleanupFns = [unsubLoaded, unsubError];
    ad.load();
    return { ok: true, loading: true };
  } catch (err) {
    resetInterstitialState();
    return { ok: false, reason: 'interstitial_preload_failed' };
  }
}

// Shows an already-loaded Interstitial immediately without ever blocking/spinning to load.
export async function showPreloadedInterstitial() {
  const sdk = loadAdMobModule();
  if (!sdk) {
    return { shown: false, reason: 'native_module_unavailable' };
  }

  if (!interstitialInstance || !interstitialLoaded) {
    return { shown: false, reason: 'not_loaded' };
  }

  const ad = interstitialInstance;
  clearInterstitialListeners();
  interstitialInstance = null;
  interstitialLoaded = false;
  interstitialLoading = false;

  return new Promise((resolve) => {
    let settled = false;
    let unsubClosed = null;
    let unsubError = null;
    let safetyTimer = null;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      try {
        if (typeof unsubClosed === 'function') unsubClosed();
      } catch (e) {}
      try {
        if (typeof unsubError === 'function') unsubError();
      } catch (e) {}
      resolve(result);
    };

    try {
      unsubClosed = ad.addAdEventListener(sdk.AdEventType.CLOSED, () => {
        finish({ shown: true, reason: 'closed' });
      });

      unsubError = ad.addAdEventListener(sdk.AdEventType.ERROR, () => {
        finish({ shown: false, reason: 'show_error' });
      });

      safetyTimer = setTimeout(() => {
        finish({ shown: true, reason: 'safety_timeout' });
      }, INTERSTITIAL_SHOW_SAFETY_TIMEOUT_MS);

      Promise.resolve(ad.show()).catch(() => {
        finish({ shown: false, reason: 'show_rejected' });
      });
    } catch (err) {
      finish({ shown: false, reason: 'show_exception' });
    }
  });
}

// Stage 1 of Rewarded Ad flow: loads ad while current Modal stays open with spinner.
// Strictly listens to RewardedAdEventType.LOADED (never AdEventType.LOADED) and AdEventType.ERROR.
export async function loadRewardedAd({ loadTimeoutMs = DEFAULT_REWARDED_LOAD_TIMEOUT_MS } = {}) {
  const initRes = await initializeAdMobOnce();
  if (!initRes.ok) {
    return { loaded: false, reason: initRes.reason || 'init_failed' };
  }

  const sdk = loadAdMobModule();
  if (!sdk) {
    return { loaded: false, reason: 'native_module_unavailable' };
  }

  const { rewarded } = getResolvedAdMobUnitIds();
  if (!rewarded.unitId) {
    return { loaded: false, reason: rewarded.reason || 'missing_unit_id' };
  }

  return new Promise((resolve) => {
    let settled = false;
    let unsubLoaded = null;
    let unsubError = null;
    let timeoutId = null;

    const cleanupLoadListeners = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      try {
        if (typeof unsubLoaded === 'function') unsubLoaded();
      } catch (e) {}
      try {
        if (typeof unsubError === 'function') unsubError();
      } catch (e) {}
      unsubLoaded = null;
      unsubError = null;
    };

    const finish = (result) => {
      if (settled) return;
      settled = true;
      cleanupLoadListeners();
      resolve(result);
    };

    try {
      const ad = sdk.RewardedAd.createForAdRequest(rewarded.unitId, {
        requestNonPersonalizedAdsOnly: true,
      });

      unsubLoaded = ad.addAdEventListener(sdk.RewardedAdEventType.LOADED, () => {
        finish({
          loaded: true,
          adInstance: ad,
          cleanupLoadListeners,
        });
      });

      unsubError = ad.addAdEventListener(sdk.AdEventType.ERROR, (err) => {
        finish({
          loaded: false,
          reason: 'load_error',
          errorCode: String((err && err.code) || ''),
        });
      });

      const safeTimeout = Math.max(3000, Number(loadTimeoutMs) || DEFAULT_REWARDED_LOAD_TIMEOUT_MS);
      timeoutId = setTimeout(() => {
        finish({ loaded: false, reason: 'load_timeout' });
      }, safeTimeout);

      ad.load();
    } catch (err) {
      finish({ loaded: false, reason: 'load_exception' });
    }
  });
}

// Stage 2 of Rewarded Ad flow: shows loaded ad AFTER any RN <Modal> has closed cleanly.
// Never resolves until AdEventType.CLOSED (or ERROR / safety timeout); cleans up all listeners deterministically.
export async function showLoadedRewardedAd(
  adInstance,
  { showSafetyTimeoutMs = REWARDED_SHOW_SAFETY_TIMEOUT_MS } = {}
) {
  const sdk = loadAdMobModule();
  if (!sdk) {
    return { earned: false, closed: false, errorCode: 'native_module_unavailable' };
  }
  if (!adInstance || typeof adInstance.show !== 'function') {
    return { earned: false, closed: false, errorCode: 'invalid_ad_instance' };
  }

  return new Promise((resolve) => {
    let settled = false;
    let earned = false;
    let unsubEarned = null;
    let unsubClosed = null;
    let unsubError = null;
    let safetyTimer = null;

    const cleanup = () => {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      try {
        if (typeof unsubEarned === 'function') unsubEarned();
      } catch (e) {}
      try {
        if (typeof unsubClosed === 'function') unsubClosed();
      } catch (e) {}
      try {
        if (typeof unsubError === 'function') unsubError();
      } catch (e) {}
      unsubEarned = null;
      unsubClosed = null;
      unsubError = null;
    };

    const finish = (result) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    try {
      unsubEarned = adInstance.addAdEventListener(sdk.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      });

      unsubClosed = adInstance.addAdEventListener(sdk.AdEventType.CLOSED, () => {
        finish({ earned, closed: true });
      });

      unsubError = adInstance.addAdEventListener(sdk.AdEventType.ERROR, (err) => {
        finish({
          earned,
          closed: false,
          errorCode: String((err && err.code) || 'show_error'),
        });
      });

      const safeShowTimeout = Math.max(
        10,
        Number(showSafetyTimeoutMs) || REWARDED_SHOW_SAFETY_TIMEOUT_MS
      );
      safetyTimer = setTimeout(() => {
        finish({ earned, closed: false, errorCode: 'show_safety_timeout' });
      }, safeShowTimeout);

      Promise.resolve(adInstance.show()).catch((err) => {
        finish({
          earned,
          closed: false,
          errorCode: String((err && err.code) || 'show_rejected'),
        });
      });
    } catch (err) {
      finish({ earned, closed: false, errorCode: 'show_exception' });
    }
  });
}

export default {
  isAdMobNativeAvailable,
  getResolvedAdMobUnitIds,
  initializeAdMobOnce,
  isInterstitialReady,
  preloadInterstitial,
  showPreloadedInterstitial,
  loadRewardedAd,
  showLoadedRewardedAd,
};
