// WeeklyActivityBarChart — Pure RN + Reanimated 60 FPS Activity Bar Chart (zero external chart libs).
// Supports Minggu (7 bars: Sen-Min) and Bulan (4 bars: M1-M4) derived strictly from live SyncStateContext data.
// Physics: staggered 40ms spring growth (damping 16, stiffness 220, mass 0.85), interactive bar tooltip + selection haptic,
// instant snap with zero animation when reduceMotion is enabled.

import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { getCardShadow, hitSlop, radius, spacing, typography } from '../../theme/tokens';
import RollingNumber from '../ui/RollingNumber';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

const CHART_HEIGHT = 156;
const MAX_BAR_HEIGHT = 112;
const STUB_HEIGHT = 6;
const MIN_ACTIVE_HEIGHT = 20;

const BAR_SPRING = Object.freeze({
  damping: 16,
  stiffness: 220,
  mass: 0.85,
});

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function AnimatedBarColumn({
  item,
  index,
  barWidth,
  targetHeight,
  barColor,
  isSelected,
  isDark,
  theme,
  reduceMotion,
  onSelect,
}) {
  const animHeight = useSharedValue(reduceMotion ? targetHeight : STUB_HEIGHT);

  useEffect(() => {
    cancelAnimation(animHeight);
    if (reduceMotion) {
      animHeight.value = targetHeight;
      return undefined;
    }
    animHeight.value = withDelay(
      Math.min(280, index * 40),
      withSpring(targetHeight, BAR_SPRING)
    );
    return () => cancelAnimation(animHeight);
  }, [animHeight, index, reduceMotion, targetHeight]);

  const barStyle = useAnimatedStyle(() => ({
    height: animHeight.value,
  }));

  const tooltipText = item.hasExactXp
    ? `${formatNumberId(item.xp)} XP`
    : item.isActive
      ? item.activeDays > 1
        ? `${item.activeDays} hari`
        : 'Aktif'
      : '0 XP';

  return (
    <Pressable
      onPress={() => {
        triggerHaptic('selection');
        onSelect(index);
      }}
      hitSlop={hitSlop.sm}
      accessibilityRole="button"
      accessibilityLabel={`${item.fullLabel}: ${
        item.hasExactXp
          ? `${item.xp} XP`
          : item.isActive
            ? 'hari aktif belajar'
            : 'belum ada aktivitas'
      }`}
      accessibilityState={{ selected: isSelected }}
      style={styles.barCol}
    >
      {/* Floating precision tooltip above selected bar */}
      <View style={styles.tooltipSlot}>
        {isSelected ? (
          <View
            style={[
              styles.tooltipBubble,
              {
                backgroundColor: isDark ? theme.surfaceElevated : theme.heroBg,
                borderColor: isDark ? theme.heroBorder : theme.heroBg,
              },
            ]}
          >
            <T
              noTranslate
              numberOfLines={1}
              style={[
                typography.tabularNums,
                styles.tooltipTxt,
                { color: theme.heroText },
              ]}
            >
              {tooltipText}
            </T>
          </View>
        ) : null}
      </View>

      {/* Bar anchored to bottom baseline */}
      <View style={styles.barTrackArea}>
        <Animated.View
          style={[
            styles.barRect,
            {
              width: barWidth,
              backgroundColor: barColor,
              borderColor: isSelected ? theme.text : 'transparent',
              borderWidth: isSelected ? 1.5 : 0,
            },
            barStyle,
          ]}
        />
      </View>

      <T
        noTranslate
        numberOfLines={1}
        style={[
          typography.caption,
          styles.axisLabel,
          {
            color: isSelected || item.isToday ? theme.text : theme.muted,
            fontWeight: isSelected || item.isToday ? '800' : '600',
          },
        ]}
      >
        {item.label}
      </T>
    </Pressable>
  );
}

export default function WeeklyActivityBarChart({
  activityData,
  style,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const [period, setPeriod] = useState('week'); // 'week' | 'month'
  const [selectedIdx, setSelectedIdx] = useState(null);

  const currentSeries = useMemo(() => {
    const fallback = {
      bars: [],
      totalXp: 0,
      activeDays: 0,
      trend: { label: 'Mulai hari ini', tone: 'muted', hasDelta: false },
    };
    if (!activityData) return fallback;
    return period === 'month' ? (activityData.month || fallback) : (activityData.week || fallback);
  }, [activityData, period]);

  const bars = currentSeries.bars || [];

  // Auto-select peak active bar or today when switching period
  useEffect(() => {
    if (!bars.length) {
      setSelectedIdx(null);
      return;
    }
    let bestIdx = -1;
    let bestVal = 0;
    bars.forEach((b, i) => {
      if (b.xp > bestVal) {
        bestVal = b.xp;
        bestIdx = i;
      }
    });
    if (bestIdx >= 0) {
      setSelectedIdx(bestIdx);
      return;
    }
    const todayIdx = bars.findIndex((b) => b.isToday);
    setSelectedIdx(todayIdx >= 0 ? todayIdx : bars.length - 1);
  }, [bars, period]);

  const maxXp = useMemo(
    () => bars.reduce((mx, b) => Math.max(mx, Number(b.xp) || 0), 0),
    [bars]
  );
  const maxActiveDays = useMemo(
    () => bars.reduce((mx, b) => Math.max(mx, Number(b.activeDays) || 0), 0),
    [bars]
  );

  const peakIdx = useMemo(() => {
    let idx = -1;
    let val = 0;
    bars.forEach((b, i) => {
      const score = maxXp > 0 ? b.xp : b.activeDays;
      if (score > val) {
        val = score;
        idx = i;
      }
    });
    return idx;
  }, [bars, maxXp]);

  const hasAnyActivity = currentSeries.totalXp > 0 || currentSeries.activeDays > 0;
  const barWidth = period === 'month' ? 38 : 24;
  const cardShadow = getCardShadow(isDark);

  const activePrimaryColor = isDark ? theme.accentLime : theme.ctaPrimary;
  const activeMidColor = isDark ? '#366828' : '#A3E635';
  const stubColor = isDark ? '#1E3028' : '#E2EAE4';
  const gridStroke = isDark ? '#22362D' : '#E2EAE4';

  const handleTogglePeriod = (nextPeriod) => {
    if (nextPeriod === period) return;
    triggerHaptic('selection');
    setPeriod(nextPeriod);
  };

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
      {/* Header Row: Title + Total XP + Trend Badge | Minggu/Bulan Segmented Pill */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <T noTranslate style={[typography.h3, styles.titleTxt, { color: theme.text }]}>
            Aktivitas Belajar
          </T>
          <View style={styles.kpiRow}>
            {currentSeries.totalXp > 0 ? (
              <RollingNumber
                value={currentSeries.totalXp}
                suffix=" XP"
                duration={520}
                style={[typography.h1, styles.totalXpTxt, { color: theme.text }]}
              />
            ) : (
              <T
                noTranslate
                style={[typography.h2, typography.tabularNums, styles.totalXpTxt, { color: theme.text }]}
              >
                {currentSeries.activeDays > 0
                  ? `${currentSeries.activeDays} hari aktif`
                  : '0 XP'}
              </T>
            )}

            <View
              style={[
                styles.trendPill,
                {
                  backgroundColor:
                    currentSeries.trend?.tone === 'positive'
                      ? theme.forestSoft
                      : theme.bgSoft,
                },
              ]}
            >
              {currentSeries.trend?.hasDelta ? (
                <Ionicons
                  name={
                    String(currentSeries.trend.label).startsWith('-')
                      ? 'trending-down'
                      : 'trending-up'
                  }
                  size={12}
                  color={
                    currentSeries.trend.tone === 'positive'
                      ? theme.forestInkSoft
                      : theme.muted
                  }
                />
              ) : null}
              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  typography.tabularNums,
                  styles.trendTxt,
                  {
                    color:
                      currentSeries.trend?.tone === 'positive'
                        ? theme.forestInkSoft
                        : theme.muted,
                  },
                ]}
              >
                {currentSeries.trend?.label || 'Mulai hari ini'}
              </T>
            </View>
          </View>
        </View>

        {/* Segmented Pill Toggle: Minggu | Bulan */}
        <View
          style={[
            styles.segTrack,
            { backgroundColor: theme.bgSoft, borderColor: theme.border },
          ]}
          accessibilityRole="tablist"
        >
          {[
            { id: 'week', label: 'Minggu' },
            { id: 'month', label: 'Bulan' },
          ].map((opt) => {
            const active = period === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => handleTogglePeriod(opt.id)}
                hitSlop={hitSlop.sm}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Tampilkan grafik mode ${opt.label}`}
                style={[
                  styles.segBtn,
                  active && {
                    backgroundColor: isDark ? theme.heroBg : theme.surface,
                    borderColor: isDark ? theme.heroBorder : theme.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <T
                  noTranslate
                  numberOfLines={1}
                  style={[
                    styles.segTxt,
                    {
                      color: active ? (isDark ? theme.accentLime : theme.text) : theme.muted,
                      fontWeight: active ? '800' : '600',
                    },
                  ]}
                >
                  {opt.label}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Chart Canvas (height: 156dp) */}
      <View style={styles.chartStage}>
        {/* Horizontal Dashed Grid Lines (react-native-svg) */}
        <View style={styles.gridLayer} pointerEvents="none">
          <Svg width="100%" height={MAX_BAR_HEIGHT} viewBox={`0 0 320 ${MAX_BAR_HEIGHT}`} preserveAspectRatio="none">
            {[0.25, 0.55, 0.85].map((ratio) => {
              const y = Math.round(MAX_BAR_HEIGHT * ratio);
              return (
                <Line
                  key={ratio}
                  x1="0"
                  y1={y}
                  x2="320"
                  y2={y}
                  stroke={gridStroke}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}
            <Line
              x1="0"
              y1={MAX_BAR_HEIGHT - 1}
              x2="320"
              y2={MAX_BAR_HEIGHT - 1}
              stroke={gridStroke}
              strokeWidth="1"
            />
          </Svg>
        </View>

        {/* Animated Bars Row */}
        <View style={styles.barsRow}>
          {bars.map((item, idx) => {
            let targetHeight = STUB_HEIGHT;
            if (maxXp > 0 && item.xp > 0) {
              targetHeight = Math.max(
                MIN_ACTIVE_HEIGHT,
                Math.round((item.xp / maxXp) * (MAX_BAR_HEIGHT - 4))
              );
            } else if (item.isActive) {
              const ratio = maxActiveDays > 0 ? item.activeDays / maxActiveDays : 0.45;
              targetHeight = Math.max(
                MIN_ACTIVE_HEIGHT,
                Math.round(ratio * (MAX_BAR_HEIGHT * 0.65))
              );
            }

            const isPeakOrFocus =
              item.isActive && (idx === peakIdx || idx === selectedIdx || item.isToday);
            const barColor = !item.isActive
              ? stubColor
              : isPeakOrFocus
                ? activePrimaryColor
                : activeMidColor;

            return (
              <AnimatedBarColumn
                key={`${period}-${item.key}`}
                item={item}
                index={idx}
                barWidth={barWidth}
                targetHeight={targetHeight}
                barColor={barColor}
                isSelected={selectedIdx === idx}
                isDark={isDark}
                theme={theme}
                reduceMotion={effectiveReduceMotion}
                onSelect={setSelectedIdx}
              />
            );
          })}
        </View>
      </View>

      {/* Honest Footer Caption / Empty State Hint */}
      <View style={styles.footerRow}>
        <Ionicons
          name={hasAnyActivity ? 'information-circle-outline' : 'trail-sign-outline'}
          size={14}
          color={theme.muted}
        />
        <T noTranslate numberOfLines={2} style={[typography.caption, styles.footerTxt, { color: theme.muted }]}>
          {hasAnyActivity
            ? selectedIdx !== null && bars[selectedIdx]
              ? `${bars[selectedIdx].fullLabel}: ${
                  bars[selectedIdx].hasExactXp
                    ? `${formatNumberId(bars[selectedIdx].xp)} XP tercatat`
                    : bars[selectedIdx].isActive
                      ? `${bars[selectedIdx].activeDays} hari aktif belajar`
                      : 'belum ada aktivitas'
                }`
              : `${currentSeries.activeDays} hari aktif tercatat pada periode ini`
            : 'Belum ada aktivitas tercatat di periode ini. Selesaikan 1 latihan atau pos gunung untuk memulai.'}
        </T>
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  titleTxt: {
    fontSize: 15,
    fontWeight: '800',
  },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  totalXpTxt: {
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  trendTxt: {
    fontSize: 11,
    fontWeight: '700',
  },
  segTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    padding: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  segBtn: {
    height: 26,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segTxt: {
    fontSize: 11.5,
  },
  chartStage: {
    height: CHART_HEIGHT,
    position: 'relative',
    marginTop: 4,
  },
  gridLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 24,
    height: MAX_BAR_HEIGHT,
    zIndex: 0,
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  barCol: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tooltipSlot: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipBubble: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 7,
    borderWidth: 1,
  },
  tooltipTxt: {
    fontSize: 10,
    fontWeight: '800',
  },
  barTrackArea: {
    height: MAX_BAR_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barRect: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  axisLabel: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 14,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  footerTxt: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
  },
});
