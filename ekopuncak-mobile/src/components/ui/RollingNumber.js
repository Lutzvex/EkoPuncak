// RollingNumber — Calm, tabular-nums animated counter (600-800ms cubic ease-out, zero jitter).
// Instantly snaps when Reduce Motion is enabled, and supports `paused` + `delayMs` so XP/Streak
// on Beranda & Profil visibly roll upward right after CelebrationModal closes.

import React, { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { typography } from '../../theme/tokens';
import { useUiRuntime } from './uiRuntime';

function defaultFormatId(n) {
  const rounded = Math.round(Number(n) || 0);
  const absStr = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-${absStr}` : absStr;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export default function RollingNumber({
  value = 0,
  startFrom,
  prefix = '',
  suffix = '',
  formatter = defaultFormatId,
  duration = 680,
  delayMs = 0,
  paused = false,
  style,
  numberOfLines = 1,
  accessibilityLabel,
  testID,
}) {
  const { reduceMotion } = useUiRuntime();
  const safeTarget = Number.isFinite(Number(value)) ? Number(value) : 0;
  const initialVal =
    startFrom !== undefined && startFrom !== null && Number.isFinite(Number(startFrom))
      ? Number(startFrom)
      : safeTarget;

  const [displayValue, setDisplayValue] = useState(initialVal);
  const currentDisplayedRef = useRef(initialVal);
  const rafRef = useRef(null);
  const delayTimerRef = useRef(null);

  useEffect(() => {
    // Cleanup any active animation frame / pending timer
    const cleanup = () => {
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (rafRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    cleanup();

    if (paused) {
      return cleanup;
    }

    const from = currentDisplayedRef.current;
    const to = safeTarget;

    if (from === to) {
      return cleanup;
    }

    if (reduceMotion || duration <= 0) {
      currentDisplayedRef.current = to;
      setDisplayValue(to);
      return cleanup;
    }

    const startRolling = () => {
      const safeDuration = Math.max(200, Math.min(1000, Number(duration) || 680));
      const startTime = Date.now();

      const step = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / safeDuration);
        const eased = easeOutCubic(progress);
        const nextVal = from + (to - from) * eased;
        currentDisplayedRef.current = nextVal;
        setDisplayValue(nextVal);

        if (progress < 1 && typeof requestAnimationFrame === 'function') {
          rafRef.current = requestAnimationFrame(step);
        } else {
          currentDisplayedRef.current = to;
          setDisplayValue(to);
          rafRef.current = null;
        }
      };

      if (typeof requestAnimationFrame === 'function') {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentDisplayedRef.current = to;
        setDisplayValue(to);
      }
    };

    if (delayMs > 0) {
      delayTimerRef.current = setTimeout(startRolling, delayMs);
    } else {
      startRolling();
    }

    return cleanup;
  }, [delayMs, duration, paused, reduceMotion, safeTarget]);

  const formatted = `${prefix}${formatter(displayValue)}${suffix}`;

  return (
    <Text
      testID={testID}
      numberOfLines={numberOfLines}
      accessibilityLabel={accessibilityLabel || `${prefix}${formatter(safeTarget)}${suffix}`}
      style={[typography.tabularNums, style]}
    >
      {formatted}
    </Text>
  );
}
