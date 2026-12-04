// Headless Android widget task handler and live refresh dispatcher (Expo Go safe).
import { loadAndroidWidgetLibrary } from './widgetNativeBridge';
import {
  ALL_WIDGET_NAMES,
  WIDGET_NAMES,
  loadWidgetSnapshot,
  resolveWidgetMood,
  saveWidgetSnapshot,
} from './widgetStorage';
import {
  buildLargeWidget,
  buildMediumWidget,
  buildSmallWidget,
} from './EkoPuncakWidgets';

let taskRegistered = false;

export function buildWidgetElementByName(widgetName, snapshot, options = {}) {
  const mood = options.mood || resolveWidgetMood(snapshot);
  const widgetLib = options.widgetLib || loadAndroidWidgetLibrary();
  if (!widgetLib) return null;

  if (widgetName === WIDGET_NAMES.small) {
    return buildSmallWidget({ snapshot, mood, widgetLib });
  }
  if (widgetName === WIDGET_NAMES.large) {
    return buildLargeWidget({ snapshot, mood, widgetLib });
  }
  return buildMediumWidget({ snapshot, mood, widgetLib });
}

export async function widgetTaskHandler(props) {
  if (!props || !props.widgetInfo) return;
  const { widgetInfo, widgetAction, renderWidget } = props;
  if (widgetAction === 'WIDGET_DELETED') return;

  if (
    widgetAction === 'WIDGET_ADDED' ||
    widgetAction === 'WIDGET_UPDATE' ||
    widgetAction === 'WIDGET_RESIZED' ||
    widgetAction === 'WIDGET_CLICK'
  ) {
    try {
      const snapshot = await loadWidgetSnapshot();
      const element = buildWidgetElementByName(widgetInfo.widgetName, snapshot);
      if (element && typeof renderWidget === 'function') {
        renderWidget(element);
      }
    } catch (e) {}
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

export async function refreshAllEkoPuncakWidgets(snapshotOverride = null) {
  let snapshot;
  if (snapshotOverride) {
    snapshot = await saveWidgetSnapshot(snapshotOverride);
  } else {
    snapshot = await loadWidgetSnapshot();
  }

  const lib = loadAndroidWidgetLibrary();
  if (!lib || typeof lib.requestWidgetUpdate !== 'function') {
    return { ok: false, skipped: true, snapshot };
  }

  const mood = resolveWidgetMood(snapshot);
  const tasks = ALL_WIDGET_NAMES.map(async (widgetName) => {
    try {
      await lib.requestWidgetUpdate({
        widgetName,
        renderWidget: () => buildWidgetElementByName(widgetName, snapshot, { mood, widgetLib: lib }),
        widgetNotFound: () => {},
      });
    } catch (e) {}
  });

  await Promise.all(tasks);
  return { ok: true, skipped: false, snapshot };
}
