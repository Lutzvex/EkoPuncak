// AppButton — Flagship Tactile 3D Button Primitive (Reanimated 60 FPS, minHeight 48, borderRadius 16).
// Variants: primary | hero | gold | secondary | ghost | danger.
// - primary / hero / gold / danger use Tactile 3D Press Physics on UI thread:
//   rest borderBottomWidth: 4 -> pressed translateY: 3 & borderBottomWidth: 1 (~85 ms) + single light haptic.
// - Guarantees stable width during loading, WCAG AA >= 4.5:1 contrast in Light & Dark Mode, and Reduce Motion support.

import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import { useTactilePress3D } from '../../utils/motion-presets';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

function renderIconSlot(icon, color, size) {
  if (!icon) return null;
  if (typeof icon === 'string') {
    return <Ionicons name={icon} size={size} color={color} />;
  }
  return icon;
}

export default function AppButton({
  title,
  label,
  children,
  onPress,
  variant = 'primary', // 'primary' | 'hero' | 'gold' | 'secondary' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  leftIcon = null,
  rightIcon = null,
  loading = false,
  disabled = false,
  fullWidth = false,
  pill = false,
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

  const isDisabled = Boolean(disabled || loading);
  const displayTitle = title ?? label;
  const isTactile3D =
    !isDisabled &&
    (variant === 'primary' || variant === 'hero' || variant === 'gold' || variant === 'danger');

  const { onPressIn: pressAnimIn, onPressOut: pressAnimOut, animatedStyle } = useTactilePress3D({
    disabled: isDisabled,
    enabled3D: isTactile3D,
    reduceMotion,
    restDepth: 4,
    pressedDepth: 1,
  });

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    pressAnimIn();
    // Single non-stacking haptic right on tactile contact
    if (haptic !== false && haptic !== 'none') {
      const resolved = haptic === true ? (variant === 'ghost' ? 'selection' : 'light') : haptic;
      triggerHaptic(resolved);
    }
  }, [haptic, isDisabled, pressAnimIn, variant]);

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
      if (variant === 'ghost') {
        return {
          bg: 'transparent',
          pressedBg: 'transparent',
          borderColor: 'transparent',
          bottomEdgeColor: 'transparent',
          borderWidth: 0,
          fg: theme.muted,
        };
      }
      return {
        bg: theme.bgSoft,
        pressedBg: theme.bgSoft,
        borderColor: theme.border,
        bottomEdgeColor: theme.border,
        borderWidth: 1,
        fg: theme.muted,
      };
    }

    switch (variant) {
      case 'secondary':
        return {
          bg: isDark ? theme.surfaceElevated : theme.surface,
          pressedBg: theme.bgSoft,
          borderColor: theme.borderStrong,
          bottomEdgeColor: theme.secondaryEdge || theme.borderStrong,
          borderWidth: 1,
          fg: theme.text,
        };
      case 'ghost':
        return {
          bg: 'transparent',
          pressedBg: theme.accentSoft,
          borderColor: 'transparent',
          bottomEdgeColor: 'transparent',
          borderWidth: 0,
          fg: theme.accent,
        };
      case 'danger':
        return {
          bg: theme.dangerSolid,
          pressedBg: theme.dangerPressed,
          borderColor: theme.dangerSolid,
          bottomEdgeColor: theme.coralEdge || '#991B1B',
          borderWidth: 1,
          fg: theme.onDanger,
        };
      case 'gold':
        return {
          bg: theme.gold || '#F59E0B',
          pressedBg: theme.goldDark || '#D97706',
          borderColor: theme.gold || '#F59E0B',
          bottomEdgeColor: theme.goldEdge || '#B45309',
          borderWidth: 1,
          fg: theme.onGold || '#1C1302',
        };
      case 'hero':
        return {
          bg: isDark ? theme.accent : '#FFFFFF',
          pressedBg: isDark ? theme.accentPressed : '#E8F6F0',
          borderColor: isDark ? theme.accent : 'rgba(255, 255, 255, 0.45)',
          bottomEdgeColor: isDark ? (theme.accentEdge || '#047857') : '#B5DFCD',
          borderWidth: 1,
          fg: isDark ? theme.onAccent : '#064E3B',
        };
      case 'primary':
      default:
        return {
          bg: theme.accent,
          pressedBg: theme.accentPressed,
          borderColor: theme.accent,
          bottomEdgeColor: theme.accentEdge || '#064E3B',
          borderWidth: 1,
          fg: theme.onAccent,
        };
    }
  }, [disabled, isDark, theme, variant]);

  const sizeConfig = useMemo(() => {
    switch (size) {
      case 'sm':
        return {
          minHeight: MIN_TOUCH_TARGET, // Strictly honors 48dp minimum touch target
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.sm,
          fontSize: 13.5,
          iconSize: 17,
          gap: spacing.xs + 2,
        };
      case 'lg':
        return {
          minHeight: 54,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md + 2,
          fontSize: 16,
          iconSize: 20,
          gap: spacing.sm,
        };
      case 'md':
      default:
        return {
          minHeight: MIN_TOUCH_TARGET,
          paddingHorizontal: spacing.screen,
          paddingVertical: spacing.md,
          fontSize: 15,
          iconSize: 18,
          gap: spacing.sm,
        };
    }
  }, [size]);

  const borderRadius = pill ? radius.pill : radius.inner;

  return (
    <View style={[fullWidth ? styles.fullWidth : styles.selfWrap, style]}>
      <Animated.View
        style={[
          styles.depthShell,
          {
            borderRadius,
            borderColor: paletteConfig.borderColor,
            borderWidth: paletteConfig.borderWidth,
            borderBottomColor: isTactile3D ? paletteConfig.bottomEdgeColor : paletteConfig.borderColor,
            borderBottomWidth: isTactile3D ? 4 : paletteConfig.borderWidth,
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
          hitSlop={variant === 'ghost' ? hitSlop.sm : undefined}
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
              borderRadius: Math.max(8, borderRadius - 1),
              backgroundColor: pressed && !isDisabled ? paletteConfig.pressedBg : paletteConfig.bg,
            },
            disabled && variant === 'ghost' ? styles.ghostDisabled : null,
          ]}
        >
          {/* Keep original children mounted with opacity 0 during loading so width never shifts */}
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
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelText: {
    fontWeight: '800',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  ghostDisabled: {
    opacity: 0.72,
  },
});
