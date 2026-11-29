/* ==========================================================================
   EkoPuncak Mobile — Komponen Lencana & Penanda Status Verifikasi Guru
   File: ekopuncak-mobile/src/components/TeacherVerificationUI.js
   - TeacherVerifiedBadge: lencana centang hijau "✓ Guru Terverifikasi · PNS/PPPK/Pendidik"
   - TeacherPendingBanner: penanda halus "Menunggu Verifikasi Admin" (2 jalur alami)
   ========================================================================== */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatAsnLabel } from '../utils/teacher-identity-validator';

export function TeacherVerifiedBadge({ status, asnType, onDark = false, compact = false }) {
  if (status !== 'verified') return null;
  const asnLabel = formatAsnLabel(asnType);
  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        {
          backgroundColor: onDark ? 'rgba(255,255,255,0.18)' : '#ECFDF5',
          borderColor: onDark ? 'rgba(255,255,255,0.34)' : '#A7F3D0',
        },
      ]}
    >
      <Ionicons name="checkmark-circle" size={compact ? 12 : 13} color={onDark ? '#D1FAE5' : '#059669'} />
      <Text
        style={[
          styles.badgeTxt,
          compact && styles.badgeTxtCompact,
          { color: onDark ? '#ECFDF5' : '#047857' },
        ]}
        numberOfLines={1}
      >
        Guru Terverifikasi · {asnLabel}
      </Text>
    </View>
  );
}

export function TeacherPendingBanner({ status }) {
  if (status === 'verified') return null;
  return (
    <View style={styles.banner}>
      <View style={styles.bannerIco}>
        <Ionicons name="time-outline" size={16} color="#B45309" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.bannerTitle}>Menunggu Verifikasi Admin</Text>
        <Text style={styles.bannerDesc}>
          Seluruh fitur Portal Guru sudah aktif. Lencana Guru Terverifikasi akan muncul otomatis setelah ditinjau admin atau memakai email @guru.*.belajar.id.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  badgeCompact: { paddingHorizontal: 7, paddingVertical: 2.5 },
  badgeTxt: { fontSize: 11.5, fontWeight: '800' },
  badgeTxtCompact: { fontSize: 10.5 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  bannerIco: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: { fontSize: 12.5, fontWeight: '800', color: '#78350F' },
  bannerDesc: { fontSize: 11.5, fontWeight: '600', color: '#92400E', marginTop: 1, lineHeight: 15.5 },
});
