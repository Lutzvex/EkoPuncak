// EkoPuncak Mobile Portal Guru — Tab 4: Profil Guru
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import TeacherAvatar, { TeacherAvatarModal } from '../../components/TeacherAvatar';
import AccountSecurityCard from '../../components/AccountSecurityCard';
import DeleteAccountModal from '../../components/DeleteAccountModal';
import BrandLogo from '../../components/BrandLogo';
import {
  TeacherPendingBanner,
  TeacherVerifiedBadge,
} from '../../components/TeacherVerificationUI';
import {
  checkTeacherIdentityAvailable,
  formatNip,
  formatNuptk,
  registerLocalIdentity,
  updateTeacherProfileCloud,
  validateTeacherIdentities,
} from '../../utils/teacher-service';

export default function TeacherProfileScreen() {
  const { state, updateProfile, signOut } = useSyncState();
  const { theme, themeMode, setThemeMode } = useTheme();
  const ob = useOnboarding();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [name, setName] = useState(user.name || '');
  const [school, setSchool] = useState(user.schoolName || user.school || '');
  const [nip, setNip] = useState(user.nip ? formatNip(user.nip) : '');
  const [nuptk, setNuptk] = useState(user.nuptk ? formatNuptk(user.nuptk) : '');
  const [subject, setSubject] = useState(user.subjectFocus || 'Ekonomi SMA');
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !school.trim()) {
      Alert.alert('Lengkapi Data', 'Nama guru dan nama sekolah wajib diisi.');
      return;
    }
    const idCheck = validateTeacherIdentities({ nuptk, nip });
    if (!idCheck.ok) {
      Alert.alert('Identitas Guru Tidak Valid', idCheck.error);
      return;
    }
    setSaving(true);
    const avail = await checkTeacherIdentityAvailable({
      nuptk: idCheck.nuptk,
      nip: idCheck.nip,
      excludeUserId: user.id,
    });
    if (!avail.available) {
      setSaving(false);
      Alert.alert('Nomor Sudah Terdaftar', avail.error || 'Nomor identitas ini sudah dipakai akun guru lain.');
      return;
    }
    updateProfile({
      name: name.trim(),
      school: school.trim(),
      schoolName: school.trim(),
      nuptk: idCheck.nuptk || '',
      nip: idCheck.nip || '',
      teacherAsnType: idCheck.asnType || null,
      teacher_asn_type: idCheck.asnType || null,
      subjectFocus: subject.trim() || 'Ekonomi SMA',
    });
    const upRes = await updateTeacherProfileCloud(user.id, {
      email: user.email || '',
      full_name: name.trim(),
      school: school.trim(),
      nuptk: idCheck.nuptk,
      nip: idCheck.nip,
      teacher_asn_type: idCheck.asnType || null,
      subject_focus: subject.trim() || 'Ekonomi SMA',
    });
    if (upRes && !upRes.cloud) {
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.warn('[EkoPuncak Mobile TeacherProfile] Sinkron profil ke Supabase tertunda:', upRes.error || 'unknown');
      }
    }
    await registerLocalIdentity({ nuptk: idCheck.nuptk, nip: idCheck.nip, email: user.email });
    setSaving(false);
    Alert.alert('Tersimpan', 'Profil pendidik berhasil diperbarui.');
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <BrandLogo size={36} onDark={theme.isDark} />
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Profil Pendidik</Text>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted }}>Portal Guru EkoPuncak</Text>
          </View>
        </View>

        <TeacherPendingBanner
          status={user.verificationStatus || user.verification_status}
        />

        {/* Kartu Avatar & Identitas */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center' }]}>
          <TouchableOpacity onPress={() => setAvatarModalOpen(true)} activeOpacity={0.85}>
            <TeacherAvatar user={user} size={82} />
          </TouchableOpacity>
          <Text style={[styles.nameTxt, { color: theme.text }]}>{user.name || 'Guru Ekonomi'}</Text>
          <TeacherVerifiedBadge
            status={user.verificationStatus || user.verification_status}
            asnType={user.teacherAsnType || user.teacher_asn_type}
          />
          {Boolean(user.nip) && (
            <Text style={[styles.metaTxt, { color: theme.muted }]}>
              NIP / NI PPPK: {formatNip(user.nip)}
            </Text>
          )}
          {Boolean(user.nuptk) && (
            <Text style={[styles.metaTxt, { color: theme.muted }]}>
              NUPTK: {formatNuptk(user.nuptk)}
            </Text>
          )}
          {!user.nip && !user.nuptk && (
            <Text style={[styles.metaTxt, { color: theme.muted }]}>Identitas NIP/NUPTK belum diisi</Text>
          )}
          <Text style={[styles.metaTxt, { color: theme.muted }]}>{user.email || ''}</Text>
          <TouchableOpacity onPress={() => setAvatarModalOpen(true)} style={styles.photoBtn} activeOpacity={0.85}>
            <Ionicons name="color-palette-outline" size={16} color="#047857" />
            <Text style={styles.photoBtnTxt}>Ubah Avatar Guru</Text>
          </TouchableOpacity>
        </View>

        {/* Form Identitas Guru */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.secTitle, { color: theme.text }]}>Identitas &amp; Sekolah</Text>

          <Text style={[styles.label, { color: theme.muted }]}>Nama Lengkap &amp; Gelar</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />

          <Text style={[styles.label, { color: theme.muted }]}>Nama Sekolah</Text>
          <TextInput
            value={school}
            onChangeText={setSchool}
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />

          <Text style={[styles.label, { color: theme.muted }]}>NIP / NI PPPK (18 Digit)</Text>
          <TextInput
            value={nip}
            onChangeText={(v) => setNip(formatNip(v))}
            placeholder="19850412 201001 2 004"
            placeholderTextColor={theme.faint}
            keyboardType="number-pad"
            maxLength={21}
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />

          <Text style={[styles.label, { color: theme.muted }]}>NUPTK (16 Digit)</Text>
          <TextInput
            value={nuptk}
            onChangeText={(v) => setNuptk(formatNuptk(v))}
            placeholder="1234-5678-9012-3456"
            placeholderTextColor={theme.faint}
            keyboardType="number-pad"
            maxLength={19}
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />
          <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted }}>
            Wajib isi minimal salah satu (NIP 18 digit atau NUPTK 16 digit). Anda dapat melengkapi keduanya.
          </Text>

          <Text style={[styles.label, { color: theme.muted }]}>Fokus Mata Pelajaran</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />

          <TouchableOpacity disabled={saving} onPress={handleSave} style={styles.saveBtn} activeOpacity={0.85}>
            <Text style={styles.saveBtnTxt}>{saving ? 'Menyimpan…' : 'Simpan Perubahan'}</Text>
          </TouchableOpacity>
        </View>

        {/* Panduan Pendidik & Mulai Cepat */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.secTitle, { color: theme.text }]}>Panduan Pendidik &amp; Mulai Cepat</Text>
          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, lineHeight: 18 }}>
            Lihat Skenario 5 Menit Pertama di Kelas, ringkasan fitur inti Portal Guru, atau tampilkan kembali kartu Mulai Cepat Pendidik.
          </Text>
          <TouchableOpacity
            onPress={() => ob?.openGuideModal?.()}
            activeOpacity={0.85}
            style={{
              marginTop: 6,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              minHeight: 44,
              borderRadius: 12,
              backgroundColor: theme.isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
              borderWidth: 1,
              borderColor: theme.isDark ? 'rgba(52,211,153,0.4)' : '#A7F3D0',
              paddingHorizontal: 14,
            }}
          >
            <Ionicons name="book-outline" size={17} color={theme.isDark ? '#6EE7B7' : '#047857'} />
            <Text style={{ fontSize: 13, fontWeight: '800', color: theme.isDark ? '#6EE7B7' : '#047857' }}>
              Buka Panduan Pendidik
            </Text>
          </TouchableOpacity>
        </View>

        {/* Keamanan Akun Guru (Ganti Email & Ganti Password) */}
        <AccountSecurityCard />

        {/* Tema & Keluar */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.secTitle, { color: theme.text }]}>Tampilan Aplikasi</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[
              { id: 'light', label: 'Terang' },
              { id: 'dark', label: 'Gelap' },
            ].map((m) => {
              const act = themeMode === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setThemeMode(m.id)}
                  style={[
                    styles.themePill,
                    { backgroundColor: act ? '#ECFDF5' : theme.bgSoft, borderColor: act ? '#059669' : theme.border },
                  ]}
                >
                  <Text style={{ fontWeight: '800', fontSize: 13, color: act ? '#047857' : theme.text }}>{m.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            onPress={() =>
              Alert.alert('Keluar Portal Guru', 'Apakah Anda yakin ingin keluar dari akun ini?', [
                { text: 'Batal', style: 'cancel' },
                { text: 'Keluar', style: 'destructive', onPress: () => signOut() },
              ])
            }
            style={styles.logoutBtn}
          >
            <Ionicons name="log-out-outline" size={17} color="#DC2626" />
            <Text style={styles.logoutTxt}>Keluar dari Akun Guru</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, marginTop: 6 }}>
            <TouchableOpacity
              onPress={async () => {
                const privacyUrl = 'https://www.ekopuncak.my.id/privacy.html';
                try {
                  const ok = await Linking.canOpenURL(privacyUrl);
                  if (!ok) throw new Error('Cannot open privacy URL');
                  await Linking.openURL(privacyUrl);
                } catch (e) {
                  Alert.alert('Kebijakan Privasi', 'Buka https://www.ekopuncak.my.id/privacy.html untuk membaca Kebijakan Privasi.');
                }
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>Kebijakan Privasi</Text>
            </TouchableOpacity>
            <Text style={{ color: theme.muted }}>·</Text>
            <TouchableOpacity onPress={() => setDeleteModalOpen(true)}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#DC2626' }}>Hapus Akun</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      <TeacherAvatarModal
        visible={avatarModalOpen}
        user={user}
        onClose={() => setAvatarModalOpen(false)}
        onSave={async (patch) => {
          updateProfile(patch);
          const avCfgToSave = {
            ...(patch.avatarConfig && typeof patch.avatarConfig === 'object' ? patch.avatarConfig : {}),
            type: patch.avatarType || 'initial',
            initials: patch.avatarInitials || '',
            initialColor: patch.avatarColor || '#059669',
            equipped_border: null,
            equipped_badge: null,
            unlocked_cosmetics: [],
          };
          await updateTeacherProfileCloud(user.id, {
            avatar_url: patch.avatarUrl || '',
            avatar_config: avCfgToSave,
          });
        }}
      />

      <DeleteAccountModal
        visible={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDeleted={() => Alert.alert('Akun Dihapus', 'Akun guru Anda telah dihapus secara permanen.')}
        accountName={user.name || 'Guru Ekonomi'}
        fallbackEmail={user.email || ''}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  title: { fontSize: 20, fontWeight: '900' },
  card: { borderRadius: UI.cardRadius, borderWidth: UI.cardBorderWidth, padding: 16, gap: 10, ...UI.subtleShadow },
  nameTxt: { fontSize: 16.5, fontWeight: '900', marginTop: 4, textAlign: 'center' },
  metaTxt: { fontSize: 12, fontWeight: '600' },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    marginTop: 4,
  },
  photoBtnTxt: { color: '#047857', fontSize: 12.5, fontWeight: '800' },
  secTitle: { fontSize: 15, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, height: 44, fontSize: 13.5, fontWeight: '700' },
  saveBtn: { backgroundColor: '#059669', borderRadius: 13, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  saveBtnTxt: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  themePill: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  logoutBtn: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  logoutTxt: { color: '#DC2626', fontSize: 13, fontWeight: '800' },
});
