// ProfileScreen — Progres & Profil Playful Alpine Gamification v1.6.
// Combines ProfileIdentityHero, 60 FPS WeeklyActivityBarChart (Minggu/Bulan), MasterySummaryRow,
// LeagueBadgesSection (3 nearest peers + local PNG badges & Passport), Pro/AI Quota,
// and full grouped Settings & Account controls (Theme, Reduce Motion, Sync, Logout, Delete Account).
// 100% live SyncStateContext data (zero dummy stats), Expo Go native-ready, Light & Dark Mode verified.

import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import useResponsive from '../hooks/useResponsive';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { getLeagueForXP, getLevelInfo, getSeasonTierProgress, LEAGUE_TIERS } from '../theme/colors';
import { SEASON_CONFIG } from '../core/season-engine';
import { getCardShadow, MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  AppButton,
  AppCard,
  OfflineBanner,
  ProfileSkeleton,
  QuotaBadge,
  SectionHeader,
  StatusBarShield,
  triggerHaptic,
  useUiRuntime,
} from '../components/ui';
import { Tactile3DButton } from '../components/home';
import {
  buildRealActivityData,
  computeMasteryStats,
  LeagueBadgesSection,
  MasterySummaryRow,
  ProfileIdentityHero,
  WeeklyActivityBarChart,
} from '../components/profile';
import { getPreferredFirstName } from '../components/AvatarRenderer';
import { PassportBookModal } from '../components/ExpeditionModals';
import DeleteAccountModal from '../components/DeleteAccountModal';
import { evaluateCosmetics } from '../data/avatarCosmetics';
import { getDailyQuests, getMetrics } from '../data/challenges-data';
import { useStaggeredEntrance } from '../utils/motion-presets';

const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function getNextMonthResetLabel() {
  const now = new Date();
  const nextMonthIdx = (now.getMonth() + 1) % 12;
  return `1 ${MONTH_SHORT_ID[nextMonthIdx]}`;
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

function StaggerBlock({ index, reduceMotion, children }) {
  const animStyle = useStaggeredEntrance(index, reduceMotion);
  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

export default function ProfileScreen({ navigation }) {
  const { isTablet, horizontalPadding, contentMaxWidth, insets } = useResponsive();
  const tabletWrap = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;

  const {
    state,
    userGrade,
    syncOnline,
    levelInfo: ctxLevelInfo,
    seasonInfo,
    seasonState,
    unifiedProgress,
    leaderboard,
    setAvatarStudioOpen,
    updatePreferences,
    refreshLeaderboard,
    refreshAllFromCloud,
    refreshOnTabFocus,
    signOut,
  } = useSyncState();

  const {
    themeMode,
    setThemeMode,
    langMeta,
    accessibility,
    updateAccessibility,
    t,
    localizeLeague,
    showToast,
  } = useTheme();
  const { theme, isDark, reduceMotion } = useUiRuntime();

  const [refreshing, setRefreshing] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const user = state?.user || {};
  const userId = user?.id || '';
  const myTotalXp = Math.max(0, Math.floor(Number(user?.xp_total ?? user?.xp) || 0));
  const mySeasonXp = Math.max(0, Math.floor(Number(seasonState?.seasonXp ?? user?.seasonXp) || 0));
  const levelInfo = useMemo(
    () => (ctxLevelInfo && ctxLevelInfo.level ? ctxLevelInfo : getLevelInfo(myTotalXp)),
    [ctxLevelInfo, myTotalXp]
  );

  useFocusEffect(
    useCallback(() => {
      refreshOnTabFocus?.();
      if (!Array.isArray(leaderboard) || leaderboard.length === 0) {
        Promise.resolve(refreshLeaderboard?.(userGrade)).catch(() => {});
      }
    }, [leaderboard, refreshLeaderboard, refreshOnTabFocus, userGrade])
  );

  // Real activity series for WeeklyActivityBarChart (Minggu: Sen-Min, Bulan: M1-M4)
  const activityData = useMemo(
    () => buildRealActivityData(state, unifiedProgress, userGrade),
    [state, unifiedProgress, userGrade]
  );

  // Real Mastery Summary metrics (27 mountains, 1.004 bank + accuracy, Speedrun/Streak)
  const masteryStats = useMemo(
    () => computeMasteryStats(state, unifiedProgress, userGrade),
    [state, unifiedProgress, userGrade]
  );

  // Real 7-Tier League + 3 nearest peers in leaderboard
  const activeLeague = useMemo(() => getLeagueForXP(mySeasonXp), [mySeasonXp]);
  const localizedLeagueName = useMemo(
    () => localizeLeague(activeLeague.id, activeLeague.name),
    [activeLeague.id, activeLeague.name, localizeLeague]
  );
  const nextLeague = useMemo(() => {
    if (!activeLeague?.nextId) return null;
    return LEAGUE_TIERS.find((tier) => tier.id === activeLeague.nextId) || null;
  }, [activeLeague]);
  const nextLeagueName = useMemo(
    () => (nextLeague ? localizeLeague(nextLeague.id, nextLeague.name) : ''),
    [localizeLeague, nextLeague]
  );

  const leagueProgress = useMemo(() => getSeasonTierProgress(mySeasonXp), [mySeasonXp]);

  const nearbyStandings = useMemo(() => {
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
                name: user.name || entry.name,
                seasonXp: mySeasonXp,
                season_xp: mySeasonXp,
                xp: myTotalXp,
                xp_total: myTotalXp,
                isMe: true,
                userObj: user,
              }
            : { ...entry, seasonXp: resolveEntrySeasonXp(entry), isMe: false, userObj: entry }
        )
      : [
          ...peerList.map((entry) => ({
            ...entry,
            seasonXp: resolveEntrySeasonXp(entry),
            isMe: false,
            userObj: entry,
          })),
          {
            id: userId || 'me',
            name: user.name || 'Pendaki',
            seasonXp: mySeasonXp,
            season_xp: mySeasonXp,
            xp: myTotalXp,
            xp_total: myTotalXp,
            isMe: true,
            userObj: user,
          },
        ];

    const sorted = combined
      .slice()
      .sort(
        (a, b) =>
          (b.seasonXp - a.seasonXp) ||
          ((Number(b.xp_total ?? b.xp) || 0) - (Number(a.xp_total ?? a.xp) || 0)) ||
          (a.isMe ? -1 : b.isMe ? 1 : 0)
      )
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    const myIdx = sorted.findIndex((item) => item.isMe);
    if (sorted.length <= 3) return sorted;
    if (myIdx <= 0) return sorted.slice(0, 3);
    if (myIdx >= sorted.length - 1) return sorted.slice(-3);
    return sorted.slice(myIdx - 1, myIdx + 2);
  }, [leaderboard, mySeasonXp, user, userGrade, userId]);

  // Real daily quests & cosmetic badges evaluation
  const metrics = useMemo(() => getMetrics(state, userGrade), [state, userGrade]);
  const dailyQuests = useMemo(() => getDailyQuests(userGrade, metrics), [metrics, userGrade]);
  const completedQuestsToday = useMemo(
    () => dailyQuests.filter((q) => q.done).length,
    [dailyQuests]
  );

  const cosmeticEval = useMemo(() => evaluateCosmetics(state), [state]);

  // Plan & AI Quota overview (derived from live user/prefs metadata)
  const planTier = String(user?.plan_tier || state?.prefs?.plan_tier || 'free').toLowerCase();
  const isPro = planTier === 'pro' || planTier === 'plus' || planTier === 'premium';
  const voiceLimitMin = isPro ? 120 : 20;
  const voiceUsedMin = Math.min(
    voiceLimitMin,
    Math.max(0, Math.round(Number(state?.prefs?.solunaVoiceMinutesUsed) || 0))
  );
  const resetDateLabel = useMemo(() => getNextMonthResetLabel(), []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [res] = await Promise.all([
        refreshAllFromCloud?.(),
        refreshLeaderboard?.(userGrade),
      ]);
      if (res && res.ok) {
        showToast?.('Progres & klasemen tersinkron');
      } else if (res && !res.ok) {
        showToast?.('Mode offline · Data lokal tetap aman');
      }
    } catch (e) {
      showToast?.('Mode offline · Data lokal tetap aman');
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllFromCloud, refreshLeaderboard, showToast, userGrade]);

  const openSettingsPanel = useCallback(
    (panelId = null) => {
      triggerHaptic('selection');
      navigation.navigate('Settings', panelId ? { initialPanel: panelId, nonce: Date.now() } : undefined);
    },
    [navigation]
  );

  const openLeagueFull = useCallback(
    (initialTab = 'league') => {
      triggerHaptic('selection');
      navigation.navigate('Leaderboard', { initialTab, nonce: Date.now() });
    },
    [navigation]
  );

  const handleSelectTheme = useCallback(
    (mode) => {
      if (mode === themeMode) return;
      triggerHaptic('selection');
      setThemeMode(mode);
      showToast?.(
        mode === 'dark'
          ? 'Tema Gelap aktif'
          : mode === 'system'
            ? 'Mengikuti tema sistem'
            : 'Tema Terang aktif'
      );
    },
    [setThemeMode, showToast, themeMode]
  );

  const handleQuickToggleTheme = useCallback(() => {
    const nextMode = isDark ? 'light' : 'dark';
    setThemeMode(nextMode);
    showToast?.(nextMode === 'dark' ? 'Tema Gelap aktif' : 'Tema Terang aktif');
  }, [isDark, setThemeMode, showToast]);

  const handleToggleReduceMotion = useCallback(
    (nextVal) => {
      const enabled = Boolean(nextVal);
      if (!enabled) triggerHaptic('selection');
      updateAccessibility?.({ reduceMotion: enabled });
      updatePreferences?.({
        accessibility: {
          ...(accessibility || {}),
          reduceMotion: enabled,
        },
      });
      showToast?.(enabled ? 'Kurangi Gerakan aktif' : 'Animasi penuh aktif');
    },
    [accessibility, showToast, updateAccessibility, updatePreferences]
  );

  const handleSignOutPrompt = useCallback(() => {
    triggerHaptic('warning');
    Alert.alert(
      'Keluar dari EkoPuncak?',
      'Progres belajarmu yang sudah tersinkron tetap aman di akunmu dan bisa dilanjutkan kapan saja.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, Keluar',
          style: 'destructive',
          onPress: () => {
            Promise.resolve(signOut?.()).catch(() => {});
          },
        },
      ]
    );
  }, [signOut]);

  const phaseCode = userGrade === 10 ? 'Fase E' : userGrade === 12 ? 'Fase F2' : 'Fase F1';
  const schoolLabel = String(user?.school || '').trim() || 'SMA Indonesia';
  const displayName = String(user?.name || '').trim() || getPreferredFirstName(user?.name, 'Pendaki');
  const seasonNum = Number(seasonInfo?.number) || 1;
  const seasonDays = Math.max(0, Number(seasonInfo?.remainingDays) || 0);
  const reminderOn = state?.prefs?.notifications?.dailyStreak !== false;
  const reminderTimeLabel = reminderOn
    ? state?.prefs?.notifications?.reminderTime || '19:30'
    : 'Nonaktif';

  const accountSettingsRows = useMemo(
    () => [
      {
        id: 'avatar_studio',
        icon: 'color-palette-outline',
        title: 'Avatar Studio',
        value: `${cosmeticEval.unlockedIds.length} lencana`,
        onPress: () => {
          triggerHaptic('selection');
          setAvatarStudioOpen(true);
        },
      },
      {
        id: 'passport',
        icon: 'book-outline',
        title: 'Paspor Gunung',
        value: `${masteryStats.conqueredCount}/${masteryStats.totalMountains}`,
        onPress: () => {
          triggerHaptic('selection');
          setPassportOpen(true);
        },
      },
      {
        id: 'profile',
        icon: 'person-outline',
        title: 'Edit Profil & Keamanan',
        value: getPreferredFirstName(user?.name, 'Profil'),
        onPress: () => openSettingsPanel('profile'),
      },
      {
        id: 'grade',
        icon: 'school-outline',
        title: 'Ganti Kelas & Kurikulum',
        value: `Kelas ${userGrade}`,
        onPress: () => openSettingsPanel('grade'),
      },
      {
        id: 'learning',
        icon: 'locate-outline',
        title: 'Target Harian',
        value: `${user?.dailyTarget || 200} XP`,
        onPress: () => openSettingsPanel('learning'),
      },
      {
        id: 'language',
        icon: 'globe-outline',
        title: 'Bahasa',
        value: `${langMeta?.flag || '🇮🇩'} ${langMeta?.nativeName || 'Bahasa Indonesia'}`.trim(),
        isPill: true,
        onPress: () => openSettingsPanel('language'),
      },
      {
        id: 'accessibility',
        icon: 'accessibility-outline',
        title: 'Ukuran Teks & Kontras',
        value: t(`a11y.${accessibility?.textSize || 'normal'}`),
        onPress: () => openSettingsPanel('accessibility'),
      },
      {
        id: 'notifications',
        icon: 'notifications-outline',
        title: 'Pengingat Belajar',
        value: reminderTimeLabel,
        onPress: () => openSettingsPanel('notifications'),
      },
      {
        id: 'offline',
        icon: 'download-outline',
        title: 'Materi Offline',
        value: `${Array.isArray(state?.pdfsRead) ? state.pdfsRead.length : 0} PDF`,
        onPress: () => openSettingsPanel('offline'),
      },
      {
        id: 'widget',
        icon: 'apps-outline',
        title: 'Widget Layar Utama',
        value: '2×2 · 4×2 · 4×4',
        onPress: () => openSettingsPanel('widget'),
      },
    ],
    [
      accessibility?.textSize,
      cosmeticEval.unlockedIds.length,
      langMeta?.flag,
      langMeta?.nativeName,
      masteryStats.conqueredCount,
      masteryStats.totalMountains,
      openSettingsPanel,
      reminderTimeLabel,
      setAvatarStudioOpen,
      state?.pdfsRead,
      t,
      user?.dailyTarget,
      user?.name,
      userGrade,
    ]
  );

  const cardShadow = getCardShadow(isDark);
  const bottomPad = Math.max(insets.bottom, 16) + spacing.xl;

  if (!userId) {
    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.bg} />
        <ProfileSkeleton />
      </View>
    );
  }

  const renderChartAndMastery = () => (
    <>
      <StaggerBlock index={1} reduceMotion={reduceMotion}>
        <WeeklyActivityBarChart activityData={activityData} />
      </StaggerBlock>

      <StaggerBlock index={2} reduceMotion={reduceMotion}>
        <MasterySummaryRow
          mastery={masteryStats}
          onPressMountains={() => setPassportOpen(true)}
          onPressQuestionBank={() =>
            navigation.navigate('Belajar', { initialSegment: 'hots', nonce: Date.now() })
          }
          onPressRecord={() => openLeagueFull('challenge')}
        />
      </StaggerBlock>
    </>
  );

  const renderLeagueAndBadges = () => (
    <StaggerBlock index={3} reduceMotion={reduceMotion}>
      <LeagueBadgesSection
        activeLeague={activeLeague}
        localizedLeagueName={localizedLeagueName}
        nextLeagueName={nextLeagueName}
        leagueProgress={leagueProgress}
        mySeasonXp={mySeasonXp}
        seasonNum={seasonNum}
        seasonDays={seasonDays}
        nearbyStandings={nearbyStandings}
        completedQuestsToday={completedQuestsToday}
        totalDailyQuests={dailyQuests.length}
        unlockedCosmeticIds={cosmeticEval.unlockedIds}
        cosmeticProgressById={cosmeticEval.progressById}
        conqueredMountains={masteryStats.conqueredCount}
        totalMountains={masteryStats.totalMountains}
        onOpenLeague={() => openLeagueFull('league')}
        onOpenChallenges={() => openLeagueFull('challenge')}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenAvatarStudio={() => setAvatarStudioOpen(true)}
      />
    </StaggerBlock>
  );

  const renderProQuotaAndSettings = () => (
    <>
      {/* Paket & Kuota AI (preserved compactly) */}
      <StaggerBlock index={4} reduceMotion={reduceMotion}>
        <View style={styles.sectionBlock}>
          <SectionHeader title="Paket & Kuota AI" />
          <View
            style={[
              styles.surfaceCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomColor: theme.cardLip,
              },
              cardShadow,
            ]}
          >
            <View style={styles.proBadgeRow}>
              <Ionicons name="sparkles-outline" size={16} color={theme.forestText} />
              <T noTranslate style={[typography.h3, { color: theme.text }]}>
                {isPro ? 'EkoPuncak Pro' : 'EkoPuncak Gratis'}
              </T>
            </View>
            <T style={[typography.bodySmall, { color: theme.textSecondary, marginTop: 4 }]}>
              {isPro
                ? 'Akses penuh Live Voice Soluna dan pembahasan mendalam EkoTutor.'
                : 'Materi kurikulum, Ekspedisi 27 Gunung, Bank HOTS, dan Soluna Pomodoro gratis selamanya.'}
            </T>

            <View style={{ marginTop: spacing.md }}>
              <QuotaBadge
                variant="card"
                label="Live Voice Soluna"
                used={voiceUsedMin}
                limit={voiceLimitMin}
                unit="menit Live Voice"
                resetDate={resetDateLabel}
                icon="mic-outline"
              />
            </View>

            <View style={{ marginTop: spacing.md }}>
              <Tactile3DButton
                title={isPro ? 'Kelola Langganan Pro' : 'Pelajari EkoPuncak Pro'}
                variant="secondary"
                size="sm"
                fullWidth
                rightIcon="chevron-forward"
                onPress={() => setProModalOpen(true)}
              />
            </View>
          </View>
        </View>
      </StaggerBlock>

      {/* Panel Pengaturan & Akun */}
      <StaggerBlock index={5} reduceMotion={reduceMotion}>
        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Pengaturan & Akun"
            actionLabel="Semua"
            onAction={() => openSettingsPanel(null)}
          />

          {/* Tampilan, Reduce Motion & Cloud Sync */}
          <View
            style={[
              styles.surfaceCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomColor: theme.cardLip,
              },
              cardShadow,
            ]}
          >
            <T style={[typography.label, { color: theme.text, marginBottom: spacing.sm }]}>
              Tampilan Layar
            </T>
            <View style={[styles.themeTrack, { backgroundColor: theme.bgSoft, borderColor: theme.borderSubtle }]}>
              {[
                { id: 'light', label: 'Terang', icon: 'sunny-outline' },
                { id: 'dark', label: 'Gelap', icon: 'moon-outline' },
                { id: 'system', label: 'Sistem', icon: 'phone-portrait-outline' },
              ].map((opt) => {
                const active = themeMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => handleSelectTheme(opt.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    style={[
                      styles.themeBtn,
                      active && {
                        backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                        borderColor: isDark ? theme.borderStrong : theme.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={15}
                      color={active ? theme.forestText : theme.muted}
                    />
                    <T
                      noTranslate
                      style={[
                        typography.caption,
                        { color: active ? theme.text : theme.muted, fontWeight: active ? '700' : '600' },
                      ]}
                    >
                      {opt.label}
                    </T>
                  </Pressable>
                );
              })}
            </View>

            {/* Inline Reduce Motion Toggle */}
            <View style={[styles.inlineToggleRow, { borderTopColor: theme.borderSubtle }]}>
              <View style={[styles.settingIconBox, { backgroundColor: theme.forestSoft }]}>
                <Ionicons name="eye-outline" size={17} color={theme.forestText} />
              </View>
              <View style={styles.inlineTextCol}>
                <T noTranslate style={[typography.bodySmall, styles.settingTitleTxt, { color: theme.text }]}>
                  Kurangi Gerakan
                </T>
                <T noTranslate numberOfLines={1} style={[typography.caption, { color: theme.muted }]}>
                  Hentikan animasi bobbing, denyut & transisi berat
                </T>
              </View>
              <Switch
                value={Boolean(accessibility?.reduceMotion)}
                onValueChange={handleToggleReduceMotion}
                trackColor={{ false: theme.border, true: theme.ctaPrimary }}
                thumbColor={theme.surface}
                accessibilityLabel="Aktifkan Kurangi Gerakan"
              />
            </View>

            {/* Cloud Sync Status Row */}
            <Pressable
              onPress={onRefresh}
              accessibilityRole="button"
              accessibilityLabel={
                syncOnline
                  ? 'Status Cloud Sync online, ketuk untuk sinkron ulang'
                  : 'Status offline, ketuk untuk coba sinkron'
              }
              style={({ pressed }) => [
                styles.inlineToggleRow,
                { borderTopColor: theme.borderSubtle, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <View
                style={[
                  styles.settingIconBox,
                  { backgroundColor: syncOnline ? theme.forestSoft : theme.streakSoft },
                ]}
              >
                <Ionicons
                  name={syncOnline ? 'cloud-done-outline' : 'cloud-offline-outline'}
                  size={17}
                  color={syncOnline ? theme.forestText : theme.streakAccent}
                />
              </View>
              <View style={styles.inlineTextCol}>
                <T noTranslate style={[typography.bodySmall, styles.settingTitleTxt, { color: theme.text }]}>
                  Status Cloud Sync
                </T>
                <T noTranslate numberOfLines={1} style={[typography.caption, { color: theme.muted }]}>
                  {syncOnline
                    ? 'Tersinkron otomatis dengan Supabase'
                    : 'Mode offline, data lokal tetap aman'}
                </T>
              </View>
              <Ionicons name="refresh-outline" size={17} color={theme.muted} />
            </Pressable>
          </View>

          {/* Grouped Settings & Feature Shortcuts */}
          <View
            style={[
              styles.groupedCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomColor: theme.cardLip,
              },
              cardShadow,
            ]}
          >
            {accountSettingsRows.map((row, index) => {
              const isLast = index === accountSettingsRows.length - 1;
              return (
                <Pressable
                  key={row.id}
                  onPress={row.onPress}
                  accessibilityRole="button"
                  accessibilityLabel={row.title}
                  style={({ pressed }) => [
                    styles.settingRow,
                    !isLast && { borderBottomWidth: 1, borderBottomColor: theme.borderSubtle },
                    pressed && { backgroundColor: theme.bgSoft },
                  ]}
                >
                  <View style={[styles.settingIconBox, { backgroundColor: theme.forestSoft }]}>
                    <Ionicons name={row.icon} size={18} color={theme.forestText} />
                  </View>
                  <T style={[typography.bodySmall, styles.settingTitle, { color: theme.text }]} numberOfLines={1}>
                    {row.title}
                  </T>
                  {row.value ? (
                    row.isPill ? (
                      <View
                        style={[
                          styles.langPill,
                          {
                            backgroundColor: theme.forestSoft,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <T
                          noTranslate
                          numberOfLines={1}
                          style={[typography.caption, { color: theme.forestInkSoft, fontWeight: '800' }]}
                        >
                          {row.value}
                        </T>
                      </View>
                    ) : (
                      <T
                        noTranslate
                        numberOfLines={1}
                        style={[typography.caption, typography.tabularNums, styles.settingValue, { color: theme.muted }]}
                      >
                        {row.value}
                      </T>
                    )
                  ) : null}
                  <Ionicons name="chevron-forward" size={16} color={theme.faint} />
                </Pressable>
              );
            })}
          </View>

          {/* Full Settings + Account Exit & Delete */}
          <View style={styles.accountActionsWrap}>
            <Tactile3DButton
              title="Buka Pengaturan Lengkap"
              variant="secondary"
              size="md"
              fullWidth
              leftIcon="options-outline"
              onPress={() => openSettingsPanel(null)}
            />

            <View style={styles.dangerRow}>
              <Pressable
                onPress={handleSignOutPrompt}
                accessibilityRole="button"
                accessibilityLabel="Keluar dari akun"
                style={({ pressed }) => [
                  styles.accountDangerBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Ionicons name="log-out-outline" size={17} color={theme.text} />
                <T noTranslate numberOfLines={1} style={[typography.caption, styles.boldText, { color: theme.text }]}>
                  Keluar
                </T>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerHaptic('warning');
                  setDeleteModalOpen(true);
                }}
                accessibilityRole="button"
                accessibilityLabel="Hapus akun permanen"
                style={({ pressed }) => [
                  styles.accountDangerBtn,
                  {
                    backgroundColor: theme.dangerSoft,
                    borderColor: theme.dangerBorder,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Ionicons name="trash-outline" size={17} color={theme.danger} />
                <T noTranslate numberOfLines={1} style={[typography.caption, styles.boldText, { color: theme.danger }]}>
                  Hapus Akun
                </T>
              </Pressable>
            </View>

            <T
              noTranslate
              style={[typography.caption, { color: theme.muted, textAlign: 'center', marginTop: 2 }]}
            >
              EkoPuncak Mobile v1.6
            </T>
          </View>
        </View>
      </StaggerBlock>
    </>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBarShield backgroundColor={theme.headerWashTop} />

      <ScrollView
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
        {/* 1. Top Alpine Wash Header + Deep-Pine Focal Identity Hero */}
        <StaggerBlock index={0} reduceMotion={reduceMotion}>
          <ProfileIdentityHero
            user={user}
            displayName={displayName}
            userGrade={userGrade}
            phaseCode={phaseCode}
            schoolLabel={schoolLabel}
            levelInfo={levelInfo}
            totalXp={myTotalXp}
            activeLeague={activeLeague}
            localizedLeagueName={localizedLeagueName}
            horizontalPadding={horizontalPadding}
            containerStyle={tabletWrap}
            onPressAvatar={() => setAvatarStudioOpen(true)}
            onPressLeague={() => openLeagueFull('league')}
            onToggleQuickTheme={handleQuickToggleTheme}
            onPressSettings={() => openSettingsPanel(null)}
          />
        </StaggerBlock>

        {/* Main Content Sections */}
        <View
          style={[
            styles.bodyWrap,
            tabletWrap,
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
              <View style={styles.tabletCol}>
                {renderChartAndMastery()}
                {renderLeagueAndBadges()}
              </View>
              <View style={styles.tabletCol}>
                {renderProQuotaAndSettings()}
              </View>
            </View>
          ) : (
            <>
              {renderChartAndMastery()}
              {renderLeagueAndBadges()}
              {renderProQuotaAndSettings()}
            </>
          )}
        </View>
      </ScrollView>

      {/* Paspor Gunung Modal */}
      <PassportBookModal
        visible={passportOpen}
        progressMap={state?.mountainExpeditionProgress}
        user={user}
        onClose={() => setPassportOpen(false)}
      />

      {/* Delete Account Re-Authentication Modal */}
      <DeleteAccountModal
        visible={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDeleted={() => setDeleteModalOpen(false)}
        accountName={displayName}
        fallbackEmail={user?.email || ''}
      />

      {/* EkoPuncak Pro Info Modal */}
      <Modal
        visible={proModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProModalOpen(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.scrim }]}>
          <AppCard variant="elevated" padding="comfortable" style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={[styles.settingIconBox, { backgroundColor: theme.forestSoft }]}>
                <Ionicons name="sparkles-outline" size={20} color={theme.forestText} />
              </View>
              <View style={{ flex: 1 }}>
                <T style={[typography.h3, { color: theme.text }]}>EkoPuncak Pro</T>
                <T style={[typography.caption, { color: theme.muted }]}>
                  {isPro ? 'Paket Pro aktif di akunmu' : 'Saat ini aktif di paket Gratis'}
                </T>
              </View>
            </View>

            <View style={styles.proBulletList}>
              {[
                'Kuota Live Voice Soluna hingga 120 menit/bulan',
                'Pembahasan HOTS & UTBK mendalam dengan EkoTutor AI',
                'Seluruh materi kurikulum, Ekspedisi 27 Gunung & Pomodoro tetap gratis',
              ].map((line) => (
                <View key={line} style={styles.proBulletRow}>
                  <Ionicons name="checkmark-circle" size={16} color={theme.forestText} />
                  <T style={[typography.bodySmall, { color: theme.textSecondary, flex: 1 }]}>{line}</T>
                </View>
              ))}
            </View>

            <Tactile3DButton
              title="Tutup"
              variant="primary"
              fullWidth
              onPress={() => setProModalOpen(false)}
              style={{ marginTop: spacing.base }}
            />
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
  bodyWrap: {
    gap: spacing.base,
    paddingTop: 2,
  },
  tabletTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  tabletCol: {
    flex: 1,
    minWidth: 0,
    gap: spacing.base,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  surfaceCard: {
    borderRadius: radius.checkInCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: spacing.base,
  },
  groupedCard: {
    borderRadius: radius.checkInCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    overflow: 'hidden',
    marginTop: 4,
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  themeTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 4,
  },
  themeBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.badge,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  inlineToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    minHeight: MIN_TOUCH_TARGET,
  },
  inlineTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  settingTitleTxt: {
    fontWeight: '700',
  },
  settingRow: {
    minHeight: 52,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md - 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  settingIconBox: {
    width: 34,
    height: 34,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  settingTitle: {
    flex: 1,
    minWidth: 0,
    fontWeight: '600',
  },
  settingValue: {
    flexShrink: 0,
    fontWeight: '600',
  },
  langPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  accountActionsWrap: {
    gap: spacing.sm + 2,
    marginTop: 4,
  },
  dangerRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  accountDangerBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.inner,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: spacing.md,
  },
  boldText: {
    fontWeight: '800',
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
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.base,
  },
  proBulletList: {
    gap: spacing.sm + 2,
  },
  proBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
});
