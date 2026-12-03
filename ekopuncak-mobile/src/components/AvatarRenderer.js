import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import EkoAvatarCanvas, {
  DEFAULT_CHARACTER,
  normalizeCharacterConfig,
} from './EkoAvatarCanvas';
import {
  extractEquippedCosmetics,
  getBadgeAsset,
  getBorderAsset,
  getBorderInnerRatio,
  getCosmeticById,
  localizeCosmetic,
  sanitizeCosmeticId,
} from '../data/avatarCosmetics';
import { useTheme } from '../context/ThemeContext';

export const INITIAL_THEMES = [
  { id: 's-emerald', label: 'Hijau Zamrud', colors: ['#059669', '#059669'], bg: '#059669' },
  { id: 's-navy', label: 'Navy', colors: ['#1E293B', '#1E293B'], bg: '#1E293B' },
  { id: 's-blue', label: 'Biru Resmi', colors: ['#2563EB', '#2563EB'], bg: '#2563EB' },
  { id: 's-maroon', label: 'Merah Marun', colors: ['#B91C1C', '#B91C1C'], bg: '#B91C1C' },
  { id: 's-teal', label: 'Teal', colors: ['#0F766E', '#0F766E'], bg: '#0F766E' },
  { id: 's-indigo', label: 'Indigo', colors: ['#4F46E5', '#4F46E5'], bg: '#4F46E5' },
  { id: 'g-emerald', label: 'Emerald Puncak', colors: ['#10B981', '#047857'], bg: 'linear-gradient(135deg, #10B981, #047857)' },
  { id: 'g-sky', label: 'Langit Biru', colors: ['#0EA5E9', '#0369A1'], bg: 'linear-gradient(135deg, #0EA5E9, #0369A1)' },
  { id: 'g-indigo', label: 'Indigo Malam', colors: ['#6366F1', '#4338CA'], bg: 'linear-gradient(135deg, #6366F1, #4338CA)' },
  { id: 'g-amber', label: 'Mentari Senja', colors: ['#F59E0B', '#B45309'], bg: 'linear-gradient(135deg, #F59E0B, #B45309)' },
  { id: 'g-rose', label: 'Aurora Merah', colors: ['#EC4899', '#BE185D'], bg: 'linear-gradient(135deg, #EC4899, #BE185D)' },
  { id: 'g-violet', label: 'Lembayung Violet', colors: ['#8B5CF6', '#5B21B6'], bg: 'linear-gradient(135deg, #8B5CF6, #5B21B6)' },
];

export const INITIAL_FONTS = [
  { id: 'display', label: 'Modern Bold', weight: '900', style: 'normal', family: undefined },
  { id: 'rounded', label: 'Bulat Ceria', weight: '800', style: 'normal', family: undefined },
  { id: 'serif', label: 'Klasik Serif', weight: '700', style: 'italic', family: 'serif' },
  { id: 'mono', label: 'Tech Mono', weight: '800', style: 'normal', family: 'monospace' },
];

export const defaultBuilder = () => DEFAULT_CHARACTER();

const PLACEHOLDER_INITIALS = new Set(['', 'PB', 'NP', '??', 'USER']);

const TRAILING_DEGREE_RE = /^(?:s\.?pd\.?i?|m\.?pd\.?i?|s\.?e\.?|m\.?e\.?|m\.?si\.?|s\.?si\.?|s\.?sos\.?|m\.?sos\.?|s\.?h\.?|m\.?h\.?|s\.?kom\.?|m\.?kom\.?|s\.?ak\.?|m\.?ak\.?|s\.?ag\.?|m\.?ag\.?|s\.?psi\.?|m\.?psi\.?|s\.?t\.?|m\.?t\.?|s\.?ip\.?|m\.?ip\.?|m\.?m\.?|mba|ph\.?d\.?|gr\.?|b\.?ed\.?|m\.?ed\.?|akt\.?|ca|cpa|dr\.?|dra\.?|drs\.?|prof\.?|ir\.?|s\.?hum\.?|m\.?hum\.?)$/i;
const NAME_PREFIX_SKIP_RE = /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i;

/**
 * Ekstrak nama panggilan konsisten di seluruh layar Mobile & Web
 * (mis. "Muhammad Dzaky Pratama" -> "Dzaky", identik dengan EkoTutor Web & Mobile).
 */
export function getPreferredFirstName(fullName, fallback = 'Pendaki') {
  const clean = String(fullName || '').split(',')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length > 1 && NAME_PREFIX_SKIP_RE.test(parts[0])) {
    return parts[1];
  }
  return parts[0];
}

export function autoInitials(fullName, fallback = 'EP') {
  let clean = String(fullName || '').trim();
  if (!clean) return fallback;
  // Hapus gelar belakang setelah koma (mis. ", M.Pd.", ", S.E., M.M.")
  clean = clean.split(',')[0].trim();
  // Abaikan gelar depan umum (Prof., Dr., Dra., Drs., Ir., H., Hj., dll.)
  const prefixRe = /^(prof|dr|dra|drs|ir|kh|ust|ustadz|ustadzah|h|hj|ibu|bapak|pak|bu)\.?\s+/i;
  while (prefixRe.test(clean)) {
    clean = clean.replace(prefixRe, '').trim();
  }
  const parts = clean.split(/\s+/).filter((p) => p && !/^[A-Za-z]\.$/.test(p));
  // Abaikan gelar belakang akademik tanpa koma (mis. "Lia Marliana S.pd" -> "LM")
  while (parts.length > 1 && TRAILING_DEGREE_RE.test(parts[parts.length - 1].replace(/[,;()]+/g, ''))) {
    parts.pop();
  }
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function resolveUserInitials(cfgInitials, userInitials, fullName, email) {
  const nameStr = String(fullName || '').trim();
  const hasRealName = Boolean(nameStr && !/^pendaki(\s+baru)?$/i.test(nameStr));
  const derived = hasRealName
    ? autoInitials(nameStr)
    : email
      ? autoInitials(String(email).split('@')[0].replace(/[._-]+/g, ' '))
      : 'EP';

  const c1 = String(cfgInitials || '').trim().toUpperCase().slice(0, 2);
  if (c1 && !PLACEHOLDER_INITIALS.has(c1)) return c1;
  const c2 = String(userInitials || '').trim().toUpperCase().slice(0, 2);
  if (c2 && !PLACEHOLDER_INITIALS.has(c2)) return c2;
  return derived;
}

export function normalizeAvatarConfig(userObj = {}) {
  const rawCfg = userObj?.avatarConfig || userObj?.avatar_config || null;
  const avMeta = userObj?.avatar_meta && typeof userObj.avatar_meta === 'object' ? userObj.avatar_meta : null;
  const mergedCfg = {
    ...(avMeta?.avatarConfig && typeof avMeta.avatarConfig === 'object' ? avMeta.avatarConfig : {}),
    ...(rawCfg && typeof rawCfg === 'object' ? rawCfg : {}),
  };
  const name = userObj?.name || userObj?.full_name || userObj?.fullName || '';
  const email = userObj?.email || '';
  const rawUpload =
    mergedCfg.uploadDataUrl ||
    userObj?.avatarUrl ||
    userObj?.avatar_url ||
    userObj?.avatarImage ||
    userObj?.avatar_image ||
    avMeta?.avatarUrl ||
    avMeta?.avatarImage ||
    '';

  const isTeacher =
    userObj?.role === 'teacher' ||
    mergedCfg.type === 'teacher_pasfoto' ||
    userObj?.avatarType === 'teacher_pasfoto';

  const rawType =
    mergedCfg.type ||
    userObj?.avatarType ||
    avMeta?.avatarType ||
    (rawUpload ? 'upload' : 'initial');

  let type = 'initial';
  if (rawType === 'upload' || rawType === 'image') type = 'upload';
  else if (rawType === 'builder' || rawType === 'character' || rawType === 'icon') {
    // Migrasi aman karakter SVG lama / ikon lama -> karakter modular PNG v2
    type = 'builder';
  } else if (rawType === 'teacher_pasfoto') {
    type = rawUpload ? 'upload' : 'initial';
  }

  // Kompatibilitas mundur: guru lama dengan teacher_avatar_bg ('blue'/'red') -> Inisial Biru/Merah
  const legacyTeacherBg = userObj?.teacherAvatarBg || userObj?.teacher_avatar_bg || '';
  let defaultIniColor = isTeacher ? '#059669' : INITIAL_THEMES[6].bg;
  if (isTeacher && !mergedCfg.initialColor && !userObj?.avatarColor && !avMeta?.avatarColor) {
    if (legacyTeacherBg === 'red') defaultIniColor = '#B91C1C';
    else if (legacyTeacherBg === 'blue') defaultIniColor = '#2563EB';
  }

  const eqCos = extractEquippedCosmetics(userObj);

  const out = {
    version: 3,
    type,
    initials: resolveUserInitials(
      mergedCfg.initials,
      userObj?.avatarInitials || avMeta?.avatarInitials || userObj?.avatar_initials,
      name,
      email
    ),
    initialColor:
      mergedCfg.initialColor ||
      userObj?.avatarColor ||
      avMeta?.avatarColor ||
      defaultIniColor,
    initialFont: mergedCfg.initialFont || 'display',
    builder: normalizeCharacterConfig(mergedCfg.builder),
    uploadDataUrl: rawUpload,
    equipped_border: eqCos.equipped_border || null,
    equipped_badge: eqCos.equipped_badge || null,
    unlocked_cosmetics: Array.isArray(eqCos.unlocked_cosmetics) ? eqCos.unlocked_cosmetics : [],
    history: Array.isArray(mergedCfg.history) ? mergedCfg.history : [],
  };

  if (out.type === 'upload' && !out.uploadDataUrl) {
    out.type = 'initial';
  }
  return out;
}

export function resolveBgColors(bgStr) {
  const found = INITIAL_THEMES.find((t) => t.bg === bgStr);
  if (found) return found.colors;
  if (typeof bgStr === 'string' && bgStr.startsWith('#')) return [bgStr, bgStr];
  const hexes = String(bgStr || '').match(/#[0-9a-fA-F]{6}/g);
  if (hexes && hexes.length >= 2) return [hexes[0], hexes[1]];
  if (hexes && hexes.length === 1) return [hexes[0], hexes[0]];
  return ['#10B981', '#047857'];
}

export default function AvatarRenderer({
  user,
  size = 40,
  animated = true,
  celebrate = false,
  popTrigger = 0,
  shuffleTrigger = 0,
  borderId,
  badgeId,
  showBadge = true,
  raw = false,
  roundedSquare = false,
  onBadgePress,
  style,
}) {
  const themeCtx = useTheme();
  const t = themeCtx?.t;
  const cfg = normalizeAvatarConfig(user || {});
  const px = Math.max(16, Number(size) || 40);
  const isTeacher = user?.role === 'teacher';

  const resolvedBorderId = isTeacher
    ? null
    : borderId !== undefined
      ? sanitizeCosmeticId(borderId)
      : cfg.equipped_border;
  const resolvedBadgeId = isTeacher
    ? null
    : badgeId !== undefined
      ? sanitizeCosmeticId(badgeId)
      : cfg.equipped_badge;
  const borderSrc = !raw && resolvedBorderId ? getBorderAsset(resolvedBorderId) : null;
  const badgeSrc = !raw && showBadge && resolvedBadgeId ? getBadgeAsset(resolvedBadgeId) : null;
  const badgeMeta = badgeSrc ? getCosmeticById(resolvedBadgeId) : null;

  const renderInnerCore = (innerSize, isFramed) => {
    const rad = isFramed ? Math.max(4, Math.round(innerSize * 0.14)) : innerSize / 2;

    if (cfg.type === 'upload' && cfg.uploadDataUrl) {
      return (
        <View
          style={[
            styles.circle,
            { width: innerSize, height: innerSize, borderRadius: rad, backgroundColor: '#0F172A' },
          ]}
        >
          <Image
            source={{ uri: cfg.uploadDataUrl }}
            style={{ width: innerSize, height: innerSize, borderRadius: rad }}
            resizeMode="cover"
          />
        </View>
      );
    }

    if (cfg.type === 'builder') {
      return (
        <View
          style={[
            styles.circle,
            { width: innerSize, height: innerSize, borderRadius: rad },
          ]}
        >
          <EkoAvatarCanvas
            config={cfg.builder}
            size={innerSize}
            animated={animated}
            celebrate={celebrate}
            popTrigger={popTrigger}
            shuffleTrigger={shuffleTrigger}
            roundedSquare={isFramed}
          />
        </View>
      );
    }

    const colors = resolveBgColors(cfg.initialColor);
    const fontMeta =
      INITIAL_FONTS.find((f) => f.id === cfg.initialFont || (cfg.initialFont === 'modern' && f.id === 'display')) ||
      INITIAL_FONTS[0];
    const ini = (cfg.initials || autoInitials(user?.name || user?.fullName || user?.email || 'EP')).slice(0, 2);

    return (
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.circle,
          { width: innerSize, height: innerSize, borderRadius: rad },
        ]}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: Math.round(innerSize * 0.38),
            fontWeight: fontMeta.weight,
            fontStyle: fontMeta.style,
            fontFamily: fontMeta.family,
          }}
        >
          {ini}
        </Text>
      </LinearGradient>
    );
  };

  if (raw || (!borderSrc && !badgeSrc)) {
    return (
      <View style={[{ width: px, height: px }, style]}>
        {renderInnerCore(px, Boolean(roundedSquare))}
      </View>
    );
  }

  const hasBorder = Boolean(borderSrc);
  const innerRatio = hasBorder ? getBorderInnerRatio(resolvedBorderId) : 1;
  const innerSize = hasBorder ? Math.max(16, Math.round(px * innerRatio)) : px;
  const badgeSize = Math.max(14, Math.min(42, Math.round(px * (px >= 72 ? 0.34 : 0.4))));
  const badgeOffset = -Math.max(2, Math.round(px * 0.05));
  const badgeLoc = badgeMeta ? localizeCosmetic(badgeMeta, t) : null;
  const badgeName = badgeLoc?.name || badgeMeta?.name || 'Badge';
  const badgeReq = badgeLoc?.requirement || badgeMeta?.requirement || '';

  const handleBadgeTap = () => {
    if (typeof onBadgePress === 'function') {
      onBadgePress(badgeMeta);
      return;
    }
    if (badgeMeta) {
      Alert.alert(badgeName, badgeReq);
    }
  };

  return (
    <View style={[styles.frameWrap, { width: px, height: px }, style]}>
      {renderInnerCore(innerSize, hasBorder)}
      {hasBorder ? (
        <Image
          source={borderSrc}
          style={styles.borderImg}
          resizeMode="contain"
          pointerEvents="none"
          fadeDuration={0}
        />
      ) : null}
      {badgeSrc ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleBadgeTap}
          accessibilityLabel={badgeMeta ? `Badge ${badgeName}` : 'Badge Pencapaian'}
          style={[
            styles.badgeWrap,
            {
              width: badgeSize,
              height: badgeSize,
              right: badgeOffset,
              bottom: badgeOffset,
            },
          ]}
        >
          <Image
            source={badgeSrc}
            style={{ width: badgeSize, height: badgeSize }}
            resizeMode="contain"
            fadeDuration={0}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export { EkoAvatarCanvas };

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frameWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  borderImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 2,
  },
  badgeWrap: {
    position: 'absolute',
    zIndex: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
