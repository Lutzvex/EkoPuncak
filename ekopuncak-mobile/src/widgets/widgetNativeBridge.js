// Expo-Go-safe runtime bridge for react-native-android-widget.
// Checks TurboModuleRegistry.get('AndroidWidget') before requiring the package so Expo Go never crashes.

import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';

const VALID_WIDGET_NAMES = new Set([
  'EkoPuncakSmall',
  'EkoPuncakMedium',
  'EkoPuncakLarge',
]);

let cachedResolved = false;
let cachedLib = null;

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
  if (cachedResolved) return cachedLib;
  cachedResolved = true;

  if (!hasAndroidWidgetTurboModule()) {
    cachedLib = null;
    return null;
  }

  try {
    // eslint-disable-next-line global-require
    const pkg = require('react-native-android-widget');
    if (pkg && typeof pkg.FlexWidget === 'function' && typeof pkg.TextWidget === 'function') {
      cachedLib = pkg;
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

export async function pinWidgetToHomeScreen(widgetName = 'EkoPuncakMedium') {
  const targetName = VALID_WIDGET_NAMES.has(widgetName) ? widgetName : 'EkoPuncakMedium';
  if (Platform.OS !== 'android') {
    return { ok: false, reason: 'not_android', widgetName: targetName };
  }

  const lib = loadAndroidWidgetLibrary();
  if (!lib) {
    return { ok: false, reason: 'expo_go_or_unavailable', widgetName: targetName };
  }

  const pinFn =
    typeof lib.requestPinWidget === 'function'
      ? lib.requestPinWidget
      : typeof lib.requestPinAppWidget === 'function'
        ? lib.requestPinAppWidget
        : null;

  if (!pinFn) {
    return { ok: false, reason: 'api_unavailable', widgetName: targetName };
  }

  try {
    const accepted = await pinFn({ widgetName: targetName });
    if (accepted) {
      return { ok: true, widgetName: targetName };
    }
    return { ok: false, reason: 'launcher_unsupported', widgetName: targetName };
  } catch (err) {
    return {
      ok: false,
      reason: 'pin_error',
      widgetName: targetName,
      error: err && err.message ? String(err.message) : 'unknown',
    };
  }
}

export async function getInstalledWidgetsInfo(widgetName = 'EkoPuncakMedium') {
  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.getWidgetInfo !== 'function') return [];
  try {
    const list = await lib.getWidgetInfo(widgetName);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}
