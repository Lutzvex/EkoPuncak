// Safe native wrapper around react-native-purchases for Android (Expo Managed + EAS builds).
// Lazy-loads SDK inside try/catch with NativeModules.RNPurchases detection so Expo Go and
// non-native environments never crash. Enforces single-init and Supabase user identity binding.

import { NativeModules, Platform } from 'react-native';
import {
  DEFAULT_PRO_ENTITLEMENT_ID,
  classifyRevenueCatError,
  extractOfferingsPackages,
  getSafeManagementUrl,
  hasActiveProEntitlement,
  resolveRevenueCatApiKey,
  shouldCallRevenueCatLogOut,
} from '../utils/revenuecatHelpers';

let cachedPurchasesModule = undefined;
let isSdkConfigured = false;
let configureInFlightPromise = null;
let currentIdentifiedUserId = null;
let lastCustomerInfo = null;

function isDevRuntime() {
  return typeof __DEV__ !== 'undefined' ? Boolean(__DEV__) : false;
}

// Static dot-notation reads so Expo/Metro inlines EXPO_PUBLIC_* variables at bundle time.
function readPublicRevenueCatKeys() {
  const androidKey =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || ''
      : '';
  const testKey =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_REVENUECAT_TEST_KEY || ''
      : '';
  return { androidKey, testKey };
}

function getResolvedPublicKey() {
  const { androidKey, testKey } = readPublicRevenueCatKeys();
  return resolveRevenueCatApiKey({
    isDev: isDevRuntime(),
    androidKey,
    testKey,
  });
}

function loadPurchasesModule() {
  if (cachedPurchasesModule !== undefined) {
    return cachedPurchasesModule;
  }
  try {
    if (Platform.OS !== 'android') {
      cachedPurchasesModule = null;
      return null;
    }
    if (!NativeModules || !NativeModules.RNPurchases) {
      cachedPurchasesModule = null;
      return null;
    }
    // Lazy require avoids crashing in Expo Go or environments without compiled RNPurchases
    // eslint-disable-next-line global-require
    const mod = require('react-native-purchases');
    const Purchases = mod && (mod.default || mod);
    if (!Purchases || typeof Purchases.configure !== 'function') {
      cachedPurchasesModule = null;
      return null;
    }
    cachedPurchasesModule = {
      Purchases,
      LOG_LEVEL: mod.LOG_LEVEL || Purchases.LOG_LEVEL || null,
    };
    return cachedPurchasesModule;
  } catch (e) {
    cachedPurchasesModule = null;
    return null;
  }
}

export function isRevenueCatNativeAvailable() {
  try {
    if (Platform.OS !== 'android') return false;
    if (!NativeModules || !NativeModules.RNPurchases) return false;
    const keyInfo = getResolvedPublicKey();
    if (!keyInfo.apiKey) return false;
    return Boolean(loadPurchasesModule());
  } catch (e) {
    return false;
  }
}

export function getLastCustomerInfo() {
  return lastCustomerInfo;
}

// Idempotent single-init with in-flight guard: Purchases.configure runs at most once per app session.
export async function configureRevenueCatOnce({ appUserId = null } = {}) {
  const loaded = loadPurchasesModule();
  if (!loaded) {
    return { ok: false, isSupported: false, reason: 'native_module_unavailable' };
  }

  const keyInfo = getResolvedPublicKey();
  if (!keyInfo.apiKey) {
    return { ok: false, isSupported: false, reason: keyInfo.reason || 'missing_api_key' };
  }

  if (isSdkConfigured) {
    return { ok: true, isSupported: true, alreadyConfigured: true };
  }

  if (configureInFlightPromise) {
    return configureInFlightPromise;
  }

  const cleanUid = String(appUserId || '').trim();
  const validInitialUid = cleanUid && !cleanUid.startsWith('$RCAnonymousID:') ? cleanUid : undefined;

  configureInFlightPromise = (async () => {
    try {
      const { Purchases, LOG_LEVEL } = loaded;
      let alreadyNativeConfigured = false;
      if (typeof Purchases.isConfigured === 'function') {
        try {
          alreadyNativeConfigured = Boolean(await Purchases.isConfigured());
        } catch (e) {
          alreadyNativeConfigured = false;
        }
      }

      if (!alreadyNativeConfigured) {
        if (LOG_LEVEL && typeof Purchases.setLogLevel === 'function') {
          try {
            const targetLevel = isDevRuntime() ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN;
            if (targetLevel !== undefined) {
              await Purchases.setLogLevel(targetLevel);
            }
          } catch (e) {}
        }

        const configPayload = validInitialUid
          ? { apiKey: keyInfo.apiKey, appUserID: validInitialUid }
          : { apiKey: keyInfo.apiKey };
        Purchases.configure(configPayload);
        if (validInitialUid) {
          currentIdentifiedUserId = validInitialUid;
        }
      }

      isSdkConfigured = true;
      return { ok: true, isSupported: true, alreadyConfigured: alreadyNativeConfigured };
    } catch (err) {
      return { ok: false, isSupported: true, reason: 'configure_failed' };
    } finally {
      configureInFlightPromise = null;
    }
  })();

  return configureInFlightPromise;
}

// Binds Supabase user UUID to RevenueCat so webhooks map directly to public.user_subscriptions.
export async function identifyRevenueCatUser(supabaseUserId) {
  const cleanUid = String(supabaseUserId || '').trim();
  if (!cleanUid || cleanUid.startsWith('$RCAnonymousID:')) {
    return { ok: false, isSupported: isRevenueCatNativeAvailable(), reason: 'invalid_user_id' };
  }

  const cfg = await configureRevenueCatOnce({ appUserId: cleanUid });
  if (!cfg.ok) {
    return { ok: false, isSupported: Boolean(cfg.isSupported), reason: cfg.reason };
  }

  if (currentIdentifiedUserId === cleanUid) {
    return {
      ok: true,
      isSupported: true,
      alreadyIdentified: true,
      customerInfo: lastCustomerInfo,
    };
  }

  const loaded = loadPurchasesModule();
  if (!loaded) {
    return { ok: false, isSupported: false, reason: 'native_module_unavailable' };
  }

  try {
    const result = await loaded.Purchases.logIn(cleanUid);
    currentIdentifiedUserId = cleanUid;
    if (result && result.customerInfo) {
      lastCustomerInfo = result.customerInfo;
    }
    return {
      ok: true,
      isSupported: true,
      alreadyIdentified: false,
      created: Boolean(result && result.created),
      customerInfo: lastCustomerInfo,
    };
  } catch (err) {
    return {
      ok: false,
      isSupported: true,
      reason: 'login_failed',
      error: classifyRevenueCatError(err),
    };
  }
}

// Safely logs out RevenueCat user on Supabase sign-out, skipping anonymous users to avoid SDK throw.
export async function logoutRevenueCatUser() {
  if (!isSdkConfigured) {
    currentIdentifiedUserId = null;
    lastCustomerInfo = null;
    return { ok: true, skipped: true, reason: 'not_configured' };
  }

  const loaded = loadPurchasesModule();
  if (!loaded) {
    currentIdentifiedUserId = null;
    lastCustomerInfo = null;
    return { ok: true, skipped: true, reason: 'native_module_unavailable' };
  }

  try {
    const { Purchases } = loaded;
    let isAnon = false;
    let appUserId = currentIdentifiedUserId || '';
    if (typeof Purchases.isAnonymous === 'function') {
      try {
        isAnon = Boolean(await Purchases.isAnonymous());
      } catch (e) {}
    }
    if (typeof Purchases.getAppUserID === 'function') {
      try {
        const nativeUid = await Purchases.getAppUserID();
        if (nativeUid) appUserId = String(nativeUid);
      } catch (e) {}
    }

    if (!shouldCallRevenueCatLogOut(appUserId, isAnon)) {
      currentIdentifiedUserId = null;
      lastCustomerInfo = null;
      return { ok: true, skipped: true, reason: 'anonymous_user' };
    }

    await Purchases.logOut();
    currentIdentifiedUserId = null;
    lastCustomerInfo = null;
    return { ok: true, skipped: false };
  } catch (err) {
    currentIdentifiedUserId = null;
    lastCustomerInfo = null;
    return { ok: false, skipped: false, reason: 'logout_failed' };
  }
}

// Fetches current Google Play Offerings and extracts monthly/annual packages safely.
export async function getRevenueCatOfferings() {
  const emptyPackages = { offeringId: null, monthly: null, annual: null };
  const cfg = await configureRevenueCatOnce();
  if (!cfg.ok) {
    return {
      ok: false,
      isSupported: Boolean(cfg.isSupported),
      reason: cfg.reason,
      packages: emptyPackages,
    };
  }

  const loaded = loadPurchasesModule();
  if (!loaded) {
    return {
      ok: false,
      isSupported: false,
      reason: 'native_module_unavailable',
      packages: emptyPackages,
    };
  }

  try {
    const offerings = await loaded.Purchases.getOfferings();
    const packages = extractOfferingsPackages(offerings);
    return {
      ok: true,
      isSupported: true,
      packages,
    };
  } catch (err) {
    return {
      ok: false,
      isSupported: true,
      reason: 'offerings_fetch_failed',
      error: classifyRevenueCatError(err),
      packages: emptyPackages,
    };
  }
}

// Initiates Google Play purchase with strict anti-orphan (must be identified with Supabase UUID)
// and anti-undefined package guards.
export async function purchaseRevenueCatPackage({ rawPackage, supabaseUserId } = {}) {
  const cleanUid = String(supabaseUserId || '').trim();
  if (!cleanUid || cleanUid.startsWith('$RCAnonymousID:')) {
    return {
      ok: false,
      error: classifyRevenueCatError({ code: 'NOT_LOGGED_IN' }),
    };
  }

  if (!rawPackage || typeof rawPackage !== 'object') {
    return {
      ok: false,
      error: classifyRevenueCatError({ code: 'PACKAGE_MISSING' }),
    };
  }

  const idRes = await identifyRevenueCatUser(cleanUid);
  if (!idRes.ok) {
    return {
      ok: false,
      error:
        idRes.error ||
        classifyRevenueCatError({
          code: idRes.isSupported === false ? 'NATIVE_UNAVAILABLE' : 'STORE_PROBLEM_ERROR',
        }),
    };
  }

  const loaded = loadPurchasesModule();
  if (!loaded) {
    return {
      ok: false,
      error: classifyRevenueCatError({ code: 'NATIVE_UNAVAILABLE' }),
    };
  }

  try {
    const result = await loaded.Purchases.purchasePackage(rawPackage);
    const customerInfo = result && result.customerInfo ? result.customerInfo : null;
    if (customerInfo) {
      lastCustomerInfo = customerInfo;
    }
    return {
      ok: true,
      productIdentifier: (result && result.productIdentifier) || null,
      customerInfo,
      hasProEntitlement: hasActiveProEntitlement(customerInfo, DEFAULT_PRO_ENTITLEMENT_ID),
    };
  } catch (err) {
    return {
      ok: false,
      error: classifyRevenueCatError(err),
    };
  }
}

// Restores previous Google Play purchases after binding the current Supabase user UUID.
export async function restoreRevenueCatPurchases({ supabaseUserId } = {}) {
  const cleanUid = String(supabaseUserId || '').trim();
  if (!cleanUid || cleanUid.startsWith('$RCAnonymousID:')) {
    return {
      ok: false,
      error: classifyRevenueCatError({ code: 'NOT_LOGGED_IN' }),
    };
  }

  const idRes = await identifyRevenueCatUser(cleanUid);
  if (!idRes.ok) {
    return {
      ok: false,
      error:
        idRes.error ||
        classifyRevenueCatError({
          code: idRes.isSupported === false ? 'NATIVE_UNAVAILABLE' : 'STORE_PROBLEM_ERROR',
        }),
    };
  }

  const loaded = loadPurchasesModule();
  if (!loaded) {
    return {
      ok: false,
      error: classifyRevenueCatError({ code: 'NATIVE_UNAVAILABLE' }),
    };
  }

  try {
    const customerInfo = await loaded.Purchases.restorePurchases();
    if (customerInfo) {
      lastCustomerInfo = customerInfo;
    }
    return {
      ok: true,
      customerInfo: customerInfo || null,
      hasProEntitlement: hasActiveProEntitlement(customerInfo, DEFAULT_PRO_ENTITLEMENT_ID),
    };
  } catch (err) {
    return {
      ok: false,
      error: classifyRevenueCatError(err),
    };
  }
}

export async function getRevenueCatCustomerInfo() {
  if (!isSdkConfigured) return lastCustomerInfo;
  const loaded = loadPurchasesModule();
  if (!loaded) return lastCustomerInfo;
  try {
    const info = await loaded.Purchases.getCustomerInfo();
    if (info) lastCustomerInfo = info;
    return lastCustomerInfo;
  } catch (e) {
    return lastCustomerInfo;
  }
}

// Subscribes to real-time CustomerInfo updates (e.g. delayed GoPay/Alfamart pending settlements)
// and returns a clean unsubscribe() callback.
export function subscribeCustomerInfoUpdates(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }
  const loaded = loadPurchasesModule();
  if (!loaded || typeof loaded.Purchases.addCustomerInfoUpdateListener !== 'function') {
    return () => {};
  }

  const wrappedListener = (customerInfo) => {
    if (customerInfo && typeof customerInfo === 'object') {
      lastCustomerInfo = customerInfo;
    }
    try {
      listener(customerInfo);
    } catch (e) {}
  };

  try {
    loaded.Purchases.addCustomerInfoUpdateListener(wrappedListener);
  } catch (e) {
    return () => {};
  }

  let unsubscribed = false;
  return () => {
    if (unsubscribed) return;
    unsubscribed = true;
    try {
      if (typeof loaded.Purchases.removeCustomerInfoUpdateListener === 'function') {
        loaded.Purchases.removeCustomerInfoUpdateListener(wrappedListener);
      }
    } catch (e) {}
  };
}

export { getSafeManagementUrl };

export default {
  isRevenueCatNativeAvailable,
  getLastCustomerInfo,
  configureRevenueCatOnce,
  identifyRevenueCatUser,
  logoutRevenueCatUser,
  getRevenueCatOfferings,
  purchaseRevenueCatPackage,
  restoreRevenueCatPurchases,
  getRevenueCatCustomerInfo,
  subscribeCustomerInfoUpdates,
  getSafeManagementUrl,
};
