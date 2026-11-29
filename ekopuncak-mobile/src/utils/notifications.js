/* ==========================================================================
   EkoPuncak Mobile — Real Local & Push Notifications (`expo-notifications`)
   File: ekopuncak-mobile/src/utils/notifications.js
   --------------------------------------------------------------------------
   - Lazy-load `expo-notifications` hanya saat fungsi dipanggil setelah aplikasi
     selesai mount (TIDAK ada import / pemanggilan top-level saat startup).
   - Meminta izin sistem Android/iOS melalui `Notifications.requestPermissionsAsync()`.
   - Menjadwalkan notifikasi harian otomatis (`scheduleNotificationAsync`):
     * Pengingat Streak Harian (pukul 19:00 setiap hari)
     * Misi Harian & Challenge Baru (pukul 08:00 setiap hari)
   ========================================================================== */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROMPTED_KEY = 'ekopuncak_notif_prompted_v1';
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

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = getNotifications();
    if (Notifications && typeof Notifications.setNotificationChannelAsync === 'function') {
      await Notifications.setNotificationChannelAsync('ekopuncak-reminders', {
        name: 'Pengingat Belajar EkoPuncak',
        importance: Notifications.AndroidImportance?.HIGH ?? 4,
        vibrationPattern: [0, 200, 120, 200],
        lightColor: '#10B981',
      });
    }
  } catch (e) {}
}

export async function getNotificationPermissionStatus() {
  try {
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.getPermissionsAsync !== 'function') {
      return 'unavailable';
    }
    const perm = await Notifications.getPermissionsAsync();
    return perm?.status || 'undetermined';
  } catch (e) {
    return 'unavailable';
  }
}

export async function requestNotificationPermissions() {
  try {
    await ensureAndroidChannel();
    const Notifications = getNotifications();
    if (!Notifications || typeof Notifications.requestPermissionsAsync !== 'function') {
      return { granted: false, status: 'unavailable' };
    }
    const existing = await Notifications.getPermissionsAsync();
    if (existing?.status === 'granted') {
      return { granted: true, status: 'granted' };
    }
    const res = await Notifications.requestPermissionsAsync();
    return {
      granted: res?.status === 'granted',
      status: res?.status || 'denied',
    };
  } catch (e) {
    return { granted: false, status: 'denied' };
  }
}

export async function shouldShowInitialNotifPrompt() {
  try {
    const done = await AsyncStorage.getItem(PROMPTED_KEY);
    if (done === '1') return false;
    const status = await getNotificationPermissionStatus();
    return status !== 'granted';
  } catch (e) {
    return false;
  }
}

export async function markInitialNotifPromptShown() {
  try {
    await AsyncStorage.setItem(PROMPTED_KEY, '1');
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
