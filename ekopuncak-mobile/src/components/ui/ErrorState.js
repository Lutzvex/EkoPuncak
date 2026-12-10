// ErrorState — Standardized 3-part recovery primitive:
// (1) What failed + (2) Brief human reason + (3) Actionable recovery ('Coba Lagi' & optional 'Lanjut Offline').

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { radius, spacing, typography } from '../../theme/tokens';
import AppButton from './AppButton';
import { useUiRuntime } from './uiRuntime';

export default function ErrorState({
  icon = 'alert-circle-outline',
  title = 'Data belum berhasil dimuat',
  reason = 'Koneksi internet sedang tidak stabil atau server sedang padat.',
  retryLabel = 'Coba Lagi',
  onRetry,
  retrying = false,
  offlineLabel = 'Lanjut Offline',
  onContinueOffline,
  errorCode,
  compact = false,
  noTranslate = false,
  style,
  testID,
  forceDark,
}) {
  const { theme } = useUiRuntime(forceDark);

  const renderIcon = () => {
    if (typeof icon === 'string') {
      return <Ionicons name={icon} size={compact ? 24 : 28} color={theme.danger} />;
    }
    return icon;
  };

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={[
        styles.container,
        compact ? styles.containerCompact : styles.containerFull,
        style,
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          compact ? styles.iconBadgeCompact : styles.iconBadgeFull,
          {
            backgroundColor: theme.dangerSoft,
            borderColor: theme.dangerBorder,
          },
        ]}
      >
        {renderIcon()}
      </View>

      {/* 1. Apa yang gagal */}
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

      {/* 2. Mengapa (ringkas & mudah dipahami) */}
      {reason ? (
        <T
          noTranslate={noTranslate}
          style={[
            typography.bodySmall,
            styles.reason,
            { color: theme.textSecondary },
          ]}
        >
          {reason}
        </T>
      ) : null}

      {/* 3. Langkah solusi */}
      {onRetry || onContinueOffline ? (
        <View style={styles.actionsWrap}>
          {onRetry ? (
            <AppButton
              title={retryLabel}
              onPress={onRetry}
              loading={retrying}
              variant="primary"
              leftIcon="refresh-outline"
              noTranslate={noTranslate}
              forceDark={forceDark}
            />
          ) : null}

          {onContinueOffline ? (
            <AppButton
              title={offlineLabel}
              onPress={onContinueOffline}
              variant={onRetry ? 'secondary' : 'primary'}
              leftIcon="cloud-offline-outline"
              noTranslate={noTranslate}
              forceDark={forceDark}
            />
          ) : null}
        </View>
      ) : null}

      {errorCode ? (
        <T
          noTranslate
          style={[
            typography.caption,
            typography.tabularNums,
            styles.errorCode,
            { color: theme.muted },
          ]}
        >
          {String(errorCode)}
        </T>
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
  reason: {
    textAlign: 'center',
    maxWidth: 310,
  },
  actionsWrap: {
    marginTop: spacing.screen,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  errorCode: {
    marginTop: spacing.md,
  },
});
