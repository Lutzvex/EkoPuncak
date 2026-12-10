// OfflineBanner — Slim, non-blocking top banner for offline mode.
// Reassures students that local Study Materials and Soluna Pomodoro remain available.

import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, motion, radius, spacing, typography } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

export default function OfflineBanner({
  visible = true,
  title = 'Mode offline aktif',
  subtitle = 'Materi tersimpan & Soluna Pomodoro tetap bisa dipakai.',
  onRetry,
  retryLabel = 'Coba lagi',
  retrying = false,
  noTranslate = false,
  style,
  testID,
  forceDark,
}) {
  const { theme, reduceMotion } = useUiRuntime(forceDark);
  const fadeAnim = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (!visible) return;
    if (reduceMotion) {
      fadeAnim.setValue(1);
      return;
    }
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: motion.duration.fast,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, reduceMotion, visible]);

  if (!visible) return null;

  const handleRetry = () => {
    if (retrying || !onRetry) return;
    triggerHaptic('selection');
    onRetry();
  };

  return (
    <Animated.View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: theme.warningSoft,
          borderColor: theme.warningBorder,
          opacity: reduceMotion ? 1 : fadeAnim,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: theme.isDark
              ? 'rgba(251, 191, 36, 0.16)'
              : 'rgba(180, 83, 9, 0.10)',
          },
        ]}
      >
        <Ionicons name="cloud-offline-outline" size={18} color={theme.warning} />
      </View>

      <View style={styles.textCol}>
        <T
          noTranslate={noTranslate}
          numberOfLines={1}
          style={[
            typography.label,
            styles.title,
            { color: theme.warning },
          ]}
        >
          {title}
        </T>
        {subtitle ? (
          <T
            noTranslate={noTranslate}
            style={[
              typography.caption,
              styles.subtitle,
              { color: theme.textSecondary },
            ]}
          >
            {subtitle}
          </T>
        ) : null}
      </View>

      {onRetry ? (
        <Pressable
          onPress={handleRetry}
          disabled={retrying}
          hitSlop={hitSlop.default}
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          accessibilityState={{ disabled: Boolean(retrying), busy: Boolean(retrying) }}
          style={({ pressed }) => [
            styles.retryBtn,
            {
              borderColor: theme.warningBorder,
              backgroundColor: pressed ? theme.surface : 'transparent',
            },
          ]}
        >
          {retrying ? (
            <ActivityIndicator size="small" color={theme.warning} />
          ) : (
            <T
              noTranslate={noTranslate}
              numberOfLines={1}
              style={[
                typography.caption,
                styles.retryLabel,
                { color: theme.warning },
              ]}
            >
              {retryLabel}
            </T>
          )}
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    lineHeight: 17,
  },
  retryBtn: {
    minHeight: MIN_TOUCH_TARGET - 12, // 36dp visual + 10dp top/bottom hitSlop = 56dp effective touch target
    minWidth: 68,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryLabel: {
    fontWeight: '700',
  },
});
