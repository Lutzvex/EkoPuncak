// DashboardScreen — Beranda "Living Journey" (Adventure-Tactile Flagship).
// Combines Duolingo Winding Path, Finch/Fabulous Raka Greeting + Daily Rituals,
// Drops/Memrise/Headspace 2x2 Quick Practice Grid, and Elevate 7-Day Consistency & League Meter.
// Strict compliance: Solid StatusBarShield outside ScrollView, synced time-of-day greeting,
// zero truncated text, 1 Primary Tactile 3D CTA, 60 FPS Reanimated with Reduce Motion support.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import useResponsive from '../hooks/useResponsive';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { getLeagueForXP, LEAGUE_TIERS } from '../theme/colors';
import { hitSlop, MIN_TOUCH_TARGET, radius, shadows, spacing, typography } from '../theme/tokens';
import {
  AnimatedProgressBar,
  AppButton,
  AppCard,
  CelebrationModal,
  DashboardSkeleton,
  LottieEffect,
  OfflineBanner,
  RakaMascot,
  RollingNumber,
  SectionHeader,
  StatusBarShield,
  triggerHaptic,
  useUiRuntime,
} from '../components/ui';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import SunMoonIcon from '../components/SunMoonIcon';
import QuizBattleModal from '../components/QuizBattleModal';
import { DAILY_SPEED_QS, MOUNTAIN_BANK } from '../data/curriculum-data';
import { HOTS_PACKAGES } from '../data/hots-question-bank';
import { getMergedInstantQuestion } from '../core/hots-bank-merger';
import { getMountainEntry, isMountainUnlocked, MOUNTAINS } from '../data/mountains-expedition';
import {
  DEFAULT_SOLUNA_SNAPSHOT,
  fetchSolunaCompanionSnapshot,
  readCachedSolunaSnapshot,
} from '../utils/soluna-companion-snapshot';
import {
  getShortTimeGreeting,
  getTimeGreeting,
} from '../utils/greeting-time';
import {
  startPulsingBeacon,
  useStaggeredEntrance,
} from '../utils/motion-presets';
import {
  markInitialNotifPromptShown,
  requestNotificationPermissions,
} from '../utils/notifications';
import {
  scheduleSmartStudyReminders,
  shouldOfferReciprocityNotifPrompt,
} from '../utils/smart-reminders';

const GRADE_TRAIL_MAP = {
  10: 'mikro',
  11: 'makro',
  12: 'akuntansi',
};

const GRADE_PACKAGE_CODES = {
  10: ['EKO-X01'],
  11: ['EKO-XI02'],
  12: ['EKO-XII03', 'UTBK-HOTS'],
};

const DAY_SHORT_3 = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_SHORT_1 = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const DAY_FULL_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const FALLBACK_MON_TO_SUN = [1, 2, 3, 4, 5, 6, 0];

function resolveWeekDayMeta(day, idx, ultraNarrow = false) {
  let dow = -1;
  if (day?.date) {
    const parsed = new Date(`${String(day.date).slice(0, 10)}T12:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      dow = parsed.getDay();
    }
  }
  if (dow < 0) {
    const raw = String(day?.label || day?.dayShort || '').trim().toLowerCase();
    if (raw.startsWith('min') || raw.startsWith('mg') || raw.startsWith('sun')) dow = 0;
    else if (raw.startsWith('sen') || raw.startsWith('mon')) dow = 1;
    else if (raw.startsWith('sel') || raw.startsWith('tue')) dow = 2;
    else if (raw.startsWith('rab') || raw.startsWith('wed')) dow = 3;
    else if (raw.startsWith('kam') || raw.startsWith('thu')) dow = 4;
    else if (raw.startsWith('jum') || raw.startsWith('fri')) dow = 5;
    else if (raw.startsWith('sab') || raw.startsWith('sat')) dow = 6;
    else dow = FALLBACK_MON_TO_SUN[idx % 7];
  }
  return {
    shortLabel: ultraNarrow ? DAY_SHORT_1[dow] : DAY_SHORT_3[dow],
    fullLabel: DAY_FULL_ID[dow],
  };
}

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Resolves the student's active expedition mountain using the EXACT same
 * `state.mountainExpeditionProgress` + `isMountainUnlocked(mtn.id, expProgress)` +
 * `getMountainEntry(expProgress, mtn.id)` source and rules as MountainScreen.js.
 */
function findActiveMountainTarget(expProgress) {
  const safeProg =
    expProgress && typeof expProgress === 'object'
      ? expProgress
      : { mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } };

  // 1. Prefer an unlocked, non-conquered mountain already in progress (0 < completedPos < postCount)
  for (const mtn of MOUNTAINS) {
    if (!isMountainUnlocked(mtn.id, safeProg)) continue;
    const entry = getMountainEntry(safeProg, mtn.id);
    const done = Math.min(mtn.postCount, Number(entry?.completedPos) || 0);
    const isConquered = (Number(entry?.stars) || 0) >= 1 || done >= mtn.postCount;
    if (!isConquered && done > 0) {
      return {
        mountain: mtn,
        entry,
        completedPos: done,
        nextPos: Math.min(mtn.postCount, done + 1),
        totalPosts: mtn.postCount,
        started: true,
        isConquered: false,
      };
    }
  }

  // 2. Otherwise pick the first unlocked, non-conquered mountain (e.g. Gunung Slamet 0/4 after Lv.1-3 conquered)
  for (const mtn of MOUNTAINS) {
    if (!isMountainUnlocked(mtn.id, safeProg)) continue;
    const entry = getMountainEntry(safeProg, mtn.id);
    const done = Math.min(mtn.postCount, Number(entry?.completedPos) || 0);
    const isConquered = (Number(entry?.stars) || 0) >= 1 || done >= mtn.postCount;
    if (!isConquered) {
      return {
        mountain: mtn,
        entry,
        completedPos: done,
        nextPos: Math.min(mtn.postCount, done + 1),
        totalPosts: mtn.postCount,
        started: done > 0,
        isConquered: false,
      };
    }
  }

  // 3. All unlocked mountains conquered -> showcase the highest unlocked mountain
  let latestUnlocked = MOUNTAINS[0];
  for (const mtn of MOUNTAINS) {
    if (isMountainUnlocked(mtn.id, safeProg)) latestUnlocked = mtn;
  }
  const entry = getMountainEntry(safeProg, latestUnlocked.id);
  const done = Math.min(latestUnlocked.postCount, Number(entry?.completedPos) || 0);
  return {
    mountain: latestUnlocked,
    entry,
    completedPos: done,
    nextPos: Math.min(latestUnlocked.postCount, Math.max(1, done)),
    totalPosts: latestUnlocked.postCount,
    started: true,
    isConquered: true,
  };
}

function collectWrongHotsQuestions(grade, attemptsBag = {}, limit = 5) {
  const allowedCodes = GRADE_PACKAGE_CODES[grade] || GRADE_PACKAGE_CODES[11];
  const pkgs = HOTS_PACKAGES.filter((p) => allowedCodes.includes(p.code));
  const out = [];

  for (const pkg of pkgs) {
    for (const ch of pkg.chapters || []) {
      for (const sc of ch.subchapters || []) {
        const map = attemptsBag?.[sc.code];
        if (!map || typeof map !== 'object') continue;
        for (const [idxStr, entry] of Object.entries(map)) {
          if (!entry || typeof entry !== 'object') continue;
          const isWrong =
            entry.isCorrect === false ||
            (entry.selected !== null &&
              entry.selected !== undefined &&
              entry.correctIndex !== undefined &&
              Number(entry.selected) !== Number(entry.correctIndex));
          if (!isWrong) continue;
          const qIdx = Number(idxStr) || 1;
          const item = getMergedInstantQuestion(sc.code, qIdx);
          if (item && (item.stem || item.question_text || item.q)) {
            out.push(item);
            if (out.length >= limit) return out;
          }
        }
      }
    }
  }
  return out;
}

function buildRakaDialogue({ firstName, xpToday, dailyTarget, streakCount, nextPos, mountainName }) {
  const shortGreet = getShortTimeGreeting();
  const remainingXp = Math.max(0, dailyTarget - xpToday);

  if (xpToday >= dailyTarget && dailyTarget > 0) {
    return `${shortGreet}, ${firstName}! Target ${formatNumberId(dailyTarget)} XP hari ini sudah tuntas — siap tambah bintang di ${mountainName}?`;
  }
  if (xpToday > 0 && remainingXp <= 60) {
    return `${shortGreet}, ${firstName}! Tinggal ${formatNumberId(remainingXp)} XP lagi tembus target harianmu — gas dikit lagi!`;
  }
  if (streakCount >= 2) {
    return `${shortGreet}, ${firstName}! Ayo jaga streak ${streakCount} harimu bareng aku — Pos ${nextPos} ${mountainName} sudah menunggu!`;
  }
  return `${shortGreet}, ${firstName}! Mulai dari 3 soal pemanasan atau langsung daki Pos ${nextPos} ${mountainName} bareng aku!`;
}

/**
 * Staggered entrance wrapper (one-shot on mount, 100% Reduce Motion safe).
 */
function StaggerBlock({ index, reduceMotion, children }) {
  const animStyle = useStaggeredEntrance(index, reduceMotion);
  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

/**
 * Animated Pulsing Beacon ring around the active Pos node on the Winding Path.
 */
function ActivePosBeacon({ reduceMotion, color = '#FBBF24' }) {
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    startPulsingBeacon(pulseScale, pulseOpacity, reduceMotion);
    return () => {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
    };
  }, [pulseOpacity, pulseScale, reduceMotion]);

  const beaconStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.beaconRing,
        { borderColor: color, backgroundColor: 'rgba(251, 191, 36, 0.22)' },
        beaconStyle,
      ]}
    />
  );
}

/**
 * Alpine Mountain Silhouette & Contour Lines SVG backdrop for the Winding Journey Card.
 * Uses explicit StyleSheet.absoluteFill / position: 'absolute' (NOT removed RN 0.88 absoluteFillObject!)
 * inside an overflow: 'hidden' card so it NEVER enters normal flow or pushes content downward.
 */
function AlpineTopoBackdrop({ width = 0, height = 0 }) {
  const safeW = Math.round(Number(width) || 0);
  const safeH = Math.min(440, Math.round(Number(height) || 0));
  if (safeW <= 0 || safeH <= 0) return null;

  return (
    <View style={styles.absoluteFillLayer} pointerEvents="none">
      <Svg
        style={styles.absoluteFillLayer}
        width={safeW}
        height={safeH}
        viewBox="0 0 360 260"
        preserveAspectRatio="xMidYMid slice"
        pointerEvents="none"
      >
        {/* Soft topographic contour arcs */}
        <Path
          d="M-20 52 Q 80 18, 175 48 T 380 34"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={1.2}
          fill="none"
        />
        <Path
          d="M-15 96 Q 105 64, 210 92 T 385 78"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={1.2}
          fill="none"
        />
        <Path
          d="M-10 144 Q 120 112, 235 138 T 380 124"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={1.2}
          fill="none"
        />
        {/* Distant Alpine ridge silhouettes (soft translucent depth on vibrant emerald) */}
        <Path
          d="M0 260 L0 198 L58 148 L112 184 L182 126 L248 176 L312 138 L360 172 L360 260 Z"
          fill="rgba(4, 47, 36, 0.22)"
        />
        <Path
          d="M0 260 L0 218 L78 178 L146 212 L222 162 L292 204 L360 184 L360 260 Z"
          fill="rgba(4, 47, 36, 0.34)"
        />
        {/* Warm sunlit alpine star glints */}
        <Circle cx="305" cy="36" r="2.2" fill="rgba(254, 240, 138, 0.72)" />
        <Circle cx="332" cy="54" r="1.6" fill="rgba(255, 255, 255, 0.56)" />
        <Circle cx="268" cy="24" r="1.8" fill="rgba(255, 255, 255, 0.46)" />
      </Svg>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const {
    width: screenW,
    isTablet,
    horizontalPadding,
    contentMaxWidth,
    insets,
  } = useResponsive();
  const ultraNarrow = screenW < 345;
  const tabletContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.dashboard, width: '100%', alignSelf: 'center' }
    : null;

  const {
    state,
    userGrade,
    syncOnline,
    seasonState,
    unifiedProgress,
    refreshAllFromCloud,
    refreshOnTabFocus,
    addXP,
  } = useSyncState();

  const { localizeLeague, showToast } = useTheme();
  const { theme, isDark, reduceMotion } = useUiRuntime();

  const [refreshing, setRefreshing] = useState(false);
  const [drillModal, setDrillModal] = useState(null); // { title, subtitle, questions, kind }
  const [celebration, setCelebration] = useState(null);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [solunaSnap, setSolunaSnap] = useState(DEFAULT_SOLUNA_SNAPSHOT);
  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 });
  const [trackWidth, setTrackWidth] = useState(0);
  const [pokeStep, setPokeStep] = useState(0);

  const handleHeroLayout = useCallback((event) => {
    const w = Math.round(event?.nativeEvent?.layout?.width || 0);
    const h = Math.round(event?.nativeEvent?.layout?.height || 0);
    if (w <= 0 || h <= 0) return;
    setHeroSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
  }, []);

  const handleTrackLayout = useCallback((event) => {
    const w = Math.round(event?.nativeEvent?.layout?.width || 0);
    if (w <= 0) return;
    setTrackWidth((prev) => (prev === w ? prev : w));
  }, []);

  const user = state?.user || {};
  const userId = user?.id || '';
  const firstName = getPreferredFirstName(user?.name, 'Pendaki');
  const schoolLabel = String(user?.school || '').trim() || 'SMA Indonesia';

  // Hydrate cached Soluna snapshot immediately, then refresh on focus
  useEffect(() => {
    let active = true;
    if (!userId) return undefined;
    readCachedSolunaSnapshot(userId).then((cached) => {
      if (active && cached) setSolunaSnap(cached);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      refreshOnTabFocus?.();
      if (userId) {
        fetchSolunaCompanionSnapshot(userId)
          .then((fresh) => {
            if (fresh) setSolunaSnap(fresh);
          })
          .catch(() => {});
      }
    }, [refreshOnTabFocus, userId])
  );

  // Reciprocity Principle: NEVER ask notification permission on first open.
  useEffect(() => {
    if (drillModal || celebration || !userId) return undefined;
    let active = true;
    shouldOfferReciprocityNotifPrompt(state).then((show) => {
      if (active && show) setNotifModalOpen(true);
    });
    return () => {
      active = false;
    };
  }, [
    celebration,
    drillModal,
    state?.counters?.xpToday,
    state?.counters?.quizDay,
    state?.user?.streak,
    userId,
  ]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [res, sol] = await Promise.all([
        refreshAllFromCloud?.(),
        userId ? fetchSolunaCompanionSnapshot(userId) : Promise.resolve(null),
      ]);
      if (sol) setSolunaSnap(sol);
      if (res && res.ok) {
        showToast?.(`Tersinkron · ${formatNumberId(res.xp || 0)} XP`);
      } else if (res && !res.ok) {
        showToast?.('Mode offline · Data lokal tetap aman');
      }
    } catch (e) {
      showToast?.('Mode offline · Data lokal tetap aman');
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllFromCloud, showToast, userId]);

  const handleAllowNotifs = async () => {
    setNotifModalOpen(false);
    await markInitialNotifPromptShown();
    const res = await requestNotificationPermissions();
    if (res.granted) {
      const presetId = state?.prefs?.notifications?.reminderTime || '19:30';
      await scheduleSmartStudyReminders({
        enabled: true,
        timePreset: presetId,
        streak: Math.max(1, Number(unifiedProgress?.streak ?? user?.streak) || 0),
        grade: userGrade,
        characterName: solunaSnap.name,
      });
      showToast?.(`Pengingat belajar aktif pukul ${presetId}`);
    }
  };

  const handleSkipNotifs = async () => {
    setNotifModalOpen(false);
    await markInitialNotifPromptShown();
  };

  // Core metrics
  const myTotalXp = Math.max(0, Math.floor(Number(user?.xp_total ?? user?.xp) || 0));
  const mySeasonXp = Math.max(0, Math.floor(Number(seasonState?.seasonXp ?? user?.seasonXp) || 0));
  const xpTodayVal = Math.max(0, Math.floor(Number(state?.counters?.xpToday) || 0));
  const quizDayCount = Math.max(0, Math.floor(Number(state?.counters?.quizDay) || 0));
  const dailyTargetVal = Math.max(1, Number(user?.dailyTarget) || 200);
  const dailyPct = Math.min(100, Math.round((xpTodayVal / dailyTargetVal) * 100));
  const streakCount = Math.max(0, Number(unifiedProgress?.streak ?? user?.streak) || 0);
  const weekCalendar = useMemo(
    () => (Array.isArray(unifiedProgress?.weekCalendar) ? unifiedProgress.weekCalendar : []),
    [unifiedProgress?.weekCalendar]
  );

  // Centralized 7-Tier League progress
  const activeLeague = useMemo(() => getLeagueForXP(mySeasonXp), [mySeasonXp]);
  const nextLeague = useMemo(() => {
    if (!activeLeague?.nextId) return null;
    return LEAGUE_TIERS.find((tier) => tier.id === activeLeague.nextId) || null;
  }, [activeLeague]);

  const leagueProgress = useMemo(() => {
    if (!nextLeague || !activeLeague?.nextMinXP) {
      return { pct: 100, remaining: 0, maxTier: true };
    }
    const span = Math.max(1, activeLeague.nextMinXP - (activeLeague.minXP || 0));
    const into = Math.max(0, mySeasonXp - (activeLeague.minXP || 0));
    const pct = Math.min(100, Math.max(8, Math.round((into / span) * 100)));
    return {
      pct,
      remaining: Math.max(0, activeLeague.nextMinXP - mySeasonXp),
      maxTier: false,
    };
  }, [activeLeague, mySeasonXp, nextLeague]);

  // Active Mountain Journey Target — 100% synced with MountainScreen (`state.mountainExpeditionProgress`)
  const expProgress = state?.mountainExpeditionProgress;
  const activeMtn = useMemo(
    () => findActiveMountainTarget(expProgress),
    [expProgress]
  );

  // Build visible winding path nodes (3-4 Pos) centered around the student's current frontier Pos
  const windingNodes = useMemo(() => {
    const { entry, completedPos, nextPos, totalPosts } = activeMtn;
    const count = Math.min(4, Math.max(3, totalPosts));
    const startPos = Math.max(1, Math.min(Math.max(1, totalPosts - count + 1), nextPos - 1));
    const nodes = [];
    for (let i = 0; i < count; i += 1) {
      const posNum = startPos + i;
      const posStars = Number(entry?.posStars?.[String(posNum)]) || 0;
      const isDone = posStars >= 1 || posNum <= completedPos;
      const isActive = posNum === nextPos && !isDone;
      const isLocked = !isDone && !isActive;
      const isSummit = posNum >= totalPosts;
      nodes.push({
        posNum,
        stars: isDone ? Math.max(1, posStars) : 0,
        isDone,
        isActive,
        isLocked,
        isSummit,
        label: isSummit ? 'Puncak' : `Pos ${posNum}`,
      });
    }
    if (nodes.length > 0 && !nodes.some((n) => n.isActive)) {
      nodes[nodes.length - 1].isActive = true;
    }
    return nodes;
  }, [activeMtn]);

  // Pools for 2x2 Quick Practice
  const speedQuestions = useMemo(() => {
    const trailKey = GRADE_TRAIL_MAP[userGrade] || 'makro';
    const bankForTrail = MOUNTAIN_BANK?.[trailKey] || {};
    const collected = Object.values(bankForTrail).flat();
    return (collected.length >= 5 ? collected : DAILY_SPEED_QS).slice(0, 5);
  }, [userGrade]);

  const wrongQuestionsPool = useMemo(
    () => collectWrongHotsQuestions(userGrade, state?.questionAttempts, 5),
    [state?.questionAttempts, userGrade]
  );

  const openSpeedDrill = useCallback(() => {
    setDrillModal({
      title: 'Kilat 2 Menit',
      subtitle: `5 soal cepat Ekonomi Kelas ${userGrade} · +XP langsung`,
      questions: speedQuestions,
      kind: 'hots',
    });
  }, [speedQuestions, userGrade]);

  const openHardQuestionsDrill = useCallback(() => {
    const pool =
      wrongQuestionsPool.length > 0
        ? wrongQuestionsPool
        : speedQuestions.slice().reverse();
    setDrillModal({
      title: wrongQuestionsPool.length > 0 ? 'Ulang Soal Sulit' : 'Tantangan Soal HOTS',
      subtitle:
        wrongQuestionsPool.length > 0
          ? `${wrongQuestionsPool.length} soal keliru terakhirmu · Perkuat konsep`
          : `5 soal HOTS terarah Ekonomi Kelas ${userGrade}`,
      questions: pool,
      kind: 'hots',
    });
  }, [speedQuestions, userGrade, wrongQuestionsPool]);

  // Daily Rituals — Compact (<600dp): 2 full-label buttons (zero "..."); Tablet (>=600dp): 3 buttons
  const dailyRituals = useMemo(() => {
    const warmup = {
      id: 'ritual-warmup',
      label: '3 Soal Kilat',
      done: quizDayCount >= 1 || xpTodayVal >= 30,
      onPress: () => {
        triggerHaptic('light');
        openSpeedDrill();
      },
    };
    const nextPosQuest = {
      id: 'ritual-pos',
      label: 'Lanjut 1 Pos',
      done: activeMtn.completedPos > 0 && xpTodayVal >= 60,
      onPress: () => {
        triggerHaptic('light');
        navigation.navigate('Belajar', { initialSegment: 'gunung', nonce: Date.now() });
      },
    };
    const solunaQuest = {
      id: 'ritual-soluna',
      label: 'Fokus Soluna',
      done: solunaSnap.todaySessions >= 1 || solunaSnap.todayFocusMinutes >= 10,
      onPress: () => {
        triggerHaptic('light');
        navigation.navigate('Soluna');
      },
    };
    return isTablet ? [warmup, nextPosQuest, solunaQuest] : [warmup, solunaQuest];
  }, [
    activeMtn.completedPos,
    isTablet,
    navigation,
    openSpeedDrill,
    quizDayCount,
    solunaSnap.todayFocusMinutes,
    solunaSnap.todaySessions,
    xpTodayVal,
  ]);

  const rakaBaseDialogue = useMemo(
    () =>
      buildRakaDialogue({
        firstName,
        xpToday: xpTodayVal,
        dailyTarget: dailyTargetVal,
        streakCount,
        nextPos: activeMtn.nextPos,
        mountainName: activeMtn.mountain.name,
      }),
    [activeMtn.mountain.name, activeMtn.nextPos, dailyTargetVal, firstName, streakCount, xpTodayVal]
  );

  const rakaPokeLines = useMemo(() => {
    const remainingXp = Math.max(0, dailyTargetVal - xpTodayVal);
    return [
      rakaBaseDialogue,
      remainingXp > 0
        ? `Hehe! Tinggal ${formatNumberId(remainingXp)} XP lagi target harianmu tuntas — yuk gas 1 sesi singkat!`
        : `Keren, ${firstName}! Target ${formatNumberId(dailyTargetVal)} XP hari ini sudah lewat — siap rekor baru?`,
      streakCount >= 1
        ? `Mantap! Streak ${streakCount} harimu menyala terus — konsistensi kecil tiap hari pasti bawa kamu ke puncak!`
        : `Yuk nyalakan streak hari pertamamu lewat Kilat 2 Mnt — cuma 5 soal santai bareng aku!`,
      `Pos ${activeMtn.nextPos} di ${activeMtn.mountain.name} sudah siap didaki — ayo taklukkan bareng Raka!`,
      `Kalau nemu soal Ekonomi yang bikin bingung, langsung klik Tanya AI biar EkoTutor bantu langkah demi langkah!`,
    ];
  }, [
    activeMtn.mountain.name,
    activeMtn.nextPos,
    dailyTargetVal,
    firstName,
    rakaBaseDialogue,
    streakCount,
    xpTodayVal,
  ]);

  const rakaDialogue = rakaPokeLines[pokeStep % rakaPokeLines.length] || rakaBaseDialogue;

  const handlePokeRaka = useCallback(() => {
    setPokeStep((prev) => (prev + 1) % 5);
  }, []);

  const bottomPad = Math.max(insets.bottom, 16) + spacing.xl;
  const statsRollingPaused = Boolean(drillModal || celebration);

  if (!userId) {
    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.bg} />
        <DashboardSkeleton />
      </View>
    );
  }

  // Gentle vertical wave offsets so mini Raka above the active node never clips top edge
  const nodeOffsets = [5, -2, 5, -2];

  const renderRakaRitualSection = () => (
    <StaggerBlock index={1} reduceMotion={reduceMotion}>
      <AppCard
        variant="tinted"
        padding="base"
        style={[
          styles.rakaCard,
          {
            backgroundColor: isDark ? '#132E24' : '#E3F7ED',
            borderColor: isDark ? 'rgba(52, 211, 153, 0.34)' : '#A7F3D0',
          },
        ]}
      >
        <View style={styles.rakaTopRow}>
          <View
            style={[
              styles.rakaStage,
              {
                backgroundColor: isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(255, 255, 255, 0.72)',
                borderColor: isDark ? 'rgba(52, 211, 153, 0.26)' : '#BBF7D0',
              },
            ]}
          >
            <RakaMascot
              mood="idle"
              size={74}
              interactive
              onPoke={handlePokeRaka}
            />
          </View>

          <View
            style={[
              styles.speechBubble,
              {
                backgroundColor: isDark ? theme.surfaceElevated : '#FFFFFF',
                borderColor: isDark ? 'rgba(52, 211, 153, 0.30)' : '#A7F3D0',
              },
            ]}
          >
            <View style={styles.rakaTagRow}>
              <T noTranslate style={[typography.caption, styles.rakaNameTag, { color: theme.accent }]}>
                Raka · Pemandu Ekspedisi
              </T>
            </View>
            <T noTranslate style={[typography.bodySmall, styles.rakaSpeechTxt, { color: theme.text }]}>
              {rakaDialogue}
            </T>
          </View>
        </View>

        {/* Ritual Harian — Compact: 2 tombol utuh (3 Soal Kilat & Fokus Soluna); Tablet: 3 tombol */}
        <View style={styles.ritualRow}>
          {dailyRituals.map((q) => (
            <Pressable
              key={q.id}
              onPress={q.onPress}
              accessibilityRole="button"
              accessibilityLabel={q.label}
              style={({ pressed }) => [
                styles.ritualChip,
                {
                  backgroundColor: q.done
                    ? theme.accentSoft
                    : isDark
                      ? theme.surfaceElevated
                      : theme.surface,
                  borderColor: q.done ? theme.accent : theme.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {q.done ? (
                <LottieEffect
                  name="check-pop"
                  size={18}
                  loop={false}
                  fallback={<Ionicons name="checkmark-circle" size={16} color={theme.accent} />}
                />
              ) : (
                <Ionicons name="ellipse-outline" size={16} color={theme.muted} />
              )}
              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  styles.ritualLabel,
                  { color: q.done ? theme.accent : theme.text },
                ]}
              >
                {q.label}
              </T>
            </Pressable>
          ))}
        </View>

        {/* Summit Gold Goal-Gradient Progress Bar */}
        <View style={styles.goalBarWrap}>
          <View style={styles.goalBarMeta}>
            <T style={[typography.caption, styles.boldText, { color: theme.textSecondary }]}>
              Target Harian
            </T>
            <T
              noTranslate
              style={[
                typography.caption,
                typography.tabularNums,
                styles.boldText,
                { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
              ]}
            >
              {`${formatNumberId(xpTodayVal)}/${formatNumberId(dailyTargetVal)} XP · ${dailyPct}%`}
            </T>
          </View>
          <AnimatedProgressBar
            progress={xpTodayVal > 0 ? Math.max(12, dailyPct) : 8}
            height={9}
            trackColor={isDark ? 'rgba(251, 191, 36, 0.14)' : 'rgba(245, 158, 11, 0.18)'}
            fillColor={theme.gold || '#F59E0B'}
          />
        </View>
      </AppCard>
    </StaggerBlock>
  );

  const heroCtaTitle = activeMtn.started
    ? `Lanjutkan Pos ${activeMtn.nextPos}`
    : `Daki Pos ${activeMtn.nextPos}`;

  const renderWindingJourneySection = () => (
    <StaggerBlock index={2} reduceMotion={reduceMotion}>
      <View style={[styles.journeyOuter, isDark ? shadows.none : styles.journeyShadow]}>
        <View
          onLayout={handleHeroLayout}
          style={[
            styles.journeyGradient,
            {
              backgroundColor: isDark ? '#065F46' : '#047857',
              borderColor: isDark ? 'rgba(52, 211, 153, 0.42)' : 'rgba(255, 255, 255, 0.24)',
            },
          ]}
        >
          {/* Layer 0: Fresh vibrant Emerald gradient fill (zero layout space above content) */}
          <LinearGradient
            colors={isDark ? ['#065F46', '#059669'] : ['#047857', '#059669', '#10B981']}
            locations={isDark ? [0, 1] : [0, 0.52, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.absoluteFillLayer}
            pointerEvents="none"
          />

          {/* Layer 1: Bounded Alpine SVG backdrop (explicit position: 'absolute', preserveAspectRatio="xMidYMid slice") */}
          <AlpineTopoBackdrop width={heroSize.width} height={heroSize.height} />

          {/* Layer 2: Compact foreground content (fits full Hero Card on initial Beranda fold) */}
          <View style={styles.journeyForeground}>
            {/* Top Journey Header — starts immediately at card top padding (zero empty gap) */}
            <View style={styles.journeyHeaderRow}>
              <View style={styles.journeyEyebrowPill}>
                <Ionicons name="trail-sign" size={12} color="#FDE68A" />
                <T noTranslate style={[typography.caption, styles.journeyEyebrowTxt]}>
                  {`EKSPEDISI KELAS ${userGrade}`}
                </T>
              </View>
              <T noTranslate style={[typography.caption, typography.tabularNums, styles.journeyCountTxt]}>
                {`${activeMtn.completedPos}/${activeMtn.totalPosts} Pos`}
              </T>
            </View>

            <T
              noTranslate
              style={[typography.h2, styles.journeyTitle]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {`Pos ${activeMtn.nextPos} · ${activeMtn.mountain.name}`}
            </T>
            <T noTranslate style={[typography.caption, styles.journeySub]} numberOfLines={1}>
              {activeMtn.started
                ? `Lanjutkan Pos ${activeMtn.nextPos} untuk menyalakan bintang menuju puncak.`
                : `Pendakian baru di ${activeMtn.mountain.name} siap dimulai bersama Raka.`}
            </T>

            {/* Winding S-Curve Trail of Interactive Pos Nodes (Compact height: 132 dp) */}
            <View style={styles.windingTrack} onLayout={handleTrackLayout}>
              {trackWidth > 0 ? (
                <View style={styles.windingSvgWrap} pointerEvents="none">
                  <Svg
                    style={styles.absoluteFillLayer}
                    width={trackWidth}
                    height={64}
                    viewBox="0 0 320 64"
                    preserveAspectRatio="xMidYMid meet"
                    pointerEvents="none"
                  >
                    <Path
                      d="M 38 38 Q 92 14, 128 28 T 212 38 T 282 24"
                      stroke="rgba(255,255,255,0.46)"
                      strokeWidth={3}
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </Svg>
                </View>
              ) : null}

              <View style={styles.windingNodesRow}>
                {windingNodes.map((node, idx) => {
                  const yOffset = nodeOffsets[idx] || 0;
                  return (
                    <Pressable
                      key={node.posNum}
                      onPress={() => {
                        triggerHaptic('light');
                        navigation.navigate('Belajar', {
                          initialSegment: 'gunung',
                          nonce: Date.now(),
                        });
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${node.label} ${activeMtn.mountain.name}`}
                      style={[styles.windingNodeCol, { transform: [{ translateY: yOffset }] }]}
                    >
                      {node.isActive ? (
                        <View style={styles.miniRakaBadge}>
                          <RakaMascot mood="idle" size={46} />
                        </View>
                      ) : (
                        <View style={styles.miniRakaSpacer} />
                      )}

                      <View style={styles.nodeCircleWrap}>
                        {node.isActive ? (
                          <ActivePosBeacon reduceMotion={reduceMotion} color="#FBBF24" />
                        ) : null}

                        <View
                          style={[
                            styles.nodeCircle,
                            node.isDone
                              ? styles.nodeDone
                              : node.isActive
                                ? styles.nodeActive
                                : styles.nodeLocked,
                          ]}
                        >
                          {node.isDone ? (
                            <Ionicons name="checkmark" size={20} color="#1C1302" />
                          ) : node.isActive ? (
                            <Ionicons name="flag" size={18} color="#1C1302" />
                          ) : node.isSummit ? (
                            <Ionicons name="trophy-outline" size={16} color="rgba(255,255,255,0.75)" />
                          ) : (
                            <Ionicons name="lock-closed" size={15} color="rgba(255,255,255,0.68)" />
                          )}
                        </View>
                      </View>

                      <T
                        noTranslate
                        numberOfLines={1}
                        style={[
                          typography.caption,
                          styles.nodeLabel,
                          node.isActive && styles.nodeLabelActive,
                        ]}
                      >
                        {node.label}
                      </T>

                      {node.isDone ? (
                        <View style={styles.nodeStarsRow}>
                          {[1, 2, 3].map((s) => (
                            <Ionicons
                              key={s}
                              name={s <= node.stars ? 'star' : 'star-outline'}
                              size={10}
                              color={s <= node.stars ? '#FBBF24' : 'rgba(255,255,255,0.35)'}
                            />
                          ))}
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* THE ONLY PRIMARY 3D TACTILE CTA ON BERANDA */}
            <AppButton
              title={heroCtaTitle}
              variant="gold"
              size="md"
              fullWidth
              rightIcon="arrow-forward"
              noTranslate
              onPress={() =>
                navigation.navigate('Belajar', {
                  initialSegment: 'gunung',
                  nonce: Date.now(),
                })
              }
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </View>
      </View>
    </StaggerBlock>
  );

  const renderQuickPracticeSection = () => (
    <StaggerBlock index={3} reduceMotion={reduceMotion}>
      <View style={styles.sectionBlock}>
        <SectionHeader title="Latihan Cepat" />

        <View style={styles.grid2x2}>
          <View style={styles.gridRow}>
            {/* 1. Kilat 2 Mnt — Bright Amber/Gold */}
            <AppCard
              padding="base"
              onPress={openSpeedDrill}
              haptic="light"
              style={styles.gridCard}
              contentStyle={[
                styles.gridCardInner,
                {
                  backgroundColor: isDark ? '#1D2218' : '#FFFDF2',
                  borderColor: isDark ? 'rgba(251, 191, 36, 0.34)' : '#FDE68A',
                },
              ]}
              accessibilityLabel="Kilat 2 Menit, 5 soal cepat"
            >
              <View
                style={[
                  styles.gridIconBox,
                  {
                    backgroundColor: isDark ? 'rgba(251, 191, 36, 0.22)' : '#FEF3C7',
                    borderColor: isDark ? 'rgba(251, 191, 36, 0.48)' : '#FCD34D',
                  },
                ]}
              >
                <Ionicons name="flash" size={21} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>
              <T noTranslate numberOfLines={1} style={[typography.h3, styles.gridTitle, { color: theme.text }]}>
                Kilat 2 Mnt
              </T>
              <T noTranslate numberOfLines={1} style={[typography.caption, { color: theme.muted }]}>
                5 soal cepat
              </T>
            </AppCard>

            {/* 2. Soal Sulit — Warm Coral/Orange */}
            <AppCard
              padding="base"
              onPress={openHardQuestionsDrill}
              haptic="light"
              style={styles.gridCard}
              contentStyle={[
                styles.gridCardInner,
                {
                  backgroundColor: isDark ? '#241B19' : '#FFF7F5',
                  borderColor: isDark ? 'rgba(251, 146, 60, 0.34)' : '#FDBA74',
                },
              ]}
              accessibilityLabel="Soal Sulit, ulang soal salah"
            >
              <View
                style={[
                  styles.gridIconBox,
                  {
                    backgroundColor: isDark ? 'rgba(249, 115, 22, 0.22)' : '#FFEDD5',
                    borderColor: isDark ? 'rgba(251, 146, 60, 0.48)' : '#FDBA74',
                  },
                ]}
              >
                <Ionicons name="refresh-circle" size={22} color={isDark ? '#FB923C' : '#EA580C'} />
              </View>
              <T noTranslate numberOfLines={1} style={[typography.h3, styles.gridTitle, { color: theme.text }]}>
                Soal Sulit
              </T>
              <T noTranslate numberOfLines={1} style={[typography.caption, { color: theme.muted }]}>
                {wrongQuestionsPool.length > 0
                  ? `Ulang ${wrongQuestionsPool.length} soal salah`
                  : 'Ulang soal salah'}
              </T>
            </AppCard>
          </View>

          <View style={styles.gridRow}>
            {/* 3. Tanya AI — Fresh Sky/Teal */}
            <AppCard
              padding="base"
              onPress={() => navigation.navigate('EkoTutor', { nonce: Date.now() })}
              haptic="light"
              style={styles.gridCard}
              contentStyle={[
                styles.gridCardInner,
                {
                  backgroundColor: isDark ? '#13232A' : '#F0FAFF',
                  borderColor: isDark ? 'rgba(56, 189, 248, 0.34)' : '#BAE6FD',
                },
              ]}
              accessibilityLabel="Tanya AI EkoTutor siap"
            >
              <View
                style={[
                  styles.gridIconBox,
                  {
                    backgroundColor: isDark ? 'rgba(56, 189, 248, 0.22)' : '#E0F2FE',
                    borderColor: isDark ? 'rgba(56, 189, 248, 0.48)' : '#7DD3FC',
                  },
                ]}
              >
                <Ionicons name="sparkles" size={20} color={isDark ? '#38BDF8' : '#0284C7'} />
              </View>
              <T noTranslate numberOfLines={1} style={[typography.h3, styles.gridTitle, { color: theme.text }]}>
                Tanya AI
              </T>
              <T noTranslate numberOfLines={1} style={[typography.caption, { color: theme.muted }]}>
                EkoTutor siap
              </T>
            </AppCard>

            {/* 4. Ruang Soluna — Soft Luminous Violet matching Soluna 3D Tab */}
            <AppCard
              padding="base"
              onPress={() => navigation.navigate('Soluna')}
              haptic="light"
              style={styles.gridCard}
              contentStyle={[
                styles.gridCardInner,
                {
                  backgroundColor: isDark ? '#1D192C' : '#F7F4FF',
                  borderColor: isDark ? 'rgba(167, 139, 250, 0.36)' : '#DDD6FE',
                },
              ]}
              accessibilityLabel={`Ruang Soluna bersama ${solunaSnap.name}, Bond level ${solunaSnap.bond}`}
            >
              <View
                style={[
                  styles.gridIconBox,
                  {
                    backgroundColor: isDark ? 'rgba(139, 92, 246, 0.24)' : '#EDE9FE',
                    borderColor: isDark ? 'rgba(167, 139, 250, 0.50)' : '#C4B5FD',
                  },
                ]}
              >
                <SunMoonIcon size={21} color={isDark ? '#A78BFA' : '#7C3AED'} strokeWidth={2.2} />
              </View>
              <T noTranslate numberOfLines={1} style={[typography.h3, styles.gridTitle, { color: theme.text }]}>
                Ruang Soluna
              </T>
              <T
                noTranslate
                numberOfLines={1}
                style={[typography.caption, typography.tabularNums, { color: theme.muted }]}
              >
                {`${solunaSnap.name} • Bond Lv. ${solunaSnap.bond}`}
              </T>
            </AppCard>
          </View>
        </View>
      </View>
    </StaggerBlock>
  );

  const openChallengesAndLeague = useCallback(
    (initialTab = 'challenge') => {
      triggerHaptic('selection');
      navigation.navigate('Leaderboard', { initialTab, nonce: Date.now() });
    },
    [navigation]
  );

  const renderMasteryLeagueSection = () => (
    <StaggerBlock index={4} reduceMotion={reduceMotion}>
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Penguasaan & Liga"
          actionLabel="Tantangan"
          onAction={() => openChallengesAndLeague('challenge')}
        />

        <AppCard
          padding="comfortable"
          onPress={() => openChallengesAndLeague('league')}
          accessibilityLabel="Buka Tantangan dan Liga 7 kasta"
        >
          {/* Weekly Consistency Dots (Clean 3-letter Indonesian labels: Min Sen Sel Rab Kam Jum Sab) */}
          <View style={styles.weekHeader}>
            <T style={[typography.label, { color: theme.text }]}>Aktivitas 7 Hari</T>
            <View style={styles.weekStreakBadge}>
              <Ionicons name="flame" size={14} color={theme.gold || '#F59E0B'} />
              <RollingNumber
                value={streakCount}
                suffix=" hari"
                paused={statsRollingPaused}
                delayMs={200}
                style={[
                  typography.caption,
                  styles.boldText,
                  { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                ]}
              />
            </View>
          </View>

          <View style={styles.weekDotsRow}>
            {(weekCalendar.length
              ? weekCalendar
              : FALLBACK_MON_TO_SUN.map((dow, i) => ({
                  key: `d-${dow}`,
                  label: DAY_SHORT_3[dow],
                  active: false,
                  isToday: i === 6,
                }))
            ).map((day, idx) => {
              const isActive = Boolean(day.active);
              const isToday = Boolean(day.isToday);
              const { shortLabel, fullLabel } = resolveWeekDayMeta(day, idx, ultraNarrow);
              return (
                <View
                  key={day.date || day.key || idx}
                  style={styles.weekDayCol}
                  accessible
                  accessibilityLabel={`${fullLabel}${isActive ? ', aktif' : ''}${isToday ? ', hari ini' : ''}`}
                >
                  <View
                    style={[
                      styles.weekDot,
                      {
                        backgroundColor: isActive
                          ? theme.accent
                          : isToday
                            ? theme.goldSoft || theme.warningSoft
                            : theme.bgSoft,
                        borderColor: isToday
                          ? theme.gold || '#F59E0B'
                          : isActive
                            ? theme.accent
                            : theme.border,
                        borderWidth: isToday ? 2 : 1,
                      },
                    ]}
                  >
                    {isActive ? (
                      <Ionicons name="flame" size={14} color={theme.onAccent} />
                    ) : isToday ? (
                      <View style={[styles.todayInnerDot, { backgroundColor: theme.gold || '#F59E0B' }]} />
                    ) : null}
                  </View>
                  <T
                    noTranslate
                    numberOfLines={1}
                    style={[
                      typography.caption,
                      {
                        fontSize: 11,
                        color: isToday ? theme.text : theme.muted,
                        fontWeight: isToday ? '700' : '600',
                      },
                    ]}
                  >
                    {shortLabel}
                  </T>
                </View>
              );
            })}
          </View>

          {/* Hairline Separator */}
          <View style={[styles.cardHairline, { backgroundColor: theme.borderSubtle }]} />

          {/* 7-Tier League Snapshot + 1-Tap Challenge Entry */}
          <View style={styles.leagueRow}>
            <LeagueRankEmblem tier={activeLeague.id} size={44} showGlow={false} animate={false} />
            <View style={styles.leagueMidCol}>
              <View style={styles.leagueTopLine}>
                <T noTranslate numberOfLines={1} style={[typography.h3, { color: theme.text, flex: 1 }]}>
                  {localizeLeague(activeLeague.id, activeLeague.name)}
                </T>
                <RollingNumber
                  value={mySeasonXp}
                  suffix=" XP"
                  paused={statsRollingPaused}
                  delayMs={220}
                  style={[typography.caption, styles.boldText, { color: theme.sky || theme.accent }]}
                />
              </View>

              <AnimatedProgressBar
                progress={leagueProgress.pct}
                height={8}
                trackColor={theme.bgSoft}
                fillColor={theme.sky || theme.accent}
              />

              <T noTranslate numberOfLines={1} style={[typography.caption, typography.tabularNums, { color: theme.muted }]}>
                {leagueProgress.maxTier
                  ? 'Kasta tertinggi musim ini · Ketuk buka Liga'
                  : `${formatNumberId(leagueProgress.remaining)} XP menuju ${localizeLeague(nextLeague.id, nextLeague.name)}`}
              </T>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.muted} />
          </View>

          {/* Direct 1-Tap Pill to Full Tantangan (Misi Harian, Uji Cepat, 1 Nyawa, Ujian Bos) */}
          <View style={[styles.challengeShortcutRow, { borderTopColor: theme.borderSubtle }]}>
            <Pressable
              onPress={() => openChallengesAndLeague('challenge')}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Buka Tantangan Harian, Uji Cepat, dan Bos Bab"
              style={({ pressed }) => [
                styles.challengePillBtn,
                {
                  backgroundColor: theme.goldSoft || theme.warningSoft,
                  borderColor: theme.goldBorder || theme.warningBorder,
                  opacity: pressed ? 0.84 : 1,
                },
              ]}
            >
              <Ionicons name="trophy-outline" size={15} color={isDark ? theme.gold : '#B45309'} />
              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  styles.boldText,
                  { color: isDark ? theme.gold : '#B45309', flex: 1 },
                ]}
              >
                Misi Harian · Uji Cepat · Bos Bab
              </T>
              <Ionicons name="chevron-forward" size={14} color={isDark ? theme.gold : '#B45309'} />
            </Pressable>
          </View>
        </AppCard>
      </View>
    </StaggerBlock>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Solid StatusBar Shield OUTSIDE ScrollView (zero overlap behind Android clock/battery) */}
      <StatusBarShield backgroundColor={theme.bg} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          tabletContainerStyle,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: spacing.sm,
            paddingBottom: bottomPad,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.accent}
            colors={[theme.accent]}
          />
        }
      >
        {/* 1. TOP HUD 2 BARIS YANG LEGA (Nol "Dz..." truncation) */}
        <StaggerBlock index={0} reduceMotion={reduceMotion}>
          <View style={styles.hudBlock}>
            {/* Baris 1: Sapaan + Nama Utuh + Avatar ber-ring aksen */}
            <View style={styles.hudRow1}>
              <T
                noTranslate
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                style={[typography.h1, styles.hudGreeting, { color: theme.text }]}
              >
                {`${getTimeGreeting()}, ${firstName}`}
              </T>

              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  navigation.navigate('Profil');
                }}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel="Buka Profil"
                style={[
                  styles.avatarRing,
                  {
                    borderColor: theme.accent,
                    backgroundColor: theme.surface,
                  },
                ]}
              >
                <AvatarRenderer user={user} size={40} />
              </Pressable>
            </View>

            {/* Baris 2: Info Kelas/Sekolah di kiri + 2 Pill Gamified (Streak & XP) di kanan */}
            <View style={styles.hudRow2}>
              <T
                noTranslate
                numberOfLines={1}
                style={[typography.caption, styles.hudSubtext, { color: theme.muted }]}
              >
                {`Kelas ${userGrade} · ${schoolLabel}`}
              </T>

              <View style={styles.hudPillsWrap}>
                {/* Streak Pill — Summit Gold Tactile */}
                <Pressable
                  onPress={() => {
                    triggerHaptic('selection');
                    navigation.navigate('Profil');
                  }}
                  hitSlop={hitSlop.sm}
                  accessibilityRole="button"
                  accessibilityLabel={`Streak ${streakCount} hari`}
                  style={({ pressed }) => [
                    styles.gamifiedPill,
                    {
                      backgroundColor: theme.goldSoft || theme.warningSoft,
                      borderColor: theme.goldBorder || theme.warningBorder,
                      borderBottomColor: theme.gold || theme.warning,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  {streakCount >= 1 ? (
                    <LottieEffect
                      name="streak-flame"
                      size={18}
                      loop
                      style={{ marginVertical: -2, marginHorizontal: -2 }}
                      fallback={<Ionicons name="flame" size={14} color={theme.gold || '#F59E0B'} />}
                    />
                  ) : (
                    <Ionicons name="flame" size={14} color={theme.gold || '#F59E0B'} />
                  )}
                  <RollingNumber
                    value={streakCount}
                    paused={statsRollingPaused}
                    delayMs={160}
                    style={[
                      typography.caption,
                      typography.tabularNums,
                      styles.gamifiedPillTxt,
                      { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                    ]}
                  />
                </Pressable>

                {/* XP Pill — Alpine Pine Tactile */}
                <Pressable
                  onPress={() => {
                    triggerHaptic('selection');
                    navigation.navigate('Profil');
                  }}
                  hitSlop={hitSlop.sm}
                  accessibilityRole="button"
                  accessibilityLabel={`${myTotalXp} XP`}
                  style={({ pressed }) => [
                    styles.gamifiedPill,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.accentBorder,
                      borderBottomColor: theme.accent,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Ionicons name="flash" size={13} color={theme.accent} />
                  <RollingNumber
                    value={myTotalXp}
                    paused={statsRollingPaused}
                    delayMs={160}
                    style={[
                      typography.caption,
                      typography.tabularNums,
                      styles.gamifiedPillTxt,
                      { color: theme.accent },
                    ]}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        </StaggerBlock>

        {/* Friendly Non-Blocking Offline Banner */}
        {!syncOnline ? (
          <OfflineBanner
            visible={!syncOnline}
            onRetry={onRefresh}
            retrying={refreshing}
          />
        ) : null}

        {/* RESPONSIVE BODY: Tablet (>= 600dp) 2-Column Balanced vs Phone 1-Column */}
        {isTablet ? (
          <View style={styles.tabletTwoCol}>
            {/* Kolom Kiri: Hero Jalur Pendakian + Grid Latihan Cepat */}
            <View style={styles.tabletColLeft}>
              {renderWindingJourneySection()}
              {renderQuickPracticeSection()}
            </View>
            {/* Kolom Kanan: Kartu Raka & Ritual Harian + Aktivitas 7 Hari & Liga */}
            <View style={styles.tabletColRight}>
              {renderRakaRitualSection()}
              {renderMasteryLeagueSection()}
            </View>
          </View>
        ) : (
          <>
            {renderRakaRitualSection()}
            {renderWindingJourneySection()}
            {renderQuickPracticeSection()}
            {renderMasteryLeagueSection()}
          </>
        )}
      </ScrollView>

      {/* Quick / Hard-Question Drill Modal */}
      <QuizBattleModal
        visible={Boolean(drillModal)}
        title={drillModal?.title || 'Latihan Kilat HOTS'}
        subtitle={drillModal?.subtitle || `5 soal pilihan Ekonomi Kelas ${userGrade}`}
        questions={drillModal?.questions || speedQuestions}
        onReviewWithTutor={(wrongList) => {
          setDrillModal(null);
          const first = wrongList?.[0]?.question;
          const stem = String(first?.stem || first?.question_text || first?.q || '').slice(0, 140);
          navigation.navigate('EkoTutor', {
            prefillPrompt: stem
              ? `Bantu aku memahami soal Ekonomi Kelas ${userGrade} ini langkah demi langkah: "${stem}"`
              : `Bantu bedah soal Ekonomi Kelas ${userGrade} yang tadi keliru.`,
            nonce: Date.now(),
          });
        }}
        onFinish={(score, total, _ids, meta) => {
          const safeTotal = Math.max(1, Number(total) || 5);
          const safeScore = Math.max(0, Number(score) || 0);
          const comboBonus = Number(meta?.comboBonusXp) || 0;
          const bonus = Math.max(15, safeScore * 15 + comboBonus);
          addXP?.(bonus);
          const finishedTitle = drillModal?.title || 'Latihan Kilat Tuntas!';
          setDrillModal(null);
          setCelebration({
            kind: safeTotal >= 3 ? 'streak' : 'hots',
            title: `${finishedTitle} Tuntas!`,
            subtitle: `Ekonomi Kelas ${userGrade} · ${safeTotal} soal selesai`,
            xpEarned: bonus,
            correctCount: safeScore,
            totalCount: safeTotal,
            maxCombo: Number(meta?.maxCombo) || 0,
            durationSec: Number(meta?.durationSec) || 0,
            streakProtectedNow: safeTotal >= 3,
          });
        }}
        onClose={() => setDrillModal(null)}
      />

      {/* Peak-End Celebration Modal (1-3 Stars Slam-In + Raka Cheering + 1 Success Haptic) */}
      <CelebrationModal
        visible={Boolean(celebration)}
        kind={celebration?.kind || 'hots'}
        title={celebration?.title || 'Sesi Selesai!'}
        subtitle={celebration?.subtitle || ''}
        xpEarned={celebration?.xpEarned || 0}
        correctCount={celebration?.correctCount || 0}
        totalCount={celebration?.totalCount || 0}
        maxCombo={celebration?.maxCombo || 0}
        durationSec={celebration?.durationSec || 0}
        streak={Math.max(1, streakCount)}
        streakProtectedNow={Boolean(celebration?.streakProtectedNow)}
        seasonXp={mySeasonXp}
        characterName={solunaSnap.name}
        primaryActionLabel="Lanjut ke Bank HOTS"
        primaryActionIcon="library-outline"
        onPrimaryAction={() => {
          setCelebration(null);
          navigation.navigate('Belajar', { initialSegment: 'hots', nonce: Date.now() });
        }}
        secondaryActionLabel={`Fokus bareng ${solunaSnap.name}`}
        onSecondaryAction={() => {
          setCelebration(null);
          navigation.navigate('Soluna');
        }}
        onClose={() => setCelebration(null)}
      />

      {/* Reciprocity Notification Prompt */}
      <Modal
        visible={notifModalOpen}
        transparent
        animationType="fade"
        onRequestClose={handleSkipNotifs}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.scrim }]}>
          <AppCard variant="elevated" padding="comfortable" style={styles.modalCard}>
            <View style={{ alignItems: 'center', marginBottom: spacing.sm }}>
              <RakaMascot mood="idle" size={76} />
            </View>
            <T style={[typography.h3, { color: theme.text, textAlign: 'center' }]}>
              Aktifkan Pengingat Belajar?
            </T>
            <T
              style={[
                typography.bodySmall,
                { color: theme.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
              ]}
            >
              Raka dan Soluna hanya mengirim pengingat lembut di jam pilihanmu agar streak belajarmu tetap terjaga.
            </T>
            <View style={{ gap: spacing.sm, marginTop: spacing.screen }}>
              <AppButton
                title="Aktifkan Pengingat"
                variant="primary"
                fullWidth
                onPress={handleAllowNotifs}
              />
              <AppButton
                title="Nanti Saja"
                variant="ghost"
                fullWidth
                onPress={handleSkipNotifs}
              />
            </View>
          </AppCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    gap: spacing.base,
  },
  tabletTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  tabletColLeft: {
    flex: 1.04,
    minWidth: 0,
    gap: spacing.lg,
  },
  tabletColRight: {
    flex: 0.96,
    minWidth: 0,
    gap: spacing.lg,
  },
  challengeShortcutRow: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  challengePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.inner - 4,
    borderWidth: 1,
  },
  // 1. Top 2-Row HUD
  hudBlock: {
    gap: spacing.sm,
  },
  hudRow1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  hudGreeting: {
    flex: 1,
    minWidth: 0,
  },
  avatarRing: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudRow2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  hudSubtext: {
    flex: 1,
    minWidth: 0,
  },
  hudPillsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  gamifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderBottomWidth: 2.5,
  },
  gamifiedPillTxt: {
    fontWeight: '800',
  },
  // 2. Raka Greeting + Daily Rituals (compact vertical rhythm so Hero Card fits above the fold)
  rakaCard: {
    gap: spacing.sm + 2,
  },
  rakaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  rakaStage: {
    width: 74,
    height: 74,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speechBubble: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 3,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 3,
  },
  rakaTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rakaNameTag: {
    fontWeight: '800',
    fontSize: 11.5,
  },
  rakaSpeechTxt: {
    fontWeight: '500',
    lineHeight: 20,
  },
  ritualRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ritualChip: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  ritualLabel: {
    fontWeight: '700',
    fontSize: 11.5,
    flexShrink: 1,
  },
  goalBarWrap: {
    gap: spacing.xs + 2,
  },
  goalBarMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  // 3. Winding Journey Card
  absoluteFillLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  journeyOuter: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  journeyShadow: {
    elevation: 4,
    shadowColor: '#059669',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  journeyGradient: {
    position: 'relative',
    borderRadius: radius.card,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    overflow: 'hidden',
  },
  journeyForeground: {
    position: 'relative',
    zIndex: 2,
  },
  journeyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  journeyEyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  journeyEyebrowTxt: {
    color: '#FDE68A',
    fontWeight: '800',
    letterSpacing: 0.45,
    fontSize: 11,
  },
  journeyCountTxt: {
    color: 'rgba(232, 246, 240, 0.9)',
    fontWeight: '700',
  },
  journeyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
  },
  journeySub: {
    color: 'rgba(232, 246, 240, 0.86)',
    marginTop: 2,
    lineHeight: 17,
  },
  windingTrack: {
    position: 'relative',
    height: 132,
    marginTop: 8,
    marginBottom: 2,
    justifyContent: 'center',
  },
  windingSvgWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 46,
    height: 64,
    overflow: 'hidden',
  },
  windingNodesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  windingNodeCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  miniRakaBadge: {
    height: 44,
    marginBottom: -4,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 3,
  },
  miniRakaSpacer: {
    height: 40,
  },
  nodeCircleWrap: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  beaconRing: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  nodeCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  nodeDone: {
    backgroundColor: '#FBBF24',
    borderColor: '#FEF08A',
    borderBottomColor: '#D97706',
  },
  nodeActive: {
    backgroundColor: '#FBBF24',
    borderColor: '#FFFFFF',
    borderBottomColor: '#D97706',
  },
  nodeLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderColor: 'rgba(255, 255, 255, 0.34)',
    borderBottomColor: 'rgba(4, 47, 36, 0.38)',
  },
  nodeLabel: {
    color: 'rgba(232, 246, 240, 0.86)',
    fontWeight: '700',
    fontSize: 11.5,
  },
  nodeLabelActive: {
    color: '#FDE68A',
    fontWeight: '800',
  },
  nodeStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  // 4. Grid 2x2 Quick Actions
  sectionBlock: {
    gap: spacing.md,
  },
  grid2x2: {
    gap: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  gridCard: {
    flex: 1,
    minHeight: 114,
  },
  gridCardInner: {
    alignItems: 'flex-start',
    gap: 6,
  },
  gridIconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.badge,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  gridTitle: {
    fontSize: 15.5,
  },
  // 5. Mastery & League Card
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  weekStreakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weekDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekDayCol: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  weekDot: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayInnerDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  cardHairline: {
    height: 1,
    marginVertical: spacing.base,
  },
  leagueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  leagueMidCol: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  leagueTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  boldText: {
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screen,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
  },
});
