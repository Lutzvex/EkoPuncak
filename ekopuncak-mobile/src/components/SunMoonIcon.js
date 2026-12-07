// Lucide-matching SunMoon icon in pure React Native SVG
import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function SunMoonIcon({ size = 20, color = '#0EA5E9', strokeWidth = 2 }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4" />
      <Path d="M12 2v2" />
      <Path d="M12 20v2" />
      <Path d="m4.9 4.9 1.4 1.4" />
      <Path d="m17.7 17.7 1.4 1.4" />
      <Path d="M2 12h2" />
      <Path d="M20 12h2" />
      <Path d="m6.3 17.7-1.4 1.4" />
      <Path d="m19.1 4.9-1.4 1.4" />
    </Svg>
  );
}
