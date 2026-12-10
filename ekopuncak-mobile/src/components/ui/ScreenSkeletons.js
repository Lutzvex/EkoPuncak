// ScreenSkeletons — Layout-matched shimmer placeholders ("Speed as a Feature").
// Mirrors exact proportions of DashboardScreen, list screens (Materi / HOTS / Ruang / Liga),
// ProfileScreen, and Quiz loading so content appears with zero layout shift.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '../../theme/tokens';
import AppCard from './AppCard';
import SkeletonBox from './SkeletonBox';
import { useUiRuntime } from './uiRuntime';

/**
 * Matches DashboardScreen layout:
 * Header (greeting + pill + avatar) + Hero Card + Soluna Companion Strip + 3 Quick Actions + League card.
 */
export function DashboardSkeleton({ style, forceDark }) {
  const { theme } = useUiRuntime(forceDark);
  return (
    <View style={[styles.dashboardWrap, { backgroundColor: theme.bg }, style]}>
      {/* Header Row */}
      <View style={styles.rowBetween}>
        <View style={{ flex: 1, gap: spacing.sm }}>
          <SkeletonBox variant="line" width="64%" height={20} forceDark={forceDark} />
          <SkeletonBox variant="line" width="46%" height={12} forceDark={forceDark} />
        </View>
        <View style={styles.rowCenter}>
          <SkeletonBox variant="line" width={92} height={36} borderRadius={radius.pill} forceDark={forceDark} />
          <SkeletonBox variant="circle" size={40} forceDark={forceDark} />
        </View>
      </View>

      {/* Hero Card */}
      <AppCard padding="comfortable" forceDark={forceDark}>
        <SkeletonBox variant="line" width={132} height={22} borderRadius={radius.pill} forceDark={forceDark} />
        <SkeletonBox variant="line" width="84%" height={24} style={{ marginTop: spacing.md }} forceDark={forceDark} />
        <SkeletonBox variant="line" lines={2} height={13} style={{ marginTop: spacing.sm }} forceDark={forceDark} />
        <SkeletonBox variant="line" width="100%" height={8} style={{ marginTop: spacing.base }} forceDark={forceDark} />
        <SkeletonBox variant="card" height={48} borderRadius={radius.inner} style={{ marginTop: spacing.base }} forceDark={forceDark} />
      </AppCard>

      {/* Soluna Companion Strip */}
      <AppCard variant="tinted" padding="comfortable" forceDark={forceDark}>
        <View style={styles.rowTop}>
          <SkeletonBox variant="card" width={48} height={48} borderRadius={radius.inner} forceDark={forceDark} />
          <View style={{ flex: 1, gap: spacing.sm }}>
            <SkeletonBox variant="line" width="58%" height={16} forceDark={forceDark} />
            <SkeletonBox variant="line" lines={2} height={12} forceDark={forceDark} />
          </View>
        </View>
        <SkeletonBox variant="card" height={48} borderRadius={radius.inner} style={{ marginTop: spacing.md }} forceDark={forceDark} />
      </AppCard>

      {/* 3 Quick Actions */}
      <View style={styles.quickRow}>
        {[0, 1, 2].map((i) => (
          <AppCard key={i} padding="base" style={{ flex: 1 }} forceDark={forceDark}>
            <SkeletonBox variant="card" width={40} height={40} borderRadius={radius.badge} forceDark={forceDark} />
            <SkeletonBox variant="line" width="82%" height={13} style={{ marginTop: spacing.sm }} forceDark={forceDark} />
            <SkeletonBox variant="line" width="60%" height={11} style={{ marginTop: spacing.xs }} forceDark={forceDark} />
          </AppCard>
        ))}
      </View>
    </View>
  );
}

/**
 * Matches list screens (Materi chapters, HOTS packages, Ruang Belajar classes/chat, Leaderboard rows).
 */
export function ListCardSkeleton({ count = 4, showLeading = true, compact = false, style, forceDark }) {
  const safeCount = Math.min(8, Math.max(1, Number(count) || 3));
  return (
    <View style={[styles.listWrap, style]}>
      {Array.from({ length: safeCount }).map((_, idx) => (
        <AppCard key={idx} padding={compact ? 'sm' : 'base'} forceDark={forceDark}>
          <View style={styles.rowTop}>
            {showLeading ? (
              <SkeletonBox
                variant="card"
                width={compact ? 38 : 44}
                height={compact ? 38 : 44}
                borderRadius={radius.badge}
                forceDark={forceDark}
              />
            ) : null}
            <View style={{ flex: 1, gap: spacing.sm }}>
              <SkeletonBox variant="line" width={idx % 2 === 0 ? '72%' : '62%'} height={15} forceDark={forceDark} />
              <SkeletonBox variant="line" width={idx % 2 === 0 ? '90%' : '80%'} height={12} forceDark={forceDark} />
              {!compact ? (
                <View style={styles.chipRow}>
                  <SkeletonBox variant="line" width={68} height={22} borderRadius={radius.chip} forceDark={forceDark} />
                  <SkeletonBox variant="line" width={84} height={22} borderRadius={radius.chip} forceDark={forceDark} />
                </View>
              ) : null}
            </View>
          </View>
        </AppCard>
      ))}
    </View>
  );
}

/**
 * Matches ProfileScreen layout: Identity card + 2 stat/league cards + grouped settings menu.
 */
export function ProfileSkeleton({ style, forceDark }) {
  const { theme } = useUiRuntime(forceDark);
  return (
    <View style={[styles.dashboardWrap, { backgroundColor: theme.bg }, style]}>
      {/* Header */}
      <View style={styles.rowBetween}>
        <SkeletonBox variant="line" width={110} height={24} forceDark={forceDark} />
        <SkeletonBox variant="card" width={48} height={48} borderRadius={radius.inner} forceDark={forceDark} />
      </View>

      {/* Identity Card */}
      <AppCard padding="comfortable" forceDark={forceDark}>
        <View style={styles.rowCenter}>
          <SkeletonBox variant="circle" size={64} forceDark={forceDark} />
          <View style={{ flex: 1, gap: spacing.sm }}>
            <SkeletonBox variant="line" width="66%" height={18} forceDark={forceDark} />
            <SkeletonBox variant="line" width="52%" height={13} forceDark={forceDark} />
            <SkeletonBox variant="line" width={116} height={22} borderRadius={radius.chip} forceDark={forceDark} />
          </View>
        </View>
        <View style={[styles.quickRow, { marginTop: spacing.base }]}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: spacing.xs }}>
              <SkeletonBox variant="line" width="70%" height={16} forceDark={forceDark} />
              <SkeletonBox variant="line" width="46%" height={11} forceDark={forceDark} />
            </View>
          ))}
        </View>
      </AppCard>

      {/* 2 Stat / League & Pro Cards */}
      <AppCard padding="comfortable" forceDark={forceDark}>
        <View style={styles.rowCenter}>
          <SkeletonBox variant="circle" size={46} forceDark={forceDark} />
          <View style={{ flex: 1, gap: spacing.xs + 2 }}>
            <SkeletonBox variant="line" width="56%" height={16} forceDark={forceDark} />
            <SkeletonBox variant="line" width="40%" height={13} forceDark={forceDark} />
          </View>
        </View>
        <SkeletonBox variant="line" width="100%" height={8} style={{ marginTop: spacing.md }} forceDark={forceDark} />
      </AppCard>

      <AppCard variant="tinted" padding="comfortable" forceDark={forceDark}>
        <SkeletonBox variant="line" width="48%" height={16} forceDark={forceDark} />
        <SkeletonBox variant="line" lines={2} height={12} style={{ marginTop: spacing.sm }} forceDark={forceDark} />
        <SkeletonBox variant="card" height={54} borderRadius={radius.badge} style={{ marginTop: spacing.md }} forceDark={forceDark} />
      </AppCard>

      {/* Settings Menu Card */}
      <AppCard padding="base" forceDark={forceDark}>
        <View style={{ gap: spacing.base }}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.rowCenter}>
              <SkeletonBox variant="card" width={34} height={34} borderRadius={radius.chip} forceDark={forceDark} />
              <SkeletonBox variant="line" width="60%" height={14} forceDark={forceDark} />
            </View>
          ))}
        </View>
      </AppCard>
    </View>
  );
}

/**
 * Matches quiz question loading card (stem + 4 option rows) to avoid layout shift inside QuizBattleModal.
 */
export function QuizCardSkeleton({ style, forceDark }) {
  return (
    <View style={[styles.listWrap, style]}>
      <AppCard padding="comfortable" forceDark={forceDark}>
        <SkeletonBox variant="line" width={120} height={22} borderRadius={radius.pill} forceDark={forceDark} />
        <SkeletonBox variant="line" lines={3} height={15} style={{ marginTop: spacing.md }} forceDark={forceDark} />
      </AppCard>
      <View style={{ gap: spacing.md }}>
        {[0, 1, 2, 3].map((i) => (
          <AppCard key={i} padding="base" forceDark={forceDark}>
            <View style={styles.rowCenter}>
              <SkeletonBox variant="card" width={32} height={32} borderRadius={radius.chip} forceDark={forceDark} />
              <SkeletonBox variant="line" width={i % 2 === 0 ? '78%' : '64%'} height={14} forceDark={forceDark} />
            </View>
          </AppCard>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dashboardWrap: {
    width: '100%',
    paddingHorizontal: spacing.screen,
    gap: spacing.lg,
  },
  listWrap: {
    width: '100%',
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
