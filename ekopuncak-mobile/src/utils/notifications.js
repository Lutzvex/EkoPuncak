// Real Local & Push Notifications (`expo-notifications`)
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const NOTIF_PROMPT_HANDLED_KEY = 'ekopuncak_notif_prompt_handled';
const LEGACY_PROMPTED_KEY = 'ekopuncak_notif_prompted_v1';
const STREAK_ID_KEY = 'ekopuncak_notif_streak_id';
const QUEST_ID_KEY = 'ekopuncak_notif_quest_id';

let _notificationsModule = null;
let _handlerConfigured = false;

function getNotifications() {
  if (_notificationsModule) return _notificationsModule;
  try {
    // Lazy require agar tidak memicu inisialisasi native module saat startup bundle
    _notificationsModule = require('expo-notifications');
    if (
      !_handlerConfigured &&
      _notificationsModule &&
      typeof _notificationsModule.setNotificationHandler === 'function'
    ) {
      _handlerConfigured = true;
      _notificationsModule.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });
    }
  } catch (e) {
    _notificationsModule = null;
  }
  return _notificationsModule;
}

export async function ensureNotificationChannelAsync() {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = getNotifications();
    if (Notifications && typeof Notifications.setNotificationChannelAsync === 'function') {
      await Notifications.setNotificationChannelAsync('ekopuncak-reminders', {
        name: 'Pengingat Belajar EkoPuncak',
        description: 'Pengingat harian jaga streak belajar Ekonomi dan sesi fokus Soluna.',
        importance: Notifications.AndroidImportance?.HIGH ?? 4,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: '#10B981',
        enableVibrate: true,
        showBadge: true,
      });
    }
  } catch (e) {}
}

async function ensureAndroidChannel() {
  return ensureNotificationChannelAsync();
}

export async function getNotificationPermissionDetails() {
  try {
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') {
      return { status: 'unavailable', granted: false, canAskAgain: false };
    }
    const perm = await Notifications.getPermissionsAsync();
    const status = perm?.status || 'undetermined';
    const granted = Boolean(perm?.granted || status === 'granted');
    const canAskAgain = perm?.canAskAgain !== false;
    return { status, granted, canAskAgain };
  } catch (e) {
    return { status: 'unavailable', granted: false, canAskAgain: false };
  }
}

export async function getNotificationPermissionStatus() {
  const details = await getNotificationPermissionDetails();
  return details.status;
}

export async function requestNotificationPermissions() {
  try {
    // Android 13+ (API 33+): buat Notification Channel terlebih dahulu agar prompt izin OS tampil konsisten
    await ensureNotificationChannelAsync();
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.requestPermissionsAsync !== 'function') {
      return { granted: false, status: 'unavailable', canAskAgain: false };
    }
    const existing = await Notifications.getPermissionsAsync();
    if (existing?.status === 'granted') {
      return { granted: true, status: 'granted', canAskAgain: true };
    }
    const res = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    const status = res?.status || 'denied';
    const granted = status === 'granted';
    const canAskAgain = res?.canAskAgain !== false;
    return { granted, status, canAskAgain };
  } catch (e) {
    return { granted: false, status: 'denied', canAskAgain: false };
  }
}

export async function isNotifPromptHandledAsync() {
  try {
    const [handled, legacy] = await Promise.all([
      AsyncStorage.getItem(NOTIF_PROMPT_HANDLED_KEY),
      AsyncStorage.getItem(LEGACY_PROMPTED_KEY),
    ]);
    return handled === '1' || handled === 'true' || legacy === '1';
  } catch (e) {
    return false;
  }
}

export async function shouldShowInitialNotifPrompt() {
  try {
    const handled = await isNotifPromptHandledAsync();
    if (handled) return false;
    const status = await getNotificationPermissionStatus();
    return status !== 'granted';
  } catch (e) {
    return false;
  }
}

export async function markInitialNotifPromptShown() {
  try {
    await Promise.all([
      AsyncStorage.setItem(NOTIF_PROMPT_HANDLED_KEY, '1'),
      AsyncStorage.setItem(LEGACY_PROMPTED_KEY, '1'),
    ]);
  } catch (e) {}
}

async function cancelSavedSchedule(storageKey) {
  try {
    const Notifications = getNotifications();
    const prevId = await AsyncStorage.getItem(storageKey);
    if (prevId && Notifications?.cancelScheduledNotificationAsync) {
      await Notifications.cancelScheduledNotificationAsync(prevId);
    }
    await AsyncStorage.removeItem(storageKey);
  } catch (e) {}
}

export async function scheduleDailyReminders(notifPrefs = {}, t = (k) => k) {
  try {
    await ensureAndroidChannel();
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') {
      return { ok: false };
    }
    const status = await getNotificationPermissionStatus();
    if (status !== 'granted') return { ok: false, status };

    await cancelSavedSchedule(STREAK_ID_KEY);
    await cancelSavedSchedule(QUEST_ID_KEY);

    if (notifPrefs.dailyStreak !== false) {
      const id1 = await Notifications.scheduleNotificationAsync({
        content: {
          title: t('notif.dailyStreak'),
          body: t('notif.dailyStreakSub'),
          sound: true,
        },
        trigger: {
          hour: 19,
          minute: 0,
          repeats: true,
          channelId: 'ekopuncak-reminders',
        },
      });
      if (id1) await AsyncStorage.setItem(STREAK_ID_KEY, String(id1));
    }

    if (notifPrefs.dailyQuests !== false) {
      const id2 = await Notifications.scheduleNotificationAsync({
        content: {
          title: t('notif.dailyQuests'),
          body: t('notif.dailyQuestsSub'),
          sound: true,
        },
        trigger: {
          hour: 8,
          minute: 0,
          repeats: true,
          channelId: 'ekopuncak-reminders',
        },
      });
      if (id2) await AsyncStorage.setItem(QUEST_ID_KEY, String(id2));
    }

    return { ok: true, status: 'granted' };
  } catch (e) {
    return { ok: false };
  }
}

export async function sendInstantNotification({ title = 'EkoPuncak', body = '' } = {}) {
  try {
    await ensureAndroidChannel();
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.scheduleNotificationAsync !== 'function') {
      return { ok: false, fallback: true };
    }
    const status = await getNotificationPermissionStatus();
    if (status !== 'granted') return { ok: false, status, fallback: true };
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
    return { ok: true, status: 'granted' };
  } catch (e) {
    return { ok: false, fallback: true };
  }
}

export async function sendTestNotification(t = (k) => k) {
  const perm = await requestNotificationPermissions();
  const title = t('notif.testTitle');
  const body = perm.granted ? t('notif.testBodyMobile') : t('notif.testBodyDenied');
  if (perm.granted) {
    await sendInstantNotification({ title, body });
  }
  return { ok: true, granted: perm.granted, status: perm.status, title, body };
}
