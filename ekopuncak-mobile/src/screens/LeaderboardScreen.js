import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, getLeagueForXP, LEAGUE_TIERS, UI } from '../theme/colors';
import { AnimatedProgressBar, AppCard, EmptyState, ListCardSkeleton, OfflineBanner, StatusBarShield, triggerHaptic } from '../components/ui';
import { SEASON_CONFIG, getCurrentSeasonInfo, getSeasonTierProgress, getTierById } from '../core/season-engine';
import { buildRankedLeaderboard, compareLeaderboardEntries, resolveEntrySeasonXp } from '../utils/syncLogic';
import { useSyncState } from '../context/SyncStateContext';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { T, useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateQuestionObject } from '../i18n/content-translator';
import { sendInstantNotification } from '../utils/notifications';
import AvatarRenderer from '../components/AvatarRenderer';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import TactileButton from '../components/TactileButton';
import {
  buildGradeQuestionPool,
  getAchievementsByGrade,
  getBossBattles,
  getDailyQuests,
  getMetrics,
  getWeeklyQuests,
} from '../data/challenges-data';

const KEYS = ['A', 'B', 'C', 'D', 'E'];

const QUEST_KEY_MAP = {
  'dq-hots': 'dqHots',
  'dq-video': 'dqVideo',
  'dq-pdf': 'dqPdf',
  'dq-mountain': 'dqMountain',
  'wq-hots50': 'wqHots50',
  'wq-streak7': 'wqStreak7',
  'wq-battle3': 'wqBattle3',
};

const LEAGUE_ICONS = {
  bronze: 'shield-outline',
  silver: 'medal-outline',
  gold: 'trophy-outline',
  sapphire: 'diamond-outline',
  emerald: 'ribbon-outline',
  diamond: 'sparkles-outline',
  zenith: 'flame-outline',
};

function formatXpDot(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function streakMultiplier(s) {
  if (s >= 10) return 3;
  if (s >= 6) return 2;
  if (s >= 3) return 1.5;
  return 1;
}

export default function LeaderboardScreen({ navigation, route }) {
  const {
    state,
    userGrade,
    syncOnline = true,
    leaderboard = [],
    leagueInfo,
    seasonInfo,
    seasonState,
    dismissSeasonResetNotice,
    unifiedProgress,
    refreshLeaderboard,
    setAvatarStudioOpen,
    addXP,
    isQuestClaimed,
    claimQuest,
    recordChallengeRun,
    chapterProgress,
  } = useSyncState() || {};

  const { theme, isDark, languageCode, t, fs, localizeLeague } = useTheme();
  const { tr } = useLiveTranslator();
  const _trTick = useContentTranslationTick();
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const safeGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const hubCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = Math.max(insets?.top || 0, androidTop, 20) + 8;
  const bottomScrollPad = Math.max(insets?.bottom || 0, 16) + 24;

  const user = state?.user && typeof state.user === 'object' ? state.user : {};
  const rawMyTotalXp = Math.max(0, Math.floor(Number(user?.xp_total ?? user?.xp) || 0));
  const rawMySeasonXp = Math.max(0, Math.floor(Number(seasonState?.seasonXp ?? user?.seasonXp) || 0));
  const fallbackTier =
    (leagueInfo && typeof leagueInfo === 'object' && leagueInfo.id ? leagueInfo : null) ||
    LEAGUE_TIERS[0];

  // Gunakan helper terpadu (anti-downgrade: 0 XP lokal tidak pernah menimpa XP cloud + tie-break deterministik)
  const rankedBoard = useMemo(
    () =>
      buildRankedLeaderboard(leaderboard, user, {
        grade: safeGrade,
        myTotalXp: rawMyTotalXp,
        mySeasonXp: rawMySeasonXp,
      }),
    [leaderboard, user, safeGrade, rawMyTotalXp, rawMySeasonXp]
  );
  const fullList = Array.isArray(rankedBoard?.list) ? rankedBoard.list : [];
  const myTotalXp = Math.max(0, Math.floor(Number(rankedBoard?.effectiveMyTotalXp ?? rawMyTotalXp) || 0));
  const mySeasonXp = Math.max(0, Math.floor(Number(rankedBoard?.effectiveMySeasonXp ?? rawMySeasonXp) || 0));
  const effectiveLeagueInfo = useMemo(
    () => getLeagueForXP(mySeasonXp) || fallbackTier || LEAGUE_TIERS[0],
    [mySeasonXp, fallbackTier]
  );
  const tierProgress = useMemo(() => getSeasonTierProgress(mySeasonXp), [mySeasonXp]);
  const nextTierInfo = tierProgress?.nextTier || null;
  const isMaxTier = Boolean(tierProgress?.isMaxTier || !nextTierInfo);

  const [mainTab, setMainTab] = useState(route?.params?.initialTab === 'league' ? 'league' : 'challenge'); // 'challenge' | 'league'
  const [chSubTab, setChSubTab] = useState('quests'); // 'quests' | 'modes' | 'boss' | 'badges'
  const [badgeFilter, setBadgeFilter] = useState('all');
  const [scope, setScope] = useState('league');
  const [selectedTierId, setSelectedTierId] = useState(() => effectiveLeagueInfo.id);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [loadingLb, setLoadingLb] = useState(true);
  const [liveSeason, setLiveSeason] = useState(() => seasonInfo || getCurrentSeasonInfo());
  /* Active Mini-Mode Modal State */
  const [arenaMode, setArenaMode] = useState(null); // null | { kind: 'speedrun'|'sudden'|'boss', pool, idx, correct, wrong, streak, scorePts, timeLeft, boss, finished, failedQ, failedPick }
  const timerRef = useRef(null);

  useEffect(() => {
    if (route?.params?.initialTab === 'league' || route?.params?.initialTab === 'challenge') {
      setMainTab(route.params.initialTab);
    }
  }, [route?.params?.initialTab, route?.params?.nonce]);

  useEffect(() => {
    setLiveSeason(seasonInfo || getCurrentSeasonInfo());
    const id = setInterval(() => {
      setLiveSeason(getCurrentSeasonInfo());
    }, 60000);
    return () => clearInterval(id);
  }, [seasonInfo]);

  useEffect(() => {
    let active = true;
    setLoadingLb(true);
    Promise.resolve(refreshLeaderboard?.(safeGrade))
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingLb(false);
      });
    return () => {
      active = false;
    };
  }, [refreshLeaderboard, safeGrade]);

  useEffect(() => {
    if (effectiveLeagueInfo?.id) {
      setSelectedTierId(effectiveLeagueInfo.id);
    }
  }, [effectiveLeagueInfo?.id]);

  useEffect(() => {
    if (arenaMode?.kind === 'speedrun' && !arenaMode.finished) {
      timerRef.current = setInterval(() => {
        setArenaMode((prev) => {
          if (!prev || prev.kind !== 'speedrun' || prev.finished) return prev;
          if (prev.timeLeft <= 1) {
            clearInterval(timerRef.current);
            const xpGain = prev.correct * 12;
            if (xpGain > 0) addXP?.(xpGain);
            recordChallengeRun?.({ mode: 'speedrun', grade: safeGrade, score: prev.correct, streak: prev.correct, durationSec: 180 });
            sendInstantNotification({
              title: 'Uji Cepat 3 Menit Selesai',
              body: `Kamu menjawab ${prev.correct} soal benar (+${xpGain} XP)!`,
            }).catch(() => {});
            return { ...prev, timeLeft: 0, finished: true, xpGain };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
    return undefined;
  }, [arenaMode?.kind, arenaMode?.finished, addXP, recordChallengeRun, safeGrade]);

  const activeSeason = liveSeason || seasonInfo || getCurrentSeasonInfo();
  const seasonHistory = Array.isArray(seasonState?.history) ? seasonState.history : [];
  const pendingResetNotice = seasonState?.pendingResetNotice || null;
  const metrics = useMemo(() => unifiedProgress?.metrics || getMetrics(state, safeGrade), [unifiedProgress, state, safeGrade]);
  const dailyQuests = useMemo(
    () => (Array.isArray(unifiedProgress?.dailyQuests) && unifiedProgress.dailyQuests.length ? unifiedProgress.dailyQuests : getDailyQuests(safeGrade)),
    [unifiedProgress, safeGrade]
  );
  const weeklyQuests = useMemo(
    () => (Array.isArray(unifiedProgress?.weeklyQuests) && unifiedProgress.weeklyQuests.length ? unifiedProgress.weeklyQuests : getWeeklyQuests(safeGrade)),
    [unifiedProgress, safeGrade]
  );
  const bosses = useMemo(() => {
    const list = getBossBattles(safeGrade);
    return Array.isArray(list) ? list : [];
  }, [safeGrade]);
  const gradeAchs = useMemo(() => {
    const raw = Array.isArray(unifiedProgress?.achievements) && unifiedProgress.achievements.length
      ? unifiedProgress.achievements
      : getAchievementsByGrade(safeGrade);
    return Array.isArray(raw) ? raw.filter((a) => a && typeof a === 'object') : [];
  }, [unifiedProgress, safeGrade]);
  const ownedBadges = useMemo(() => new Set(Array.isArray(state?.badges) ? state.badges : []), [state?.badges]);
  const unlockedAchsCount = unifiedProgress?.unlockedBadgeCount ?? gradeAchs.filter((a) => a?.id && ownedBadges.has(a.id)).length;
  const totalBadgesCount = unifiedProgress?.totalBadges ?? gradeAchs.length;
  const filteredAchs = useMemo(() => {
    return gradeAchs.filter((a) => {
      if (!a || typeof a !== 'object') return false;
      const isOwned = typeof a.unlocked === 'boolean' ? a.unlocked : Boolean(a.id && ownedBadges.has(a.id));
      if (badgeFilter === 'unlocked') return isOwned;
      if (['bronze', 'silver', 'gold'].includes(badgeFilter)) return a.tier === badgeFilter;
      return true;
    });
  }, [gradeAchs, badgeFilter, ownedBadges]);

  const filtered = useMemo(() => {
    const myId = user?.id || 'me-local';
    if (scope === 'school') {
      const sKey = String(user?.school || '').trim().toLowerCase();
      return fullList
        .filter((e) => e && typeof e === 'object' && (e.isMe || (e.id && e.id === myId) || String(e.school || '').trim().toLowerCase() === sKey))
        .slice()
        .sort(compareLeaderboardEntries);
    }
    if (scope === 'league') {
      return fullList
        .filter((e) => e && typeof e === 'object' && (getLeagueForXP(resolveEntrySeasonXp(e))?.id || 'bronze') === selectedTierId)
        .slice()
        .sort(compareLeaderboardEntries);
    }
    return fullList.filter((e) => e && typeof e === 'object');
  }, [fullList, scope, selectedTierId, user?.id, user?.school]);

  const selectedTier =
    LEAGUE_TIERS.find((tierItem) => tierItem?.id === selectedTierId) ||
    effectiveLeagueInfo ||
    LEAGUE_TIERS[0];
  const selectedResetTarget = getTierById(selectedTier?.resetToId || 'bronze') || LEAGUE_TIERS[0];

  const startSpeedrun = () => {
    const pool = buildGradeQuestionPool(safeGrade, 40);
    if (!pool.length) return;
    setArenaMode({ kind: 'speedrun', pool, idx: 0, correct: 0, wrong: 0, timeLeft: 180, finished: false, xpGain: 0 });
  };

  const startSuddenDeath = () => {
    const pool = buildGradeQuestionPool(safeGrade, 35);
    if (!pool.length) return;
    setArenaMode({ kind: 'sudden', pool, idx: 0, streak: 0, scorePts: 0, finished: false, xpGain: 0 });
  };

  const startBossBattle = (boss) => {
    if (!boss || typeof boss !== 'object') return;
    const questionCount = Math.max(1, Number(boss.questionCount) || 20);
    const pool = buildGradeQuestionPool(safeGrade, questionCount, boss.chapterId);
    if (!pool.length) return;
    setArenaMode({ kind: 'boss', boss: { ...boss, questionCount }, pool, idx: 0, correct: 0, finished: false, xpGain: 0 });
  };

  const answerArena = (optIdx) => {
    if (!arenaMode || arenaMode.finished || !Array.isArray(arenaMode.pool) || arenaMode.pool.length === 0) return;
    const curQ = arenaMode.pool[arenaMode.idx % arenaMode.pool.length];
    if (!curQ) return;
    const ok = optIdx === curQ.a;
    triggerHaptic(ok ? 'success' : 'error');

    if (arenaMode.kind === 'speedrun') {
      setArenaMode((prev) => ({
        ...prev,
        correct: prev.correct + (ok ? 1 : 0),
        wrong: prev.wrong + (ok ? 0 : 1),
        idx: prev.idx + 1,
      }));
    } else if (arenaMode.kind === 'sudden') {
      if (ok) {
        const nextStreak = arenaMode.streak + 1;
        const pts = arenaMode.scorePts + Math.round(100 * streakMultiplier(nextStreak));
        setArenaMode((prev) => ({ ...prev, streak: nextStreak, scorePts: pts, idx: prev.idx + 1 }));
      } else {
        const xpGain = Math.min(350, Math.round(arenaMode.scorePts / 10));
        if (xpGain > 0) addXP?.(xpGain);
        recordChallengeRun?.({ mode: 'sudden_death', grade: safeGrade, score: arenaMode.streak, streak: arenaMode.streak });
        setArenaMode((prev) => ({ ...prev, finished: true, xpGain, failedQ: curQ, failedPick: optIdx }));
      }
    } else if (arenaMode.kind === 'boss') {
      const activeBoss = arenaMode.boss && typeof arenaMode.boss === 'object' ? arenaMode.boss : {};
      const qCount = Math.max(1, Number(activeBoss.questionCount) || 20);
      const passScore = Math.max(1, Number(activeBoss.passScore) || 14);
      const bossXpReward = Math.max(0, Number(activeBoss.xpReward) || 250);
      const nextCorrect = arenaMode.correct + (ok ? 1 : 0);
      const nextIdx = arenaMode.idx + 1;
      if (nextIdx >= qCount) {
        const won = nextCorrect >= passScore;
        const xpGain = won ? bossXpReward : nextCorrect * 8;
        if (xpGain > 0) addXP?.(xpGain);
        if (won && activeBoss.chapterId) {
          recordChallengeRun?.({ mode: 'boss', grade: safeGrade, chapterId: activeBoss.chapterId, score: nextCorrect, streak: nextCorrect, passed: true });
        }
        setArenaMode((prev) => ({ ...prev, correct: nextCorrect, idx: nextIdx, finished: true, won, xpGain }));
      } else {
        setArenaMode((prev) => ({ ...prev, correct: nextCorrect, idx: nextIdx }));
      }
    }
  };

  const resolveQuestTarget = (q) => {
    const m = String(q?.metric || '');
    if (m.includes('hots')) return { route: 'MainTabs', params: { screen: 'Belajar', params: { initialSegment: 'hots', nonce: Date.now() } } };
    if (m.includes('video') || m.includes('pdf')) return { route: 'MainTabs', params: { screen: 'Belajar', params: { initialSegment: 'materi', nonce: Date.now() } } };
    if (m.includes('pos') || m.includes('streak')) return { route: 'MainTabs', params: { screen: 'Belajar', params: { initialSegment: 'gunung', nonce: Date.now() } } };
    if (m.includes('battle')) return { route: 'MainTabs', params: { screen: 'Ruang' } };
    return { route: 'MainTabs', params: { screen: 'Belajar', params: { initialSegment: 'hots', nonce: Date.now() } } };
  };

  const renderQuestCard = (q, qIdx) => {
    if (!q || typeof q !== 'object') return null;
    const qId = q.id || `quest-${qIdx}`;
    const target = Math.max(1, Number(q.target) || 1);
    const xpReward = Math.max(0, Number(q.xp) || 0);
    const val = typeof q.val === 'number' ? Math.min(target, q.val) : Math.min(target, Number(metrics?.[q.metric] || 0));
    const pct = typeof q.pct === 'number' ? q.pct : Math.min(100, Math.round((val / target) * 100));
    const done = typeof q.done === 'boolean' ? q.done : val >= target;
    const claimed = typeof q.claimed === 'boolean' ? q.claimed : Boolean(isQuestClaimed?.(qId, q.period));
    const targetDest = resolveQuestTarget(q);
    const qKey = QUEST_KEY_MAP[qId];
    const qTitle = qKey ? t(`quest.${qKey}.title`, { grade: safeGrade }) : getDynamicText(`quest:${qId}:t`, q.title || '', { lang: languageCode, autoQueue: true });
    const qDesc = qKey ? t(`quest.${qKey}.desc`, { grade: safeGrade }) : getDynamicText(`quest:${qId}:d`, q.desc || '', { lang: languageCode, autoQueue: true });
    const qCta = qKey ? t(`quest.${qKey}.cta`) : `${t('common.start')} →`;
    return (
      <View
        key={qId}
        style={[
          styles.questCard,
          { backgroundColor: theme.card, borderColor: done ? COLORS.green : theme.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text style={[styles.questTitle, { color: theme.text }]} numberOfLines={2}>{qTitle}</Text>
          <View style={[styles.xpBadge, { backgroundColor: theme.amberSoft }]}>
            <Text style={[styles.xpBadgeTxt, { color: theme.amberDark }]}>+{xpReward} XP</Text>
          </View>
        </View>
        <Text style={[styles.questDesc, { color: theme.muted }]}>{qDesc}</Text>
        <View style={[styles.progTrack, { backgroundColor: theme.elevated }]}>
          <View style={[styles.progFill, { width: `${Math.max(val > 0 ? 6 : 0, pct)}%`, backgroundColor: COLORS.green }]} />
        </View>
        <View style={[styles.rowBetween, { marginTop: 10 }]}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: done ? theme.accentDark : theme.textSecondary }}>
            {val}/{target}
          </Text>
          {claimed ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="checkmark-circle" size={15} color={theme.accentDark} />
              <Text style={{ fontSize: 12, fontWeight: '800', color: theme.accentDark }}>{t('lb.claimedBtn')}</Text>
            </View>
          ) : done ? (
            <TouchableOpacity
              onPress={() => {
                if (claimQuest?.(qId, q.period, xpReward)) {
                  triggerHaptic('success');
                  Alert.alert(t('lb.claimedBtn'), t('dash.questClaimedToast', { xp: xpReward }));
                }
              }}
              style={[styles.claimBtn, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}
            >
              <Ionicons name="gift-outline" size={13} color="#FFFFFF" />
              <Text style={styles.claimBtnTxt}>{t('lb.claimXpBtn', { xp: xpReward })}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                triggerHaptic('selection');
                navigation?.navigate?.(targetDest.route, targetDest.params);
              }}
              style={[styles.questActionBtn, { backgroundColor: theme.accentSoft, borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0' }]}
            >
              <Text style={[styles.questActionTxt, { color: theme.accentDark }]}>{qCta}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const fmtMMSS = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBarShield backgroundColor={theme.card} />
      <View
        style={[
          styles.topHeader,
          {
            backgroundColor: theme.card,
            borderBottomColor: theme.border,
            paddingTop: 10,
          },
        ]}
      >
        {navigation?.canGoBack?.() ? (
          <TouchableOpacity
            onPress={() => {
              triggerHaptic('selection');
              navigation?.goBack?.();
            }}
            style={[styles.headBtn, { backgroundColor: theme.elevated }]}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </TouchableOpacity>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={styles.titleRow}>
            <Ionicons name="trophy-outline" size={18} color={theme.accentDark} />
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={1} ellipsizeMode="tail">
              {t('lb.headerTitle')}
            </Text>
            <View
              style={[
                styles.gradeHeaderPill,
                { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder || theme.border },
              ]}
            >
              <Text style={[styles.gradeHeaderTxt, { color: theme.accentDark }]} numberOfLines={1}>
                {t('common.gradeLabel', { grade: safeGrade })}
              </Text>
            </View>
          </View>
          <Text style={[styles.sub, { color: theme.muted }]} numberOfLines={1} ellipsizeMode="tail">
            {localizeLeague(effectiveLeagueInfo.id, effectiveLeagueInfo.name)} · {formatXpDot(mySeasonXp)} {t('season.xpLabel')} · {unlockedAchsCount}/{totalBadgesCount} {t('lb.badgesWord')}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setAvatarStudioOpen?.(true)} style={[styles.headBtn, { backgroundColor: theme.elevated }]}>
          <AvatarRenderer user={user} size={32} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation?.navigate?.('Settings')} style={[styles.headBtn, { backgroundColor: theme.elevated }]}>
          <Ionicons name="settings-outline" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Banner Offline Tenang (tidak tumpang tindih dengan header) */}
      {!syncOnline ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
          <OfflineBanner
            visible={!syncOnline}
            subtitle="Peringkat liga butuh internet · Progres latihanmu tetap tersimpan lokal dan akan sinkron otomatis."
            onRetry={() => refreshLeaderboard?.(safeGrade)}
          />
        </View>
      ) : null}

      {/* Main Switcher: Misi & Tantangan vs Liga & Peringkat */}
      <View style={styles.mainSwitchRow}>
        <TouchableOpacity
          onPress={() => setMainTab('challenge')}
          style={[
            styles.mainSwitchBtn,
            { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
            mainTab === 'challenge' && styles.mainSwitchActive,
          ]}
        >
          <Ionicons name="flash-outline" size={15} color={mainTab === 'challenge' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.mainSwitchTxt, { color: theme.textSecondary }, mainTab === 'challenge' && { color: '#FFFFFF' }]}>
            {t('lb.tabMissionsChallenge')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMainTab('league')}
          style={[
            styles.mainSwitchBtn,
            { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
            mainTab === 'league' && styles.mainSwitchActive,
          ]}
        >
          <Ionicons name="trophy-outline" size={15} color={mainTab === 'league' ? '#FFFFFF' : theme.textSecondary} />
          <Text style={[styles.mainSwitchTxt, { color: theme.textSecondary }, mainTab === 'league' && { color: '#FFFFFF' }]}>
            {t('lb.tabLeagueRank')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, hubCenterStyle, { paddingBottom: bottomScrollPad + 28 }]}>
        {mainTab === 'challenge' ? (
          <View style={{ gap: 14 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 20, gap: 8 }}
            >
              {[
                { id: 'quests', label: t('lb.subMissions', { count: dailyQuests.length + weeklyQuests.length }) },
                { id: 'modes', label: t('lb.tabModes') },
                { id: 'boss', label: t('lb.subBossCount', { count: bosses.length }) },
                { id: 'badges', label: t('lb.subBadgesCount', { done: unlockedAchsCount, total: totalBadgesCount }) },
              ].map((tabItem) => (
                <TouchableOpacity
                  key={tabItem.id}
                  onPress={() => setChSubTab(tabItem.id)}
                  style={[
                    styles.subPill,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    chSubTab === tabItem.id && styles.subPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.subPillTxt,
                      { color: theme.textSecondary },
                      chSubTab === tabItem.id && { color: '#FFFFFF' },
                    ]}
                  >
                    {tabItem.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {chSubTab === 'quests' && (
              <View style={{ gap: 12 }}>
                <Text style={[styles.secHeading, { color: theme.text }]}>{t('lb.dailyQuestsTitle')} · 00:00 WIB</Text>
                {dailyQuests.map(renderQuestCard)}
                <Text style={[styles.secHeading, { color: theme.text, marginTop: 8 }]}>
                  {t('lb.weeklyExpTitle')} · {t('common.gradeLabel', { grade: safeGrade })}
                </Text>
                {weeklyQuests.map(renderQuestCard)}
              </View>
            )}

            {chSubTab === 'modes' && (
              <View style={isTablet ? { flexDirection: 'row', gap: 14 } : { gap: 14 }}>
                <View style={[styles.modeCard, isTablet && { flex: 1 }, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={[styles.modeTagPill, { backgroundColor: theme.amberSoft }]}>
                    <Text style={[styles.modeTag, { color: theme.amberDark }]}>{`3 ${t('common.minutesShort')} (180s)`}</Text>
                  </View>
                  <Text style={[styles.modeTitle, { color: theme.text }]}>
                    {t('lb.speedrunTitle')} · {t('common.gradeLabel', { grade: safeGrade })}
                  </Text>
                  <Text style={[styles.modeDesc, { color: theme.muted }]}>
                    {`${t('lb.speedrunDesc', { grade: safeGrade })} (${t('mtn.bestRecord')}: ${metrics?.speedrunBest || 0})`}
                  </Text>
                  <TactileButton title={t('lb.speedrunBtn')} color={COLORS.amber} borderBottomColor={COLORS.amberDark} onPress={startSpeedrun} style={{ marginTop: 12 }} />
                </View>

                <View style={[styles.modeCard, isTablet && { flex: 1 }, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={[styles.modeTagPill, { backgroundColor: theme.dangerSoft }]}>
                    <Text style={[styles.modeTag, { color: theme.danger }]}>{t('lb.suddenDeathLives')}</Text>
                  </View>
                  <Text style={[styles.modeTitle, { color: theme.text }]}>
                    {t('lb.suddenDeathTitle')} · {t('common.gradeLabel', { grade: safeGrade })}
                  </Text>
                  <T style={[styles.modeDesc, { color: theme.muted }]}>
                    {`Salah 1 kali langsung selesai! Raih pengali skor ×1 → ×1.5 → ×2 → ×3! (Rentetan Terbaik: ${metrics?.suddenDeathBest || 0})`}
                  </T>
                  <TactileButton title={t('lb.suddenDeathBtn')} color="#EF4444" borderBottomColor="#B91C1C" onPress={startSuddenDeath} style={{ marginTop: 12 }} />
                </View>
              </View>
            )}

            {chSubTab === 'boss' && (
              <View style={{ gap: 12 }}>
                <Text style={[styles.secHeading, { color: theme.text }]}>{t('lb.bossBattleTitle')} · {t('lb.bossUnlockHint')}</Text>
                <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 12 }}>
                {bosses.map((b, bIdx) => {
                  if (!b || typeof b !== 'object') return null;
                  const bossId = b.id || `boss-${bIdx}`;
                  const pct = unifiedProgress?.chaptersById?.[b.chapterId]?.progress ?? (typeof chapterProgress === 'function' ? chapterProgress(b.chapterId) : 0);
                  const unlockPct = Number(b.unlockPct) || 50;
                  const unlocked = pct >= unlockPct;
                  const cleared = Boolean(b.chapterId && state?.challenges?.bossCleared?.[b.chapterId]);
                  return (
                    <View
                      key={bossId}
                      style={[
                        styles.questCard,
                        isTablet ? { width: '48.8%' } : null,
                        { backgroundColor: theme.card, borderColor: cleared ? COLORS.green : theme.border },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text, flex: 1 }}>
                          {getDynamicText(`boss:${bossId}:trophy`, b.trophy || '', { lang: languageCode, autoQueue: true })}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Ionicons
                            name={cleared ? 'checkmark-circle' : unlocked ? 'flash-outline' : 'lock-closed-outline'}
                            size={13}
                            color={cleared ? theme.accentDark : unlocked ? theme.amberDark : theme.muted}
                          />
                          <Text style={{ fontSize: 11, fontWeight: '700', color: cleared ? theme.accentDark : unlocked ? theme.amberDark : theme.muted }}>
                            {cleared ? t('common.done') : unlocked ? t('mtn.readyToClimb') : `${t('mtn.lockedLabel')} ${pct}%/${unlockPct}%`}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.questDesc, { color: theme.muted }]}>
                        {getDynamicText(`boss:${bossId}:title`, b.title || '', { lang: languageCode, autoQueue: true })} · {b.bossName || ''}
                      </Text>
                      <TouchableOpacity
                        disabled={!unlocked}
                        onPress={() => startBossBattle(b)}
                        style={[
                          styles.claimBtn,
                          { marginTop: 8, backgroundColor: unlocked ? COLORS.greenDark : theme.elevated },
                        ]}
                      >
                        <Text style={[styles.claimBtnTxt, !unlocked && { color: theme.muted }]}>
                          {unlocked
                            ? (cleared ? `${t('common.retry')} · ${t('lb.bossBattleTitle')}` : `${t('common.start')} · +${Number(b.xpReward) || 250} XP`)
                            : t('lb.bossUnlockHint')}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
                </View>
              </View>
            )}

            {chSubTab === 'badges' && (
              <View style={{ gap: 12 }}>
                <Text style={[styles.secHeading, { color: theme.text }]}>
                  {t('lb.subBadgesCount', { done: unlockedAchsCount, total: totalBadgesCount })} · {t('common.gradeLabel', { grade: safeGrade })}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 20, gap: 8 }}
                >
                  {[
                    { id: 'all', label: `${t('qb.all')} (${totalBadgesCount})` },
                    { id: 'bronze', label: t('league.bronze') },
                    { id: 'silver', label: t('league.silver') },
                    { id: 'gold', label: t('league.gold') },
                    { id: 'unlocked', label: `${t('mtn.filterUnlocked')} (${unlockedAchsCount})` },
                  ].map((f) => (
                    <TouchableOpacity
                      key={f.id}
                      onPress={() => setBadgeFilter(f.id)}
                      style={[
                        styles.subPill,
                        { backgroundColor: theme.card, borderColor: theme.border },
                        badgeFilter === f.id && styles.subPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.subPillTxt,
                          { color: theme.textSecondary },
                          badgeFilter === f.id && { color: '#FFFFFF' },
                        ]}
                      >
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <View style={styles.badgeGrid}>
                  {filteredAchs.map((a, aIdx) => {
                    const achId = a.id || `ach-${aIdx}`;
                    const achTarget = Math.max(1, Number(a.target) || 1);
                    const owned = typeof a.unlocked === 'boolean' ? a.unlocked : ownedBadges.has(achId);
                    const curVal = typeof a.current === 'number' ? Math.min(achTarget, a.current) : Math.min(achTarget, Number(metrics?.[a.metric] || 0));
                    const tierTxt = a.tier === 'bronze' ? t('league.bronze') : a.tier === 'silver' ? t('league.silver') : t('league.gold');
                    return (
                      <View
                        key={achId}
                        style={[
                          styles.badgeTile,
                          { backgroundColor: theme.card, borderColor: theme.border },
                          owned && { borderColor: COLORS.amber, backgroundColor: theme.amberSoft },
                        ]}
                      >
                        <View style={styles.rowBetween}>
                          <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.textSecondary }}>{tierTxt}</Text>
                          <Text style={{ fontSize: 10.5, fontWeight: '900', color: owned ? theme.accentDark : theme.muted }}>{curVal}/{achTarget}</Text>
                        </View>
                        <Text style={{ fontSize: 12.5, fontWeight: '900', color: theme.text, marginTop: 4 }}>
                          {getDynamicText(`ach:${achId}:n`, a.name || '', { lang: languageCode, autoQueue: true })}
                        </Text>
                        <Text style={{ fontSize: 10.5, color: theme.muted, marginTop: 2 }}>
                          {getDynamicText(`ach:${achId}:d`, a.desc || '', { lang: languageCode, autoQueue: true })}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        ) : (
          /* TAB LIGA & PERINGKAT 7 KASTA + SISTEM SEASON */
          <View>
            {/* Banner Season Aktif + Hitung Mundur + Aturan Turun Kasta */}
            <View
              style={[
                styles.seasonBannerCard,
                {
                  backgroundColor: isDark ? '#111C33' : '#EEF2FF',
                  borderColor: isDark ? 'rgba(99, 102, 241, 0.42)' : '#C7D2FE',
                },
              ]}
            >
              <View style={styles.seasonBannerTop}>
                <View style={[styles.seasonLivePill, { backgroundColor: isDark ? 'rgba(99, 102, 241, 0.25)' : '#E0E7FF' }]}>
                  <Ionicons name="calendar-outline" size={12} color={isDark ? '#A5B4FC' : '#4338CA'} />
                  <Text style={[styles.seasonLiveTxt, { color: isDark ? '#C7D2FE' : '#3730A3' }]} numberOfLines={1}>
                    {t('season.activeBanner', { num: activeSeason.number })}
                  </Text>
                </View>
                <View style={styles.seasonCountdownWrap}>
                  <Ionicons name="time-outline" size={13} color={isDark ? '#FCD34D' : '#B45309'} />
                  <Text style={[styles.seasonCountdownTxt, { color: isDark ? '#FDE68A' : '#92400E' }]} numberOfLines={1}>
                    {t('season.countdownLabel', {
                      days: activeSeason.remainingDays,
                      hours: activeSeason.remainingHours,
                    })}
                  </Text>
                </View>
              </View>

              <View style={styles.seasonStatRow}>
                <View
                  style={[
                    styles.seasonStatBox,
                    { backgroundColor: isDark ? 'rgba(15, 23, 42, 0.72)' : '#FFFFFF', borderColor: theme.border },
                  ]}
                >
                  <View style={styles.seasonStatLabelRow}>
                    <Ionicons name="sparkles-outline" size={12} color={isDark ? '#A5B4FC' : '#4F46E5'} />
                    <Text
                      style={[
                        styles.seasonStatLbl,
                        { color: isDark ? '#CBD5E1' : '#475569' },
                      ]}
                      numberOfLines={1}
                    >
                      {t('season.xpLabel') && t('season.xpLabel') !== 'season.xpLabel'
                        ? t('season.xpLabel')
                        : 'XP Musim'}
                    </Text>
                  </View>
                  <Text style={[styles.seasonStatVal, { color: theme.text }]} numberOfLines={1}>
                    {formatXpDot(mySeasonXp)} XP
                  </Text>
                </View>
                <View
                  style={[
                    styles.seasonStatBox,
                    { backgroundColor: isDark ? 'rgba(15, 23, 42, 0.72)' : '#FFFFFF', borderColor: theme.border },
                  ]}
                >
                  <View style={styles.seasonStatLabelRow}>
                    <Ionicons name="ribbon-outline" size={12} color={isDark ? '#6EE7B7' : '#059669'} />
                    <Text
                      style={[
                        styles.seasonStatLbl,
                        { color: isDark ? '#CBD5E1' : '#475569' },
                      ]}
                      numberOfLines={1}
                    >
                      {t('season.totalXpLabel') && t('season.totalXpLabel') !== 'season.totalXpLabel'
                        ? t('season.totalXpLabel')
                        : 'XP Total Permanen'}
                    </Text>
                  </View>
                  <Text style={[styles.seasonStatVal, { color: theme.text }]} numberOfLines={1}>
                    {formatXpDot(myTotalXp)} XP
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.tierProgressBox,
                  {
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.65)' : '#FFFFFF',
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.tierProgressTop}>
                  <Text style={[styles.tierProgressTitle, { color: theme.text }]} numberOfLines={1}>
                    {isMaxTier
                      ? localizeLeague(effectiveLeagueInfo.id, effectiveLeagueInfo.name)
                      : `${localizeLeague(effectiveLeagueInfo.id, effectiveLeagueInfo.name)} → ${localizeLeague(nextTierInfo.id, nextTierInfo.name)}`}
                  </Text>
                  <Text
                    style={[
                      styles.tierProgressPct,
                      { color: isDark ? '#A5B4FC' : (effectiveLeagueInfo.color || '#3730A3') },
                    ]}
                  >
                    {`${tierProgress?.progressPct ?? 0}%`}
                  </Text>
                </View>
                <AnimatedProgressBar
                  progress={tierProgress?.progressPct ?? 0}
                  height={8}
                  trackColor={isDark ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0'}
                  fillColor={effectiveLeagueInfo.accent || '#58CC02'}
                />
                <Text style={[styles.tierProgressSub, { color: theme.muted }]} numberOfLines={2}>
                  {isMaxTier
                    ? (tierProgress?.maxTierLabel || 'Kasta Tertinggi Tercapai')
                    : `${formatXpDot(tierProgress?.earnedInTier ?? 0)} / ${formatXpDot(tierProgress?.tierSpan ?? 1)} XP · ${formatXpDot(tierProgress?.remainingXp ?? 0)} XP lagi menuju ${localizeLeague(nextTierInfo.id, nextTierInfo.name)}`}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.84}
                onPress={() => {
                  triggerHaptic('selection');
                  setRulesModalOpen(true);
                }}
                style={[
                  styles.seasonRulesBtn,
                  {
                    backgroundColor: isDark ? 'rgba(79, 70, 229, 0.30)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(129, 140, 248, 0.45)' : '#C7D2FE',
                  },
                ]}
              >
                <Ionicons name="information-circle-outline" size={16} color={isDark ? '#C7D2FE' : '#4338CA'} />
                <Text style={[styles.seasonRulesBtnTxt, { color: isDark ? '#E0E7FF' : '#3730A3' }]} numberOfLines={1}>
                  {t('season.rulesBtn')}
                </Text>
                <Ionicons name="chevron-forward" size={15} color={isDark ? '#A5B4FC' : '#4338CA'} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.secHeading, { color: theme.text, marginBottom: 10 }]}>
              {t('lb.leaguesTitle')}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ paddingRight: 20 }}>
              {LEAGUE_TIERS.map((tier) => {
                const active = scope === 'league' && selectedTierId === tier.id;
                const isMine = effectiveLeagueInfo.id === tier.id;
                const isLocked = (tier.order || 0) > (effectiveLeagueInfo.order || 1);
                const activeBg = isDark ? (tier.darkBg || theme.elevated) : tier.bg;
                const activeBorder = isDark ? (tier.darkBorder || tier.border) : tier.border;
                const tierTitleColor = isDark ? (tier.darkColor || theme.text) : tier.color;
                return (
                  <TouchableOpacity
                    key={tier.id}
                    onPress={() => { setScope('league'); setSelectedTierId(tier.id); }}
                    style={[
                      styles.tierPill,
                      { backgroundColor: theme.card, borderColor: theme.border },
                      active && { backgroundColor: activeBg, borderColor: activeBorder },
                      isLocked && { opacity: 0.78 },
                    ]}
                  >
                    <View style={{ marginBottom: 4 }}>
                      <LeagueRankEmblem
                        tier={tier.id}
                        size={42}
                        showGlow={isMine || active}
                        animate={false}
                        locked={isLocked}
                      />
                    </View>
                    <Text style={[styles.tierName, { color: tierTitleColor, fontSize: fs(12) }]} numberOfLines={1}>
                      {localizeLeague(tier.id, tier.name)}
                    </Text>
                    <Text style={[styles.tierRange, { color: theme.muted, fontSize: fs(10.5) }]}>
                      {tier.nextMinXP ? `${formatXpDot(tier.minXP)}–${formatXpDot(tier.maxXP)} XP` : `${formatXpDot(tier.minXP)}+ XP`}
                    </Text>
                    {isMine ? (
                      <View style={[styles.mineBadge, { backgroundColor: tier.accent || COLORS.greenDark }]}>
                        <Text style={{ fontSize: 9, fontWeight: '900', color: '#FFFFFF' }} numberOfLines={1}>
                          {t('season.currentLeagueTag').toUpperCase()}
                        </Text>
                      </View>
                    ) : isLocked ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 }}>
                        <Ionicons name="lock-closed" size={10} color={theme.muted} />
                        <Text style={{ fontSize: 9.5, fontWeight: '800', color: theme.muted }}>{t('mtn.lockedLabel')}</Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.scopeBar}>
              {[
                { id: 'league', icon: 'trophy-outline', label: t('lb.scopeMyLeague') },
                { id: 'school', icon: 'school-outline', label: t('lb.scopeSchool', { grade: t('common.gradeShort', { grade: safeGrade }) }) },
                { id: 'global', icon: 'globe-outline', label: t('lb.scopeNational', { grade: t('common.gradeShort', { grade: safeGrade }) }) },
              ].map((s) => (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => setScope(s.id)}
                  style={[
                    styles.scopeBtn,
                    { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
                    scope === s.id && { backgroundColor: theme.indigoSoft, borderColor: theme.indigo },
                  ]}
                >
                  <Ionicons name={s.icon} size={13} color={scope === s.id ? theme.indigo : theme.muted} />
                  <Text
                    style={[
                      styles.scopeTxt,
                      { color: theme.muted },
                      scope === s.id && { color: theme.indigo },
                    ]}
                    numberOfLines={1}
                  >
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {scope === 'league' && (
              <View
                style={[
                  styles.infoBox,
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: isDark ? (selectedTier.darkBg || theme.card) : selectedTier.bg,
                    borderColor: isDark ? (selectedTier.darkBorder || selectedTier.border) : selectedTier.border,
                  },
                ]}
              >
                <LeagueRankEmblem tier={selectedTier.id} size={68} showGlow={true} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={{
                      fontWeight: '900',
                      fontSize: fs(14.5),
                      color: isDark ? (selectedTier.darkColor || theme.text) : selectedTier.color,
                    }}
                    numberOfLines={2}
                  >
                    {localizeLeague(selectedTier.id, selectedTier.name)} · {t('lb.cohortGrade', { grade: safeGrade })}
                  </Text>
                  <Text style={{ fontWeight: '700', fontSize: 11.5, color: theme.textSecondary, marginTop: 4 }}>
                    {selectedTier.nextMinXP
                      ? `${formatXpDot(selectedTier.minXP)}–${formatXpDot(selectedTier.maxXP)} ${t('season.xpLabel')}`
                      : `${formatXpDot(selectedTier.minXP)}+ ${t('season.xpLabel')}`}
                  </Text>
                  <Text style={{ fontWeight: '600', fontSize: 11, color: theme.muted, marginTop: 2 }} numberOfLines={2}>
                    {`${t('season.colReset')}: ${localizeLeague(selectedResetTarget.id, selectedResetTarget.name)} (${formatXpDot(selectedTier.resetStartXp || 0)} XP)`}
                  </Text>
                </View>
              </View>
            )}

            {loadingLb && filtered.length === 0 ? (
              <ListCardSkeleton count={4} compact />
            ) : filtered.length === 0 ? (
              <AppCard padding="comfortable">
                <EmptyState
                  compact
                  mascotMood="encouraging"
                  icon="trophy-outline"
                  title="Belum ada pendaki di liga ini"
                  description="Kerjakan soal HOTS atau Pos Gunung untuk mengumpulkan XP musim dan naik peringkat."
                  actionLabel="Mulai Latihan HOTS"
                  onAction={() =>
                    navigation?.navigate?.('MainTabs', {
                      screen: 'Belajar',
                      params: { initialSegment: 'hots', nonce: Date.now() },
                    })
                  }
                />
              </AppCard>
            ) : (
              filtered.map((p, idx) => {
                if (!p || typeof p !== 'object') return null;
                const rank = idx + 1;
                const isMe = Boolean(p.isMe || (user?.id && p.id && String(p.id) === String(user.id)));
                const entrySeasonXp = resolveEntrySeasonXp(p);
                const tInfo = getLeagueForXP(entrySeasonXp) || LEAGUE_TIERS[0];
                const allowPromo = !(scope === 'league' && selectedTier.id === 'zenith');
                const allowDemo = !(scope === 'league' && selectedTier.id === 'bronze');
                const zoneBadge = allowPromo && rank <= 3
                  ? { icon: 'arrow-up', txt: t('lb.zonePromo'), color: theme.accentDark, bg: theme.accentSoft }
                  : allowDemo && idx >= filtered.length - 2 && filtered.length >= 6
                    ? { icon: 'arrow-down', txt: t('lb.zoneDemo'), color: theme.danger, bg: theme.dangerSoft }
                    : { icon: 'shield-checkmark-outline', txt: t('lb.zoneSafe'), color: theme.muted, bg: theme.elevated };
                const participantName = p.name || p.full_name || 'Pendaki';
                const participantSchool = p.school || 'SMA Indonesia';
                return (
                  <View
                    key={String(p.id || `rank-${idx}`)}
                    style={[
                      styles.rankRow,
                      { backgroundColor: theme.card, borderColor: theme.border },
                      isMe && { backgroundColor: theme.accentSoft, borderColor: theme.accent },
                    ]}
                  >
                    <Text style={[styles.rankNum, { color: rank <= 3 ? theme.amberDark : theme.text }]}>#{rank}</Text>
                    <AvatarRenderer user={p} size={40} celebrate={rank === 1 && isMe} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.rowName, { color: theme.text, fontSize: fs(13.5) }]} numberOfLines={1}>
                        {participantName} {isMe ? `(${t('lb.youTag')})` : ''}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <LeagueRankEmblem tier={tInfo.id} size={22} showGlow={false} animate={false} />
                        <Text style={[styles.rowSchool, { color: theme.muted, fontSize: fs(11.5), flex: 1 }]} numberOfLines={1}>
                          {participantSchool} · {localizeLeague(tInfo.id, tInfo.name)}
                        </Text>
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.rowXp, { color: theme.text }]}>{formatXpDot(entrySeasonXp)} XP</Text>
                      <View style={[styles.zonePill, { backgroundColor: zoneBadge.bg, flexDirection: 'row', alignItems: 'center', gap: 3 }]}>
                        <Ionicons name={zoneBadge.icon} size={10} color={zoneBadge.color} />
                        <Text style={{ fontSize: 10, fontWeight: '800', color: zoneBadge.color }}>{zoneBadge.txt}</Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}

            {/* Lencana Riwayat Season */}
            <View style={[styles.seasonHistoryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
                  <Ionicons name="ribbon-outline" size={17} color={theme.indigo} />
                  <Text style={[styles.secHeading, { color: theme.text }]} numberOfLines={1}>
                    {t('season.historyTitle')}
                  </Text>
                </View>
                <View style={[styles.historyCountPill, { backgroundColor: theme.indigoSoft }]}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: theme.indigo }}>
                    {seasonHistory.length}
                  </Text>
                </View>
              </View>

              {seasonHistory.length === 0 ? (
                <EmptyState
                  compact
                  icon="ribbon-outline"
                  title="Belum ada arsip lencana season"
                  description={t('season.historyEmpty', { num: activeSeason.number })}
                  actionLabel="Kejar XP Season Ini"
                  onAction={() =>
                    navigation?.navigate?.('MainTabs', {
                      screen: 'Belajar',
                      params: { initialSegment: 'hots', nonce: Date.now() },
                    })
                  }
                />
              ) : (
                <View style={styles.historyGrid}>
                  {seasonHistory.map((h, hIdx) => {
                    if (!h || typeof h !== 'object') return null;
                    const hTier = getTierById(h.finalTierId || 'bronze') || LEAGUE_TIERS[0];
                    return (
                      <View
                        key={String(h.seasonId || `season-${hIdx}`)}
                        style={[
                          styles.historyBadgeItem,
                          {
                            backgroundColor: isDark ? (hTier.darkBg || theme.elevated) : hTier.bg,
                            borderColor: isDark ? (hTier.darkBorder || hTier.border) : hTier.border,
                          },
                        ]}
                      >
                        <LeagueRankEmblem tier={hTier.id} size={36} showGlow={false} animate={false} />
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.historySeasonLbl, { color: theme.muted }]} numberOfLines={1}>
                            {h.label || h.seasonId || 'Season'}
                          </Text>
                          <Text
                            style={[
                              styles.historyTierLbl,
                              { color: isDark ? (hTier.darkColor || theme.text) : hTier.color },
                            ]}
                            numberOfLines={1}
                          >
                            {localizeLeague(hTier.id, hTier.name)}
                          </Text>
                          <Text style={[styles.historyXpLbl, { color: theme.textSecondary }]} numberOfLines={1}>
                            {`${formatXpDot(h.finalSeasonXp || 0)} ${t('season.xpLabel')}`}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* MODAL ATURAN 7 KASTA & TURUN KASTA */}
      <Modal
        visible={rulesModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setRulesModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.rulesSheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.rulesSheetHead, { borderBottomColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <Ionicons name="trophy-outline" size={18} color={theme.indigo} />
                <Text style={[styles.rulesSheetTitle, { color: theme.text }]} numberOfLines={2}>
                  {t('season.rulesTitle')}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setRulesModalOpen(false)}
                style={[styles.headBtn, { backgroundColor: theme.elevated }]}
                accessibilityLabel={t('common.close')}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
              <Text style={[styles.rulesIntroTxt, { color: theme.textSecondary }]}>
                {t('season.rulesIntro')}
              </Text>

              <View style={[styles.rulesColHeader, { borderBottomColor: theme.border }]}>
                <Text style={[styles.rulesColTxt, { color: theme.muted, flex: 1.2 }]}>{t('season.colTier')}</Text>
                <Text style={[styles.rulesColTxt, { color: theme.muted, flex: 1.1, textAlign: 'right' }]}>{t('season.colReset')}</Text>
              </View>

              {LEAGUE_TIERS.map((tierItem) => {
                const targetTier = getTierById(tierItem.resetToId || 'bronze');
                const rangeStr = tierItem.nextMinXP
                  ? `${formatXpDot(tierItem.minXP)}–${formatXpDot(tierItem.maxXP)} XP`
                  : `${formatXpDot(tierItem.minXP)}+ XP`;
                return (
                  <View
                    key={tierItem.id}
                    style={[
                      styles.rulesTierRow,
                      {
                        backgroundColor: isDark ? (tierItem.darkBg || theme.elevated) : tierItem.bg,
                        borderColor: isDark ? (tierItem.darkBorder || tierItem.border) : tierItem.border,
                      },
                    ]}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1.25, minWidth: 0 }}>
                      <LeagueRankEmblem tier={tierItem.id} size={32} showGlow={false} animate={false} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                          style={{
                            fontSize: 12.5,
                            fontWeight: '900',
                            color: isDark ? (tierItem.darkColor || theme.text) : tierItem.color,
                          }}
                          numberOfLines={1}
                        >
                          {localizeLeague(tierItem.id, tierItem.name)}
                        </Text>
                        <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.textSecondary }} numberOfLines={1}>
                          {rangeStr}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="arrow-forward" size={14} color={theme.muted} style={{ marginHorizontal: 4 }} />
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, flex: 1.1, minWidth: 0 }}>
                      <LeagueRankEmblem tier={targetTier.id} size={24} showGlow={false} animate={false} />
                      <View style={{ alignItems: 'flex-end', minWidth: 0 }}>
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                          {localizeLeague(targetTier.id, targetTier.name)}
                        </Text>
                        <Text style={{ fontSize: 10, fontWeight: '700', color: theme.muted }} numberOfLines={1}>
                          {`${formatXpDot(tierItem.resetStartXp || 0)} XP`}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}

              <TactileButton
                title={t('common.close')}
                onPress={() => setRulesModalOpen(false)}
                style={{ marginTop: 8 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL NOTIFIKASI GANTI SEASON ("TURUN KASTA") SATU KALI */}
      <Modal
        visible={Boolean(pendingResetNotice)}
        transparent
        animationType="fade"
        onRequestClose={() => dismissSeasonResetNotice?.()}
      >
        {pendingResetNotice ? (() => {
          const prevTier = getTierById(pendingResetNotice.prevTierId || 'bronze') || LEAGUE_TIERS[0];
          const nextTier = getTierById(pendingResetNotice.newTierId || 'bronze') || LEAGUE_TIERS[0];
          const prevName = localizeLeague(prevTier.id, prevTier.name);
          const nextName = localizeLeague(nextTier.id, nextTier.name);
          return (
            <View style={styles.modalOverlayCenter}>
              <View style={[styles.resetModalCard, { backgroundColor: theme.card, borderColor: nextTier.border }]}>
                <View style={[styles.seasonLivePill, { backgroundColor: theme.indigoSoft, alignSelf: 'center' }]}>
                  <Text style={[styles.seasonLiveTxt, { color: theme.indigo }]}>
                    {t('season.resetModalKicker')}
                  </Text>
                </View>

                <Text style={[styles.resetModalTitle, { color: theme.text }]}>
                  {t('season.resetModalTitle', { season: pendingResetNotice.toSeasonLabel || activeSeason.name })}
                </Text>

                <View style={styles.resetTransitionRow}>
                  <View style={[styles.resetSideBox, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                    <LeagueRankEmblem tier={prevTier.id} size={56} showGlow={false} animate={false} />
                    <Text style={[styles.resetSideSeason, { color: theme.muted }]} numberOfLines={1}>
                      {pendingResetNotice.fromSeasonLabel || 'Season'}
                    </Text>
                    <Text style={[styles.resetSideTier, { color: theme.text }]} numberOfLines={1}>
                      {prevName}
                    </Text>
                    <Text style={[styles.resetSideXp, { color: theme.muted }]} numberOfLines={1}>
                      {`${formatXpDot(pendingResetNotice.prevSeasonXp || 0)} XP`}
                    </Text>
                  </View>

                  <Ionicons name="arrow-forward" size={22} color={theme.indigo} />

                  <View
                    style={[
                      styles.resetSideBox,
                      {
                        backgroundColor: isDark ? (nextTier.darkBg || theme.elevated) : nextTier.bg,
                        borderColor: isDark ? (nextTier.darkBorder || nextTier.border) : nextTier.border,
                      },
                    ]}
                  >
                    <LeagueRankEmblem tier={nextTier.id} size={62} showGlow={true} animate={true} />
                    <Text style={[styles.resetSideSeason, { color: theme.indigo }]} numberOfLines={1}>
                      {pendingResetNotice.toSeasonLabel || activeSeason.name}
                    </Text>
                    <Text
                      style={[
                        styles.resetSideTier,
                        { color: isDark ? (nextTier.darkColor || theme.text) : nextTier.color },
                      ]}
                      numberOfLines={1}
                    >
                      {nextName}
                    </Text>
                    <Text style={[styles.resetSideXp, { color: theme.amberDark }]} numberOfLines={1}>
                      {`${formatXpDot(pendingResetNotice.newSeasonXp || 0)} XP`}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.resetModalBody, { color: theme.textSecondary }]}>
                  {t('season.resetModalBody', {
                    prevSeason: pendingResetNotice.fromSeasonLabel || 'Season',
                    prevTier: prevName,
                    prevXp: formatXpDot(pendingResetNotice.prevSeasonXp || 0),
                    newTier: nextName,
                    newXp: formatXpDot(pendingResetNotice.newSeasonXp || 0),
                  })}
                </Text>

                <TactileButton
                  title={t('season.resetModalCta')}
                  onPress={() => {
                    triggerHaptic('success');
                    dismissSeasonResetNotice?.();
                  }}
                />
              </View>
            </View>
          );
        })() : null}
      </Modal>

      {/* MODAL ARENA MINI-MODE (SPEEDRUN / SUDDEN DEATH / BOSS BATTLE) */}
      <Modal visible={Boolean(arenaMode)} animationType="slide" onRequestClose={() => { clearInterval(timerRef.current); setArenaMode(null); }}>
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          {arenaMode && (
            <ScrollView contentContainerStyle={{ padding: 16, paddingTop: topHeaderPad, paddingBottom: bottomScrollPad, gap: 14 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text, flex: 1 }}>
                  {arenaMode.kind === 'speedrun' ? `${tr('Uji Cepat')} · ${fmtMMSS(arenaMode.timeLeft)}`
                    : arenaMode.kind === 'sudden' ? `${tr('1 Nyawa')} · ${arenaMode.streak} (x${streakMultiplier(arenaMode.streak)})`
                      : `${getDynamicText(`boss:${arenaMode.boss?.id || 'b'}:name`, arenaMode.boss?.bossName || 'Ujian Bos', { lang: languageCode, autoQueue: true })} (${Math.min(arenaMode.idx + 1, arenaMode.boss?.questionCount || 20)}/${arenaMode.boss?.questionCount || 20})`}
                </Text>
                <TouchableOpacity onPress={() => { clearInterval(timerRef.current); setArenaMode(null); }} style={[styles.headBtn, { backgroundColor: theme.elevated }]}>
                  <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
              </View>

              {arenaMode.finished ? (
                <View style={[styles.modeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: theme.text, textAlign: 'center' }}>
                    {arenaMode.kind === 'boss'
                      ? (arenaMode.won ? `${getDynamicText(`boss:${arenaMode.boss?.id || 'b'}:trophy`, arenaMode.boss?.trophy || '', { lang: languageCode, autoQueue: true })} ${tr('TERBUKA!')}` : `${tr('Skor')} ${arenaMode.correct}/${arenaMode.boss?.questionCount || 20}`)
                      : arenaMode.kind === 'sudden'
                        ? `${tr('Gugur di Rentetan')} ${arenaMode.streak}!`
                        : `${tr('Uji Cepat Selesai')}: ${arenaMode.correct} ${tr('Benar')}!`}
                  </Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: theme.accentDark, textAlign: 'center', marginTop: 6 }}>
                    {tr('Bonus Hadiah')}: +{arenaMode.xpGain || 0} XP
                  </Text>
                  {arenaMode.failedQ && (() => {
                    const dispFailed = translateQuestionObject(arenaMode.failedQ, { lang: languageCode, autoQueue: true }) || arenaMode.failedQ;
                    return (
                      <View style={{ backgroundColor: theme.dangerSoft, padding: 12, borderRadius: 12, marginTop: 12 }}>
                        <Text style={{ fontSize: 12, fontWeight: '800', color: theme.danger }}>
                          {tr('Kunci Benar')}: {KEYS[dispFailed.a] || ''}. {(dispFailed.opts || [])[dispFailed.a] || ''}
                        </Text>
                        <Text style={{ fontSize: 11.5, color: theme.textSecondary, marginTop: 4 }}>{dispFailed.exp || ''}</Text>
                      </View>
                    );
                  })()}
                  <TactileButton title={tr('Tutup Arena')} onPress={() => setArenaMode(null)} style={{ marginTop: 14 }} />
                </View>
              ) : (() => {
                const safePool = Array.isArray(arenaMode.pool) ? arenaMode.pool : [];
                const rawCurQ = safePool.length > 0 ? safePool[arenaMode.idx % safePool.length] : null;
                if (!rawCurQ) {
                  return (
                    <View style={[styles.modeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text, textAlign: 'center' }}>
                        {tr('Soal arena belum tersedia untuk kelas ini.')}
                      </Text>
                      <TactileButton title={tr('Tutup Arena')} onPress={() => setArenaMode(null)} style={{ marginTop: 14 }} />
                    </View>
                  );
                }
                const curQ = translateQuestionObject(rawCurQ, { lang: languageCode, autoQueue: true }) || rawCurQ;
                return (
                  <View style={{ gap: 10 }}>
                    <View style={[styles.modeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <Text style={{ fontSize: 14.5, fontWeight: '800', color: theme.text, lineHeight: 22 }}>{curQ.q || ''}</Text>
                    </View>
                    {(curQ.opts || []).map((opt, oi) => (
                      <TouchableOpacity
                        key={oi}
                        onPress={() => answerArena(oi)}
                        style={[styles.arenaOpt, { backgroundColor: theme.card, borderColor: theme.border }]}
                      >
                        <View style={[styles.arenaKey, { backgroundColor: theme.indigoSoft }]}>
                          <Text style={{ fontWeight: '900', color: theme.indigo }}>{KEYS[oi] || String(oi + 1)}</Text>
                        </View>
                        <Text style={{ flex: 1, fontSize: 13, fontWeight: '700', color: theme.text }}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                );
              })()}
            </ScrollView>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  topHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  title: { flexShrink: 1, fontSize: 16.5, fontWeight: '800', color: COLORS.ink },
  gradeHeaderPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99, borderWidth: 1, flexShrink: 0 },
  gradeHeaderTxt: { fontSize: 10.5, fontWeight: '800' },
  sub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  headBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  mainSwitchRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  mainSwitchBtn: { flex: 1, paddingVertical: 10, borderRadius: 13, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', ...UI.subtleShadow },
  mainSwitchActive: { backgroundColor: COLORS.greenDark, borderColor: COLORS.greenDark },
  mainSwitchTxt: { fontSize: 12.5, fontWeight: '800', color: COLORS.ink2 },
  scroll: { padding: 16, paddingBottom: 42 },
  subPill: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 99, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border },
  subPillActive: { backgroundColor: COLORS.greenDark, borderColor: COLORS.greenDark },
  subPillTxt: { fontSize: 12, fontWeight: '700', color: COLORS.ink2 },
  secHeading: { fontSize: 14.5, fontWeight: '800', color: COLORS.ink },
  questCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 15, borderWidth: 1, borderColor: COLORS.border, ...UI.cardShadow },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  questTitle: { flex: 1, fontSize: 14, fontWeight: '800', color: COLORS.ink },
  questDesc: { fontSize: 12, fontWeight: '500', color: COLORS.muted, marginTop: 4, marginBottom: 10, lineHeight: 17 },
  xpBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  xpBadgeTxt: { fontSize: 11, fontWeight: '800', color: '#B45309' },
  progTrack: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 99, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 99 },
  claimBtn: { backgroundColor: COLORS.greenDark, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 11, alignItems: 'center' },
  claimBtnTxt: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  questActionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  questActionTxt: { fontSize: 12, fontWeight: '800' },
  modeCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: COLORS.border, ...UI.cardShadow },
  modeTagPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99, marginBottom: 4 },
  modeTag: { fontSize: 11, fontWeight: '800', color: '#B45309' },
  modeTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink, marginTop: 2 },
  modeDesc: { fontSize: 12.5, fontWeight: '500', color: COLORS.muted, marginTop: 4, lineHeight: 18 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeTile: { width: '48.2%', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: COLORS.border, ...UI.subtleShadow },
  tierPill: { width: 124, padding: 11, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center', marginRight: 10, ...UI.subtleShadow },
  tierIconBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tierName: { fontSize: 12.5, fontWeight: '800', marginTop: 4 },
  tierRange: { fontSize: 10.5, fontWeight: '600', color: COLORS.muted },
  mineBadge: { marginTop: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, backgroundColor: COLORS.greenDark },
  scopeBar: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  scopeBtn: { flex: 1, paddingVertical: 9, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  scopeBtnActive: { backgroundColor: COLORS.greenSoft, borderColor: COLORS.greenDark },
  scopeTxt: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  scopeTxtActive: { color: COLORS.greenDark },
  infoBox: { borderRadius: 18, padding: 14, borderWidth: 1, marginBottom: 14, ...UI.cardShadow },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 26, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, ...UI.cardShadow },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', padding: 13, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10, ...UI.subtleShadow },
  rankRowMe: { backgroundColor: COLORS.greenSoft, borderColor: COLORS.green },
  rankNum: { width: 32, fontSize: 15, fontWeight: '900', color: COLORS.ink, textAlign: 'center' },
  rowName: { fontSize: 13.5, fontWeight: '900', color: COLORS.ink },
  rowSchool: { fontSize: 11, fontWeight: '600', color: COLORS.muted },
  rowXp: { fontSize: 13.5, fontWeight: '900', color: COLORS.ink },
  zonePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 7, marginTop: 3 },
  seasonBannerCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
    ...UI.cardShadow,
  },
  seasonBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  seasonLivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  seasonLiveTxt: { fontSize: 11, fontWeight: '900' },
  seasonCountdownWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seasonCountdownTxt: { fontSize: 11.5, fontWeight: '800' },
  seasonStatRow: { flexDirection: 'row', gap: 8 },
  seasonStatBox: {
    flex: 1,
    minHeight: 58,
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 4,
  },
  seasonStatLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, minWidth: 0 },
  seasonStatLbl: { flex: 1, fontSize: 11.5, lineHeight: 15, fontWeight: '700' },
  seasonStatVal: { fontSize: 15.5, lineHeight: 20, fontWeight: '900', fontVariant: ['tabular-nums'] },
  tierProgressBox: {
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 6,
  },
  tierProgressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tierProgressTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
  },
  tierProgressPct: {
    fontSize: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  tierProgressSub: {
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  seasonRulesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  seasonRulesBtnTxt: { flex: 1, fontSize: 12.5, fontWeight: '800' },
  seasonHistoryCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginTop: 8,
    gap: 10,
    ...UI.cardShadow,
  },
  historyCountPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  historyEmptyTxt: { fontSize: 12, fontWeight: '600', lineHeight: 18 },
  historyGrid: { gap: 8 },
  historyBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  historySeasonLbl: { fontSize: 10.5, fontWeight: '800' },
  historyTierLbl: { fontSize: 13, fontWeight: '900', marginTop: 1 },
  historyXpLbl: { fontSize: 11, fontWeight: '700', marginTop: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.64)',
    justifyContent: 'flex-end',
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 18,
  },
  rulesSheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rulesSheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rulesSheetTitle: { flex: 1, fontSize: 15, fontWeight: '900' },
  rulesIntroTxt: { fontSize: 12.5, fontWeight: '600', lineHeight: 19 },
  rulesColHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  rulesColTxt: { fontSize: 11, fontWeight: '800' },
  rulesTierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  resetModalCard: {
    borderRadius: 24,
    borderWidth: 2,
    padding: 20,
    gap: 14,
  },
  resetModalTitle: { fontSize: 19, fontWeight: '900', textAlign: 'center' },
  resetTransitionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resetSideBox: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 3,
  },
  resetSideSeason: { fontSize: 10.5, fontWeight: '800', marginTop: 4 },
  resetSideTier: { fontSize: 13, fontWeight: '900', textAlign: 'center' },
  resetSideXp: { fontSize: 11, fontWeight: '800' },
  resetModalBody: { fontSize: 12.5, fontWeight: '600', lineHeight: 19, textAlign: 'center' },
  arenaOpt: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', padding: 13, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.border },
  arenaKey: { width: 28, height: 28, borderRadius: 9, backgroundColor: COLORS.indigoSoft, alignItems: 'center', justifyContent: 'center' },
});
