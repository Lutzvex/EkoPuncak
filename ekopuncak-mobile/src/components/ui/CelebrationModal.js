// CelebrationModal — Flagship Peak-End Celebration (Yousician / Duolingo Peak-End).
// Features:
// - 1-3 Accuracy Stars with sequential Reanimated Slam-In (scale 0.2 -> 1.18 -> 1.0, 180 ms stagger)
// - RakaMascot mood="cheering" (squash-and-stretch)
// - Best Combo Badge (🔥 Combo Tertinggi ×N)
// - Calm Summit Gold + Pine confetti particles (auto-static under Reduce Motion)
// - Exactly 1 single `success` haptic + optional soft fanfare SFX (respects mute)
// - RollingNumber for XP earned (tabular-nums) + Clear Next Action CTA (zero dead ends)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { getLeagueForXP, LEAGUE_TIERS } from '../../theme/colors';
import { hitSlop, radius, spacing, typography } from '../../theme/tokens';
import { GENTLE_SPRING, useStarSlamIn } from '../../utils/motion-presets';
import { playExpeditionSfx } from '../../core/expedition-audio';
import AppButton from './AppButton';
import AppCard from './AppCard';
import LottieEffect from './LottieEffect';
import RakaMascot from './RakaMascot';
import RollingNumber from './RollingNumber';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

const CONFETTI_SEEDS = [
  { x: 8, size: 8, delay: 0, drift: -10, tone: 'gold', rect: true },
  { x: 18, size: 6, delay: 120, drift: 9, tone: 'accent', rect: false },
  { x: 30, size: 8, delay: 60, drift: -7, tone: 'sky', rect: true },
  { x: 44, size: 7, delay: 180, drift: 10, tone: 'gold', rect: false },
  { x: 58, size: 8, delay: 90, drift: -8, tone: 'accent', rect: true },
  { x: 72, size: 6, delay: 150, drift: 7, tone: 'gold', rect: false },
  { x: 84, size: 8, delay: 40, drift: -9, tone: 'sky', rect: true },
  { x: 92, size: 6, delay: 200, drift: 6, tone: 'accent', rect: false },
];

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function calcSessionStars(accuracyPct, totalCount) {
  if (totalCount <= 0) return 3;
  if (accuracyPct >= 90) return 3;
  if (accuracyPct >= 70) return 2;
  if (accuracyPct >= 40) return 1;
  return 1;
}

/**
 * Selects 1 ethical, non-monotonous Micro-Reward highlight strictly from real session metrics.
 */
export function selectSessionMicroReward({
  accuracyPct,
  correctCount = 0,
  totalCount = 0,
  durationSec = 0,
  streak = 0,
  streakProtectedNow = false,
  seasonXp = 0,
  xpEarned = 0,
  characterName = 'Luna',
  customHighlight = null,
}) {
  if (customHighlight && customHighlight.label) {
    return customHighlight;
  }

  const acc =
    typeof accuracyPct === 'number'
      ? Math.round(accuracyPct)
      : totalCount > 0
        ? Math.round((correctCount / totalCount) * 100)
        : 0;

  if (totalCount >= 3 && acc >= 100) {
    return {
      icon: 'checkmark-done-circle-outline',
      badge: 'AKURASI SEMPURNA',
      label: `${correctCount}/${totalCount} benar tanpa satu pun keliru — pemahamanmu sangat tajam.`,
    };
  }

  const secPerQ = totalCount > 0 && durationSec > 0 ? durationSec / totalCount : 999;
  if (totalCount >= 3 && acc >= 75 && secPerQ <= 22) {
    return {
      icon: 'flash-outline',
      badge: 'KECEPATAN TAJAM',
      label: `Rata-rata ${Math.max(1, Math.round(secPerQ))} detik/soal dengan akurasi ${acc}%.`,
    };
  }

  if (streakProtectedNow || (streak >= 1 && (totalCount >= 3 || xpEarned >= 20))) {
    return {
      icon: 'flame-outline',
      badge: 'STREAK TERJAGA',
      label:
        streak > 1
          ? `Rentetan ${streak} hari aktif berlanjut — konsistensi kecil tiap hari selalu menang.`
          : `Langkah hari ini terkunci! Satu sesi singkat sudah cukup menjaga ritmemu.`,
    };
  }

  const curLeague = getLeagueForXP(seasonXp);
  const nextLeague = curLeague?.nextId
    ? LEAGUE_TIERS.find((tier) => tier.id === curLeague.nextId)
    : null;
  if (nextLeague && curLeague?.nextMinXP) {
    const remaining = Math.max(0, curLeague.nextMinXP - seasonXp);
    if (remaining > 0 && remaining <= 1200) {
      return {
        icon: 'trophy-outline',
        badge: 'MENUJU LIGA BERIKUTNYA',
        label: `Tinggal ${formatNumberId(remaining)} XP lagi untuk naik ke ${nextLeague.name}.`,
      };
    }
  }

  return {
    icon: 'heart-outline',
    badge: `+BOND DENGAN ${String(characterName || 'Luna').toUpperCase()}`,
    label: `${characterName || 'Luna'} mencatat progres belajarmu hari ini — makin kompak!`,
  };
}

function buildRakaCelebrationCopy({ accuracyPct = 80, kind = 'hots' }) {
  if (kind === 'mountain') {
    return 'Luar biasa! Pos ini berhasil kamu taklukkan — siap lanjut ke puncak berikutnya bareng aku?';
  }
  if (accuracyPct >= 80) {
    return 'Tajam banget! Analisis ekonomimu makin mantap dan terukur!';
  }
  return 'Hebat sudah tuntas sampai akhir! Setiap latihan bikin konsep ekonomimu makin kokoh.';
}

function SlamStar({ index, earned, visible, reduceMotion, theme }) {
  const starStyle = useStarSlamIn(index, earned, visible, reduceMotion);
  const isMiddle = index === 1;
  return (
    <Animated.View style={[styles.starSlot, isMiddle && styles.starMiddleOffset, starStyle]}>
      <Ionicons
        name={earned ? 'star' : 'star-outline'}
        size={isMiddle ? 38 : 30}
        color={earned ? (theme.gold || '#F59E0B') : theme.borderStrong}
      />
    </Animated.View>
  );
}

function ConfettiPiece({ seed, visible, reduceMotion, theme }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(progress);
    if (!visible || reduceMotion) {
      progress.value = 0;
      return undefined;
    }
    progress.value = withDelay(
      seed.delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1900, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 0 })
        ),
        -1,
        false
      )
    );
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion, seed.delay, visible]);

  const animStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const ty = -10 + p * 115;
    const tx = Math.sin(p * Math.PI * 2) * seed.drift;
    const rot = p * 220 * (seed.drift > 0 ? 1 : -1);
    const op = p < 0.12 ? p / 0.12 : p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 0.85;
    return {
      opacity: op,
      transform: [{ translateY: ty }, { translateX: tx }, { rotate: `${rot}deg` }],
    };
  });

  if (reduceMotion) return null;

  const color =
    seed.tone === 'gold'
      ? theme.gold || '#F59E0B'
      : seed.tone === 'sky'
        ? theme.sky || '#0284C7'
        : theme.accent;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        {
          left: `${seed.x}%`,
          width: seed.size,
          height: seed.rect ? seed.size * 1.45 : seed.size,
          borderRadius: seed.rect ? 2 : seed.size / 2,
          backgroundColor: color,
        },
        animStyle,
      ]}
    />
  );
}

export default function CelebrationModal({
  visible = false,
  kind = 'hots', // 'mountain' | 'hots' | 'streak' | 'materi'
  title = 'Sesi Selesai!',
  subtitle = '',
  xpEarned = 0,
  correctCount = 0,
  totalCount = 0,
  accuracyPct,
  maxCombo = 0,
  durationSec = 0,
  streak = 0,
  streakProtectedNow = false,
  seasonXp = 0,
  characterName = 'Luna',
  solunaMessage,
  microReward,
  primaryActionLabel = 'Lanjut Belajar',
  primaryActionIcon = 'arrow-forward',
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  onClose,
  forceDark,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime(forceDark);
  const cardScale = useSharedValue(0.92);
  const cardOpacity = useSharedValue(0);
  const firedForOpenRef = useRef(false);
  const [confettiKey, setConfettiKey] = useState(0);

  // Trigger EXACTLY ONE `success` haptic + optional soft fanfare SFX + Lottie confetti burst per modal open
  useEffect(() => {
    if (!visible) {
      firedForOpenRef.current = false;
      return;
    }

    if (!firedForOpenRef.current) {
      firedForOpenRef.current = true;
      setConfettiKey((prev) => prev + 1);
      triggerHaptic('success');
      try {
        playExpeditionSfx('summit_fanfare').catch?.(() => {});
      } catch (e) {}
    }

    if (reduceMotion) {
      cardScale.value = 1;
      cardOpacity.value = 1;
      return;
    }

    cardScale.value = 0.92;
    cardOpacity.value = 0;
    cardScale.value = withSpring(1, GENTLE_SPRING);
    cardOpacity.value = withTiming(1, { duration: 220 });
  }, [cardOpacity, cardScale, reduceMotion, visible]);

  const sheetAnimStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const computedAccuracy =
    typeof accuracyPct === 'number'
      ? Math.round(accuracyPct)
      : totalCount > 0
        ? Math.round((correctCount / totalCount) * 100)
        : 100;

  const starsEarned = calcSessionStars(computedAccuracy, totalCount);

  const rewardHighlight = useMemo(
    () =>
      selectSessionMicroReward({
        accuracyPct: computedAccuracy,
        correctCount,
        totalCount,
        durationSec,
        streak,
        streakProtectedNow,
        seasonXp,
        xpEarned,
        characterName,
        customHighlight: microReward,
      }),
    [
      characterName,
      computedAccuracy,
      correctCount,
      durationSec,
      microReward,
      seasonXp,
      streak,
      streakProtectedNow,
      totalCount,
      xpEarned,
    ]
  );

  const mascotCopy = useMemo(
    () => solunaMessage || buildRakaCelebrationCopy({ accuracyPct: computedAccuracy, kind }),
    [computedAccuracy, kind, solunaMessage]
  );

  const handleDismiss = () => onClose?.();
  const handlePrimary = () => (onPrimaryAction ? onPrimaryAction() : onClose?.());
  const handleSecondary = () => (onSecondaryAction ? onSecondaryAction() : onClose?.());

  const safeXp = Math.max(0, Math.round(Number(xpEarned) || 0));
  const safeMaxCombo = Math.max(0, Math.floor(Number(maxCombo) || 0));

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <Pressable
          style={styles.backdropDismiss}
          onPress={handleDismiss}
          accessibilityLabel="Tutup selebrasi"
        />

        <Animated.View style={[styles.sheetWrap, sheetAnimStyle]}>
          <AppCard variant="elevated" padding="comfortable" style={styles.card}>
            {/* Full-Card Non-Blocking Lottie Confetti Overlay (auto-disabled under Reduce Motion) */}
            <View style={styles.lottieConfettiLayer} pointerEvents="none">
              <LottieEffect
                name="confetti-celebration"
                active={Boolean(visible)}
                loop={false}
                playKey={confettiKey}
                resizeMode="cover"
                fallback={null}
              />
            </View>

            {/* Subtle Secondary Particle Stage */}
            <View style={styles.particleStage} pointerEvents="none">
              {CONFETTI_SEEDS.map((seed, idx) => (
                <ConfettiPiece
                  key={idx}
                  seed={seed}
                  visible={visible}
                  reduceMotion={reduceMotion}
                  theme={theme}
                />
              ))}
            </View>

            {/* Close button top-right */}
            <Pressable
              onPress={handleDismiss}
              hitSlop={hitSlop.default}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: theme.bgSoft,
                  borderColor: theme.borderSubtle,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Ionicons name="close" size={18} color={theme.muted} />
            </Pressable>

            {/* 1-3 Slam-In Stars + RakaMascot Cheering */}
            <View style={styles.topCenter}>
              <View style={styles.starsRow}>
                {[0, 1, 2].map((sIdx) => (
                  <SlamStar
                    key={sIdx}
                    index={sIdx}
                    earned={sIdx < starsEarned}
                    visible={visible}
                    reduceMotion={reduceMotion}
                    theme={theme}
                  />
                ))}
              </View>

              <RakaMascot mood="cheering" size={96} />

              <T noTranslate style={[typography.h1, styles.title, { color: theme.text }]}>
                {title}
              </T>

              {subtitle ? (
                <T noTranslate style={[typography.bodySmall, styles.subtitle, { color: theme.textSecondary }]}>
                  {subtitle}
                </T>
              ) : null}

              {/* Rolling XP + Best Combo Row */}
              <View style={styles.rewardPillsRow}>
                {safeXp > 0 ? (
                  <View
                    style={[
                      styles.xpPill,
                      {
                        backgroundColor: theme.goldSoft || theme.warningSoft,
                        borderColor: theme.goldBorder || theme.warningBorder,
                      },
                    ]}
                  >
                    <Ionicons name="flash" size={16} color={theme.gold || '#F59E0B'} />
                    <RollingNumber
                      value={safeXp}
                      startFrom={0}
                      prefix="+"
                      suffix=" XP"
                      duration={720}
                      delayMs={120}
                      style={[
                        typography.h3,
                        { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                      ]}
                    />
                  </View>
                ) : null}

                {safeMaxCombo >= 2 ? (
                  <View
                    style={[
                      styles.comboPill,
                      {
                        backgroundColor: theme.accentSoft,
                        borderColor: theme.accentBorder,
                      },
                    ]}
                  >
                    <Ionicons name="flame" size={15} color={theme.accent} />
                    <T
                      noTranslate
                      style={[typography.label, typography.tabularNums, { color: theme.accent, fontWeight: '800' }]}
                    >
                      {`Combo Tertinggi ×${safeMaxCombo}`}
                    </T>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Session Stats Summary */}
            {totalCount > 0 ? (
              <View
                style={[
                  styles.metricsRow,
                  {
                    backgroundColor: theme.bgSoft,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View style={styles.metricCell}>
                  <T noTranslate style={[typography.h3, typography.tabularNums, { color: theme.text }]}>
                    {`${correctCount}/${totalCount}`}
                  </T>
                  <T style={[typography.caption, { color: theme.muted }]}>Benar</T>
                </View>
                <View style={[styles.metricSep, { backgroundColor: theme.border }]} />
                <View style={styles.metricCell}>
                  <T noTranslate style={[typography.h3, typography.tabularNums, { color: theme.accent }]}>
                    {`${computedAccuracy}%`}
                  </T>
                  <T style={[typography.caption, { color: theme.muted }]}>Akurasi</T>
                </View>
                {streak > 0 ? (
                  <>
                    <View style={[styles.metricSep, { backgroundColor: theme.border }]} />
                    <View style={styles.metricCell}>
                      <T
                        noTranslate
                        style={[
                          typography.h3,
                          typography.tabularNums,
                          { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                        ]}
                      >
                        {`${streak} hari`}
                      </T>
                      <T style={[typography.caption, { color: theme.muted }]}>Streak</T>
                    </View>
                  </>
                ) : null}
              </View>
            ) : null}

            {/* Micro-Reward Highlight + Raka Note */}
            <View
              style={[
                styles.rewardBox,
                {
                  backgroundColor: theme.surfaceTinted,
                  borderColor: theme.accentBorder,
                },
              ]}
            >
              <View style={styles.rewardHeader}>
                <Ionicons name={rewardHighlight.icon || 'ribbon-outline'} size={15} color={theme.accent} />
                <T noTranslate style={[typography.caption, styles.rewardBadge, { color: theme.accent }]}>
                  {rewardHighlight.badge}
                </T>
              </View>
              <T noTranslate style={[typography.bodySmall, { color: theme.text }]}>
                {mascotCopy}
              </T>
            </View>

            {/* Clear Next Action CTA (Tactile 3D) */}
            <View style={styles.ctaStack}>
              <AppButton
                title={primaryActionLabel}
                variant="primary"
                fullWidth
                rightIcon={primaryActionIcon}
                noTranslate
                onPress={handlePrimary}
              />
              {secondaryActionLabel ? (
                <AppButton
                  title={secondaryActionLabel}
                  variant="ghost"
                  fullWidth
                  noTranslate
                  onPress={handleSecondary}
                />
              ) : null}
            </View>
          </AppCard>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screen,
  },
  backdropDismiss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheetWrap: {
    width: '100%',
    maxWidth: 420,
  },
  card: {
    position: 'relative',
    overflow: 'hidden',
    gap: spacing.md,
  },
  lottieConfettiLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 3,
  },
  particleStage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  particle: {
    position: 'absolute',
    top: 8,
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.base,
    right: spacing.base,
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  topCenter: {
    alignItems: 'center',
    paddingTop: spacing.xs,
    gap: spacing.xs + 2,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: -4,
  },
  starSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  starMiddleOffset: {
    marginBottom: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  rewardPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.base,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  comboPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricSep: {
    width: 1,
    height: 28,
  },
  rewardBox: {
    padding: spacing.md + 2,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: spacing.xs,
  },
  rewardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  rewardBadge: {
    fontWeight: '800',
    letterSpacing: 0.4,
    fontSize: 11,
  },
  ctaStack: {
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
});
