// Tactile3DButton — Playful Alpine 3D press button primitive (Expo Go + Reanimated 60 FPS).
// Specs from ekopuncak-mobile/DESIGN-expo.md:
// - Radius 16dp (sm/md) to 20dp (lg), minHeight 48dp, solid 4dp bottom lip.
// - UI-thread press physics: translateY(+3px) + borderBottomWidth 4 -> 1 in 85ms, spring release.
// - Single non-stacking haptic via triggerHaptic(), full reduceMotion compliance, WCAG AA/AAA ink.

import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import { useTactilePress3D } from '../../utils/motion-presets';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

function renderIconSlot(icon, color, size) {
  if (!icon) return null;
  if (typeof icon === 'string') {
    return <Ionicons name={icon} size={size} color={color} />;
  }
  return icon;
}

export default function Tactile3DButton({
  title,
  label,
  children,
  onPress,
  variant = 'primary', // 'primary' | 'pine' | 'gold' | 'secondary' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  leftIcon = null,
  rightIcon = null,
  loading = false,
  disabled = false,
  fullWidth = false,
  haptic = 'light', // 'light' | 'selection' | 'success' | 'error' | 'none' | boolean
  noTranslate = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
  forceDark,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime(forceDark);
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const isDisabled = Boolean(disabled || loading);
  const displayTitle = title ?? label;
  const isTactile3D = !isDisabled;

  const { onPressIn: pressAnimIn, onPressOut: pressAnimOut, animatedStyle } = useTactilePress3D({
    disabled: isDisabled,
    enabled3D: isTactile3D,
    reduceMotion: effectiveReduceMotion,
    restDepth: 4,
    pressedDepth: 1,
  });

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    pressAnimIn();
    if (haptic !== false && haptic !== 'none') {
      const resolved = haptic === true ? 'light' : haptic;
      triggerHaptic(resolved);
    }
  }, [haptic, isDisabled, pressAnimIn]);

  const handlePressOut = useCallback(() => {
    pressAnimOut();
  }, [pressAnimOut]);

  const handlePress = useCallback(
    (event) => {
      if (isDisabled || !onPress) return;
      onPress(event);
    },
    [isDisabled, onPress]
  );

  const paletteConfig = useMemo(() => {
    if (disabled) {
      return {
        bg: theme.bgSoft,
        pressedBg: theme.bgSoft,
        borderColor: theme.border,
        bottomEdgeColor: theme.border,
        fg: theme.muted,
      };
    }

    switch (variant) {
      case 'pine':
        return {
          bg: theme.pineFill,
          pressedBg: theme.pinePressed,
          borderColor: theme.pineFill,
          bottomEdgeColor: theme.pineLip,
          fg: theme.heroText,
        };
      case 'gold':
        return {
          bg: theme.gold,
          pressedBg: theme.goldPressed,
          borderColor: theme.gold,
          bottomEdgeColor: theme.goldEdge,
          fg: theme.onGold,
        };
      case 'secondary':
        return {
          bg: isDark ? theme.surfaceElevated : theme.surface,
          pressedBg: theme.bgSoft,
          borderColor: theme.border,
          bottomEdgeColor: theme.cardLip,
          fg: theme.text,
        };
      case 'danger':
        return {
          bg: theme.dangerSolid,
          pressedBg: theme.dangerPressed,
          borderColor: theme.dangerSolid,
          bottomEdgeColor: theme.coralEdge,
          fg: theme.onDanger,
        };
      case 'primary':
      default:
        return {
          bg: theme.ctaPrimary,
          pressedBg: theme.ctaPrimaryPressed,
          borderColor: theme.ctaPrimary,
          bottomEdgeColor: theme.ctaPrimaryLip,
          fg: theme.ctaPrimaryInk,
        };
    }
  }, [disabled, isDark, theme, variant]);

  const sizeConfig = useMemo(() => {
    switch (size) {
      case 'sm':
        return {
          minHeight: MIN_TOUCH_TARGET,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.sm,
          fontSize: 13.5,
          iconSize: 17,
          gap: 6,
          borderRadius: radius.inner,
        };
      case 'lg':
        return {
          minHeight: 54,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md + 1,
          fontSize: 16,
          iconSize: 20,
          gap: spacing.sm,
          borderRadius: radius.heroCta,
        };
      case 'md':
      default:
        return {
          minHeight: MIN_TOUCH_TARGET,
          paddingHorizontal: spacing.screen,
          paddingVertical: spacing.md - 1,
          fontSize: 15,
          iconSize: 18,
          gap: spacing.sm,
          borderRadius: radius.inner,
        };
    }
  }, [size]);

  return (
    <View style={[fullWidth ? styles.fullWidth : styles.selfWrap, style]}>
      <Animated.View
        style={[
          styles.depthShell,
          {
            borderRadius: sizeConfig.borderRadius,
            borderColor: paletteConfig.borderColor,
            borderWidth: 1,
            borderBottomColor: isTactile3D ? paletteConfig.bottomEdgeColor : paletteConfig.borderColor,
            borderBottomWidth: isTactile3D ? 4 : 1,
          },
          animatedStyle,
        ]}
      >
        <Pressable
          testID={testID}
          disabled={isDisabled}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          hitSlop={hitSlop.sm}
          accessibilityRole="button"
          accessibilityLabel={
            accessibilityLabel || (typeof displayTitle === 'string' ? displayTitle : undefined)
          }
          accessibilityHint={accessibilityHint}
          accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
          style={({ pressed }) => [
            styles.button,
            {
              minHeight: sizeConfig.minHeight - (isTactile3D ? 4 : 0),
              paddingHorizontal: sizeConfig.paddingHorizontal,
              paddingVertical: sizeConfig.paddingVertical,
              borderRadius: Math.max(10, sizeConfig.borderRadius - 1),
              backgroundColor: pressed && !isDisabled ? paletteConfig.pressedBg : paletteConfig.bg,
            },
          ]}
        >
          <View
            style={[
              styles.contentRow,
              { gap: sizeConfig.gap },
              loading ? styles.hiddenDuringLoad : null,
            ]}
            importantForAccessibility={loading ? 'no-hide-descendants' : 'auto'}
          >
            {renderIconSlot(leftIcon, paletteConfig.fg, sizeConfig.iconSize)}
            {children ? (
              children
            ) : displayTitle ? (
              <T
                noTranslate={noTranslate}
                numberOfLines={1}
                style={[
                  typography.label,
                  styles.labelText,
                  {
                    color: paletteConfig.fg,
                    fontSize: sizeConfig.fontSize,
                  },
                  textStyle,
                ]}
              >
                {displayTitle}
              </T>
            ) : null}
            {renderIconSlot(rightIcon, paletteConfig.fg, sizeConfig.iconSize)}
          </View>

          {loading ? (
            <View style={styles.spinnerOverlay} pointerEvents="none">
              <ActivityIndicator size="small" color={paletteConfig.fg} />
            </View>
          ) : null}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  selfWrap: {
    alignSelf: 'flex-start',
  },
  fullWidth: {
    width: '100%',
  },
  depthShell: {
    overflow: 'hidden',
  },
  button: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenDuringLoad: {
    opacity: 0,
  },
  spinnerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    fontWeight: '800',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
});
