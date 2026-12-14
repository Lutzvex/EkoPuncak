// DailyCheckInStrip — Unified 7-Day Check-In Rail + Compact Daily XP Target Bar.
// Combines Sen–Min consecutive streak check-in (with Day-7 gold chest milestone reward)
// and single Daily Target XP progress bar so Beranda stays uncluttered without duplicate headers.

import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { getCardShadow, hitSlop, radius, spacing, typography } from '../../theme/tokens';
import AnimatedProgressBar from '../ui/AnimatedProgressBar';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

const DAY_SHORT_3 = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_SHORT_1 = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const DAY_FULL_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const FALLBACK_MON_TO_SUN = [1, 2, 3, 4, 5, 6, 0];

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function resolveDayDow(day, idx) {
  let dow = -1;
  if (typeof day?.dayIndex === 'number' && day.dayIndex >= 0 && day.dayIndex <= 6) {
    dow = day.dayIndex;
  }
  if (dow < 0 && day?.date) {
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
  return dow;
}

function resolveDayMeta(day, idx, ultraNarrow = false) {
  const dow = resolveDayDow(day, idx);
  return {
    dow,
    shortLabel: ultraNarrow ? DAY_SHORT_1[dow] : DAY_SHORT_3[dow],
    fullLabel: DAY_FULL_ID[dow],
  };
}

function TodayPulseRing({ borderColor, reduceMotion }) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(pulse);
    pulse.value = 0;
    if (reduceMotion) return undefined;

    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1050, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 1050, easing: Easing.in(Easing.quad) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + (1 - pulse.value) * 0.45,
    transform: [{ scale: 1 + pulse.value * 0.14 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.todayPulseRing, { borderColor }, animStyle]}
    />
  );
}

export default function DailyCheckInStrip({
  weekCalendar = [],
  streakCount = 0,
  xpToday = 0,
  dailyTarget = 200,
  weeklyMilestoneXp = 250,
  onPressMilestone,
  style,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);
  const { width: winWidth } = useWindowDimensions();

  const ultraNarrow = winWidth < 345;
  const cardShadow = getCardShadow(isDark);

  const days = useMemo(() => {
    const rawList = Array.isArray(weekCalendar) ? weekCalendar.slice(-7) : [];
    if (rawList.length > 0) {
      const byDow = new Map();
      rawList.forEach((item, idx) => {
        const dow = resolveDayDow(item, idx);
        if (!byDow.has(dow)) {
          byDow.set(dow, item);
        }
      });
      // Selalu paksa urutan baku Sen–Min (Senin..Minggu)
      return FALLBACK_MON_TO_SUN.map((dow, i) => {
        const matched = byDow.get(dow);
        if (matched) {
          return {
            ...matched,
            dayIndex: dow,
            label: DAY_SHORT_3[dow],
          };
        }
        return {
          key: `fallback-${dow}-${i}`,
          dayIndex: dow,
          label: DAY_SHORT_3[dow],
          active: false,
          isActive: false,
          isToday: false,
        };
      });
    }
    return FALLBACK_MON_TO_SUN.map((dow, i) => ({
      key: `fallback-${dow}`,
      dayIndex: dow,
      label: DAY_SHORT_3[dow],
      active: false,
      isActive: false,
      isToday: i === 6,
    }));
  }, [weekCalendar]);

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const safeXpToday = Math.max(0, Math.floor(Number(xpToday) || 0));
  const safeDailyTarget = Math.max(1, Math.floor(Number(dailyTarget) || 200));
  const dailyPct = Math.min(100, Math.round((safeXpToday / safeDailyTarget) * 100));
  const goalReached = safeXpToday >= safeDailyTarget;
  const milestoneDone = safeStreak >= 7;

  const ribbonColor = isDark ? 'rgba(132, 204, 22, 0.22)' : 'rgba(88, 204, 2, 0.20)';

  const milestoneText = milestoneDone
    ? `Misi 7 Hari Siap (+${formatNumberId(weeklyMilestoneXp)} XP)`
    : `Hadiah Hari ke-7: +${formatNumberId(weeklyMilestoneXp)} XP`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderBottomColor: theme.cardLip,
        },
        cardShadow,
        style,
      ]}
    >
      {/* Header Row: Title + Milestone Reward Pill */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons
            name={safeStreak > 0 ? 'flame' : 'calendar-outline'}
            size={17}
            color={safeStreak > 0 ? theme.streakFill : theme.muted}
          />
          <T noTranslate numberOfLines={1} style={[typography.h3, styles.titleTxt, { color: theme.text }]}>
            Check-in 7 Hari
          </T>
        </View>

        <Pressable
          onPress={() => {
            triggerHaptic('selection');
            onPressMilestone?.();
          }}
          hitSlop={hitSlop.sm}
          accessibilityRole="button"
          accessibilityLabel={`Buka misi ${milestoneText}`}
          style={({ pressed }) => [
            styles.milestonePill,
            {
              backgroundColor: milestoneDone ? theme.forestSoft : theme.streakSoft,
              borderColor: milestoneDone ? theme.ctaPrimary : theme.streakBorder,
              opacity: pressed ? 0.84 : 1,
            },
          ]}
        >
          <Ionicons
            name={milestoneDone ? 'checkmark-circle' : 'gift'}
            size={12}
            color={milestoneDone ? theme.forestText : theme.streakAccent}
          />
          <T
            noTranslate
            numberOfLines={1}
            style={[
              typography.caption,
              typography.tabularNums,
              styles.milestoneTxt,
              { color: milestoneDone ? theme.forestText : theme.streakAccent },
            ]}
          >
            {milestoneText}
          </T>
        </Pressable>
      </View>

      {/* 7-Day Rail (Sen–Min) */}
      <View style={styles.daysRow}>
        {days.map((day, idx) => {
          const meta = resolveDayMeta(day, idx, ultraNarrow);
          const isToday = Boolean(day?.isToday);
          const isCompleted = Boolean(day?.isActive || day?.active) || (isToday && safeXpToday > 0);
          const isMilestoneDay = idx === days.length - 1;

          const prevDay = idx > 0 ? days[idx - 1] : null;
          const nextDay = idx < days.length - 1 ? days[idx + 1] : null;
          const prevCompleted =
            Boolean(prevDay?.isActive || prevDay?.active) || (Boolean(prevDay?.isToday) && safeXpToday > 0);
          const nextCompleted =
            Boolean(nextDay?.isActive || nextDay?.active) || (Boolean(nextDay?.isToday) && safeXpToday > 0);

          const connectLeft = isCompleted && prevCompleted;
          const connectRight = isCompleted && nextCompleted;

          let circleBg = theme.bgSoft;
          let circleBorder = theme.border;
          let circleBorderWidth = 1.25;

          if (isMilestoneDay) {
            if (isCompleted || milestoneDone) {
              circleBg = theme.streakFill;
              circleBorder = theme.streakFill;
              circleBorderWidth = 1.5;
            } else {
              circleBg = theme.streakSoft;
              circleBorder = theme.streakFill;
              circleBorderWidth = 1.75;
            }
          } else if (isCompleted) {
            circleBg = theme.ctaPrimary;
            circleBorder = theme.ctaPrimary;
            circleBorderWidth = 1.5;
          } else if (isToday) {
            circleBg = theme.surface;
            circleBorder = theme.ctaPrimary;
            circleBorderWidth = 2;
          }

          return (
            <View
              key={day?.key || day?.date || `day-${idx}`}
              style={styles.dayCol}
              accessible
              accessibilityLabel={`${meta.fullLabel}: ${
                isCompleted
                  ? 'selesai'
                  : isToday
                    ? 'hari ini belum selesai'
                    : isMilestoneDay
                      ? 'target hadiah hari ke-7'
                      : 'belum aktif'
              }`}
            >
              <View style={styles.nodeStage}>
                {connectLeft ? (
                  <View
                    pointerEvents="none"
                    style={[styles.ribbonHalf, styles.ribbonLeft, { backgroundColor: ribbonColor }]}
                  />
                ) : null}
                {connectRight ? (
                  <View
                    pointerEvents="none"
                    style={[styles.ribbonHalf, styles.ribbonRight, { backgroundColor: ribbonColor }]}
                  />
                ) : null}

                {isToday && !isCompleted ? (
                  <TodayPulseRing
                    borderColor={theme.ctaPrimary}
                    reduceMotion={effectiveReduceMotion}
                  />
                ) : null}

                <View
                  style={[
                    styles.dayCircle,
                    {
                      backgroundColor: circleBg,
                      borderColor: circleBorder,
                      borderWidth: circleBorderWidth,
                    },
                  ]}
                >
                  {isMilestoneDay ? (
                    <Ionicons
                      name={isCompleted || milestoneDone ? 'gift' : 'gift-outline'}
                      size={16}
                      color={isCompleted || milestoneDone ? theme.onGold : theme.streakAccent}
                    />
                  ) : isCompleted ? (
                    <Ionicons name="checkmark" size={17} color={theme.ctaPrimaryInk} />
                  ) : isToday ? (
                    <View style={[styles.todayCenterDot, { backgroundColor: theme.ctaPrimary }]} />
                  ) : null}
                </View>
              </View>

              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  styles.dayLabel,
                  {
                    color: isToday
                      ? theme.forestText
                      : isMilestoneDay
                        ? theme.streakAccent
                        : isCompleted
                          ? theme.text
                          : theme.muted,
                    fontWeight: isToday || isMilestoneDay ? '800' : isCompleted ? '700' : '600',
                  },
                ]}
              >
                {meta.shortLabel}
              </T>
            </View>
          );
        })}
      </View>

      {/* Hairline Divider + Unified Daily XP Target Bar (single occurrence) */}
      <View style={[styles.divider, { backgroundColor: theme.borderSubtle }]} />

      <View style={styles.targetWrap}>
        <View style={styles.targetHeader}>
          <View style={styles.targetLabelRow}>
            <Ionicons
              name={goalReached ? 'checkmark-circle' : 'locate-outline'}
              size={15}
              color={goalReached ? theme.forestText : theme.muted}
            />
            <T noTranslate style={[typography.caption, styles.targetLabel, { color: theme.textSecondary }]}>
              Target Harian
            </T>
          </View>

          <T
            noTranslate
            style={[
              typography.caption,
              typography.tabularNums,
              styles.targetMetric,
              { color: goalReached ? theme.forestText : theme.text },
            ]}
          >
            {`${formatNumberId(safeXpToday)}/${formatNumberId(safeDailyTarget)} XP · ${dailyPct}%`}
          </T>
        </View>

        <AnimatedProgressBar
          progress={safeXpToday > 0 ? Math.max(8, dailyPct) : 0}
          height={8}
          trackColor={theme.bgSoft}
          fillColor={goalReached ? theme.ctaPrimary : theme.accentLime}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.checkInCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 14,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    minWidth: 0,
  },
  titleTxt: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  milestonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 1,
    maxWidth: '58%',
  },
  milestoneTxt: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  nodeStage: {
    width: '100%',
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ribbonHalf: {
    position: 'absolute',
    top: 10,
    height: 16,
    zIndex: 0,
  },
  ribbonLeft: {
    left: 0,
    right: '50%',
  },
  ribbonRight: {
    left: '50%',
    right: 0,
  },
  todayPulseRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    zIndex: 1,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  todayCenterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dayLabel: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  targetWrap: {
    gap: 7,
  },
  targetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  targetLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  targetLabel: {
    fontWeight: '700',
    fontSize: 12.5,
  },
  targetMetric: {
    fontWeight: '800',
    fontSize: 12.5,
  },
});
