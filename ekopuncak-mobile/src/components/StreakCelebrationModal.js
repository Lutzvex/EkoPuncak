// Finch-inspired daily streak celebration modal tailored to EkoPuncak's Alpine Pine palette.
// Honors Light & Dark modes (WCAG AA >= 4.5:1), safe-area insets, lazy Lottie with fallback,
// and strict "Kurangi Gerakan" (reduceMotion) compliance.
import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { G, Polygon } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { MIN_TOUCH_TARGET, radius, spacing } from '../theme/tokens';
import { triggerHaptic } from './ui';
import {
  buildWeeklyStreakDays,
  getStreakEncouragementCopy,
  getWibDateKey,
} from '../utils/streakCelebrationHelpers';

const STREAK_LOTTIE_SOURCE = require('../../assets/lottie/streak-celebration.json');

let cachedLottieComponent = undefined;
function getSafeLottieView() {
  if (cachedLottieComponent !== undefined) return cachedLottieComponent;
  try {
    const mod = require('lottie-react-native');
    const resolved = mod && (mod.default || mod.LottieView);
    cachedLottieComponent = resolved || null;
  } catch (e) {
    cachedLottieComponent = null;
  }
  return cachedLottieComponent;
}

class LottieSafeBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {}

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

// 12 radial sunburst rays rendered behind the hero medallion
const SUNBURST_SIZE = 280;
const SUNBURST_CX = SUNBURST_SIZE / 2;
const SUNBURST_CY = SUNBURST_SIZE / 2;
const SUNBURST_RAYS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx * 30 * Math.PI) / 180;
  const halfSpread = (8.5 * Math.PI) / 180;
  const rInner = 42;
  const rOuter = 136;
  const x1 = SUNBURST_CX + rInner * Math.cos(angle - halfSpread * 0.55);
  const y1 = SUNBURST_CY + rInner * Math.sin(angle - halfSpread * 0.55);
  const x2 = SUNBURST_CX + rOuter * Math.cos(angle - halfSpread);
  const y2 = SUNBURST_CY + rOuter * Math.sin(angle - halfSpread);
  const x3 = SUNBURST_CX + rOuter * Math.cos(angle + halfSpread);
  const y3 = SUNBURST_CY + rOuter * Math.sin(angle + halfSpread);
  const x4 = SUNBURST_CX + rInner * Math.cos(angle + halfSpread * 0.55);
  const y4 = SUNBURST_CY + rInner * Math.sin(angle + halfSpread * 0.55);
  return `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)} ${x4.toFixed(1)},${y4.toFixed(1)}`;
});

// Dedicated WCAG AA verified Alpine Pine tokens for Light & Dark celebration views
const MODAL_PALETTE = Object.freeze({
  light: Object.freeze({
    backdrop: '#EAF5ED',
    sunburstRay: '#CEE9D7',
    heroNumber: '#0B2E22',
    heroLabel: '#14533C',
    cardBg: '#FFFFFF',
    cardBorder: '#C7E0CF',
    cardLip: '#B0D2BC',
    dayLabelCompleted: '#144434',
    dayLabelToday: '#065F46',
    dayLabelTarget: '#92400E',
    dayLabelDim: '#4E665B',
    circleDoneBg: '#047857',
    circleDoneIcon: '#FFFFFF',
    todayRingBorder: '#D97706',
    circleTargetBg: '#FEF3C7',
    circleTargetBorder: '#B45309',
    circleTargetIcon: '#B45309',
    circleDimBg: '#E6EFE9',
    circleDimBorder: '#9BB5A6',
    circleDimDot: '#526A5E',
    bodyText: '#1A382D',
    ctaBg: '#047857',
    ctaPressed: '#065F46',
    ctaLip: '#064E3B',
    ctaText: '#FFFFFF',
    fallbackMedallionBg: '#064E3B',
    fallbackMedallionInner: '#047857',
    fallbackFlameColor: '#FBBF24',
  }),
  dark: Object.freeze({
    backdrop: '#0B1713',
    sunburstRay: '#163529',
    heroNumber: '#F1F7F3',
    heroLabel: '#6EE7B7',
    cardBg: '#13231D',
    cardBorder: '#244035',
    cardLip: '#0C1813',
    dayLabelCompleted: '#D2EBE0',
    dayLabelToday: '#6EE7B7',
    dayLabelTarget: '#FCD34D',
    dayLabelDim: '#92ACA0',
    circleDoneBg: '#10B981',
    circleDoneIcon: '#04261B',
    todayRingBorder: '#FBBF24',
    circleTargetBg: '#2B2311',
    circleTargetBorder: '#FBBF24',
    circleTargetIcon: '#FBBF24',
    circleDimBg: '#1B3028',
    circleDimBorder: '#3C5A4E',
    circleDimDot: '#92ACA0',
    bodyText: '#D4E5DC',
    ctaBg: '#34D399',
    ctaPressed: '#10B981',
    ctaLip: '#059669',
    ctaText: '#04261B',
    fallbackMedallionBg: '#064E3B',
    fallbackMedallionInner: '#047857',
    fallbackFlameColor: '#FBBF24',
  }),
});

function getDayStatusAccessibilityText(dayItem) {
  if (dayItem.status === 'today') return `${dayItem.fullLabel}, hari ini selesai`;
  if (dayItem.status === 'completed') return `${dayItem.fullLabel}, selesai`;
  if (dayItem.status === 'next_target') return `${dayItem.fullLabel}, target besok`;
  if (dayItem.status === 'inactive') return `${dayItem.fullLabel}, belum aktif`;
  return `${dayItem.fullLabel}, mendatang`;
}

function StaticFlameFallback({ colors }) {
  return (
    <View
      style={[
        styles.fallbackOuter,
        { backgroundColor: colors.fallbackMedallionBg },
      ]}
      accessible={false}
    >
      <View
        style={[
          styles.fallbackInner,
          { backgroundColor: colors.fallbackMedallionInner },
        ]}
      >
        <Ionicons name="flame" size={62} color={colors.fallbackFlameColor} />
      </View>
    </View>
  );
}

export default function StreakCelebrationModal({
  visible = false,
  streakCount = 1,
  todayWib = null,
  reduceMotion: reduceMotionProp,
  onClose,
}) {
  const { isDark, reduceMotion: themeReduceMotion } = useTheme();
  const insets = useSafeAreaInsets();

  const reduceMotion =
    typeof reduceMotionProp === 'boolean' ? reduceMotionProp : Boolean(themeReduceMotion);
  const colors = isDark ? MODAL_PALETTE.dark : MODAL_PALETTE.light;
  const safeStreak = Math.max(1, Math.floor(Number(streakCount) || 1));
  const resolvedTodayWib = todayWib || getWibDateKey();

  const weeklyDays = useMemo(
    () => buildWeeklyStreakDays({ streakCount: safeStreak, todayWib: resolvedTodayWib }),
    [safeStreak, resolvedTodayWib]
  );
  const encouragementCopy = useMemo(
    () => getStreakEncouragementCopy(safeStreak),
    [safeStreak]
  );

  const [lottieFailed, setLottieFailed] = useState(false);
  const LottieViewComponent = useMemo(() => getSafeLottieView(), []);

  const entranceOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const entranceScale = useRef(new Animated.Value(reduceMotion ? 1 : 0.94)).current;
  const sunburstSpin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return undefined;
    setLottieFailed(false);

    if (reduceMotion) {
      entranceOpacity.setValue(1);
      entranceScale.setValue(1);
      sunburstSpin.setValue(0);
      return undefined;
    }

    entranceOpacity.setValue(0);
    entranceScale.setValue(0.94);
    sunburstSpin.setValue(0);

    const entranceAnim = Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(entranceScale, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    const spinAnim = Animated.loop(
      Animated.timing(sunburstSpin, {
        toValue: 1,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    entranceAnim.start();
    spinAnim.start();

    return () => {
      entranceAnim.stop();
      spinAnim.stop();
    };
  }, [visible, reduceMotion, entranceOpacity, entranceScale, sunburstSpin]);

  const sunburstRotate = sunburstSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleClose = () => {
    if (!reduceMotion) {
      triggerHaptic('selection');
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  if (!visible) return null;

  const canRenderLottie = Boolean(LottieViewComponent && !lottieFailed);
  const topPad = Math.max(insets.top, 20) + 12;
  const bottomPad = Math.max(insets.bottom, 18) + 12;

  return (
    <Modal
      visible={Boolean(visible)}
      transparent={false}
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.screenRoot,
          {
            backgroundColor: colors.backdrop,
            paddingTop: topPad,
            paddingBottom: bottomPad,
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Animated.View
            style={[
              styles.innerColumn,
              {
                opacity: entranceOpacity,
                transform: [{ scale: entranceScale }],
              },
            ]}
          >
            {/* Hero Lottie Medallion + Calm Radial Sunburst */}
            <View style={styles.heroVisualWrap} accessible={false}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.sunburstWrap,
                  reduceMotion ? null : { transform: [{ rotate: sunburstRotate }] },
                ]}
              >
                <Svg width={SUNBURST_SIZE} height={SUNBURST_SIZE} viewBox={`0 0 ${SUNBURST_SIZE} ${SUNBURST_SIZE}`}>
                  <G opacity={0.78}>
                    {SUNBURST_RAYS.map((pts, idx) => (
                      <Polygon
                        key={`ray-${idx}`}
                        points={pts}
                        fill={colors.sunburstRay}
                      />
                    ))}
                  </G>
                </Svg>
              </Animated.View>

              <View style={styles.lottieFrame}>
                {canRenderLottie ? (
                  <LottieSafeBoundary fallback={<StaticFlameFallback colors={colors} />}>
                    <LottieViewComponent
                      source={STREAK_LOTTIE_SOURCE}
                      autoPlay={!reduceMotion}
                      loop={!reduceMotion}
                      progress={reduceMotion ? 1 : undefined}
                      speed={reduceMotion ? 0 : 0.85}
                      resizeMode="contain"
                      style={styles.lottieCanvas}
                      onAnimationFailure={() => setLottieFailed(true)}
                    />
                  </LottieSafeBoundary>
                ) : (
                  <StaticFlameFallback colors={colors} />
                )}
              </View>
            </View>

            {/* Primary Streak Number + Label */}
            <View
              style={styles.countBlock}
              accessible
              accessibilityRole="header"
              accessibilityLabel={`${safeStreak} hari beruntun`}
            >
              <Text
                style={[styles.streakCountText, { color: colors.heroNumber }]}
                allowFontScaling
                maxFontSizeMultiplier={1.4}
              >
                {safeStreak}
              </Text>
              <Text
                style={[styles.streakUnitLabel, { color: colors.heroLabel }]}
                allowFontScaling
                maxFontSizeMultiplier={1.35}
              >
                HARI BERUNTUN
              </Text>
            </View>

            {/* 7-Day Horizontal Pill Card (Senin - Minggu) */}
            <View
              style={[
                styles.weekCard,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.cardBorder,
                  borderBottomColor: colors.cardLip,
                },
              ]}
              accessibilityLabel="Ringkasan streak mingguan dari Senin sampai Minggu"
            >
              {weeklyDays.map((day) => {
                const isDone = day.status === 'completed' || day.status === 'today';
                const isToday = day.status === 'today';
                const isTarget = day.status === 'next_target';

                const labelColor = isToday
                  ? colors.dayLabelToday
                  : isDone
                    ? colors.dayLabelCompleted
                    : isTarget
                      ? colors.dayLabelTarget
                      : colors.dayLabelDim;

                return (
                  <View
                    key={day.key}
                    style={styles.dayCol}
                    accessible
                    accessibilityLabel={getDayStatusAccessibilityText(day)}
                  >
                    <Text
                      style={[
                        styles.dayLabel,
                        { color: labelColor, fontWeight: isToday ? '800' : '700' },
                      ]}
                      allowFontScaling
                      maxFontSizeMultiplier={1.25}
                      numberOfLines={1}
                    >
                      {day.label}
                    </Text>

                    <View
                      style={[
                        styles.dayBadgeOuter,
                        isToday && {
                          borderColor: colors.todayRingBorder,
                          borderWidth: 2,
                        },
                      ]}
                    >
                      {isDone ? (
                        <View
                          style={[
                            styles.dayCircle,
                            { backgroundColor: colors.circleDoneBg },
                          ]}
                        >
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={colors.circleDoneIcon}
                          />
                        </View>
                      ) : isTarget ? (
                        <View
                          style={[
                            styles.dayCircle,
                            styles.dayCircleDashed,
                            {
                              backgroundColor: colors.circleTargetBg,
                              borderColor: colors.circleTargetBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="sparkles"
                            size={13}
                            color={colors.circleTargetIcon}
                          />
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.dayCircle,
                            {
                              backgroundColor: colors.circleDimBg,
                              borderColor: colors.circleDimBorder,
                              borderWidth: 1,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.dayInactiveDot,
                              { backgroundColor: colors.circleDimDot },
                            ]}
                          />
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Warm Encouragement Copy */}
            <Text
              style={[styles.encouragementText, { color: colors.bodyText }]}
              allowFontScaling
              maxFontSizeMultiplier={1.4}
            >
              {encouragementCopy}
            </Text>
          </Animated.View>
        </ScrollView>

        {/* Full-Width Pill CTA respecting Safe Area bottom */}
        <View style={styles.footerWrap}>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Lanjut belajar"
            style={({ pressed }) => [
              styles.ctaButton,
              {
                backgroundColor: pressed ? colors.ctaPressed : colors.ctaBg,
                borderBottomColor: colors.ctaLip,
                borderBottomWidth: pressed ? 1 : 4,
                transform: [{ translateY: pressed ? 2 : 0 }],
              },
            ]}
          >
            <Text
              style={[styles.ctaLabel, { color: colors.ctaText }]}
              allowFontScaling
              maxFontSizeMultiplier={1.3}
            >
              Lanjut!
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.base,
  },
  innerColumn: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  heroVisualWrap: {
    width: SUNBURST_SIZE,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  sunburstWrap: {
    position: 'absolute',
    width: SUNBURST_SIZE,
    height: SUNBURST_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottieFrame: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottieCanvas: {
    width: 176,
    height: 176,
  },
  fallbackOuter: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackInner: {
    width: 114,
    height: 114,
    borderRadius: 57,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBlock: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  streakCountText: {
    fontSize: 56,
    lineHeight: 62,
    fontWeight: '900',
    letterSpacing: -1,
  },
  streakUnitLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginTop: 2,
  },
  weekCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    marginBottom: spacing.lg,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  dayLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
  dayBadgeOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleDashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  dayInactiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  encouragementText: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  footerWrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingTop: spacing.sm,
  },
  ctaButton: {
    width: '100%',
    minHeight: Math.max(52, MIN_TOUCH_TARGET),
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  ctaLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
