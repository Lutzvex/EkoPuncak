// ProfileIdentityHero — Top Alpine Wash Header + Deep-Pine Focal Identity Card.
// Matches ekopuncak-mobile/DESIGN-expo.md:
// - Soft sunlit alpine gradient wash in Light Mode (#D9F2A6 -> #EDF8D8 -> #F8FAF7), clean #0B1310 in Dark Mode.
// - Single Deep-Pine dark identity anchor (#14281D, border #244732/#2E5C41, lip #0C1A12, radius 24dp)
//   with subtle alpine ridge SVG (~0.07 opacity), Avatar Studio tap, Level title & 500 XP progress bar, and League emblem.

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import AvatarRenderer from '../AvatarRenderer';
import LeagueRankEmblem from '../LeagueRankEmblem';
import AnimatedProgressBar from '../ui/AnimatedProgressBar';
import RollingNumber from '../ui/RollingNumber';
import { TierBadgePill } from '../MonetizationPlanCard';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function AlpineIdentitySilhouette() {
  return (
    <View style={styles.silhouetteWrap} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 100"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        <Path
          d="M0 100 L0 68 L62 30 L124 62 L198 14 L268 58 L318 28 L360 54 L360 100 Z"
          fill="rgba(217, 242, 166, 0.07)"
        />
        <Path
          d="M0 100 L0 84 L96 52 L164 80 L242 40 L310 74 L360 62 L360 100 Z"
          fill="rgba(255, 255, 255, 0.05)"
        />
      </Svg>
    </View>
  );
}

export default function ProfileIdentityHero({
  user,
  displayName = 'Pendaki',
  userGrade = 11,
  phaseCode = 'Fase F1',
  schoolLabel = 'SMA Indonesia',
  levelInfo = { level: 1, into: 0, needed: 500, toNext: 500, pct: 0, title: 'Pendaki Pemula' },
  totalXp = 0,
  activeLeague = { id: 'bronze', name: 'Perunggu' },
  localizedLeagueName = 'Perunggu',
  monetizationStatus = null,
  horizontalPadding = spacing.screen,
  containerStyle,
  onPressAvatar,
  onPressLeague,
  onToggleQuickTheme,
  onPressSettings,
}) {
  const { theme, isDark } = useUiRuntime();

  const safeLevel = Math.min(100, Math.max(1, Number(levelInfo?.level) || 1));
  const isMaxLevel = Boolean(levelInfo?.isMaxLevel) || safeLevel >= 100;
  const safeNeeded = Math.max(1, Number(levelInfo?.needed ?? levelInfo?.need ?? levelInfo?.span) || 500);
  const safeInto = isMaxLevel
    ? safeNeeded
    : Math.max(0, Number(levelInfo?.into ?? levelInfo?.cur) || 0);
  const safeToNext = isMaxLevel
    ? 0
    : levelInfo?.toNext !== undefined && levelInfo?.toNext !== null && Number.isFinite(Number(levelInfo.toNext))
      ? Math.max(0, Number(levelInfo.toNext))
      : Math.max(0, safeNeeded - safeInto);
  const safePct = isMaxLevel
    ? 100
    : Math.min(100, Math.max(0, Number(levelInfo?.pct) || 0));
  const levelTitle = levelInfo?.title || 'Pendaki Pemula';

  return (
    <LinearGradient
      colors={theme.headerWash}
      locations={isDark ? [0, 1] : [0, 0.48, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[styles.washWrap, { paddingHorizontal: horizontalPadding }]}
    >
      <View style={[styles.innerWrap, containerStyle]}>
        {/* Top Action Bar */}
        <View style={styles.topBar}>
          <T style={[typography.h1, styles.screenTitle, { color: theme.text }]}>
            Progres & Profil
          </T>

          <View style={styles.topRightRow}>
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                onToggleQuickTheme?.();
              }}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel={isDark ? 'Ganti ke Tema Terang' : 'Ganti ke Tema Gelap'}
              style={({ pressed }) => [
                styles.topIconBtn,
                {
                  backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={19}
                color={theme.text}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                onPressSettings?.();
              }}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Buka Semua Pengaturan"
              style={({ pressed }) => [
                styles.topIconBtn,
                {
                  backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Ionicons name="settings-outline" size={19} color={theme.text} />
            </Pressable>
          </View>
        </View>

        {/* Single Deep-Pine Dark Focal Identity Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.heroBg,
              borderColor: theme.heroBorder,
              borderBottomColor: theme.heroLip,
            },
            !isDark && styles.heroShadow,
          ]}
        >
          <AlpineIdentitySilhouette />

          <View style={styles.heroForeground}>
            <View style={styles.identityRow}>
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  onPressAvatar?.();
                }}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel="Buka Avatar Studio untuk ubah avatar"
                style={({ pressed }) => [
                  styles.avatarPressable,
                  pressed && { opacity: 0.86 },
                ]}
              >
                <AvatarRenderer user={user} size={62} />
                <View
                  style={[
                    styles.editBadge,
                    {
                      backgroundColor: theme.ctaPrimary,
                      borderColor: theme.heroBg,
                    },
                  ]}
                >
                  <Ionicons name="pencil" size={11} color={theme.ctaPrimaryInk} />
                </View>
              </Pressable>

              <View style={styles.identityCol}>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.h2, styles.nameTxt, { color: theme.heroText }]}
                >
                  {displayName}
                </T>
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[typography.caption, styles.schoolTxt, { color: theme.heroSubtext }]}
                >
                  {`Kelas ${userGrade} · ${phaseCode} · ${schoolLabel}`}
                </T>

                <View style={styles.badgeRow}>
                  <View style={[styles.levelPill, { backgroundColor: theme.heroTrack }]}>
                    <Ionicons name="ribbon" size={12} color={theme.accentLime} />
                    <T
                      noTranslate
                      numberOfLines={2}
                      style={[
                        typography.caption,
                        typography.tabularNums,
                        styles.levelPillTxt,
                        { color: theme.accentLime },
                      ]}
                    >
                      {isMaxLevel ? `Lv. ${safeLevel} (MAX) · ${levelTitle}` : `Lv. ${safeLevel} · ${levelTitle}`}
                    </T>
                  </View>
                  <TierBadgePill status={monetizationStatus} compact onDarkHero />
                </View>
              </View>

              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  onPressLeague?.();
                }}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel={`Liga ${localizedLeagueName}, buka papan peringkat`}
                style={({ pressed }) => [
                  styles.leagueTapWrap,
                  { backgroundColor: theme.heroTrack },
                  pressed && { opacity: 0.82 },
                ]}
              >
                <LeagueRankEmblem tier={activeLeague.id} size={40} showGlow={false} animate={false} />
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[styles.leagueShortTxt, { color: theme.heroSubtext }]}
                >
                  {String(localizedLeagueName || '').replace(/^Liga\s+/i, '').trim() || 'Perunggu'}
                </T>
              </Pressable>
            </View>

            {/* Level XP Progress Bar (Lv. 1-100) */}
            <View style={[styles.xpSection, { borderTopColor: theme.heroBorder }]}>
              <View style={styles.xpMetaRow}>
                <View style={styles.xpTotalWrap}>
                  <Ionicons name="star" size={13} color={theme.ctaPrimary} />
                  <RollingNumber
                    value={totalXp}
                    suffix=" XP"
                    delayMs={120}
                    style={[typography.caption, styles.xpTotalTxt, { color: theme.heroText }]}
                  />
                </View>

                <T
                  noTranslate
                  numberOfLines={2}
                  style={[
                    typography.caption,
                    typography.tabularNums,
                    styles.xpNextTxt,
                    { color: theme.accentLime },
                  ]}
                >
                  {isMaxLevel
                    ? `Lv. ${safeLevel} (MAX) · 100%`
                    : `${formatNumberId(safeInto)}/${formatNumberId(safeNeeded)} · ${formatNumberId(safeToNext)} XP ke Lv. ${safeLevel + 1}`}
                </T>
              </View>

              <AnimatedProgressBar
                progress={isMaxLevel ? 100 : safeInto > 0 ? Math.max(6, safePct) : 0}
                height={8}
                trackColor={theme.heroTrack}
                fillColor={theme.ctaPrimary}
              />
            </View>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  washWrap: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  innerWrap: {
    width: '100%',
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  screenTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topIconBtn: {
    width: MIN_TOUCH_TARGET - 4,
    height: MIN_TOUCH_TARGET - 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    paddingHorizontal: 16,
    paddingVertical: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  heroShadow: {
    elevation: 4,
    shadowColor: '#0C1A12',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  silhouetteWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 100,
    zIndex: 0,
  },
  heroForeground: {
    position: 'relative',
    zIndex: 2,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarPressable: {
    position: 'relative',
  },
  editBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameTxt: {
    fontSize: 18.5,
    lineHeight: 24,
    fontWeight: '800',
  },
  schoolTxt: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  levelPillTxt: {
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '700',
    flexShrink: 1,
  },
  leagueTapWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radius.inner,
    minWidth: 58,
    gap: 2,
  },
  leagueShortTxt: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  xpSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 7,
  },
  xpMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  xpTotalWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  xpTotalTxt: {
    fontWeight: '800',
    fontSize: 13,
  },
  xpNextTxt: {
    fontWeight: '600',
    fontSize: 11.5,
    flexShrink: 1,
    textAlign: 'right',
  },
});
