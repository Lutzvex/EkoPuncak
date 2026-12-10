// SectionHeader — Consistent section title, optional subtitle, and optional right action ('Lihat Semua').

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, spacing, typography } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

export default function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  actionIcon = 'chevron-forward',
  rightElement = null,
  noTranslate = false,
  style,
  titleStyle,
  testID,
  forceDark,
}) {
  const { theme } = useUiRuntime(forceDark);

  const handleActionPress = () => {
    if (!onAction) return;
    triggerHaptic('selection');
    onAction();
  };

  return (
    <View testID={testID} style={[styles.row, style]}>
      <View style={styles.leftCol}>
        <T
          noTranslate={noTranslate}
          accessibilityRole="header"
          numberOfLines={2}
          style={[
            typography.h2,
            { color: theme.text },
            titleStyle,
          ]}
        >
          {title}
        </T>
        {subtitle ? (
          <T
            noTranslate={noTranslate}
            numberOfLines={2}
            style={[
              typography.caption,
              styles.subtitle,
              { color: theme.muted },
            ]}
          >
            {subtitle}
          </T>
        ) : null}
      </View>

      {rightElement ? (
        <View style={styles.rightSlot}>{rightElement}</View>
      ) : actionLabel && onAction ? (
        <Pressable
          onPress={handleActionPress}
          hitSlop={hitSlop.default}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [
            styles.actionBtn,
            pressed ? styles.actionPressed : null,
          ]}
        >
          <T
            noTranslate={noTranslate}
            numberOfLines={1}
            style={[
              typography.label,
              { color: theme.accent },
            ]}
          >
            {actionLabel}
          </T>
          {actionIcon ? (
            <Ionicons name={actionIcon} size={16} color={theme.accent} />
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: MIN_TOUCH_TARGET - 12,
  },
  leftCol: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    marginTop: 2,
  },
  rightSlot: {
    flexShrink: 0,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  actionBtn: {
    flexShrink: 0,
    minHeight: MIN_TOUCH_TARGET,
    paddingLeft: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
  },
  actionPressed: {
    opacity: 0.7,
  },
});
