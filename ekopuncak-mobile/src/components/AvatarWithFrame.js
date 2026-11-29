/* ==========================================================================
   EkoPuncak Mobile — Komponen Komposit AvatarWithFrame
   File: ekopuncak-mobile/src/components/AvatarWithFrame.js
   - Ukuran preset: xs (28), sm (36), md (48), lg (72), xl (116) atau angka px
   - 3 Lapisan Presisi:
     1) Avatar user (Inisial / Karakter / Foto Upload) 72% x 72% (borderRadius 18%) saat memakai Border
     2) PNG Border Avatar menimpa penuh (position: absolute, 100%, contain)
     3) PNG Badge Pencapaian di sudut kanan bawah + tooltip saat diketuk
   ========================================================================== */
import React from 'react';
import { Alert, Image, TouchableOpacity } from 'react-native';
import AvatarRenderer from './AvatarRenderer';
import {
  extractEquippedCosmetics,
  getBadgeAsset,
  getCosmeticById,
  sanitizeCosmeticId,
} from '../data/avatarCosmetics';

export const AVATAR_FRAME_SIZES = Object.freeze({
  xs: 28,
  sm: 36,
  md: 48,
  lg: 72,
  xl: 116,
});

export function resolveFrameSize(size) {
  if (typeof size === 'string' && AVATAR_FRAME_SIZES[size]) return AVATAR_FRAME_SIZES[size];
  return Math.max(20, Number(size) || 48);
}

export default function AvatarWithFrame({
  user,
  size = 'md',
  borderId,
  badgeId,
  showBadge = true,
  animated = true,
  celebrate = false,
  popTrigger = 0,
  shuffleTrigger = 0,
  onBadgePress,
  style,
}) {
  const px = resolveFrameSize(size);
  return (
    <AvatarRenderer
      user={user}
      size={px}
      borderId={borderId}
      badgeId={badgeId}
      showBadge={showBadge}
      animated={animated}
      celebrate={celebrate}
      popTrigger={popTrigger}
      shuffleTrigger={shuffleTrigger}
      onBadgePress={onBadgePress}
      style={style}
    />
  );
}

export function BadgeInline({ user, badgeId, size = 18, style }) {
  const resolvedId =
    badgeId !== undefined
      ? sanitizeCosmeticId(badgeId)
      : extractEquippedCosmetics(user || {}).equipped_badge;
  const src = resolvedId ? getBadgeAsset(resolvedId) : null;
  const meta = resolvedId ? getCosmeticById(resolvedId) : null;
  if (!src) return null;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        if (meta) Alert.alert(`Badge ${meta.name}`, meta.requirement);
      }}
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <Image source={src} style={{ width: size, height: size }} resizeMode="contain" fadeDuration={0} />
    </TouchableOpacity>
  );
}
