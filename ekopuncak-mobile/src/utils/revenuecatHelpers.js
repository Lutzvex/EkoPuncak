// Pure JS helpers for RevenueCat Android integration (zero React Native imports for Node unit tests).
// Enforces prod key hygiene (blocks test_ keys and server secret prefixes), Google Play price priority,
// Indonesian calm error classification, anonymous logout protection, and safe management URL fallback.

import { DEFAULT_PRICING, formatRupiah } from './monetizationHelpers.js';

export const DEFAULT_PRO_ENTITLEMENT_ID = 'ekopuncak_pro';
export const GOOGLE_PLAY_SUBSCRIPTIONS_URL = 'https://play.google.com/store/account/subscriptions';

const SECRET_KEY_PREFIX = ['s', 'k', '_'].join('');
const TEST_KEY_PREFIX = 'test_';

function cleanString(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim();
}

function isForbiddenSecretKey(key) {
  return cleanString(key).toLowerCase().startsWith(SECRET_KEY_PREFIX);
}

function isTestStoreKey(key) {
  return cleanString(key).toLowerCase().startsWith(TEST_KEY_PREFIX);
}

// Resolves public RevenueCat SDK key safely:
// - Dev: allows testKey || androidKey
// - Production: ONLY allows androidKey and strictly rejects test_ keys
// - Always rejects server secret key prefix on mobile client
export function resolveRevenueCatApiKey({ isDev = false, androidKey = '', testKey = '' } = {}) {
  const cleanAndroid = cleanString(androidKey);
  const cleanTest = cleanString(testKey);

  if (isDev) {
    const picked = cleanTest || cleanAndroid;
    if (!picked) {
      return { apiKey: null, source: null, reason: 'missing_api_key' };
    }
    if (isForbiddenSecretKey(picked)) {
      return { apiKey: null, source: null, reason: 'secret_key_forbidden_on_client' };
    }
    return {
      apiKey: picked,
      source: cleanTest ? 'test' : 'android',
      reason: 'ok',
    };
  }

  if (!cleanAndroid) {
    return { apiKey: null, source: null, reason: 'missing_android_key' };
  }
  if (isForbiddenSecretKey(cleanAndroid)) {
    return { apiKey: null, source: null, reason: 'secret_key_forbidden_on_client' };
  }
  if (isTestStoreKey(cleanAndroid)) {
    return { apiKey: null, source: null, reason: 'test_key_blocked_in_prod' };
  }
  return {
    apiKey: cleanAndroid,
    source: 'android',
    reason: 'ok',
  };
}

function normalizeStorePackage(pkg, fallbackType) {
  if (!pkg || typeof pkg !== 'object') return null;
  const product = pkg.product && typeof pkg.product === 'object' ? pkg.product : {};
  const identifier = cleanString(pkg.identifier);
  const productId = cleanString(product.identifier || pkg.productIdentifier);
  const priceString = cleanString(product.priceString);
  if (!identifier && !productId && !priceString) return null;

  const rawPrice = Number(product.price);
  return {
    identifier: identifier || (fallbackType === 'ANNUAL' ? '$rc_annual' : '$rc_monthly'),
    packageType: cleanString(pkg.packageType).toUpperCase() || fallbackType,
    productId,
    priceString,
    price: Number.isFinite(rawPrice) ? rawPrice : null,
    currencyCode: cleanString(product.currencyCode) || 'IDR',
    title: cleanString(product.title),
    rawPackage: pkg,
  };
}

function findPackageByKind(availablePackages, kind) {
  if (!Array.isArray(availablePackages) || availablePackages.length === 0) return null;
  const isAnnual = kind === 'annual';
  const targetType = isAnnual ? 'ANNUAL' : 'MONTHLY';
  const exactIds = isAnnual
    ? new Set(['$rc_annual', 'annual', 'yearly', 'tahunan'])
    : new Set(['$rc_monthly', 'monthly', 'bulanan']);
  const regex = isAnnual ? /(?:annual|yearly|tahunan|12m|1y)/i : /(?:monthly|bulanan|1m)/i;

  const byType = availablePackages.find(
    (p) => p && cleanString(p.packageType).toUpperCase() === targetType
  );
  if (byType) return byType;

  const byId = availablePackages.find(
    (p) => p && exactIds.has(cleanString(p.identifier).toLowerCase())
  );
  if (byId) return byId;

  return (
    availablePackages.find(
      (p) =>
        p &&
        (regex.test(cleanString(p.identifier)) || regex.test(cleanString(p.product?.identifier)))
    ) || null
  );
}

// Extracts normalized monthly and annual packages from RevenueCat PurchasesOfferings.
export function extractOfferingsPackages(offerings) {
  if (!offerings || typeof offerings !== 'object') {
    return { offeringId: null, monthly: null, annual: null };
  }

  const current =
    (offerings.current && typeof offerings.current === 'object' && offerings.current) ||
    (offerings.all &&
      typeof offerings.all === 'object' &&
      offerings.all.default &&
      typeof offerings.all.default === 'object' &&
      offerings.all.default) ||
    null;

  if (!current) {
    return { offeringId: null, monthly: null, annual: null };
  }

  const available = Array.isArray(current.availablePackages) ? current.availablePackages : [];
  const rawMonthly = current.monthly || findPackageByKind(available, 'monthly');
  const rawAnnual = current.annual || findPackageByKind(available, 'annual');

  return {
    offeringId: cleanString(current.identifier) || null,
    monthly: normalizeStorePackage(rawMonthly, 'MONTHLY'),
    annual: normalizeStorePackage(rawAnnual, 'ANNUAL'),
  };
}

// Builds display plan models prioritizing Google Play store priceString when Offerings are loaded,
// while falling back cleanly to server pricing.annual & pricing.monthly and retaining server promo badges.
export function buildDisplayPlans({ pricing = null, packages = null } = {}) {
  const safePricing = pricing && typeof pricing === 'object' ? pricing : DEFAULT_PRICING;
  const promoActive = Boolean(safePricing.promoActive);
  const promoLabel = cleanString(safePricing.promoLabel) || DEFAULT_PRICING.promoLabel;
  const defaultDiscount = Number(safePricing.promoDiscountPercent) || 30;

  const buildOne = (planKey) => {
    const isAnnual = planKey === 'annual';
    const fallbackServer = isAnnual ? DEFAULT_PRICING.annual : DEFAULT_PRICING.monthly;
    const serverPlan =
      safePricing[planKey] && typeof safePricing[planKey] === 'object'
        ? safePricing[planKey]
        : fallbackServer;
    const pkg = packages && typeof packages === 'object' ? packages[planKey] || null : null;

    const normalIdr = Number(serverPlan.normalIdr) || fallbackServer.normalIdr;
    const activeIdr = Number(serverPlan.activeIdr) || fallbackServer.activeIdr;
    const discountPercent = promoActive
      ? Number(serverPlan.discountPercent) || defaultDiscount
      : 0;
    const unitSuffix = isAnnual ? '/thn' : '/bln';
    const hasStorePrice = Boolean(pkg && cleanString(pkg.priceString));
    const displayPrice = hasStorePrice ? cleanString(pkg.priceString) : formatRupiah(activeIdr);
    const showStrikePrice = Boolean(promoActive && normalIdr > activeIdr);

    return {
      key: planKey,
      label: isAnnual ? 'Paket Tahunan' : 'Paket Bulanan',
      shortLabel: isAnnual ? 'Tahunan' : 'Bulanan',
      billingHint: isAnnual ? 'Ditagih sekali setahun' : 'Ditagih setiap bulan',
      unitSuffix,
      displayPrice,
      hasStorePrice,
      source: hasStorePrice ? 'store' : 'server',
      showStrikePrice,
      strikePriceText: showStrikePrice ? `${formatRupiah(normalIdr)}${unitSuffix}` : null,
      discountBadge: promoActive && discountPercent > 0 ? `-${discountPercent}%` : null,
      normalIdr,
      activeIdr,
      canPurchase: Boolean(pkg && pkg.rawPackage),
      productId: pkg ? pkg.productId : null,
      rawPackage: pkg ? pkg.rawPackage : null,
    };
  };

  return {
    promoActive,
    promoLabel,
    annual: buildOne('annual'),
    monthly: buildOne('monthly'),
  };
}

// Classifies RevenueCat SDK errors into calm, Indonesian user-facing notices without exposing raw errors.
export function classifyRevenueCatError(error) {
  const err = error && typeof error === 'object' ? error : {};
  const rawCode = cleanString(err.code).toUpperCase();
  const readableCode = cleanString(err.userInfo?.readableErrorCode).toUpperCase();
  const combined = `${rawCode} ${readableCode}`;

  if (
    err.userCancelled === true ||
    rawCode === '1' ||
    rawCode === 'PURCHASE_CANCELLED_ERROR' ||
    rawCode === 'USER_CANCELLED' ||
    combined.includes('PURCHASE_CANCELLED') ||
    combined.includes('PURCHASECANCELLED')
  ) {
    return {
      category: 'cancelled',
      silent: true,
      severity: 'none',
      message: '',
    };
  }

  if (
    rawCode === '20' ||
    rawCode === 'PAYMENT_PENDING_ERROR' ||
    combined.includes('PAYMENT_PENDING') ||
    combined.includes('PAYMENTPENDING')
  ) {
    return {
      category: 'pending',
      silent: false,
      severity: 'info',
      message:
        'Pembayaran sedang diproses oleh Google Play. Jika kamu membayar lewat GoPay, DANA, OVO, atau gerai ritel, status EkoPuncak Pro akan aktif otomatis setelah pembayaran selesai.',
    };
  }

  if (
    rawCode === '6' ||
    rawCode === '7' ||
    rawCode === 'PRODUCT_ALREADY_PURCHASED_ERROR' ||
    rawCode === 'RECEIPT_ALREADY_IN_USE_ERROR' ||
    combined.includes('ALREADY_PURCHASED') ||
    combined.includes('ALREADYPURCHASED')
  ) {
    return {
      category: 'already_purchased',
      silent: false,
      severity: 'info',
      message:
        'Langganan EkoPuncak Pro sudah tercatat pada akun Google Play ini. Ketuk "Pulihkan Pembelian" untuk menyinkronkan status Pro ke akunmu.',
    };
  }

  if (
    rawCode === '10' ||
    rawCode === '32' ||
    rawCode === '35' ||
    rawCode === 'NETWORK_ERROR' ||
    rawCode === 'OFFLINE_CONNECTION_ERROR' ||
    rawCode === 'PRODUCT_REQUEST_TIMED_OUT_ERROR' ||
    combined.includes('NETWORK') ||
    combined.includes('OFFLINE') ||
    combined.includes('TIMED_OUT')
  ) {
    return {
      category: 'network',
      silent: false,
      severity: 'error',
      message: 'Koneksi internet sedang tidak stabil. Periksa jaringanmu lalu coba lagi.',
    };
  }

  if (
    rawCode === 'NOT_LOGGED_IN' ||
    rawCode === 'AUTH_REQUIRED' ||
    rawCode === '14' ||
    rawCode === 'INVALID_APP_USER_ID_ERROR'
  ) {
    return {
      category: 'not_logged_in',
      silent: false,
      severity: 'error',
      message: 'Silakan masuk ke akun EkoPuncak terlebih dahulu sebelum mengaktifkan EkoPuncak Pro.',
    };
  }

  if (
    rawCode === '2' ||
    rawCode === '3' ||
    rawCode === '5' ||
    rawCode === '23' ||
    rawCode === '24' ||
    rawCode === 'STORE_PROBLEM_ERROR' ||
    rawCode === 'PURCHASE_NOT_ALLOWED_ERROR' ||
    rawCode === 'PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR' ||
    rawCode === 'CONFIGURATION_ERROR' ||
    rawCode === 'UNSUPPORTED_ERROR' ||
    rawCode === 'NATIVE_UNAVAILABLE' ||
    rawCode === 'PACKAGE_MISSING'
  ) {
    return {
      category: 'store_unavailable',
      silent: false,
      severity: 'error',
      message:
        'Layanan pembelian Google Play belum tersedia di perangkat ini. Pastikan aplikasi terpasang dari Google Play lalu coba lagi.',
    };
  }

  return {
    category: 'unknown',
    silent: false,
    severity: 'error',
    message:
      'Pembelian belum dapat diproses oleh Google Play saat ini. Coba lagi sebentar atau ketuk "Pulihkan Pembelian" jika pembayaran sudah berhasil.',
  };
}

// Prevents calling Purchases.logOut() on anonymous users (which throws LOG_OUT_ANONYMOUS_USER_ERROR).
export function shouldCallRevenueCatLogOut(appUserId, isAnonymous = false) {
  if (isAnonymous === true) return false;
  const cleanId = cleanString(appUserId);
  if (!cleanId) return false;
  if (cleanId.startsWith('$RCAnonymousID:')) return false;
  return true;
}

// Checks whether RevenueCat CustomerInfo contains an active Pro entitlement.
export function hasActiveProEntitlement(customerInfo, entitlementId = DEFAULT_PRO_ENTITLEMENT_ID) {
  const target = cleanString(entitlementId) || DEFAULT_PRO_ENTITLEMENT_ID;
  const activeMap = customerInfo && typeof customerInfo === 'object' ? customerInfo.entitlements?.active : null;
  if (!activeMap || typeof activeMap !== 'object') return false;
  return Boolean(activeMap[target]);
}

// Returns managementURL only if valid https:// URL; otherwise falls back to official Google Play subscriptions URL.
export function getSafeManagementUrl(customerInfo) {
  const rawUrl = cleanString(customerInfo && customerInfo.managementURL);
  if (rawUrl && /^https:\/\//i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:') {
        return rawUrl;
      }
    } catch (e) {}
  }
  return GOOGLE_PLAY_SUBSCRIPTIONS_URL;
}

export default {
  DEFAULT_PRO_ENTITLEMENT_ID,
  GOOGLE_PLAY_SUBSCRIPTIONS_URL,
  resolveRevenueCatApiKey,
  extractOfferingsPackages,
  buildDisplayPlans,
  classifyRevenueCatError,
  shouldCallRevenueCatLogOut,
  hasActiveProEntitlement,
  getSafeManagementUrl,
};
