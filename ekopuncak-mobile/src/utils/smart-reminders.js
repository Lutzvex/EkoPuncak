// Smart Local Study Reminders ("The Itch") — Humanized, Reciprocity-First Notification Engine.
// Uses installed `expo-notifications` via safe lazy require so Expo Go / unsupported runtimes never crash.

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getNotificationPermissionStatus,
  markInitialNotifPromptShown,
  requestNotificationPermissions,
} from './notifications';

const SMART_STREAK_ID_KEY = 'ekopuncak_smart_notif_streak_v1';
const SMART_SOLUNA_ID_KEY = 'ekopuncak_smart_notif_soluna_v1';
const RECIPROCITY_PROMPT_KEY = 'ekopuncak_notif_prompted_v1';

export const REMINDER_PRESETS = Object.freeze([
  Object.freeze({ id: '16:00', label: '16:00', caption: 'Sore santai', hour: 16, minute: 0 }),
  Object.freeze({ id: '19:30', label: '19:30', caption: 'Fokus malam', hour: 19, minute: 30 }),
  Object.freeze({ id: '20:30', label: '20:30', caption: 'Review tenang', hour: 20, minute: 30 }),
]);

let _notifMod = null;
let _handlerReady = false;

function getNotificationsSafe() {
  if (_notifMod) return _notifMod;
  try {
    _notifMod = require('expo-notifications');
    if (
      !_handlerReady &&
      _notifMod &&
      typeof _notifMod.setNotificationHandler === 'function'
    ) {
      _handlerReady = true;
      _notifMod.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    }
  } catch (e) {
    _notifMod = null;
  }
  return _notifMod;
}

async function ensureChannelSafe() {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = getNotificationsSafe();
    if (Notifications && typeof Notifications.setNotificationChannelAsync === 'function') {
      await Notifications.setNotificationChannelAsync('ekopuncak-reminders', {
        name: 'Pengingat Belajar EkoPuncak',
        importance: Notifications.AndroidImportance?.DEFAULT ?? 3,
        vibrationPattern: [0, 180, 100, 180],
        lightColor: '#047857',
      });
    }
  } catch (e) {}
}

export function resolveReminderPreset(presetId = '19:30') {
  return REMINDER_PRESETS.find((p) => p.id === presetId) || REMINDER_PRESETS[1];
}

export function getDefaultPackageCodeForGrade(grade = 11) {
  const g = Number(grade) || 11;
  if (g === 10) return 'EKO-X01';
  if (g === 12) return 'EKO-XII03';
  return 'EKO-XI02';
}

/**
 * 1. Humanized Streak Guard Notification Copy (based on actual student progress).
 */
export function buildStreakReminderCopy({
  streak = 0,
  packageCode = 'EKO-XI02',
  remainingQuestions = 3,
} = {}) {
  const safeStreak = Math.max(0, Math.floor(Number(streak) || 0));
  const safeCode = String(packageCode || 'EKO-XI02').trim();
  const qCount = Math.max(1, Math.min(5, Math.floor(Number(remainingQuestions) || 3)));

  if (safeStreak > 0) {
    return {
      title: `Jaga streak ${safeStreak} harimu`,
      body: `${qCount} soal lagi di Paket ${safeCode} untuk jaga streak ${safeStreak} harimu — cuma butuh 2 menit.`,
    };
  }

  return {
    title: 'Mulai ritme belajar hari ini',
    body: `${qCount} soal ringan di Paket ${safeCode} sudah siap — cuma butuh 2 menit untuk menyalakan streak pertamamu.`,
  };
}

/**
 * 2. Humanized Soluna Companion (Luna / Ren) Evening Focus Invitation.
 */
export function buildSolunaReminderCopy({
  characterName = 'Luna',
  focusMinutes = 15,
} = {}) {
  const name = /^ren$/i.test(String(characterName || 'Luna').trim()) ? 'Ren' : 'Luna';
  const mins = Math.max(10, Math.min(45, Math.round(Number(focusMinutes) || 15)));

  return {
    title: `${name} menunggu di ruang fokus`,
    body: `${name} siap nemenin sesi fokus ${mins} menit malam ini sebelum belajar Ekonomi.`,
  };
}

async function cancelByStorageKey(key) {
  try {
    const Notifications = getNotificationsSafe();
    const prevId = await AsyncStorage.getItem(key);
    if (prevId && Notifications && typeof Notifications.cancelScheduledNotificationAsync === 'function') {
      await Notifications.cancelScheduledNotificationAsync(prevId);
    }
    await AsyncStorage.removeItem(key);
  } catch (e) {}
}

export async function cancelSmartStudyReminders() {
  await Promise.all([
    cancelByStorageKey(SMART_STREAK_ID_KEY),
    cancelByStorageKey(SMART_SOLUNA_ID_KEY),
  ]);
  return { ok: true };
}

/**
 * Schedule humanized daily study reminders (Streak Guard + Soluna Companion).
 * Safe on Expo Go and unsupported environments.
 */
export async function scheduleSmartStudyReminders({
  enabled = true,
  timePreset = '19:30',
  streak = 0,
  grade = 11,
  packageCode,
  characterName = 'Luna',
  requestIfNeeded = false,
} = {}) {
  if (!enabled) {
    await cancelSmartStudyReminders();
    return { ok: true, scheduled: false, status: 'disabled' };
  }

  const Notifications = getNotificationsSafe();
  if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') {
    return { ok: false, scheduled: false, status: 'unavailable' };
  }

  let status = await getNotificationPermissionStatus();
  if (status !== 'granted' && requestIfNeeded) {
    const perm = await requestNotificationPermissions();
    status = perm.status;
  }
  if (status !== 'granted') {
    return { ok: false, scheduled: false, status };
  }

  await ensureChannelSafe();
  await cancelSmartStudyReminders();

  const preset = resolveReminderPreset(timePreset);
  const pkg = packageCode || getDefaultPackageCodeForGrade(grade);
  const streakMsg = buildStreakReminderCopy({ streak, packageCode: pkg });
  const solunaMsg = buildSolunaReminderCopy({ characterName, focusMinutes: 15 });

  const dailyTriggerBase = Notifications.SchedulableTriggerInputTypes?.DAILY
    ? { type: Notifications.SchedulableTriggerInputTypes.DAILY }
    : { repeats: true };

  // Schedule 1: Streak Guard at chosen preset time
  try {
    const streakId = await Notifications.scheduleNotificationAsync({
      content: {
        title: streakMsg.title,
        body: streakMsg.body,
        sound: true,
      },
      trigger: {
        ...dailyTriggerBase,
        hour: preset.hour,
        minute: preset.minute,
        channelId: 'ekopuncak-reminders',
      },
    });
    if (streakId) {
      await AsyncStorage.setItem(SMART_STREAK_ID_KEY, String(streakId));
    }
  } catch (e) {
    return { ok: false, scheduled: false, status: 'error' };
  }

  // Schedule 2: Soluna Companion gentle nudge 45 mins later (clamped <= 21:30)
  try {
    const totalMins = Math.min(21 * 60 + 30, preset.hour * 60 + preset.minute + 45);
    const solHour = Math.floor(totalMins / 60);
    const solMin = totalMins % 60;
    const solunaId = await Notifications.scheduleNotificationAsync({
      content: {
        title: solunaMsg.title,
        body: solunaMsg.body,
        sound: true,
      },
      trigger: {
        ...dailyTriggerBase,
        hour: solHour,
        minute: solMin,
        channelId: 'ekopuncak-reminders',
      },
    });
    if (solunaId) {
      await AsyncStorage.setItem(SMART_SOLUNA_ID_KEY, String(solunaId));
    }
  } catch (e) {}

  return { ok: true, scheduled: true, status: 'granted', preset: preset.id };
}

/**
 * Send an immediate humanized test reminder preview.
 */
export async function sendSmartTestReminder({
  streak = 0,
  grade = 11,
  packageCode,
  characterName = 'Luna',
} = {}) {
  const pkg = packageCode || getDefaultPackageCodeForGrade(grade);
  const copy =
    streak > 0
      ? buildStreakReminderCopy({ streak, packageCode: pkg })
      : buildSolunaReminderCopy({ characterName, focusMinutes: 15 });

  const Notifications = getNotificationsSafe();
  if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') {
    return { ok: false, granted: false, status: 'unavailable', ...copy };
  }

  const perm = await requestNotificationPermissions();
  if (!perm.granted) {
    return { ok: false, granted: false, status: perm.status, ...copy };
  }

  try {
    await ensureChannelSafe();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        sound: true,
      },
      trigger: null,
    });
    return { ok: true, granted: true, status: 'granted', ...copy };
  } catch (e) {
    return { ok: false, granted: false, status: 'error', ...copy };
  }
}

/**
 * Reciprocity Gate: NEVER ask for notification permission on the very first second of opening the app.
 * Offer politely ONLY after the student has completed at least 1 meaningful learning action.
 */
export async function shouldOfferReciprocityNotifPrompt(state) {
  try {
    const alreadyPrompted = await AsyncStorage.getItem(RECIPROCITY_PROMPT_KEY);
    if (alreadyPrompted === '1') return false;

    const user = state?.user || {};
    if (!user.id || user.role === 'teacher') return false;

    const xpToday = Number(state?.counters?.xpToday) || 0;
    const quizDay = Number(state?.counters?.quizDay) || 0;
    const streak = Number(user.streak) || 0;
    const hasCompletedFirstSession =
      xpToday >= 15 ||
      quizDay >= 1 ||
      streak >= 1 ||
      (Array.isArray(state?.chaptersStudied) && state.chaptersStudied.length > 0) ||
      (state?.questionAttempts && Object.keys(state.questionAttempts).length > 0);

    if (!hasCompletedFirstSession) return false;

    const status = await getNotificationPermissionStatus();
    return status !== 'granted' && status !== 'unavailable';
  } catch (e) {
    return false;
  }
}

export { markInitialNotifPromptShown };
