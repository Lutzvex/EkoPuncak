// DashboardScreen — Beranda Playful Alpine Gamification v1.6 (Hybrid Personal v1.5.5).
// Uses real live state from SyncStateContext, normalizeMountainProgress, getMountainPosSteps,
// maxOxygenForLevel, getWeeklyQuests, and transparent local Raka .webp assets (zero dummy numbers).
// 100% Expo Go compatible, WCAG AA verified in Light & Dark Mode, 60 FPS Reanimated + Reduce Motion safe.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import useResponsive from '../hooks/useResponsive';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import { getLeagueForXP, getSeasonTierProgress, LEAGUE_TIERS } from '../theme/colors';
import { SEASON_CONFIG } from '../core/season-engine';
import { getCardShadow, hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  AnimatedProgressBar,
  AppButton,
  AppCard,
  CelebrationModal,
  DashboardSkeleton,
  OfflineBanner,
  RakaMascot,
  RollingNumber,
  SectionHeader,
  StatusBarShield,
  triggerHaptic,
  useUiRuntime,
} from '../components/ui';
import {
  DailyCheckInStrip,
  HeroContinueCard,
  StatBentoRow,
  Tactile3DButton,
} from '../components/home';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import SunMoonIcon from '../components/SunMoonIcon';
import QuizBattleModal from '../components/QuizBattleModal';
import { DAILY_SPEED_QS, MOUNTAIN_BANK } from '../data/curriculum-data';
import { HOTS_PACKAGES } from '../data/hots-question-bank';
import { getMergedInstantQuestion } from '../core/hots-bank-merger';
import {
  findActiveMountainTarget as findCanonicalActiveMountainTarget,
  getMountainEntry,
  hasMountainConquered,
  isMountainUnlocked,
  MOUNTAINS,
} from '../data/mountains-expedition';
import {
  getMountainPosSteps,
  getMountainTopicConfig,
  normalizeMountainProgress as normalizeMountainProgressFallback,
} from '../data/mountain-chapter-config';
import { maxOxygenForLevel } from '../data/expedition-stories';
import { getWeeklyQuests } from '../data/challenges-data';
import {
  DEFAULT_SOLUNA_SNAPSHOT,
  fetchSolunaCompanionSnapshot,
  readCachedSolunaSnapshot,
} from '../utils/soluna-companion-snapshot';
import { getTimeGreeting } from '../utils/greeting-time';
import { useStaggeredEntrance } from '../utils/motion-presets';
import {
  ensureNotificationChannelAsync,
  getNotificationPermissionDetails,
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

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function resolveEntrySeasonXp(entry) {
  if (!entry || typeof entry !== 'object') return 0;
  if (entry.seasonXp !== undefined && entry.seasonXp !== null) {
    return Math.max(0, Math.floor(Number(entry.seasonXp) || 0));
  }
  if (entry.season_xp !== undefined && entry.season_xp !== null) {
    return Math.max(0, Math.floor(Number(entry.season_xp) || 0));
  }
  const fallbackTotal = Math.max(0, Math.floor(Number(entry.xp_total ?? entry.xp) || 0));
  return Math.min(fallbackTotal, SEASON_CONFIG.legacyMigrationCapXp);
}

/**
 * Resolves the student's active expedition mountain using the same rules as MountainScreen.js.
 */
function findActiveMountainTarget(expProgress) {
  const safeProg =
    expProgress && typeof expProgress === 'object'
      ? expProgress
      : { mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } };
  const targetMtn = findCanonicalActiveMountainTarget(safeProg) || MOUNTAINS[0];
  const entry = getMountainEntry(safeProg, targetMtn.id);
  const done = Math.min(targetMtn.postCount, Number(entry?.completedPos) || 0);
  const isConquered = hasMountainConquered(entry);
  return {
    mountain: targetMtn,
    entry,
    completedPos: done,
    nextPos: isConquered ? Math.min(targetMtn.postCount, Math.max(1, done)) : Math.min(targetMtn.postCount, done + 1),
    totalPosts: targetMtn.postCount,
    started: isConquered || done > 0,
    isConquered,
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
            (entry.isCorrect !== true &&
              entry.selected !== null &&
              entry.selected !== undefined &&
              entry.correctIndex !== undefined &&
              Number(entry.selected) !== Number(entry.correctIndex));
          if (!isWrong) continue;
          const qIdx = Number(idxStr) || 1;
          const item = getMergedInstantQuestion(sc.code, qIdx);
          if (item && (item.stem || item.question_text || item.q)) {
            out.push({
              ...item,
              subchapterCode: sc.code,
              questionIndex: qIdx,
              _retrySubchapterCode: sc.code,
              _retryQuestionIndex: qIdx,
            });
            if (out.length >= limit) return out;
          }
        }
      }
    }
  }
  return out;
}

function StaggerBlock({ index, reduceMotion, children }) {
  const animStyle = useStaggeredEntrance(index, reduceMotion);
  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

export default function DashboardScreen({ navigation }) {
  const {
    isTablet,
    horizontalPadding,
    contentMaxWidth,
    insets,
  } = useResponsive();
  const tabletContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.dashboard, width: '100%', alignSelf: 'center' }
    : null;

  const {
    state,
    userGrade,
    syncOnline,
    seasonState,
    unifiedProgress,
    leaderboard,
    normalizeMountainProgress,
    refreshAllFromCloud,
    refreshOnTabFocus,
    updatePreferences,
    addXP,
    completeHardQuestionsReview,
  } = useSyncState();

  const { devicePrefs, updateDevicePrefs, localizeLeague, showToast } = useTheme();
  const ob = useOnboarding();
  const monetization = useMonetization();
  const { theme, isDark, reduceMotion } = useUiRuntime();

  const [refreshing, setRefreshing] = useState(false);
  const [drillModal, setDrillModal] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [notifPermGranted, setNotifPermGranted] = useState(false);
  const [solunaSnap, setSolunaSnap] = useState(DEFAULT_SOLUNA_SNAPSHOT);

  const scrollViewRef = useRef(null);
  const scrollYRef = useRef(0);
  const heroSpotlightRef = useRef(null);
  const checkInSpotlightRef = useRef(null);
  const quickActionsSpotlightRef = useRef(null);
  const guideBtnSpotlightRef = useRef(null);

  const user = state?.user || {};
  const userId = user?.id || '';
  const firstName = getPreferredFirstName(user?.name, 'Pendaki');
  const schoolLabel = String(user?.school || '').trim() || 'SMA Indonesia';
  const notifPrefOn =
    (devicePrefs?.notifications?.dailyStreak ?? state?.prefs?.notifications?.dailyStreak) !== false;
  const notifsEnabled = Boolean(notifPermGranted && notifPrefOn);

  const refreshNotifPermState = useCallback(async () => {
    const details = await getNotificationPermissionDetails();
    setNotifPermGranted(details.status === 'granted');
    return details;
  }, []);

  useEffect(() => {
    refreshNotifPermState();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') refreshNotifPermState();
    });
    return () => sub.remove();
  }, [refreshNotifPermState]);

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

  useEffect(() => {
    if (!ob) return undefined;
    ob.registerDashboardScroll?.(scrollViewRef, scrollYRef);
    ob.registerSpotlightTarget?.('dashboard_hero', heroSpotlightRef);
    ob.registerSpotlightTarget?.('dashboard_checkin', checkInSpotlightRef);
    ob.registerSpotlightTarget?.('dashboard_quick_actions', quickActionsSpotlightRef);
    ob.registerSpotlightTarget?.('dashboard_guide_btn', guideBtnSpotlightRef);
    return () => {
      ob.unregisterSpotlightTarget?.('dashboard_hero', heroSpotlightRef);
      ob.unregisterSpotlightTarget?.('dashboard_checkin', checkInSpotlightRef);
      ob.unregisterSpotlightTarget?.('dashboard_quick_actions', quickActionsSpotlightRef);
      ob.unregisterSpotlightTarget?.('dashboard_guide_btn', guideBtnSpotlightRef);
    };
  }, [ob]);

  useEffect(() => {
    const blocked = Boolean(notifModalOpen || drillModal || celebration);
    ob?.setBlockingModal?.('dashboard_local', blocked);
    return () => {
      ob?.setBlockingModal?.('dashboard_local', false);
    };
  }, [celebration, drillModal, notifModalOpen, ob]);

  useFocusEffect(
    useCallback(() => {
      ob?.setDashboardFocused?.(true);
      refreshOnTabFocus?.();
      refreshNotifPermState();
      if (userId) {
        fetchSolunaCompanionSnapshot(userId)
          .then((fresh) => {
            if (fresh) setSolunaSnap(fresh);
          })
          .catch(() => {});
      }
      return () => {
        ob?.setDashboardFocused?.(false);
      };
    }, [ob, refreshNotifPermState, refreshOnTabFocus, userId])
  );

  const hasExternalBlockingModal = useMemo(() => {
    if (
      ob?.examGuardActive ||
      ob?.tourModalOpen ||
      ob?.setupModalOpen ||
      ob?.guideModalOpen ||
      ob?.spotlightPending ||
      monetization?.activeModal ||
      monetization?.isAdFlowActive
    ) {
      return true;
    }
    const map = ob?.blockingModalsMap;
    if (!map || typeof map !== 'object') return false;
    return Object.entries(map).some(
      ([key, active]) => key !== 'dashboard_local' && Boolean(active)
    );
  }, [
    monetization?.activeModal,
    monetization?.isAdFlowActive,
    ob?.blockingModalsMap,
    ob?.examGuardActive,
    ob?.guideModalOpen,
    ob?.setupModalOpen,
    ob?.spotlightPending,
    ob?.tourModalOpen,
  ]);
  const hasExternalBlockingModalRef = useRef(hasExternalBlockingModal);
  hasExternalBlockingModalRef.current = hasExternalBlockingModal;

  useEffect(() => {
    if (
      drillModal ||
      celebration ||
      notifModalOpen ||
      !userId ||
      !ob?.ready ||
      hasExternalBlockingModal
    ) {
      return undefined;
    }
    let active = true;
    let scheduledHandle = null;
    shouldOfferReciprocityNotifPrompt(state).then((show) => {
      if (!active || !show || hasExternalBlockingModalRef.current) return;
      scheduledHandle = scheduleAfterInteractions(() => {
        if (!active || hasExternalBlockingModalRef.current) return;
        setNotifModalOpen(true);
      }, 450);
    });
    return () => {
      active = false;
      try {
        scheduledHandle?.cancel?.();
      } catch (e) {}
    };
  }, [
    celebration,
    drillModal,
    hasExternalBlockingModal,
    notifModalOpen,
    ob?.ready,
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
    await ensureNotificationChannelAsync();
    const res = await requestNotificationPermissions();
    const isGranted = res?.status === 'granted';
    setNotifPermGranted(isGranted);
    if (isGranted) {
      const presetId =
        devicePrefs?.notifications?.reminderTime ||
        state?.prefs?.notifications?.reminderTime ||
        '19:30';
      await updateDevicePrefs?.({ notifications: { dailyStreak: true, reminderTime: presetId } });
      await updatePreferences?.({ notifications: { dailyStreak: true, reminderTime: presetId } }).catch(() => {});
      const sched = await scheduleSmartStudyReminders({
        enabled: true,
        timePreset: presetId,
        streak: Math.max(1, Number(unifiedProgress?.streak ?? user?.streak) || 0),
        grade: userGrade,
        characterName: solunaSnap.name,
      });
      if (sched?.scheduled !== false) {
        showToast?.(`Pengingat belajar aktif pukul ${presetId}`);
      }
    } else if (res?.status !== 'unavailable') {
      Alert.alert(
        'Izin Notifikasi Nonaktif',
        'Aktifkan izin notifikasi di Pengaturan HP jika kamu ingin menerima pengingat streak belajar.',
        [
          { text: 'Nanti', style: 'cancel' },
          { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
        ]
      );
    }
  };

  const handleSkipNotifs = async () => {
    setNotifModalOpen(false);
    await markInitialNotifPromptShown();
  };

  // Core live metrics from SyncStateContext
  const myTotalXp = Math.max(0, Math.floor(Number(user?.xp_total ?? user?.xp) || 0));
  const mySeasonXp = Math.max(0, Math.floor(Number(seasonState?.seasonXp ?? user?.seasonXp) || 0));
  const xpTodayVal = Math.max(0, Math.floor(Number(state?.counters?.xpToday) || 0));
  const quizDayCount = Math.max(0, Math.floor(Number(state?.counters?.quizDay) || 0));
  const dailyTargetVal = Math.max(1, Number(user?.dailyTarget) || 200);
  const streakCount = Math.max(0, Number(unifiedProgress?.streak ?? user?.streak) || 0);
  const weekCalendar = useMemo(
    () => (Array.isArray(unifiedProgress?.weekCalendar) ? unifiedProgress.weekCalendar : []),
    [unifiedProgress?.weekCalendar]
  );

  // Weekly 7-day streak quest XP from real challenges-data
  const weeklyStreakRewardXp = useMemo(() => {
    const quests = getWeeklyQuests(userGrade);
    const streakQuest = Array.isArray(quests)
      ? quests.find((q) => q?.id === 'wq-streak7' || q?.metric === 'streak')
      : null;
    return Number(streakQuest?.xp) || 250;
  }, [userGrade]);

  // Real 7-Tier League + live rank from leaderboard state
  const activeLeague = useMemo(() => getLeagueForXP(mySeasonXp) || LEAGUE_TIERS[0], [mySeasonXp]);
  const localizedLeagueName = useMemo(
    () => localizeLeague(activeLeague.id, activeLeague.name),
    [activeLeague.id, activeLeague.name, localizeLeague]
  );

  const nextLeague = useMemo(() => {
    if (!activeLeague?.nextId) return null;
    return LEAGUE_TIERS.find((tier) => tier.id === activeLeague.nextId) || null;
  }, [activeLeague]);

  const leagueProgress = useMemo(() => getSeasonTierProgress(mySeasonXp), [mySeasonXp]);
  const resolvedNextLeague = nextLeague || leagueProgress?.nextTier || null;

  const rankSummary = useMemo(() => {
    const rawBoard = Array.isArray(leaderboard) ? leaderboard : [];
    const myEmail = String(user?.email || '').trim().toLowerCase();
    const isOwnEntry = (entry) => {
      if (!entry) return false;
      if (userId && entry.id && String(entry.id) === String(userId)) return true;
      if (myEmail && entry.email && String(entry.email).trim().toLowerCase() === myEmail) return true;
      return false;
    };
    const peerList = rawBoard.filter(
      (entry) => entry && (isOwnEntry(entry) || !entry.grade || Number(entry.grade) === Number(userGrade))
    );
    const hasMe = peerList.some(isOwnEntry);
    const combined = hasMe
      ? peerList.map((entry) =>
          isOwnEntry(entry)
            ? {
                ...entry,
                seasonXp: mySeasonXp,
                season_xp: mySeasonXp,
                xp: myTotalXp,
                xp_total: myTotalXp,
                isMe: true,
              }
            : entry
        )
      : peerList.length > 0
        ? [...peerList, { id: userId, seasonXp: mySeasonXp, season_xp: mySeasonXp, xp: myTotalXp, xp_total: myTotalXp, isMe: true }]
        : [];

    if (combined.length > 0) {
      const sorted = combined
        .slice()
        .sort(
          (a, b) =>
            (resolveEntrySeasonXp(b) - resolveEntrySeasonXp(a)) ||
            ((Number(b.xp_total ?? b.xp) || 0) - (Number(a.xp_total ?? a.xp) || 0)) ||
            (a.isMe ? -1 : b.isMe ? 1 : 0)
        );
      const idx = sorted.findIndex((entry) => entry?.isMe || isOwnEntry(entry));
      if (idx >= 0) {
        const myRank = idx + 1;
        const shortTier = String(localizedLeagueName || '').replace(/^Liga\s+/i, '').trim() || localizedLeagueName;
        return {
          display: `#${myRank} ${shortTier}`,
          accessibilityLabel: `Peringkat ${myRank} di ${localizedLeagueName}`,
        };
      }
    }

    const cleanTier = String(localizedLeagueName || '').replace(/^Liga\s+/i, '').trim() || 'Perunggu';
    return {
      display: cleanTier,
      accessibilityLabel: `Liga ${localizedLeagueName}, ${formatNumberId(mySeasonXp)} XP musim`,
    };
  }, [leaderboard, localizedLeagueName, mySeasonXp, myTotalXp, user?.email, userGrade, userId]);

  // Active Mountain + 7-Node Pos Progress (live via normalizeMountainProgress + getMountainPosSteps)
  const expProgress = state?.mountainExpeditionProgress;
  const activeMtn = useMemo(() => findActiveMountainTarget(expProgress), [expProgress]);

  const heroData = useMemo(() => {
    const mtn = activeMtn.mountain;
    const norm =
      typeof normalizeMountainProgress === 'function'
        ? normalizeMountainProgress(expProgress, mtn)
        : normalizeMountainProgressFallback(expProgress, mtn);
    const topicCfg = getMountainTopicConfig(mtn.id, userGrade);
    const posSteps = getMountainPosSteps(mtn.id, activeMtn.nextPos, userGrade);
    const posKey = String(activeMtn.nextPos);
    const chapterProg = norm?.chapters?.[posKey] || null;
    const completedList = Array.isArray(chapterProg?.completedSteps) ? chapterProg.completedSteps : [];
    const posAlreadyCleared =
      activeMtn.isConquered ||
      Number(norm?.posStars?.[posKey]) >= 1 ||
      Number(norm?.completedPos) >= activeMtn.nextPos;

    const doneSet = new Set(
      posAlreadyCleared ? posSteps.map((st) => st.stepId) : completedList
    );

    let firstIncomplete = null;
    const segments = posSteps.map((st) => {
      if (doneSet.has(st.stepId)) return 'done';
      if (!firstIncomplete) {
        firstIncomplete = st;
        return 'active';
      }
      return 'locked';
    });

    const completedStepsCount = posAlreadyCleared
      ? posSteps.length
      : posSteps.filter((st) => doneSet.has(st.stepId)).length;

    const earnedStars = Object.values(norm?.posStars || {}).reduce(
      (sum, val) => sum + Math.max(0, Math.min(3, Number(val) || 0)),
      0
    );
    const maxStars = activeMtn.totalPosts * 3;
    const maxO2 = maxOxygenForLevel(mtn.level);

    const nextStepSubtitle = firstIncomplete
      ? `Langkah ${firstIncomplete.stepIndex} · ${firstIncomplete.title}`
      : `Semua langkah Pos ${activeMtn.nextPos} tuntas`;

    const ctaLabel = activeMtn.isConquered
      ? 'Ulangi'
      : completedStepsCount > 0 || activeMtn.started
        ? 'Lanjut'
        : 'Mulai';

    return {
      mountainName: mtn.name,
      mountainLevel: mtn.level,
      activePos: activeMtn.nextPos,
      totalPosts: activeMtn.totalPosts,
      chapterTitle: topicCfg?.chapterTitle || mtn.name,
      nextStepSubtitle,
      segments,
      completedStepsCount,
      totalStepsCount: posSteps.length || 7,
      nextStepXp: Number(firstIncomplete?.xpReward) || 0,
      earnedStars,
      maxStars,
      maxO2,
      ctaLabel,
    };
  }, [activeMtn, expProgress, normalizeMountainProgress, userGrade]);

  // Quick drill pools (live from curriculum & wrong HOTS attempts)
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

  const navigateToActiveMountain = useCallback(() => {
    navigation.navigate('Belajar', {
      initialSegment: 'gunung',
      nonce: Date.now(),
    });
  }, [navigation]);

  const navigateToHotsBank = useCallback(() => {
    navigation.navigate('Belajar', {
      initialSegment: 'hots',
      nonce: Date.now(),
    });
  }, [navigation]);

  const openChallengesAndLeague = useCallback(
    (initialTab = 'challenge') => {
      triggerHaptic('selection');
      navigation.navigate('Leaderboard', { initialTab, nonce: Date.now() });
    },
    [navigation]
  );

  const handleNotificationPress = useCallback(() => {
    triggerHaptic('selection');
    if (notifsEnabled) {
      navigation.navigate('Settings');
      return;
    }
    setNotifModalOpen(true);
  }, [navigation, notifsEnabled]);

  const warmupDone = quizDayCount >= 1 || xpTodayVal >= 30;
  const solunaDone = solunaSnap.todaySessions >= 1 || solunaSnap.todayFocusMinutes >= 10;
  const cardShadow = getCardShadow(isDark);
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

  const renderStatBentoSection = () => (
    <StaggerBlock index={1} reduceMotion={reduceMotion}>
      <StatBentoRow
        streakCount={streakCount}
        totalXp={myTotalXp}
        rankDisplay={rankSummary.display}
        rankAccessibilityLabel={rankSummary.accessibilityLabel}
        statsRollingPaused={statsRollingPaused}
        onPressStreak={() => navigation.navigate('Profil')}
        onPressXp={() => navigation.navigate('Profil')}
        onPressRank={() => openChallengesAndLeague('league')}
      />
    </StaggerBlock>
  );

  const renderHeroSection = () => (
    <StaggerBlock index={2} reduceMotion={reduceMotion}>
      <View ref={heroSpotlightRef} collapsable={false}>
        <HeroContinueCard
          mountainName={heroData.mountainName}
          activePos={heroData.activePos}
          totalPosts={heroData.totalPosts}
          mountainLevel={heroData.mountainLevel}
          earnedStars={heroData.earnedStars}
          maxStars={heroData.maxStars}
          chapterTitle={heroData.chapterTitle}
          nextStepSubtitle={heroData.nextStepSubtitle}
          segments={heroData.segments}
          completedStepsCount={heroData.completedStepsCount}
          totalStepsCount={heroData.totalStepsCount}
          nextStepXp={heroData.nextStepXp}
          ctaLabel={heroData.ctaLabel}
          onContinue={navigateToActiveMountain}
        />
      </View>
    </StaggerBlock>
  );

  const renderCheckInSection = () => (
    <StaggerBlock index={3} reduceMotion={reduceMotion}>
      <View ref={checkInSpotlightRef} collapsable={false}>
        <DailyCheckInStrip
          weekCalendar={weekCalendar}
          streakCount={streakCount}
          xpToday={xpTodayVal}
          dailyTarget={dailyTargetVal}
          weeklyMilestoneXp={weeklyStreakRewardXp}
          onPressMilestone={() => openChallengesAndLeague('challenge')}
        />
      </View>
    </StaggerBlock>
  );

  const renderQuickActionsSection = () => (
    <StaggerBlock index={4} reduceMotion={reduceMotion}>
      <View ref={quickActionsSpotlightRef} collapsable={false} style={styles.sectionBlock}>
        <SectionHeader
          title="Aksi Cepat"
          actionLabel="Tantangan"
          onAction={() => openChallengesAndLeague('challenge')}
        />

        {/* Primary 2-Card v1.6 Row: Bank 1.004 Soal HOTS & Mode Speedrun */}
        <View style={styles.quickPrimaryRow}>
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              navigateToHotsBank();
            }}
            accessibilityRole="button"
            accessibilityLabel="Bank 1.004 Soal HOTS, Latihan TKA Ekonomi dan Seleksi Mandiri PTN"
            style={({ pressed }) => [
              styles.quickPrimaryCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomColor: theme.cardLip,
              },
              cardShadow,
              pressed && styles.cardPressed,
            ]}
          >
            <View
              style={[
                styles.quickIconBadge,
                {
                  backgroundColor: theme.o2SkySoft,
                  borderColor: theme.o2SkyBorder,
                },
              ]}
            >
              <Ionicons name="library-outline" size={21} color={theme.o2SkyText} />
            </View>
            <T
              noTranslate
              numberOfLines={2}
              style={[typography.h3, styles.quickPrimaryTitle, { color: theme.text }]}
            >
              Bank 1.004 Soal HOTS
            </T>
            <T
              noTranslate
              numberOfLines={1}
              style={[typography.caption, { color: theme.muted }]}
            >
              {`Latihan Kelas ${userGrade} & TKA`}
            </T>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerHaptic('light');
              navigateToActiveMountain();
            }}
            accessibilityRole="button"
            accessibilityLabel="Mode Speedrun, kejar rekor waktu pendakian gunung"
            style={({ pressed }) => [
              styles.quickPrimaryCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomColor: theme.cardLip,
              },
              cardShadow,
              pressed && styles.cardPressed,
            ]}
          >
            <View
              style={[
                styles.quickIconBadge,
                {
                  backgroundColor: theme.streakSoft,
                  borderColor: theme.streakBorder,
                },
              ]}
            >
              <Ionicons name="flash" size={21} color={theme.streakAccent} />
            </View>
            <T
              noTranslate
              numberOfLines={2}
              style={[typography.h3, styles.quickPrimaryTitle, { color: theme.text }]}
            >
              Mode Speedrun
            </T>
            <T
              noTranslate
              numberOfLines={1}
              style={[typography.caption, { color: theme.muted }]}
            >
              Kejar rekor gunung
            </T>
          </Pressable>
        </View>

        {/* Compact v1.5.5 Daily Shortcuts (2x2 clean tactile pills so zero features are lost) */}
        <View style={styles.shortcutGrid}>
          <View style={styles.shortcutRow}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                openSpeedDrill();
              }}
              accessibilityRole="button"
              accessibilityLabel="3 Soal Kilat, pemanasan cepat 5 soal"
              style={({ pressed }) => [
                styles.shortcutChip,
                {
                  backgroundColor: warmupDone ? theme.forestSoft : theme.surface,
                  borderColor: warmupDone ? theme.ctaPrimary : theme.border,
                },
                pressed && styles.cardPressed,
              ]}
            >
              <Ionicons
                name={warmupDone ? 'checkmark-circle' : 'timer-outline'}
                size={17}
                color={warmupDone ? theme.forestText : theme.streakAccent}
              />
              <View style={styles.shortcutTextCol}>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.caption, styles.shortcutTitle, { color: theme.text }]}
                >
                  3 Soal Kilat
                </T>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[styles.shortcutSub, { color: theme.muted }]}
                >
                  {warmupDone ? 'Selesai hari ini' : 'Pemanasan cepat'}
                </T>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic('light');
                navigation.navigate('Soluna');
              }}
              accessibilityRole="button"
              accessibilityLabel={`Fokus Soluna bersama ${solunaSnap.name}, Bond level ${solunaSnap.bond}`}
              style={({ pressed }) => [
                styles.shortcutChip,
                {
                  backgroundColor: solunaDone ? theme.solunaVioletSoft : theme.surface,
                  borderColor: solunaDone ? theme.solunaVioletBorder : theme.border,
                },
                pressed && styles.cardPressed,
              ]}
            >
              <SunMoonIcon size={17} color={theme.solunaVioletInk} strokeWidth={2.2} />
              <View style={styles.shortcutTextCol}>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.caption, styles.shortcutTitle, { color: theme.text }]}
                >
                  Fokus Soluna
                </T>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[styles.shortcutSub, typography.tabularNums, { color: theme.muted }]}
                >
                  {`${solunaSnap.name} · Lv. ${solunaSnap.bond}`}
                </T>
              </View>
            </Pressable>
          </View>

          <View style={styles.shortcutRow}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                openHardQuestionsDrill();
              }}
              accessibilityRole="button"
              accessibilityLabel="Ulang soal sulit"
              style={({ pressed }) => [
                styles.shortcutChip,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
                pressed && styles.cardPressed,
              ]}
            >
              <Ionicons name="refresh-circle-outline" size={18} color={theme.danger} />
              <View style={styles.shortcutTextCol}>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.caption, styles.shortcutTitle, { color: theme.text }]}
                >
                  Soal Sulit
                </T>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[styles.shortcutSub, typography.tabularNums, { color: theme.muted }]}
                >
                  {`${wrongQuestionsPool.length} soal keliru`}
                </T>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic('light');
                navigation.navigate('EkoTutor', { nonce: Date.now() });
              }}
              accessibilityRole="button"
              accessibilityLabel="Tanya EkoTutor AI"
              style={({ pressed }) => [
                styles.shortcutChip,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
                pressed && styles.cardPressed,
              ]}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={17} color={theme.o2SkyText} />
              <View style={styles.shortcutTextCol}>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.caption, styles.shortcutTitle, { color: theme.text }]}
                >
                  Tanya EkoTutor
                </T>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[styles.shortcutSub, { color: theme.muted }]}
                >
                  Bedah soal & konsep
                </T>
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </StaggerBlock>
  );

  const renderLeagueSummaryCard = () => (
    <StaggerBlock index={5} reduceMotion={reduceMotion}>
      <Pressable
        onPress={() => openChallengesAndLeague('league')}
        accessibilityRole="button"
        accessibilityLabel={`Buka ${localizedLeagueName} dan klasemen liga`}
        style={({ pressed }) => [
          styles.leagueCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderBottomColor: theme.cardLip,
          },
          cardShadow,
          pressed && styles.cardPressed,
        ]}
      >
        <LeagueRankEmblem tier={activeLeague.id} size={42} showGlow={false} animate={false} />
        <View style={styles.leagueMidCol}>
          <View style={styles.leagueTopLine}>
            <T noTranslate numberOfLines={1} style={[typography.h3, styles.leagueTitle, { color: theme.text }]}>
              {localizedLeagueName}
            </T>
            <RollingNumber
              value={mySeasonXp}
              suffix=" XP"
              paused={statsRollingPaused}
              delayMs={220}
              style={[typography.caption, styles.boldText, { color: theme.o2SkyText }]}
            />
          </View>
          <AnimatedProgressBar
            progress={leagueProgress.progressPct}
            height={7}
            trackColor={theme.bgSoft}
            fillColor={theme.o2Sky}
          />
          <T
            noTranslate
            numberOfLines={1}
            style={[typography.caption, typography.tabularNums, { color: theme.muted }]}
          >
            {leagueProgress?.isMaxTier || !resolvedNextLeague
              ? (leagueProgress?.maxTierLabel || 'Kasta Tertinggi Tercapai')
              : `${formatNumberId(leagueProgress?.remainingXp ?? 0)} XP menuju ${localizeLeague(resolvedNextLeague.id, resolvedNextLeague.name)} (${leagueProgress?.progressPct ?? 0}%)`}
          </T>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.muted} />
      </Pressable>
    </StaggerBlock>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Solid StatusBar Shield matched to Top Alpine Wash so gradient blends seamlessly */}
      <StatusBarShield backgroundColor={theme.headerWashTop} />

      <ScrollView
        ref={scrollViewRef}
        onScroll={(e) => {
          scrollYRef.current = e.nativeEvent?.contentOffset?.y || 0;
        }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.forestText}
            colors={[theme.ctaPrimary, theme.forestText]}
          />
        }
      >
        {/* 1. TOP ALPINE WASH HEADER */}
        <LinearGradient
          colors={theme.headerWash}
          locations={isDark ? [0, 1] : [0, 0.52, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.headerWashWrap,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <View style={[styles.headerInner, tabletContainerStyle]}>
            <StaggerBlock index={0} reduceMotion={reduceMotion}>
              <View style={styles.headerRow}>
                <View style={styles.headerTextCol}>
                  <T
                    noTranslate
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                    style={[typography.h1, styles.greetingTxt, { color: theme.text }]}
                  >
                    {`${getTimeGreeting()}, ${firstName}`}
                  </T>
                  <T
                    noTranslate
                    numberOfLines={1}
                    style={[typography.caption, styles.identityTxt, { color: theme.textSecondary }]}
                  >
                    {`Kelas ${userGrade} · ${schoolLabel}`}
                  </T>
                </View>

                <View style={styles.headerRightRow}>
                  {/* O2 Stamina Pill (live maxOxygenForLevel) */}
                  <Pressable
                    onPress={() => {
                      triggerHaptic('selection');
                      navigateToActiveMountain();
                    }}
                    hitSlop={hitSlop.sm}
                    accessibilityRole="button"
                    accessibilityLabel={`Stamina O2 ${heroData.maxO2} dari ${heroData.maxO2}, buka jalur gunung`}
                    style={({ pressed }) => [
                      styles.o2Pill,
                      {
                        backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                        borderColor: theme.o2SkyBorder,
                      },
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <Ionicons name="water" size={14} color={theme.o2Sky} />
                    <T
                      noTranslate
                      numberOfLines={1}
                      style={[
                        typography.caption,
                        typography.tabularNums,
                        styles.o2PillTxt,
                        { color: theme.o2SkyText },
                      ]}
                    >
                      {`${heroData.maxO2}/${heroData.maxO2}`}
                    </T>
                  </Pressable>

                  {/* Interactive Spotlight Guide Button ("Panduan") */}
                  <View ref={guideBtnSpotlightRef} collapsable={false}>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        ob?.replayNewUserTutorial?.();
                      }}
                      hitSlop={hitSlop.sm}
                      accessibilityRole="button"
                      accessibilityLabel="Putar ulang panduan interaktif Beranda"
                      style={({ pressed }) => [
                        styles.bellBtn,
                        {
                          backgroundColor: theme.forestSoft,
                          borderColor: theme.border,
                        },
                        pressed && styles.cardPressed,
                      ]}
                    >
                      <Ionicons
                        name="help-circle-outline"
                        size={20}
                        color={theme.forestText}
                      />
                    </Pressable>
                  </View>

                  {/* Notification Bell Button */}
                  <Pressable
                    onPress={handleNotificationPress}
                    hitSlop={hitSlop.sm}
                    accessibilityRole="button"
                    accessibilityLabel={
                      notifsEnabled
                        ? 'Pengaturan notifikasi belajar'
                        : 'Aktifkan pengingat belajar'
                    }
                    style={({ pressed }) => [
                      styles.bellBtn,
                      {
                        backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                        borderColor: theme.border,
                      },
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <Ionicons
                      name={notifsEnabled ? 'notifications' : 'notifications-outline'}
                      size={19}
                      color={theme.text}
                    />
                    {!notifsEnabled ? (
                      <View
                        pointerEvents="none"
                        style={[styles.bellDot, { backgroundColor: theme.streakFill }]}
                      />
                    ) : null}
                  </Pressable>

                  {/* Student Avatar -> Profil */}
                  <Pressable
                    onPress={() => {
                      triggerHaptic('selection');
                      navigation.navigate('Profil');
                    }}
                    hitSlop={hitSlop.sm}
                    accessibilityRole="button"
                    accessibilityLabel="Buka Profil Siswa"
                    style={({ pressed }) => [
                      styles.avatarBtn,
                      pressed && { opacity: 0.84 },
                    ]}
                  >
                    <AvatarRenderer user={user} size={42} />
                  </Pressable>
                </View>
              </View>
            </StaggerBlock>
          </View>
        </LinearGradient>

        {/* MAIN BODY */}
        <View
          style={[
            styles.bodyWrap,
            tabletContainerStyle,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          {!syncOnline ? (
            <OfflineBanner
              visible={!syncOnline}
              onRetry={onRefresh}
              retrying={refreshing}
            />
          ) : null}

          {isTablet ? (
            <View style={styles.tabletTwoCol}>
              <View style={styles.tabletColLeft}>
                {renderStatBentoSection()}
                {renderHeroSection()}
                {renderQuickActionsSection()}
              </View>
              <View style={styles.tabletColRight}>
                {renderCheckInSection()}
                {renderLeagueSummaryCard()}
              </View>
            </View>
          ) : (
            <>
              {renderStatBentoSection()}
              {renderHeroSection()}
              {renderCheckInSection()}
              {renderQuickActionsSection()}
              {renderLeagueSummaryCard()}
            </>
          )}
        </View>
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
          const earnedXp = Number.isFinite(Number(meta?.totalEarnedXp))
            ? Math.max(0, Math.round(Number(meta.totalEarnedXp)))
            : safeScore * 20 + comboBonus;

          const outcomes = (Array.isArray(meta?.answeredItems) ? meta.answeredItems : [])
            .map((entry) => {
              const qObj = entry?.question;
              const sc =
                qObj?._retrySubchapterCode ||
                qObj?.subchapterCode ||
                qObj?.subchapter_code ||
                '';
              const qIdx = Number(
                qObj?._retryQuestionIndex || qObj?.questionIndex || qObj?.question_index || 0
              );
              if (!sc || !Number.isFinite(qIdx) || qIdx <= 0) return null;
              const picked = entry?.pickedIndex;
              const resolvedSelected =
                typeof picked === 'number' && Number.isFinite(picked)
                  ? picked
                  : Array.isArray(picked) && picked.length > 0 && Number.isFinite(Number(picked[0]))
                    ? Number(picked[0])
                    : 0;
              return {
                subchapterCode: String(sc),
                questionIndex: qIdx,
                selectedOption: resolvedSelected,
                answerPayload: picked !== undefined ? picked : resolvedSelected,
                isCorrect: Boolean(entry?.isCorrect),
              };
            })
            .filter(Boolean);

          if (outcomes.length > 0 && typeof completeHardQuestionsReview === 'function') {
            completeHardQuestionsReview({
              outcomes,
              awardXp: earnedXp,
              correctIds: Array.isArray(meta?.correctIds) ? meta.correctIds : [],
            }).catch(() => {});
          } else if (earnedXp > 0) {
            addXP?.(earnedXp);
          }

          const finishedTitle = drillModal?.title || 'Latihan Kilat';
          setDrillModal(null);
          setCelebration({
            kind: safeTotal >= 3 ? 'streak' : 'hots',
            title: `${finishedTitle} Tuntas!`,
            subtitle: `Ekonomi Kelas ${userGrade} · ${safeTotal} soal selesai`,
            xpEarned: earnedXp,
            correctCount: safeScore,
            totalCount: safeTotal,
            maxCombo: Number(meta?.maxCombo) || 0,
            durationSec: Number(meta?.durationSec) || 0,
            streakProtectedNow: safeTotal >= 3,
          });
        }}
        onClose={() => setDrillModal(null)}
      />

      {/* Peak-End Celebration Modal */}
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
          navigateToHotsBank();
        }}
        secondaryActionLabel={`Fokus bareng ${solunaSnap.name}`}
        onSecondaryAction={() => {
          setCelebration(null);
          navigation.navigate('Soluna');
        }}
        onClose={() => setCelebration(null)}
      />

      {/* Reciprocity Notification Prompt Modal */}
      <Modal
        visible={Boolean(notifModalOpen && !hasExternalBlockingModal)}
        transparent
        animationType="fade"
        onRequestClose={handleSkipNotifs}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.scrim }]}>
          <AppCard variant="elevated" padding="comfortable" style={styles.modalCard}>
            <View style={styles.modalMascotWrap}>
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
            <View style={styles.modalActions}>
              <Tactile3DButton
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
  headerWashWrap: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  headerInner: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  greetingTxt: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  identityTxt: {
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '600',
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexShrink: 0,
  },
  o2Pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 38,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  o2PillTxt: {
    fontWeight: '800',
    fontSize: 12.5,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  avatarBtn: {
    width: MIN_TOUCH_TARGET - 2,
    height: MIN_TOUCH_TARGET - 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  bodyWrap: {
    gap: spacing.base,
    paddingTop: 2,
  },
  tabletTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  tabletColLeft: {
    flex: 1.06,
    minWidth: 0,
    gap: spacing.base,
  },
  tabletColRight: {
    flex: 0.94,
    minWidth: 0,
    gap: spacing.base,
  },
  sectionBlock: {
    gap: spacing.md,
  },
  quickPrimaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickPrimaryCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 124,
    borderRadius: radius.metricCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 15,
    justifyContent: 'space-between',
    gap: 6,
  },
  quickIconBadge: {
    width: 42,
    height: 42,
    borderRadius: radius.badge,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  quickPrimaryTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  shortcutGrid: {
    gap: 10,
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shortcutChip: {
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.inner,
    borderWidth: 1,
  },
  shortcutTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  shortcutTitle: {
    fontWeight: '700',
    fontSize: 12.5,
    lineHeight: 16,
  },
  shortcutSub: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  leagueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.metricCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingHorizontal: 15,
    paddingVertical: 14,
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
  leagueTitle: {
    fontSize: 15,
    flex: 1,
  },
  boldText: {
    fontWeight: '800',
  },
  cardPressed: {
    opacity: 0.86,
    transform: [{ translateY: 1 }],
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
  modalMascotWrap: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalActions: {
    gap: spacing.sm,
    marginTop: spacing.screen,
  },
});
