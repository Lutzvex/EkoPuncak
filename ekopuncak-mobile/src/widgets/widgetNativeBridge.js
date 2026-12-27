// Expo-Go-safe runtime bridge for react-native-android-widget.
// Checks TurboModuleRegistry.get('AndroidWidget') before requiring the package so Expo Go never crashes.
// Includes real AppWidgetManager pinned detection, strict timeouts, and Xiaomi MIUI / HyperOS detection.

import { AppState, NativeModules, Platform, TurboModuleRegistry } from 'react-native';

const VALID_WIDGET_NAMES = Object.freeze([
  'EkoPuncakSmall',
  'EkoPuncakMedium',
  'EkoPuncakLarge',
]);

const VALID_WIDGET_NAME_SET = new Set(VALID_WIDGET_NAMES);

const PIN_TIMEOUT_MS = 1500;
const XIAOMI_SETTLE_CHECK_MS = 900;

let cachedResolved = false;
let cachedLib = null;

function withTimeout(promise, ms, timeoutValue) {
  let timer = null;
  return new Promise((resolve, reject) => {
    timer = setTimeout(() => resolve(timeoutValue), ms);
    Promise.resolve(promise)
      .then((val) => {
        if (timer) clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      });
  });
}

export function isXiaomiMiuiOrHyperOs() {
  if (Platform.OS !== 'android') return false;
  try {
    const c = Platform.constants || {};
    const fingerprint = `${c.Brand || ''} ${c.Manufacturer || ''} ${c.Model || ''}`.toLowerCase();
    return /\b(xiaomi|redmi|poco|blackshark)\b/.test(fingerprint);
  } catch (e) {
    return false;
  }
}

export function hasAndroidWidgetTurboModule() {
  if (Platform.OS !== 'android') return false;
  try {
    if (TurboModuleRegistry && typeof TurboModuleRegistry.get === 'function') {
      const mod = TurboModuleRegistry.get('AndroidWidget');
      if (mod) return true;
    }
  } catch (e) {}
  try {
    if (NativeModules && NativeModules.AndroidWidget) {
      return true;
    }
  } catch (e) {}
  return false;
}

export function isAndroidWidgetNativeAvailable() {
  return Boolean(loadAndroidWidgetLibrary());
}

export function loadAndroidWidgetLibrary() {
  if (cachedResolved && cachedLib) return cachedLib;

  if (!hasAndroidWidgetTurboModule()) {
    cachedLib = null;
    return null;
  }

  try {
    // eslint-disable-next-line global-require
    const pkg = require('react-native-android-widget');
    if (pkg && typeof pkg.FlexWidget === 'function' && typeof pkg.TextWidget === 'function') {
      cachedLib = pkg;
      cachedResolved = true;
      return cachedLib;
    }
  } catch (e) {
    cachedLib = null;
  }
  return cachedLib;
}

export function resetWidgetBridgeCacheForTests() {
  cachedResolved = false;
  cachedLib = null;
}

export async function getInstalledWidgetsInfo(widgetName = 'EkoPuncakMedium', timeoutMs = 700) {
  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.getWidgetInfo !== 'function') return [];
  try {
    const list = await withTimeout(lib.getWidgetInfo(widgetName), timeoutMs, []);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

/**
 * Queries Android AppWidgetManager across all 3 EkoPuncak widget providers (2x2, 4x2, 4x4)
 * to determine whether at least one home screen widget is genuinely installed.
 */
export async function checkAnyWidgetPinned(timeoutMs = 700) {
  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.getWidgetInfo !== 'function') {
    return { supported: false, pinned: false, totalCount: 0 };
  }
  try {
    const lists = await Promise.all(
      VALID_WIDGET_NAMES.map((name) => getInstalledWidgetsInfo(name, timeoutMs))
    );
    const totalCount = lists.reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
    return {
      supported: true,
      pinned: totalCount > 0,
      totalCount,
    };
  } catch (e) {
    return { supported: false, pinned: false, totalCount: 0 };
  }
}

export async function pinWidgetToHomeScreen(widgetName = 'EkoPuncakMedium', options = {}) {
  const targetName = VALID_WIDGET_NAME_SET.has(widgetName) ? widgetName : 'EkoPuncakMedium';
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : PIN_TIMEOUT_MS;
  const isXiaomi = isXiaomiMiuiOrHyperOs();

  if (Platform.OS !== 'android') {
    return { ok: false, reason: 'not_android', needsManualGuide: false, isXiaomi: false, widgetName: targetName };
  }

  const lib = loadAndroidWidgetLibrary();
  if (!lib) {
    return { ok: false, reason: 'expo_go_or_unavailable', needsManualGuide: true, isXiaomi, widgetName: targetName };
  }

  const pinFn =
    typeof lib.requestPinWidget === 'function'
      ? lib.requestPinWidget
      : typeof lib.requestPinAppWidget === 'function'
        ? lib.requestPinAppWidget
        : null;

  if (!pinFn) {
    return { ok: false, reason: 'api_unavailable', needsManualGuide: true, isXiaomi, widgetName: targetName };
  }

  const beforeWidgets = await getInstalledWidgetsInfo(targetName, 500);
  const beforeCount = beforeWidgets.length;

  let appLeftActive = false;
  const appStateSub = AppState.addEventListener?.('change', (nextState) => {
    if (nextState && nextState !== 'active') {
      appLeftActive = true;
    }
  });

  try {
    const TIMEOUT_SENTINEL = '__PIN_TIMEOUT__';
    const result = await withTimeout(pinFn({ widgetName: targetName }), timeoutMs, TIMEOUT_SENTINEL);

    if (result === TIMEOUT_SENTINEL) {
      return {
        ok: false,
        reason: 'timeout',
        needsManualGuide: true,
        isXiaomi,
        widgetName: targetName,
      };
    }

    if (!result) {
      return {
        ok: false,
        reason: 'launcher_unsupported',
        needsManualGuide: true,
        isXiaomi,
        widgetName: targetName,
      };
    }

    if (isXiaomi && !appLeftActive) {
      await new Promise((resolve) => setTimeout(resolve, XIAOMI_SETTLE_CHECK_MS));
      const afterWidgets = await getInstalledWidgetsInfo(targetName, 500);
      if (!appLeftActive && afterWidgets.length <= beforeCount) {
        return {
          ok: false,
          reason: 'xiaomi_blocked',
          needsManualGuide: true,
          isXiaomi: true,
          widgetName: targetName,
        };
      }
    }

    return {
      ok: true,
      needsManualGuide: false,
      isXiaomi,
      widgetName: targetName,
    };
  } catch (err) {
    return {
      ok: false,
      reason: 'pin_error',
      needsManualGuide: true,
      isXiaomi,
      widgetName: targetName,
      error: err && err.message ? String(err.message) : 'unknown',
    };
  } finally {
    try {
      appStateSub?.remove?.();
    } catch (e) {}
  }
}
