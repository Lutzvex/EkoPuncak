// SkeletonBox — Calm shimmer placeholder (variants: line | card | circle).
// Prevents layout shift during async fetches and freezes smoothly when Reduce Motion is enabled.

import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { radius, spacing } from '../../theme/tokens';
import { useUiRuntime } from './uiRuntime';

function ShimmerSurface({ width, height, borderRadius, baseColor, highlightColor, reduceMotion, style, testID }) {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(0.35);
      return undefined;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [pulseAnim, reduceMotion]);

  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.box,
        {
          width,
          height,
          borderRadius,
          backgroundColor: baseColor,
        },
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: highlightColor,
            opacity: reduceMotion ? 0.35 : pulseAnim,
          },
        ]}
      />
    </View>
  );
}

export default function SkeletonBox({
  variant = 'line', // 'line' | 'card' | 'circle'
  width,
  height,
  size = 48,
  borderRadius,
  lines = 1,
  lineGap = spacing.sm,
  style,
  testID,
  forceDark,
}) {
  const { theme, reduceMotion } = useUiRuntime(forceDark);

  const dims = useMemo(() => {
    if (variant === 'circle') {
      const circleSize = typeof size === 'number' ? size : 48;
      return {
        width: width ?? circleSize,
        height: height ?? circleSize,
        borderRadius: borderRadius ?? radius.pill,
      };
    }
    if (variant === 'card') {
      return {
        width: width ?? '100%',
        height: height ?? 120,
        borderRadius: borderRadius ?? radius.card,
      };
    }
    return {
      width: width ?? '100%',
      height: height ?? 14,
      borderRadius: borderRadius ?? radius.pill,
    };
  }, [borderRadius, height, size, variant, width]);

  if (variant === 'line' && Number(lines) > 1) {
    const count = Math.min(10, Math.max(1, Math.floor(Number(lines) || 1)));
    return (
      <View
        testID={testID}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.lineGroup, { gap: lineGap }, style]}
      >
        {Array.from({ length: count }).map((_, index) => {
          const isLast = index === count - 1;
          return (
            <ShimmerSurface
              key={index}
              width={isLast && width === undefined ? '68%' : dims.width}
              height={dims.height}
              borderRadius={dims.borderRadius}
              baseColor={theme.skeletonBase}
              highlightColor={theme.skeletonHighlight}
              reduceMotion={reduceMotion}
            />
          );
        })}
      </View>
    );
  }

  return (
    <ShimmerSurface
      testID={testID}
      width={dims.width}
      height={dims.height}
      borderRadius={dims.borderRadius}
      baseColor={theme.skeletonBase}
      highlightColor={theme.skeletonHighlight}
      reduceMotion={reduceMotion}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
  },
  lineGroup: {
    width: '100%',
  },
});
