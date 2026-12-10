// Shared runtime hooks & re-exported centralized haptic utility for UI primitives.
// Works seamlessly inside <ThemeProvider> AND standalone (falls back to OS color scheme & Reduce Motion).
// Cycle-free: pure haptic state lives in `src/utils/haptics.js`.

import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getThemeColors } from '../../theme/tokens';
import {
  getHapticPreferences,
  setHapticPreferences,
  triggerHaptic,
} from '../../utils/haptics';

export { getHapticPreferences, setHapticPreferences, triggerHaptic };

/**
 * Resolves live theme colors (Light/Dark + High Contrast) and Reduce Motion
 * from both ThemeContext and OS AccessibilityInfo.
 */
export function useUiRuntime(forceDark) {
  const themeCtx = useTheme();
  const systemScheme = useColorScheme();
  const [osReduceMotion, setOsReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          const active = Boolean(enabled);
          setOsReduceMotion(active);
          if (active) setHapticPreferences({ reduceMotion: true });
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      if (mounted) {
        const active = Boolean(enabled);
        setOsReduceMotion(active);
        setHapticPreferences({
          reduceMotion: active || Boolean(themeCtx?.accessibility?.reduceMotion),
        });
      }
    });

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, [themeCtx?.accessibility?.reduceMotion]);

  const isDark =
    typeof forceDark === 'boolean'
      ? forceDark
      : typeof themeCtx?.isDark === 'boolean'
      ? themeCtx.isDark
      : systemScheme === 'dark';

  const highContrast = Boolean(themeCtx?.accessibility?.highContrast);
  const reduceMotion = Boolean(themeCtx?.reduceMotion || osReduceMotion);
  const textScale = Number(themeCtx?.textScale) || 1;

  const theme = useMemo(() => {
    if (typeof forceDark !== 'boolean' && themeCtx?.theme?.surface && themeCtx?.theme?.onAccent) {
      return themeCtx.theme;
    }
    return getThemeColors(isDark, { highContrast });
  }, [forceDark, themeCtx?.theme, isDark, highContrast]);

  return {
    theme,
    isDark,
    reduceMotion,
    highContrast,
    textScale,
  };
}
