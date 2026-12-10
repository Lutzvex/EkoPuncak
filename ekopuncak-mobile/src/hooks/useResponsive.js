// Responsive Material 3 Layout Hook for Android Phones, Portrait Tablets, Landscape Tablets & Split-Screen.
// Reactive to live window dimension changes (rotation / Android multi-window split-screen) with zero remounting.

import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const BREAKPOINTS = Object.freeze({
  MEDIUM_MIN: 600,
  EXPANDED_MIN: 840,
});

export const CONTENT_MAX_WIDTHS = Object.freeze({
  dashboard: 1040,
  hub: 1040,
  reading: 720,
  sheet: 540,
  floatingDock: 520,
  navRailWidth: 88,
});

/**
 * Pure breakpoint resolver (unit-testable across 360dp phone, 768dp portrait tablet, 1024dp landscape tablet).
 * @param {number} width
 * @param {number} height
 * @param {{ top?: number, right?: number, bottom?: number, left?: number }} [insets]
 */
export function resolveResponsiveMetrics(width = 390, height = 844, insets = {}) {
  const safeW = Math.max(0, Number(width) || 0);
  const safeH = Math.max(0, Number(height) || 0);
  const isCompact = safeW < BREAKPOINTS.MEDIUM_MIN;
  const isMedium = safeW >= BREAKPOINTS.MEDIUM_MIN && safeW < BREAKPOINTS.EXPANDED_MIN;
  const isExpanded = safeW >= BREAKPOINTS.EXPANDED_MIN;
  const isTablet = safeW >= BREAKPOINTS.MEDIUM_MIN;
  const breakpoint = isExpanded ? 'expanded' : isMedium ? 'medium' : 'compact';
  const gridColumns = isTablet ? 2 : 1;
  const horizontalPadding = isExpanded ? 28 : isMedium ? 24 : 20;

  return {
    width: safeW,
    height: safeH,
    breakpoint,
    isCompact,
    isMedium,
    isExpanded,
    isTablet,
    isLandscape: safeW > safeH,
    isSmallPhone: safeW < 375,
    gridColumns,
    horizontalPadding,
    contentMaxWidth: CONTENT_MAX_WIDTHS,
    navMode: isExpanded ? 'rail' : isMedium ? 'dock' : 'bar',
    insets: {
      top: Number(insets?.top) || 0,
      right: Number(insets?.right) || 0,
      bottom: Number(insets?.bottom) || 0,
      left: Number(insets?.left) || 0,
    },
  };
}

/**
 * React hook returning reactive Material 3 breakpoints, grid column counts, max widths, and safe-area insets.
 */
export default function useResponsive() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return useMemo(
    () => resolveResponsiveMetrics(width, height, insets),
    [width, height, insets.top, insets.right, insets.bottom, insets.left]
  );
}
