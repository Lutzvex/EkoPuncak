// Centralized, non-stacking haptic controller (cycle-free utility).
// Imported by ThemeContext and re-exported by components/ui/uiRuntime.js.
// Zero internal app dependencies to guarantee no Metro require cycles.

import * as Haptics from 'expo-haptics';

const HAPTIC_COOLDOWN_MS = 95;
const HAPTIC_PRIORITY = {
  selection: 1,
  light: 2,
  medium: 3,
  warning: 4,
  error: 5,
  success: 5,
};

const hapticGuardState = {
  enabled: true,
  reduceMotion: false,
  lastFiredAt: 0,
  lastPriority: 0,
};

/**
 * Sync app-level haptic & reduce-motion preferences into the centralized haptic controller.
 * Called automatically from ThemeContext / useUiRuntime.
 *
 * @param {{ enabled?: boolean, reduceMotion?: boolean }} [patch]
 */
export function setHapticPreferences(patch = {}) {
  if (typeof patch.enabled === 'boolean') {
    hapticGuardState.enabled = patch.enabled;
  }
  if (typeof patch.reduceMotion === 'boolean') {
    hapticGuardState.reduceMotion = patch.reduceMotion;
  }
}

export function getHapticPreferences() {
  return {
    enabled: hapticGuardState.enabled,
    reduceMotion: hapticGuardState.reduceMotion,
  };
}

/**
 * Trigger a single meaningful haptic cue aligned with DESIGN_SYSTEM.md:
 * - 'selection': tab / segment / filter switch
 * - 'light': option pick / Primary & Secondary CTA press
 * - 'success': correct answer / session complete / celebration
 * - 'error': wrong answer / validation failure
 *
 * Automatically silent when user disabled haptics or Reduce Motion is active,
 * and deduplicates overlapping cues within 95ms so two vibrations never stack.
 *
 * @param {'none' | 'selection' | 'light' | 'medium' | 'warning' | 'success' | 'error'} type
 * @param {{ force?: boolean }} [options]
 */
export function triggerHaptic(type = 'light', options = {}) {
  if (!type || type === 'none') return;
  if (!options?.force && (!hapticGuardState.enabled || hapticGuardState.reduceMotion)) {
    return;
  }

  const now = Date.now();
  const priority = HAPTIC_PRIORITY[type] || 1;
  const elapsed = now - hapticGuardState.lastFiredAt;

  // Anti-stacking guard: ignore overlapping vibration within cooldown unless strictly higher priority
  if (!options?.force && elapsed < HAPTIC_COOLDOWN_MS) {
    if (priority <= hapticGuardState.lastPriority) {
      return;
    }
    // Even for higher priority, never stack two vibrations within 45ms of the same tap
    if (elapsed < 45) {
      return;
    }
  }

  hapticGuardState.lastFiredAt = now;
  hapticGuardState.lastPriority = priority;

  try {
    if (type === 'selection') {
      Haptics.selectionAsync().catch(() => {});
      return;
    }
    if (type === 'success') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }
    if (type === 'error') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    if (type === 'warning') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    if (type === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } catch (e) {
    // Gracefully ignore on unsupported platforms (e.g., web or emulator without vibrator)
  }
}
