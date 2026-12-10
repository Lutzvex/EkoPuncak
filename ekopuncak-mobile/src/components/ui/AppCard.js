// AppCard — Standard concentric card primitive (radius 24, padding 16/20, Light shadow / Dark surface elevation).
// Supports interactive press scale 0.98 (disabled automatically under Reduce Motion).

import React, { useCallback, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { MIN_TOUCH_TARGET, motion, radius, shadows, spacing } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

function resolvePadding(padding) {
  if (typeof padding === 'number') return padding;
  switch (padding) {
    case 'none':
      return 0;
    case 'sm':
      return spacing.md;
    case 'lg':
    case 'comfortable':
    case 'screen':
      return spacing.screen;
    case 'base':
    case 'md':
    default:
      return spacing.base;
  }
}

export default function AppCard({
  children,
  variant = 'default', // 'default' | 'elevated' | 'tinted' | 'hero'
  padding = 'base', // 'none' | 'sm' | 'base' | 'comfortable' | 'lg' | number
  onPress,
  onLongPress,
  disabled = false,
  haptic = 'light', // 'light' | 'selection' | 'none' | boolean
  style,
  contentStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
  forceDark,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime(forceDark);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isInteractive = Boolean(onPress || onLongPress);

  const animateScale = useCallback(
    (toValue) => {
      if (reduceMotion) return;
      Animated.spring(scaleAnim, {
        toValue,
        speed: motion.spring.tactile.speed,
        bounciness: motion.spring.tactile.bounciness,
        useNativeDriver: true,
      }).start();
    },
    [reduceMotion, scaleAnim]
  );

  const handlePressIn = useCallback(() => {
    if (disabled || !isInteractive) return;
    animateScale(motion.pressScale);
  }, [animateScale, disabled, isInteractive]);

  const handlePressOut = useCallback(() => {
    if (!isInteractive) return;
    animateScale(1);
  }, [animateScale, isInteractive]);

  const handlePress = useCallback(
    (event) => {
      if (disabled || !onPress) return;
      if (haptic !== false && haptic !== 'none') {
        triggerHaptic(haptic === true ? 'light' : haptic);
      }
      onPress(event);
    },
    [disabled, haptic, onPress]
  );

  const variantStyle = useMemo(() => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: theme.surfaceElevated,
          borderColor: isDark ? theme.borderStrong : theme.borderSubtle,
          ...(isDark ? shadows.none : shadows.floating),
        };
      case 'tinted':
        return {
          backgroundColor: theme.surfaceTinted,
          borderColor: theme.accentBorder,
          ...shadows.none,
        };
      case 'hero':
        return {
          backgroundColor: theme.heroBg,
          borderColor: theme.heroBorder,
          ...(isDark ? shadows.none : shadows.card),
        };
      case 'default':
      default:
        return {
          backgroundColor: theme.surface,
          borderColor: isDark ? theme.border : theme.borderSubtle,
          ...(isDark ? shadows.none : shadows.card),
        };
    }
  }, [isDark, theme, variant]);

  const padValue = resolvePadding(padding);

  if (!isInteractive) {
    return (
      <View
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        style={[styles.cardBase, variantStyle, { padding: padValue }, style]}
      >
        {contentStyle ? <View style={contentStyle}>{children}</View> : children}
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.animatedWrap,
        !reduceMotion && { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <Pressable
        testID={testID}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        onLongPress={disabled ? undefined : onLongPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: Boolean(disabled) }}
        style={({ pressed }) => [
          styles.cardBase,
          styles.interactiveBase,
          variantStyle,
          { padding: padValue },
          reduceMotion && pressed && !disabled ? styles.reducedPressed : null,
          disabled ? styles.disabled : null,
          contentStyle,
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedWrap: {
    borderRadius: radius.card,
  },
  cardBase: {
    borderRadius: radius.card,
    borderWidth: 1,
  },
  interactiveBase: {
    minHeight: MIN_TOUCH_TARGET,
  },
  reducedPressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.56,
  },
});
