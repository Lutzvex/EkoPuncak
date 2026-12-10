// EmptyState — Standardized empty state primitive with optional Raka mascot warmth.
// Formula: RakaMascot (or soft icon badge) + concise title + 1 clear sentence + 1 primary AppButton.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { radius, spacing, typography } from '../../theme/tokens';
import AppButton from './AppButton';
import RakaMascot from './RakaMascot';
import { useUiRuntime } from './uiRuntime';

export default function EmptyState({
  icon = 'compass-outline',
  mascotMood = 'thinking', // 'thinking' | 'encouraging' | 'idle' | 'cheering' | null (set null for icon-only)
  title = 'Belum ada data di sini',
  description = 'Mulai aktivitas belajarmu untuk mengisi bagian ini.',
  actionLabel,
  onAction,
  actionIcon,
  secondaryActionLabel,
  onSecondaryAction,
  compact = false,
  noTranslate = false,
  style,
  testID,
  forceDark,
}) {
  const { theme } = useUiRuntime(forceDark);

  const renderVisual = () => {
    if (mascotMood) {
      return (
        <View
          style={[
            styles.mascotStage,
            {
              backgroundColor: theme.accentSoft,
              borderColor: theme.accentBorder,
            },
          ]}
        >
          <RakaMascot mood={mascotMood} size={compact ? 74 : 92} />
        </View>
      );
    }

    return (
      <View
        style={[
          styles.iconBadge,
          compact ? styles.iconBadgeCompact : styles.iconBadgeFull,
          {
            backgroundColor: theme.accentSoft,
            borderColor: theme.accentBorder,
          },
        ]}
      >
        {typeof icon === 'string' ? (
          <Ionicons name={icon} size={compact ? 24 : 28} color={theme.accent} />
        ) : (
          icon
        )}
      </View>
    );
  };

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        compact ? styles.containerCompact : styles.containerFull,
        style,
      ]}
    >
      {renderVisual()}

      <T
        noTranslate={noTranslate}
        style={[
          typography.h3,
          styles.title,
          { color: theme.text },
        ]}
      >
        {title}
      </T>

      {description ? (
        <T
          noTranslate={noTranslate}
          style={[
            typography.bodySmall,
            styles.description,
            { color: theme.textSecondary },
          ]}
        >
          {description}
        </T>
      ) : null}

      {actionLabel && onAction ? (
        <View style={styles.actionsWrap}>
          <AppButton
            title={actionLabel}
            onPress={onAction}
            variant="primary"
            leftIcon={actionIcon}
            noTranslate={noTranslate}
            forceDark={forceDark}
          />
          {secondaryActionLabel && onSecondaryAction ? (
            <AppButton
              title={secondaryActionLabel}
              onPress={onSecondaryAction}
              variant="ghost"
              noTranslate={noTranslate}
              forceDark={forceDark}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerFull: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  containerCompact: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.lg,
  },
  mascotStage: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: spacing.base,
  },
  iconBadgeFull: {
    width: 60,
    height: 60,
    borderRadius: radius.inner,
  },
  iconBadgeCompact: {
    width: 48,
    height: 48,
    borderRadius: radius.badge,
  },
  title: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  description: {
    textAlign: 'center',
    maxWidth: 300,
  },
  actionsWrap: {
    marginTop: spacing.screen,
    alignItems: 'center',
    gap: spacing.sm,
  },
});
