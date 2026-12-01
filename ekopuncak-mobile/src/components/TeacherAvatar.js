/* ==========================================================================
   EkoPuncak Mobile — Komponen Avatar Guru Terpadu (3 Opsi Seragam dengan Siswa)
   File: ekopuncak-mobile/src/components/TeacherAvatar.js
   - Menggunakan ulang <AvatarRenderer /> & <AvatarStudioModal /> yang sama
     persis dengan akun Siswa (1. Inisial, 2. Karakter Vektor 2D, 3. Upload Foto).
   - Kompatibilitas mundur: akun guru lama dengan `teacher_avatar_bg`
     ('blue'/'red') tanpa `avatar_config`/`avatar_url` otomatis tampil sebagai
     Avatar Inisial berwarna Biru (#2563EB) / Merah (#B91C1C).
   ========================================================================== */
import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AvatarRenderer from './AvatarRenderer';
import AvatarStudioModal from './AvatarStudioModal';

export const TEACHER_INITIAL_PALETTES = [
  { id: 'emerald', label: 'Hijau Zamrud', hex: '#059669' },
  { id: 'navy', label: 'Navy', hex: '#1E293B' },
  { id: 'blue', label: 'Biru Resmi', hex: '#2563EB' },
  { id: 'maroon', label: 'Merah Marun', hex: '#B91C1C' },
  { id: 'teal', label: 'Teal', hex: '#0F766E' },
  { id: 'indigo', label: 'Indigo', hex: '#4F46E5' },
];

const TRAILING_DEGREE_RE = /^(?:s\.?pd\.?i?|m\.?pd\.?i?|s\.?e\.?|m\.?e\.?|m\.?si\.?|s\.?si\.?|s\.?sos\.?|m\.?sos\.?|s\.?h\.?|m\.?h\.?|s\.?kom\.?|m\.?kom\.?|s\.?ak\.?|m\.?ak\.?|s\.?ag\.?|m\.?ag\.?|s\.?psi\.?|m\.?psi\.?|s\.?t\.?|m\.?t\.?|s\.?ip\.?|m\.?ip\.?|m\.?m\.?|mba|ph\.?d\.?|gr\.?|b\.?ed\.?|m\.?ed\.?|akt\.?|ca|cpa|dr\.?|dra\.?|drs\.?|prof\.?|ir\.?|s\.?hum\.?|m\.?hum\.?)$/i;

export function extractTeacherInitials(name, fallback = 'GR') {
  let clean = String(name || '').trim();
  if (!clean) return fallback;
  clean = clean.split(',')[0].trim();
  const prefixRe = /^(prof|dr|dra|drs|ir|kh|ust|ustadz|ustadzah|h|hj|ibu|bapak|pak|bu)\.?\s+/i;
  while (prefixRe.test(clean)) {
    clean = clean.replace(prefixRe, '').trim();
  }
  const parts = clean.split(/\s+/).filter((p) => p && !/^[A-Za-z]\.$/.test(p));
  while (parts.length > 1 && TRAILING_DEGREE_RE.test(parts[parts.length - 1].replace(/[,;()]+/g, ''))) {
    parts.pop();
  }
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function TeacherAvatar({
  user = {},
  name,
  avatarUrl,
  avatarConfig,
  bgColor,
  size = 46,
  showBadge = true,
  animated = true,
}) {
  const px = Math.max(26, Number(size) || 46);
  const badgeSize = Math.max(15, Math.round(px * 0.3));
  const mergedUser = {
    ...(user && typeof user === 'object' ? user : {}),
    role: 'teacher',
    name: name || user?.name || user?.full_name || user?.fullName || 'Guru Ekonomi',
    ...(avatarUrl !== undefined ? { avatarUrl, avatar_url: avatarUrl } : {}),
    ...(avatarConfig
      ? { avatarConfig: { ...avatarConfig, equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] } }
      : {}),
    ...(bgColor ? { teacherAvatarBg: bgColor, teacher_avatar_bg: bgColor } : {}),
  };

  return (
    <View style={{ width: px, height: px, position: 'relative' }}>
      <AvatarRenderer
        user={mergedUser}
        size={px}
        animated={animated}
        raw
        borderId={null}
        badgeId={null}
        showBadge={false}
      />
      {showBadge && px >= 36 && (
        <View
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeSize / 2,
            backgroundColor: '#059669',
            borderWidth: 2,
            borderColor: '#FFFFFF',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="book" size={Math.max(8, Math.round(badgeSize * 0.56))} color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}

export function TeacherAvatarModal({ visible, user, onSave, onClose }) {
  const teacherUser = {
    ...(user && typeof user === 'object' ? user : {}),
    role: 'teacher',
  };

  return (
    <AvatarStudioModal
      visible={Boolean(visible)}
      user={teacherUser}
      isTeacher
      title="Studio Avatar Guru"
      subtitle="Inisial, Karakter Vektor 2D, atau Upload Foto"
      onSave={onSave}
      onClose={onClose}
    />
  );
}
