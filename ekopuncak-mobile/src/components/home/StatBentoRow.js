// StatBentoRow — 3-Card Home Metric Strip with Transparent Raka Peek Mascots.
// Uses 3 local transparent .webp assets from src/data/raka-path-assets.js (zero white background box):
// - Streak (campfire), Total XP (thumbsUp), Peringkat/Liga (summit).
// 60 FPS Reanimated gentle idle bobbing, stops completely under reduceMotion, tabular-nums, responsive < 360dp.

import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { getRakaPathAsset } from '../../data/raka-path-assets';
import { getCardShadow, radius, spacing, typography } from '../../theme/tokens';
import RollingNumber from '../ui/RollingNumber';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

function RakaPeekAvatar({ assetKey, size, topOffset, delayMs, reduceMotion, accessibilityLabel }) {
  const bobY = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(bobY);
    bobY.value = 0;

    if (reduceMotion) {
      return undefined;
    }

    bobY.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(-3, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );

    return () => {
      cancelAnimation(bobY);
    };
  }, [bobY, delayMs, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY.value }],
  }));

  const source = getRakaPathAsset(assetKey);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.peekWrap,
        {
          top: topOffset,
          width: size,
          height: size,
        },
        animStyle,
      ]}
    >
      <Image
        source={source}
        style={styles.peekImg}
        resizeMode="contain"
        fadeDuration={0}
        accessibilityLabel={accessibilityLabel}
      />
    </Animated.View>
  );
}

export default function StatBentoRow({
  streakCount = 0,
  totalXp = 0,
  rankDisplay = 'Perunggu',
  rankAccessibilityLabel = 'Peringkat liga',
  statsRollingPaused = false,
  onPressStreak,
  onPressXp,
  onPressRank,
  style,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);
  const { width: winWidth } = useWindowDimensions();

  const compact = winWidth < 360;
  const mascotSize = compact ? 44 : 48;
  const mascotTop = compact ? -21 : -23;
  const cardShadow = getCardShadow(isDark);

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));

  const cardSurfaceStyle = {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderBottomColor: theme.cardLip,
  };

  return (
    <View style={[styles.row, compact && styles.rowCompact, style]}>
      {/* Card 1: Streak + Raka Campfire */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressStreak?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Streak ${safeStreak} hari`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurfaceStyle,
          cardShadow,
          pressed && styles.cardPressed,
        ]}
      >
        <RakaPeekAvatar
          assetKey="campfire"
          size={mascotSize}
          topOffset={mascotTop}
          delayMs={0}
          reduceMotion={effectiveReduceMotion}
          accessibilityLabel="Raka api unggun streak"
        />

        <View style={styles.valueRow}>
          <Ionicons name="flame" size={compact ? 14 : 16} color={theme.streakFill} />
          <RollingNumber
            value={safeStreak}
            paused={statsRollingPaused}
            delayMs={120}
            style={[
              styles.metricNum,
              compact && styles.metricNumCompact,
              { color: theme.text },
            ]}
          />
        </View>

        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
          style={[
            typography.caption,
            styles.metricLabel,
            { color: theme.streakAccent },
          ]}
        >
          Hari Streak
        </T>
      </Pressable>

      {/* Card 2: Total XP + Raka Thumbs Up */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressXp?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Total ${safeXp} XP`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurfaceStyle,
          cardShadow,
          pressed && styles.cardPressed,
        ]}
      >
        <RakaPeekAvatar
          assetKey="thumbsUp"
          size={mascotSize}
          topOffset={mascotTop}
          delayMs={240}
          reduceMotion={effectiveReduceMotion}
          accessibilityLabel="Raka penyemangat total XP"
        />

        <View style={styles.valueRow}>
          <Ionicons name="star" size={compact ? 13 : 15} color={theme.ctaPrimary} />
          <RollingNumber
            value={safeXp}
            paused={statsRollingPaused}
            delayMs={180}
            style={[
              styles.metricNum,
              compact && styles.metricNumCompact,
              { color: theme.text },
            ]}
          />
        </View>

        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
          style={[
            typography.caption,
            styles.metricLabel,
            { color: theme.forestText },
          ]}
        >
          Total XP
        </T>
      </Pressable>

      {/* Card 3: Peringkat / Liga + Raka Summit */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressRank?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={rankAccessibilityLabel}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurfaceStyle,
          cardShadow,
          pressed && styles.cardPressed,
        ]}
      >
        <RakaPeekAvatar
          assetKey="summit"
          size={mascotSize}
          topOffset={mascotTop}
          delayMs={480}
          reduceMotion={effectiveReduceMotion}
          accessibilityLabel="Raka bendera puncak peringkat"
        />

        <View style={styles.valueRow}>
          <T
            noTranslate
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.74}
            style={[
              styles.metricNum,
              styles.rankText,
              compact && styles.metricNumCompact,
              typography.tabularNums,
              { color: theme.text },
            ]}
          >
            {rankDisplay}
          </T>
        </View>

        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.82}
          style={[
            typography.caption,
            styles.metricLabel,
            { color: theme.o2SkyText },
          ]}
        >
          Peringkat
        </T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
    marginTop: 22,
  },
  rowCompact: {
    gap: 8,
    marginTop: 20,
  },
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 88,
    borderRadius: radius.metricCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingTop: 28,
    paddingBottom: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  cardCompact: {
    paddingTop: 24,
    paddingBottom: 10,
    paddingHorizontal: 7,
    minHeight: 82,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ translateY: 1 }],
  },
  peekWrap: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 3,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekImg: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    maxWidth: '100%',
  },
  metricNum: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  metricNumCompact: {
    fontSize: 16.5,
    lineHeight: 21,
  },
  rankText: {
    textAlign: 'center',
  },
  metricLabel: {
    marginTop: 3,
    fontWeight: '700',
    fontSize: 11.5,
    lineHeight: 15,
    textAlign: 'center',
  },
});
