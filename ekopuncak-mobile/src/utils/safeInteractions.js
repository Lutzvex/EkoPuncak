// Safe post-interaction scheduler compatible with React Native 0.88+ (where InteractionManager was removed)

function resolveInteractionManager(override) {
  if (override !== undefined) {
    return override;
  }
  try {
    // eslint-disable-next-line global-require
    const rn = require('react-native');
    if (rn && typeof rn === 'object') {
      return rn['InteractionManager'];
    }
  } catch (e) {
    return null;
  }
  return null;
}

/**
 * Schedules a non-critical callback after current UI interactions or the next animation frame.
 * Falls back cleanly to requestAnimationFrame + setTimeout when InteractionManager is absent
 * (such as React Native 0.88+ / Expo SDK 58) or throws an error.
 *
 * @param {() => void} callback
 * @param {number} [delayMs=0]
 * @param {{ interactionManager?: { runAfterInteractions?: (cb: () => void) => { cancel?: () => void } | void } | null }} [options]
 * @returns {{ cancel: () => void }}
 */
export function scheduleAfterInteractions(callback, delayMs = 0, options) {
  if (typeof callback !== 'function') {
    return { cancel: () => {} };
  }

  const numericDelay = Number(delayMs);
  const safeDelay = Number.isFinite(numericDelay) && numericDelay > 0 ? numericDelay : 0;

  let cancelled = false;
  let task = null;
  let rafId = null;
  let timerId = null;

  const runCallbackSafely = () => {
    if (cancelled) return;
    try {
      callback();
    } catch (e) {}
  };

  const scheduleTimer = () => {
    if (cancelled) return;
    try {
      timerId = setTimeout(() => {
        timerId = null;
        runCallbackSafely();
      }, safeDelay);
    } catch (e) {
      timerId = null;
    }
  };

  const scheduleFallback = () => {
    if (cancelled) return;
    if (typeof requestAnimationFrame === 'function') {
      try {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (cancelled) return;
          scheduleTimer();
        });
        return;
      } catch (e) {
        rafId = null;
      }
    }
    scheduleTimer();
  };

  const hasExplicitOverride = Boolean(
    options &&
      typeof options === 'object' &&
      Object.prototype.hasOwnProperty.call(options, 'interactionManager')
  );
  const interactionManager = resolveInteractionManager(
    hasExplicitOverride ? options.interactionManager : undefined
  );

  let scheduledByManager = false;
  if (interactionManager && typeof interactionManager.runAfterInteractions === 'function') {
    try {
      task = interactionManager.runAfterInteractions(() => {
        if (cancelled) return;
        if (safeDelay > 0) {
          scheduleTimer();
        } else {
          runCallbackSafely();
        }
      });
      scheduledByManager = true;
    } catch (e) {
      task = null;
      scheduledByManager = false;
    }
  }

  if (!scheduledByManager) {
    scheduleFallback();
  }

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (task && typeof task.cancel === 'function') {
      try {
        task.cancel();
      } catch (e) {}
    }
    task = null;
    if (rafId !== null) {
      try {
        if (typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafId);
        }
      } catch (e) {}
      rafId = null;
    }
    if (timerId !== null) {
      try {
        clearTimeout(timerId);
      } catch (e) {}
      timerId = null;
    }
  };

  return { cancel };
}

export default scheduleAfterInteractions;
