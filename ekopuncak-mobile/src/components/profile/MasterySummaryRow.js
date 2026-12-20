// MasterySummaryRow - 3-Card Real Mastery Strip for ProfileScreen.
// Displays: (1) Gunung conquered X/57, (2) Bank Soal X/1.004 + real accuracy, (3) Fastest Speedrun / active Streak.
// Responsive on narrow screens (< 360dp), tabular-nums, WCAG AA verified.

import React from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { getCardShadow, radius, spacing, typography } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';
import { formatSpeedrunDuration } from './activityAggregator';
import { TOTAL_MOUNTAINS } from '../../data/mountains-expedition';

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function MasterySummaryRow({
  mastery = {},
  onPressMountains,
  onPressQuestionBank,
  onPressRecord,
  style,
}) {
  const { theme, isDark } = useUiRuntime();
  const { width: winWidth } = useWindowDimensions();

  const compact = winWidth < 360;
  const cardShadow = getCardShadow(isDark);

  const conquered = Math.max(0, Number(mastery?.conqueredCount) || 0);
  const totalMtns = Math.max(1, Number(mastery?.totalMountains) || TOTAL_MOUNTAINS);
  const totalStars = Math.max(0, Number(mastery?.totalMountainStars) || 0);

  const answered = Math.max(0, Number(mastery?.answeredCount) || 0);
  const bankDenom = Math.max(1004, Number(mastery?.totalBankDisplay) || 1004);
  const accPct = mastery?.accuracyPct;

  const hasFastestTime = Number.isFinite(Number(mastery?.fastestMs)) && Number(mastery?.fastestMs) > 0;
  const speedScore = Math.max(0, Number(mastery?.speedrunBestScore) || 0);
  const streakCount = Math.max(0, Number(mastery?.streakCount) || 0);

  const recordPrimary = hasFastestTime
    ? formatSpeedrunDuration(mastery.fastestMs)
    : speedScore > 0
      ? `${formatNumberId(speedScore)} poin`
      : `${streakCount} hari`;
  const recordTitle = hasFastestTime || speedScore > 0 ? 'Speedrun' : 'Streak';
  const recordSub = hasFastestTime
    ? 'Rekor tercepat'
    : speedScore > 0
      ? 'Skor terbaik'
      : streakCount > 0
        ? 'Beruntun aktif'
        : 'Belum tercatat';

  const cardSurface = {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderBottomColor: theme.cardLip,
  };

  return (
    <View style={[styles.row, compact && styles.rowCompact, style]}>
      {/* 1. Gunung: X/57 */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressMountains?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Gunung ditaklukkan ${conquered} dari ${totalMtns}, buka Paspor Gunung`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurface,
          cardShadow,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconPill, { backgroundColor: theme.forestSoft }]}>
          <Ionicons name="trail-sign" size={16} color={theme.forestText} />
        </View>
        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.78}
          style={[styles.metricVal, compact && styles.metricValCompact, typography.tabularNums, { color: theme.text }]}
        >
          {`${conquered}/${totalMtns}`}
        </T>
        <T noTranslate numberOfLines={1} style={[styles.metricTitle, { color: theme.forestText }]}>
          Gunung
        </T>
        <T
          noTranslate
          numberOfLines={1}
          style={[styles.metricSub, typography.tabularNums, { color: theme.muted }]}
        >
          {totalStars > 0 ? `${totalStars} bintang` : 'Paspor puncak'}
        </T>
      </Pressable>

      {/* 2. Bank Soal: X/1.004 + akurasi */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressQuestionBank?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`Bank Soal ${answered} dari ${bankDenom} terjawab`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurface,
          cardShadow,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconPill, { backgroundColor: theme.o2SkySoft }]}>
          <Ionicons name="library-outline" size={16} color={theme.o2SkyText} />
        </View>
        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.74}
          style={[styles.metricVal, compact && styles.metricValCompact, typography.tabularNums, { color: theme.text }]}
        >
          {`${formatNumberId(answered)}/${formatNumberId(bankDenom)}`}
        </T>
        <T noTranslate numberOfLines={1} style={[styles.metricTitle, { color: theme.o2SkyText }]}>
          Bank Soal
        </T>
        <T
          noTranslate
          numberOfLines={1}
          style={[styles.metricSub, typography.tabularNums, { color: theme.muted }]}
        >
          {accPct !== null && accPct !== undefined ? `Akurasi ${accPct}%` : 'Belum dikerjakan'}
        </T>
      </Pressable>

      {/* 3. Rekor Speedrun / Streak */}
      <Pressable
        onPress={() => {
          triggerHaptic('selection');
          onPressRecord?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${recordTitle}: ${recordPrimary}`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.cardCompact,
          cardSurface,
          cardShadow,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconPill, { backgroundColor: theme.streakSoft }]}>
          <Ionicons
            name={hasFastestTime || speedScore > 0 ? 'flash' : 'flame'}
            size={16}
            color={theme.streakAccent}
          />
        </View>
        <T
          noTranslate
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.76}
          style={[styles.metricVal, compact && styles.metricValCompact, typography.tabularNums, { color: theme.text }]}
        >
          {recordPrimary}
        </T>
        <T noTranslate numberOfLines={1} style={[styles.metricTitle, { color: theme.streakAccent }]}>
          {recordTitle}
        </T>
        <T noTranslate numberOfLines={1} style={[styles.metricSub, { color: theme.muted }]}>
          {recordSub}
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
  },
  rowCompact: {
    gap: 8,
  },
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 112,
    borderRadius: radius.metricCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  cardCompact: {
    paddingHorizontal: 7,
    paddingVertical: 10,
    minHeight: 104,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ translateY: 1 }],
  },
  iconPill: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  metricVal: {
    fontSize: 16.5,
    lineHeight: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  metricValCompact: {
    fontSize: 14.5,
    lineHeight: 19,
  },
  metricTitle: {
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  metricSub: {
    fontSize: 10.5,
    lineHeight: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
