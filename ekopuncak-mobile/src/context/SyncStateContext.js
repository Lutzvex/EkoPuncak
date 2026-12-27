import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { evaluateCosmetics, reconcileCosmetics } from '../data/avatarCosmetics';
import {
  buildProfileRow,
  buildSafeProfileUpdatePayload,
  buildUserProgressRow,
  buildUserSyncStateRow,
  compactAvatarCfg,
  completeProfileOnboardingMobile,
  evaluateProfileCompleteness,
  evaluateProfileGateResult,
  exchangeOAuthCallbackUrl,
  extractGoogleUserDefaults,
  extractUserProviders,
  fetchServerProfileMobile,
  isEmailUnconfirmedError,
  isOAuthCallbackUrl,
  isValidSchoolName,
  needsProfileOnboarding,
  normalizeSchoolName,
  parseValidGrade,
  resolveGradeWithFallback,
  signInWithGoogleMobile,
  supabase,
  TABLES,
  translateAuthError,
} from '../config/supabase-mobile';
import {
  clearAllUserExamGuardStorageAsync,
  releaseExamGuardScreenCaptureAsync,
} from '../utils/exam-guard-mobile';
import { clearOsnProgressOnSignOutAsync } from '../utils/osn-progress';
import {
  buildOnboardingHandoffPayload,
  hasStudentExistingProgress,
  legacyMobileTourCacheKey,
  normalizeStudentOnboardingState,
  onboardingHandoffCacheKey,
  resolveAuthoritativeGrade,
  spotlightDoneCacheKey,
  studentOnboardingCacheKey,
  teacherOnboardingCacheKey,
} from '../utils/spotlight-onboarding';
import {
  checkTeacherIdentityAvailable,
  classifyTeacherEmail,
  lookupTeacherEmailByIdentity,
  registerLocalIdentity,
  updateTeacherProfileCloud,
  validateTeacherIdentities,
} from '../utils/teacher-service';
import { CHAPTERS, TRAILS } from '../data/curriculum-data';
import {
  EXPEDITION_SCHEMA_VERSION,
  ISOLATED_PROGRESS_SCOPE,
  MOUNTAIN_BY_ID,
  calcStars,
  calculateMountainPosXp,
  reconcileMountainEntry,
} from '../data/mountains-expedition';
import { getLeagueForXP, getLevelInfo } from '../theme/colors';
import {
  SEASON_CONFIG,
  evaluateSeasonRollover,
  getCurrentSeasonInfo,
  getSoftResetTarget,
  getTierBySeasonXp,
  mergeSeasonHistories,
} from '../core/season-engine';
import { autoInitials, getPreferredFirstName, normalizeAvatarConfig } from '../components/AvatarRenderer';
import {
  normalizeLangCode,
  readCanonicalLangAsync,
  writeCanonicalLangAsync,
} from '../i18n/translations';
import {
  addCalendarDays,
  appendActiveDate,
  computeChapterProgressDetail,
  computeStreakFromActiveDates,
  computeUnifiedGradeProgress,
  getQuestClaimKeys,
  getWibToday,
  normalizeActiveDates,
} from '../utils/progressEngine';
import {
  DEFAULT_DEVICE_PREFS,
  DEVICE_PREFS_STORAGE_KEY,
  LEGACY_CHAT_KEY,
  LEGACY_STATE_KEY,
  applyClaimQuestIdempotent,
  applyCompletedPostsToExpedition,
  applyDevicePrefsOverStatePrefs,
  applyLegacyMountainsToExpedition,
  applyMountainStepCompletion,
  applyQuestionAttemptIdempotent,
  applyXpGainToState,
  buildTutorWelcomeMessage,
  compareLeaderboardEntries,
  computeProgressDigest,
  countExpeditionChapterSteps,
  createActionLock,
  extractDevicePrefsPatch,
  getLegacyUserChatKey,
  getLegacyUserStateKey,
  getUserChatStorageKey,
  getUserProgressStorageKey,
  isLegacyTutorWelcomeMessage,
  isStateOwnedByUser,
  mergeClaimedQuests,
  mergeDailyCounters,
  mergeExpeditionProgress,
  mergeQuestionAttempts,
  mergeXpHistory,
  migrateLegacyTutorSessions,
  normalizeDevicePrefs,
  normalizeMountainProgress,
  readDevicePrefsAsync,
  recordXpInCounters,
  resolveHighestCloudSnapshot,
  safeParseJsonObject,
  writeDevicePrefsPatchAsync,
} from '../utils/syncLogic';
import { STEP_TYPES } from '../data/mountain-chapter-config';
import {
  clearHistoryAsync,
  clearWrongQuestionsAsync,
  recordWrongQuestionsAsync,
} from '../utils/mountain-question-engine';
import {
  WIDGET_STORAGE_KEY,
  buildWidgetSnapshotFromState,
} from '../widgets/widgetStorage';
import { refreshAllEkoPuncakWidgets } from '../widgets/widgetTaskHandler';

const devWarn = (...args) => {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(...args);
  }
};

const STATE_KEY = LEGACY_STATE_KEY;
const userStateKey = (uid) => getUserProgressStorageKey(uid);
const CHAT_KEY = LEGACY_CHAT_KEY;
const userChatKey = (uid) => getUserChatStorageKey(uid);
const LEGACY_DEMO_IDS = new Set(['demo-raka-001', 'demo-raka-pratama']);
const LEGACY_ROOM_CODES = new Set(['EKO-XII7', 'AKT-2026', 'MKR-112', 'KRV-10A', 'UTBK-EK']);

async function readIsolatedUserStateAsync(expectedUid) {
  const uid = String(expectedUid || '').trim();
  if (!uid) return null;
  const candidateKeys = [
    getUserProgressStorageKey(uid),
    getLegacyUserStateKey(uid),
    STATE_KEY,
  ].filter(Boolean);
  for (let i = 0; i < candidateKeys.length; i += 1) {
    const key = candidateKeys[i];
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!isStateOwnedByUser(parsed, uid)) continue;
      if (key !== getUserProgressStorageKey(uid)) {
        AsyncStorage.setItem(getUserProgressStorageKey(uid), raw).catch(() => {});
        if (key === STATE_KEY) {
          AsyncStorage.removeItem(STATE_KEY).catch(() => {});
        }
      }
      return parsed;
    } catch (e) {}
  }
  return null;
}

async function readIsolatedUserChatsAsync(expectedUid) {
  const uid = String(expectedUid || '').trim();
  if (!uid) return null;
  const candidateKeys = [getUserChatStorageKey(uid), getLegacyUserChatKey(uid)].filter(Boolean);
  for (let i = 0; i < candidateKeys.length; i += 1) {
    const key = candidateKeys[i];
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) continue;
      if (key !== getUserChatStorageKey(uid)) {
        AsyncStorage.setItem(getUserChatStorageKey(uid), raw).catch(() => {});
      }
      return parsed;
    } catch (e) {}
  }
  return null;
}

const SyncContext = createContext(null);

const todayKey = () => getWibToday();

// Safe bi-directional merge (Web <-> Mobile) — tidak pernah menimpa progres dengan data kosong.
export function mergeSyncState(local = {}, remote = {}) {
  const l = local && typeof local === 'object' ? local : {};
  const r = remote && typeof remote === 'object' ? remote : {};
  const today = getWibToday();
  const yesterday = addCalendarDays(today, -1);

  const xp = Math.max(0, Number(l.xp) || 0, Number(r.xp) || 0);
  const lDailyToday = !l.daily_xp_date || l.daily_xp_date === today;
  const rDailyToday = !r.daily_xp_date || r.daily_xp_date === today;
  const daily_xp = Math.max(
    0,
    lDailyToday ? (Number(l.daily_xp) || 0) : 0,
    rDailyToday ? (Number(r.daily_xp) || 0) : 0
  );
  const xp_history = mergeXpHistory(l.xp_history, r.xp_history);
  if (daily_xp > 0) {
    xp_history[today] = Math.max(Number(xp_history[today]) || 0, Math.round(daily_xp));
  }

  const rawDates = [
    ...(Array.isArray(l.active_dates) ? l.active_dates : []),
    ...(Array.isArray(r.active_dates) ? r.active_dates : []),
    l.last_active_date,
    r.last_active_date,
  ].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')));
  const dateSet = new Set(rawDates);

  const last_active_date = Array.from(dateSet).sort().pop() || null;
  const computedFromDates = computeStreakFromActiveDates(Array.from(dateSet), today);
  const targetStreak = Math.max(0, computedFromDates, Number(l.streak) || 0, Number(r.streak) || 0);

  if (targetStreak > computedFromDates) {
    const anchor =
      last_active_date === today || last_active_date === yesterday
        ? last_active_date
        : (dateSet.has(today) ? today : (dateSet.has(yesterday) ? yesterday : today));
    for (let i = 0; i < Math.min(365, targetStreak); i += 1) {
      dateSet.add(addCalendarDays(anchor, -i));
    }
  }

  const active_dates = Array.from(dateSet).sort();
  const streak = Math.max(targetStreak, computeStreakFromActiveDates(active_dates, today));
  const curSeasonInfo = getCurrentSeasonInfo();
  const lSeasonId = String(l.current_season_id || '').trim();
  const rSeasonId = String(r.current_season_id || '').trim();
  const lSeasonXp = l.season_xp !== undefined && l.season_xp !== null ? Math.max(0, Math.floor(Number(l.season_xp) || 0)) : null;
  const rSeasonXp = r.season_xp !== undefined && r.season_xp !== null ? Math.max(0, Math.floor(Number(r.season_xp) || 0)) : null;
  let season_xp = Math.min(xp, SEASON_CONFIG.legacyMigrationCapXp);
  if (lSeasonId === curSeasonInfo.id && rSeasonId === curSeasonInfo.id) {
    season_xp = Math.max(lSeasonXp || 0, rSeasonXp || 0);
  } else if (rSeasonId === curSeasonInfo.id && rSeasonXp !== null) {
    season_xp = rSeasonXp;
  } else if (lSeasonId === curSeasonInfo.id && lSeasonXp !== null) {
    season_xp = lSeasonXp;
  } else if (lSeasonXp !== null || rSeasonXp !== null) {
    season_xp = Math.max(lSeasonXp || 0, rSeasonXp || 0);
  }
  const current_season_id = curSeasonInfo.id;
  const season_history = mergeSeasonHistories(l.season_history, r.season_history);
  const league = getTierBySeasonXp(season_xp).id;

  const completed_posts = Array.from(
    new Set([
      ...(Array.isArray(l.completed_posts) ? l.completed_posts : []),
      ...(Array.isArray(r.completed_posts) ? r.completed_posts : []),
    ])
  );
  const mountain_expedition_progress = applyCompletedPostsToExpedition(
    mergeExpeditionProgress(l.mountain_expedition_progress, r.mountain_expedition_progress),
    completed_posts
  );
  const seen_question_ids = Array.from(
    new Set([
      ...(Array.isArray(l.seen_question_ids) ? l.seen_question_ids : []),
      ...(Array.isArray(r.seen_question_ids) ? r.seen_question_ids : []),
    ])
  ).slice(-800);
  const read_pdf_ids = Array.from(
    new Set([
      ...(Array.isArray(l.read_pdf_ids) ? l.read_pdf_ids : []),
      ...(Array.isArray(r.read_pdf_ids) ? r.read_pdf_ids : []),
    ])
  );
  const completed_videos = Array.from(
    new Set([
      ...(Array.isArray(l.completed_videos) ? l.completed_videos : []),
      ...(Array.isArray(r.completed_videos) ? r.completed_videos : []),
    ])
  );
  const badges = Array.from(
    new Set([
      ...(Array.isArray(l.badges) ? l.badges : []),
      ...(Array.isArray(r.badges) ? r.badges : []),
    ])
  );

  return {
    xp,
    season_xp,
    current_season_id,
    season_history,
    daily_xp,
    daily_xp_date: today,
    xp_history,
    streak,
    last_active_date: active_dates.length ? active_dates[active_dates.length - 1] : last_active_date,
    active_dates,
    league,
    mountain_expedition_progress,
    completed_posts,
    seen_question_ids,
    read_pdf_ids,
    completed_videos,
    badges,
  };
}

/** Pembungkus aman untuk Supabase PostgrestFilterBuilder (Thenable tanpa .catch()) */
async function safeQuery(queryBuilder, fallback = { data: [] }) {
  try {
    const res = await Promise.resolve(queryBuilder);
    if (!res || res.error) return fallback;
    return res;
  } catch (e) {
    return fallback;
  }
}

function finalizeProgressDraft(draft, { recordActivity = true } = {}) {
  if (!draft || !draft.user) return draft;
  const today = getWibToday();
  const yesterday = addCalendarDays(today, -1);
  const baseDates = normalizeActiveDates(draft);
  let nextDates = recordActivity ? appendActiveDate(baseDates, today) : [...baseDates];
  const computedStreak = computeStreakFromActiveDates(nextDates, today);
  const existingStreak = Math.max(0, Number(draft.user.streak) || 0);
  const lastCandidate = nextDates.length
    ? nextDates[nextDates.length - 1]
    : (draft.user.last_active_date || draft.user.lastActive || null);

  /* Jangan pernah menghapus streak valid dari cloud menjadi 0 hanya karena active_dates jarang */
  let streak = computedStreak;
  if (existingStreak > computedStreak) {
    const isFresh =
      !lastCandidate ||
      lastCandidate === today ||
      lastCandidate === yesterday ||
      recordActivity;
    if (isFresh) {
      const anchor = lastCandidate === yesterday && !recordActivity ? yesterday : today;
      const dateSet = new Set(nextDates);
      for (let i = 0; i < Math.min(365, existingStreak); i += 1) {
        dateSet.add(addCalendarDays(anchor, -i));
      }
      nextDates = Array.from(dateSet).sort();
      streak = Math.max(existingStreak, computeStreakFromActiveDates(nextDates, today));
    }
  }
  const lastActive = nextDates.length ? nextDates[nextDates.length - 1] : (lastCandidate || null);
  const xpVal = Math.max(0, Number(draft.user.xp) || 0, Number(draft.user.xp_total) || 0);

  const rawExpProg = draft.mountainExpeditionProgress;
  const safeExpProg =
    rawExpProg && typeof rawExpProg === 'object' && Number(rawExpProg.schemaVersion) >= EXPEDITION_SCHEMA_VERSION
      ? rawExpProg
      : mergeExpeditionProgress(rawExpProg, null);

  const normalized = {
    ...draft,
    mountainExpeditionProgress: safeExpProg,
    season: draft.season && typeof draft.season === 'object' ? { ...draft.season } : null,
    user: {
      ...draft.user,
      xp: xpVal,
      xp_total: xpVal,
      active_dates: nextDates,
      streak,
      lastActive,
      last_active_date: lastActive,
    },
  };
  evaluateSeasonRollover(normalized);

  const cosRec = reconcileCosmetics(normalized);
  if (normalized.user) {
    normalized.user = {
      ...normalized.user,
      avatarConfig: {
        ...(normalized.user.avatarConfig && typeof normalized.user.avatarConfig === 'object'
          ? normalized.user.avatarConfig
          : {}),
        unlocked_cosmetics: cosRec.unlockedIds,
        equipped_border: cosRec.equipped_border,
        equipped_badge: cosRec.equipped_badge,
      },
    };
    if ('equipped_border' in normalized.user) normalized.user.equipped_border = cosRec.equipped_border;
    if ('equipped_badge' in normalized.user) normalized.user.equipped_badge = cosRec.equipped_badge;
  }

  const g = Number(normalized.user.kelas || normalized.grade) || 11;
  const uni = computeUnifiedGradeProgress(normalized, { grade: g, todayWib: today });
  normalized.badges = Array.from(new Set([...(normalized.badges || []), ...(uni.unlockedBadges || [])]));
  return normalized;
}

export function createZeroState(seedUser = {}) {
  const curSeason = getCurrentSeasonInfo();
  const name = seedUser.name || seedUser.fullName || 'Pendaki Baru';
  const grade = parseValidGrade(seedUser.kelas ?? seedUser.grade ?? seedUser.grade_level) || 11;
  const img = seedUser.avatarImage || seedUser.avatar_image || '';
  const avCfg = normalizeAvatarConfig({
    name,
    avatarType: seedUser.avatarType,
    avatarInitials: seedUser.avatarInitials,
    avatarColor: seedUser.avatarColor,
    avatarImage: img,
    avatarConfig: seedUser.avatarConfig,
  });

  const resolvedRole = seedUser.role === 'teacher' ? 'teacher' : 'student';
  const resolvedBg = (seedUser.teacherAvatarBg || seedUser.teacher_avatar_bg) === 'red' ? 'red' : 'blue';

  return {
    user: {
      id: seedUser.id || '',
      name,
      email: seedUser.email || '',
      username: seedUser.username || String(seedUser.email || '').split('@')[0] || 'pendaki',
      school: isValidSchoolName(seedUser.school || seedUser.schoolName)
        ? normalizeSchoolName(seedUser.school || seedUser.schoolName)
        : '',
      schoolName: isValidSchoolName(seedUser.schoolName || seedUser.school_name || seedUser.school)
        ? normalizeSchoolName(seedUser.schoolName || seedUser.school_name || seedUser.school)
        : '',
      profileCompleted: Boolean(seedUser.profileCompleted === true || seedUser.profile_completed === true),
      kelas: grade,
      role: resolvedRole,
      nuptk: seedUser.nuptk || '',
      nip: seedUser.nip || '',
      subjectFocus: seedUser.subjectFocus || seedUser.subject_focus || 'Ekonomi SMA',
      teacherAvatarBg: resolvedBg,
      teacher_avatar_bg: resolvedBg,
      verificationStatus: (seedUser.verificationStatus || seedUser.verification_status) === 'verified' ? 'verified' : 'pending',
      verification_status: (seedUser.verificationStatus || seedUser.verification_status) === 'verified' ? 'verified' : 'pending',
      verificationMethod: seedUser.verificationMethod || seedUser.verification_method || null,
      verification_method: seedUser.verificationMethod || seedUser.verification_method || null,
      teacherAsnType: seedUser.teacherAsnType || seedUser.teacher_asn_type || null,
      teacher_asn_type: seedUser.teacherAsnType || seedUser.teacher_asn_type || null,
      avatarType: avCfg.type,
      avatarInitials: avCfg.initials || autoInitials(name),
      avatarColor: avCfg.initialColor,
      avatarUrl: avCfg.type === 'upload' ? avCfg.uploadDataUrl : (seedUser.avatarUrl || seedUser.avatar_url || img),
      avatar_url: avCfg.type === 'upload' ? avCfg.uploadDataUrl : (seedUser.avatarUrl || seedUser.avatar_url || img),
      avatarImage: avCfg.type === 'upload' ? avCfg.uploadDataUrl : img,
      avatarConfig: avCfg,
      motto: seedUser.motto || 'Taklukkan kurva, raih puncak ekonomi!',
      xp: 0,
      xp_total: 0,
      seasonXp: 0,
      season_xp: 0,
      currentSeasonId: curSeason.id,
      current_season_id: curSeason.id,
      leagueTier: 'bronze',
      streak: 0,
      active_dates: [],
      dailyTarget: Number(seedUser.dailyTarget) || 200,
      passingTarget: Number(seedUser.passingTarget) || 80,
      lastActive: null,
    },
    season: {
      currentId: curSeason.id,
      seasonNumber: curSeason.number,
      seasonXp: 0,
      currentTierId: 'bronze',
      history: [],
      pendingResetNotice: null,
      updatedAt: new Date().toISOString(),
    },
    grade,
    activeChapterId: grade === 11 ? 'k11-1' : grade === 12 ? 'k12-1' : 'k10-1',
    chapters: {},
    videosWatched: [],
    videoBookmarks: [],
    videoNotes: {},
    pdfsRead: [],
    claimedQuests: {},
    challenges: {
      speedrunBest: { 10: 0, 11: 0, 12: 0 },
      suddenDeathBest: { 10: 0, 11: 0, 12: 0 },
      bossCleared: {},
    },
    badges: [],
    mountain: {
      mikro: { pos: 0, attempts: 0, summits: 0, best: null, runs: [] },
      makro: { pos: 0, attempts: 0, summits: 0, best: null, runs: [] },
      akuntansi: { pos: 0, attempts: 0, summits: 0, best: null, runs: [] },
    },
    mountainExpeditionProgress: {
      schemaVersion: EXPEDITION_SCHEMA_VERSION,
      mountains: {},
      unlockedRewards: [],
      seenStories: { levels: [], summits: [] },
    },
    seenQuestionIds: [],
    counters: {
      day: todayKey(),
      week: '',
      xpToday: 0,
      xpHistory: {},
      posDay: 0,
      posAcc80Day: 0,
      videoDay: 0,
      pdfDay: 0,
      hotsCorrectDay: 0,
      hotsStreakDay: 0,
      hotsWeek: 0,
      quizDay: 0,
      tutorWeek: 0,
      battleWeek: 0,
    },
    prefs: {
      sound: true,
      haptics: true,
      expeditionSfx: true,
      expeditionBgm: true,
      showExpeditionStories: true,
      mapAnim: true,
      streakFreeze: true,
      tutorStyle: 'santai',
      defaultQbMode: 'latihan',
      theme_mode: 'light',
      language_code: 'id',
      notifications: {
        dailyStreak: true,
        dailyQuests: true,
        studyRoomInvites: true,
        weeklyLeagueReport: true,
      },
      accessibility: {
        textSize: 'normal',
        highContrast: false,
        reduceMotion: false,
      },
      privacy: {
        showOnLeaderboard: true,
      },
    },
    dailyBest: null,
    questionAttempts: {},
    subchapterResults: {},
  };
}

function makeDefaultChat(firstName = 'Pendaki', isTeacher = false, grade = 11) {
  return {
    id: `sess-${Date.now()}`,
    title: 'Percakapan Baru',
    pinned: false,
    updatedAt: Date.now(),
    messages: [
      {
        role: 'bot',
        isWelcome: true,
        text: buildTutorWelcomeMessage({ firstName, grade, isTeacher }),
      },
    ],
  };
}

function isWelcomeOnlyChatMessage(m, idx) {
  return isLegacyTutorWelcomeMessage(m, idx);
}

export function isEmptyChatSession(sess) {
  if (!sess || !Array.isArray(sess.messages) || sess.messages.length === 0) return true;
  if (sess.messages.some((m) => m && m.role === 'user')) return false;
  return sess.messages.every((m, idx) => isWelcomeOnlyChatMessage(m, idx));
}

export function dedupeEmptyChatSessions(list, preferredActiveId = null) {
  const arr = Array.isArray(list) ? list.filter(Boolean) : [];
  const unpinnedEmpties = arr.filter((s) => !s.pinned && isEmptyChatSession(s));
  if (unpinnedEmpties.length <= 1) return arr;
  const keep =
    unpinnedEmpties.find((s) => s.id === preferredActiveId) ||
    unpinnedEmpties.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  return arr.filter((s) => {
    if (!s.pinned && isEmptyChatSession(s)) return s.id === keep.id;
    return true;
  });
}

const toTsMs = (val) => {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (!val) return 0;
  const asNum = Number(val);
  if (Number.isFinite(asNum)) return asNum;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
};

function mergeChatLists(localList, remoteList) {
  const map = new Map();
  const put = (s) => {
    if (!s || !s.id) return;
    const ts = toTsMs(s.updatedAt ?? s.updated_at);
    const prev = map.get(s.id);
    const msgs = Array.isArray(s.messages)
      ? s.messages
      : Array.isArray(s.messages_json)
        ? s.messages_json
        : [];
    const prevMsgs = Array.isArray(prev?.messages) ? prev.messages : [];
    if (!prev || ts > prev.updatedAt || (ts === prev.updatedAt && msgs.length >= prevMsgs.length)) {
      map.set(s.id, {
        id: String(s.id),
        grade: Number(s.grade) || prev?.grade || 11,
        title: String(s.title || 'Percakapan Baru'),
        pinned: Boolean(s.is_pinned ?? s.pinned),
        updatedAt: ts || Date.now(),
        messages: msgs,
      });
    }
  };
  (Array.isArray(localList) ? localList : []).forEach(put);
  (Array.isArray(remoteList) ? remoteList : []).forEach(put);
  return [...map.values()]
    .sort((a, b) => (Boolean(b.pinned) - Boolean(a.pinned)) || (b.updatedAt - a.updatedAt))
    .slice(0, 30);
}

function normalizeRoomRow(r) {
  if (!r || LEGACY_ROOM_CODES.has(String(r.room_code || r.code || '').toUpperCase())) return null;
  const host = r.host_name || r.host || 'Pendaki';
  const rawMembers = Array.isArray(r.members_json) ? r.members_json : [];
  const members = [];
  const seen = new Set();
  const addName = (item) => {
    const nm = typeof item === 'string' ? item.trim() : String(item?.name || '').trim();
    if (!nm || seen.has(nm.toLowerCase())) return;
    seen.add(nm.toLowerCase());
    members.push(nm);
  };
  if (host) addName(host);
  rawMembers.forEach(addName);

  const rawChat = Array.isArray(r.chat_json) ? r.chat_json : [];
  const chat = rawChat.map((c, idx) => ({
    id: String(c.id || `m-${c.ts || Date.now()}-${idx}`),
    who: c.who || c.sender_name || 'Pendaki',
    userId: c.userId || c.user_id || '',
    avatar: c.avatar || c.sender_avatar || null,
    text: String(c.text ?? c.message ?? '').trim(),
    sys: Boolean(c.sys ?? c.is_system),
    ts: Number(c.ts) || Date.now(),
  })).filter((m) => m.text);

  const gNum = Number(r.grade_level || r.grade) || 11;
  return {
    dbId: r.id,
    code: String(r.room_code || r.code || '').toUpperCase(),
    name: r.room_name || 'Ruang Belajar Ekonomi',
    topic: r.topic || 'Pembahasan Ekonomi SMA',
    grade: gNum,
    grade_level: gNum,
    mode: r.mode || 'Quiz Battle',
    host,
    hostId: r.host_id || '',
    members,
    maxMembers: Number(r.max_members) || 12,
    teamPoints: Math.max(0, Number(r.team_points) || 0),
    teamTarget: Math.max(100, Number(r.team_target) || 500),
    live: r.is_active !== false,
    chat,
  };
}

export function SyncStateProvider({ children }) {
  const [state, setState] = useState(null);
  const [booting, setBooting] = useState(true);
  const [syncOnline, setSyncOnline] = useState(true);
  const [chatSessions, setChatSessions] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [avatarStudioOpen, setAvatarStudioOpen] = useState(false);
  const [pendingGoogleProfile, setPendingGoogleProfile] = useState(null);
  const [authSession, setAuthSession] = useState(null);
  const [serverProfile, setServerProfile] = useState(null);
  const [profileGateStatus, setProfileGateStatus] = useState('idle');
  const [profileError, setProfileError] = useState(null);
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [lastLessonCompletion, setLastLessonCompletion] = useState(null);

  const stateRef = useRef(state);
  const lessonEventSeqRef = useRef(0);
  const emitLessonCompletion = useCallback((source) => {
    lessonEventSeqRef.current += 1;
    setLastLessonCompletion({
      id: `${String(source || 'lesson')}_${Date.now()}_${lessonEventSeqRef.current}`,
      source: String(source || 'lesson'),
      completedAt: Date.now(),
    });
  }, []);
  stateRef.current = state;
  const pendingGoogleProfileRef = useRef(pendingGoogleProfile);
  pendingGoogleProfileRef.current = pendingGoogleProfile;
  const authSessionRef = useRef(authSession);
  authSessionRef.current = authSession;
  const profileGateStatusRef = useRef(profileGateStatus);
  profileGateStatusRef.current = profileGateStatus;
  const oauthFlowInProgressRef = useRef(false);
  const chatSessionsRef = useRef(chatSessions);
  chatSessionsRef.current = chatSessions;
  const activeChatIdRef = useRef(activeChatId);
  activeChatIdRef.current = activeChatId;
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;
  const syncTimerRef = useRef(null);
  const suppressPullRef = useRef(0);
  const hasHydratedRef = useRef(false);
  const lastTabPullRef = useRef(0);
  const missingOptionalTablesRef = useRef(new Set());
  const ussHasExpeditionColsRef = useRef(true);
  const profHasSeasonColsRef = useRef(true);
  const profHasProfileCompletedColRef = useRef(true);
  const ussHasSeasonColsRef = useRef(true);
  const pendingCloudPushRef = useRef(false);
  const actionLockRef = useRef(createActionLock(2500));
  const lastSyncMetaRef = useRef({ ok: true, xp: 0, streak: 0, leagueId: 'bronze', leagueName: 'Liga Perunggu', conqueredCount: 0, error: null });
  const lastSyncedDigestRef = useRef('');
  const lastPushedDigestRef = useRef('');
  const userSyncChannelRef = useRef(null);
  const realtimePullTimerRef = useRef(null);
  const offlineRetryTimerRef = useRef(null);
  const devicePrefsRef = useRef(normalizeDevicePrefs(DEFAULT_DEVICE_PREFS));
  const maxObservedCloudProgressRef = useRef({ uid: '', xp: 0, seasonXp: 0, mountainCount: 0 });

  const loadLocalDevicePrefs = useCallback(async () => {
    const res = await readDevicePrefsAsync(AsyncStorage, {
      legacyLangReader: () => readCanonicalLangAsync(AsyncStorage),
    });
    devicePrefsRef.current = res.prefs;
    return res;
  }, []);

  const persistLocalDevicePrefs = useCallback(async (patch = {}) => {
    const next = await writeDevicePrefsPatchAsync(AsyncStorage, patch, devicePrefsRef.current);
    devicePrefsRef.current = next;
    if (patch.language_code !== undefined || patch.language !== undefined) {
      writeCanonicalLangAsync(AsyncStorage, next.language_code).catch(() => {});
    }
    return next;
  }, []);

  const isMissingTableErr = (err) => {
    if (!err) return false;
    const code = String(err.code || '');
    const msg = String(err.message || err);
    return code === 'PGRST205' || code === '42P01' || /schema cache|does not exist|relation .* not exist/i.test(msg);
  };

  const queryOptionalTable = useCallback(async (tableName, buildQuery) => {
    if (!tableName || missingOptionalTablesRef.current.has(tableName)) return { data: [], error: null };
    try {
      const res = await Promise.resolve(buildQuery());
      if (res && res.error) {
        if (isMissingTableErr(res.error)) missingOptionalTablesRef.current.add(tableName);
        return { data: [], error: res.error };
      }
      return res || { data: [], error: null };
    } catch (e) {
      if (isMissingTableErr(e)) missingOptionalTablesRef.current.add(tableName);
      return { data: [], error: e };
    }
  }, []);

  const saveLocalState = useCallback(async (nextState) => {
    try {
      const uid = String(nextState?.user?.id || '').trim();
      if (!uid || LEGACY_DEMO_IDS.has(uid)) return;
      const payload = JSON.stringify(nextState);
      await AsyncStorage.setItem(userStateKey(uid), payload);
      /* Hapus slot global legacy agar dua akun tidak pernah berbagi cache state */
      AsyncStorage.removeItem(STATE_KEY).catch(() => {});
      const snap = buildWidgetSnapshotFromState(nextState);
      refreshAllEkoPuncakWidgets(snap).catch(() => {});
    } catch (e) {}
  }, []);

  const resetInMemoryUserSession = useCallback(() => {
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    if (realtimePullTimerRef.current) {
      clearTimeout(realtimePullTimerRef.current);
      realtimePullTimerRef.current = null;
    }
    if (offlineRetryTimerRef.current) {
      clearInterval(offlineRetryTimerRef.current);
      offlineRetryTimerRef.current = null;
    }
    if (userSyncChannelRef.current) {
      const ch = userSyncChannelRef.current;
      userSyncChannelRef.current = null;
      try {
        supabase.removeChannel(ch);
      } catch (e) {}
    }
    hasHydratedRef.current = false;
    setCloudHydrated(false);
    setLastLessonCompletion(null);
    pendingCloudPushRef.current = false;
    lastSyncedDigestRef.current = '';
    lastPushedDigestRef.current = '';
    maxObservedCloudProgressRef.current = { uid: '', xp: 0, seasonXp: 0, mountainCount: 0 };
    actionLockRef.current.reset();
    // DILARANG menimpa atau menghapus preferensi perangkat lokal (devicePrefsRef & DEVICE_PREFS_STORAGE_KEY)
    stateRef.current = null;
    chatSessionsRef.current = [];
    activeChatIdRef.current = null;
    activeRoomRef.current = null;
    setState(null);
    setChatSessions([]);
    setActiveChatId(null);
    setActiveRoom(null);
    setLeaderboard([]);
    setRooms([]);
  }, []);

  const pushStateToCloud = useCallback(async (targetState, { allowBeforeHydrate = false, force = false, allowZeroOverwrite = false } = {}) => {
    const S = targetState || stateRef.current;
    if (!S || !S.user?.id || LEGACY_DEMO_IDS.has(S.user.id)) return { ok: false, skipped: true };

    /* ATURAN ANTI-TIMPA DATA KOSONG/STALE: tahan push sebelum hidrasi awal selesai agar cache lokal lama tidak menimpa cloud terbaru */
    if (!hasHydratedRef.current && !allowBeforeHydrate) {
      pendingCloudPushRef.current = true;
      return { ok: false, deferred: true };
    }
    const pushDigest = computeProgressDigest(S);
    if (!force && pushDigest && pushDigest === lastPushedDigestRef.current && !pendingCloudPushRef.current) {
      return { ok: true, skipped: true, reason: 'digest_unchanged' };
    }
    suppressPullRef.current = Date.now() + 2200;
    try {
      /* WAJIB cek sesi JWT Supabase aktif sebelum menulis agar tidak pernah memicu RLS 42501 atau menimpa akun lain */
      const { data: authSessData } = await supabase.auth.getSession();
      const authUid = String(authSessData?.session?.user?.id || '').trim();
      if (!authUid) {
        return { ok: false, reason: 'no_session' };
      }
      if (authUid !== String(S.user.id || '').trim()) {
        devWarn('[EkoPuncak Mobile Sync] Menolak push profil: state.user.id tidak cocok dengan session.user.id aktif.', {
          stateUid: S.user.id,
          authUid,
        });
        return { ok: false, blocked: true, reason: 'user_id_mismatch' };
      }

      /* ANTI-ZERO-CLOBBER GUARD: cegah state 0 XP / 0 gunung menimpa progres non-nol di Supabase */
      const localPushXp = Math.max(0, Math.floor(Number(S.user?.xp_total ?? S.user?.xp) || 0));
      const localPushSeasonXp = Math.max(0, Math.floor(Number(S.season?.seasonXp ?? S.user?.seasonXp ?? S.user?.season_xp) || 0));
      const localPushMtnCount = Object.values(S.mountainExpeditionProgress?.mountains || {}).filter(
        (m) => Number(m?.stars) >= 1 || Number(m?.completedPos) >= 1
      ).length;
      if (!allowZeroOverwrite) {
        const obs = maxObservedCloudProgressRef.current;
        if (
          obs &&
          obs.uid === authUid &&
          ((localPushXp === 0 && obs.xp > 0) ||
            (localPushSeasonXp === 0 && obs.seasonXp > 0) ||
            (localPushMtnCount === 0 && obs.mountainCount > 0))
        ) {
          devWarn('[EkoPuncak Mobile Sync] Menahan push 0 XP/gunung karena cloud tercatat memiliki progres lebih tinggi.', {
            localPushXp,
            obsXp: obs.xp,
            obsMtn: obs.mountainCount,
          });
          return { ok: false, blocked: true, reason: 'anti_zero_clobber_cached' };
        }
        if (localPushXp === 0 && localPushMtnCount === 0) {
          try {
            const [pCheck, uCheck] = await Promise.all([
              supabase.from(TABLES.profiles).select('id,xp_total,season_xp').eq('id', authUid).limit(1),
              supabase
                .from(TABLES.userSyncState)
                .select('user_id,xp_total,season_xp,mountain_expedition_progress')
                .eq('user_id', authUid)
                .limit(1),
            ]);
            const pRow = Array.isArray(pCheck?.data) ? pCheck.data[0] : null;
            const uRow = Array.isArray(uCheck?.data) ? uCheck.data[0] : null;
            const remoteXp = Math.max(
              Number(pRow?.xp_total) || 0,
              Number(pRow?.season_xp) || 0,
              Number(uRow?.xp_total) || 0,
              Number(uRow?.season_xp) || 0
            );
            const remoteMtns = Object.keys(safeParseJsonObject(uRow?.mountain_expedition_progress)?.mountains || {}).length;
            if (remoteXp > 0 || remoteMtns > 0) {
              maxObservedCloudProgressRef.current = {
                uid: authUid,
                xp: Math.max(obs?.uid === authUid ? obs.xp : 0, remoteXp),
                seasonXp: Math.max(obs?.uid === authUid ? obs.seasonXp : 0, Number(pRow?.season_xp) || 0, Number(uRow?.season_xp) || 0),
                mountainCount: Math.max(obs?.uid === authUid ? obs.mountainCount : 0, remoteMtns),
              };
              devWarn('[EkoPuncak Mobile Sync] Menahan push 0 XP: Supabase memiliki progres aktif.', { remoteXp, remoteMtns });
              return { ok: false, blocked: true, reason: 'anti_zero_clobber_live' };
            }
          } catch (e) {}
        }
      }

      const SAuth = S;
      const uni = computeUnifiedGradeProgress(SAuth, { grade: SAuth.user.kelas || SAuth.grade });
      const safeExtPatch = buildSafeProfileUpdatePayload(
        SAuth,
        true,
        uni,
        profHasSeasonColsRef.current,
        profHasProfileCompletedColRef.current
      );
      const isColErr = (e) =>
        Boolean(e && /column|PGRST204|42703|schema cache/i.test(String(e.message || e.code || '')));

      /* Pola RLS-Aman: UPDATE baris milik authUid terlebih dahulu (tanpa menyentuh role/verification_status),
         dan HANYA jalankan INSERT apabila baris profil benar-benar belum ada (0 rows updated). */
      let error = null;
      let updatedRows = null;
      let resUpd = await supabase
        .from(TABLES.profiles)
        .update(safeExtPatch)
        .eq('id', authUid)
        .select('id');
      error = resUpd.error;
      updatedRows = resUpd.data;

      if (isColErr(error) && (profHasSeasonColsRef.current || profHasProfileCompletedColRef.current)) {
        if (/profile_completed/i.test(String(error.message || ''))) {
          profHasProfileCompletedColRef.current = false;
        } else {
          profHasSeasonColsRef.current = false;
        }
        const retryNoSeasonPatch = buildSafeProfileUpdatePayload(
          SAuth,
          true,
          uni,
          profHasSeasonColsRef.current,
          profHasProfileCompletedColRef.current
        );
        resUpd = await supabase
          .from(TABLES.profiles)
          .update(retryNoSeasonPatch)
          .eq('id', authUid)
          .select('id');
        error = resUpd.error;
        updatedRows = resUpd.data;
      }

      if (isColErr(error)) {
        profHasSeasonColsRef.current = false;
        profHasProfileCompletedColRef.current = false;
        const safeBasePatch = buildSafeProfileUpdatePayload(SAuth, false, uni, false, false);
        resUpd = await supabase
          .from(TABLES.profiles)
          .update(safeBasePatch)
          .eq('id', authUid)
          .select('id');
        error = resUpd.error;
        updatedRows = resUpd.data;
      }

      if (!error && (!Array.isArray(updatedRows) || updatedRows.length === 0)) {
        let resIns = await supabase
          .from(TABLES.profiles)
          .insert({
            id: authUid,
            ...buildSafeProfileUpdatePayload(
              SAuth,
              true,
              uni,
              profHasSeasonColsRef.current,
              profHasProfileCompletedColRef.current
            ),
          });
        error = resIns.error;
        if (isColErr(error) && (profHasSeasonColsRef.current || profHasProfileCompletedColRef.current)) {
          if (/profile_completed/i.test(String(error.message || ''))) {
            profHasProfileCompletedColRef.current = false;
          } else {
            profHasSeasonColsRef.current = false;
          }
          resIns = await supabase
            .from(TABLES.profiles)
            .insert({
              id: authUid,
              ...buildSafeProfileUpdatePayload(
                SAuth,
                true,
                uni,
                profHasSeasonColsRef.current,
                profHasProfileCompletedColRef.current
              ),
            });
          error = resIns.error;
        }
        if (isColErr(error)) {
          profHasSeasonColsRef.current = false;
          profHasProfileCompletedColRef.current = false;
          const safeBasePatch = buildSafeProfileUpdatePayload(SAuth, false, uni, false, false);
          resIns = await supabase.from(TABLES.profiles).insert({ id: authUid, ...safeBasePatch });
          error = resIns.error;
        }
      }

      if (error) {
        console.warn('[EkoPuncak Mobile Sync] Sinkron public.profiles tertunda:', error.code || '', error.message || error);
      }

      /* Upsert 1 baris lengkap ke tabel terpadu public.user_sync_state (identik Web <-> Mobile) */
      let ussErr = null;
      try {
        const ussRow = buildUserSyncStateRow(
          SAuth,
          uni,
          ussHasExpeditionColsRef.current,
          ussHasSeasonColsRef.current
        );
        if (ussRow) {
          let resUss = await supabase.from(TABLES.userSyncState).upsert(ussRow, { onConflict: 'user_id' });
          if (
            resUss.error &&
            /column|PGRST204|42703|season_xp|current_season_id|season_history|mountain_expedition_progress|seen_question_ids/i.test(
              String(resUss.error.message || resUss.error.code)
            )
          ) {
            const msg = String(resUss.error.message || '');
            if (/season_xp|current_season_id|season_history/i.test(msg)) {
              ussHasSeasonColsRef.current = false;
            } else {
              ussHasExpeditionColsRef.current = false;
              ussHasSeasonColsRef.current = false;
            }
            const ussCompat = buildUserSyncStateRow(
              SAuth,
              uni,
              ussHasExpeditionColsRef.current,
              ussHasSeasonColsRef.current
            );
            resUss = await supabase.from(TABLES.userSyncState).upsert(ussCompat, { onConflict: 'user_id' });
            if (resUss.error && isColErr(resUss.error)) {
              ussHasExpeditionColsRef.current = false;
              ussHasSeasonColsRef.current = false;
              resUss = await supabase
                .from(TABLES.userSyncState)
                .upsert(buildUserSyncStateRow(SAuth, uni, false, false), { onConflict: 'user_id' });
            }
          }
          ussErr = resUss.error;
        }
      } catch (e) {
        ussErr = e;
      }

      if (!missingOptionalTablesRef.current.has(TABLES.userProgress)) {
        try {
          const upRow = buildUserProgressRow(SAuth, uni);
          const upRes = await supabase.from(TABLES.userProgress).upsert(upRow, { onConflict: 'user_id' });
          if (upRes?.error && isMissingTableErr(upRes.error)) {
            missingOptionalTablesRef.current.add(TABLES.userProgress);
          }
        } catch (e) {}
      }

      if (!missingOptionalTablesRef.current.has(TABLES.mountain)) {
        const maxMap = { mikro: 12, makro: 10, akuntansi: 9 };
        const mRows = Object.keys(SAuth.mountain || {}).map((tid) => {
          const t = SAuth.mountain[tid] || {};
          return {
            user_id: authUid,
            trail_id: tid,
            current_pos: Number(t.pos) || 0,
            best_pos: Math.max(Number(t.pos) || 0, Number(t.summits) > 0 ? (maxMap[tid] || 9) : 0),
            summit_reached: (Number(t.summits) || 0) > 0,
            best_time_sec: t.best ? Math.round(t.best / 1000) : null,
            attempts: Number(t.attempts) || 0,
            updated_at: new Date().toISOString(),
          };
        });
        if (mRows.length) {
          const mRes = await supabase.from(TABLES.mountain).upsert(mRows, { onConflict: 'user_id,trail_id' });
          if (mRes?.error && isMissingTableErr(mRes.error)) {
            missingOptionalTablesRef.current.add(TABLES.mountain);
          }
        }
      }

      if (error && ussErr) {
        pendingCloudPushRef.current = true;
        devWarn('[EkoPuncak Mobile Sync] Push tertunda (offline/jaringan):', ussErr?.message || error?.message);
      } else {
        pendingCloudPushRef.current = false;
        if (pushDigest) {
          lastPushedDigestRef.current = pushDigest;
          lastSyncedDigestRef.current = pushDigest;
        }
      }
      setSyncOnline(!error || !ussErr);
      if (!error || !ussErr) {
        try {
          const pulsePayload = {
            source: 'mobile',
            kind: 'state_updated',
            userId: authUid,
            digest: pushDigest,
            ts: Date.now(),
          };
          const activeCh = userSyncChannelRef.current;
          if (activeCh && activeCh.state === 'joined') {
            await activeCh.send({ type: 'broadcast', event: 'sync_pulse', payload: pulsePayload });
          } else {
            const tempCh = supabase.channel(`ekopuncak-user-sync-${authUid}`);
            try {
              if (typeof tempCh.httpSend === 'function') {
                await tempCh.httpSend('sync_pulse', pulsePayload);
              }
            } finally {
              supabase.removeChannel(tempCh).catch(() => {});
            }
          }
        } catch (e) {}
      }
      return {
        ok: !(error && ussErr),
        profileError: error || null,
        syncError: ussErr || null,
      };
    } catch (e) {
      pendingCloudPushRef.current = true;
      setSyncOnline(false);
      return { ok: false, error: e };
    }
  }, []);

  const updateState = useCallback(
    (updater, { immediateCloud = false, silentCosmetics = false, allowZeroOverwrite = false, skipCloud = false } = {}) => {
      setState((prev) => {
        if (!prev) return prev;
        let next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        if (next === prev) return prev;
        if (next && next.user) {
          const cosRes = reconcileCosmetics(next);
          if (cosRes.changed || cosRes.newlyUnlocked.length > 0) {
            next = {
              ...next,
              user: {
                ...next.user,
                avatarConfig: {
                  ...(next.user.avatarConfig && typeof next.user.avatarConfig === 'object' ? next.user.avatarConfig : {}),
                  unlocked_cosmetics: cosRes.unlockedIds,
                  equipped_border: cosRes.equipped_border,
                  equipped_badge: cosRes.equipped_badge,
                },
              },
            };
          }
          if (!silentCosmetics && next.user.role !== 'teacher' && hasHydratedRef.current && cosRes.newlyUnlocked.length > 0) {
            const first = cosRes.newlyUnlocked[0];
            const extra = cosRes.newlyUnlocked.length > 1 ? ` (+${cosRes.newlyUnlocked.length - 1})` : '';
            setTimeout(() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              Alert.alert(
                'Pencapaian Baru Terbuka!',
                `Border & Badge ${first.name}${extra} kini tersedia di Studio Avatar.`
              );
            }, 250);
          }
        }
        stateRef.current = next;
        const targetUid = String(next?.user?.id || '').trim();
        saveLocalState(next);
        if (!skipCloud) {
          clearTimeout(syncTimerRef.current);
          if (immediateCloud) {
            pushStateToCloud(next, { allowZeroOverwrite });
          } else {
            syncTimerRef.current = setTimeout(() => {
              const latest = stateRef.current;
              if (latest && String(latest?.user?.id || '').trim() === targetUid) {
                pushStateToCloud(latest);
              }
            }, 500);
          }
        }
        return next;
      });
    },
    [pushStateToCloud, saveLocalState]
  );

  const hydrateFromCloud = useCallback(
    async (userId, emailFallback = '', seedFallback = null, opts = {}) => {
      if (!userId && !emailFallback) return null;
      const inlineUssRow = opts?.inlineUserSyncRow && typeof opts.inlineUserSyncRow === 'object' ? opts.inlineUserSyncRow : null;
      const fromRealtime = Boolean(opts?.fromRealtime);
      const cloudErrors = [];
      try {
        // Baca preferensi perangkat lokal lebih dulu sebelum hidrasi agar tidak pernah tertimpa data cloud/Desktop
        const localDeviceRes = await loadLocalDevicePrefs();
        const lockedDevicePrefs = localDeviceRes?.prefs || devicePrefsRef.current;

        let authUid = String(userId || '').trim();
        let authEmail = emailFallback;
        let verifiedAuthEmail = '';
        try {
          const { data: sessData } = await supabase.auth.getSession();
          if (sessData?.session?.user) {
            const sessUid = String(sessData.session.user.id || '').trim();
            if (!authUid) authUid = sessUid;
            else if (sessUid && sessUid !== authUid) {
              /* Sesi JWT sudah berpindah ke user lain: tolak hidrasi untuk UID lama */
              return null;
            }
            const sessEmail = String(sessData.session.user.email || '').trim().toLowerCase();
            if (sessEmail) {
              verifiedAuthEmail = sessEmail;
              if (!authEmail) authEmail = sessEmail;
            }
          }
          if (!fromRealtime) {
            const { data: userData } = await supabase.auth.getUser();
            if (userData?.user?.email && (!authUid || String(userData.user.id) === authUid)) {
              verifiedAuthEmail = String(userData.user.email).trim().toLowerCase();
              authEmail = verifiedAuthEmail;
            }
          }
        } catch (e) {}

        const validSeed = isStateOwnedByUser(seedFallback, authUid) ? seedFallback : null;
        const cleanEmail = String(verifiedAuthEmail || authEmail || validSeed?.user?.email || (isStateOwnedByUser(stateRef.current, authUid) ? stateRef.current?.user?.email : '') || '').trim().toLowerCase();

        /* Tarik KETAT berdasarkan authUid (user_id / id) agar dua akun tidak pernah tercampur */
        const profList = [];
        const seenProfIds = new Set();
        const addProfRows = (rows) => {
          (Array.isArray(rows) ? rows : []).forEach((r) => {
            if (!r || !r.id || seenProfIds.has(r.id)) return;
            if (authUid && String(r.id) !== authUid) return;
            seenProfIds.add(r.id);
            profList.push(r);
          });
        };
        if (authUid) {
          const pById = await supabase.from(TABLES.profiles).select('*').eq('id', authUid).limit(1);
          if (pById?.error) cloudErrors.push(`profiles: ${pById.error.message || pById.error.code}`);
          else addProfRows(pById?.data);
        } else if (cleanEmail) {
          const pByEmail = await supabase.from(TABLES.profiles).select('*').ilike('email', cleanEmail).limit(1);
          if (pByEmail?.error) cloudErrors.push(`profiles: ${pByEmail.error.message || pByEmail.error.code}`);
          else addProfRows(pByEmail?.data);
        }

        const ussList = [];
        const seenUssIds = new Set();
        const addUssRows = (rows) => {
          (Array.isArray(rows) ? rows : []).forEach((r) => {
            if (!r || !r.user_id || seenUssIds.has(r.user_id)) return;
            if (authUid && String(r.user_id) !== authUid) return;
            seenUssIds.add(r.user_id);
            ussList.push(r);
          });
        };
        if (inlineUssRow && (!authUid || String(inlineUssRow.user_id) === authUid)) {
          addUssRows([inlineUssRow]);
        } else if (authUid) {
          const uById = await supabase.from(TABLES.userSyncState).select('*').eq('user_id', authUid).limit(1);
          if (uById?.error) cloudErrors.push(`user_sync_state: ${uById.error.message || uById.error.code}`);
          else addUssRows(uById?.data);
        } else if (cleanEmail) {
          const uByEmail = await supabase.from(TABLES.userSyncState).select('*').ilike('email', cleanEmail).limit(1);
          if (uByEmail?.error) cloudErrors.push(`user_sync_state: ${uByEmail.error.message || uByEmail.error.code}`);
          else addUssRows(uByEmail?.data);
        }

        const scoreRow = (r) => {
          if (!r || typeof r !== 'object') return -1;
          const cs =
            safeParseJsonObject(r.study_state?.canonicalSync) ||
            safeParseJsonObject(r.prefs_json?.canonicalSync) ||
            safeParseJsonObject(r.preferences?.canonicalSync) ||
            {};
          const rxp = Math.max(
            Number(r.xp_total) || 0,
            Number(r.xp) || 0,
            Number(r.season_xp) || 0,
            Number(cs.xp) || 0,
            Number(cs.season_xp) || 0
          );
          const rst = Math.max(Number(r.streak_days) || 0, Number(r.streak) || 0, Number(cs.streak) || 0);
          const idMatch = authUid && (r.user_id === authUid || r.id === authUid) ? 0.5 : 0;
          return rxp * 1000 + rst * 10 + idMatch;
        };
        const prof = profList.length ? [...profList].sort((a, b) => scoreRow(b) - scoreRow(a))[0] : null;
        const uss = ussList.length ? [...ussList].sort((a, b) => scoreRow(b) - scoreRow(a))[0] : null;
        const effectiveUid = authUid || prof?.id || uss?.user_id || userId;

        const [mRes, aiChatRes, legacyChatRes, qbRes, subRes, upRes, libRes] = await Promise.all([
          queryOptionalTable(TABLES.mountain, () => supabase.from(TABLES.mountain).select('*').eq('user_id', effectiveUid)),
          queryOptionalTable(TABLES.aiChatSessions, () => supabase.from(TABLES.aiChatSessions).select('*').eq('user_id', effectiveUid).order('updated_at', { ascending: false }).limit(30)),
          queryOptionalTable(TABLES.chatSessions, () => supabase.from(TABLES.chatSessions).select('*').eq('user_id', effectiveUid).order('updated_at', { ascending: false }).limit(30)),
          queryOptionalTable(TABLES.userQuestionAttempts, () => supabase.from(TABLES.userQuestionAttempts).select('*').eq('user_id', effectiveUid).limit(2000)),
          queryOptionalTable(TABLES.subchapterResults, () => supabase.from(TABLES.subchapterResults).select('*').eq('user_id', effectiveUid).limit(300)),
          queryOptionalTable(TABLES.userProgress, () => supabase.from(TABLES.userProgress).select('*').eq('user_id', effectiveUid).limit(1)),
          queryOptionalTable(TABLES.userLearningLibrary, () => supabase.from(TABLES.userLearningLibrary).select('*').eq('user_id', effectiveUid).limit(1)),
        ]);

        const mRows = mRes?.data || [];
        const chatRows = [
          ...(Array.isArray(aiChatRes?.data) ? aiChatRes.data : []),
          ...(Array.isArray(legacyChatRes?.data) ? legacyChatRes.data : []),
        ];
        const qbRows = qbRes?.data || [];
        const subResRows = subRes?.data || [];
        const upRow = upRes?.data?.[0] || null;
        const ullRow = libRes?.data?.[0] || null;

        if (!prof && !uss) {
          const curSeasonXp = Number(stateRef.current?.season?.seasonXp ?? stateRef.current?.user?.seasonXp ?? stateRef.current?.user?.xp) || 0;
          const curLeagueMeta = getTierBySeasonXp(curSeasonXp);
          if (cloudErrors.length) {
            const errTxt = cloudErrors[0];
            console.warn('[EkoPuncak Mobile Sync] Pull gagal:', errTxt);
            setSyncOnline(false);
            lastSyncMetaRef.current = {
              ok: false,
              xp: Number(stateRef.current?.user?.xp) || 0,
              seasonXp: curSeasonXp,
              streak: Number(stateRef.current?.user?.streak) || 0,
              leagueId: curLeagueMeta.id,
              leagueName: curLeagueMeta.name,
              conqueredCount: 0,
              error: errTxt,
            };
          } else {
            hasHydratedRef.current = true;
            setCloudHydrated(true);
            const curXp = Number(stateRef.current?.user?.xp) || 0;
            lastSyncMetaRef.current = {
              ok: true,
              xp: curXp,
              seasonXp: curSeasonXp,
              streak: Number(stateRef.current?.user?.streak) || 0,
              leagueId: curLeagueMeta.id,
              leagueName: curLeagueMeta.name,
              conqueredCount: 0,
              error: null,
            };
          }
          if (seedFallback) {
            const seedWithLockedPrefs = {
              ...seedFallback,
              prefs: applyDevicePrefsOverStatePrefs(seedFallback.prefs, lockedDevicePrefs),
            };
            const normalizedSeed = finalizeProgressDraft(seedWithLockedPrefs, { recordActivity: false });
            stateRef.current = normalizedSeed;
            setState(normalizedSeed);
            await saveLocalState(normalizedSeed);
            return normalizedSeed;
          }
          return stateRef.current;
        }

        const profSafe = prof || {};
        const cloudPrefsCol = safeParseJsonObject(profSafe.preferences) || {};
        const prefs = {
          ...(safeParseJsonObject(profSafe.prefs_json) || {}),
          ...cloudPrefsCol,
        };
        const csFromPrefs = safeParseJsonObject(prefs.canonicalSync) || {};
        const ussStudyObj = safeParseJsonObject(uss?.study_state) || {};
        const csFromUss = safeParseJsonObject(ussStudyObj.canonicalSync) || {};
        const ussAvCfg = safeParseJsonObject(uss?.avatar_config) || {};
        const avMeta = {
          ...(prefs.avatar && typeof prefs.avatar === 'object' ? prefs.avatar : {}),
          ...(profSafe.avatar_meta && typeof profSafe.avatar_meta === 'object' ? profSafe.avatar_meta : {}),
          ...(ussAvCfg && Object.keys(ussAvCfg).length ? { avatarConfig: { ...(profSafe.avatar_meta?.avatarConfig || {}), ...ussAvCfg } } : {}),
        };

        const cloudName = profSafe.full_name || uss?.full_name || profSafe.username || seedFallback?.user?.name || 'Pendaki';
        const resolvedAvImg =
          uss?.avatar_url ||
          profSafe.avatar_url ||
          profSafe.avatar_image ||
          avMeta.avatarUrl ||
          avMeta.avatarImage ||
          ussAvCfg.uploadDataUrl ||
          avMeta.avatarConfig?.uploadDataUrl ||
          '';
        const mergedRawAvCfg = {
          ...(avMeta.avatarConfig && typeof avMeta.avatarConfig === 'object' ? avMeta.avatarConfig : {}),
          ...(profSafe.avatar_config && typeof profSafe.avatar_config === 'object' ? profSafe.avatar_config : {}),
          ...(ussAvCfg && typeof ussAvCfg === 'object' ? ussAvCfg : {}),
        };
        const unionCosmetics = Array.from(
          new Set([
            ...(Array.isArray(profSafe.avatar_config?.unlocked_cosmetics) ? profSafe.avatar_config.unlocked_cosmetics : []),
            ...(Array.isArray(ussAvCfg?.unlocked_cosmetics) ? ussAvCfg.unlocked_cosmetics : []),
            ...(Array.isArray(stateRef.current?.user?.avatarConfig?.unlocked_cosmetics)
              ? stateRef.current.user.avatarConfig.unlocked_cosmetics
              : []),
          ])
        );
        if (unionCosmetics.length) mergedRawAvCfg.unlocked_cosmetics = unionCosmetics;

        const avCfg = normalizeAvatarConfig({
          name: cloudName,
          email: profSafe.email || uss?.email || cleanEmail,
          avatarType: ussAvCfg.type || ussAvCfg.avatarType || profSafe.avatar_config?.type || avMeta.avatarConfig?.type || avMeta.avatarType || (resolvedAvImg ? 'upload' : undefined),
          avatarInitials: ussAvCfg.avatarInitials || ussAvCfg.initials || profSafe.avatar_config?.initials || avMeta.avatarInitials || profSafe.avatar_initials,
          avatarColor: ussAvCfg.avatarColor || ussAvCfg.initialColor || profSafe.avatar_config?.initialColor || avMeta.avatarColor,
          avatarUrl: resolvedAvImg,
          avatarImage: resolvedAvImg,
          avatarConfig: Object.keys(mergedRawAvCfg).length ? mergedRawAvCfg : null,
        });

        /* Hitung nextState secara SINKRON dari stateRef.current — isolasi KETAT berdasarkan user.id! */
        const prev = stateRef.current;
        const sameUserPrev = isStateOwnedByUser(prev, effectiveUid) ? prev : null;
        const safeSeed = isStateOwnedByUser(seedFallback, effectiveUid) ? seedFallback : null;
        const base = sameUserPrev || safeSeed || createZeroState({ id: effectiveUid, name: cloudName, email: profSafe.email || uss?.email || cleanEmail });

        const nextMountain = { ...base.mountain };
        if (Array.isArray(mRows)) {
          mRows.forEach((mr) => {
            if (mr.trail_id && nextMountain[mr.trail_id]) {
              nextMountain[mr.trail_id] = {
                ...nextMountain[mr.trail_id],
                pos: Math.max(nextMountain[mr.trail_id].pos || 0, Number(mr.best_pos ?? mr.current_pos) || 0),
                attempts: Math.max(nextMountain[mr.trail_id].attempts || 0, Number(mr.attempts) || 0),
                summits: mr.summit_reached ? Math.max(1, nextMountain[mr.trail_id].summits || 1) : (nextMountain[mr.trail_id].summits || 0),
                best: mr.best_time_sec ? mr.best_time_sec * 1000 : (nextMountain[mr.trail_id].best || null),
              };
            }
          });
        }
        ussList.forEach((ussItem) => {
          const ussPos = safeParseJsonObject(ussItem?.completed_pos) || safeParseJsonObject(ussItem?.mountain_state);
          if (ussPos && typeof ussPos === 'object') {
            Object.entries(ussPos).forEach(([tid, mr]) => {
              if (mr && nextMountain[tid]) {
                nextMountain[tid] = {
                  ...nextMountain[tid],
                  pos: Math.max(nextMountain[tid].pos || 0, Number(mr.pos ?? mr.current_pos ?? mr.best_pos) || 0),
                  attempts: Math.max(nextMountain[tid].attempts || 0, Number(mr.attempts) || 0),
                  summits: Math.max(nextMountain[tid].summits || 0, Number(mr.summits) || 0),
                  correct: Math.max(nextMountain[tid].correct || 0, Number(mr.correct) || 0),
                  wrong: Math.max(nextMountain[tid].wrong || 0, Number(mr.wrong) || 0),
                  best: mr.best && (!nextMountain[tid].best || Number(mr.best) < nextMountain[tid].best)
                    ? Number(mr.best)
                    : nextMountain[tid].best,
                };
              }
            });
          }
        });

        /* Resolve progres tertinggi yang sah antara public.profiles, public.user_sync_state, completed_posts & fallback gunung legacy */
        const cloudSnap = resolveHighestCloudSnapshot({
          profList,
          ussList,
          mountainRows: mRows,
          userProgressRow: upRow,
          localBase: { ...base, mountain: nextMountain },
        });
        const cloudXP = cloudSnap.cloudXP;
        const cloudStreak = cloudSnap.cloudStreak;
        const remoteExpMerged = cloudSnap.remoteExpMerged;

        let remoteQbBag = {};
        if (prefs.qbAttempts && typeof prefs.qbAttempts === 'object') {
          remoteQbBag = mergeQuestionAttempts(remoteQbBag, prefs.qbAttempts);
        }
        ussList.forEach((ussItem) => {
          if (ussItem?.question_attempts && typeof ussItem.question_attempts === 'object') {
            remoteQbBag = mergeQuestionAttempts(remoteQbBag, ussItem.question_attempts);
          }
        });
        if (Array.isArray(qbRows) && qbRows.length) {
          const qbFromTable = {};
          qbRows.forEach((r) => {
            if (!r || !r.subchapter_code || !r.question_index) return;
            const sc = r.subchapter_code;
            if (!qbFromTable[sc]) qbFromTable[sc] = {};
            qbFromTable[sc][String(r.question_index)] = {
              selected: Number(r.selected_option),
              isCorrect: Boolean(r.is_correct),
              flagged: Boolean(r.flagged),
              xpAwarded: Boolean(r.is_correct),
              mode: r.mode || 'latihan',
              ts: r.attempted_at ? Date.parse(r.attempted_at) : Date.now(),
            };
          });
          remoteQbBag = mergeQuestionAttempts(remoteQbBag, qbFromTable);
        }
        const mergedQb = mergeQuestionAttempts(base.questionAttempts, remoteQbBag);

        const mergedSubRes = { ...(base.subchapterResults || {}) };
        const mergeOneSubRes = (subCode, inc) => {
          if (!subCode || !inc || typeof inc !== 'object') return;
          const prevR = mergedSubRes[subCode];
          const incTs = Number(inc.ts || (inc.completedAt ? Date.parse(inc.completedAt) : 0)) || 0;
          const prevTs = Number(prevR?.ts || (prevR?.completedAt ? Date.parse(prevR.completedAt) : 0)) || 0;
          const bestScore = Math.max(Number(prevR?.bestScorePercent) || 0, Number(inc.bestScorePercent ?? inc.scorePercent) || 0);
          if (!prevR || incTs >= prevTs) {
            mergedSubRes[subCode] = {
              subchapterCode: subCode,
              packageCode: inc.packageCode || prevR?.packageCode || '',
              grade: Number(inc.grade) || Number(profSafe.grade || uss?.grade) || base.grade,
              mode: inc.mode || 'latihan',
              totalQuestions: Number(inc.totalQuestions) || 0,
              correctCount: Number(inc.correctCount) || 0,
              wrongCount: Number(inc.wrongCount) || 0,
              unansweredCount: Number(inc.unansweredCount) || 0,
              scorePercent: Number(inc.scorePercent) || 0,
              bestScorePercent: bestScore,
              xpEarned: Number(inc.xpEarned) || 0,
              durationSec: Number(inc.durationSec) || 0,
              completedAt: inc.completedAt || new Date(incTs || Date.now()).toISOString(),
              ts: incTs || Date.now(),
            };
          } else {
            mergedSubRes[subCode] = { ...prevR, bestScorePercent: bestScore };
          }
        };
        if (prefs.qbResults && typeof prefs.qbResults === 'object') {
          Object.entries(prefs.qbResults).forEach(([sc, entry]) => mergeOneSubRes(sc, entry));
        }
        ussList.forEach((ussItem) => {
          if (ussItem?.subchapter_results && typeof ussItem.subchapter_results === 'object') {
            Object.entries(ussItem.subchapter_results).forEach(([sc, entry]) => mergeOneSubRes(sc, entry));
          }
        });
        if (Array.isArray(subResRows)) {
          subResRows.forEach((row) => {
            if (!row || !row.subchapter_code) return;
            mergeOneSubRes(row.subchapter_code, {
              packageCode: row.package_code || '',
              grade: Number(row.grade_level) || Number(profSafe.grade || uss?.grade) || base.grade,
              mode: row.mode || 'latihan',
              totalQuestions: Number(row.total_questions) || 0,
              correctCount: Number(row.correct_count) || 0,
              wrongCount: Number(row.wrong_count) || 0,
              unansweredCount: Number(row.unanswered_count) || 0,
              scorePercent: Number(row.score_percent) || 0,
              bestScorePercent: Number(row.best_score_percent ?? row.score_percent) || 0,
              xpEarned: Number(row.xp_earned) || 0,
              durationSec: Number(row.duration_sec) || 0,
              completedAt: row.completed_at || row.updated_at || new Date().toISOString(),
              ts: row.completed_at ? Date.parse(row.completed_at) : Date.now(),
            });
          });
        }

        const lib = prefs.learningLib && typeof prefs.learningLib === 'object' ? prefs.learningLib : {};
        const ussMissions = uss?.daily_missions && typeof uss.daily_missions === 'object' ? uss.daily_missions : {};
        const ussStudy = uss?.study_state && typeof uss.study_state === 'object' ? uss.study_state : {};
        const nextBadges = Array.from(
          new Set([
            ...(base.badges || []),
            ...(Array.isArray(lib.badges) ? lib.badges : []),
            ...(Array.isArray(ullRow?.unlocked_badges) ? ullRow.unlocked_badges : []),
            ...ussList.flatMap((r) => (Array.isArray(r?.unlocked_badges) ? r.unlocked_badges : [])),
          ])
        );
        const ullCh = ullRow?.challenge_records && typeof ullRow.challenge_records === 'object' ? ullRow.challenge_records : {};
        const ussCh = ussMissions.challenges && typeof ussMissions.challenges === 'object' ? ussMissions.challenges : {};
        const nextChallenges = {
          speedrunBest: { 10: 0, 11: 0, 12: 0, ...(base.challenges?.speedrunBest || {}), ...(lib.challenges?.speedrunBest || {}), ...(ullCh.speedrunBest || {}), ...(ussCh.speedrunBest || {}) },
          suddenDeathBest: { 10: 0, 11: 0, 12: 0, ...(base.challenges?.suddenDeathBest || {}), ...(lib.challenges?.suddenDeathBest || {}), ...(ullCh.suddenDeathBest || {}), ...(ussCh.suddenDeathBest || {}) },
          bossCleared: { ...(base.challenges?.bossCleared || {}), ...(lib.challenges?.bossCleared || {}), ...(ullCh.bossCleared || {}), ...(ussCh.bossCleared || {}) },
        };

        const ussPrefs = safeParseJsonObject(uss?.preferences) || {};
        // Merge preferensi level akun dari cloud, LALU KUNCI penuh 6 preferensi perangkat lokal
        // (Tema, Pengingat Belajar, Bahasa, Ukuran Teks, Kurangi Gerakan, SFX/BGM) agar TIDAK PERNAH tertimpa cloud/Desktop.
        const rawAccountPrefs = {
          ...(base.prefs || {}),
          ...prefs,
          ...cloudPrefsCol,
          ...ussPrefs,
          privacy: {
            ...(base.prefs?.privacy || {}),
            ...(prefs.privacy || {}),
            ...(cloudPrefsCol.privacy || {}),
            ...(ussPrefs.privacy || {}),
          },
        };
        const mergedPrefs = applyDevicePrefsOverStatePrefs(rawAccountPrefs, lockedDevicePrefs);
        delete mergedPrefs.avatar;
        delete mergedPrefs.qbAttempts;
        delete mergedPrefs.qbResults;
        delete mergedPrefs.learningLib;
        delete mergedPrefs.activeDates;
        delete mergedPrefs.counters;
        delete mergedPrefs.unifiedSnapshot;
        delete mergedPrefs.leagueTier;
        delete mergedPrefs.badgesCount;
        delete mergedPrefs.canonicalSync;
        delete mergedPrefs.lastActiveDate;
        delete mergedPrefs.season;

        const mergedActiveDates = Array.from(
          new Set([
            ...normalizeActiveDates(base),
            ...(Array.isArray(prefs.activeDates) ? prefs.activeDates : []),
            ...(Array.isArray(profSafe.active_dates) ? profSafe.active_dates : []),
            ...(Array.isArray(csFromPrefs.active_dates) ? csFromPrefs.active_dates : []),
            ...(Array.isArray(csFromUss.active_dates) ? csFromUss.active_dates : []),
            ...profList.flatMap((r) => (Array.isArray(r?.active_dates) ? r.active_dates : [])),
            ...ussList.flatMap((r) => [
              ...(Array.isArray(r?.active_dates) ? r.active_dates : []),
              ...(Array.isArray(r?.study_state?.canonicalSync?.active_dates) ? r.study_state.canonicalSync.active_dates : []),
            ]),
            ...(Array.isArray(upRow?.active_dates) ? upRow.active_dates : []),
          ])
        ).sort();

        const mergedChapters = {
          ...(base.chapters || {}),
          ...(upRow?.chapters_json && typeof upRow.chapters_json === 'object' ? upRow.chapters_json : {}),
          ...(uss?.chapter_quiz_scores && typeof uss.chapter_quiz_scores === 'object' ? uss.chapter_quiz_scores : {}),
        };

        const mergedVideos = Array.from(
          new Set([
            ...(Array.isArray(base.videosWatched) ? base.videosWatched : []),
            ...(Array.isArray(profSafe.completed_modules) ? profSafe.completed_modules : []),
            ...(Array.isArray(upRow?.videos_watched) ? upRow.videos_watched : []),
            ...ussList.flatMap((r) => (Array.isArray(r?.completed_videos) ? r.completed_videos : [])),
          ])
        );

        const mergedPdfs = Array.from(
          new Set([
            ...(Array.isArray(base.pdfsRead) ? base.pdfsRead : []),
            ...(Array.isArray(lib.pdfsRead) ? lib.pdfsRead : []),
            ...(Array.isArray(upRow?.pdfs_read) ? upRow.pdfs_read : []),
            ...(Array.isArray(ullRow?.pdfs_read) ? ullRow.pdfs_read : []),
            ...ussList.flatMap((r) => [
              ...(Array.isArray(r?.completed_pdfs) ? r.completed_pdfs : []),
              ...(Array.isArray(r?.read_pdf_ids) ? r.read_pdf_ids : []),
              ...(Array.isArray(r?.study_state?.read_pdf_ids) ? r.study_state.read_pdf_ids : []),
            ]),
          ])
        );

        const remoteClaimedQuests = mergeClaimedQuests(
          mergeClaimedQuests(lib.claimedQuests, upRow?.claimed_quests),
          mergeClaimedQuests(
            mergeClaimedQuests(ullRow?.claimed_quests, ussMissions.claimedQuests),
            mergeClaimedQuests(csFromUss.claimed_quests, csFromPrefs.claimed_quests)
          )
        );
        const mergedClaimedQuests = mergeClaimedQuests(base.claimedQuests, remoteClaimedQuests);

        const todayWibNow = todayKey();
        const remoteCountersDay =
          String(
            ussMissions.counters?.day ||
            csFromUss.daily_xp_date ||
            upRow?.counters_json?.day ||
            prefs.counters?.day ||
            csFromPrefs.daily_xp_date ||
            ''
          ).trim().slice(0, 10);
        const remoteXpHistory = mergeXpHistory(
          mergeXpHistory(prefs.counters?.xpHistory, upRow?.counters_json?.xpHistory),
          mergeXpHistory(
            mergeXpHistory(ussMissions.counters?.xpHistory, csFromUss.xp_history),
            csFromPrefs.xp_history
          )
        );
        const remoteDailyIsToday = !remoteCountersDay || remoteCountersDay === todayWibNow;
        const cloudDailyXp = remoteDailyIsToday
          ? Math.max(
              0,
              Number(uss?.xp_today) || 0,
              Number(csFromUss.daily_xp) || 0,
              Number(csFromPrefs.daily_xp) || 0,
              ...ussList.map((r) => Math.max(Number(r?.xp_today) || 0, Number(r?.study_state?.canonicalSync?.daily_xp) || 0))
            )
          : 0;
        const remoteCountersSeed = {
          ...(prefs.counters && typeof prefs.counters === 'object' ? prefs.counters : {}),
          ...(upRow?.counters_json && typeof upRow.counters_json === 'object' ? upRow.counters_json : {}),
          ...(ussMissions.counters && typeof ussMissions.counters === 'object' ? ussMissions.counters : {}),
          xpHistory: remoteXpHistory,
        };
        const mergedCounters = mergeDailyCounters(base.counters, remoteCountersSeed, todayWibNow, cloudDailyXp);

        const mergedCore = mergeSyncState(
          {
            xp: Math.max(Number(base?.user?.xp) || 0, Number(base?.user?.xp_total) || 0),
            season_xp: Number(base?.season?.seasonXp ?? base?.user?.seasonXp ?? base?.user?.season_xp) || 0,
            current_season_id: base?.season?.currentId || base?.user?.currentSeasonId || '',
            daily_xp: Number(base?.counters?.xpToday) || 0,
            daily_xp_date: base?.counters?.day || todayWibNow,
            xp_history: base.counters?.xpHistory || {},
            streak: Math.max(Number(base?.user?.streak) || 0, Number(base?.user?.streak_days) || 0),
            last_active_date: base?.user?.last_active_date || base?.user?.lastActive || null,
            active_dates: normalizeActiveDates(base),
            mountain_expedition_progress: base.mountainExpeditionProgress,
            completed_posts: [],
            seen_question_ids: Array.isArray(base.seenQuestionIds) ? base.seenQuestionIds : [],
            read_pdf_ids: mergedPdfs,
            completed_videos: mergedVideos,
            badges: nextBadges,
          },
          {
            xp: cloudXP,
            daily_xp: cloudDailyXp,
            daily_xp_date: remoteCountersDay || todayWibNow,
            xp_history: remoteXpHistory,
            streak: cloudStreak,
            last_active_date: csFromUss.last_active_date || csFromPrefs.last_active_date || prefs.lastActiveDate || null,
            active_dates: mergedActiveDates,
            mountain_expedition_progress: remoteExpMerged,
            completed_posts: cloudSnap.completedPostTokens,
            seen_question_ids: [
              ...(Array.isArray(lib.seenQuestionIds) ? lib.seenQuestionIds : []),
              ...(Array.isArray(ussStudy.seenQuestionIds) ? ussStudy.seenQuestionIds : []),
              ...(Array.isArray(uss?.seen_question_ids) ? uss.seen_question_ids : []),
              ...(Array.isArray(csFromUss.seen_question_ids) ? csFromUss.seen_question_ids : []),
              ...(Array.isArray(csFromPrefs.seen_question_ids) ? csFromPrefs.seen_question_ids : []),
            ],
            read_pdf_ids: [
              ...(Array.isArray(csFromUss.read_pdf_ids) ? csFromUss.read_pdf_ids : []),
              ...(Array.isArray(csFromPrefs.read_pdf_ids) ? csFromPrefs.read_pdf_ids : []),
            ],
            completed_videos: [
              ...(Array.isArray(csFromUss.completed_videos) ? csFromUss.completed_videos : []),
              ...(Array.isArray(csFromPrefs.completed_videos) ? csFromPrefs.completed_videos : []),
            ],
            badges: [
              ...(Array.isArray(csFromUss.badges) ? csFromUss.badges : []),
              ...(Array.isArray(csFromPrefs.badges) ? csFromPrefs.badges : []),
            ],
          }
        );

        const mergedGrade = resolveAuthoritativeGrade({
          profile: profSafe,
          userSyncState: uss,
          userProgress: upRow,
          authUser: authSessionRef.current?.authUser || null,
          fallbackState: base,
          defaultGrade: parseValidGrade(base?.user?.kelas ?? base?.grade) || 11,
        });
        const finalXP = Math.max(mergedCore.xp, cloudSnap.finalXP);
        const finalPhotoUrl = avCfg.type === 'upload' ? avCfg.uploadDataUrl : resolvedAvImg;
        mergedCounters.xpHistory = mergeXpHistory(mergedCounters.xpHistory, mergedCore.xp_history);
        if (mergedCore.daily_xp > 0 && (!mergedCounters.day || mergedCounters.day === todayWibNow)) {
          mergedCounters.day = todayWibNow;
          mergedCounters.xpToday = Math.max(Number(mergedCounters.xpToday) || 0, mergedCore.daily_xp);
          mergedCounters.xpHistory[todayWibNow] = Math.max(
            Number(mergedCounters.xpHistory[todayWibNow]) || 0,
            mergedCounters.xpToday
          );
        }

        // Merge Season XP, current_season_id, and season_history from cloudSnap (termasuk pemulihan Season 1 jika season_xp=0)
        const maxCloudSameSeasonXp = cloudSnap.maxCloudSameSeasonXp;
        const nextSeasonDraft = cloudSnap.nextSeasonDraft;

        const rawNextState = {
          ...base,
          season: nextSeasonDraft,
          prefs: mergedPrefs,
          grade: mergedGrade,
          chapters: mergedChapters,
          videosWatched: mergedCore.completed_videos,
          videoBookmarks: Array.from(
            new Set([
              ...(Array.isArray(base.videoBookmarks) ? base.videoBookmarks : []),
              ...(Array.isArray(lib.videoBookmarks) ? lib.videoBookmarks : []),
              ...(Array.isArray(ullRow?.video_bookmarks) ? ullRow.video_bookmarks : []),
              ...(Array.isArray(ussStudy.videoBookmarks) ? ussStudy.videoBookmarks : []),
            ])
          ),
          videoNotes: {
            ...(base.videoNotes || {}),
            ...(lib.videoNotes && typeof lib.videoNotes === 'object' ? lib.videoNotes : {}),
            ...(ullRow?.video_notes && typeof ullRow.video_notes === 'object' ? ullRow.video_notes : {}),
            ...(ussStudy.videoNotes && typeof ussStudy.videoNotes === 'object' ? ussStudy.videoNotes : {}),
          },
          pdfsRead: mergedCore.read_pdf_ids,
          claimedQuests: mergedClaimedQuests,
          challenges: nextChallenges,
          badges: mergedCore.badges,
          mountain: nextMountain,
          mountainExpeditionProgress: mergedCore.mountain_expedition_progress,
          seenQuestionIds: mergedCore.seen_question_ids,
          counters: mergedCounters,
          questionAttempts: mergedQb,
          subchapterResults: mergedSubRes,
          user: {
            ...base.user,
            id: effectiveUid,
            name: cloudName,
            email: verifiedAuthEmail || profSafe.email || uss?.email || base.user.email || cleanEmail,
            school: profSafe.school || uss?.school || base.user.school || '',
            profileCompleted:
              typeof profSafe.profile_completed === 'boolean'
                ? profSafe.profile_completed
                : Boolean(base.user?.profileCompleted === true),
            kelas: mergedGrade,
            xp: finalXP,
            xp_total: finalXP,
            leagueTier: mergedCore.league,
            streak: mergedCore.streak,
            active_dates: mergedCore.active_dates,
            lastActive: mergedCore.last_active_date,
            last_active_date: mergedCore.last_active_date,
            dailyTarget:
              Number(
                profSafe.daily_target ||
                  mergedPrefs.daily_xp_target ||
                  mergedPrefs.onboarding?.dailyXpTarget ||
                  mergedPrefs.onboarding?.dailyTarget
              ) || base.user.dailyTarget,
            passingTarget: Number(profSafe.passing_target) || base.user.passingTarget,
            motto: profSafe.motto || base.user.motto,
            avatarType: avCfg.type,
            avatarInitials: avCfg.initials,
            avatarColor: avCfg.initialColor,
            avatarUrl: finalPhotoUrl,
            avatar_url: finalPhotoUrl,
            avatarImage: finalPhotoUrl,
            avatar_image: finalPhotoUrl,
            avatarConfig: avCfg,
            role:
              profSafe.role === 'teacher' || prefs?.teacherMeta?.role === 'teacher'
                ? 'teacher'
                : (base.user?.role === 'teacher' ? 'teacher' : 'student'),
            nuptk: profSafe.nuptk || prefs?.teacherMeta?.nuptk || base.user?.nuptk || '',
            nip: profSafe.nip || prefs?.teacherMeta?.nip || base.user?.nip || '',
            schoolName: profSafe.school_name || profSafe.school || prefs?.teacherMeta?.schoolName || base.user?.schoolName || base.user?.school || '',
            subjectFocus: profSafe.subject_focus || prefs?.teacherMeta?.subjectFocus || base.user?.subjectFocus || 'Ekonomi SMA',
            teacherAvatarBg:
              (profSafe.teacher_avatar_bg || prefs?.teacherMeta?.teacherAvatarBg || base.user?.teacherAvatarBg) === 'red'
                ? 'red'
                : 'blue',
            teacher_avatar_bg:
              (profSafe.teacher_avatar_bg || prefs?.teacherMeta?.teacherAvatarBg || base.user?.teacherAvatarBg) === 'red'
                ? 'red'
                : 'blue',
            verificationStatus:
              (profSafe.verification_status || prefs?.teacherMeta?.verificationStatus || base.user?.verificationStatus) === 'verified'
                ? 'verified'
                : 'pending',
            verification_status:
              (profSafe.verification_status || prefs?.teacherMeta?.verificationStatus || base.user?.verificationStatus) === 'verified'
                ? 'verified'
                : 'pending',
            verificationMethod:
              profSafe.verification_method ?? prefs?.teacherMeta?.verificationMethod ?? base.user?.verificationMethod ?? null,
            verification_method:
              profSafe.verification_method ?? prefs?.teacherMeta?.verificationMethod ?? base.user?.verificationMethod ?? null,
            teacherAsnType:
              profSafe.teacher_asn_type ?? prefs?.teacherMeta?.teacherAsnType ?? base.user?.teacherAsnType ?? null,
            teacher_asn_type:
              profSafe.teacher_asn_type ?? prefs?.teacherMeta?.teacherAsnType ?? base.user?.teacherAsnType ?? null,
          },
        };
        const rollPreview = evaluateSeasonRollover(rawNextState);
        const seasonChangedByCloud = Boolean(rollPreview?.changed);
        const cosPreview = reconcileCosmetics(rawNextState);
        const cosmeticsReconciled = Boolean(cosPreview?.changed);
        const nextState = finalizeProgressDraft(rawNextState, { recordActivity: false });
        const prevDigest = sameUserPrev ? computeProgressDigest(sameUserPrev) : '';
        const nextDigest = computeProgressDigest(nextState);
        const stateActuallyChanged = !sameUserPrev || !hasHydratedRef.current || prevDigest !== nextDigest;

        if (stateActuallyChanged) {
          stateRef.current = nextState;
          setState(nextState);
          await saveLocalState(nextState);
        }
        lastSyncedDigestRef.current = nextDigest;

        if (verifiedAuthEmail && effectiveUid) {
          const profEm = String(profSafe.email || '').trim().toLowerCase();
          const ussEm = String(uss?.email || '').trim().toLowerCase();
          if ((prof && profEm !== verifiedAuthEmail) || (uss && ussEm !== verifiedAuthEmail)) {
            const nowIso = new Date().toISOString();
            supabase
              .from(TABLES.profiles)
              .update({ email: verifiedAuthEmail, updated_at: nowIso })
              .eq('id', effectiveUid)
              .then(() => {})
              .catch(() => {});
            supabase
              .from(TABLES.userSyncState)
              .update({ email: verifiedAuthEmail, updated_at: nowIso })
              .eq('user_id', effectiveUid)
              .then(() => {})
              .catch(() => {});
          }
        }

        /* Merge chat sessions from ai_chat_sessions + legacy chat_sessions + prefs_json compat */
        const remoteChats = [
          ...chatRows,
          ...(Array.isArray(prefs.chatSessions) ? prefs.chatSessions : []),
        ];
        if (remoteChats.length) {
          const prevList = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
          let merged = dedupeEmptyChatSessions(mergeChatLists(prevList, remoteChats), activeChatIdRef.current);
          const hasRealRemote = merged.some(
            (c) => Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user')
          );
          if (hasRealRemote) {
            const remoteIds = new Set(remoteChats.map((r) => String(r.id)));
            merged = merged.filter((c) => {
              const hasU = Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user');
              return hasU || remoteIds.has(String(c.id));
            });
          }
          const migMeta = {
            firstName: getPreferredFirstName(nextState.user?.name, nextState.user?.role === 'teacher' ? 'Pendidik' : 'Pendaki'),
            grade: Number(nextState.user?.kelas || nextState.grade) || 11,
            isTeacher: nextState.user?.role === 'teacher',
          };
          merged = migrateLegacyTutorSessions(merged, migMeta).sessions;
          chatSessionsRef.current = merged;
          setChatSessions(merged);
          AsyncStorage.setItem(userChatKey(effectiveUid), JSON.stringify(merged)).catch(() => {});

          const firstWithUserMsg = merged.find(
            (c) => Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user')
          );
          const preferredActiveId = firstWithUserMsg?.id || merged[0]?.id || null;
          if (preferredActiveId) {
            const curId = activeChatIdRef.current;
            const curSess = merged.find((c) => String(c.id) === String(curId));
            const curHasUserMsg = Boolean(
              curSess && Array.isArray(curSess.messages) && curSess.messages.some((m) => m && m.role === 'user')
            );
            if (!curSess || !curHasUserMsg) {
              activeChatIdRef.current = preferredActiveId;
              setActiveChatId(preferredActiveId);
            }
          }
        }
        hasHydratedRef.current = true;
        setCloudHydrated(true);
        setSyncOnline(true);

        const conqueredCount = Object.values(nextState.mountainExpeditionProgress?.mountains || {}).filter(
          (m) => Number(m?.stars) >= 1
        ).length;
        const resolvedSeasonXp = Math.max(0, Number(nextState.season?.seasonXp ?? nextState.user?.seasonXp) || 0);
        const resolvedLeague = getTierBySeasonXp(resolvedSeasonXp);
        const prevObs = maxObservedCloudProgressRef.current;
        maxObservedCloudProgressRef.current = {
          uid: effectiveUid,
          xp: Math.max(prevObs?.uid === effectiveUid ? prevObs.xp : 0, cloudXP, Number(nextState.user?.xp) || 0),
          seasonXp: Math.max(prevObs?.uid === effectiveUid ? prevObs.seasonXp : 0, Math.max(0, maxCloudSameSeasonXp), resolvedSeasonXp),
          mountainCount: Math.max(prevObs?.uid === effectiveUid ? prevObs.mountainCount : 0, conqueredCount, Object.keys(remoteExpMerged?.mountains || {}).length),
        };
        lastSyncMetaRef.current = {
          ok: true,
          xp: Number(nextState.user?.xp) || 0,
          seasonXp: resolvedSeasonXp,
          streak: Number(nextState.user?.streak) || 0,
          leagueId: resolvedLeague.id,
          leagueName: resolvedLeague.name,
          conqueredCount,
          error: null,
        };

        /* Auto-heal & Auto-sync anti-echo:
           Hanya push balik ke cloud jika profil belum lengkap, terjadi rollover/reconcile,
           atau progres lokal benar-benar lebih maju daripada snapshot cloud (bukan echo realtime!). */
        const mergedXp = Number(nextState.user?.xp) || 0;
        const mergedStreak = Number(nextState.user?.streak) || 0;
        const mergedMtnCnt = Object.keys(nextState.mountainExpeditionProgress?.mountains || {}).length;
        const remoteMtnCnt = Object.keys(remoteExpMerged?.mountains || {}).length;
        const mergedStepCnt = countExpeditionChapterSteps(nextState.mountainExpeditionProgress);
        const remoteStepCnt = countExpeditionChapterSteps(remoteExpMerged);
        const countQa = (bag) => Object.values(bag || {}).reduce((acc, m) => acc + Object.keys(m || {}).length, 0);
        const mergedQaCnt = countQa(nextState.questionAttempts);
        const remoteQaCnt = countQa(remoteQbBag);
        const mergedQuestCnt = Object.keys(nextState.claimedQuests || {}).filter((k) => nextState.claimedQuests[k]).length;
        const remoteQuestCnt = Object.keys(remoteClaimedQuests || {}).filter((k) => remoteClaimedQuests[k]).length;
        const mergedHistDays = Object.keys(nextState.counters?.xpHistory || {}).length;
        const remoteHistDays = Object.keys(remoteXpHistory || {}).length;
        const canonicalRowXp = Number(ussList.find((r) => r.user_id === effectiveUid)?.xp_total) || 0;
        const canonicalProfXp = Number(profList.find((r) => r.id === effectiveUid)?.xp_total) || 0;
        const hadPartialCloudError = cloudErrors.length > 0;
        const profileIncomplete =
          !hadPartialCloudError &&
          (!prof ||
            !String(prof.school || '').trim() ||
            !String(prof.full_name || '').trim() ||
            (nextState.user?.role === 'teacher' && prof.role !== 'teacher'));
        const cloudBehind =
          (!uss && !hadPartialCloudError) ||
          profileIncomplete ||
          seasonChangedByCloud ||
          cosmeticsReconciled ||
          Boolean(cloudSnap.cloudExpNeedsV3Heal) ||
          pendingCloudPushRef.current ||
          (maxCloudSameSeasonXp >= 0 && resolvedSeasonXp > maxCloudSameSeasonXp) ||
          mergedXp > cloudXP ||
          mergedXp > canonicalRowXp ||
          mergedXp > canonicalProfXp ||
          mergedStreak > cloudStreak ||
          mergedMtnCnt > remoteMtnCnt ||
          mergedStepCnt > remoteStepCnt ||
          mergedQaCnt > remoteQaCnt ||
          mergedQuestCnt > remoteQuestCnt ||
          mergedHistDays > remoteHistDays;
        const safeToAutoHealPush = !hadPartialCloudError || mergedXp > 0 || mergedMtnCnt > 0;
        if (cloudBehind && safeToAutoHealPush && nextDigest !== lastPushedDigestRef.current) {
          pushStateToCloud(nextState, { allowBeforeHydrate: true });
          if (profileIncomplete && nextState.user?.role === 'teacher' && nextState.user?.id) {
            updateTeacherProfileCloud(nextState.user.id, {
              email: nextState.user.email || '',
              full_name: nextState.user.name || '',
              school: nextState.user.school || nextState.user.schoolName || '',
              nuptk: nextState.user.nuptk || null,
              nip: nextState.user.nip || null,
              verification_status: nextState.user.verificationStatus === 'verified' ? 'verified' : 'pending',
              verification_method: nextState.user.verificationMethod || null,
              teacher_asn_type: nextState.user.teacherAsnType || null,
              avatar_url: nextState.user.avatarUrl || '',
              avatar_config: compactAvatarCfg(nextState.user.avatarConfig),
              subject_focus: nextState.user.subjectFocus || 'Ekonomi SMA',
            }).catch((err) => {
              devWarn('[EkoPuncak Mobile Auto-Sync] Gagal upsert profil guru:', err?.message || err);
            });
          }
        } else if (!cloudBehind) {
          /* Cloud sudah sama atau lebih baru: tandai sebagai digest tersinkron agar tidak echo push */
          lastPushedDigestRef.current = nextDigest;
          pendingCloudPushRef.current = false;
        }
        return nextState;
      } catch (e) {
        const errMsg = e?.message || String(e || 'Koneksi terputus');
        console.warn('[EkoPuncak Mobile Sync] hydrateFromCloud error:', errMsg);
        setSyncOnline(false);
        const curXp = Number(stateRef.current?.user?.xp) || 0;
        const curSeasonXp = Number(stateRef.current?.season?.seasonXp ?? stateRef.current?.user?.seasonXp ?? curXp) || 0;
        const curLeagueErr = getTierBySeasonXp(curSeasonXp);
        lastSyncMetaRef.current = {
          ok: false,
          xp: curXp,
          seasonXp: curSeasonXp,
          streak: Number(stateRef.current?.user?.streak) || 0,
          leagueId: curLeagueErr.id,
          leagueName: curLeagueErr.name,
          conqueredCount: 0,
          error: errMsg,
        };
        if (seedFallback) {
          const lockedLocal = devicePrefsRef.current;
          const seedWithLockedPrefs = {
            ...seedFallback,
            prefs: applyDevicePrefsOverStatePrefs(seedFallback.prefs, lockedLocal),
          };
          const normalizedSeed = finalizeProgressDraft(seedWithLockedPrefs, { recordActivity: false });
          stateRef.current = normalizedSeed;
          setState(normalizedSeed);
          await saveLocalState(normalizedSeed);
          return normalizedSeed;
        }
        return null;
      }
    },
    [loadLocalDevicePrefs, pushStateToCloud, queryOptionalTable, saveLocalState]
  );

  const getCurrentGrade = useCallback((overrideGrade = null) => {
    return (
      parseValidGrade(overrideGrade ?? stateRef.current?.user?.kelas ?? stateRef.current?.grade) || 11
    );
  }, []);

  const refreshLeaderboard = useCallback(async (gradeOverride = null) => {
    const targetGrade = getCurrentGrade(gradeOverride);
    const activeSeasonId = getCurrentSeasonInfo().id;
    try {
      let data = null;
      /* Prioritaskan RPC aman non-PII get_leaderboard_public (tanpa email/NIP/NUPTK) */
      try {
        const rpcRes = await supabase.rpc('get_leaderboard_public', {
          p_grade: targetGrade,
          p_limit: 200,
        });
        if (!rpcRes.error && Array.isArray(rpcRes.data)) {
          data = rpcRes.data;
        }
      } catch (e) {}

      if (!Array.isArray(data)) {
        if (profHasSeasonColsRef.current) {
          const resSeason = await supabase
            .from(TABLES.profiles)
            .select('id,full_name,school,grade,xp_total,season_xp,current_season_id,streak_days,avatar_url,avatar_config')
            .eq('grade', targetGrade)
            .order('season_xp', { ascending: false })
            .limit(200);
          if (!resSeason.error && Array.isArray(resSeason.data)) {
            data = resSeason.data;
          } else if (resSeason.error && /column|PGRST204|42703|season_xp|current_season_id/i.test(String(resSeason.error.message || resSeason.error.code || ''))) {
            profHasSeasonColsRef.current = false;
          }
        }
        if (!Array.isArray(data)) {
          const res = await supabase
            .from(TABLES.profiles)
            .select('id,full_name,school,grade,xp_total,streak_days,avatar_url,avatar_config')
            .eq('grade', targetGrade)
            .order('xp_total', { ascending: false })
            .limit(200);
          data = res.data;
        }
      }

      if (!Array.isArray(data)) return;
      const { data: mData } = await supabase.from(TABLES.mountain).select('user_id,summit_reached');
      const summitMap = {};
      (mData || []).forEach((m) => {
        if (m.user_id && m.summit_reached) {
          summitMap[m.user_id] = (summitMap[m.user_id] || 0) + 1;
        }
      });

      const list = data
        .filter((r) => r && r.id && !LEGACY_DEMO_IDS.has(r.id) && (Number(r.grade) || 11) === targetGrade)
        .map((r) => {
          const prefs = r.prefs_json && typeof r.prefs_json === 'object' ? r.prefs_json : {};
          const avMeta =
            (r.avatar_meta && typeof r.avatar_meta === 'object' ? r.avatar_meta : null) ||
            (prefs.avatar && typeof prefs.avatar === 'object' ? prefs.avatar : {});
          const xp = Math.max(0, Number(r.xp_total ?? r.xp) || 0);
          const rowSeasonId = String(r.current_season_id || '').trim();
          const hasSeasonCol = r.season_xp !== undefined && r.season_xp !== null;
          const seasonXpVal = hasSeasonCol && (!rowSeasonId || rowSeasonId === activeSeasonId)
            ? Math.max(0, Math.floor(Number(r.season_xp) || 0))
            : hasSeasonCol && rowSeasonId && rowSeasonId !== activeSeasonId
              ? getSoftResetTarget(Number(r.season_xp) || 0).resetStartXp
              : Math.min(xp, SEASON_CONFIG.legacyMigrationCapXp);
          return {
            id: r.id,
            name: r.full_name || r.username || 'Pendaki',
            email: r.email || '',
            school: r.school || '',
            grade: Number(r.grade) || targetGrade,
            xp,
            xp_total: xp,
            seasonXp: seasonXpVal,
            season_xp: seasonXpVal,
            currentSeasonId: rowSeasonId || activeSeasonId,
            leagueTier: getTierBySeasonXp(seasonXpVal).id,
            streak: Number(r.streak_days ?? r.streak) || 0,
            summits: summitMap[r.id] || 0,
            avatarType: avMeta.avatarType || (r.avatar_url || r.avatar_image ? 'upload' : 'initial'),
            avatarUrl: r.avatar_url || r.avatar_image || avMeta.avatarUrl || avMeta.avatarImage || '',
            avatarImage: r.avatar_url || r.avatar_image || avMeta.avatarImage || '',
            avatarInitials: avMeta.avatarInitials || r.avatar_initials || '',
            avatarColor: avMeta.avatarColor || '',
            avatarConfig: r.avatar_config || avMeta.avatarConfig || null,
          };
        })
        .sort(compareLeaderboardEntries);
      setLeaderboard(list);

      // Rekam XP cloud yang teramati untuk akun aktif & auto-heal jika state lokal masih 0 XP
      const curState = stateRef.current;
      const curUid = String(curState?.user?.id || '').trim();
      if (curUid) {
        const myCloudRow = list.find((item) => String(item?.id || '') === curUid);
        if (myCloudRow) {
          const rowXp = Math.max(0, Number(myCloudRow.xp_total ?? myCloudRow.xp) || 0);
          const rowSeasonXp = Math.max(0, Number(myCloudRow.seasonXp ?? myCloudRow.season_xp) || 0);
          if (rowXp > 0 || rowSeasonXp > 0) {
            const prevObs = maxObservedCloudProgressRef.current;
            maxObservedCloudProgressRef.current = {
              uid: curUid,
              xp: Math.max(prevObs?.uid === curUid ? prevObs.xp : 0, rowXp),
              seasonXp: Math.max(prevObs?.uid === curUid ? prevObs.seasonXp : 0, rowSeasonXp),
              mountainCount: prevObs?.uid === curUid ? prevObs.mountainCount : 0,
            };
            const curLocalXp = Math.max(0, Number(curState?.user?.xp_total ?? curState?.user?.xp) || 0);
            if (curLocalXp === 0 && rowXp > 0) {
              hydrateFromCloud(curUid, curState?.user?.email || '').catch(() => {});
            }
          }
        }
      }
    } catch (e) {}
  }, [getCurrentGrade, hydrateFromCloud]);

  const refreshLobbyRooms = useCallback(async (gradeOverride = null) => {
    const targetGrade = getCurrentGrade(gradeOverride);
    try {
      let { data, error } = await supabase
        .from(TABLES.rooms)
        .select('*')
        .eq('is_active', true)
        .eq('grade_level', targetGrade)
        .order('updated_at', { ascending: false })
        .limit(40);

      if (error && /column|PGRST204|42703/i.test(String(error.message || error.code))) {
        const alt = await supabase
          .from(TABLES.rooms)
          .select('*')
          .eq('is_active', true)
          .eq('grade', targetGrade)
          .order('updated_at', { ascending: false })
          .limit(40);
        data = alt.data;
        error = alt.error;
      }

      if (error || !Array.isArray(data)) return;
      const cleaned = data
        .filter((r) => r && r.is_active !== false)
        .map(normalizeRoomRow)
        .filter((r) => r && Number(r.grade_level || r.grade) === targetGrade);
      setRooms(cleaned);
    } catch (e) {}
  }, [getCurrentGrade]);

  // Auth Actions (100% Real Accounts, OTP & Zero-State)
  const activateVerifiedAccount = useCallback(
    async ({ userId, email, seed = {}, onboardingPrefs = null, deferActivate = false }) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanName = String(seed.name || seed.full_name || cleanEmail.split('@')[0] || 'Pendaki Baru').trim();
      const lockedGrade = parseValidGrade(seed.grade ?? seed.grade_level) || 11;
      const dailyTarget = Number(seed.dailyTarget ?? seed.daily_target ?? seed.daily_xp_target) || 200;
      const school = isValidSchoolName(seed.school || seed.school_name)
        ? normalizeSchoolName(seed.school || seed.school_name)
        : '';
      const resolvedRole = seed.role === 'teacher' ? 'teacher' : 'student';
      const isProfileCompleted = Boolean(
        seed.profileCompleted === true ||
        seed.profile_completed === true ||
        (isValidSchoolName(school) && (resolvedRole === 'teacher' || [10, 11, 12].includes(lockedGrade)))
      );
      const normAv = normalizeAvatarConfig({
        role: resolvedRole,
        name: cleanName,
        avatarType: seed.avatarType || seed.avatar_type,
        avatarInitials: seed.avatarInitials || seed.avatar_initials,
        avatarColor: seed.avatarColor || seed.avatar_color,
        avatarImage: seed.avatarImage || seed.avatar_image || '',
        avatarConfig: seed.avatarConfig || seed.avatar_config || null,
      });

      const baseZero = createZeroState({
        id: userId,
        name: cleanName,
        email: cleanEmail,
        school,
        schoolName: school,
        grade: lockedGrade,
        dailyTarget,
        role: resolvedRole,
        nuptk: seed.nuptk || '',
        nip: seed.nip || '',
        subjectFocus: seed.subjectFocus || seed.subject_focus || 'Ekonomi SMA',
        teacherAvatarBg: (seed.teacherAvatarBg || seed.teacher_avatar_bg) === 'red' ? 'red' : 'blue',
        verificationStatus: (seed.verificationStatus || seed.verification_status) === 'verified' ? 'verified' : 'pending',
        verificationMethod: seed.verificationMethod ?? seed.verification_method ?? null,
        teacherAsnType: seed.teacherAsnType ?? seed.teacher_asn_type ?? null,
        avatarType: normAv.type,
        avatarInitials: normAv.initials,
        avatarColor: normAv.initialColor,
        avatarImage: normAv.type === 'upload' ? normAv.uploadDataUrl : '',
        avatarConfig: normAv,
        profileCompleted: isProfileCompleted,
      });
      let ob = onboardingPrefs || seed.onboardingPrefs || seed.onboarding_prefs || null;
      if (!ob) {
        try {
          const rawDraft = await AsyncStorage.getItem('@ekopuncak_onboarding_draft');
          if (rawDraft) {
            const parsedDraft = JSON.parse(rawDraft);
            if (parsedDraft && typeof parsedDraft === 'object') ob = parsedDraft;
          }
        } catch (e) {}
      }
      const normalizedOb = ob
        ? {
            ...ob,
            grade: lockedGrade,
            dailyXpTarget: dailyTarget,
            dailyTarget,
            learningStyle: ob.learningStyle || 'visual_video',
            learningStyleLabel: ob.learningStyleLabel || 'Visual & Konsep Runtut',
            recommendedStrategy: ob.recommendedStrategy || '',
            completedAt: ob.completedAt || new Date().toISOString(),
          }
        : null;
      const localDevRes = await loadLocalDevicePrefs();
      const lockedPrefs = localDevRes?.prefs || devicePrefsRef.current;
      const fresh = {
        ...baseZero,
        prefs: applyDevicePrefsOverStatePrefs(
          {
            ...baseZero.prefs,
            daily_xp_target: dailyTarget,
            profile_completed: isProfileCompleted,
            ...(normalizedOb ? { onboarding: normalizedOb } : {}),
          },
          lockedPrefs
        ),
      };

      resetInMemoryUserSession();
      const firstName = getPreferredFirstName(cleanName, 'Pendaki');
      const initChat = [makeDefaultChat(firstName, baseZero.user?.role === 'teacher', lockedGrade)];
      chatSessionsRef.current = initChat;
      activeChatIdRef.current = initChat[0].id;
      setChatSessions(initChat);
      setActiveChatId(initChat[0].id);
      await AsyncStorage.setItem(userChatKey(userId), JSON.stringify(initChat));
      AsyncStorage.removeItem(CHAT_KEY).catch(() => {});

      /* ATURAN ANTI-TIMPA: tarik data Cloud dulu jika akun sudah punya progres sebelum menulis seed baru */
      const existingHydrated = await hydrateFromCloud(userId, cleanEmail, fresh);
      const finalAccountState = existingHydrated || fresh;
      const effectiveSignupGrade =
        parseValidGrade(finalAccountState?.grade ?? finalAccountState?.user?.kelas) || lockedGrade;
      const syncedFinalAccountState =
        effectiveSignupGrade !== finalAccountState.grade ||
        effectiveSignupGrade !== finalAccountState?.user?.kelas
          ? {
              ...finalAccountState,
              grade: effectiveSignupGrade,
              user: { ...finalAccountState.user, kelas: effectiveSignupGrade },
            }
          : finalAccountState;
      await saveLocalState(syncedFinalAccountState);
      if (hasHydratedRef.current) {
        await pushStateToCloud(syncedFinalAccountState, { allowBeforeHydrate: true, force: true });
      }
      const handoffKey = onboardingHandoffCacheKey(userId);
      if (resolvedRole === 'student' && !hasStudentExistingProgress(syncedFinalAccountState)) {
        const handoffPayload = buildOnboardingHandoffPayload({
          userId,
          grade: effectiveSignupGrade,
          role: 'student',
          source: 'email_signup',
        });
        if (handoffKey && handoffPayload) {
          AsyncStorage.setItem(handoffKey, JSON.stringify(handoffPayload)).catch(() => {});
        }
      } else if (handoffKey) {
        AsyncStorage.removeItem(handoffKey).catch(() => {});
      }
      try {
        await AsyncStorage.removeItem('@ekopuncak_onboarding_draft');
      } catch (e) {}

      const activate = () => {
        const nextSess = {
          userId,
          email: cleanEmail,
          authUser: {
            id: userId,
            email: cleanEmail,
            user_metadata: {
              full_name: cleanName,
              school: school,
              grade: effectiveSignupGrade,
              grade_level: effectiveSignupGrade,
              role: resolvedRole,
              profile_completed: isProfileCompleted,
              ...(resolvedRole === 'student'
                ? {
                    ekopuncak_onboarding: normalizeStudentOnboardingState({
                      onboarding_done: true,
                      grade_level: effectiveSignupGrade,
                      spotlight_done: false,
                      mobile_tour_done: false,
                    }),
                  }
                : {}),
            },
          },
          providers: ['email'],
          isGoogle: false,
        };
        hasHydratedRef.current = true;
        setCloudHydrated(true);
        authSessionRef.current = nextSess;
        setAuthSession(nextSess);
        pendingGoogleProfileRef.current = null;
        setPendingGoogleProfile(null);
        setProfileError(null);
        setProfileGateStatus('complete');
        stateRef.current = syncedFinalAccountState;
        setState(syncedFinalAccountState);
        const effGrade =
          parseValidGrade(syncedFinalAccountState?.grade ?? syncedFinalAccountState?.user?.kelas) ||
          lockedGrade;
        refreshLeaderboard(effGrade);
        refreshLobbyRooms(effGrade);
      };

      if (!deferActivate) {
        activate();
      }
      return { fresh: syncedFinalAccountState, activate };
    },
    [hydrateFromCloud, loadLocalDevicePrefs, pushStateToCloud, refreshLeaderboard, refreshLobbyRooms, resetInMemoryUserSession, saveLocalState]
  );

  const signUp = useCallback(
    async ({ name, email, password, school, grade, dailyTarget, avatarConfig, onboardingPrefs = null, role = 'student', nuptk = '', nip = '', subjectFocus = 'Ekonomi SMA', teacherAvatarBg = 'blue', verificationStatus = 'pending', verificationMethod = null, teacherAsnType = null }) => {
      const cleanName = String(name || '').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanSchool = normalizeSchoolName(school);
      const cleanGrade = parseValidGrade(grade) || 11;
      const cleanTarget = Number(dailyTarget) || 200;
      const resolvedRole = role === 'teacher' ? 'teacher' : 'student';
      const cleanNuptkDigits = resolvedRole === 'teacher' ? String(nuptk || '').replace(/\D/g, '') : '';
      const cleanNipDigits = resolvedRole === 'teacher' ? String(nip || '').replace(/\D/g, '') : '';
      const validNuptk = cleanNuptkDigits.length === 16 ? cleanNuptkDigits : null;
      const validNip = cleanNipDigits.length === 18 ? cleanNipDigits : null;

      if (!cleanName || !cleanEmail || !password) {
        return { ok: false, error: 'Lengkapi seluruh data pendaftaran.' };
      }
      if (!isValidSchoolName(cleanSchool)) {
        return { ok: false, error: 'Masukkan nama sekolah SMA/MA/SMK yang valid (minimal 4 karakter).' };
      }
      if (String(password).length < 6) {
        return { ok: false, error: 'Kata sandi minimal harus 6 karakter.' };
      }

      const isProfileCompleted = Boolean(
        isValidSchoolName(cleanSchool) &&
        (resolvedRole === 'teacher' ? Boolean(validNuptk || validNip) : [10, 11, 12].includes(cleanGrade))
      );

      const normAv = normalizeAvatarConfig({
        role: resolvedRole,
        name: cleanName,
        avatarConfig,
        ...(resolvedRole === 'teacher' && !avatarConfig?.initialColor ? { avatarColor: '#059669' } : {}),
      });
      const meta = {
        full_name: cleanName,
        school: cleanSchool,
        grade: cleanGrade,
        grade_level: cleanGrade,
        daily_target: cleanTarget,
        daily_xp_target: cleanTarget,
        profile_completed: isProfileCompleted,
        avatar_initials: normAv.initials,
        avatar_type: normAv.type,
        avatar_color: normAv.initialColor,
        avatar_config: compactAvatarCfg(normAv),
        onboarding_prefs: onboardingPrefs || null,
        role: resolvedRole,
        nuptk: validNuptk,
        nip: validNip,
        subject_focus: String(subjectFocus || 'Ekonomi SMA').trim(),
        verification_status: verificationStatus === 'verified' ? 'verified' : 'pending',
        verification_method: verificationMethod || null,
        teacher_asn_type: teacherAsnType || null,
        ...(resolvedRole === 'student'
          ? {
              ekopuncak_onboarding: normalizeStudentOnboardingState({
                onboarding_done: true,
                grade_level: cleanGrade,
                spotlight_done: false,
                mobile_tour_done: false,
              }),
            }
          : {}),
      };
      if (resolvedRole === 'teacher' && (validNuptk || validNip)) {
        registerLocalIdentity({ nuptk: validNuptk, nip: validNip, email: cleanEmail }).catch(() => {});
      }

      oauthFlowInProgressRef.current = true;
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: meta },
        });

        if (error) {
          return { ok: false, error: translateAuthError(error.message) };
        }

        /* Deteksi email duplikat (konfirmasi email aktif -> identities kosong) */
        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return {
            ok: false,
            duplicate: true,
            error: translateAuthError('User already registered'),
          };
        }

        const userId = data?.user?.id || `usr-${Date.now().toString(36)}`;
        const pendingSignup = {
          id: userId,
          name: cleanName,
          email: cleanEmail,
          school: cleanSchool,
          schoolName: cleanSchool,
          grade: cleanGrade,
          dailyTarget: cleanTarget,
          role: resolvedRole,
          nuptk: validNuptk || '',
          nip: validNip || '',
          subjectFocus: String(subjectFocus || 'Ekonomi SMA').trim(),
          verificationStatus: verificationStatus === 'verified' ? 'verified' : 'pending',
          verificationMethod: verificationMethod || null,
          teacherAsnType: teacherAsnType || null,
          avatarType: normAv.type,
          avatarInitials: normAv.initials,
          avatarColor: normAv.initialColor,
          avatarImage: normAv.type === 'upload' ? normAv.uploadDataUrl : '',
          avatarConfig: normAv,
          onboardingPrefs: onboardingPrefs || null,
          profileCompleted: isProfileCompleted,
          profile_completed: isProfileCompleted,
        };

        /* Jika verifikasi email OTP aktif, simpan sementara & tahan navigasi sampai 6 digit OTP lolos (anti error RLS) */
        if (data?.user && !data?.session) {
          try {
            await AsyncStorage.setItem(
              '@ekopuncak_pending_otp_signup_v1',
              JSON.stringify({ email: cleanEmail, pendingSignup, savedAt: Date.now() })
            );
          } catch (e) {}
          return {
            ok: true,
            needsOtp: true,
            email: cleanEmail,
            userId,
            pendingSignup,
          };
        }

        /* Fallback bila proyek tidak mewajibkan OTP: langsung aktifkan akun baru 0 XP */
        await activateVerifiedAccount({
          userId,
          email: cleanEmail,
          seed: pendingSignup,
          onboardingPrefs,
          deferActivate: false,
        });
        if (resolvedRole === 'teacher') {
          const upRes = await updateTeacherProfileCloud(userId, {
            email: cleanEmail,
            full_name: cleanName,
            school: cleanSchool,
            grade: cleanGrade,
            nuptk: validNuptk,
            nip: validNip,
            verification_status: verificationStatus === 'verified' ? 'verified' : 'pending',
            verification_method: verificationMethod || null,
            teacher_asn_type: teacherAsnType || null,
            avatar_config: compactAvatarCfg(normAv),
            avatar_url: '',
            subject_focus: subjectFocus || 'Ekonomi SMA',
            profile_completed: isProfileCompleted,
          }).catch((err) => {
            devWarn('[EkoPuncak Mobile SignUp] Exception upsert profil guru:', err?.message || err);
            return { ok: false, cloud: false, error: err };
          });
          if (upRes && !upRes.cloud) {
            devWarn('[EkoPuncak Mobile SignUp] Upsert profil guru ke public.profiles tertunda:', upRes.error || 'unknown');
          }
        }
        return { ok: true, needsOtp: false };
      } catch (err) {
        return { ok: false, error: translateAuthError(err?.message || '') };
      } finally {
        oauthFlowInProgressRef.current = false;
      }
    },
    [activateVerifiedAccount]
  );

  const verifySignupOtp = useCallback(
    async ({ email, token, pendingSignup = null, deferActivate = false }) => {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanToken = String(token || '').replace(/\D/g, '').slice(0, 6);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          ok: false,
          error: 'Format email tidak valid. Pastikan menggunakan alamat email aktif.',
        };
      }
      if (cleanToken.length !== 6) {
        return {
          ok: false,
          error: 'Masukkan 6 digit kode verifikasi yang dikirim ke emailmu.',
        };
      }

      oauthFlowInProgressRef.current = true;
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: cleanToken,
          type: 'signup',
        });

        if (error || !data?.user) {
          return {
            ok: false,
            error: translateAuthError(error?.message || 'Invalid token'),
          };
        }

        const meta = data.user.user_metadata || {};
        let cachedPending = null;
        if (!pendingSignup) {
          try {
            const raw = await AsyncStorage.getItem('@ekopuncak_pending_otp_signup_v1');
            const parsed = raw ? JSON.parse(raw) : null;
            if (parsed && String(parsed.email || '').toLowerCase() === cleanEmail && parsed.pendingSignup) {
              cachedPending = parsed.pendingSignup;
            }
          } catch (e) {}
        }
        const effectivePending = pendingSignup || cachedPending || null;
        const resolvedRole = (effectivePending?.role || meta.role) === 'teacher' ? 'teacher' : 'student';
        const resolvedVerStatus =
          (effectivePending?.verificationStatus || meta.verification_status) === 'verified' ? 'verified' : 'pending';
        const resolvedVerMethod = effectivePending?.verificationMethod ?? meta.verification_method ?? null;
        const resolvedAsnType = effectivePending?.teacherAsnType ?? meta.teacher_asn_type ?? null;

        const normSeedSchool = normalizeSchoolName(
          effectivePending?.school || meta.school || meta.school_name || ''
        );
        const parsedOtpGrade = parseValidGrade(
          effectivePending?.grade ?? meta.grade ?? meta.grade_level
        );
        const seedCompleted = Boolean(
          effectivePending?.profileCompleted === true ||
          meta.profile_completed === true ||
          (isValidSchoolName(normSeedSchool) && (resolvedRole === 'teacher' || parsedOtpGrade !== null))
        );
        const seed = {
          name: effectivePending?.name || meta.full_name || cleanEmail.split('@')[0],
          school: normSeedSchool,
          schoolName: normSeedSchool,
          grade: parsedOtpGrade || 11,
          dailyTarget: Number(effectivePending?.dailyTarget ?? meta.daily_target ?? meta.daily_xp_target) || 200,
          role: resolvedRole,
          nuptk: effectivePending?.nuptk || meta.nuptk || '',
          nip: effectivePending?.nip || meta.nip || '',
          verificationStatus: resolvedVerStatus,
          verificationMethod: resolvedVerMethod,
          teacherAsnType: resolvedAsnType,
          subjectFocus: effectivePending?.subjectFocus || meta.subject_focus || 'Ekonomi SMA',
          teacherAvatarBg: (effectivePending?.teacherAvatarBg || meta.teacher_avatar_bg) === 'red' ? 'red' : 'blue',
          avatarType: effectivePending?.avatarType || meta.avatar_type,
          avatarInitials: effectivePending?.avatarInitials || meta.avatar_initials,
          avatarColor: effectivePending?.avatarColor || meta.avatar_color,
          avatarImage: effectivePending?.avatarImage || '',
          avatarConfig: effectivePending?.avatarConfig || meta.avatar_config || null,
          onboardingPrefs: effectivePending?.onboardingPrefs || meta.onboarding_prefs || null,
          profileCompleted: seedCompleted,
          profile_completed: seedCompleted,
        };
        try {
          await AsyncStorage.removeItem('@ekopuncak_pending_otp_signup_v1');
        } catch (e) {}

        const { activate } = await activateVerifiedAccount({
          userId: data.user.id,
          email: cleanEmail,
          seed,
          onboardingPrefs: seed.onboardingPrefs || null,
          deferActivate,
        });

        if (seed.role === 'teacher') {
          const upRes = await updateTeacherProfileCloud(data.user.id, {
            email: cleanEmail,
            full_name: seed.name,
            school: seed.school || seed.schoolName || '',
            grade: seed.grade || 11,
            nuptk: seed.nuptk || null,
            nip: seed.nip || null,
            verification_status: seed.verificationStatus === 'verified' ? 'verified' : 'pending',
            verification_method: seed.verificationMethod || null,
            teacher_asn_type: seed.teacherAsnType || null,
            avatar_config: compactAvatarCfg(seed.avatarConfig),
            avatar_url: '',
            subject_focus: seed.subjectFocus || 'Ekonomi SMA',
            profile_completed: seedCompleted,
          }).catch((err) => {
            devWarn('[EkoPuncak Mobile OTP] Exception upsert profil guru pasca-OTP:', err?.message || err);
            return { ok: false, cloud: false, error: err };
          });
          if (upRes && !upRes.cloud) {
            devWarn('[EkoPuncak Mobile OTP] Upsert profil guru pasca-OTP tertunda:', upRes.error || 'unknown');
          }
        }

        return { ok: true, activate };
      } catch (err) {
        return {
          ok: false,
          error: translateAuthError(err?.message || ''),
        };
      } finally {
        oauthFlowInProgressRef.current = false;
      }
    },
    [activateVerifiedAccount]
  );

  const resendSignupOtp = useCallback(async ({ email }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Format email tidak valid. Pastikan menggunakan alamat email aktif.' };
    }
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
      });
      if (error) {
        return { ok: false, error: translateAuthError(error.message) };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: translateAuthError(err?.message || '') };
    }
  }, []);

  const readOnboardingDraftSafe = useCallback(async (fallbackOb = null) => {
    if (fallbackOb && typeof fallbackOb === 'object') return fallbackOb;
    try {
      const rawDraft = await AsyncStorage.getItem('@ekopuncak_onboarding_draft');
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return null;
  }, []);

  /**
   * Central server profile gate check used by boot, Google OAuth, email login, and retry.
   * Strictly separates network/server errors (profileError -> retry screen) from
   * incomplete server profiles (needs_onboarding -> CompleteProfileScreen).
   */
  const verifyServerProfileForSession = useCallback(
    async (authUser, opts = {}) => {
      const uid = String(authUser?.id || '').trim();
      if (!uid) {
        authSessionRef.current = null;
        setAuthSession(null);
        setServerProfile(null);
        setProfileError(null);
        setProfileGateStatus('idle');
        return { status: 'no_session' };
      }

      const defaults = extractGoogleUserDefaults(authUser);
      const cleanEmail = defaults.email;
      const providers = extractUserProviders(authUser);
      const isGoogle = providers.includes('google');

      const sessionMeta = {
        userId: uid,
        email: cleanEmail,
        authUser,
        providers,
        isGoogle,
      };
      authSessionRef.current = sessionMeta;
      setAuthSession(sessionMeta);
      setProfileGateStatus('loading');
      setProfileError(null);

      const fetchRes = await fetchServerProfileMobile(uid);
      const gate = evaluateProfileGateResult(fetchRes);

      if (gate.status === 'error') {
        pendingGoogleProfileRef.current = null;
        setPendingGoogleProfile(null);
        setServerProfile(null);
        setProfileError({
          message: gate.error,
          code: fetchRes.code || 'NETWORK_ERROR',
        });
        setProfileGateStatus('error');
        return { status: 'error', error: gate.error, code: fetchRes.code };
      }

      const prof = gate.profile || null;
      setServerProfile(prof);

      if (gate.status === 'needs_onboarding') {
        const effectiveOnboarding = await readOnboardingDraftSafe(opts.onboardingPrefs || null);
        const pendingCtx = {
          userId: uid,
          email: cleanEmail,
          defaultName: String(prof?.full_name || defaults.name || '').trim() || 'Pendaki Baru',
          avatarUrl: String(prof?.avatar_url || defaults.avatarUrl || '').trim(),
          isGoogle,
          serverProfile: prof,
          onboardingPrefs: effectiveOnboarding,
        };
        pendingGoogleProfileRef.current = pendingCtx;
        setPendingGoogleProfile(pendingCtx);
        setProfileError(null);
        setProfileGateStatus('needs_onboarding');
        return { status: 'needs_onboarding', profile: prof, pendingProfile: pendingCtx };
      }

      const dbRole = prof?.role === 'teacher' ? 'teacher' : 'student';
      if (opts.intentRole === 'teacher' && dbRole !== 'teacher') {
        return {
          status: 'teacher_rejected',
          error:
            'Akun Google ini bukan akun Guru terdaftar. Pendaftaran & login Portal Guru menggunakan formulir resmi Guru (Email/NUPTK & Kata Sandi).',
        };
      }

      const m = authUser?.user_metadata || {};
      const resolvedGrade = dbRole === 'teacher'
        ? 11
        : resolveGradeWithFallback([prof?.grade, m.grade, m.grade_level, m.ekopuncak_onboarding?.grade_level], 11);
      const resolvedSchool = normalizeSchoolName(prof?.school || prof?.school_name || m.school || '');
      const pPrefs = prof?.preferences && typeof prof.preferences === 'object' ? prof.preferences : {};
      const resolvedTarget = Number(pPrefs.daily_xp_target || pPrefs.daily_target || m.daily_target || 200) || 200;
      const resolvedAvatarUrl = prof?.avatar_url || defaults.avatarUrl || '';

      const freshSeedRaw = createZeroState({
        id: uid,
        email: cleanEmail,
        name: prof?.full_name || defaults.name,
        school: resolvedSchool,
        schoolName: resolvedSchool,
        grade: resolvedGrade,
        dailyTarget: resolvedTarget,
        role: dbRole,
        nuptk: prof?.nuptk || m.nuptk || '',
        nip: prof?.nip || m.nip || '',
        subjectFocus: prof?.subject_focus || m.subject_focus || 'Ekonomi SMA',
        teacherAvatarBg: (prof?.teacher_avatar_bg || m.teacher_avatar_bg) === 'red' ? 'red' : 'blue',
        verificationStatus: (prof?.verification_status || m.verification_status) === 'verified' ? 'verified' : 'pending',
        verificationMethod: prof?.verification_method ?? m.verification_method ?? null,
        teacherAsnType: prof?.teacher_asn_type ?? m.teacher_asn_type ?? null,
        avatarType: resolvedAvatarUrl ? 'upload' : m.avatar_type,
        avatarUrl: resolvedAvatarUrl,
        avatarImage: resolvedAvatarUrl,
        avatarConfig: prof?.avatar_config || m.avatar_config || null,
        avatarInitials: m.avatar_initials,
        avatarColor: m.avatar_color,
        profileCompleted: true,
      });

      const cachedForUser = opts.cachedLocalState || (await readIsolatedUserStateAsync(uid));
      const cachedChatsRaw = await readIsolatedUserChatsAsync(uid);
      if (Array.isArray(cachedChatsRaw) && cachedChatsRaw.length) {
        const migChats = migrateLegacyTutorSessions(cachedChatsRaw, {
          firstName: getPreferredFirstName(prof?.full_name || defaults.name, dbRole === 'teacher' ? 'Pendidik' : 'Pendaki'),
          grade: resolvedGrade,
          isTeacher: dbRole === 'teacher',
        });
        const cachedChats = migChats.sessions;
        if (migChats.changed) {
          AsyncStorage.setItem(userChatKey(uid), JSON.stringify(cachedChats)).catch(() => {});
        }
        chatSessionsRef.current = cachedChats;
        activeChatIdRef.current = cachedChats[0].id;
        setChatSessions(cachedChats);
        setActiveChatId(cachedChats[0].id);
      }

      const lockedPrefs = opts.lockedDevicePrefs || devicePrefsRef.current;
      let baseSeed = {
        ...freshSeedRaw,
        prefs: applyDevicePrefsOverStatePrefs(
          { ...freshSeedRaw.prefs, profile_completed: true },
          lockedPrefs
        ),
      };

      if (cachedForUser && isStateOwnedByUser(cachedForUser, uid)) {
        baseSeed = finalizeProgressDraft(
          {
            ...cachedForUser,
            grade: resolvedGrade,
            prefs: applyDevicePrefsOverStatePrefs(
              { ...(cachedForUser.prefs || {}), profile_completed: true },
              lockedPrefs
            ),
            user: {
              ...cachedForUser.user,
              name: prof?.full_name || cachedForUser.user.name,
              school: resolvedSchool || cachedForUser.user.school,
              schoolName: resolvedSchool || cachedForUser.user.schoolName,
              kelas: resolvedGrade,
              role: dbRole,
              profileCompleted: true,
            },
          },
          { recordActivity: false }
        );
      }

      pendingGoogleProfileRef.current = null;
      setPendingGoogleProfile(null);
      setProfileError(null);
      setProfileGateStatus('complete');
      stateRef.current = baseSeed;
      setState(baseSeed);

      const hydrated = await hydrateFromCloud(uid, cleanEmail, baseSeed);
      const effectiveGrade =
        parseValidGrade(hydrated?.grade ?? hydrated?.user?.kelas) || resolvedGrade;
      refreshLeaderboard(effectiveGrade);
      refreshLobbyRooms(effectiveGrade);
      return { status: 'complete', profile: prof, state: hydrated || baseSeed };
    },
    [hydrateFromCloud, readOnboardingDraftSafe, refreshLeaderboard, refreshLobbyRooms]
  );

  const retryProfileCheck = useCallback(async () => {
    let authUser = authSessionRef.current?.authUser || null;
    if (!authUser?.id) {
      try {
        const { data } = await supabase.auth.getSession();
        authUser = data?.session?.user || null;
      } catch (e) {}
    }
    if (!authUser?.id) {
      authSessionRef.current = null;
      setAuthSession(null);
      setProfileError(null);
      setProfileGateStatus('idle');
      return { ok: false, status: 'no_session' };
    }
    const res = await verifyServerProfileForSession(authUser);
    return { ok: res.status === 'complete' || res.status === 'needs_onboarding', ...res };
  }, [verifyServerProfileForSession]);

  const signIn = useCallback(
    async ({ email, identifier, password }) => {
      let rawId = String(email || identifier || '').trim();
      const digitsOnly = rawId.replace(/\D/g, '');
      if (!rawId.includes('@')) {
        if (digitsOnly.length === 16 || digitsOnly.length === 18) {
          const looked = await lookupTeacherEmailByIdentity(digitsOnly);
          if (!looked.ok || !looked.email) {
            return {
              ok: false,
              error:
                looked.error ||
                (digitsOnly.length === 18
                  ? 'NIP / NI PPPK tidak ditemukan pada akun Portal Guru EkoPuncak.'
                  : 'NUPTK tidak ditemukan pada akun Portal Guru EkoPuncak.'),
            };
          }
          rawId = looked.email;
        } else if (/^[\d\s-]+$/.test(rawId) && digitsOnly.length > 0) {
          return {
            ok: false,
            error: 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.',
          };
        }
      }
      const cleanEmail = rawId.toLowerCase();
      oauthFlowInProgressRef.current = true;
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data?.user) {
          const unconfirmed = isEmailUnconfirmedError(error?.message);
          return {
            ok: false,
            emailUnconfirmed: unconfirmed,
            email: cleanEmail,
            error: translateAuthError(error?.message || 'Invalid login credentials'),
          };
        }

        resetInMemoryUserSession();
        if (data.session?.access_token && supabase?.realtime?.setAuth) {
          try {
            supabase.realtime.setAuth(data.session.access_token);
          } catch (e) {}
        }

        const gateRes = await verifyServerProfileForSession(data.user);
        if (gateRes.status === 'error') {
          return { ok: true, profileError: gateRes.error };
        }
        return {
          ok: true,
          needsProfileCompletion: gateRes.status === 'needs_onboarding',
        };
      } catch (err) {
        return {
          ok: false,
          error: translateAuthError(err?.message || ''),
        };
      } finally {
        oauthFlowInProgressRef.current = false;
      }
    },
    [resetInMemoryUserSession, verifyServerProfileForSession]
  );

  const signInWithGoogle = useCallback(
    async ({ intentRole = 'student', onboardingPrefs = null } = {}) => {
      if (oauthFlowInProgressRef.current) {
        return { ok: false, cancelled: true, error: '' };
      }
      oauthFlowInProgressRef.current = true;
      try {
        const oauthRes = await signInWithGoogleMobile();
        if (!oauthRes?.ok || !oauthRes?.user) {
          return {
            ok: false,
            cancelled: Boolean(oauthRes?.cancelled),
            error: oauthRes?.error || '',
          };
        }

        const authUser = oauthRes.user;
        resetInMemoryUserSession();
        if (oauthRes.session?.access_token && supabase?.realtime?.setAuth) {
          try {
            supabase.realtime.setAuth(oauthRes.session.access_token);
          } catch (e) {}
        }

        const gateRes = await verifyServerProfileForSession(authUser, {
          intentRole,
          onboardingPrefs,
        });

        if (gateRes.status === 'teacher_rejected') {
          try {
            await supabase.auth.signOut();
          } catch (e) {}
          authSessionRef.current = null;
          setAuthSession(null);
          pendingGoogleProfileRef.current = null;
          setPendingGoogleProfile(null);
          setProfileError(null);
          setProfileGateStatus('idle');
          return {
            ok: false,
            cancelled: false,
            error: gateRes.error,
          };
        }

        if (gateRes.status === 'error') {
          return {
            ok: true,
            profileError: gateRes.error,
            needsProfileCompletion: false,
          };
        }

        return {
          ok: true,
          needsProfileCompletion: gateRes.status === 'needs_onboarding',
          pendingProfile: gateRes.pendingProfile || null,
        };
      } catch (err) {
        return {
          ok: false,
          cancelled: false,
          error: translateAuthError(err?.message || 'Gagal masuk dengan Google.'),
        };
      } finally {
        oauthFlowInProgressRef.current = false;
      }
    },
    [resetInMemoryUserSession, verifyServerProfileForSession]
  );

  const completeProfileOnboarding = useCallback(
    async ({ name, school, role = 'student', grade = null, dailyTarget = 200, nuptk = null, nip = null }) => {
      const ctx = pendingGoogleProfileRef.current;
      let authUser = authSessionRef.current?.authUser || null;
      let userId = ctx?.userId || authSessionRef.current?.userId || '';
      let cleanEmail = String(ctx?.email || authSessionRef.current?.email || '').trim().toLowerCase();
      let googleAvatarUrl = String(ctx?.avatarUrl || '').trim();

      if (!userId || !cleanEmail || !authUser) {
        try {
          const { data } = await supabase.auth.getSession();
          const u = data?.session?.user;
          if (u) {
            authUser = u;
            userId = userId || u.id;
            const defs = extractGoogleUserDefaults(u);
            cleanEmail = cleanEmail || defs.email;
            googleAvatarUrl = googleAvatarUrl || defs.avatarUrl;
          }
        } catch (e) {}
      }

      if (!userId) {
        return { ok: false, error: 'Sesi login tidak ditemukan. Silakan masuk ulang.' };
      }

      const cleanName = String(name || '').replace(/\s+/g, ' ').trim();
      const normalizedSchool = normalizeSchoolName(school);
      const targetRole = role === 'teacher' ? 'teacher' : 'student';
      const cleanGrade = targetRole === 'student' ? parseValidGrade(grade) : 11;
      const cleanTarget = [100, 200, 300, 500].includes(Number(dailyTarget)) ? Number(dailyTarget) : 200;

      if (cleanName.length < 2 || cleanName.length > 100) {
        return { ok: false, field: 'full_name', error: 'Nama tampilan wajib diisi (minimal 2 karakter).' };
      }
      if (!isValidSchoolName(normalizedSchool) || normalizedSchool.length > 120) {
        return {
          ok: false,
          field: 'school',
          error: 'Masukkan nama sekolah yang valid (minimal 4 karakter, bukan placeholder seperti "-" atau "Umum").',
        };
      }
      if (targetRole === 'student' && !cleanGrade) {
        return { ok: false, field: 'grade', error: 'Pilih salah satu kelas (Kelas 10, Kelas 11, atau Kelas 12).' };
      }

      let validatedNuptk = null;
      let validatedNip = null;
      if (targetRole === 'teacher') {
        const emailCls = classifyTeacherEmail(cleanEmail);
        if (emailCls.isStudentBelajarId) {
          return {
            ok: false,
            field: 'role',
            error: emailCls.error || 'Akun email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.',
          };
        }
        const idCheck = validateTeacherIdentities({ nuptk: nuptk || '', nip: nip || '' });
        if (!idCheck.ok) {
          return { ok: false, field: idCheck.field || 'teacher_identity', error: idCheck.error };
        }
        const avail = await checkTeacherIdentityAvailable({
          nuptk: idCheck.nuptk,
          nip: idCheck.nip,
          excludeUserId: userId,
        });
        if (avail && avail.available === false) {
          return {
            ok: false,
            field: avail.field || 'teacher_identity',
            error: avail.error || 'Identitas guru sudah terdaftar pada akun lain.',
          };
        }
        validatedNuptk = idCheck.nuptk || null;
        validatedNip = idCheck.nip || null;
      }

      // Save via server-side verified RPC complete_profile_onboarding (never raw client .update({ role: 'teacher' }))
      const saveRes = await completeProfileOnboardingMobile({
        userId,
        email: cleanEmail,
        fullName: cleanName,
        school: normalizedSchool,
        role: targetRole,
        grade: targetRole === 'student' ? cleanGrade : null,
        dailyTarget: cleanTarget,
        nuptk: validatedNuptk,
        nip: validatedNip,
      });

      if (!saveRes || !saveRes.ok) {
        return {
          ok: false,
          field: saveRes?.field || null,
          code: saveRes?.code || null,
          error: saveRes?.error || 'Gagal menyimpan profil ke server. Silakan coba lagi.',
        };
      }

      const savedRow = saveRes.profile || {};
      const finalRole = savedRow.role === 'teacher' ? 'teacher' : 'student';
      const finalName = String(savedRow.full_name || cleanName).trim();
      const finalSchool = normalizeSchoolName(savedRow.school || normalizedSchool);
      const finalGrade = finalRole === 'student'
        ? (parseValidGrade(savedRow.grade) ?? cleanGrade ?? 11)
        : 11;
      const finalVerStatus = savedRow.verification_status === 'verified' ? 'verified' : 'pending';
      const finalVerMethod = savedRow.verification_method || null;
      const finalAsnType = savedRow.teacher_asn_type || null;
      const finalNuptk = savedRow.nuptk || validatedNuptk || '';
      const finalNip = savedRow.nip || validatedNip || '';

      const normAv = normalizeAvatarConfig({
        role: finalRole,
        name: finalName,
        email: cleanEmail,
        avatarType: googleAvatarUrl ? 'upload' : 'initial',
        avatarUrl: googleAvatarUrl,
        avatarImage: googleAvatarUrl,
        avatarConfig: savedRow.avatar_config && Object.keys(savedRow.avatar_config).length
          ? savedRow.avatar_config
          : (googleAvatarUrl ? { type: 'upload', uploadDataUrl: googleAvatarUrl } : null),
        ...(finalRole === 'teacher' && !googleAvatarUrl ? { avatarColor: '#059669' } : {}),
      });

      const ob = finalRole === 'student' ? await readOnboardingDraftSafe(ctx?.onboardingPrefs || null) : null;
      const normalizedOb = ob
        ? {
            ...ob,
            grade: finalGrade,
            dailyXpTarget: cleanTarget,
            dailyTarget: cleanTarget,
            learningStyle: ob.learningStyle || 'visual_video',
            learningStyleLabel: ob.learningStyleLabel || 'Visual & Konsep Runtut',
            recommendedStrategy: ob.recommendedStrategy || '',
            completedAt: ob.completedAt || new Date().toISOString(),
          }
        : null;

      const existingMetaOb =
        authUser?.user_metadata?.ekopuncak_onboarding &&
        typeof authUser.user_metadata.ekopuncak_onboarding === 'object'
          ? normalizeStudentOnboardingState(authUser.user_metadata.ekopuncak_onboarding)
          : null;
      const nextStudentOb =
        finalRole === 'student'
          ? normalizeStudentOnboardingState({
              ...(existingMetaOb || {}),
              onboarding_done: true,
              grade_level: finalGrade,
              spotlight_done: Boolean(existingMetaOb?.spotlight_done || existingMetaOb?.mobile_tour_done),
              mobile_tour_done: Boolean(existingMetaOb?.spotlight_done || existingMetaOb?.mobile_tour_done),
            })
          : null;

      const nextUserMetaPayload = {
        full_name: finalName,
        school: finalSchool,
        school_name: finalSchool,
        grade: finalGrade,
        grade_level: finalGrade,
        daily_target: cleanTarget,
        daily_xp_target: cleanTarget,
        profile_completed: true,
        avatar_url: googleAvatarUrl || '',
        avatar_type: normAv.type,
        avatar_initials: normAv.initials,
        avatar_color: normAv.initialColor,
        avatar_config: compactAvatarCfg(normAv),
        onboarding_prefs: normalizedOb,
        role: finalRole,
        ...(nextStudentOb ? { ekopuncak_onboarding: nextStudentOb } : {}),
        ...(finalRole === 'teacher'
          ? {
              nuptk: finalNuptk || null,
              nip: finalNip || null,
              teacher_asn_type: finalAsnType,
              verification_status: finalVerStatus,
              verification_method: finalVerMethod,
            }
          : {}),
      };

      let refreshedAuthUser = authUser;
      try {
        const updRes = await supabase.auth.updateUser({
          data: nextUserMetaPayload,
        });
        if (updRes?.data?.user) {
          refreshedAuthUser = updRes.data.user;
        } else if (authUser) {
          refreshedAuthUser = {
            ...authUser,
            user_metadata: {
              ...(authUser.user_metadata || {}),
              ...nextUserMetaPayload,
            },
          };
        }
      } catch (e) {
        devWarn('[EkoPuncak Mobile Onboarding] updateUser warning:', e?.message || e);
      }

      const cachedPrior = await readIsolatedUserStateAsync(userId);
      const baseZero = createZeroState({
        id: userId,
        name: finalName,
        email: cleanEmail,
        school: finalSchool,
        schoolName: finalSchool,
        grade: finalGrade,
        dailyTarget: cleanTarget,
        role: finalRole,
        nuptk: finalNuptk,
        nip: finalNip,
        verificationStatus: finalVerStatus,
        verificationMethod: finalVerMethod,
        teacherAsnType: finalAsnType,
        subjectFocus: savedRow.subject_focus || 'Ekonomi SMA',
        avatarType: normAv.type,
        avatarInitials: normAv.initials,
        avatarColor: normAv.initialColor,
        avatarUrl: normAv.type === 'upload' ? normAv.uploadDataUrl : '',
        avatarImage: normAv.type === 'upload' ? normAv.uploadDataUrl : '',
        avatarConfig: normAv,
        profileCompleted: true,
      });

      const localDevRes = await loadLocalDevicePrefs();
      const lockedPrefs = localDevRes?.prefs || devicePrefsRef.current;
      const mergedBase = cachedPrior && isStateOwnedByUser(cachedPrior, userId)
        ? {
            ...cachedPrior,
            grade: finalGrade,
            user: {
              ...cachedPrior.user,
              ...baseZero.user,
              xp: Math.max(Number(cachedPrior.user?.xp) || 0, Number(savedRow.xp_total) || 0),
              xp_total: Math.max(Number(cachedPrior.user?.xp_total) || 0, Number(savedRow.xp_total) || 0),
              streak: Math.max(Number(cachedPrior.user?.streak) || 0, Number(savedRow.streak_days) || 0),
            },
          }
        : baseZero;

      const fresh = finalizeProgressDraft(
        {
          ...mergedBase,
          prefs: applyDevicePrefsOverStatePrefs(
            {
              ...(mergedBase.prefs || {}),
              daily_xp_target: cleanTarget,
              daily_target: cleanTarget,
              profile_completed: true,
              ...(normalizedOb ? { onboarding: normalizedOb } : {}),
            },
            lockedPrefs
          ),
        },
        { recordActivity: false }
      );

      // Hydrate any prior cloud progress without overwriting newly saved profile fields
      const hydrated = await hydrateFromCloud(userId, cleanEmail, fresh).catch(() => null);
      const finalAccountState = hydrated
        ? {
            ...hydrated,
            grade: finalGrade,
            prefs: { ...(hydrated.prefs || {}), profile_completed: true },
            user: {
              ...hydrated.user,
              name: finalName,
              school: finalSchool,
              schoolName: finalSchool,
              kelas: finalGrade,
              role: finalRole,
              nuptk: finalNuptk,
              nip: finalNip,
              verificationStatus: finalVerStatus,
              verification_status: finalVerStatus,
              verificationMethod: finalVerMethod,
              verification_method: finalVerMethod,
              teacherAsnType: finalAsnType,
              teacher_asn_type: finalAsnType,
              profileCompleted: true,
            },
          }
        : fresh;

      await pushStateToCloud(finalAccountState, { allowBeforeHydrate: true, force: true }).catch(() => {});

      const handoffKey = onboardingHandoffCacheKey(userId);
      if (
        finalRole === 'student' &&
        !hasStudentExistingProgress(finalAccountState) &&
        !nextStudentOb?.spotlight_done &&
        !nextStudentOb?.mobile_tour_done
      ) {
        const handoffPayload = buildOnboardingHandoffPayload({
          userId,
          grade: finalGrade,
          role: 'student',
          source: 'complete_profile',
        });
        if (handoffKey && handoffPayload) {
          await AsyncStorage.setItem(handoffKey, JSON.stringify(handoffPayload)).catch(() => {});
        }
      } else if (handoffKey) {
        await AsyncStorage.removeItem(handoffKey).catch(() => {});
      }

      const existingChatsRaw = await readIsolatedUserChatsAsync(userId);
      if (Array.isArray(existingChatsRaw) && existingChatsRaw.length) {
        const migEx = migrateLegacyTutorSessions(existingChatsRaw, {
          firstName: getPreferredFirstName(finalName, 'Pendaki'),
          grade: finalGrade,
          isTeacher: false,
        });
        const existingChats = migEx.sessions;
        if (migEx.changed) {
          AsyncStorage.setItem(userChatKey(userId), JSON.stringify(existingChats)).catch(() => {});
        }
        chatSessionsRef.current = existingChats;
        activeChatIdRef.current = existingChats[0].id;
        setChatSessions(existingChats);
        setActiveChatId(existingChats[0].id);
      } else {
        const firstName = getPreferredFirstName(finalName, 'Pendaki');
        const initChat = [makeDefaultChat(firstName, false, finalGrade)];
        chatSessionsRef.current = initChat;
        activeChatIdRef.current = initChat[0].id;
        setChatSessions(initChat);
        setActiveChatId(initChat[0].id);
        await AsyncStorage.setItem(userChatKey(userId), JSON.stringify(initChat));
      }
      AsyncStorage.removeItem(CHAT_KEY).catch(() => {});
      try {
        await AsyncStorage.removeItem('@ekopuncak_onboarding_draft');
      } catch (e) {}

      if (refreshedAuthUser) {
        const nextSess = {
          ...(authSessionRef.current || {}),
          userId,
          email: cleanEmail,
          authUser: refreshedAuthUser,
        };
        authSessionRef.current = nextSess;
        setAuthSession(nextSess);
      }
      hasHydratedRef.current = true;
      setCloudHydrated(true);
      lastSyncedDigestRef.current = computeProgressDigest(finalAccountState);
      await saveLocalState(finalAccountState);
      setServerProfile({ ...savedRow, grade: finalGrade, profile_completed: true });
      pendingGoogleProfileRef.current = null;
      setPendingGoogleProfile(null);
      setProfileError(null);
      setProfileGateStatus('complete');
      stateRef.current = finalAccountState;
      setState(finalAccountState);
      refreshLeaderboard(finalGrade);
      refreshLobbyRooms(finalGrade);
      return { ok: true, profile: savedRow, role: finalRole, grade: finalGrade };
    },
    [hydrateFromCloud, loadLocalDevicePrefs, pushStateToCloud, readOnboardingDraftSafe, refreshLeaderboard, refreshLobbyRooms, saveLocalState]
  );

  const completeGoogleStudentProfile = useCallback(
    (payload) => completeProfileOnboarding({ ...payload, role: payload?.role || 'student' }),
    [completeProfileOnboarding]
  );

  const purgeAccountStorageAsync = useCallback(async (prevUid = '') => {
    const cleanUid = String(prevUid || '').trim();
    const keysToRemove = new Set([
      STATE_KEY,
      CHAT_KEY,
      '@ekopuncak_teacher_portal_cache_v1',
      '@ekopuncak_teacher_nuptk_reg_v1',
      '@ekopuncak_onboarding_draft',
      '@ekopuncak_pending_otp_signup_v1',
      '@ekopuncak_hots_progress_v1_anon',
      'ekopuncak_hots_cache_v1',
      'ekopuncak_offline_pdfs_v1',
      WIDGET_STORAGE_KEY,
    ]);
    if (cleanUid) {
      [
        userStateKey(cleanUid),
        userChatKey(cleanUid),
        getLegacyUserStateKey(cleanUid),
        getLegacyUserChatKey(cleanUid),
        onboardingHandoffCacheKey(cleanUid),
        studentOnboardingCacheKey(cleanUid),
        teacherOnboardingCacheKey(cleanUid),
        spotlightDoneCacheKey(cleanUid),
        legacyMobileTourCacheKey(cleanUid),
        `@ekopuncak_hots_progress_v1_${cleanUid}`,
        `ekopuncak_soluna_companion_v1_${cleanUid}`,
      ]
        .filter(Boolean)
        .forEach((k) => keysToRemove.add(k));
      try {
        await clearAllUserExamGuardStorageAsync(cleanUid, AsyncStorage);
      } catch (e) {}
      try {
        await clearHistoryAsync(cleanUid);
      } catch (e) {}
      try {
        await clearWrongQuestionsAsync(cleanUid);
      } catch (e) {}
    }
    try {
      await clearOsnProgressOnSignOutAsync(cleanUid, AsyncStorage);
    } catch (e) {}
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      if (Array.isArray(allKeys)) {
        const preserveKeys = new Set([
          DEVICE_PREFS_STORAGE_KEY,
          'ekopuncak_theme',
          'ekopuncak_theme_mode',
          'ep_theme',
          'theme',
          'ekopuncak_lang',
          'ekopuncak_language_code',
          'ekopuncak_accessibility',
          'ekopuncak_widget_prompt_meta_v1',
        ]);
        for (let i = 0; i < allKeys.length; i += 1) {
          const k = String(allKeys[i] || '');
          if (!k || preserveKeys.has(k)) continue;
          const isUserScoped =
            k.includes(':exam_draft:') ||
            k.endsWith(':ekopuncak_osn_progress_v1') ||
            k.startsWith('@ekopuncak_hots_progress_v1_') ||
            k.startsWith('ekopuncak_soluna_companion_v1_') ||
            (cleanUid &&
              (k.startsWith(`${cleanUid}:`) ||
                k.endsWith(`_${cleanUid}`) ||
                k.endsWith(`-${cleanUid}`)));
          if (isUserScoped) keysToRemove.add(k);
        }
      }
    } catch (e) {}
    const arr = Array.from(keysToRemove).filter(Boolean);
    if (arr.length > 0) {
      try {
        await AsyncStorage.multiRemove(arr);
      } catch (e) {}
    }
  }, []);

  const cancelPendingGoogleProfile = useCallback(async () => {
    const prevUid = pendingGoogleProfileRef.current?.userId || authSessionRef.current?.userId || '';
    authSessionRef.current = null;
    setAuthSession(null);
    setServerProfile(null);
    setProfileError(null);
    setProfileGateStatus('idle');
    pendingGoogleProfileRef.current = null;
    setPendingGoogleProfile(null);
    resetInMemoryUserSession();
    try {
      await supabase.auth.signOut();
    } catch (e) {}
    try {
      await releaseExamGuardScreenCaptureAsync();
    } catch (e) {}
    await purgeAccountStorageAsync(prevUid);
    refreshAllEkoPuncakWidgets(null).catch(() => {});
  }, [purgeAccountStorageAsync, resetInMemoryUserSession]);

  const signOut = useCallback(async () => {
    const prevUid = stateRef.current?.user?.id || authSessionRef.current?.userId;
    authSessionRef.current = null;
    setAuthSession(null);
    setServerProfile(null);
    setProfileError(null);
    setProfileGateStatus('idle');
    pendingGoogleProfileRef.current = null;
    setPendingGoogleProfile(null);
    resetInMemoryUserSession();
    try {
      await releaseExamGuardScreenCaptureAsync();
    } catch (e) {}
    try {
      await supabase.auth.signOut();
    } catch (e) {}
    await purgeAccountStorageAsync(prevUid);
    refreshAllEkoPuncakWidgets(null).catch(() => {});
  }, [purgeAccountStorageAsync, resetInMemoryUserSession]);

  const resetProgressToZero = useCallback(async () => {
    const uid = stateRef.current?.user?.id;
    if (uid) {
      try {
        await supabase.from(TABLES.subchapterResults).delete().eq('user_id', uid);
      } catch (e) {}
      try {
        await supabase.from(TABLES.userQuestionAttempts).delete().eq('user_id', uid);
      } catch (e) {}
      try {
        await clearOsnProgressOnSignOutAsync(uid, AsyncStorage);
      } catch (e) {}
      try {
        await clearAllUserExamGuardStorageAsync(uid, AsyncStorage);
      } catch (e) {}
      try {
        await clearHistoryAsync(uid);
      } catch (e) {}
      try {
        await clearWrongQuestionsAsync(uid);
      } catch (e) {}
      try {
        await AsyncStorage.multiRemove([
          `@ekopuncak_hots_progress_v1_${uid}`,
          `ekopuncak_soluna_companion_v1_${uid}`,
          WIDGET_STORAGE_KEY,
        ]);
      } catch (e) {}
    }
    maxObservedCloudProgressRef.current = { uid: uid || '', xp: 0, seasonXp: 0, mountainCount: 0 };
    updateState(
      (prev) => {
        const clean = createZeroState({
          ...prev.user,
          avatarConfig: prev.user.avatarConfig,
        });
        const cleanPrefs = { ...(prev.prefs || {}) };
        delete cleanPrefs.qbAttempts;
        delete cleanPrefs.qbResults;
        return {
          ...clean,
          prefs: applyDevicePrefsOverStatePrefs(cleanPrefs, devicePrefsRef.current),
        };
      },
      { immediateCloud: true, allowZeroOverwrite: true }
    );
  }, [updateState]);

  // deleteAccount didefinisikan setelah getAccountSecurityInfo agar dapat melakukan verifikasi ulang (re-auth) + RPC delete_own_account() secara aman.

  // Progress, Grade Upgrade & Avatar Helpers
  const updateProfile = useCallback(
    (patch = {}) => {
      updateState(
        (prev) => {
          const lockedGrade = parseValidGrade(prev.user?.kelas ?? prev.grade) || 11;
          const safePatch = { ...patch };
          delete safePatch.kelas;
          delete safePatch.grade;
          if (safePatch.school != null) {
            const ns = normalizeSchoolName(safePatch.school);
            if (ns) {
              safePatch.school = ns;
              safePatch.schoolName = ns;
            }
          }
          if (safePatch.schoolName != null) {
            const ns = normalizeSchoolName(safePatch.schoolName);
            if (ns) {
              safePatch.schoolName = ns;
              safePatch.school = ns;
            }
          }
          const mergedUser = { ...prev.user, ...safePatch, kelas: lockedGrade };
          const normAv = normalizeAvatarConfig(mergedUser);
          mergedUser.avatarConfig = normAv;
          mergedUser.avatarType = normAv.type;
          mergedUser.avatarInitials = normAv.initials;
          mergedUser.avatarColor = normAv.initialColor;
          const photoUrl = normAv.type === 'upload' ? normAv.uploadDataUrl : '';
          mergedUser.avatarUrl = photoUrl;
          mergedUser.avatar_url = photoUrl;
          mergedUser.avatarImage = photoUrl;
          mergedUser.avatar_image = photoUrl;
          return {
            ...prev,
            grade: lockedGrade,
            user: mergedUser,
          };
        },
        { immediateCloud: true }
      );
    },
    [updateState]
  );

  /* Satu-satunya fungsi resmi untuk "Ubah Tingkat Kelas / Naik Kelas" dari Pengaturan */
  const changeUserGrade = useCallback(
    async (nextGrade) => {
      const g = parseValidGrade(nextGrade);
      if (!g) return { ok: false, error: 'Tingkat kelas tidak valid.' };
      const cur = stateRef.current;
      if (!cur) return { ok: false, error: 'Sesi pengguna tidak ditemukan.' };
      const nextChId = g === 10 ? 'k10-1' : g === 11 ? 'k11-1' : 'k12-1';
      const nowIso = new Date().toISOString();
      const nextPrefs =
        cur.prefs && typeof cur.prefs === 'object'
          ? {
              ...cur.prefs,
              ...(cur.prefs.onboarding && typeof cur.prefs.onboarding === 'object'
                ? { onboarding: { ...cur.prefs.onboarding, grade: g } }
                : {}),
            }
          : cur.prefs;
      const nextState = {
        ...cur,
        grade: g,
        activeChapterId: nextChId,
        prefs: nextPrefs,
        user: {
          ...cur.user,
          kelas: g,
        },
      };
      setState(nextState);
      stateRef.current = nextState;
      setServerProfile((prev) => (prev ? { ...prev, grade: g, updated_at: nowIso } : prev));
      setActiveRoom(null);
      setRooms([]);
      setLeaderboard([]);
      await saveLocalState(nextState);
      suppressPullRef.current = Date.now() + 3000;
      await pushStateToCloud(nextState, { force: true });

      const curUid = String(cur.user?.id || '').trim();
      const isStudent = cur.user?.role !== 'teacher';
      if (curUid) {
        try {
          const { data: sessData } = await supabase.auth.getSession();
          const authUser = sessData?.session?.user || authSessionRef.current?.authUser || null;
          if (!authUser?.id || String(authUser.id) === curUid) {
            const existingOb =
              authUser?.user_metadata?.ekopuncak_onboarding &&
              typeof authUser.user_metadata.ekopuncak_onboarding === 'object'
                ? normalizeStudentOnboardingState(authUser.user_metadata.ekopuncak_onboarding)
                : null;
            const metaPatch = {
              grade: g,
              grade_level: g,
              ...(isStudent
                ? {
                    ekopuncak_onboarding: normalizeStudentOnboardingState({
                      ...(existingOb || {}),
                      onboarding_done: true,
                      grade_level: g,
                    }),
                  }
                : {}),
            };
            const updRes = await supabase.auth.updateUser({ data: metaPatch });
            if (updRes?.data?.user && authSessionRef.current?.userId === curUid) {
              const nextSess = {
                ...authSessionRef.current,
                authUser: updRes.data.user,
              };
              authSessionRef.current = nextSess;
              setAuthSession(nextSess);
            }
          }
        } catch (e) {
          devWarn('[EkoPuncak Mobile Grade] Sync user_metadata tertunda:', e?.message || e);
        }
      }

      refreshLeaderboard(g);
      refreshLobbyRooms(g);
      return { ok: true, grade: g };
    },
    [pushStateToCloud, refreshLeaderboard, refreshLobbyRooms, saveLocalState]
  );

  const togglePref = useCallback(
    (key, value) => {
      const { devicePatch, hasDeviceFields, hasAccountFields } = extractDevicePrefsPatch({ [key]: value });
      if (hasDeviceFields) {
        persistLocalDevicePrefs(devicePatch).catch(() => {});
      }
      updateState(
        (prev) => {
          const nextRaw = { ...(prev.prefs || {}), [key]: value };
          const nextPrefs = hasDeviceFields
            ? applyDevicePrefsOverStatePrefs(nextRaw, normalizeDevicePrefs(devicePatch, devicePrefsRef.current))
            : nextRaw;
          return {
            ...prev,
            prefs: nextPrefs,
          };
        },
        { immediateCloud: false, skipCloud: !hasAccountFields }
      );
    },
    [persistLocalDevicePrefs, updateState]
  );

  const updatePreferences = useCallback(
    async (patch = {}) => {
      const { devicePatch, hasDeviceFields, hasAccountFields } = extractDevicePrefsPatch(patch);
      let lockedDevice = devicePrefsRef.current;
      if (hasDeviceFields) {
        // Simpan segera ke 1 key AsyncStorage perangkat lokal (DEVICE_PREFS_STORAGE_KEY)
        lockedDevice = await persistLocalDevicePrefs(devicePatch);
      }

      const curNow = stateRef.current?.prefs || {};
      const mergedRawSnapshot = {
        ...curNow,
        ...patch,
        notifications: { ...(curNow.notifications || {}), ...(patch.notifications || {}) },
        accessibility: { ...(curNow.accessibility || {}), ...(patch.accessibility || {}) },
        privacy: { ...(curNow.privacy || {}), ...(patch.privacy || {}) },
      };
      const nextPrefsSnapshot = applyDevicePrefsOverStatePrefs(mergedRawSnapshot, lockedDevice);

      updateState(
        (prev) => {
          const cur = prev.prefs || {};
          const merged = {
            ...cur,
            ...patch,
            notifications: { ...(cur.notifications || {}), ...(patch.notifications || {}) },
            accessibility: { ...(cur.accessibility || {}), ...(patch.accessibility || {}) },
            privacy: { ...(cur.privacy || {}), ...(patch.privacy || {}) },
          };
          return { ...prev, prefs: applyDevicePrefsOverStatePrefs(merged, lockedDevice) };
        },
        { immediateCloud: hasAccountFields, skipCloud: !hasAccountFields }
      );

      // Hanya dorong preferensi level akun (bukan tema/bahasa/audio/pengingat perangkat lokal) ke cloud saat sudah terhidrasi
      const uid = stateRef.current?.user?.id;
      if (hasAccountFields && hasHydratedRef.current && uid && nextPrefsSnapshot) {
        try {
          const { error: prefErr } = await supabase
            .from(TABLES.profiles)
            .update({ preferences: nextPrefsSnapshot, updated_at: new Date().toISOString() })
            .eq('id', uid);
          if (prefErr) {
            devWarn('[EkoPuncak Mobile Prefs] Sinkron preferences tertunda:', prefErr.code || '', prefErr.message || prefErr);
          }
        } catch (e) {
          devWarn('[EkoPuncak Mobile Prefs] Exception update public.profiles.preferences:', e?.message || e);
        }
      }
      return nextPrefsSnapshot;
    },
    [persistLocalDevicePrefs, updateState]
  );

  const resetMountainProgress = useCallback(async () => {
    const emptyTrail = { pos: 0, attempts: 0, summits: 0, best: null, runs: [] };
    updateState(
      (prev) => ({
        ...prev,
        mountain: {
          mikro: { ...emptyTrail },
          makro: { ...emptyTrail },
          akuntansi: { ...emptyTrail },
        },
      }),
      { immediateCloud: true }
    );
    const uid = stateRef.current?.user?.id;
    if (uid) {
      try {
        await supabase.from(TABLES.mountain).delete().eq('user_id', uid);
      } catch (e) {}
    }
    return { ok: true };
  }, [updateState]);

  const clearOfflineCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem('ekopuncak_hots_cache_v1');
      await AsyncStorage.removeItem('ekopuncak_offline_pdfs_v1');
    } catch (e) {}
    return { ok: true };
  }, []);

  const syncVerifiedEmailToCloud = useCallback(
    async (userId, verifiedEmail) => {
      const uid = String(userId || stateRef.current?.user?.id || '').trim();
      const cleanEmail = String(verifiedEmail || '').trim().toLowerCase();
      if (!uid || !cleanEmail) return { ok: false };

      setState((prev) => {
        if (!prev || !prev.user) return prev;
        if (String(prev.user.email || '').trim().toLowerCase() === cleanEmail) return prev;
        const next = { ...prev, user: { ...prev.user, email: cleanEmail } };
        stateRef.current = next;
        saveLocalState(next);
        return next;
      });

      const curUser = stateRef.current?.user;
      if (curUser?.role === 'teacher' && (curUser.nuptk || curUser.nip)) {
        registerLocalIdentity({ nuptk: curUser.nuptk, nip: curUser.nip, email: cleanEmail }).catch(() => {});
      }

      const nowIso = new Date().toISOString();
      try {
        await supabase.from(TABLES.profiles).update({ email: cleanEmail, updated_at: nowIso }).eq('id', uid);
      } catch (e) {}
      try {
        await supabase.from(TABLES.userSyncState).update({ email: cleanEmail, updated_at: nowIso }).eq('user_id', uid);
      } catch (e) {}
      return { ok: true, email: cleanEmail };
    },
    [saveLocalState]
  );

  const getAccountSecurityInfo = useCallback(async () => {
    let authUser = null;
    try {
      const { data: uData } = await supabase.auth.getUser();
      if (uData?.user?.id) authUser = uData.user;
    } catch (e) {}
    if (!authUser) {
      try {
        const { data: sData } = await supabase.auth.getSession();
        if (sData?.session?.user?.id) authUser = sData.session.user;
      } catch (e) {}
    }

    const providerSet = new Set();
    if (authUser?.app_metadata) {
      if (typeof authUser.app_metadata.provider === 'string' && authUser.app_metadata.provider.trim()) {
        providerSet.add(authUser.app_metadata.provider.trim().toLowerCase());
      }
      if (Array.isArray(authUser.app_metadata.providers)) {
        authUser.app_metadata.providers.forEach((p) => {
          if (typeof p === 'string' && p.trim()) providerSet.add(p.trim().toLowerCase());
        });
      }
    }
    if (Array.isArray(authUser?.identities)) {
      authUser.identities.forEach((ident) => {
        if (ident && typeof ident.provider === 'string' && ident.provider.trim()) {
          providerSet.add(ident.provider.trim().toLowerCase());
        }
      });
    }

    const providers = Array.from(providerSet);
    const hasEmailProvider = providers.length ? providers.includes('email') : true;
    const isGoogleOnly = providers.includes('google') && !providers.includes('email');
    const isOAuthOnly = providers.length > 0 && !providers.includes('email');
    const primaryProvider = isGoogleOnly
      ? 'google'
      : providers.includes('email')
        ? 'email'
        : providers[0] || 'email';
    const verifiedEmail = String(authUser?.email || stateRef.current?.user?.email || '').trim().toLowerCase();
    const pendingNewEmail = String(authUser?.new_email || '').trim().toLowerCase();

    if (authUser?.id && authUser?.email) {
      const localEmail = String(stateRef.current?.user?.email || '').trim().toLowerCase();
      if (localEmail && localEmail !== verifiedEmail) {
        syncVerifiedEmailToCloud(authUser.id, verifiedEmail).catch(() => {});
      }
    }

      return {
      isCloudSession: Boolean(authUser?.id),
      userId: authUser?.id || stateRef.current?.user?.id || '',
      email: verifiedEmail,
      pendingNewEmail,
      providers,
      primaryProvider,
      hasEmailProvider,
      isGoogleOnly,
      isOAuthOnly,
    };
  }, [syncVerifiedEmailToCloud]);

  const deleteAccount = useCallback(
    async ({ password = '', confirmText = '' } = {}) => {
      const info = await getAccountSecurityInfo();
      const uid = String(info?.userId || stateRef.current?.user?.id || '').trim();
      const cleanEmail = String(info?.email || stateRef.current?.user?.email || '').trim().toLowerCase();
      const isOAuthOnly = Boolean(info?.isOAuthOnly);

      if (!info?.isCloudSession || !uid) {
        return {
          ok: false,
          code: 'SESSION_EXPIRED',
          error: 'Sesi login Anda sudah berakhir atau tidak terhubung ke server. Silakan masuk ulang terlebih dahulu.',
        };
      }

      // 1. Verifikasi ulang (re-auth) wajib sebelum penghapusan permanen server-side
      if (!isOAuthOnly) {
        const pwd = String(password || '');
        if (!pwd) {
          return {
            ok: false,
            code: 'PASSWORD_REQUIRED',
            error: 'Masukkan kata sandi Anda saat ini untuk mengonfirmasi penghapusan akun.',
          };
        }
        if (!cleanEmail) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Alamat email akun tidak ditemukan. Silakan masuk ulang lalu coba lagi.',
          };
        }
        const { data: verifyData, error: verifyErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: pwd,
        });
        if (verifyErr) {
          const em = String(verifyErr.message || '');
          if (/rate limit|too many/i.test(em)) {
            return {
              ok: false,
              code: 'RATE_LIMITED',
              error: 'Terlalu banyak percobaan kata sandi. Tunggu sebentar lalu coba lagi.',
            };
          }
          if (/network|fetch|timeout/i.test(em)) {
            return {
              ok: false,
              code: 'NETWORK_ERROR',
              error: 'Koneksi internet terputus saat memverifikasi kata sandi. Penghapusan dibatalkan.',
            };
          }
          return {
            ok: false,
            code: 'WRONG_PASSWORD',
            error: 'Kata sandi salah. Penghapusan akun dibatalkan.',
          };
        }
        if (verifyData?.user?.id && verifyData.user.id !== uid) {
          return {
            ok: false,
            code: 'SESSION_MISMATCH',
            error: 'Sesi akun tidak cocok. Muat ulang aplikasi lalu coba lagi.',
          };
        }
      } else {
        const expectedConfirm = cleanEmail || 'HAPUS AKUN';
        const typed = String(confirmText || '').trim().toLowerCase();
        if (!typed || typed !== expectedConfirm.toLowerCase()) {
          return {
            ok: false,
            code: 'CONFIRM_TEXT_MISMATCH',
            error: cleanEmail
              ? `Ketik alamat email akun Anda (${cleanEmail}) secara persis untuk melanjutkan.`
              : 'Ketik HAPUS AKUN secara persis untuk melanjutkan.',
          };
        }
        const { data: sessData } = await supabase.auth.getSession();
        if (!sessData?.session?.access_token) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Sesi Google Anda sudah berakhir. Silakan masuk ulang sebelum menghapus akun.',
          };
        }
      }

      // 2. Best-effort bersihkan berkas avatar user di Storage sebelum auth.users dihapus (non-blocking)
      try {
        const { data: files } = await supabase.storage.from('avatars').list(uid, { limit: 25 });
        const paths = Array.isArray(files) ? files.filter((f) => f?.name).map((f) => `${uid}/${f.name}`) : [];
        if (paths.length) {
          await supabase.storage.from('avatars').remove(paths);
        }
      } catch (e) {}

      // 3. Penghapusan permanen server-side via SQL RPC SECURITY DEFINER (public.* + auth.users)
      const { data: rpcData, error: rpcErr } = await supabase.rpc('delete_own_account');
      if (rpcErr || !rpcData || rpcData.ok !== true) {
        const errCode = String(rpcErr?.code || '');
        const errMsg = String(rpcErr?.message || '');
        if (
          errCode === 'PGRST202' ||
          errCode === '42883' ||
          /Could not find the function|function .*delete_own_account.* does not exist/i.test(errMsg)
        ) {
          return {
            ok: false,
            code: 'RPC_MISSING',
            error: 'Layanan penghapusan akun di server EkoPuncak belum siap. Penghapusan dibatalkan demi keamanan data.',
          };
        }
        if (errCode === '28000' || errCode === 'PGRST301' || /NOT_AUTHENTICATED|JWT|expired/i.test(errMsg)) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Sesi autentikasi tidak valid atau berakhir. Silakan masuk ulang lalu coba lagi.',
          };
        }
        if (errCode === '23503' || /foreign key/i.test(errMsg)) {
          return {
            ok: false,
            code: 'FK_CONSTRAINT',
            error: 'Penghapusan akun terhenti oleh relasi data di server (foreign key constraint). Akun Anda tidak dihapus.',
          };
        }
        if (/network|fetch|timeout/i.test(errMsg)) {
          return {
            ok: false,
            code: 'NETWORK_ERROR',
            error: 'Gagal menghubungi server untuk menghapus akun. Periksa koneksi internet Anda lalu coba lagi.',
          };
        }
        return {
          ok: false,
          code: 'SERVER_DELETE_FAILED',
          error: 'Gagal menghapus akun secara permanen di server. Silakan coba lagi beberapa saat lagi.',
        };
      }

      // 4. HANYA setelah server mengonfirmasi sukses: bersihkan seluruh cache lokal & signOut lokal
      try {
        await AsyncStorage.multiRemove([
          STATE_KEY,
          CHAT_KEY,
          userStateKey(uid),
          getLegacyUserStateKey(uid),
          userChatKey(uid),
          getLegacyUserChatKey(uid),
          `${uid}:ekopuncak_onboarding`,
          `${uid}:ekopuncak_teacher_onboarding`,
          '@ekopuncak_onboarding_draft',
          '@ekopuncak_pending_otp_signup_v1',
          'ekopuncak_hots_cache_v1',
          'ekopuncak_offline_pdfs_v1',
        ].filter(Boolean));
      } catch (e) {}

      await signOut();
      return { ok: true, deletedUserId: uid };
    },
    [getAccountSecurityInfo, signOut]
  );

  const changePassword = useCallback(
    async ({ currentPassword = '', newPassword = '', confirmPassword = '' } = {}) => {
      const curPwd = String(currentPassword || '');
      const nextPwd = String(newPassword || '');
      const confPwd = String(confirmPassword || '');

      const info = await getAccountSecurityInfo();
      if (!info.isCloudSession || !info.email) {
        return { ok: false, code: 'SESSION_EXPIRED' };
      }
      if (!info.isOAuthOnly && !curPwd) {
        return { ok: false, code: 'CURRENT_PASSWORD_REQUIRED' };
      }
      if (nextPwd.length < 8) {
        return { ok: false, code: 'PASSWORD_MIN_LENGTH' };
      }
      if (nextPwd !== confPwd) {
        return { ok: false, code: 'PASSWORD_MISMATCH' };
      }
      if (!info.isOAuthOnly && curPwd === nextPwd) {
        return { ok: false, code: 'PASSWORD_SAME' };
      }

      if (!info.isOAuthOnly) {
        const { error: verifyErr } = await supabase.auth.signInWithPassword({
          email: info.email,
          password: curPwd,
        });
        if (verifyErr) {
          const em = String(verifyErr.message || '');
          if (/rate limit|too many/i.test(em)) {
            return { ok: false, code: 'RATE_LIMITED' };
          }
          return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
        }
      }

      const { error: updErr } = await supabase.auth.updateUser({ password: nextPwd });
      if (updErr) {
        const em = String(updErr.message || '');
        if (/same_password|different from the old password/i.test(em)) {
          return { ok: false, code: 'PASSWORD_SAME' };
        }
        if (/weak_password|Password should be at least/i.test(em)) {
          return { ok: false, code: 'PASSWORD_MIN_LENGTH' };
        }
        if (/rate limit|too many/i.test(em)) {
          return { ok: false, code: 'RATE_LIMITED' };
        }
        if (/session|jwt|unauthorized|not authenticated/i.test(em)) {
          return { ok: false, code: 'SESSION_EXPIRED' };
        }
        return { ok: false, code: 'GENERIC', detail: em };
      }

      return { ok: true, wasOAuthSet: info.isOAuthOnly };
    },
    [getAccountSecurityInfo]
  );

  const changeEmail = useCallback(
    async ({ newEmail = '', currentPassword = '' } = {}) => {
      const cleanNew = String(newEmail || '').trim().toLowerCase();
      const curPwd = String(currentPassword || '');
      const emailRe = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

      if (!emailRe.test(cleanNew)) {
        return { ok: false, code: 'INVALID_EMAIL' };
      }

      const info = await getAccountSecurityInfo();
      if (!info.isCloudSession || !info.email) {
        return { ok: false, code: 'SESSION_EXPIRED' };
      }
      if (cleanNew === info.email) {
        return { ok: false, code: 'SAME_EMAIL' };
      }

      if (!info.isOAuthOnly) {
        if (!curPwd) {
          return { ok: false, code: 'CURRENT_PASSWORD_REQUIRED' };
        }
        const { error: verifyErr } = await supabase.auth.signInWithPassword({
          email: info.email,
          password: curPwd,
        });
        if (verifyErr) {
          const em = String(verifyErr.message || '');
          if (/rate limit|too many/i.test(em)) {
            return { ok: false, code: 'RATE_LIMITED' };
          }
          return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
        }
      }

      const { data, error } = await supabase.auth.updateUser({ email: cleanNew });
      if (error) {
        const em = String(error.message || '');
        if (/already registered|already been registered|email_exists|duplicate|already in use/i.test(em)) {
          return { ok: false, code: 'EMAIL_TAKEN' };
        }
        if (/valid email|invalid email|Unable to validate email/i.test(em)) {
          return { ok: false, code: 'INVALID_EMAIL' };
        }
        if (/rate limit|too many|over_email_send_rate_limit|only request this after/i.test(em)) {
          return { ok: false, code: 'RATE_LIMITED' };
        }
        if (/session|jwt|unauthorized|not authenticated/i.test(em)) {
          return { ok: false, code: 'SESSION_EXPIRED' };
        }
        return { ok: false, code: 'GENERIC', detail: em };
      }

      const updatedUser = data?.user || null;
      const appliedImmediately = Boolean(
        updatedUser &&
          String(updatedUser.email || '').trim().toLowerCase() === cleanNew &&
          !updatedUser.new_email
      );
      if (appliedImmediately) {
        await syncVerifiedEmailToCloud(updatedUser.id || info.userId, cleanNew);
        return { ok: true, immediate: true, email: cleanNew };
      }

      return { ok: true, immediate: false, pendingEmail: cleanNew };
    },
    [getAccountSecurityInfo, syncVerifiedEmailToCloud]
  );

  const submitFeedback = useCallback(
    async ({ category = 'feature', rating = 5, message = '', currentView = 'settings' } = {}) => {
      const cleanMsg = String(message || '').trim();
      if (cleanMsg.length < 10) {
        return { ok: false, code: 'MIN_LENGTH', error: 'Pesan masukan minimal 10 karakter.' };
      }
      if (cleanMsg.length > 2000) {
        return { ok: false, code: 'MAX_LENGTH', error: 'Pesan masukan maksimal 2000 karakter.' };
      }

      const catMap = {
        feature: 'feature',
        saran: 'feature',
        bug: 'bug',
        content: 'content',
        konten: 'content',
        other: 'other',
        lainnya: 'other',
      };
      const canonicalCat = catMap[String(category || '').trim().toLowerCase()] || 'other';
      const intRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));

      let accessToken = '';
      try {
        const { data: sData } = await supabase.auth.getSession();
        let sess = sData?.session;
        if (sess?.access_token) {
          const expMs = Number(sess.expires_at || 0) * 1000;
          if (expMs && expMs - Date.now() < 60_000) {
            const { data: refData } = await supabase.auth.refreshSession().catch(() => ({ data: null }));
            if (refData?.session?.access_token) sess = refData.session;
          }
          accessToken = sess.access_token;
        }
      } catch (e) {}

      if (!accessToken) {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Sesi masuk tidak valid.' };
      }

      try {
        const res = await fetch('https://www.ekopuncak.my.id/api/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            category: canonicalCat,
            rating: intRating,
            message: cleanMsg,
            platform: 'mobile',
            appVersion: '1.6.0',
            currentView: String(currentView || 'settings').slice(0, 80),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) {
          return {
            ok: false,
            status: res.status,
            code: data?.code || (res.status === 429 ? 'RATE_LIMITED' : res.status === 401 ? 'UNAUTHORIZED' : 'FAILED'),
            retryAfterSec: data?.retryAfterSec || 0,
            error: data?.error || 'Gagal mengirim masukan.',
          };
        }
        return {
          ok: true,
          status: 200,
          id: data.id || null,
          archived: Boolean(data.archived),
          message: data.message || '',
        };
      } catch (err) {
        return {
          ok: false,
          status: 0,
          code: 'NETWORK_ERROR',
          error: (err && err.message) || 'Koneksi terputus.',
        };
      }
    },
    []
  );

  const addXP = useCallback(
    (amount = 0) => {
      const gain = Math.max(0, Number(amount) || 0);
      if (!gain) return;
      updateState((prev) => {
        const today = todayKey();
        const xpApplied = applyXpGainToState(prev, gain);
        const draft = {
          ...prev,
          season: xpApplied.season,
          user: xpApplied.user,
          counters: recordXpInCounters(prev.counters, gain, today),
        };
        return finalizeProgressDraft(draft, { recordActivity: true });
      });
    },
    [updateState]
  );

  const dismissSeasonResetNotice = useCallback(() => {
    updateState(
      (prev) => {
        if (!prev?.season?.pendingResetNotice) return prev;
        return {
          ...prev,
          season: {
            ...prev.season,
            pendingResetNotice: null,
          },
        };
      },
      { immediateCloud: false, silentCosmetics: true }
    );
  }, [updateState]);

  const recordCheckpointResult = useCallback(
    (trailId, nodeIndex, score, total, elapsedMs = null) => {
      if (!actionLockRef.current.tryAcquire(`cp:${trailId}:${nodeIndex}`, 2500)) {
        return { passed: false, xpGain: 0, deduplicated: true };
      }
      const passed = score >= Math.max(1, Math.ceil(total * 0.6));
      const trail = TRAILS.find((t) => t.id === trailId) || TRAILS[0];
      const maxP = trail.maxPos || 12;
      const xpGain = passed ? 80 + nodeIndex * 20 : 0;
      const cleanElapsed = Number(elapsedMs) > 0 ? Math.round(Number(elapsedMs)) : null;

      updateState(
        (prev) => {
          const curT = prev.mountain?.[trailId] || { pos: 0, attempts: 0, summits: 0, correct: 0, wrong: 0, best: null };
          const nextPos = passed ? Math.min(maxP, Math.max(curT.pos || 0, nodeIndex)) : Math.max(0, curT.pos || 0);
          const reachedSummit = passed && nextPos >= maxP;
          const totalGain = xpGain + (reachedSummit ? 200 : 0);
          const xpApplied = applyXpGainToState(prev, totalGain);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const chNode = trail.nodes?.[nodeIndex];
          const chId = chNode?.chapter;
          const nextChapters = { ...prev.chapters };
          if (chId && passed) {
            nextChapters[chId] = { read: true, quiz: { score, total, pct: Math.round((score / Math.max(1, total)) * 100) } };
          }
          const accPct = total > 0 ? Math.round((score / total) * 100) : 100;
          const wrongDelta = Math.max(0, Number(total || 0) - Number(score || 0));
          const nextBest = passed && cleanElapsed
            ? (!curT.best || cleanElapsed < Number(curT.best) ? cleanElapsed : Number(curT.best))
            : (curT.best || null);
          const draft = {
            ...prev,
            chapters: nextChapters,
            mountain: {
              ...prev.mountain,
              [trailId]: {
                ...curT,
                pos: nextPos,
                attempts: (curT.attempts || 0) + 1,
                summits: reachedSummit ? (curT.summits || 0) + 1 : curT.summits || 0,
                correct: (Number(curT.correct) || 0) + Math.max(0, Number(score) || 0),
                wrong: (Number(curT.wrong) || 0) + wrongDelta,
                best: nextBest,
              },
            },
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...recordXpInCounters(prev.counters, totalGain, today),
              posDay: (isSameDay ? prev.counters.posDay || 0 : 0) + (passed ? 1 : 0),
              posAcc80Day: (isSameDay ? prev.counters.posAcc80Day || 0 : 0) + (passed && accPct >= 80 ? 1 : 0),
              quizDay: (isSameDay ? prev.counters.quizDay || 0 : 0) + 1,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      if (passed) {
        emitLessonCompletion('checkpoint');
      }
      return { passed, xpGain };
    },
    [emitLessonCompletion, updateState]
  );

  const markHybridQuestionsSeen = useCallback(
    (ids = [], { pushCloud = false } = {}) => {
      const clean = Array.isArray(ids) ? ids.filter(Boolean).map(String) : [];
      if (!clean.length) return;
      updateState(
        (prev) => {
          const merged = Array.from(new Set([...(Array.isArray(prev.seenQuestionIds) ? prev.seenQuestionIds : []), ...clean])).slice(-800);
          return { ...prev, seenQuestionIds: merged };
        },
        { immediateCloud: pushCloud }
      );
    },
    [updateState]
  );

  const markExpeditionStorySeen = useCallback(
    (kind, id) => {
      const bucket = kind === 'summits' ? 'summits' : 'levels';
      const key = String(id || '');
      if (!key) return;
      updateState(
        (prev) => {
          const prevProg =
            prev.mountainExpeditionProgress && typeof prev.mountainExpeditionProgress === 'object'
              ? prev.mountainExpeditionProgress
              : { schemaVersion: 2, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } };
          const prevSeen =
            prevProg.seenStories && typeof prevProg.seenStories === 'object'
              ? prevProg.seenStories
              : { levels: [], summits: [] };
          const curArr = Array.isArray(prevSeen[bucket]) ? prevSeen[bucket] : [];
          if (curArr.includes(key)) return prev;
          return {
            ...prev,
            mountainExpeditionProgress: {
              ...prevProg,
              schemaVersion: Math.max(2, Number(prevProg.schemaVersion) || 0),
              seenStories: {
                levels: Array.isArray(prevSeen.levels) ? prevSeen.levels : [],
                summits: Array.isArray(prevSeen.summits) ? prevSeen.summits : [],
                [bucket]: [...curArr, key],
              },
            },
          };
        },
        { immediateCloud: true }
      );
    },
    [updateState]
  );

  const recordExpeditionPosResult = useCallback(
    ({ mountainId, posIndex, score, total, elapsedMs = null, answeredIds = [], comboBonusXp = 0 }) => {
      const mtn = MOUNTAIN_BY_ID[mountainId];
      if (!mtn) return { passed: false, posStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isSummitPass: false, xpGain: 0 };
      if (!actionLockRef.current.tryAcquire(`pos:${mountainId}:${posIndex}`, 2500)) {
        return { passed: false, posStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isSummitPass: false, xpGain: 0, deduplicated: true };
      }
      const safeTotal = Math.max(1, Number(total) || 1);
      const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
      const accuracyPct = Math.round((safeScore / safeTotal) * 100);
      const posStars = calcStars(accuracyPct);
      const passed = posStars >= 1;
      const safeComboXp = Math.max(0, Math.round(Number(comboBonusXp) || 0));
      let summaryOut = {
        passed,
        posStars,
        accuracyPct,
        mountainStars: 0,
        conqueredNow: false,
        isSummitPass: passed && Number(posIndex) >= Number(mtn.postCount),
        conqueredAt: new Date().toISOString(),
        xpGain: 0,
        comboBonusXp: safeComboXp,
        rewardId: null,
        rewardName: null,
      };

      updateState(
        (prev) => {
          const prevProg = mergeExpeditionProgress(prev.mountainExpeditionProgress, null);
          const prevMtns = prevProg.mountains && typeof prevProg.mountains === 'object' ? prevProg.mountains : {};
          const cur = prevMtns[mountainId]
            ? {
                ...prevMtns[mountainId],
                posStars: { ...(prevMtns[mountainId].posStars || {}) },
                posAccuracy: { ...(prevMtns[mountainId].posAccuracy || {}) },
                chapters: { ...(prevMtns[mountainId].chapters || {}) },
              }
            : {
                completedPos: 0,
                posStars: {},
                posAccuracy: {},
                stars: 0,
                conquered: false,
                conqueredAt: null,
                bestTimeMs: null,
                endlessWave: 0,
                rewardClaimed: false,
                chapters: {},
                progressScope: ISOLATED_PROGRESS_SCOPE,
                isolated: true,
              };
          const prevStars = Number(cur.stars) || 0;
          const posKey = String(posIndex);
          const nextRewards = Array.isArray(prevProg.unlockedRewards) ? [...prevProg.unlockedRewards] : [];

          if (passed) {
            cur.posStars[posKey] = Math.max(Number(cur.posStars[posKey]) || 0, posStars);
            cur.posAccuracy[posKey] = Math.max(Number(cur.posAccuracy[posKey]) || 0, accuracyPct);
            cur.completedPos = Math.max(Number(cur.completedPos) || 0, Number(posIndex) || 0);
            for (let pFill = 1; pFill <= cur.completedPos; pFill += 1) {
              const pkFill = String(pFill);
              if ((Number(cur.posStars[pkFill]) || 0) < 1) {
                cur.posStars[pkFill] = 1;
              }
            }
            const prevCh = cur.chapters[posKey] && typeof cur.chapters[posKey] === 'object' ? cur.chapters[posKey] : {};
            cur.chapters[posKey] = {
              completedSteps: Array.from(new Set([...STEP_TYPES, ...(Array.isArray(prevCh.completedSteps) ? prevCh.completedSteps : [])])),
              stepStars: { ...(prevCh.stepStars || {}), boss: Math.max(Number(prevCh.stepStars?.boss) || 0, posStars) },
              stepAccuracy: { ...(prevCh.stepAccuracy || {}), boss: Math.max(Number(prevCh.stepAccuracy?.boss) || 0, accuracyPct) },
              chestClaimed: true,
              jumped: Boolean(prevCh.jumped),
              updatedAt: Date.now(),
            };
            if (elapsedMs && Number(elapsedMs) > 0) {
              const ms = Math.round(Number(elapsedMs));
              if (!cur.bestTimeMs || ms < cur.bestTimeMs) cur.bestTimeMs = ms;
            }
            let allCleared = true;
            let accSum = 0;
            for (let p = 1; p <= mtn.postCount; p += 1) {
              const ps = Number(cur.posStars[String(p)]) || 0;
              if (ps < 1) { allCleared = false; break; }
              accSum += Number(cur.posAccuracy[String(p)]) || 60;
            }
            if (mtn.isEndless && posIndex >= mtn.postCount) {
              cur.endlessWave = (Number(cur.endlessWave) || 0) + 1;
              allCleared = true;
              accSum = accuracyPct * mtn.postCount;
            }
            if (allCleared) {
              const avgAcc = accSum / Math.max(1, mtn.postCount);
              cur.stars = Math.max(prevStars, Math.max(1, calcStars(avgAcc)));
              cur.conquered = true;
              if (!cur.conqueredAt) cur.conqueredAt = new Date().toISOString();
              cur.rewardClaimed = true;
              if (mtn.unlockAvatarRewardId && !nextRewards.includes(mtn.unlockAvatarRewardId)) {
                nextRewards.push(mtn.unlockAvatarRewardId);
              }
            }
          }
          cur.progressScope = ISOLATED_PROGRESS_SCOPE;
          cur.isolated = true;
          const reconciledCur = reconcileMountainEntry(mountainId, cur, { trustAuthentic: true }) || cur;
          if (reconciledCur.stars >= 1 && mtn.unlockAvatarRewardId && !nextRewards.includes(mtn.unlockAvatarRewardId)) {
            nextRewards.push(mtn.unlockAvatarRewardId);
          }

          const conqueredNow = prevStars < 1 && reconciledCur.stars >= 1;
          const isSummitPass = passed && Number(posIndex) >= Number(mtn.postCount);
          const xpGain = passed
            ? calculateMountainPosXp(mtn, posStars, { conqueredNow }) + safeComboXp
            : safeComboXp;
          summaryOut = {
            passed,
            posStars,
            accuracyPct,
            mountainStars: reconciledCur.stars,
            conqueredNow,
            isSummitPass,
            conqueredAt: reconciledCur.conqueredAt || new Date().toISOString(),
            xpGain,
            comboBonusXp: safeComboXp,
            rewardId: conqueredNow ? mtn.unlockAvatarRewardId : null,
            rewardName: conqueredNow ? mtn.unlockAvatarRewardName : null,
          };

          const nextMtns = { ...prevMtns, [mountainId]: reconciledCur };
          const nextSeen = Array.from(
            new Set([
              ...(Array.isArray(prev.seenQuestionIds) ? prev.seenQuestionIds : []),
              ...(Array.isArray(answeredIds) ? answeredIds.filter(Boolean).map(String) : []),
            ])
          ).slice(-800);

          const g = Number(prev.user?.kelas || prev.grade) || 11;
          const tid = g === 10 ? 'mikro' : g === 12 ? 'akuntansi' : 'makro';
          const curT = prev.mountain?.[tid] || { pos: 0, attempts: 0, summits: 0, correct: 0, wrong: 0, best: null };
          const maxLegacy = tid === 'mikro' ? 12 : tid === 'akuntansi' ? 9 : 10;
          const totalPosDone = Object.values(nextMtns).reduce((s, item) => s + (Number(item?.completedPos) || 0), 0);
          const xpApplied = applyXpGainToState(prev, xpGain);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;

          const draft = {
            ...prev,
            mountainExpeditionProgress: {
              ...prevProg,
              schemaVersion: EXPEDITION_SCHEMA_VERSION,
              mountains: nextMtns,
              unlockedRewards: nextRewards,
            },
            seenQuestionIds: nextSeen,
            mountain: {
              ...prev.mountain,
              [tid]: {
                ...curT,
                pos: passed ? Math.min(maxLegacy, Math.max(Number(curT.pos) || 0, totalPosDone)) : (Number(curT.pos) || 0),
                attempts: (Number(curT.attempts) || 0) + 1,
                summits: conqueredNow ? (Number(curT.summits) || 0) + 1 : (Number(curT.summits) || 0),
                correct: (Number(curT.correct) || 0) + safeScore,
                wrong: (Number(curT.wrong) || 0) + (safeTotal - safeScore),
              },
            },
            season: xpApplied.season,
            user: xpApplied.user,
            challenges: {
              ...(prev.challenges || { speedrunBest: { 10: 0, 11: 0, 12: 0 }, suddenDeathBest: { 10: 0, 11: 0, 12: 0 }, bossCleared: {} }),
              ...(passed && accuracyPct >= 80 && elapsedMs && Number(elapsedMs) > 0 && Number(elapsedMs) <= 90000
                ? { speedrunFastWin: true }
                : {}),
            },
            counters: {
              ...recordXpInCounters(prev.counters, xpGain, today),
              posDay: (isSameDay ? prev.counters.posDay || 0 : 0) + (passed ? 1 : 0),
              posAcc80Day: (isSameDay ? prev.counters.posAcc80Day || 0 : 0) + (passed && accuracyPct >= 80 ? 1 : 0),
              perfectScoreCount: (Number(prev.counters?.perfectScoreCount) || 0) + (passed && accuracyPct >= 100 ? 1 : 0),
              quizDay: (isSameDay ? prev.counters.quizDay || 0 : 0) + 1,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      if (passed) {
        emitLessonCompletion('mountain_pos');
      }
      return summaryOut;
    },
    [emitLessonCompletion, updateState]
  );

  const recordMountainStepCompletion = useCallback(
    ({
      mountainId,
      posIndex = 1,
      stepId,
      stepType,
      score = null,
      total = null,
      accuracyPct = null,
      elapsedMs = null,
      answeredIds = [],
      wrongIds = [],
      correctIds = [],
      isJumpTest = false,
      passed = null,
      comboBonusXp = 0,
    } = {}) => {
      const mtn = MOUNTAIN_BY_ID[mountainId];
      if (!mtn) {
        return {
          passed: false,
          posStars: 0,
          stepStars: 0,
          accuracyPct: 0,
          mountainStars: 0,
          conqueredNow: false,
          isPosCompleted: false,
          isSummitPass: false,
          xpGain: 0,
          rewardId: null,
          rewardName: null,
        };
      }
      const rawStep = String(stepId || stepType || (isJumpTest ? 'jump_test' : 'boss')).trim().toLowerCase();
      if (!actionLockRef.current.tryAcquire(`step:${mountainId}:${posIndex}:${rawStep}`, 2000)) {
        return {
          passed: false,
          posStars: 0,
          stepStars: 0,
          accuracyPct: 0,
          mountainStars: 0,
          conqueredNow: false,
          isPosCompleted: false,
          isSummitPass: false,
          xpGain: 0,
          deduplicated: true,
        };
      }

      const activeUid = stateRef.current?.user?.id || stateRef.current?.user?.email || 'guest';
      const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
      if (Array.isArray(wrongIds) && wrongIds.length) {
        recordWrongQuestionsAsync({ userId: activeUid, questionIds: wrongIds, mountainId, grade: activeGrade }).catch(() => {});
      }
      if (Array.isArray(correctIds) && correctIds.length) {
        clearWrongQuestionsAsync({ userId: activeUid, questionIds: correctIds }).catch(() => {});
      }

      let summaryOut = {
        passed: false,
        posStars: 0,
        stepStars: 0,
        accuracyPct: 0,
        mountainStars: 0,
        conqueredNow: false,
        isPosCompleted: false,
        isSummitPass: false,
        xpGain: 0,
        rewardId: null,
        rewardName: null,
      };

      updateState(
        (prev) => {
          const prevProg = mergeExpeditionProgress(prev.mountainExpeditionProgress, null);
          const applied = applyMountainStepCompletion(
            prevProg,
            { mountainId, posIndex, stepId, stepType, score, total, accuracyPct, elapsedMs, isJumpTest, passed, comboBonusXp },
            mtn
          );
          summaryOut = applied;

          const nextSeen = Array.from(
            new Set([
              ...(Array.isArray(prev.seenQuestionIds) ? prev.seenQuestionIds : []),
              ...(Array.isArray(answeredIds) ? answeredIds.filter(Boolean).map(String) : []),
            ])
          ).slice(-800);

          const g = Number(prev.user?.kelas || prev.grade) || 11;
          const tid = g === 10 ? 'mikro' : g === 12 ? 'akuntansi' : 'makro';
          const curT = prev.mountain?.[tid] || { pos: 0, attempts: 0, summits: 0, correct: 0, wrong: 0, best: null };
          const maxLegacy = tid === 'mikro' ? 12 : tid === 'akuntansi' ? 9 : 10;
          const totalPosDone = Object.values(applied.nextProgress.mountains || {}).reduce(
            (s, item) => s + (Number(item?.completedPos) || 0),
            0
          );
          const xpApplied = applyXpGainToState(prev, applied.xpGain);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const safeTotal = Math.max(0, Number(total) || 0);
          const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));

          const draft = {
            ...prev,
            mountainExpeditionProgress: applied.nextProgress,
            seenQuestionIds: nextSeen,
            mountain: applied.isPosCompleted
              ? {
                  ...prev.mountain,
                  [tid]: {
                    ...curT,
                    pos: Math.min(maxLegacy, Math.max(Number(curT.pos) || 0, totalPosDone)),
                    attempts: (Number(curT.attempts) || 0) + 1,
                    summits: applied.conqueredNow ? (Number(curT.summits) || 0) + 1 : (Number(curT.summits) || 0),
                    correct: (Number(curT.correct) || 0) + safeScore,
                    wrong: (Number(curT.wrong) || 0) + (safeTotal - safeScore),
                  },
                }
              : prev.mountain,
            season: xpApplied.season,
            user: xpApplied.user,
            challenges: {
              ...(prev.challenges || { speedrunBest: { 10: 0, 11: 0, 12: 0 }, suddenDeathBest: { 10: 0, 11: 0, 12: 0 }, bossCleared: {} }),
              ...(applied.isPosCompleted && applied.accuracyPct >= 80 && elapsedMs && Number(elapsedMs) > 0 && Number(elapsedMs) <= 90000
                ? { speedrunFastWin: true }
                : {}),
            },
            counters: {
              ...recordXpInCounters(prev.counters, applied.xpGain, today),
              posDay: (isSameDay ? prev.counters.posDay || 0 : 0) + (applied.isPosCompleted ? 1 : 0),
              posAcc80Day: (isSameDay ? prev.counters.posAcc80Day || 0 : 0) + (applied.isPosCompleted && applied.accuracyPct >= 80 ? 1 : 0),
              perfectScoreCount: (Number(prev.counters?.perfectScoreCount) || 0) + (applied.isPosCompleted && applied.accuracyPct >= 100 ? 1 : 0),
              quizDay: (isSameDay ? prev.counters.quizDay || 0 : 0) + (safeTotal > 0 ? 1 : 0),
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      if (summaryOut && summaryOut.passed !== false) {
        emitLessonCompletion('mountain_step');
      }
      return summaryOut;
    },
    [emitLessonCompletion, updateState]
  );

  const watchVideoItem = useCallback(
    (videoId, chapterId = null) => {
      if (!videoId) return false;
      let added = false;
      updateState(
        (prev) => {
          const list = Array.isArray(prev.videosWatched) ? prev.videosWatched : [];
          if (list.includes(videoId)) return prev;
          added = true;
          const nextVideos = [...list, videoId];
          const xpApplied = applyXpGainToState(prev, 20);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const nextChapters = chapterId
            ? { ...prev.chapters, [chapterId]: { ...(prev.chapters?.[chapterId] || { read: false, quiz: null }), read: true } }
            : prev.chapters;
          const draft = {
            ...prev,
            chapters: nextChapters,
            videosWatched: nextVideos,
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...recordXpInCounters(prev.counters, 20, today),
              videoDay: (isSameDay ? Number(prev.counters?.videoDay) || 0 : 0) + 1,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      return added;
    },
    [updateState]
  );

  const toggleVideoBookmark = useCallback(
    (videoId) => {
      if (!videoId) return false;
      let nowBookmarked = false;
      updateState((prev) => {
        const list = Array.isArray(prev.videoBookmarks) ? prev.videoBookmarks : [];
        if (list.includes(videoId)) {
          nowBookmarked = false;
          return { ...prev, videoBookmarks: list.filter((x) => x !== videoId) };
        }
        nowBookmarked = true;
        return { ...prev, videoBookmarks: [...list, videoId] };
      });
      return nowBookmarked;
    },
    [updateState]
  );

  const saveVideoNote = useCallback(
    (videoId, noteText) => {
      if (!videoId) return;
      updateState((prev) => ({
        ...prev,
        videoNotes: { ...(prev.videoNotes || {}), [videoId]: String(noteText || '').slice(0, 1500) },
      }));
    },
    [updateState]
  );

  const markPdfRead = useCallback(
    (pdfId, chapterId = null) => {
      if (!pdfId) return false;
      let added = false;
      updateState(
        (prev) => {
          const list = Array.isArray(prev.pdfsRead) ? prev.pdfsRead : [];
          if (list.includes(pdfId)) return prev;
          added = true;
          const nextPdfs = [...list, pdfId];
          const xpApplied = applyXpGainToState(prev, 15);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const nextChapters = chapterId
            ? { ...prev.chapters, [chapterId]: { ...(prev.chapters?.[chapterId] || { read: false, quiz: null }), read: true } }
            : prev.chapters;
          const draft = {
            ...prev,
            chapters: nextChapters,
            pdfsRead: nextPdfs,
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...recordXpInCounters(prev.counters, 15, today),
              pdfDay: (isSameDay ? Number(prev.counters?.pdfDay) || 0 : 0) + 1,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      return added;
    },
    [updateState]
  );

  const normalizeQuestArgs = (a, b) => {
    if (a === 'daily' || a === 'weekly') return { questId: b, period: a };
    return { questId: a, period: b || 'daily' };
  };

  const isQuestClaimed = useCallback((a, b = 'daily') => {
    const { questId, period } = normalizeQuestArgs(a, b);
    const map = stateRef.current?.claimedQuests || {};
    const keys = getQuestClaimKeys(questId, period, todayKey());
    return keys.some((k) => Boolean(map[k]));
  }, []);

  const claimQuest = useCallback(
    (a, b = 'daily', xpReward = 50) => {
      const { questId, period } = normalizeQuestArgs(a, b);
      const today = todayKey();
      const keys = getQuestClaimKeys(questId, period, today);
      const curMap = stateRef.current?.claimedQuests || {};
      if (keys.some((k) => Boolean(curMap[k]))) return false;
      if (!actionLockRef.current.tryAcquire(`quest:${period}:${questId}`, 3000)) return false;

      let claimedNow = false;
      updateState(
        (prev) => {
          const res = applyClaimQuestIdempotent(prev, { keys, xpReward, today });
          if (!res.changed) return prev;
          claimedNow = true;
          return finalizeProgressDraft(res.nextState, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      return claimedNow || true;
    },
    [updateState]
  );

  const recordChallengeRun = useCallback(
    ({ mode, grade, chapterId = null, score = 0, streak = 0, durationSec = 0, passed = false }) => {
      const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : getCurrentGrade();
      let isRecord = false;
      updateState(
        (prev) => {
          const ch = {
            speedrunBest: { 10: 0, 11: 0, 12: 0, ...(prev.challenges?.speedrunBest || {}) },
            suddenDeathBest: { 10: 0, 11: 0, 12: 0, ...(prev.challenges?.suddenDeathBest || {}) },
            bossCleared: { ...(prev.challenges?.bossCleared || {}) },
          };
          if (mode === 'speedrun' && Number(score) > Number(ch.speedrunBest[g] || 0)) {
            ch.speedrunBest[g] = Number(score);
            isRecord = true;
          } else if (mode === 'sudden_death' && Number(streak) > Number(ch.suddenDeathBest[g] || 0)) {
            ch.suddenDeathBest[g] = Number(streak);
            isRecord = true;
          } else if ((mode === 'boss' || mode === 'boss_battle') && chapterId && passed) {
            if (!ch.bossCleared[chapterId]) isRecord = true;
            ch.bossCleared[chapterId] = { score: Number(score), clearedAt: new Date().toISOString() };
          }
          const draft = { ...prev, challenges: ch };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );

      const usr = stateRef.current?.user;
      if (usr?.id) {
        Promise.resolve(
          supabase
            .from(TABLES.challengeScores)
            .insert({
              user_id: usr.id,
              user_name: usr.name || 'Pendaki',
              grade: g,
              mode: mode || 'speedrun',
              chapter_id: chapterId || null,
              score: Number(score) || 0,
              streak: Number(streak) || 0,
              duration_sec: Number(durationSec) || 0,
            })
        ).catch(() => {});
      }
      return { isRecord };
    },
    [getCurrentGrade, updateState]
  );

  const chapterProgress = useCallback((chapterId) => {
    const S = stateRef.current;
    const ch = CHAPTERS.find((c) => c.id === chapterId);
    if (!S || !ch) return 0;
    const detail = computeChapterProgressDetail(ch, S, { trails: TRAILS });
    return detail ? detail.progress : 0;
  }, []);

  const markChapterStudied = useCallback(
    (chapterId, videoRole = null) => {
      updateState((prev) => {
        const prevCh = prev.chapters?.[chapterId] || { read: false, quiz: null };
        const alreadyRead = Boolean(prevCh.read);
        const vKey = videoRole ? `${chapterId}:${videoRole}` : null;
        const alreadyWatched = vKey ? prev.videosWatched.includes(vKey) : true;
        const gain = (!alreadyRead ? 30 : 0) + (!alreadyWatched ? 35 : 0);
        const xpApplied = applyXpGainToState(prev, gain);
        const today = todayKey();
        const isSameDay = prev.counters?.day === today;
        const draft = {
          ...prev,
          chapters: { ...prev.chapters, [chapterId]: { ...prevCh, read: true } },
          videosWatched:
            vKey && !alreadyWatched ? [...prev.videosWatched, vKey] : prev.videosWatched,
          season: xpApplied.season,
          user: xpApplied.user,
          counters: recordXpInCounters(prev.counters, gain, today),
        };
        return finalizeProgressDraft(draft, { recordActivity: gain > 0 });
      });
    },
    [updateState]
  );

  const recordQuestionAttempt = useCallback(
    async ({ subchapterCode, questionIndex, selectedOption, answerPayload = null, isCorrect, mode = 'latihan' }) => {
      const uid = stateRef.current?.user?.id;
      if (!uid || !subchapterCode || !questionIndex || selectedOption === null || selectedOption === undefined) {
        return { xpGain: 0 };
      }
      const key = String(questionIndex);
      if (!actionLockRef.current.tryAcquire(`q:${subchapterCode}:${key}`, 1200)) {
        return { xpGain: 0, deduplicated: true };
      }
      const nowMs = Date.now();
      const today = todayKey();
      let awardedXp = 0;
      let committedEntry = {
        selected: Number(selectedOption),
        answerPayload: answerPayload !== undefined && answerPayload !== null ? answerPayload : Number(selectedOption),
        isCorrect: Boolean(isCorrect),
        flagged: Boolean(stateRef.current?.questionAttempts?.[subchapterCode]?.[key]?.flagged),
        xpAwarded: Boolean(stateRef.current?.questionAttempts?.[subchapterCode]?.[key]?.xpAwarded || isCorrect),
        mode,
        ts: nowMs,
      };

      updateState(
        (prev) => {
          const res = applyQuestionAttemptIdempotent(prev, {
            subchapterCode,
            questionIndex,
            selectedOption,
            answerPayload,
            isCorrect,
            mode,
            nowMs,
            today,
          });
          awardedXp = res.xpGain;
          if (res.entry) committedEntry = res.entry;
          return finalizeProgressDraft(res.nextState, { recordActivity: true });
        },
        { immediateCloud: true }
      );

      try {
        await supabase.from(TABLES.userQuestionAttempts).upsert(
          {
            id: `${uid}::${subchapterCode}::${key}`,
            user_id: uid,
            subchapter_code: subchapterCode,
            question_index: Number(questionIndex),
            is_correct: committedEntry.isCorrect,
            selected_option: committedEntry.selected,
            flagged: committedEntry.flagged,
            mode: committedEntry.mode,
            attempted_at: new Date(nowMs).toISOString(),
          },
          { onConflict: 'id' }
        );
      } catch (e) {}

      refreshLeaderboard();
      return { xpGain: awardedXp, entry: committedEntry };
    },
    [refreshLeaderboard, updateState]
  );

  const completeHardQuestionsReview = useCallback(
    async ({ outcomes = [], awardXp = 0, correctIds = [], mode = 'review_hard' } = {}) => {
      const uid = stateRef.current?.user?.id;
      const nowMs = Date.now();
      const today = todayKey();
      const safeXp = Math.max(0, Math.round(Number(awardXp) || 0));
      const validOutcomes = (Array.isArray(outcomes) ? outcomes : []).filter(
        (item) => item && item.subchapterCode && Number(item.questionIndex) > 0
      );
      const cloudRows = [];

      updateState(
        (prev) => {
          const nextBag = { ...(prev.questionAttempts || {}) };
          const copiedSubs = new Set();

          validOutcomes.forEach((item) => {
            const sc = String(item.subchapterCode).trim();
            const qIdx = Number(item.questionIndex);
            const key = String(qIdx);
            if (!sc || !Number.isFinite(qIdx) || qIdx <= 0) return;

            if (!copiedSubs.has(sc)) {
              nextBag[sc] = { ...(nextBag[sc] || {}) };
              copiedSubs.add(sc);
            }

            const prevEntry = nextBag[sc][key] || null;
            const isOk = Boolean(item.isCorrect);
            const rawSel = item.selectedOption;
            const resolvedSelected =
              rawSel !== null && rawSel !== undefined && Number.isFinite(Number(rawSel))
                ? Number(rawSel)
                : prevEntry?.selected !== null &&
                    prevEntry?.selected !== undefined &&
                    Number.isFinite(Number(prevEntry.selected))
                  ? Number(prevEntry.selected)
                  : 0;
            const resolvedPayload =
              item.answerPayload !== undefined && item.answerPayload !== null
                ? item.answerPayload
                : resolvedSelected;

            const nextEntry = {
              selected: resolvedSelected,
              answerPayload: resolvedPayload,
              isCorrect: isOk,
              flagged: Boolean(prevEntry?.flagged),
              xpAwarded: Boolean(prevEntry?.xpAwarded || isOk),
              mode: item.mode || mode || prevEntry?.mode || 'latihan',
              ts: nowMs,
            };
            nextBag[sc][key] = nextEntry;

            if (uid) {
              cloudRows.push({
                id: `${uid}::${sc}::${key}`,
                user_id: uid,
                subchapter_code: sc,
                question_index: qIdx,
                is_correct: nextEntry.isCorrect,
                selected_option: nextEntry.selected,
                flagged: nextEntry.flagged,
                mode: nextEntry.mode,
                attempted_at: new Date(nowMs).toISOString(),
              });
            }
          });

          const xpApplied = applyXpGainToState(prev, safeXp, nowMs);
          const isSameDay = prev.counters?.day === today;
          const baseCounters = recordXpInCounters(prev.counters, safeXp, today);
          const solvedCount = validOutcomes.filter((o) => Boolean(o.isCorrect)).length;

          const draft = {
            ...prev,
            questionAttempts: nextBag,
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...baseCounters,
              quizDay: (isSameDay ? Number(prev.counters?.quizDay) || 0 : 0) + 1,
              hotsCorrectDay:
                (isSameDay ? Number(prev.counters?.hotsCorrectDay) || 0 : 0) + solvedCount,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );

      if (uid && Array.isArray(correctIds) && correctIds.length > 0) {
        clearWrongQuestionsAsync({ userId: uid, questionIds: correctIds }).catch(() => {});
      }

      if (uid && cloudRows.length > 0) {
        try {
          await supabase.from(TABLES.userQuestionAttempts).upsert(cloudRows, { onConflict: 'id' });
        } catch (e) {}
      }

      refreshLeaderboard();
      return { ok: true, xpAwarded: safeXp, updatedCount: validOutcomes.length };
    },
    [refreshLeaderboard, updateState]
  );

  const toggleQuestionFlag = useCallback(
    async (subchapterCode, questionIndex) => {
      const uid = stateRef.current?.user?.id;
      const key = String(questionIndex);
      const curPrev = stateRef.current?.questionAttempts?.[subchapterCode]?.[key];
      const nextFlag = !curPrev?.flagged;
      updateState((prev) => {
        const bag = prev.questionAttempts || {};
        const subMap = { ...(bag[subchapterCode] || {}) };
        const prevEntry = subMap[key] || {
          selected: null,
          isCorrect: false,
          flagged: false,
          xpAwarded: false,
          mode: 'latihan',
          ts: Date.now(),
        };
        subMap[key] = { ...prevEntry, flagged: !prevEntry.flagged, ts: Date.now() };
        return { ...prev, questionAttempts: { ...bag, [subchapterCode]: subMap } };
      });
      if (uid && curPrev && curPrev.selected !== null && curPrev.selected !== undefined) {
        try {
          await supabase.from(TABLES.userQuestionAttempts).upsert(
            {
              id: `${uid}::${subchapterCode}::${key}`,
              user_id: uid,
              subchapter_code: subchapterCode,
              question_index: Number(questionIndex),
              is_correct: Boolean(curPrev.isCorrect),
              selected_option: Number(curPrev.selected),
              flagged: nextFlag,
              mode: curPrev.mode || 'latihan',
              attempted_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          );
        } catch (e) {}
      }
    },
    [updateState]
  );

  const commitExamBatch = useCallback(
    async (items = []) => {
      const uid = stateRef.current?.user?.id;
      if (!uid || !Array.isArray(items) || !items.length) return { xpGain: 0 };
      const curState = stateRef.current;
      const nowMs = Date.now();
      let totalXp = 0;
      const cloudRows = [];
      const nextBag = { ...(curState?.questionAttempts || {}) };

      items.forEach((it) => {
        if (!it || !it.subchapterCode || !it.questionIndex || it.selectedOption === null || it.selectedOption === undefined) return;
        const sc = it.subchapterCode;
        const key = String(it.questionIndex);
        const prevSub = { ...(nextBag[sc] || {}) };
        const prevE = prevSub[key];
        const firstCorrect = Boolean(it.isCorrect) && !prevE?.xpAwarded;
        if (firstCorrect) totalXp += 15;
        const entry = {
          selected: Number(it.selectedOption),
          answerPayload: it.answerPayload !== undefined && it.answerPayload !== null ? it.answerPayload : Number(it.selectedOption),
          isCorrect: Boolean(it.isCorrect),
          flagged: Boolean(it.flagged ?? prevE?.flagged),
          xpAwarded: Boolean(prevE?.xpAwarded || it.isCorrect),
          mode: 'tryout',
          ts: nowMs,
        };
        prevSub[key] = entry;
        nextBag[sc] = prevSub;
        cloudRows.push({
          id: `${uid}::${sc}::${key}`,
          user_id: uid,
          subchapter_code: sc,
          question_index: Number(it.questionIndex),
          is_correct: entry.isCorrect,
          selected_option: entry.selected,
          flagged: entry.flagged,
          mode: 'tryout',
          attempted_at: new Date(nowMs).toISOString(),
        });
      });

      updateState(
        (prev) => {
          const xpApplied = applyXpGainToState(prev, totalXp);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const batchTotal = cloudRows.length;
          const batchCorrect = cloudRows.filter((r) => r.is_correct).length;
          const draft = {
            ...prev,
            questionAttempts: nextBag,
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...recordXpInCounters(prev.counters, totalXp, today),
              hotsWeek: (Number(prev.counters?.hotsWeek) || 0) + batchTotal,
              hotsCorrectDay: (isSameDay ? Number(prev.counters?.hotsCorrectDay) || 0 : 0) + batchCorrect,
              hotsStreakDay: Math.max(isSameDay ? Number(prev.counters?.hotsStreakDay) || 0 : 0, batchCorrect),
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );

      if (cloudRows.length) {
        // Non-blocking background sync so score & explanation recap opens instantly even on slow/offline networks
        void (async () => {
          try {
            await supabase.from(TABLES.userQuestionAttempts).upsert(cloudRows, { onConflict: 'id' });
          } catch (e) {}
          refreshLeaderboard();
        })();
      } else {
        refreshLeaderboard();
      }
      return { xpGain: totalXp };
    },
    [refreshLeaderboard, updateState]
  );

  const resetSubchapterProgress = useCallback(
    async (subchapterCode) => {
      if (!subchapterCode) return false;
      const uid = stateRef.current?.user?.id || '';
      updateState(
        (prev) => {
          const nextAttempts = { ...(prev.questionAttempts || {}) };
          const nextResults = { ...(prev.subchapterResults || {}) };
          delete nextAttempts[subchapterCode];
          delete nextResults[subchapterCode];
          const nextPrefs = { ...(prev.prefs || {}) };
          if (nextPrefs.qbAttempts && typeof nextPrefs.qbAttempts === 'object') {
            nextPrefs.qbAttempts = { ...nextPrefs.qbAttempts };
            delete nextPrefs.qbAttempts[subchapterCode];
          }
          if (nextPrefs.qbResults && typeof nextPrefs.qbResults === 'object') {
            nextPrefs.qbResults = { ...nextPrefs.qbResults };
            delete nextPrefs.qbResults[subchapterCode];
          }
          return {
            ...prev,
            questionAttempts: nextAttempts,
            subchapterResults: nextResults,
            prefs: nextPrefs,
          };
        },
        { immediateCloud: true }
      );
      if (uid) {
        try {
          const { data: sessData } = await supabase.auth.getSession();
          const authUid = sessData?.session?.user?.id || '';
          if (authUid && String(authUid) === String(uid)) {
            await supabase
              .from(TABLES.subchapterResults)
              .delete()
              .eq('user_id', uid)
              .eq('subchapter_code', subchapterCode);
            await supabase
              .from(TABLES.userQuestionAttempts)
              .delete()
              .eq('user_id', uid)
              .eq('subchapter_code', subchapterCode);
          }
        } catch (e) {}
      }
      return true;
    },
    [updateState]
  );

  const completeSubchapterSession = useCallback(
    async ({
      subchapterCode,
      packageCode = '',
      grade = null,
      mode = 'latihan',
      totalQuestions = 20,
      items = [],
      durationSec = 0,
      sessionXpAlreadyAwarded = 0,
    }) => {
      if (!subchapterCode) return null;
      const curState = stateRef.current;
      const uid = curState?.user?.id || '';
      const g = Number(grade) || getCurrentGrade();
      const total = Math.max(1, Number(totalQuestions) || 1);
      const cleanMode = mode === 'tryout' ? 'tryout' : 'latihan';
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      let newlyAwardedXp = 0;
      const cloudAttemptRows = [];
      const nextBag = { ...(curState?.questionAttempts || {}) };
      const nextSubMap = { ...(nextBag[subchapterCode] || {}) };
      let addedAttempts = 0;
      let addedCorrect = 0;

      if (Array.isArray(items) && items.length) {
        items.forEach((it) => {
          if (!it || !it.questionIndex || it.selectedOption === null || it.selectedOption === undefined) return;
          const qIdx = Number(it.questionIndex);
          const key = String(qIdx);
          const prevE = nextSubMap[key];
          const isOk = Boolean(it.isCorrect);
          const firstCorrect = isOk && !prevE?.xpAwarded;
          if (firstCorrect) newlyAwardedXp += 15;

          const entry = {
            selected: Number(it.selectedOption),
            answerPayload: it.answerPayload !== undefined && it.answerPayload !== null ? it.answerPayload : Number(it.selectedOption),
            isCorrect: isOk,
            flagged: Boolean(it.flagged ?? prevE?.flagged),
            xpAwarded: Boolean(prevE?.xpAwarded || isOk),
            mode: cleanMode,
            ts: nowMs,
          };
          nextSubMap[key] = entry;
          if (!prevE || prevE.selected !== entry.selected || prevE.isCorrect !== entry.isCorrect) {
            addedAttempts += 1;
            if (isOk) addedCorrect += 1;
          }
          if (uid) {
            cloudAttemptRows.push({
              id: `${uid}::${subchapterCode}::${key}`,
              user_id: uid,
              subchapter_code: subchapterCode,
              question_index: qIdx,
              is_correct: entry.isCorrect,
              selected_option: entry.selected,
              flagged: entry.flagged,
              mode: cleanMode,
              attempted_at: nowIso,
            });
          }
        });
      }
      nextBag[subchapterCode] = nextSubMap;

      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;
      let flaggedCount = 0;
      let totalUniqueXpFromSub = 0;

      for (let i = 1; i <= total; i += 1) {
        const ent = nextSubMap[String(i)];
        if (ent?.flagged) flaggedCount += 1;
        if (ent?.xpAwarded) totalUniqueXpFromSub += 15;
        if (ent && ent.selected !== null && ent.selected !== undefined && Number(ent.selected) >= 0) {
          if (ent.isCorrect) correctCount += 1;
          else wrongCount += 1;
        } else {
          unansweredCount += 1;
        }
      }

      const answeredCount = correctCount + wrongCount;
      const scorePercent = Math.round((correctCount / total) * 100);
      const prevRes = curState?.subchapterResults?.[subchapterCode];
      const bestScorePercent = Math.max(Number(prevRes?.bestScorePercent) || 0, scorePercent);
      const sessionXpTotal = Math.max(0, Number(sessionXpAlreadyAwarded) || 0) + newlyAwardedXp;
      const elapsedSec = Math.max(1, Math.round(Number(durationSec) || 0));

      const resultSummary = {
        subchapterCode,
        packageCode: packageCode || prevRes?.packageCode || '',
        grade: g,
        mode: cleanMode,
        totalQuestions: total,
        answeredCount,
        correctCount,
        wrongCount,
        unansweredCount,
        flaggedCount,
        scorePercent,
        bestScorePercent,
        xpEarned: sessionXpTotal,
        newXpAwardedNow: newlyAwardedXp,
        totalUniqueXpFromSub,
        durationSec: elapsedSec,
        completedAt: nowIso,
        ts: nowMs,
      };

      updateState(
        (prev) => {
          const xpApplied = applyXpGainToState(prev, newlyAwardedXp);
          const today = todayKey();
          const isSameDay = prev.counters?.day === today;
          const draft = {
            ...prev,
            questionAttempts: nextBag,
            subchapterResults: { ...(prev.subchapterResults || {}), [subchapterCode]: resultSummary },
            season: xpApplied.season,
            user: xpApplied.user,
            counters: {
              ...recordXpInCounters(prev.counters, newlyAwardedXp, today),
              hotsWeek: (Number(prev.counters?.hotsWeek) || 0) + addedAttempts,
              hotsCorrectDay: (isSameDay ? Number(prev.counters?.hotsCorrectDay) || 0 : 0) + addedCorrect,
            },
          };
          return finalizeProgressDraft(draft, { recordActivity: true });
        },
        { immediateCloud: true }
      );
      emitLessonCompletion('hots');

      if (uid) {
        // Non-blocking background cloud upsert so HOTS result recap renders immediately without network stall
        void (async () => {
          if (cloudAttemptRows.length) {
            try {
              await supabase.from(TABLES.userQuestionAttempts).upsert(cloudAttemptRows, { onConflict: 'id' });
            } catch (e) {}
          }
          try {
            await supabase.from(TABLES.subchapterResults).upsert(
              {
                id: `${uid}::${subchapterCode}`,
                user_id: uid,
                subchapter_code: subchapterCode,
                package_code: resultSummary.packageCode,
                grade_level: g,
                mode: cleanMode,
                total_questions: total,
                correct_count: correctCount,
                wrong_count: wrongCount,
                unanswered_count: unansweredCount,
                score_percent: scorePercent,
                best_score_percent: bestScorePercent,
                xp_earned: totalUniqueXpFromSub,
                duration_sec: elapsedSec,
                completed_at: nowIso,
                updated_at: nowIso,
              },
              { onConflict: 'id' }
            );
          } catch (e) {}
          refreshLeaderboard();
        })();
      } else {
        refreshLeaderboard();
      }
      return resultSummary;
    },
    [getCurrentGrade, refreshLeaderboard, updateState]
  );

  // EkoTutor AI Chat Sessions (2-Way Synced with Web via public.ai_chat_sessions)
  const resolveChatAuthUserId = useCallback(async () => {
    try {
      const { data: sessData } = await supabase.auth.getSession();
      const session = sessData?.session;
      if (!session?.user?.id || !session?.access_token) {
        return '';
      }
      return String(session.user.id);
    } catch (e) {
      return '';
    }
  }, []);

  const pullChatSessionsFromCloud = useCallback(
    async ({ autoSelectLatest = true } = {}) => {
      const uid = await resolveChatAuthUserId();
      if (!uid) {
        return chatSessionsRef.current;
      }

      let remoteRows = [];
      try {
        const { data, error } = await supabase
          .from(TABLES.aiChatSessions)
          .select('*')
          .eq('user_id', uid)
          .order('updated_at', { ascending: false })
          .limit(50);
        if (error) {
          console.warn('[EkoTutor Mobile Sync] Gagal select public.ai_chat_sessions:', error.message || error);
        } else if (Array.isArray(data)) {
          remoteRows = remoteRows.concat(data);
        }
      } catch (err) {
        console.warn('[EkoTutor Mobile Sync] Exception select public.ai_chat_sessions:', err?.message || err);
      }

      /* Kompatibilitas mundur dengan tabel legacy chat_sessions jika ada */
      try {
        const { data: legData } = await supabase
          .from(TABLES.chatSessions)
          .select('*')
          .eq('user_id', uid)
          .order('updated_at', { ascending: false })
          .limit(30);
        if (Array.isArray(legData) && legData.length) {
          remoteRows = remoteRows.concat(legData);
        }
      } catch (e) {}

      const prevList = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      if (!remoteRows.length) return prevList;

      let merged = mergeChatLists(prevList, remoteRows);
      const hasRealChat = merged.some(
        (c) => Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user')
      );
      if (hasRealChat) {
        const remoteIds = new Set(remoteRows.map((r) => String(r.id)));
        merged = merged.filter((c) => {
          const hasU = Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user');
          return hasU || remoteIds.has(String(c.id));
        });
      }

      const curUser = stateRef.current?.user;
      const migPulled = migrateLegacyTutorSessions(merged, {
        firstName: getPreferredFirstName(curUser?.name, curUser?.role === 'teacher' ? 'Pendidik' : 'Pendaki'),
        grade: Number(curUser?.kelas || stateRef.current?.grade) || 11,
        isTeacher: curUser?.role === 'teacher',
      });
      merged = migPulled.sessions;
      chatSessionsRef.current = merged;
      setChatSessions(merged);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(merged)).catch(() => {});

      if (autoSelectLatest && merged.length) {
        const curId = activeChatIdRef.current;
        const curSess = merged.find((c) => String(c.id) === String(curId));
        const curHasUserMsg = Boolean(
          curSess && Array.isArray(curSess.messages) && curSess.messages.some((m) => m && m.role === 'user')
        );
        if (!curSess || !curHasUserMsg) {
          const latestReal = merged.find(
            (c) => Array.isArray(c.messages) && c.messages.some((m) => m && m.role === 'user')
          );
          const pickId = (latestReal || merged[0]).id;
          activeChatIdRef.current = pickId;
          setActiveChatId(pickId);
        }
      }
      return merged;
    },
    [resolveChatAuthUserId]
  );

  const syncChatsToCloud = useCallback(
    async (nextList, singleSession = null) => {
      const S = stateRef.current;
      const uid = await resolveChatAuthUserId();
      if (!uid) {
        return;
      }
      const activeGrade = Number(S?.user?.kelas || S?.grade) || 11;
      const sourceList = singleSession ? [singleSession] : (Array.isArray(nextList) ? nextList.slice(0, 30) : []);
      const aiRows = sourceList
        .filter((s) => s && s.id)
        .map((s) => ({
          id: String(s.id),
          user_id: uid,
          grade: [10, 11, 12].includes(Number(s.grade)) ? Number(s.grade) : activeGrade,
          title: String(s.title || 'Percakapan Baru').slice(0, 120),
          messages: Array.isArray(s.messages) ? s.messages.slice(-80) : [],
          is_pinned: Boolean(s.pinned ?? s.is_pinned),
          updated_at: new Date(Number(s.updatedAt) || Date.now()).toISOString(),
        }));

      try {
        let upsertFailed = false;
        if (aiRows.length) {
          const { error } = await supabase.from(TABLES.aiChatSessions).upsert(aiRows, { onConflict: 'id' });
          if (error) {
            upsertFailed = true;
            console.warn('[EkoTutor Mobile Sync] Gagal upsert public.ai_chat_sessions:', error.message || error);
          }
        }
        if (!upsertFailed) {
          try {
            const pulsePayload = { source: 'mobile', kind: 'chat_sessions', userId: uid, ts: Date.now() };
            const activeCh = userSyncChannelRef.current;
            if (activeCh && activeCh.state === 'joined') {
              await activeCh.send({ type: 'broadcast', event: 'sync_pulse', payload: pulsePayload });
            } else {
              const tempCh = supabase.channel(`ekopuncak-user-sync-${uid}`);
              try {
                if (typeof tempCh.httpSend === 'function') {
                  await tempCh.httpSend('sync_pulse', pulsePayload);
                }
              } finally {
                supabase.removeChannel(tempCh).catch(() => {});
              }
            }
          } catch (e) {}
        }
      } catch (err) {
        console.warn('[EkoTutor Mobile Sync] Exception upsert public.ai_chat_sessions:', err?.message || err);
      }
    },
    [resolveChatAuthUserId]
  );

  const createNewChatSession = useCallback(() => {
    const isT = stateRef.current?.user?.role === 'teacher';
    const uid = stateRef.current?.user?.id;
    const first = getPreferredFirstName(stateRef.current?.user?.name, isT ? 'Pendidik' : 'Pendaki');
    const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
    const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
    const curSess = prev.find((item) => item && item.id === activeChatIdRef.current);

    if (curSess && isEmptyChatSession(curSess)) {
      const cleaned = dedupeEmptyChatSessions(prev, curSess.id).map((item) =>
        item.id === curSess.id ? { ...item, updatedAt: Date.now() } : item
      );
      chatSessionsRef.current = cleaned;
      activeChatIdRef.current = curSess.id;
      setChatSessions(cleaned);
      setActiveChatId(curSess.id);
      if (cleaned.length !== prev.length) {
        AsyncStorage.setItem(userChatKey(uid), JSON.stringify(cleaned)).catch(() => {});
      }
      return curSess;
    }

    const existingEmpty = prev.find((item) => item && !item.pinned && isEmptyChatSession(item));
    if (existingEmpty) {
      const reused = { ...existingEmpty, updatedAt: Date.now() };
      const cleaned = dedupeEmptyChatSessions(
        prev.map((item) => (item.id === existingEmpty.id ? reused : item)),
        reused.id
      );
      chatSessionsRef.current = cleaned;
      activeChatIdRef.current = reused.id;
      setChatSessions(cleaned);
      setActiveChatId(reused.id);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(cleaned)).catch(() => {});
      return reused;
    }

    const s = { ...makeDefaultChat(first, isT, activeGrade), grade: activeGrade };
    const next = [s, ...prev];
    chatSessionsRef.current = next;
    activeChatIdRef.current = s.id;
    setChatSessions(next);
    setActiveChatId(s.id);
    AsyncStorage.setItem(userChatKey(uid), JSON.stringify(next)).catch(() => {});
    syncChatsToCloud(next, s);
    return s;
  }, [syncChatsToCloud]);

  const appendChatMessages = useCallback(
    (sessionId, newMessages, maybeTitle = null) => {
      const uid = stateRef.current?.user?.id;
      const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
      let updatedSess = null;
      const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      const next = prev.map((s) => {
        if (s.id !== sessionId) return s;
        updatedSess = {
          ...s,
          grade: [10, 11, 12].includes(Number(s.grade)) ? Number(s.grade) : activeGrade,
          title: maybeTitle || s.title,
          updatedAt: Date.now(),
          messages: [...(s.messages || []), ...newMessages],
        };
        return updatedSess;
      });
      chatSessionsRef.current = next;
      setChatSessions(next);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(next)).catch(() => {});
      syncChatsToCloud(next, updatedSess);
    },
    [syncChatsToCloud]
  );

  const replaceChatMessages = useCallback(
    (sessionId, nextMessages, maybeTitle = null) => {
      const uid = stateRef.current?.user?.id;
      const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
      let updatedSess = null;
      const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      const next = prev.map((s) => {
        if (s.id !== sessionId) return s;
        updatedSess = {
          ...s,
          grade: [10, 11, 12].includes(Number(s.grade)) ? Number(s.grade) : activeGrade,
          title: maybeTitle || s.title,
          updatedAt: Date.now(),
          messages: Array.isArray(nextMessages) ? nextMessages : [],
        };
        return updatedSess;
      });
      chatSessionsRef.current = next;
      setChatSessions(next);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(next)).catch(() => {});
      if (updatedSess) syncChatsToCloud(next, updatedSess);
      return updatedSess;
    },
    [syncChatsToCloud]
  );

  const resetChatSession = useCallback(
    (sessionId) => {
      const isT = stateRef.current?.user?.role === 'teacher';
      const uid = stateRef.current?.user?.id;
      const first = getPreferredFirstName(stateRef.current?.user?.name, isT ? 'Pendidik' : 'Pendaki');
      const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
      const freshWelcome = makeDefaultChat(first, isT, activeGrade).messages;
      let updatedSess = null;
      const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      const next = prev.map((s) => {
        if (s.id !== sessionId) return s;
        updatedSess = {
          ...s,
          title: 'Percakapan Baru',
          updatedAt: Date.now(),
          messages: freshWelcome,
        };
        return updatedSess;
      });
      chatSessionsRef.current = next;
      setChatSessions(next);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(next)).catch(() => {});
      if (updatedSess) syncChatsToCloud(next, updatedSess);
    },
    [syncChatsToCloud]
  );

  const togglePinChatSession = useCallback(
    (sessionId) => {
      const uid = stateRef.current?.user?.id;
      let updatedSess = null;
      const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      const next = prev.map((s) => {
        if (s.id !== sessionId) return s;
        updatedSess = { ...s, pinned: !s.pinned, updatedAt: Date.now() };
        return updatedSess;
      });
      chatSessionsRef.current = next;
      setChatSessions(next);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(next)).catch(() => {});
      syncChatsToCloud(next, updatedSess);
    },
    [syncChatsToCloud]
  );

  const deleteChatSession = useCallback(
    async (sessionId) => {
      const isT = stateRef.current?.user?.role === 'teacher';
      const stateUid = stateRef.current?.user?.id;
      const prev = Array.isArray(chatSessionsRef.current) ? chatSessionsRef.current : [];
      let next = prev.filter((s) => s.id !== sessionId);
      if (!next.length) {
        const first = getPreferredFirstName(stateRef.current?.user?.name, isT ? 'Pendidik' : 'Pendaki');
        const activeGrade = Number(stateRef.current?.user?.kelas || stateRef.current?.grade) || 11;
        next = [makeDefaultChat(first, isT, activeGrade)];
      }
      chatSessionsRef.current = next;
      setChatSessions(next);
      if (activeChatIdRef.current === sessionId) {
        activeChatIdRef.current = next[0].id;
        setActiveChatId(next[0].id);
      }
      AsyncStorage.setItem(userChatKey(stateUid), JSON.stringify(next)).catch(() => {});
      try {
        const uid = await resolveChatAuthUserId();
        if (!uid) return;
        const { error } = await supabase
          .from(TABLES.aiChatSessions)
          .delete()
          .eq('id', String(sessionId))
          .eq('user_id', uid);
        if (error) {
          console.warn('[EkoTutor Mobile Sync] Gagal hapus dari ai_chat_sessions:', error.message || error);
        }
        await safeQuery(
          supabase.from(TABLES.chatSessions).delete().eq('id', String(sessionId)).eq('user_id', uid),
          {}
        );
      } catch (err) {
        console.warn('[EkoTutor Mobile Sync] Exception hapus sesi chat:', err?.message || err);
      }
    },
    [resolveChatAuthUserId]
  );

  // Study Room Real-Time Multi-User (Web ⇄ RN)
  const fetchRoomByCode = useCallback(async (code) => {
    const norm = String(code || '').trim().toUpperCase();
    if (!norm) return null;
    const { data } = await supabase.from(TABLES.rooms).select('*').eq('room_code', norm).limit(1);
    const row = data?.[0];
    if (!row || row.is_active === false) return null;
    const { data: msgRows } = await supabase
      .from(TABLES.roomMessages)
      .select('*')
      .eq('room_code', norm)
      .order('created_at', { ascending: true })
      .limit(120);
    const mapped = normalizeRoomRow(row);
    if (!mapped) return null;
    if (Array.isArray(msgRows) && msgRows.length) {
      mapped.chat = msgRows.map((m) => ({
        id: String(m.id),
        who: m.sender_name || 'Pendaki',
        userId: m.user_id || '',
        avatar: m.sender_avatar || null,
        text: m.message,
        sys: Boolean(m.is_system),
        ts: new Date(m.created_at).getTime(),
      }));
    }
    return mapped;
  }, []);

  const createStudyRoom = useCallback(
    async ({ name, topic, mode }) => {
      const usr = stateRef.current?.user;
      if (!usr) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };
      const lockedGrade = getCurrentGrade();
      const code = `EKO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const welcome = {
        id: `sys-${Date.now()}`,
        who: 'Sistem',
        sys: true,
        text: `${usr.name} membuka Study Room Kelas ${lockedGrade} "${name}" (${code}).`,
        ts: Date.now(),
      };
      const baseRow = {
        room_code: code,
        room_name: String(name || 'Ruang Belajar Ekonomi').trim(),
        topic: String(topic || 'Diskusi Ekonomi & Quiz Battle').trim(),
        grade: lockedGrade,
        mode: mode || 'Quiz Battle',
        host_id: usr.id,
        host_name: usr.name,
        member_count: 1,
        max_members: 12,
        team_points: 0,
        team_target: 500,
        members_json: [usr.name],
        chat_json: [welcome],
        is_active: true,
        updated_at: new Date().toISOString(),
      };
      let { data, error } = await supabase
        .from(TABLES.rooms)
        .upsert({ ...baseRow, grade_level: lockedGrade }, { onConflict: 'room_code' })
        .select()
        .single();
      if (error && /column|PGRST204|42703/i.test(String(error.message || error.code))) {
        const retry = await supabase
          .from(TABLES.rooms)
          .upsert(baseRow, { onConflict: 'room_code' })
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }
      if (error) return { ok: false, error: error.message };
      await supabase.from(TABLES.roomMessages).insert({
        room_id: data?.id || null,
        room_code: code,
        user_id: null,
        sender_name: 'Sistem',
        sender_avatar: {},
        message: welcome.text,
        is_system: true,
      });
      const mapped = await fetchRoomByCode(code);
      setActiveRoom(mapped);
      refreshLobbyRooms(lockedGrade);
      try {
        await supabase.channel('ekopuncak-lobby-rooms').send({ type: 'broadcast', event: 'lobby_refresh', payload: { code, grade_level: lockedGrade } });
      } catch (e) {}
      return { ok: true, room: mapped };
    },
    [fetchRoomByCode, getCurrentGrade, refreshLobbyRooms]
  );

  const joinRoomByCode = useCallback(
    async (code) => {
      const usr = stateRef.current?.user;
      if (!usr) return { ok: false, error: 'Harap login terlebih dahulu.' };
      const myGrade = getCurrentGrade();
      const existing = await fetchRoomByCode(code);
      if (!existing) return { ok: false, error: 'Room tidak ditemukan atau sudah ditutup.' };

      const roomGrade = Number(existing.grade_level || existing.grade) || 11;
      if (roomGrade !== myGrade) {
        return {
          ok: false,
          gradeMismatch: true,
          roomGrade,
          error: `Kode room ini khusus untuk server Kelas ${roomGrade}.`,
        };
      }

      const members = existing.members.includes(usr.name)
        ? existing.members
        : [...existing.members, usr.name];
      const sysMsg = {
        id: `sys-${Date.now()}`,
        who: 'Sistem',
        sys: true,
        text: `${usr.name} bergabung ke room (via Aplikasi Mobile).`,
        ts: Date.now(),
      };
      const nextChat = [...existing.chat, sysMsg].slice(-120);
      await supabase
        .from(TABLES.rooms)
        .update({
          member_count: members.length,
          members_json: members,
          chat_json: nextChat,
          updated_at: new Date().toISOString(),
        })
        .eq('room_code', existing.code);

      await supabase.from(TABLES.roomMessages).insert({
        room_id: existing.dbId || null,
        room_code: existing.code,
        user_id: null,
        sender_name: 'Sistem',
        sender_avatar: {},
        message: sysMsg.text,
        is_system: true,
      });

      const updated = await fetchRoomByCode(existing.code);
      setActiveRoom(updated);
      try {
        await supabase.channel(`ekopuncak-room-${existing.code}`).send({
          type: 'broadcast',
          event: 'room_event',
          payload: { type: 'room_update', room: updated },
        });
      } catch (e) {}
      return { ok: true, room: updated };
    },
    [fetchRoomByCode]
  );

  const leaveActiveRoom = useCallback(async () => {
    const r = activeRoomRef.current;
    const usr = stateRef.current?.user;
    if (!r || !usr) {
      setActiveRoom(null);
      return;
    }
    const remaining = r.members.filter((m) => m !== usr.name);
    const closed = remaining.length === 0 || (r.hostId && r.hostId === usr.id);
    await supabase
      .from(TABLES.rooms)
      .update({
        is_active: !closed,
        member_count: closed ? 0 : remaining.length,
        members_json: closed ? [] : remaining,
        updated_at: new Date().toISOString(),
      })
      .eq('room_code', r.code);
    setActiveRoom(null);
    refreshLobbyRooms();
  }, [refreshLobbyRooms]);

  const sendRoomMessage = useCallback(
    async (text) => {
      const r = activeRoomRef.current;
      const usr = stateRef.current?.user;
      const clean = String(text || '').trim();
      if (!r || !usr || !clean) return;
      const avPayload = {
        avatarType: usr.avatarType,
        avatarImage: usr.avatarImage,
        avatarInitials: usr.avatarInitials,
        avatarColor: usr.avatarColor,
        avatarConfig: compactAvatarCfg(usr.avatarConfig),
      };
      const entry = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        who: usr.name,
        userId: usr.id,
        avatar: avPayload,
        text: clean,
        sys: false,
        ts: Date.now(),
      };
      setActiveRoom((prev) => (prev ? { ...prev, chat: [...prev.chat, entry] } : prev));
      await supabase.from(TABLES.roomMessages).insert({
        room_id: r.dbId || null,
        room_code: r.code,
        user_id: usr.id,
        sender_name: usr.name,
        sender_avatar: avPayload,
        message: clean,
        is_system: false,
      });
      await supabase
        .from(TABLES.rooms)
        .update({
          chat_json: [...(r.chat || []), entry].slice(-120),
          updated_at: new Date().toISOString(),
        })
        .eq('room_code', r.code);
    },
    []
  );

  const contributeRoomBattlePoints = useCallback(
    async (correctCount, totalCount) => {
      const r = activeRoomRef.current;
      const usr = stateRef.current?.user;
      const teamPts = correctCount * 25;
      const won = correctCount >= 3;
      const xpGain = correctCount > 0 ? correctCount * 25 + (won ? 40 : 0) : 0;
      if (xpGain > 0 || won) {
        updateState(
          (prev) => {
            const today = todayKey();
            const isSameDay = prev.counters?.day === today;
            const xpApplied = applyXpGainToState(prev, xpGain);
            const draft = {
              ...prev,
              badges: won ? Array.from(new Set([...(prev.badges || []), 'juara-battle'])) : prev.badges,
              season: xpApplied.season,
              user: xpApplied.user,
              counters: {
                ...recordXpInCounters(prev.counters, xpGain, today),
                battleWeek: (Number(prev.counters?.battleWeek) || 0) + (won ? 1 : 0),
              },
            };
            return finalizeProgressDraft(draft, { recordActivity: true });
          },
          { immediateCloud: true }
        );
      }
      if (!r || !usr || teamPts <= 0) return { xpGain, teamPts };

      const nextPts = Math.min(r.teamTarget || 500, (r.teamPoints || 0) + teamPts);
      const sysText = `🏆 ${usr.name} menuntaskan Quiz Battle (${correctCount}/${totalCount}) & menyumbang +${teamPts} Poin Misi Tim!`;
      await supabase.from(TABLES.roomMessages).insert({
        room_id: r.dbId || null,
        room_code: r.code,
        user_id: null,
        sender_name: 'Sistem',
        sender_avatar: {},
        message: sysText,
        is_system: true,
      });
      await supabase
        .from(TABLES.rooms)
        .update({ team_points: nextPts, updated_at: new Date().toISOString() })
        .eq('room_code', r.code);
      return { xpGain, teamPts };
    },
    [updateState]
  );

  // Initial Boot + Real-Time Supabase Subscriptions
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        /* Cold start: baca preferensi perangkat lokal dari 1 key AsyncStorage LEBIH DULU sebelum memuat sesi/cloud */
        const localDeviceBootRes = await loadLocalDevicePrefs();
        const lockedDeviceBootPrefs = localDeviceBootRes?.prefs || devicePrefsRef.current;

        /* Pengaman cold-start apabila OS Android menutup app saat Chrome Custom Tabs OAuth terbuka */
        try {
          const initialUrl = await Linking.getInitialURL();
          if (initialUrl && isOAuthCallbackUrl(initialUrl)) {
            await exchangeOAuthCallbackUrl(initialUrl);
          }
        } catch (e) {}

        const sessionRes = await supabase.auth.getSession();
        const sbSession = sessionRes?.data?.session;
        const authUid = String(sbSession?.user?.id || '').trim();

        if (!authUid) {
          if (mounted) {
            authSessionRef.current = null;
            setAuthSession(null);
            setServerProfile(null);
            setProfileError(null);
            setProfileGateStatus('idle');
            resetInMemoryUserSession();
          }
          return;
        }

        if (sbSession?.access_token && supabase?.realtime?.setAuth) {
          try {
            supabase.realtime.setAuth(sbSession.access_token);
          } catch (e) {}
        }

        const isolatedSavedState = await readIsolatedUserStateAsync(authUid);
        if (mounted && sbSession?.user) {
          await verifyServerProfileForSession(sbSession.user, {
            cachedLocalState: isolatedSavedState,
            lockedDevicePrefs: lockedDeviceBootPrefs,
          });
        }
      } finally {
        if (mounted) setBooting(false);
      }
    })();

    /* Tarik ulang otomatis saat sesi Supabase Auth siap / diperbarui / berganti user */
    let authSub = null;
    try {
      const { data: subData } = supabase.auth.onAuthStateChange((event, session) => {
        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && session?.user?.id) {
          if (session.access_token && supabase?.realtime?.setAuth) {
            try {
              supabase.realtime.setAuth(session.access_token);
            } catch (e) {}
          }
          /* Hindari race condition saat alur auth, onboarding gate, atau error recovery sedang aktif */
          if (
            oauthFlowInProgressRef.current ||
            pendingGoogleProfileRef.current ||
            profileGateStatusRef.current === 'needs_onboarding' ||
            profileGateStatusRef.current === 'error' ||
            profileGateStatusRef.current === 'loading'
          ) {
            return;
          }
          const prevUid = String(stateRef.current?.user?.id || '').trim();
          const nextUid = String(session.user.id || '').trim();
          if (prevUid && nextUid && prevUid !== nextUid) {
            releaseExamGuardScreenCaptureAsync().catch(() => {});
            clearAllUserExamGuardStorageAsync(prevUid, AsyncStorage).catch(() => {});
            resetInMemoryUserSession();
          }
          if (session.user.email) {
            syncVerifiedEmailToCloud(nextUid, session.user.email).catch(() => {});
          }
          if (!prevUid || prevUid !== nextUid) {
            verifyServerProfileForSession(session.user).catch(() => {});
          } else if (event !== 'USER_UPDATED' || Date.now() >= suppressPullRef.current) {
            hydrateFromCloud(nextUid, session.user.email || '');
          }
        } else if (event === 'SIGNED_OUT') {
          const signedOutUid = String(stateRef.current?.user?.id || authSessionRef.current?.userId || '').trim();
          releaseExamGuardScreenCaptureAsync().catch(() => {});
          if (signedOutUid) {
            clearAllUserExamGuardStorageAsync(signedOutUid, AsyncStorage).catch(() => {});
          }
          authSessionRef.current = null;
          setAuthSession(null);
          setServerProfile(null);
          setProfileError(null);
          setProfileGateStatus('idle');
          pendingGoogleProfileRef.current = null;
          setPendingGoogleProfile(null);
          resetInMemoryUserSession();
        }
      });
      authSub = subData?.subscription || null;
    } catch (e) {}

    return () => {
      mounted = false;
      try { authSub?.unsubscribe?.(); } catch (e) {}
    };
  }, [hydrateFromCloud, loadLocalDevicePrefs, resetInMemoryUserSession, syncVerifiedEmailToCloud, verifyServerProfileForSession]);

  /* Refresh manual (Pull-to-Refresh) & otomatis dari Supabase dengan status hasil eksplisit */
  const refreshAllFromCloud = useCallback(async () => {
    let uid = stateRef.current?.user?.id || '';
    let email = stateRef.current?.user?.email || '';
    try {
      const { data: sessData } = await supabase.auth.getSession();
      if (sessData?.session?.user) {
        uid = uid || sessData.session.user.id;
        email = email || sessData.session.user.email || '';
      }
    } catch (e) {}
    if (!uid && !email) {
      return { ok: false, xp: 0, error: 'Sesi akun tidak ditemukan.' };
    }
    lastTabPullRef.current = Date.now();
    await hydrateFromCloud(uid, email);
    const g = getCurrentGrade();
    await Promise.all([refreshLeaderboard(g), refreshLobbyRooms(g)]);
    return { ...lastSyncMetaRef.current };
  }, [getCurrentGrade, hydrateFromCloud, refreshLeaderboard, refreshLobbyRooms]);

  /* Pull ringan otomatis saat berpindah ke tab Beranda / Gunung (cooldown 2.5 detik agar efisien) */
  const refreshOnTabFocus = useCallback(async () => {
    const uid = stateRef.current?.user?.id;
    const email = stateRef.current?.user?.email || '';
    if (!uid) return;
    const now = Date.now();
    if (now - lastTabPullRef.current < 2500) return;
    lastTabPullRef.current = now;
    await hydrateFromCloud(uid, email);
  }, [hydrateFromCloud]);

  useEffect(() => {
    const syncOnForeground = async () => {
      const uid = stateRef.current?.user?.id;
      if (!uid) return;
      const email = stateRef.current?.user?.email || '';
      try {
        const { data: sessData } = await supabase.auth.getSession();
        if (sessData?.session?.access_token && supabase?.realtime?.setAuth) {
          supabase.realtime.setAuth(sessData.session.access_token);
        }
      } catch (e) {}
      const shouldFlushOffline = pendingCloudPushRef.current;
      hydrateFromCloud(uid, email)
        .then((merged) => {
          if (shouldFlushOffline && (merged || stateRef.current)) {
            pushStateToCloud(merged || stateRef.current, { allowBeforeHydrate: true, force: true });
          }
        })
        .catch(() => {});
      pullChatSessionsFromCloud({ autoSelectLatest: false }).catch(() => {});
      refreshLeaderboard();
    };

    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active' && stateRef.current?.user?.id) {
        syncOnForeground();
      }
    });

    /* Pemulihan jaringan otomatis: coba ulang push offline yang tertunda setiap 15 detik saat app aktif */
    if (offlineRetryTimerRef.current) {
      clearInterval(offlineRetryTimerRef.current);
      offlineRetryTimerRef.current = null;
    }
    offlineRetryTimerRef.current = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      if (!pendingCloudPushRef.current) return;
      const cur = stateRef.current;
      if (!cur?.user?.id || !hasHydratedRef.current) return;
      pushStateToCloud(cur, { force: true }).catch(() => {});
    }, 15000);

    return () => {
      try { sub?.remove?.(); } catch (e) {}
      if (offlineRetryTimerRef.current) {
        clearInterval(offlineRetryTimerRef.current);
        offlineRetryTimerRef.current = null;
      }
    };
  }, [hydrateFromCloud, pullChatSessionsFromCloud, pushStateToCloud, refreshLeaderboard]);

  /* Inisialisasi sesi chat default & migrasi in-place sambutan UTBK lama sesuai kelas/role aktif */
  useEffect(() => {
    const uid = state?.user?.id;
    if (!uid) return;
    const isT = state.user.role === 'teacher';
    const first = getPreferredFirstName(state.user.name, isT ? 'Pendidik' : 'Pendaki');
    const activeGrade = Number(state.user?.kelas || state.grade) || 11;
    if (chatSessions.length === 0) {
      const init = [makeDefaultChat(first, isT, activeGrade)];
      chatSessionsRef.current = init;
      activeChatIdRef.current = init[0].id;
      setChatSessions(init);
      setActiveChatId(init[0].id);
      return;
    }
    const mig = migrateLegacyTutorSessions(chatSessionsRef.current, {
      firstName: first,
      grade: activeGrade,
      isTeacher: isT,
    });
    if (mig.changed) {
      chatSessionsRef.current = mig.sessions;
      setChatSessions(mig.sessions);
      AsyncStorage.setItem(userChatKey(uid), JSON.stringify(mig.sessions)).catch(() => {});
    }
  }, [state?.user?.id, state?.user?.name, state?.user?.role, state?.user?.kelas, state?.grade, chatSessions.length]);

  /* Per-User Live Sync WebSocket (postgres_changes terfilter ketat + broadcast ekopuncak-user-sync-${uid}) */
  useEffect(() => {
    const uid = String(state?.user?.id || '').trim();
    if (!uid) return undefined;

    let active = true;
    const scheduleRealtimePull = (inlineRow = null) => {
      if (!active) return;
      if (realtimePullTimerRef.current) {
        clearTimeout(realtimePullTimerRef.current);
      }
      realtimePullTimerRef.current = setTimeout(() => {
        realtimePullTimerRef.current = null;
        if (!active) return;
        const curUid = String(stateRef.current?.user?.id || '').trim();
        if (!curUid || curUid !== uid) return;
        hydrateFromCloud(uid, stateRef.current?.user?.email || '', null, {
          inlineUserSyncRow: inlineRow,
          fromRealtime: true,
        }).catch(() => {});
      }, inlineRow ? 80 : 220);
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active && data?.session?.access_token && supabase?.realtime?.setAuth) {
          supabase.realtime.setAuth(data.session.access_token);
        }
      })
      .catch(() => {});

    const userSyncCh = supabase
      .channel(`ekopuncak-user-sync-${uid}`, { config: { broadcast: { self: false } } })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.userSyncState, filter: `user_id=eq.${uid}` },
        (payload) => {
          const row = payload.new || null;
          if (!row && !(payload.old && payload.old.user_id === uid)) return;
          if (Date.now() < suppressPullRef.current) return;
          scheduleRealtimePull(row && row.user_id === uid ? row : null);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.profiles, filter: `id=eq.${uid}` },
        (payload) => {
          const row = payload.new || payload.old || {};
          if (String(row.id || '') !== uid) return;
          if (Date.now() >= suppressPullRef.current) {
            scheduleRealtimePull(null);
          }
          refreshLeaderboard();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.aiChatSessions, filter: `user_id=eq.${uid}` },
        () => {
          pullChatSessionsFromCloud({ autoSelectLatest: false });
        }
      )
      .on('broadcast', { event: 'sync_pulse' }, ({ payload }) => {
        if (!payload || payload.source === 'mobile') return;
        if (String(payload.userId || '') !== uid) return;
        if (payload.kind === 'chat_sessions') {
          pullChatSessionsFromCloud({ autoSelectLatest: false });
          return;
        }
        /* Anti-echo: abaikan jika digest payload sudah identik dengan state lokal */
        if (payload.digest) {
          const curDigest = lastSyncedDigestRef.current || computeProgressDigest(stateRef.current);
          if (payload.digest === curDigest) return;
        }
        scheduleRealtimePull(null);
      })
      .subscribe();

    userSyncChannelRef.current = userSyncCh;

    /* Channel terpisah untuk Study Room agar tidak mengganggu aliran progres pengguna */
    const roomCh = supabase
      .channel(`ekopuncak-rn-rooms-${uid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLES.rooms }, (payload) => {
        refreshLobbyRooms();
        const curRoom = activeRoomRef.current;
        const row = payload.new;
        if (curRoom && row && String(row.room_code).toUpperCase() === curRoom.code) {
          fetchRoomByCode(curRoom.code).then((upd) => setActiveRoom(upd));
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABLES.roomMessages }, (payload) => {
        const m = payload.new;
        const curRoom = activeRoomRef.current;
        if (curRoom && m && String(m.room_code).toUpperCase() === curRoom.code) {
          const entry = {
            id: String(m.id),
            who: m.sender_name || 'Pendaki',
            userId: m.user_id || '',
            avatar: m.sender_avatar || null,
            text: m.message,
            sys: Boolean(m.is_system),
            ts: new Date(m.created_at).getTime(),
          };
          setActiveRoom((prev) => {
            if (!prev || prev.chat.some((x) => x.id === entry.id || (x.text === entry.text && Math.abs(x.ts - entry.ts) < 2500))) {
              return prev;
            }
            return { ...prev, chat: [...prev.chat, entry] };
          });
        }
      })
      .subscribe();

    return () => {
      active = false;
      if (realtimePullTimerRef.current) {
        clearTimeout(realtimePullTimerRef.current);
        realtimePullTimerRef.current = null;
      }
      if (userSyncChannelRef.current === userSyncCh) {
        userSyncChannelRef.current = null;
      }
      supabase.removeChannel(userSyncCh);
      supabase.removeChannel(roomCh);
    };
  }, [state?.user?.id, hydrateFromCloud, pullChatSessionsFromCloud, refreshLeaderboard, refreshLobbyRooms, fetchRoomByCode]);

  const userGrade = useMemo(() => {
    return parseValidGrade(state?.user?.kelas) ?? parseValidGrade(state?.grade) ?? 11;
  }, [state?.user?.kelas, state?.grade]);

  const seasonInfo = useMemo(
    () => getCurrentSeasonInfo(),
    [state?.season?.currentId, state?.season?.updatedAt]
  );

  const seasonState = useMemo(() => {
    const raw = state?.season && typeof state.season === 'object' ? state.season : null;
    const totalXp = Math.max(0, Math.floor(Number(state?.user?.xp_total ?? state?.user?.xp) || 0));
    const hasExplicit = Boolean(
      (raw && typeof raw.currentId === 'string' && raw.currentId.trim()) ||
      state?.user?.seasonXp !== undefined ||
      state?.user?.season_xp !== undefined
    );
    const seasonXp = hasExplicit
      ? Math.max(0, Math.floor(Number(raw?.seasonXp ?? state?.user?.seasonXp ?? state?.user?.season_xp) || 0))
      : Math.min(totalXp, SEASON_CONFIG.legacyMigrationCapXp);
    const tier = getTierBySeasonXp(seasonXp);
    return {
      currentId: raw?.currentId || seasonInfo.id,
      seasonNumber: Number(raw?.seasonNumber) || seasonInfo.number,
      seasonXp,
      currentTierId: tier.id,
      history: mergeSeasonHistories(raw?.history, []),
      pendingResetNotice: raw?.pendingResetNotice || null,
    };
  }, [state?.season, state?.user?.xp, state?.user?.xp_total, state?.user?.seasonXp, state?.user?.season_xp, seasonInfo.id, seasonInfo.number]);

  const leagueInfo = useMemo(() => getTierBySeasonXp(seasonState.seasonXp), [seasonState.seasonXp]);
  const levelInfo = useMemo(() => getLevelInfo(state?.user?.xp || 0), [state?.user?.xp]);
  const unifiedProgress = useMemo(
    () => computeUnifiedGradeProgress(state, { grade: userGrade }),
    [state, userGrade]
  );

  const value = {
    booting,
    cloudHydrated,
    lastLessonCompletion,
    state,
    userGrade,
    syncOnline,
    leagueInfo,
    levelInfo,
    seasonInfo,
    seasonState,
    dismissSeasonResetNotice,
    unifiedProgress,
    chapters: CHAPTERS,
    trails: TRAILS,
    leaderboard,
    rooms,
    activeRoom,
    chatSessions,
    activeChatId,
    setActiveChatId,
    avatarStudioOpen,
    setAvatarStudioOpen,
    authSession,
    serverProfile,
    profileGateStatus,
    profileError,
    pendingGoogleProfile,
    retryProfileCheck,
    signUp,
    verifySignupOtp,
    resendSignupOtp,
    signIn,
    signInWithGoogle,
    completeProfileOnboarding,
    completeGoogleStudentProfile,
    cancelPendingGoogleProfile,
    signOut,
    resetProgressToZero,
    deleteAccount,
    updateProfile,
    changeUserGrade,
    togglePref,
    updatePreferences,
    resetMountainProgress,
    clearOfflineCache,
    getAccountSecurityInfo,
    changePassword,
    changeEmail,
    submitFeedback,
    addXP,
    recordCheckpointResult,
    recordExpeditionPosResult,
    recordMountainStepCompletion,
    normalizeMountainProgress,
    markExpeditionStorySeen,
    markHybridQuestionsSeen,
    markChapterStudied,
    watchVideoItem,
    toggleVideoBookmark,
    saveVideoNote,
    markPdfRead,
    isQuestClaimed,
    claimQuest,
    recordChallengeRun,
    chapterProgress,
    recordQuestionAttempt,
    completeHardQuestionsReview,
    toggleQuestionFlag,
    commitExamBatch,
    completeSubchapterSession,
    resetSubchapterProgress,
    createNewChatSession,
    appendChatMessages,
    replaceChatMessages,
    resetChatSession,
    togglePinChatSession,
    deleteChatSession,
    pullChatSessionsFromCloud,
    refreshLeaderboard,
    refreshLobbyRooms,
    refreshAllFromCloud,
    refreshOnTabFocus,
    createStudyRoom,
    joinRoomByCode,
    leaveActiveRoom,
    sendRoomMessage,
    contributeRoomBattlePoints,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export const useSyncState = () => useContext(SyncContext);
