// QuotaBadge — Standardized usage & reset badge across all screens.
// Format: "X/Y terpakai • Reset tanggal Z" or "14/20 menit Live Voice • Reset 1 Jan".
// Automatically shifts semantic tone when nearing (>= 80%) or reaching (100%) quota limit.

import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

function formatNumber(n) {
  const safe = Math.max(0, Number(n) || 0);
  return Number.isInteger(safe) ? String(safe) : String(Math.round(safe * 10) / 10);
}

export default function QuotaBadge({
  used = 0,
  limit = 0,
  unit = 'terpakai', // e.g. 'terpakai' | 'menit Live Voice' | 'sesi'
  resetDate, // e.g. '1 Jan' | 'tanggal 1'
  label, // optional header label when variant='card'
  variant = 'pill', // 'pill' | 'card'
  icon,
  warningThreshold = 0.8,
  onPress,
  style,
  accessibilityLabel,
  testID,
  forceDark,
}) {
  const { theme } = useUiRuntime(forceDark);

  const safeUsed = Math.max(0, Number(used) || 0);
  const safeLimit = Math.max(0, Number(limit) || 0);
  const ratio = safeLimit > 0 ? Math.min(1, safeUsed / safeLimit) : 0;

  const status = useMemo(() => {
    if (safeLimit > 0 && safeUsed >= safeLimit) return 'exhausted';
    if (safeLimit > 0 && ratio >= warningThreshold) return 'warning';
    return 'normal';
  }, [ratio, safeLimit, safeUsed, warningThreshold]);

  const tone = useMemo(() => {
    if (status === 'exhausted') {
      return {
        bg: theme.dangerSoft,
        border: theme.dangerBorder,
        fg: theme.danger,
        barTrack: theme.isDark ? 'rgba(248, 113, 113, 0.22)' : 'rgba(185, 28, 28, 0.14)',
        barFill: theme.danger,
        defaultIcon: 'alert-circle-outline',
      };
    }
    if (status === 'warning') {
      return {
        bg: theme.warningSoft,
        border: theme.warningBorder,
        fg: theme.warning,
        barTrack: theme.isDark ? 'rgba(251, 191, 36, 0.22)' : 'rgba(180, 83, 9, 0.14)',
        barFill: theme.warning,
        defaultIcon: 'time-outline',
      };
    }
    return {
      bg: theme.accentSoft,
      border: theme.accentBorder,
      fg: theme.accent,
      barTrack: theme.isDark ? 'rgba(52, 211, 153, 0.20)' : 'rgba(4, 120, 87, 0.14)',
      barFill: theme.accent,
      defaultIcon: 'sparkles-outline',
    };
  }, [status, theme]);

  const resolvedIcon = icon || tone.defaultIcon;
  const countPart = `${formatNumber(safeUsed)}/${formatNumber(safeLimit)}`;
  const usageText = unit ? `${countPart} ${unit}` : countPart;
  const resetText = resetDate ? `Reset ${resetDate}` : null;
  const fullCopy = resetText ? `${usageText} • ${resetText}` : usageText;

  const handlePress = () => {
    if (!onPress) return;
    triggerHaptic('selection');
    onPress();
  };

  if (variant === 'card') {
    const showHeader = Boolean(label || resetText);
    const content = (
      <View
        style={[
          styles.card,
          {
            backgroundColor: tone.bg,
            borderColor: tone.border,
          },
          style,
        ]}
      >
        {showHeader ? (
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Ionicons name={resolvedIcon} size={16} color={tone.fg} />
              {label ? (
                <T
                  numberOfLines={1}
                  style={[
                    typography.label,
                    { color: theme.text },
                  ]}
                >
                  {label}
                </T>
              ) : null}
            </View>
            {resetText ? (
              <T
                noTranslate
                numberOfLines={1}
                style={[
                  typography.caption,
                  typography.tabularNums,
                  { color: theme.muted },
                ]}
              >
                {resetText}
              </T>
            ) : null}
          </View>
        ) : null}

        <View style={styles.cardMetricRow}>
          <View style={styles.cardTitleRow}>
            {!showHeader ? <Ionicons name={resolvedIcon} size={16} color={tone.fg} /> : null}
            <T
              noTranslate
              numberOfLines={1}
              style={[
                typography.label,
                typography.tabularNums,
                styles.boldText,
                { color: tone.fg },
              ]}
            >
              {usageText}
            </T>
          </View>
          {onPress ? (
            <Ionicons name="chevron-forward" size={15} color={tone.fg} />
          ) : null}
        </View>

        {safeLimit > 0 ? (
          <View style={[styles.progressTrack, { backgroundColor: tone.barTrack }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(ratio * 100)}%`,
                  backgroundColor: tone.barFill,
                },
              ]}
            />
          </View>
        ) : null}
      </View>
    );

    if (!onPress) {
      return (
        <View testID={testID} accessibilityLabel={accessibilityLabel || fullCopy}>
          {content}
        </View>
      );
    }

    return (
      <Pressable
        testID={testID}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || fullCopy}
        style={({ pressed }) => [styles.cardPressable, pressed ? styles.pressed : null]}
      >
        {content}
      </Pressable>
    );
  }

  // Default: compact pill variant
  const pillContent = (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
        },
        style,
      ]}
    >
      <Ionicons name={resolvedIcon} size={14} color={tone.fg} />
      <T
        noTranslate
        numberOfLines={1}
        style={[
          typography.caption,
          typography.tabularNums,
          styles.pillText,
          { color: tone.fg },
        ]}
      >
        {fullCopy}
      </T>
      {onPress ? <Ionicons name="chevron-forward" size={13} color={tone.fg} /> : null}
    </View>
  );

  if (!onPress) {
    return (
      <View testID={testID} accessibilityLabel={accessibilityLabel || fullCopy} style={styles.pillWrap}>
        {pillContent}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      hitSlop={hitSlop.default}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || fullCopy}
      style={({ pressed }) => [styles.pillWrap, pressed ? styles.pressed : null]}
    >
      {pillContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pillWrap: {
    alignSelf: 'flex-start',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    minHeight: 32,
  },
  pillText: {
    fontWeight: '700',
    flexShrink: 1,
  },
  cardPressable: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.badge,
  },
  card: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: radius.badge,
    borderWidth: 1,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
  },
  cardMetricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  boldText: {
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  pressed: {
    opacity: 0.85,
  },
});
