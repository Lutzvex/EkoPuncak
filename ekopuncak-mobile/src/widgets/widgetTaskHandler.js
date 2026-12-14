// Headless Android widget task handler and live refresh dispatcher (Expo Go & widget picker safe).
import { Linking } from 'react-native';
import { loadAndroidWidgetLibrary } from './widgetNativeBridge';
import {
  ALL_WIDGET_NAMES,
  DEFAULT_WIDGET_SNAPSHOT,
  WIDGET_NAMES,
  loadWidgetSnapshot,
  resolveWidgetMood,
  sanitizeWidgetSnapshot,
  saveWidgetSnapshot,
} from './widgetStorage';
import {
  buildLargeWidget,
  buildMediumWidget,
  buildSmallWidget,
} from './EkoPuncakWidgets';

let taskRegistered = false;

function normalizeWidgetProviderName(rawName) {
  const clean = String(rawName || '').trim();
  if (clean === WIDGET_NAMES.small || /EkoPuncakSmall$/i.test(clean)) return WIDGET_NAMES.small;
  if (clean === WIDGET_NAMES.large || /EkoPuncakLarge$/i.test(clean)) return WIDGET_NAMES.large;
  return WIDGET_NAMES.medium;
}

export function buildWidgetElementByName(widgetName, snapshot, options = {}) {
  try {
    const cleanSnap = sanitizeWidgetSnapshot(snapshot || DEFAULT_WIDGET_SNAPSHOT);
    const mood = options.mood || resolveWidgetMood(cleanSnap);
    const widgetLib = options.widgetLib || loadAndroidWidgetLibrary();
    if (!widgetLib) return null;

    const normalizedName = normalizeWidgetProviderName(widgetName);
    if (normalizedName === WIDGET_NAMES.small) {
      return buildSmallWidget({ snapshot: cleanSnap, mood, widgetLib });
    }
    if (normalizedName === WIDGET_NAMES.large) {
      return buildLargeWidget({ snapshot: cleanSnap, mood, widgetLib });
    }
    return buildMediumWidget({ snapshot: cleanSnap, mood, widgetLib });
  } catch (e) {
    return null;
  }
}

export async function widgetTaskHandler(props) {
  try {
    if (!props || typeof props !== 'object') return;
    const { widgetInfo, widgetAction, clickAction, clickActionData, renderWidget } = props;
    if (!widgetInfo || widgetAction === 'WIDGET_DELETED') return;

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
      let snapshot = DEFAULT_WIDGET_SNAPSHOT;
      try {
        snapshot = await loadWidgetSnapshot();
      } catch (e) {
        snapshot = DEFAULT_WIDGET_SNAPSHOT;
      }

      const element = buildWidgetElementByName(widgetInfo.widgetName, snapshot);
      if (element && typeof renderWidget === 'function') {
        renderWidget(element);
      }
    }
  } catch (e) {
    // Never throw inside headless Android AppWidgetProvider task handler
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

  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.requestWidgetUpdate !== 'function') {
    return { ok: false, skipped: true, snapshot };
  }

  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : 900;
  const mood = resolveWidgetMood(snapshot);

  const tasks = ALL_WIDGET_NAMES.map((widgetName) => {
    const updatePromise = Promise.resolve()
      .then(() =>
        lib.requestWidgetUpdate({
          widgetName,
          renderWidget: () => buildWidgetElementByName(widgetName, snapshot, { mood, widgetLib: lib }),
          widgetNotFound: () => {},
        })
      )
      .catch(() => {});

    return Promise.race([
      updatePromise,
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  });

  await Promise.all(tasks);
  return { ok: true, skipped: false, snapshot };
}
