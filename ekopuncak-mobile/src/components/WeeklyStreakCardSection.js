// WeeklyStreakCardSection — Clean Hybrid 7-Day Activity & Streak Module for DashboardScreen.
// Visual states:
// 1. Extinguished (`streak === 0`): Ash-gray muted flame + neutral "0 hari" + gentle nudge to ignite.
// 2. At-Risk (`streak > 0 && !isTodayDone`): Soft amber flame with gentle border glow + "Jaga hari ini" chip.
// 3. Lit (`streak > 0 && isTodayDone`): Vibrant orange-gold flame (Lottie + 60 FPS Reanimated glow/flicker).
// 7-Day Strip:
// - Completed days: solid warm orange circles with crisp white check/flame icon.
// - Consecutive completed runs (>= 2 adjacent days): connected seamlessly by a soft translucent orange ribbon.
// - Today (incomplete): warm amber/orange outlined circle with subtle pulsing cue.
// - Transition (incomplete -> complete today): snappy Reanimated spring pop on header flame & today circle.
// 100% Reduce Motion & Reanimated 4.x compliant (zero render-body .value access, zero BlurView).

import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import { LottieEffect, RollingNumber, useUiRuntime } from './ui';
import { radius, spacing, typography } from '../theme/tokens';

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

export default function WeeklyStreakCardSection({
  weekCalendar = [],
  streakCount = 0,
  xpToday = 0,
  ultraNarrow = false,
  statsRollingPaused = false,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const days = useMemo(() => {
    if (Array.isArray(weekCalendar) && weekCalendar.length > 0) {
      return weekCalendar;
    }
    return FALLBACK_MON_TO_SUN.map((dow, i) => ({
      key: `d-${dow}`,
      label: DAY_SHORT_3[dow],
      active: false,
      isToday: i === 6,
    }));
  }, [weekCalendar]);

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const todayEntry = useMemo(() => days.find((d) => Boolean(d?.isToday)) || null, [days]);
  const isTodayDone = Boolean(todayEntry?.active || Number(xpToday) > 0);

  // 'extinguished' | 'at_risk' | 'lit'
  const flameState =
    safeStreak <= 0
      ? 'extinguished'
      : isTodayDone
        ? 'lit'
        : 'at_risk';

  // 60 FPS Reanimated shared values (never read .value in render body)
  const flameFlickerScale = useSharedValue(1);
  const flameGlowOpacity = useSharedValue(0.5);
  const todayPulseScale = useSharedValue(1);
  const todayPulseOpacity = useSharedValue(0);
  const ignitePopScale = useSharedValue(1);

  const prevTodayDoneRef = useRef(isTodayDone);

  // Subtle flame glow/flicker when lit, soft breathe when at-risk, completely still when extinguished or reduceMotion
  useEffect(() => {
    cancelAnimation(flameFlickerScale);
    cancelAnimation(flameGlowOpacity);

    if (effectiveReduceMotion || flameState === 'extinguished') {
      flameFlickerScale.value = 1;
      flameGlowOpacity.value = flameState === 'lit' ? 0.5 : flameState === 'at_risk' ? 0.35 : 0;
      return undefined;
    }

    if (flameState === 'lit') {
      flameFlickerScale.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 760, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.97, { duration: 640, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.04, { duration: 540, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 620, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      flameGlowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.85, { duration: 760, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.38, { duration: 680, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      // at_risk: gentle, calm breathing aura
      flameFlickerScale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 1100, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      flameGlowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.55, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.2, { duration: 1100, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    }

    return () => {
      cancelAnimation(flameFlickerScale);
      cancelAnimation(flameGlowOpacity);
    };
  }, [effectiveReduceMotion, flameFlickerScale, flameGlowOpacity, flameState]);

  // Subtle pulse cue on Today's circle when today is NOT completed yet
  useEffect(() => {
    cancelAnimation(todayPulseScale);
    cancelAnimation(todayPulseOpacity);

    if (effectiveReduceMotion || isTodayDone) {
      todayPulseScale.value = 1;
      todayPulseOpacity.value = 0;
      return undefined;
    }

    todayPulseScale.value = withRepeat(
      withSequence(
        withTiming(1.22, { duration: 1050, easing: Easing.out(Easing.quad) }),
        withTiming(1.0, { duration: 1050, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    todayPulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.12, { duration: 1050, easing: Easing.out(Easing.quad) }),
        withTiming(0.56, { duration: 1050, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(todayPulseScale);
      cancelAnimation(todayPulseOpacity);
    };
  }, [effectiveReduceMotion, isTodayDone, todayPulseOpacity, todayPulseScale]);

  // Celebratory spring pop when today transitions from incomplete -> complete
  useEffect(() => {
    const wasDone = prevTodayDoneRef.current;
    prevTodayDoneRef.current = isTodayDone;

    if (!wasDone && isTodayDone && !effectiveReduceMotion) {
      cancelAnimation(ignitePopScale);
      ignitePopScale.value = withSequence(
        withSpring(1.26, { damping: 10, stiffness: 320, mass: 0.65 }),
        withSpring(1.0, { damping: 13, stiffness: 260, mass: 0.75 })
      );
    }
  }, [effectiveReduceMotion, ignitePopScale, isTodayDone]);

  const flameIconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameFlickerScale.value * ignitePopScale.value }],
  }));

  const flameGlowAnimStyle = useAnimatedStyle(() => ({
    opacity: flameGlowOpacity.value,
  }));

  const todayPulseRingStyle = useAnimatedStyle(() => ({
    opacity: todayPulseOpacity.value,
    transform: [{ scale: todayPulseScale.value }],
  }));

  const todayIgnitePopStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ignitePopScale.value }],
  }));

  // Theme-aware color tokens for the 3 streak states
  const badgeColors = useMemo(() => {
    if (flameState === 'lit') {
      return {
        pillBg: isDark ? 'rgba(249, 115, 22, 0.18)' : '#FFF7ED',
        pillBorder: isDark ? 'rgba(251, 146, 60, 0.48)' : '#FDBA74',
        flameColor: '#F97316',
        glowBg: isDark ? 'rgba(251, 146, 60, 0.36)' : 'rgba(249, 115, 22, 0.24)',
        countColor: isDark ? '#FDBA74' : '#C2410C',
        statusText: 'Menyala',
        statusBg: isDark ? 'rgba(249, 115, 22, 0.24)' : '#FFEDD5',
        statusColor: isDark ? '#FED7AA' : '#C2410C',
        subHint: null,
      };
    }
    if (flameState === 'at_risk') {
      return {
        pillBg: isDark ? 'rgba(245, 158, 11, 0.13)' : '#FFFBEB',
        pillBorder: isDark ? 'rgba(251, 191, 36, 0.38)' : '#FCD34D',
        flameColor: isDark ? '#FBBF24' : '#F59E0B',
        glowBg: isDark ? 'rgba(251, 191, 36, 0.26)' : 'rgba(245, 158, 11, 0.2)',
        countColor: isDark ? '#FDE68A' : '#B45309',
        statusText: 'Jaga hari ini',
        statusBg: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7',
        statusColor: isDark ? '#FDE68A' : '#B45309',
        subHint: null,
      };
    }
    // extinguished (streak === 0)
    return {
      pillBg: isDark ? 'rgba(148, 163, 184, 0.11)' : '#F1F5F9',
      pillBorder: isDark ? 'rgba(148, 163, 184, 0.24)' : '#E2E8F0',
      flameColor: isDark ? '#64748B' : '#94A3B8',
      glowBg: 'transparent',
      countColor: isDark ? '#94A3B8' : '#64748B',
      statusText: null,
      statusBg: 'transparent',
      statusColor: 'transparent',
      subHint: 'Latihan hari ini untuk menyalakan api streak',
    };
  }, [flameState, isDark]);

  // Ribbon & day circle tokens (Light & Dark calibrated)
  const ribbonBg = isDark ? 'rgba(249, 115, 22, 0.24)' : 'rgba(251, 146, 60, 0.2)';
  const completedFill = '#F97316';
  const completedBorder = isDark ? '#FDBA74' : '#EA580C';
  const todayOutlineBorder = isDark ? '#FBBF24' : '#F59E0B';
  const todayOutlineBg = isDark ? 'rgba(245, 158, 11, 0.14)' : '#FFFBEB';
  const emptyBg = isDark ? 'rgba(148, 163, 184, 0.1)' : '#F1F5F9';
  const emptyBorder = isDark ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0';

  return (
    <View>
      {/* Header Row: Title + Flame Status Badge */}
      <View style={styles.weekHeader}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <T style={[typography.label, { color: theme.text }]}>Aktivitas 7 Hari</T>
          {badgeColors.subHint ? (
            <T
              noTranslate
              numberOfLines={1}
              style={[typography.caption, { fontSize: 11, color: theme.muted }]}
            >
              {badgeColors.subHint}
            </T>
          ) : null}
        </View>

        <View
          style={[
            styles.weekStreakPill,
            {
              backgroundColor: badgeColors.pillBg,
              borderColor: badgeColors.pillBorder,
            },
          ]}
          accessible
          accessibilityLabel={`Streak ${safeStreak} hari${flameState === 'lit' ? ', api menyala' : flameState === 'at_risk' ? ', perlu dijaga hari ini' : ', api belum menyala'}`}
        >
          {/* Flame Emblem with Glow Aura (Extinguished / At-Risk / Lit) */}
          <View style={styles.flameStage}>
            {flameState !== 'extinguished' ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.flameGlowAura,
                  { backgroundColor: badgeColors.glowBg },
                  flameGlowAnimStyle,
                ]}
              />
            ) : null}

            <Animated.View style={[styles.flameIconCenter, flameIconAnimStyle]}>
              {flameState === 'lit' ? (
                <LottieEffect
                  name="streak-flame"
                  size={20}
                  loop
                  fallback={<Ionicons name="flame" size={16} color={badgeColors.flameColor} />}
                />
              ) : flameState === 'at_risk' ? (
                <Ionicons name="flame" size={15.5} color={badgeColors.flameColor} />
              ) : (
                <Ionicons name="flame-outline" size={15.5} color={badgeColors.flameColor} />
              )}
            </Animated.View>
          </View>

          <RollingNumber
            value={safeStreak}
            suffix=" hari"
            paused={statsRollingPaused}
            delayMs={200}
            style={[
              typography.caption,
              typography.tabularNums,
              styles.streakCountTxt,
              { color: badgeColors.countColor },
            ]}
          />

          {badgeColors.statusText ? (
            <View style={[styles.statusMiniTag, { backgroundColor: badgeColors.statusBg }]}>
              <T
                noTranslate
                numberOfLines={1}
                style={[styles.statusMiniTxt, { color: badgeColors.statusColor }]}
              >
                {badgeColors.statusText}
              </T>
            </View>
          ) : null}
        </View>
      </View>

      {/* 7-Day Strip (Min-Sab) with Seamless Connected Streak Capsule for Consecutive Days */}
      <View style={styles.weekDotsRow}>
        {days.map((day, idx) => {
          const isToday = Boolean(day?.isToday);
          const isActive = Boolean(day?.active || (isToday && isTodayDone));
          const prevDay = idx > 0 ? days[idx - 1] : null;
          const nextDay = idx < days.length - 1 ? days[idx + 1] : null;
          const prevActive = Boolean(prevDay && (prevDay.active || (prevDay.isToday && isTodayDone)));
          const nextActive = Boolean(nextDay && (nextDay.active || (nextDay.isToday && isTodayDone)));
          const connectLeft = isActive && prevActive;
          const connectRight = isActive && nextActive;

          const { shortLabel, fullLabel } = resolveWeekDayMeta(day, idx, ultraNarrow);

          return (
            <View
              key={day.date || day.key || idx}
              style={styles.weekDayCol}
              accessible
              accessibilityLabel={`${fullLabel}${isActive ? ', tuntas' : ''}${isToday ? ', hari ini' : ''}`}
            >
              {/* Circle + Connected Ribbon Stage */}
              <View style={styles.dayCircleStage}>
                {/* Left-half streak connector ribbon */}
                {connectLeft ? (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.streakRibbonHalf,
                      styles.streakRibbonLeft,
                      { backgroundColor: ribbonBg },
                    ]}
                  />
                ) : null}

                {/* Right-half streak connector ribbon */}
                {connectRight ? (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.streakRibbonHalf,
                      styles.streakRibbonRight,
                      { backgroundColor: ribbonBg },
                    ]}
                  />
                ) : null}

                {/* Pulsing Cue Ring for Incomplete Today */}
                {isToday && !isActive ? (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.todayPulseRing,
                      {
                        borderColor: todayOutlineBorder,
                        backgroundColor: isDark
                          ? 'rgba(251, 191, 36, 0.16)'
                          : 'rgba(245, 158, 11, 0.18)',
                      },
                      todayPulseRingStyle,
                    ]}
                  />
                ) : null}

                {/* Day Circle */}
                <Animated.View
                  style={[
                    styles.weekDot,
                    isActive
                      ? {
                          backgroundColor: isToday ? completedFill : '#FB923C',
                          borderColor: completedBorder,
                          borderWidth: isToday ? 1.5 : 1,
                        }
                      : isToday
                        ? {
                            backgroundColor: todayOutlineBg,
                            borderColor: todayOutlineBorder,
                            borderWidth: 2,
                          }
                        : {
                            backgroundColor: emptyBg,
                            borderColor: emptyBorder,
                            borderWidth: 1,
                          },
                    isToday && isActive ? todayIgnitePopStyle : null,
                  ]}
                >
                  {isActive ? (
                    <Ionicons
                      name={isToday ? 'flame' : 'checkmark'}
                      size={isToday ? 15 : 16}
                      color="#FFFFFF"
                    />
                  ) : isToday ? (
                    <View
                      style={[
                        styles.todayInnerDot,
                        { backgroundColor: todayOutlineBorder },
                      ]}
                    />
                  ) : null}
                </Animated.View>
              </View>

              {/* Day Label */}
              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  {
                    fontSize: 11,
                    color: isToday
                      ? isActive
                        ? isDark
                          ? '#FDBA74'
                          : '#C2410C'
                        : theme.text
                      : isActive
                        ? isDark
                          ? '#FED7AA'
                          : '#9A3412'
                        : theme.muted,
                    fontWeight: isToday ? '800' : isActive ? '700' : '600',
                  },
                ]}
              >
                {shortLabel}
              </T>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  weekStreakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  flameStage: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  flameGlowAura: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  flameIconCenter: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakCountTxt: {
    fontWeight: '800',
  },
  statusMiniTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  statusMiniTxt: {
    fontSize: 10,
    fontWeight: '800',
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
  dayCircleStage: {
    width: '100%',
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  streakRibbonHalf: {
    position: 'absolute',
    top: 6,
    height: 22,
    zIndex: 0,
  },
  streakRibbonLeft: {
    left: 0,
    right: '50%',
  },
  streakRibbonRight: {
    left: '50%',
    right: 0,
  },
  todayPulseRing: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    zIndex: 1,
  },
  weekDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  todayInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
