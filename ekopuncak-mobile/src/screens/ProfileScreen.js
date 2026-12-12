// ProfileScreen — Unified "Profil" Tab (Phase 2).
// Combines Student Identity, 7-Tier League & Achievements, EkoPuncak Pro & AI Quota,
// and direct structured access to full Settings (SettingsScreen).

import React, { useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import useResponsive from '../hooks/useResponsive';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { getLeagueForXP, LEAGUE_TIERS } from '../theme/colors';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  AnimatedProgressBar,
  AppButton,
  AppCard,
  ProfileSkeleton,
  QuotaBadge,
  RollingNumber,
  SectionHeader,
  StatusBarShield,
  triggerHaptic,
  useUiRuntime,
} from '../components/ui';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import { getAchievementsByGrade, getDailyQuests, getMetrics } from '../data/challenges-data';

const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function getNextMonthResetLabel() {
  const now = new Date();
  const nextMonthIdx = (now.getMonth() + 1) % 12;
  return `1 ${MONTH_SHORT_ID[nextMonthIdx]}`;
}

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function ProfileScreen({ navigation }) {
  const { isTablet, horizontalPadding, contentMaxWidth, insets } = useResponsive();
  const tabletWrap = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;

  const {
    state,
    userGrade,
    seasonInfo,
    seasonState,
    unifiedProgress,
    setAvatarStudioOpen,
    refreshAllFromCloud,
  } = useSyncState();

  const {
    themeMode,
    setThemeMode,
    langMeta,
    accessibility,
    t,
    localizeLeague,
    showToast,
  } = useTheme();
  const { theme, isDark } = useUiRuntime();

  const [refreshing, setRefreshing] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);

  const user = state?.user || {};
  const myTotalXp = Math.max(0, Math.floor(Number(user?.xp_total ?? user?.xp) || 0));
  const mySeasonXp = Math.max(0, Math.floor(Number(seasonState?.seasonXp ?? user?.seasonXp) || 0));
  const streakCount = Math.max(0, Number(unifiedProgress?.streak ?? user?.streak) || 0);

  // Centralized 7-tier league resolution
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
    const pct = Math.min(100, Math.max(6, Math.round((into / span) * 100)));
    const remaining = Math.max(0, activeLeague.nextMinXP - mySeasonXp);
    return { pct, remaining, maxTier: false };
  }, [activeLeague, mySeasonXp, nextLeague]);

  const metrics = useMemo(() => getMetrics(state, userGrade), [state, userGrade]);
  const gradeAchievements = useMemo(
    () => getAchievementsByGrade(userGrade, metrics),
    [metrics, userGrade]
  );
  const unlockedBadges = useMemo(
    () => gradeAchievements.filter((a) => a.done).length,
    [gradeAchievements]
  );
  const totalBadges = gradeAchievements.length || unifiedProgress?.totalBadges || 24;

  const dailyQuests = useMemo(() => getDailyQuests(userGrade, metrics), [metrics, userGrade]);
  const completedQuestsToday = useMemo(
    () => dailyQuests.filter((q) => q.done).length,
    [dailyQuests]
  );

  // Plan & AI Quota overview (read-only derived from user/prefs metadata)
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
      await refreshAllFromCloud?.();
    } catch (e) {
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllFromCloud]);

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
      showToast(
        mode === 'dark'
          ? 'Tema Gelap aktif'
          : mode === 'system'
            ? 'Mengikuti tema sistem'
            : 'Tema Terang aktif'
      );
    },
    [setThemeMode, showToast, themeMode]
  );

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + spacing.sm;
  const bottomPad = Math.max(insets.bottom, 16) + spacing.xl;

  const phaseCode = userGrade === 10 ? 'Fase E' : userGrade === 12 ? 'Fase F2' : 'Fase F1';
  const schoolLabel = String(user?.school || '').trim() || 'SMA Indonesia';
  const displayName = String(user?.name || '').trim() || getPreferredFirstName(user?.name, 'Pendaki');
  const seasonNum = Number(seasonInfo?.number) || 1;
  const seasonDays = Math.max(0, Number(seasonInfo?.remainingDays) || 0);

  const reminderOn = state?.prefs?.notifications?.dailyStreak !== false;
  const reminderTimeLabel = reminderOn
    ? state?.prefs?.notifications?.reminderTime || '19:30'
    : 'Nonaktif';

  const settingsRows = useMemo(
    () => [
      {
        id: 'profile',
        icon: 'person-outline',
        title: 'Profil & Akun',
        value: getPreferredFirstName(user?.name, 'Profil'),
      },
      {
        id: 'grade',
        icon: 'school-outline',
        title: 'Kelas & Kurikulum',
        value: `Kelas ${userGrade}`,
      },
      {
        id: 'learning',
        icon: 'locate-outline',
        title: 'Target Harian',
        value: `${user?.dailyTarget || 200} XP`,
      },
      {
        id: 'language',
        icon: 'globe-outline',
        title: 'Bahasa',
        value: `${langMeta?.flag || '🇮🇩'} ${langMeta?.nativeName || 'Bahasa Indonesia'}`.trim(),
        isPill: true,
      },
      {
        id: 'accessibility',
        icon: 'accessibility-outline',
        title: 'Ukuran Teks',
        value: t(`a11y.${accessibility?.textSize || 'normal'}`),
      },
      {
        id: 'notifications',
        icon: 'notifications-outline',
        title: 'Pengingat Belajar',
        value: reminderTimeLabel,
      },
      {
        id: 'offline',
        icon: 'download-outline',
        title: 'Materi Offline',
        value: `${Array.isArray(state?.pdfsRead) ? state.pdfsRead.length : 0} PDF`,
      },
      {
        id: 'widget',
        icon: 'apps-outline',
        title: 'Widget Layar Utama',
        value: '2×2 · 4×2 · 4×4',
      },
    ],
    [
      accessibility?.textSize,
      langMeta?.flag,
      langMeta?.nativeName,
      reminderTimeLabel,
      state?.pdfsRead,
      t,
      user?.dailyTarget,
      user?.name,
      userGrade,
    ]
  );

  if (!user?.id) {
    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.bg} />
        <ProfileSkeleton />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Solid Status Bar Shield OUTSIDE ScrollView — prevents titles/cards crossing behind clock/battery */}
      <StatusBarShield backgroundColor={theme.bg} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          tabletWrap,
          { paddingHorizontal: horizontalPadding, paddingTop: spacing.sm, paddingBottom: bottomPad },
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
        {/* Top Bar */}
        <View style={styles.topRow}>
          <T style={[typography.h1, { color: theme.text }]}>Profil</T>
          <Pressable
            onPress={() => openSettingsPanel(null)}
            hitSlop={hitSlop.default}
            accessibilityRole="button"
            accessibilityLabel="Buka Semua Pengaturan"
            style={({ pressed }) => [
              styles.iconActionBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons name="settings-outline" size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* 1. Identity & Core Stats Card */}
        <AppCard padding="comfortable">
          <View style={styles.identityRow}>
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                setAvatarStudioOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Ubah Avatar"
              style={styles.avatarWrap}
            >
              <AvatarRenderer user={user} size={64} />
              <View
                style={[
                  styles.avatarEditBadge,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons name="pencil" size={12} color={theme.accent} />
              </View>
            </Pressable>

            <View style={styles.identityInfo}>
              <T noTranslate numberOfLines={1} style={[typography.h2, { color: theme.text }]}>
                {displayName}
              </T>
              <T noTranslate numberOfLines={1} style={[typography.bodySmall, { color: theme.textSecondary }]}>
                {schoolLabel}
              </T>
              <View style={styles.gradeTagRow}>
                <View
                  style={[
                    styles.gradeTag,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.accentBorder,
                    },
                  ]}
                >
                  <T noTranslate style={[typography.caption, styles.boldText, { color: theme.accent }]}>
                    {`Kelas ${userGrade} · ${phaseCode}`}
                  </T>
                </View>
              </View>
            </View>
          </View>

          {/* 3 Clean Tabular-Nums Stat Tiles (No Redundant Labels) */}
          <View style={[styles.statGrid, { borderTopColor: theme.borderSubtle }]}>
            <View style={styles.statCell}>
              <RollingNumber
                value={myTotalXp}
                suffix=" XP"
                delayMs={120}
                style={[typography.h3, { color: theme.text }]}
              />
              <T style={[typography.caption, { color: theme.muted }]}>Total</T>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.borderSubtle }]} />
            <View style={styles.statCell}>
              <RollingNumber
                value={streakCount}
                suffix=" hari"
                delayMs={120}
                style={[typography.h3, { color: theme.text }]}
              />
              <T style={[typography.caption, { color: theme.muted }]}>Streak</T>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.borderSubtle }]} />
            <View style={styles.statCell}>
              <T noTranslate style={[typography.h3, typography.tabularNums, { color: theme.text }]}>
                {`${unlockedBadges}/${totalBadges}`}
              </T>
              <T style={[typography.caption, { color: theme.muted }]}>Lencana</T>
            </View>
          </View>
        </AppCard>

        {/* 2. Liga & Pencapaian */}
        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Liga & Pencapaian"
            actionLabel="Buka Liga"
            onAction={() => openLeagueFull('league')}
          />

          <AppCard padding="comfortable" onPress={() => openLeagueFull('league')}>
            <View style={styles.leagueTopRow}>
              <LeagueRankEmblem tier={activeLeague.id} size={46} showGlow={false} animate={false} />
              <View style={styles.leagueInfoCol}>
                <View style={styles.leagueTitleLine}>
                  <T noTranslate numberOfLines={1} style={[typography.h3, { color: theme.text }]}>
                    {localizeLeague(activeLeague.id, activeLeague.name)}
                  </T>
                  <View style={[styles.seasonChip, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                    <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.textSecondary }]}>
                      {`S${seasonNum} · ${seasonDays}h`}
                    </T>
                  </View>
                </View>
                <RollingNumber
                  value={mySeasonXp}
                  suffix=" XP musim ini"
                  delayMs={160}
                  style={[typography.bodySmall, { color: theme.accent, fontWeight: '700' }]}
                />
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.muted} />
            </View>

            {/* Progress Bar to Next Tier */}
            <View style={styles.leagueProgressWrap}>
              <AnimatedProgressBar
                progress={leagueProgress.pct}
                height={8}
                trackColor={theme.bgSoft}
                fillColor={theme.accent}
              />
              <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.muted }]}>
                {leagueProgress.maxTier
                  ? 'Kasta tertinggi tercapai musim ini'
                  : `${formatNumberId(leagueProgress.remaining)} XP lagi menuju ${localizeLeague(nextLeague.id, nextLeague.name)}`}
              </T>
            </View>

            {/* Quick Summary Footer: Daily Quests & Badges */}
            <View style={[styles.achievementRow, { borderTopColor: theme.borderSubtle }]}>
              <View style={styles.achPill}>
                <Ionicons name="checkmark-done-outline" size={15} color={theme.accent} />
                <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.textSecondary }]}>
                  {`${completedQuestsToday}/${dailyQuests.length} misi harian`}
                </T>
              </View>
              <Pressable
                onPress={() => openLeagueFull('challenge')}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel="Lihat Misi & Lencana"
              >
                <T style={[typography.caption, styles.boldText, { color: theme.accent }]}>
                  Lihat Tantangan
                </T>
              </Pressable>
            </View>
          </AppCard>
        </View>

        {/* 3. EkoPuncak Pro & Kuota AI */}
        <View style={styles.sectionBlock}>
          <SectionHeader title="Paket & Kuota AI" />
          <AppCard variant="tinted" padding="comfortable">
            <View style={styles.proHeaderRow}>
              <View style={styles.proTitleCol}>
                <View style={styles.proBadgeRow}>
                  <Ionicons name="sparkles-outline" size={16} color={theme.accent} />
                  <T noTranslate style={[typography.h3, { color: theme.text }]}>
                    {isPro ? 'EkoPuncak Pro' : 'EkoPuncak Gratis'}
                  </T>
                </View>
                <T style={[typography.bodySmall, { color: theme.textSecondary }]}>
                  {isPro
                    ? 'Akses penuh Live Voice Soluna & pembahasan mendalam EkoTutor.'
                    : 'Materi, Gunung 31 Pos, Bank HOTS, dan Soluna Pomodoro gratis selamanya.'}
                </T>
              </View>
            </View>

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
              <AppButton
                title={isPro ? 'Kelola Langganan Pro' : 'Pelajari EkoPuncak Pro'}
                variant="secondary"
                size="sm"
                fullWidth
                rightIcon="chevron-forward"
                onPress={() => setProModalOpen(true)}
              />
            </View>
          </AppCard>
        </View>

        {/* 4. Pengaturan & Tampilan */}
        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Pengaturan"
            actionLabel="Semua"
            onAction={() => openSettingsPanel(null)}
          />

          {/* Quick Theme Mode Card */}
          <AppCard padding="base">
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
                    <Ionicons name={opt.icon} size={15} color={active ? theme.accent : theme.muted} />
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
          </AppCard>

          {/* Grouped Settings Shortcuts */}
          <AppCard padding="none" style={{ marginTop: spacing.md }}>
            {settingsRows.map((row, index) => {
              const isLast = index === settingsRows.length - 1;
              return (
                <Pressable
                  key={row.id}
                  onPress={() => openSettingsPanel(row.id)}
                  accessibilityRole="button"
                  accessibilityLabel={row.title}
                  style={({ pressed }) => [
                    styles.settingRow,
                    !isLast && { borderBottomWidth: 1, borderBottomColor: theme.borderSubtle },
                    pressed && { backgroundColor: theme.bgSoft },
                  ]}
                >
                  <View style={[styles.settingIconBox, { backgroundColor: theme.accentSoft }]}>
                    <Ionicons name={row.icon} size={18} color={theme.accent} />
                  </View>
                  <T style={[typography.bodySmall, styles.settingTitle, { color: theme.text }]} numberOfLines={1}>
                    {row.title}
                  </T>
                  {row.value ? (
                    row.isPill ? (
                      <View
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: radius.pill,
                          borderWidth: 1,
                          backgroundColor: theme.accentSoft,
                          borderColor: theme.accentBorder,
                          flexShrink: 0,
                        }}
                      >
                        <T
                          noTranslate
                          numberOfLines={1}
                          style={[typography.caption, { color: theme.accent, fontWeight: '800' }]}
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
          </AppCard>

          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <AppButton
              title="Buka Pengaturan Lengkap"
              variant="secondary"
              fullWidth
              leftIcon="options-outline"
              onPress={() => openSettingsPanel(null)}
            />
            <T
              noTranslate
              style={[
                typography.caption,
                { color: theme.faint, textAlign: 'center', marginTop: 2 },
              ]}
            >
              EkoPuncak v1.5.5
            </T>
          </View>
        </View>
      </ScrollView>

      {/* Calm Pro Info Modal */}
      <Modal
        visible={proModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProModalOpen(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.scrim }]}>
          <AppCard variant="elevated" padding="comfortable" style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={[styles.settingIconBox, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name="sparkles-outline" size={20} color={theme.accent} />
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
                'Seluruh materi kurikulum, Gunung 31 Pos & Pomodoro tetap gratis',
              ].map((line) => (
                <View key={line} style={styles.proBulletRow}>
                  <Ionicons name="checkmark-circle" size={16} color={theme.accent} />
                  <T style={[typography.bodySmall, { color: theme.textSecondary, flex: 1 }]}>{line}</T>
                </View>
              ))}
            </View>

            <AppButton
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
  scroll: {
    paddingHorizontal: spacing.screen,
    gap: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  iconActionBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.inner,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  gradeTagRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  gradeTag: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  boldText: {
    fontWeight: '700',
  },
  statGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  leagueTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  leagueInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  leagueTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  seasonChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  leagueProgressWrap: {
    marginTop: spacing.md,
    gap: spacing.xs + 2,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  achievementRow: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  achPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  proHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  proTitleCol: {
    flex: 1,
    gap: spacing.xs,
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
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
    gap: spacing.xs + 2,
  },
  settingRow: {
    minHeight: 54,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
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
  },
  settingTitle: {
    flex: 1,
    minWidth: 0,
    fontWeight: '600',
  },
  settingValue: {
    flexShrink: 0,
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
