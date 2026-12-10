// Read-only Soluna Companion snapshot helper (Active Character: Luna / Ren + Bond & Energy).
// Reads cached state immediately from AsyncStorage and refreshes silently from `public.soluna_progress`
// without writing to Supabase (zero write-on-read).

import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../config/supabase-mobile';
import { getTimeOfDaySlot } from './greeting-time';

const CACHE_PREFIX = 'ekopuncak_soluna_companion_v1_';

export const DEFAULT_SOLUNA_SNAPSHOT = Object.freeze({
  activeCharacter: 'luna', // 'luna' | 'ren'
  name: 'Luna',
  bond: 20,
  energy: 100,
  completedSessions: 0,
  todaySessions: 0,
  todayFocusMinutes: 0,
  source: 'default',
});

function clampStat(val, fallback, min = 0, max = 100) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function parseSolunaProgressJson(raw, source = 'cloud') {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SOLUNA_SNAPSHOT, source };
  }
  const activeKey = String(raw.activeCharacter || 'luna').toLowerCase() === 'ren' ? 'ren' : 'luna';
  const charData = raw?.characters?.[activeKey] || {};
  const stats = charData?.stats || {};
  const daily = raw?.dailyPomodoro || {};

  return {
    activeCharacter: activeKey,
    name: activeKey === 'ren' ? 'Ren' : 'Luna',
    bond: clampStat(stats.bond, DEFAULT_SOLUNA_SNAPSHOT.bond, 0, 100),
    energy: clampStat(stats.energy, DEFAULT_SOLUNA_SNAPSHOT.energy, 0, 100),
    completedSessions: Math.max(0, Math.floor(Number(charData.completedSessions) || 0)),
    todaySessions: Math.max(0, Math.floor(Number(daily.count) || 0)),
    todayFocusMinutes: Math.max(0, Math.floor(Number(daily.focusMinutes) || 0)),
    source,
  };
}

export async function readCachedSolunaSnapshot(userId) {
  if (!userId) return { ...DEFAULT_SOLUNA_SNAPSHOT };
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${userId}`);
    if (!raw) return { ...DEFAULT_SOLUNA_SNAPSHOT };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.activeCharacter) {
      return {
        ...DEFAULT_SOLUNA_SNAPSHOT,
        ...parsed,
        name: parsed.activeCharacter === 'ren' ? 'Ren' : 'Luna',
        source: 'cache',
      };
    }
  } catch (e) {}
  return { ...DEFAULT_SOLUNA_SNAPSHOT };
}

export async function fetchSolunaCompanionSnapshot(userId) {
  if (!userId) return { ...DEFAULT_SOLUNA_SNAPSHOT };
  try {
    const { data, error } = await supabase
      .from('soluna_progress')
      .select('progress_json')
      .eq('user_id', userId)
      .maybeSingle();

    if (!error && data?.progress_json) {
      const snap = parseSolunaProgressJson(data.progress_json, 'cloud');
      AsyncStorage.setItem(`${CACHE_PREFIX}${userId}`, JSON.stringify(snap)).catch(() => {});
      return snap;
    }
  } catch (e) {}

  return readCachedSolunaSnapshot(userId);
}

/**
 * Generates a warm, calm, time-of-day + study-progress greeting from Luna or Ren.
 */
export function buildSolunaGreeting({
  characterName = 'Luna',
  firstName = 'Pendaki',
  streak = 0,
  xpToday = 0,
  dailyTarget = 200,
  hour = new Date().getHours(),
}) {
  const isRen = String(characterName || '').toLowerCase() === 'ren';
  const slot = getTimeOfDaySlot(hour);

  if (xpToday >= dailyTarget && dailyTarget > 0) {
    return isRen
      ? `Target hari ini beres, ${firstName}. Mau sesi santai 15 menit biar makin mantap?`
      : `Keren banget, ${firstName}! Target hari ini tercapai — yuk rehat atau review ringan bareng aku.`;
  }

  if (slot === 'pagi') {
    return isRen
      ? `Pagi, ${firstName}. Satu sesi fokus 25 menit sekarang bakal bikin harimu jauh lebih ringan.`
      : `Selamat pagi, ${firstName}! Yuk mulai pelan dengan satu sesi fokus bareng aku.`;
  }

  if (slot === 'siang') {
    return streak >= 3
      ? `Streak ${streak} harimu masih menyala, ${firstName}. Ambil napas sebentar lalu lanjut 1 sesi fokus yuk.`
      : `Siang, ${firstName}! Kalau mulai penat, kita pecah belajarnya jadi 25 menit fokus bareng aku.`;
  }

  if (slot === 'sore') {
    return isRen
      ? `Sore, ${firstName}. Waktu pas buat merapikan catatan atau kuis lisan cepat.`
      : `Sore, ${firstName}! Yuk cicil satu sesi tenang sebelum malam biar makin siap besok.`;
  }

  return isRen
    ? `Malam, ${firstName}. Jangan terlalu diforsir — kita tutup hari dengan review singkat yang tenang.`
    : `Malam, ${firstName}! Aku temani sesi belajar singkat yang rileks sebelum istirahat ya.`;
}
