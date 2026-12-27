// Pure JS helpers for EkoPuncak Daily Streak Celebration (Zero React Native imports)
// Designed for direct Node unit testing and deterministic WIB (Asia/Jakarta) date handling.

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const STORAGE_KEY_PREFIX = 'ekopuncak_streak_celebrated_v1_';

export const WEEKLY_STREAK_DAY_LABELS = Object.freeze([
  Object.freeze({ key: 'mon', label: 'Sn', fullLabel: 'Senin' }),
  Object.freeze({ key: 'tue', label: 'Sl', fullLabel: 'Selasa' }),
  Object.freeze({ key: 'wed', label: 'Rb', fullLabel: 'Rabu' }),
  Object.freeze({ key: 'thu', label: 'Km', fullLabel: 'Kamis' }),
  Object.freeze({ key: 'fri', label: 'Jm', fullLabel: 'Jumat' }),
  Object.freeze({ key: 'sat', label: 'Sb', fullLabel: 'Sabtu' }),
  Object.freeze({ key: 'sun', label: 'Mg', fullLabel: 'Minggu' }),
]);

function pad2(num) {
  return num < 10 ? `0${num}` : String(num);
}

export function isValidDateKey(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!DATE_KEY_RE.test(trimmed)) return false;
  const parts = trimmed.split('-').map(Number);
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return (
    dt.getUTCFullYear() === parts[0] &&
    dt.getUTCMonth() === parts[1] - 1 &&
    dt.getUTCDate() === parts[2]
  );
}

/**
 * Returns the calendar date string in Asia/Jakarta (WIB, UTC+7) formatted as 'YYYY-MM-DD'.
 */
export function getWibDateKey(nowMs = Date.now()) {
  let ts;
  if (nowMs instanceof Date) {
    ts = nowMs.getTime();
  } else if (typeof nowMs === 'number' && Number.isFinite(nowMs)) {
    ts = nowMs;
  } else {
    ts = Date.now();
  }
  if (!Number.isFinite(ts)) {
    ts = Date.now();
  }
  const shifted = new Date(ts + WIB_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = pad2(shifted.getUTCMonth() + 1);
  const day = pad2(shifted.getUTCDate());
  return `${year}-${month}-${day}`;
}

/**
 * Builds the per-user AsyncStorage key for storing the last celebrated WIB date.
 */
export function getStreakCelebratedStorageKey(userId) {
  const cleanUid = String(userId || '').trim();
  if (!cleanUid) return '';
  return `${STORAGE_KEY_PREFIX}${cleanUid}`;
}

/**
 * Extracts the latest valid WIB activity date ('YYYY-MM-DD') from SyncStateContext state or user object.
 */
export function resolveLastActiveDateWib(stateOrUser) {
  if (!stateOrUser || typeof stateOrUser !== 'object') return null;
  const user =
    stateOrUser.user && typeof stateOrUser.user === 'object'
      ? stateOrUser.user
      : stateOrUser;

  const candidates = [];
  if (Array.isArray(user.active_dates)) {
    for (let i = 0; i < user.active_dates.length; i += 1) {
      const d = String(user.active_dates[i] || '').trim().slice(0, 10);
      if (isValidDateKey(d)) candidates.push(d);
    }
  }
  if (Array.isArray(user.activeDates)) {
    for (let i = 0; i < user.activeDates.length; i += 1) {
      const d = String(user.activeDates[i] || '').trim().slice(0, 10);
      if (isValidDateKey(d)) candidates.push(d);
    }
  }
  const directFields = [user.last_active_date, user.lastActive, user.lastActiveDate];
  for (let i = 0; i < directFields.length; i += 1) {
    const d = String(directFields[i] || '').trim().slice(0, 10);
    if (isValidDateKey(d)) candidates.push(d);
  }
  if (candidates.length === 0) return null;
  candidates.sort();
  return candidates[candidates.length - 1];
}

/**
 * Builds the fixed Monday-to-Sunday 7-day strip for the streak celebration modal.
 * Status values: 'completed' | 'today' | 'next_target' | 'upcoming' | 'inactive'.
 */
export function buildWeeklyStreakDays({ streakCount = 0, todayWib } = {}) {
  const safeDateKey = isValidDateKey(todayWib) ? todayWib.trim() : getWibDateKey();
  const [year, month, day] = safeDateKey.split('-').map(Number);
  const utcDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0=Sun..6=Sat
  const todayIndex = (utcDay + 6) % 7; // 0=Mon..6=Sun

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const lookbackDays = Math.max(0, safeStreak - 1);

  return WEEKLY_STREAK_DAY_LABELS.map((meta, idx) => {
    let status = 'upcoming';
    if (idx === todayIndex) {
      status = 'today';
    } else if (idx < todayIndex) {
      const daysBeforeToday = todayIndex - idx;
      status = daysBeforeToday <= lookbackDays ? 'completed' : 'inactive';
    } else if (todayIndex < 6 && idx === todayIndex + 1) {
      status = 'next_target';
    } else {
      status = 'upcoming';
    }

    return {
      key: meta.key,
      label: meta.label,
      fullLabel: meta.fullLabel,
      index: idx,
      status,
    };
  });
}

/**
 * Gatekeeper deciding whether the 1x/day WIB streak celebration modal may open right now.
 * Prevents stale yesterday triggers, pre-hydration races, Exam Guard leaks, and Android modal collisions.
 */
export function shouldTriggerStreakCelebration({
  isLoggedIn = false,
  hasHydratedStorage = false,
  streakCount = 0,
  lastActiveDateWib = null,
  todayWib = null,
  lastCelebratedDateWib = null,
  examGuardActive = false,
  hasActiveMonetizationModal = false,
  isAdFlowActive = false,
  isBlockingOverlayOpen = false,
} = {}) {
  if (isLoggedIn !== true) return false;
  if (hasHydratedStorage !== true) return false;

  const safeStreak = Math.floor(Number(streakCount) || 0);
  if (!Number.isFinite(safeStreak) || safeStreak < 1) return false;

  const cleanToday = typeof todayWib === 'string' ? todayWib.trim() : '';
  const cleanLastActive = typeof lastActiveDateWib === 'string' ? lastActiveDateWib.trim() : '';
  const cleanLastCelebrated =
    typeof lastCelebratedDateWib === 'string' ? lastCelebratedDateWib.trim() : '';

  if (!isValidDateKey(cleanToday)) return false;
  if (!isValidDateKey(cleanLastActive)) return false;
  if (cleanLastActive !== cleanToday) return false;
  if (cleanLastCelebrated === cleanToday) return false;

  if (examGuardActive) return false;
  if (hasActiveMonetizationModal) return false;
  if (isAdFlowActive) return false;
  if (isBlockingOverlayOpen) return false;

  return true;
}

/**
 * Returns calm, warm, natural Indonesian encouragement copy scaled to the streak milestone.
 */
export function getStreakEncouragementCopy(streakCount = 1) {
  const n = Math.max(1, Math.floor(Number(streakCount) || 1));
  if (n === 1) {
    return 'Langkah pertama tercatat hari ini. Kembali lagi besok untuk menyambung ritme belajarmu.';
  }
  if (n <= 6) {
    return 'Ritme belajarmu mulai terjaga. Satu sesi singkat setiap hari membantu materi Ekonomi lebih mudah melekat.';
  }
  if (n <= 29) {
    return 'Lebih dari sepekan belajar tanpa putus. Konsistensi kecil seperti ini terasa besar saat ujian tiba.';
  }
  return 'Tiga puluh hari lebih bertahan dengan kebiasaan belajar yang tenang. Terus jaga langkahmu.';
}
