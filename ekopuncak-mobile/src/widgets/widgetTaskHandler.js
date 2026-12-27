'use no memo';
// Headless Android widget task handler and live refresh dispatcher (Expo Go & widget picker safe).
// Always resolves dynamic WIB state at render time (anti-stale across midnight & multi-day absence)
// and guarantees a solid EkoPuncak fallback card if storage or artwork resolution ever fails.
import { Linking } from 'react-native';
import {
  checkAnyWidgetPinned,
  loadAndroidWidgetLibrary,
} from './widgetNativeBridge';
import {
  ALL_WIDGET_NAMES,
  DEFAULT_WIDGET_SNAPSHOT,
  WIDGET_NAMES,
  loadWidgetSnapshot,
  resolveWidgetDynamic,
  sanitizeWidgetSnapshot,
  saveWidgetPromptMeta,
  saveWidgetSnapshot,
} from './widgetStorage';
import {
  buildFallbackWidget,
  buildLargeWidget,
  buildMediumWidget,
  buildSmallWidget,
} from './EkoPuncakWidgets';

let taskRegistered = false;
const postPinTimers = new Set();

function normalizeWidgetProviderName(rawName) {
  const clean = String(rawName || '').trim();
  if (clean === WIDGET_NAMES.small || /EkoPuncakSmall$/i.test(clean)) return WIDGET_NAMES.small;
  if (clean === WIDGET_NAMES.large || /EkoPuncakLarge$/i.test(clean)) return WIDGET_NAMES.large;
  return WIDGET_NAMES.medium;
}

export function buildWidgetElementByName(widgetName, snapshot, options = {}) {
  const widgetLib = options.widgetLib || loadAndroidWidgetLibrary();
  if (!widgetLib) return null;

  const normalizedName = normalizeWidgetProviderName(widgetName);
  try {
    const nowMs = options.nowMs ?? Date.now();
    const cleanSnap = sanitizeWidgetSnapshot(snapshot || DEFAULT_WIDGET_SNAPSHOT);
    const dynamic = resolveWidgetDynamic(cleanSnap, { nowMs });
    const mood = options.mood || dynamic.variantKey;

    let built = null;
    if (normalizedName === WIDGET_NAMES.small) {
      built = buildSmallWidget({ snapshot: cleanSnap, mood, widgetLib, nowMs });
    } else if (normalizedName === WIDGET_NAMES.large) {
      built = buildLargeWidget({ snapshot: cleanSnap, mood, widgetLib, nowMs });
    } else {
      built = buildMediumWidget({ snapshot: cleanSnap, mood, widgetLib, nowMs });
    }

    if (built) return built;
  } catch (e) {}

  try {
    return buildFallbackWidget({
      widgetName: normalizedName,
      snapshot: snapshot || DEFAULT_WIDGET_SNAPSHOT,
      widgetLib,
    });
  } catch (e) {
    return null;
  }
}

function safeRenderWidgetWithFallback(renderWidgetFn, widgetName, snapshot, options = {}) {
  if (typeof renderWidgetFn !== 'function') return false;
  const normalizedName = normalizeWidgetProviderName(widgetName);
  const widgetLib = options.widgetLib || loadAndroidWidgetLibrary();
  if (!widgetLib) return false;

  try {
    const primary = buildWidgetElementByName(normalizedName, snapshot, {
      ...options,
      widgetLib,
    });
    if (primary) {
      renderWidgetFn(primary);
      return true;
    }
  } catch (e) {}

  try {
    const fallback = buildFallbackWidget({
      widgetName: normalizedName,
      snapshot: snapshot || DEFAULT_WIDGET_SNAPSHOT,
      widgetLib,
    });
    if (fallback) {
      renderWidgetFn(fallback);
      return true;
    }
  } catch (e) {}

  return false;
}

export async function widgetTaskHandler(props) {
  let widgetName = WIDGET_NAMES.medium;
  let renderWidget = null;
  let snapshot = DEFAULT_WIDGET_SNAPSHOT;

  try {
    if (!props || typeof props !== 'object') return;
    const { widgetInfo, widgetAction, clickAction, clickActionData } = props;
    renderWidget = typeof props.renderWidget === 'function' ? props.renderWidget : null;
    if (!widgetInfo) return;
    widgetName = normalizeWidgetProviderName(widgetInfo.widgetName);

    if (widgetAction === 'WIDGET_DELETED') {
      try {
        const pinState = await checkAnyWidgetPinned(600);
        if (pinState.supported) {
          await saveWidgetPromptMeta({ pinned: pinState.pinned });
        }
      } catch (e) {}
      return;
    }

    if (widgetAction === 'WIDGET_ADDED') {
      saveWidgetPromptMeta({ pinned: true }).catch(() => {});
    }

    if (widgetAction === 'WIDGET_CLICK') {
      const explicitUri =
        clickActionData && typeof clickActionData.uri === 'string' && clickActionData.uri.trim()
          ? clickActionData.uri.trim()
          : '';
      const fallbackUri =
        explicitUri ||
        (clickAction === 'OPEN_QUESTION_BANK'
          ? 'ekopuncak://question-bank?source=widget'
          : clickAction === 'OPEN_DASHBOARD'
            ? 'ekopuncak://dashboard?source=widget'
            : 'ekopuncak://mountain?autoOpen=1&source=widget');
      if (fallbackUri) {
        Linking.openURL(fallbackUri).catch(() => {});
      }
    }

    if (
      widgetAction === 'WIDGET_ADDED' ||
      widgetAction === 'WIDGET_UPDATE' ||
      widgetAction === 'WIDGET_RESIZED' ||
      widgetAction === 'WIDGET_CLICK' ||
      !widgetAction
    ) {
      try {
        snapshot = await loadWidgetSnapshot();
      } catch (e) {
        snapshot = DEFAULT_WIDGET_SNAPSHOT;
      }

      const nowMs = Date.now();
      safeRenderWidgetWithFallback(renderWidget, widgetName, snapshot, { nowMs });
    }
  } catch (e) {
    // Final safety net: always try rendering a solid fallback card so widget never stays transparent
    try {
      if (typeof renderWidget === 'function') {
        const fallback = buildFallbackWidget({
          widgetName,
          snapshot,
        });
        if (fallback) renderWidget(fallback);
      }
    } catch (innerErr) {}
  }
}

export function registerEkoPuncakWidgetTaskSafely() {
  if (taskRegistered) return true;
  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.registerWidgetTaskHandler !== 'function') {
    return false;
  }
  try {
    lib.registerWidgetTaskHandler(widgetTaskHandler);
    taskRegistered = true;
    return true;
  } catch (e) {
    return false;
  }
}

async function updateSingleWidgetProvider(lib, widgetName, snapshot, mood, nowMs) {
  const buildGuaranteedElement = () => {
    const primary = buildWidgetElementByName(widgetName, snapshot, {
      mood,
      widgetLib: lib,
      nowMs,
    });
    if (primary) return primary;
    return buildFallbackWidget({ widgetName, snapshot, widgetLib: lib });
  };

  if (
    typeof lib.getWidgetInfo === 'function' &&
    typeof lib.requestWidgetUpdateById === 'function'
  ) {
    const infos = await lib.getWidgetInfo(widgetName);
    if (!Array.isArray(infos) || infos.length === 0) return;

    await Promise.all(
      infos.map(async (info) => {
        if (!info || info.widgetId === undefined || info.widgetId === null) return;
        try {
          await lib.requestWidgetUpdateById({
            widgetName,
            widgetId: info.widgetId,
            renderWidget: () => buildGuaranteedElement(),
            widgetNotFound: () => {},
          });
        } catch (err) {
          try {
            const fallback = buildFallbackWidget({ widgetName, snapshot, widgetLib: lib });
            if (fallback) {
              await lib.requestWidgetUpdateById({
                widgetName,
                widgetId: info.widgetId,
                renderWidget: () => fallback,
                widgetNotFound: () => {},
              });
            }
          } catch (innerErr) {}
        }
      })
    );
    return;
  }

  if (typeof lib.requestWidgetUpdate === 'function') {
    const element = buildGuaranteedElement();
    if (!element) return;
    await lib.requestWidgetUpdate({
      widgetName,
      renderWidget: () => element,
      widgetNotFound: () => {},
    });
  }
}

export async function refreshAllEkoPuncakWidgets(snapshotOverride = null, options = {}) {
  let snapshot;
  try {
    if (snapshotOverride) {
      snapshot = await saveWidgetSnapshot(snapshotOverride);
    } else {
      snapshot = await loadWidgetSnapshot();
    }
  } catch (e) {
    snapshot = sanitizeWidgetSnapshot(snapshotOverride || DEFAULT_WIDGET_SNAPSHOT);
  }

  // Ensure headless task handler is registered whenever native bridge is available
  registerEkoPuncakWidgetTaskSafely();

  const lib = loadAndroidWidgetLibrary();
  if (
    !lib ||
    (typeof lib.requestWidgetUpdate !== 'function' &&
      typeof lib.requestWidgetUpdateById !== 'function')
  ) {
    return { ok: false, skipped: true, snapshot };
  }

  const nowMs = options.nowMs ?? Date.now();
  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 1500;
  const dynamic = resolveWidgetDynamic(snapshot, { nowMs });
  const mood = options.mood || dynamic.variantKey;

  const tasks = ALL_WIDGET_NAMES.map((widgetName) => {
    const updatePromise = updateSingleWidgetProvider(lib, widgetName, snapshot, mood, nowMs).catch(
      () => {}
    );
    return Promise.race([
      updatePromise,
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  });

  await Promise.all(tasks);
  return { ok: true, skipped: false, snapshot, dynamic };
}

/**
 * Triggers staggered foreground widget renders after pinning so newly placed widgets paint
 * immediately even when Xiaomi HyperOS / MIUI throttles background WorkManager jobs.
 */
export function schedulePostPinWidgetRefresh(snapshotOverride = null, delaysMs = [0, 650, 1800]) {
  const safeDelays = Array.isArray(delaysMs) && delaysMs.length ? delaysMs : [0, 650, 1800];
  safeDelays.forEach((delay) => {
    const ms = Math.max(0, Number(delay) || 0);
    if (ms === 0) {
      refreshAllEkoPuncakWidgets(snapshotOverride, { timeoutMs: 1500 }).catch(() => {});
      return;
    }
    const timerId = setTimeout(() => {
      postPinTimers.delete(timerId);
      refreshAllEkoPuncakWidgets(snapshotOverride, { timeoutMs: 1500 }).catch(() => {});
    }, ms);
    postPinTimers.add(timerId);
  });
}
