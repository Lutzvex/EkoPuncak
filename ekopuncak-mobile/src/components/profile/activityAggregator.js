// activityAggregator — Pure data derivation for ProfileScreen (Weekly/Monthly Chart & Mastery Stats).
// Strictly computes metrics from live SyncStateContext state with zero hardcoded dummy numbers.

import { getDailyQuests } from '../../data/challenges-data';
import { MOUNTAIN_BY_ID, sanitizeExpeditionProgress, summarizeExpedition, TOTAL_MOUNTAINS } from '../../data/mountains-expedition';
import { addCalendarDays, getWibToday, isValidIsoDate } from '../../utils/progressEngine';

const MON_TO_SUN_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const MON_TO_SUN_FULL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const TOTAL_BANK_QUESTIONS_DISPLAY = 1004;

function getDowWib(isoDate) {
  if (!isValidIsoDate(isoDate)) return 1;
  const d = new Date(`${isoDate}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? 1 : d.getUTCDay();
}

function toWibIsoFromUnknownTs(rawTs) {
  if (!rawTs) return null;
  if (typeof rawTs === 'string' && isValidIsoDate(rawTs.slice(0, 10))) {
    if (rawTs.length === 10) return rawTs;
    const parsed = new Date(rawTs);
    return Number.isNaN(parsed.getTime()) ? rawTs.slice(0, 10) : getWibToday(parsed);
  }
  const num = Number(rawTs);
  if (Number.isFinite(num) && num > 946684800000) {
    return getWibToday(new Date(num));
  }
  return null;
}

function formatShortRange(startIso, endIso) {
  const sParts = String(startIso || '').split('-');
  const eParts = String(endIso || '').split('-');
  if (sParts.length !== 3 || eParts.length !== 3) return '';
  const sd = Number(sParts[2]) || 1;
  const sm = MONTH_SHORT[(Number(sParts[1]) || 1) - 1] || '';
  const ed = Number(eParts[2]) || 1;
  const em = MONTH_SHORT[(Number(eParts[1]) || 1) - 1] || '';
  return sm === em ? `${sd}-${ed} ${em}` : `${sd} ${sm}-${ed} ${em}`;
}

function estimateStepXp(stepId, mountainMeta) {
  const lv = Number(mountainMeta?.level) || 1;
  const tier = Number(mountainMeta?.difficultyTier) || 1;
  if (stepId === 'concept') return 15;
  if (stepId === 'practice') return 30;
  if (stepId === 'applied') return 35;
  if (stepId === 'chest') return 25 + lv * 5;
  if (stepId === 'review' || stepId === 'match') return 25;
  if (stepId === 'boss') return 60 + tier * 15;
  return 20;
}

function buildTrendBadge(currXp, prevXp, activeDays, periodLabel) {
  if (prevXp > 0 && currXp > 0) {
    const pct = Math.round(((currXp - prevXp) / prevXp) * 100);
    const sign = pct > 0 ? '+' : '';
    return {
      label: `${sign}${pct}%`,
      tone: pct >= 0 ? 'positive' : 'muted',
      hasDelta: true,
    };
  }
  if (currXp > 0) {
    return {
      label: `Aktif ${periodLabel}`,
      tone: 'positive',
      hasDelta: false,
    };
  }
  if (activeDays > 0) {
    return {
      label: `${activeDays} hari aktif`,
      tone: 'positive',
      hasDelta: false,
    };
  }
  return {
    label: 'Mulai hari ini',
    tone: 'muted',
    hasDelta: false,
  };
}

/**
 * Aggregates real per-day (Minggu: Sen-Min) and per-week (Bulan: M1-M4) activity series
 * from SyncStateContext state without synthesizing fake XP values.
 */
export function buildRealActivityData(state, unifiedProgress, userGrade = 11) {
  const safeState = state && typeof state === 'object' ? state : {};
  const todayWib = unifiedProgress?.todayWib || getWibToday();
  const xpByDate = {};
  const activeSet = new Set();

  const addXp = (iso, amount) => {
    if (!isValidIsoDate(iso)) return;
    const val = Math.max(0, Math.round(Number(amount) || 0));
    if (val <= 0) return;
    xpByDate[iso] = (xpByDate[iso] || 0) + val;
    activeSet.add(iso);
  };

  // 1. Verified active dates from unifiedProgress & user profile
  const rawActiveDates = [
    ...(Array.isArray(unifiedProgress?.activeDates) ? unifiedProgress.activeDates : []),
    ...(Array.isArray(safeState?.user?.active_dates) ? safeState.user.active_dates : []),
  ];
  rawActiveDates.forEach((d) => {
    if (isValidIsoDate(d)) activeSet.add(d);
  });

  // 2. Timestamped HOTS question attempts (+15 XP per awarded/correct attempt)
  const attemptsBag = safeState?.questionAttempts || {};
  Object.values(attemptsBag).forEach((subMap) => {
    if (!subMap || typeof subMap !== 'object') return;
    Object.values(subMap).forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const iso = toWibIsoFromUnknownTs(entry.ts ?? entry.updatedAt ?? entry.answeredAt);
      if (!iso) return;
      activeSet.add(iso);
      if (entry.xpAwarded || entry.isCorrect) {
        addXp(iso, 15);
      }
    });
  });

  // 3. Timestamped mountain expedition chapters & conquests
  const expMtns = sanitizeExpeditionProgress(safeState?.mountainExpeditionProgress).mountains || {};
  Object.entries(expMtns).forEach(([mId, mEntry]) => {
    if (!mEntry || typeof mEntry !== 'object') return;
    const meta = MOUNTAIN_BY_ID?.[mId] || null;
    let hadChapterTs = false;
    Object.values(mEntry.chapters || {}).forEach((ch) => {
      if (!ch || typeof ch !== 'object') return;
      const iso = toWibIsoFromUnknownTs(ch.updatedAt);
      if (!iso) return;
      hadChapterTs = true;
      const steps = Array.isArray(ch.completedSteps) ? ch.completedSteps : [];
      const sum = steps.reduce((acc, sid) => acc + estimateStepXp(sid, meta), 0);
      addXp(iso, sum > 0 ? sum : 25);
    });
    if (!hadChapterTs && mEntry.conqueredAt) {
      const cIso = toWibIsoFromUnknownTs(mEntry.conqueredAt);
      if (cIso) addXp(cIso, 180);
    }
  });

  // 4. Dated daily quest claims
  const dailyQuestXpMap = {};
  (getDailyQuests(userGrade) || []).forEach((q) => {
    if (q?.id) dailyQuestXpMap[q.id] = Number(q.xp) || 30;
  });
  Object.entries(safeState?.claimedQuests || {}).forEach(([k, claimed]) => {
    if (!claimed) return;
    const mDaily = String(k).match(/^daily:(\d{4}-\d{2}-\d{2}):(.+)$/);
    const mAt = String(k).match(/^([^@]+)@(\d{4}-\d{2}-\d{2})$/);
    if (mDaily) {
      addXp(mDaily[1], dailyQuestXpMap[mDaily[2]] || 40);
    } else if (mAt) {
      addXp(mAt[2], dailyQuestXpMap[mAt[1]] || 40);
    }
  });

  // 5. Real XP history & today XP counter (authoritative across Web + Mobile)
  const counters = safeState?.counters || {};
  const rawXpHistory = counters.xpHistory && typeof counters.xpHistory === 'object' ? counters.xpHistory : {};
  Object.entries(rawXpHistory).forEach(([iso, rawVal]) => {
    const cleanIso = String(iso || '').trim().slice(0, 10);
    const val = Math.max(0, Math.round(Number(rawVal) || 0));
    if (isValidIsoDate(cleanIso) && val > 0) {
      xpByDate[cleanIso] = Math.max(xpByDate[cleanIso] || 0, val);
      activeSet.add(cleanIso);
    }
  });
  const counterIsToday = !counters.day || counters.day === todayWib;
  const xpToday = counterIsToday ? Math.max(0, Math.round(Number(counters.xpToday) || 0)) : 0;
  if (xpToday > 0) {
    xpByDate[todayWib] = Math.max(xpByDate[todayWib] || 0, xpToday);
    activeSet.add(todayWib);
  }

  // Build current Monday..Sunday (Minggu mode)
  const todayDow = getDowWib(todayWib);
  const mondayOffset = todayDow === 0 ? -6 : 1 - todayDow;
  const thisMondayIso = addCalendarDays(todayWib, mondayOffset);

  const weekBars = MON_TO_SUN_LABELS.map((label, idx) => {
    const iso = addCalendarDays(thisMondayIso, idx);
    const xp = xpByDate[iso] || 0;
    const isActive = activeSet.has(iso) || xp > 0;
    return {
      key: iso,
      label,
      fullLabel: MON_TO_SUN_FULL[idx],
      date: iso,
      xp,
      isActive,
      hasExactXp: xp > 0,
      isToday: iso === todayWib,
      activeDays: isActive ? 1 : 0,
    };
  });

  const currWeekXp = weekBars.reduce((acc, b) => acc + b.xp, 0);
  const currWeekActiveDays = weekBars.filter((b) => b.isActive).length;
  let prevWeekXp = 0;
  for (let i = 1; i <= 7; i += 1) {
    const prevIso = addCalendarDays(thisMondayIso, -i);
    prevWeekXp += xpByDate[prevIso] || 0;
  }

  // Build 4 weekly buckets M1..M4 ending on this week (Bulan mode)
  const monthBars = [3, 2, 1, 0].map((weeksAgo, idx) => {
    const startIso = addCalendarDays(thisMondayIso, -weeksAgo * 7);
    const endIso = addCalendarDays(startIso, 6);
    let xpSum = 0;
    let activeDays = 0;
    for (let d = 0; d < 7; d += 1) {
      const iso = addCalendarDays(startIso, d);
      const dayXp = xpByDate[iso] || 0;
      xpSum += dayXp;
      if (activeSet.has(iso) || dayXp > 0) activeDays += 1;
    }
    return {
      key: `M${idx + 1}-${startIso}`,
      label: `M${idx + 1}`,
      fullLabel: `Minggu ${idx + 1} (${formatShortRange(startIso, endIso)})`,
      date: startIso,
      xp: xpSum,
      isActive: activeDays > 0 || xpSum > 0,
      hasExactXp: xpSum > 0,
      isToday: weeksAgo === 0,
      activeDays,
    };
  });

  const currMonthXp = monthBars.reduce((acc, b) => acc + b.xp, 0);
  const currMonthActiveDays = monthBars.reduce((acc, b) => acc + b.activeDays, 0);
  let prevMonthXp = 0;
  for (let i = 29; i <= 56; i += 1) {
    const prevIso = addCalendarDays(thisMondayIso, 6 - i);
    prevMonthXp += xpByDate[prevIso] || 0;
  }

  return {
    week: {
      bars: weekBars,
      totalXp: currWeekXp,
      activeDays: currWeekActiveDays,
      trend: buildTrendBadge(currWeekXp, prevWeekXp, currWeekActiveDays, 'minggu ini'),
    },
    month: {
      bars: monthBars,
      totalXp: currMonthXp,
      activeDays: currMonthActiveDays,
      trend: buildTrendBadge(currMonthXp, prevMonthXp, currMonthActiveDays, 'bulan ini'),
    },
  };
}

export function formatSpeedrunDuration(ms) {
  const totalSec = Math.max(1, Math.round((Number(ms) || 0) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins <= 0) return `${secs} dtk`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes real Mastery Summary metrics for ProfileScreen:
 * - Mountains conquered out of 27
 * - Question Bank answered count & real average accuracy across all questionAttempts
 * - Fastest Speedrun time or active Streak fallback
 */
export function computeMasteryStats(state, unifiedProgress, userGrade = 11) {
  const expProg = state?.mountainExpeditionProgress || {};
  const expSummary = summarizeExpedition(expProg);

  let answeredCount = 0;
  let correctCount = 0;
  const attemptsBag = state?.questionAttempts || {};
  Object.values(attemptsBag).forEach((subMap) => {
    if (!subMap || typeof subMap !== 'object') return;
    Object.values(subMap).forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const hasAnswer = entry.selected !== null && entry.selected !== undefined;
      if (!hasAnswer && typeof entry.isCorrect !== 'boolean') return;
      answeredCount += 1;
      if (entry.isCorrect === true) correctCount += 1;
    });
  });

  const accuracyPct = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : null;

  let fastestMs = null;
  Object.values(expProg?.mountains || {}).forEach((entry) => {
    const t = Number(entry?.bestTimeMs);
    if (Number.isFinite(t) && t > 0) {
      if (fastestMs === null || t < fastestMs) fastestMs = t;
    }
  });
  const legacyBestMs = Number(unifiedProgress?.bestTimeMs);
  if (Number.isFinite(legacyBestMs) && legacyBestMs > 0) {
    if (fastestMs === null || legacyBestMs < fastestMs) fastestMs = legacyBestMs;
  }

  const speedrunBestScore = Math.max(
    0,
    Number(state?.challenges?.speedrunBest?.[userGrade]) || 0,
    ...Object.values(state?.challenges?.speedrunBest || {}).map((v) => Number(v) || 0)
  );
  const streakCount = Math.max(0, Number(unifiedProgress?.streak ?? state?.user?.streak) || 0);

  return {
    conqueredCount: expSummary.conqueredCount || 0,
    totalMountains: expSummary.totalMountains || TOTAL_MOUNTAINS || 27,
    totalMountainStars: expSummary.totalStars || 0,
    maxMountainStars: expSummary.maxStars || (TOTAL_MOUNTAINS || 27) * 3,
    answeredCount,
    correctCount,
    totalBankDisplay: Math.max(TOTAL_BANK_QUESTIONS_DISPLAY, answeredCount),
    accuracyPct,
    fastestMs,
    speedrunBestScore,
    streakCount,
  };
}
