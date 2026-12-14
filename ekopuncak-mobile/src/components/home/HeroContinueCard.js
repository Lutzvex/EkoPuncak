// HeroContinueCard — Single Deep-Pine Dark Focal Anchor for EkoPuncak Beranda.
// Specs from ekopuncak-mobile/DESIGN-expo.md:
// - Surface #14281D, border 1.5dp (#244732 Light / #2E5C41 Dark), radius 24dp, solid lip 4dp (#0C1A12).
// - Subtle alpine mountain silhouette SVG backdrop (~0.07 opacity) at lower edge.
// - Top mountain pill + star/level badge, chapter title, next-step subtitle, 7-segment Pos progress bar,
//   and Tactile3DButton primary CTA ("Lanjut" / "Mulai").

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
import { radius, spacing, typography } from '../../theme/tokens';
import { useUiRuntime } from '../ui/uiRuntime';
import Tactile3DButton from './Tactile3DButton';

function ActiveSegmentBar({ fillColor, reduceMotion }) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    cancelAnimation(pulse);
    pulse.value = 1;
    if (reduceMotion) return undefined;

    pulse.value = withRepeat(
      withSequence(
        withTiming(0.62, { duration: 950, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 950, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <Animated.View
      style={[
        styles.segmentBar,
        { backgroundColor: fillColor },
        animStyle,
      ]}
    />
  );
}

function AlpineSilhouetteBackdrop() {
  return (
    <View style={styles.silhouetteWrap} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 110"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        {/* Distant alpine peak ridge at ~0.07 opacity */}
        <Path
          d="M0 110 L0 74 L56 36 L112 66 L186 16 L252 62 L308 32 L360 58 L360 110 Z"
          fill="rgba(217, 242, 166, 0.07)"
        />
        <Path
          d="M0 110 L0 88 L88 58 L156 86 L232 42 L298 78 L360 66 L360 110 Z"
          fill="rgba(255, 255, 255, 0.05)"
        />
      </Svg>
    </View>
  );
}

export default function HeroContinueCard({
  mountainName = 'Mount Wycheproof',
  activePos = 1,
  totalPosts = 3,
  mountainLevel = 1,
  earnedStars = 0,
  maxStars = 9,
  chapterTitle = 'Pendakian Ekonomi',
  nextStepSubtitle = 'Langkah 1 · Pahami Konsep',
  segments = [], // array of 7 states: 'done' | 'active' | 'locked'
  completedStepsCount = 0,
  totalStepsCount = 7,
  nextStepXp = 15,
  ctaLabel = 'Lanjut',
  onContinue,
  style,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const safeTotalSteps = Math.max(1, Number(totalStepsCount) || 7);
  const safeCompletedSteps = Math.max(0, Math.min(safeTotalSteps, Number(completedStepsCount) || 0));
  const resolvedSegments =
    Array.isArray(segments) && segments.length === safeTotalSteps
      ? segments
      : Array.from({ length: safeTotalSteps }, (_, idx) => {
          if (idx < safeCompletedSteps) return 'done';
          if (idx === safeCompletedSteps) return 'active';
          return 'locked';
        });

  const safeEarnedStars = Math.max(0, Number(earnedStars) || 0);
  const safeMaxStars = Math.max(3, Number(maxStars) || totalPosts * 3);
  const safeNextXp = Math.max(0, Number(nextStepXp) || 0);

  const progressCaption =
    safeNextXp > 0
      ? `${safeCompletedSteps}/${safeTotalSteps} langkah · +${safeNextXp} XP`
      : `${safeCompletedSteps}/${safeTotalSteps} langkah selesai`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.heroBg,
          borderColor: theme.heroBorder,
          borderBottomColor: theme.heroLip,
        },
        !isDark && styles.lightCardShadow,
        style,
      ]}
    >
      <AlpineSilhouetteBackdrop />

      <View style={styles.foreground}>
        {/* Top Row: Active Mountain Pill + Stars/Level Badge */}
        <View style={styles.topRow}>
          <View style={[styles.mountainPill, { backgroundColor: theme.heroTrack }]}>
            <Ionicons name="trail-sign" size={13} color={theme.accentLime} />
            <T
              noTranslate
              numberOfLines={1}
              style={[typography.caption, styles.mountainPillTxt, { color: theme.accentLime }]}
            >
              {`${mountainName} · Pos ${activePos}/${totalPosts}`}
            </T>
          </View>

          <View style={[styles.badgePill, { backgroundColor: theme.heroTrack }]}>
            <Ionicons
              name={safeEarnedStars > 0 ? 'star' : 'flag'}
              size={12}
              color={safeEarnedStars > 0 ? theme.streakFill : theme.accentLime}
            />
            <T
              noTranslate
              numberOfLines={1}
              style={[
                typography.caption,
                typography.tabularNums,
                styles.badgeTxt,
                { color: theme.heroSubtext },
              ]}
            >
              {safeEarnedStars > 0
                ? `${safeEarnedStars}/${safeMaxStars}`
                : `Lv. ${mountainLevel}`}
            </T>
          </View>
        </View>

        {/* Chapter Heading & Next Step Subtitle */}
        <T
          noTranslate
          numberOfLines={2}
          style={[typography.h1, styles.chapterTitle, { color: theme.heroText }]}
        >
          {chapterTitle}
        </T>

        <T
          noTranslate
          numberOfLines={1}
          style={[typography.bodySmall, styles.stepSub, { color: theme.heroSubtext }]}
        >
          {nextStepSubtitle}
        </T>

        {/* 7-Segment Pos Progress Bar */}
        <View
          style={styles.segmentRow}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Progres Pos ${activePos}: ${safeCompletedSteps} dari ${safeTotalSteps} langkah selesai`}
          accessibilityValue={{ min: 0, max: safeTotalSteps, now: safeCompletedSteps }}
        >
          {resolvedSegments.map((segState, idx) => {
            if (segState === 'active') {
              return (
                <ActiveSegmentBar
                  key={`seg-${idx}`}
                  fillColor={theme.accentLime}
                  reduceMotion={effectiveReduceMotion}
                />
              );
            }
            const segColor = segState === 'done' ? theme.ctaPrimary : theme.heroTrack;
            return (
              <View
                key={`seg-${idx}`}
                style={[styles.segmentBar, { backgroundColor: segColor }]}
              />
            );
          })}
        </View>

        {/* Bottom Metadata + Primary Tactile 3D CTA */}
        <View style={styles.footerRow}>
          <View style={styles.metaCol}>
            <T
              noTranslate
              numberOfLines={1}
              style={[
                typography.caption,
                typography.tabularNums,
                styles.metaTxt,
                { color: theme.heroSubtext },
              ]}
            >
              {progressCaption}
            </T>
          </View>

          <Tactile3DButton
            title={ctaLabel}
            variant="primary"
            size="md"
            rightIcon="arrow-forward"
            noTranslate
            onPress={onContinue}
            accessibilityLabel={`${ctaLabel} pendakian ${mountainName} Pos ${activePos}`}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    paddingHorizontal: 18,
    paddingVertical: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  lightCardShadow: {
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
    height: 110,
    zIndex: 0,
  },
  foreground: {
    position: 'relative',
    zIndex: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 12,
  },
  mountainPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
    flexShrink: 1,
    minWidth: 0,
  },
  mountainPillTxt: {
    fontWeight: '700',
    fontSize: 12,
    flexShrink: 1,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  badgeTxt: {
    fontWeight: '700',
    fontSize: 11.5,
  },
  chapterTitle: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  stepSub: {
    marginTop: 4,
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '500',
  },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 14,
    marginBottom: 16,
  },
  segmentBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaCol: {
    flex: 1,
    minWidth: 0,
  },
  metaTxt: {
    fontWeight: '600',
    fontSize: 12.5,
  },
});
