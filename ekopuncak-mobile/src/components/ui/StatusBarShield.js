// StatusBarShield — Solid top safe-area shield placed OUTSIDE ScrollView / FlatList.
// Guarantees scrolled titles, cards, and headers NEVER bleed behind Android clock / battery icons.

import React from 'react';
import { Platform, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiRuntime } from './uiRuntime';

export default function StatusBarShield({ backgroundColor, extraHeight = 0, forceDark }) {
  const insets = useSafeAreaInsets();
  const { theme } = useUiRuntime(forceDark);
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const height = Math.max(insets.top, androidTop, 0) + extraHeight;

  if (height <= 0) return null;

  return (
    <View
      pointerEvents="none"
      style={{
        width: '100%',
        height,
        backgroundColor: backgroundColor || theme.bg,
        zIndex: 20,
      }}
    />
  );
}
