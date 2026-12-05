import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { GRADE_THEME } from '../theme/colors';
import { autoInitials } from './AvatarRenderer';
import TactileButton from './TactileButton';
import SchoolPickerModal from './SchoolPickerModal';
import { isValidSchoolName } from '../utils/oauth-helpers';

const TARGET_PILLS = [100, 200, 300, 500];

const GRADE_OPTIONS = [
  { g: 10, phase: 'Fase E', pos: 'Basecamp' },
  { g: 11, phase: 'Fase F', pos: 'Pos Menengah' },
  { g: 12, phase: 'Fase F+', pos: 'Puncak UTBK' },
];

export default function CompleteGoogleProfileModal({
  visible,
  pendingProfile,
  onSubmit,
  onCancel,
}) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [fullName, setFullName] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState(null);
  const [dailyTarget, setDailyTarget] = useState(200);
  const [schoolPickerOpen, setSchoolPickerOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible || !pendingProfile) return;
    setFullName(String(pendingProfile.defaultName || '').trim());
    setSchool('');
    const obGrade = Number(pendingProfile?.onboardingPrefs?.grade);
    setGrade([10, 11, 12].includes(obGrade) ? obGrade : null);
    const obTarget = Number(
      pendingProfile?.onboardingPrefs?.dailyXpTarget ||
        pendingProfile?.onboardingPrefs?.dailyTarget
    );
    setDailyTarget(TARGET_PILLS.includes(obTarget) ? obTarget : 200);
    setAvatarFailed(false);
    setErrorMsg('');
    setSaving(false);
  }, [visible, pendingProfile?.userId]);

  const handleSave = async () => {
    const cleanName = String(fullName || '').trim();
    const cleanSchool = String(school || '').trim();

    if (cleanName.length < 2) {
      setErrorMsg('Masukkan Nama Lengkap minimal 2 karakter.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    if (!isValidSchoolName(cleanSchool)) {
      setErrorMsg('Pilih Asal Sekolah SMA / MA / SMK kamu terlebih dahulu.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    if (![10, 11, 12].includes(Number(grade))) {
      setErrorMsg('Pilih Kelas Ekonomi (10, 11, atau 12) terlebih dahulu.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }

    setErrorMsg('');
    setSaving(true);
    try {
      const res = await onSubmit?.({
        name: cleanName,
        school: cleanSchool,
        grade: Number(grade),
        dailyTarget: Number(dailyTarget) || 200,
      });
      if (res && !res.ok) {
        setErrorMsg(res.error || 'Gagal menyimpan profil. Silakan coba lagi.');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } catch (err) {
      setErrorMsg('Terjadi kendala saat menyimpan profil. Periksa koneksi internetmu.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } finally {
      setSaving(false);
    }
  };

  if (!visible || !pendingProfile) return null;

  const avatarUrl = !avatarFailed ? String(pendingProfile.avatarUrl || '').trim() : '';
  const initials = autoInitials(fullName || pendingProfile.defaultName || pendingProfile.email, 'EP');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View
        style={[
          styles.backdrop,
          { backgroundColor: isDark ? 'rgba(2, 6, 23, 0.86)' : 'rgba(15, 23, 42, 0.62)' },
        ]}
      >
        <KeyboardAvoidingView
          style={styles.kav}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
                marginTop: Math.max(insets.top + 12, 24),
                marginBottom: Math.max(insets.bottom + 12, 24),
              },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollContent}
            >
              {/* Verified Google Pill */}
              <View
                style={[
                  styles.verifiedPill,
                  {
                    backgroundColor: isDark ? theme.accentSoft : '#ECFDF5',
                    borderColor: isDark ? theme.accent : '#A7F3D0',
                  },
                ]}
              >
                <Ionicons name="checkmark-circle" size={15} color={theme.accentDark} />
                <Text style={[styles.verifiedTxt, { color: theme.accentDark }]}>
                  AKUN GOOGLE TERVERIFIKASI
                </Text>
              </View>

              <Text style={[styles.title, { color: theme.text }]}>
                Lengkapi Profil Pendaki
              </Text>
              <Text style={[styles.subtitle, { color: theme.muted }]}>
                Satu langkah lagi sebelum mulai mendaki! Lengkapi data sekolah, kelas Ekonomi, dan target XP harianmu.
              </Text>

              {/* Google Identity Strip */}
              <View
                style={[
                  styles.identityStrip,
                  {
                    backgroundColor: isDark ? theme.elevated : '#F8FAFC',
                    borderColor: theme.border,
                  },
                ]}
              >
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImg}
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <View style={[styles.avatarFallback, { backgroundColor: theme.accentDark }]}>
                    <Text style={styles.avatarInitials}>{initials}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.identityName, { color: theme.text }]} numberOfLines={1}>
                    {fullName.trim() || pendingProfile.defaultName || 'Pendaki Baru'}
                  </Text>
                  <Text style={[styles.identityEmail, { color: theme.muted }]} numberOfLines={1}>
                    {pendingProfile.email}
                  </Text>
                </View>
                <Ionicons name="logo-google" size={18} color={theme.muted} />
              </View>

              {/* 1. Nama Lengkap */}
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Nama Lengkap Siswa
              </Text>
              <TextInput
                value={fullName}
                onChangeText={(v) => {
                  setFullName(v);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Masukkan nama lengkapmu..."
                placeholderTextColor={theme.faint}
                autoCapitalize="words"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />

              {/* 2. Asal Sekolah */}
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Asal Sekolah (SMA / MA / SMK)
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSchoolPickerOpen(true);
                  if (errorMsg) setErrorMsg('');
                }}
                activeOpacity={0.82}
                style={[
                  styles.schoolBtn,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: school ? theme.accent : theme.border,
                  },
                ]}
              >
                <Ionicons name="school" size={18} color={theme.indigo} />
                <Text
                  style={[
                    styles.schoolBtnTxt,
                    { color: school ? theme.text : theme.faint },
                  ]}
                  numberOfLines={1}
                >
                  {school || 'Pilih dari daftar SMA/MA/SMK Indonesia...'}
                </Text>
                <Ionicons name="chevron-down" size={18} color={theme.muted} />
              </TouchableOpacity>

              {/* 3. Pilihan Kelas Ekonomi */}
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Pilihan Kelas Ekonomi
              </Text>
              <View style={styles.gradeRow}>
                {GRADE_OPTIONS.map((item) => {
                  const active = grade === item.g;
                  const gt = GRADE_THEME[item.g] || {};
                  return (
                    <TouchableOpacity
                      key={item.g}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setGrade(item.g);
                        if (errorMsg) setErrorMsg('');
                      }}
                      activeOpacity={0.82}
                      style={[
                        styles.gradeCard,
                        {
                          backgroundColor: active
                            ? isDark
                              ? theme.accentSoft
                              : gt.soft || '#ECFDF5'
                            : theme.elevated,
                          borderColor: active
                            ? gt.accent || theme.accent
                            : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.gradeNum,
                          { color: active ? gt.accent || theme.accentDark : theme.text },
                        ]}
                      >
                        Kelas {item.g}
                      </Text>
                      <Text
                        style={[
                          styles.gradePhase,
                          { color: active ? theme.text : theme.muted },
                        ]}
                      >
                        {item.phase}
                      </Text>
                      <Text
                        style={[
                          styles.gradePos,
                          { color: theme.muted },
                        ]}
                        numberOfLines={1}
                      >
                        {item.pos}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 4. Target Belajar Harian */}
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                Target Belajar Harian
              </Text>
              <View style={styles.pillRow}>
                {TARGET_PILLS.map((xp) => {
                  const active = dailyTarget === xp;
                  return (
                    <TouchableOpacity
                      key={xp}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setDailyTarget(xp);
                      }}
                      activeOpacity={0.82}
                      style={[
                        styles.targetPill,
                        {
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.targetTxt,
                          { color: active ? theme.accentDark : theme.muted },
                        ]}
                      >
                        {xp} XP
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Inline Error Banner */}
              {Boolean(errorMsg) && (
                <View
                  style={[
                    styles.errorBox,
                    {
                      backgroundColor: theme.dangerSoft,
                      borderColor: theme.danger,
                    },
                  ]}
                >
                  <Ionicons name="alert-circle" size={16} color={theme.dangerDark} />
                  <Text style={[styles.errorTxt, { color: theme.dangerDark }]}>
                    {errorMsg}
                  </Text>
                </View>
              )}

              <TactileButton
                title={saving ? 'Menyimpan Profil...' : 'Simpan Profil & Mulai Mendaki'}
                onPress={handleSave}
                disabled={saving}
                size="lg"
                style={{ marginTop: 18 }}
              />

              <TouchableOpacity
                onPress={() => {
                  if (saving) return;
                  Haptics.selectionAsync().catch(() => {});
                  onCancel?.();
                }}
                disabled={saving}
                activeOpacity={0.78}
                style={styles.cancelBtn}
              >
                <Ionicons name="log-out-outline" size={15} color={theme.muted} />
                <Text style={[styles.cancelTxt, { color: theme.muted }]}>
                  Gunakan akun lain (Keluar)
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>

        <SchoolPickerModal
          visible={schoolPickerOpen}
          selectedSchool={school}
          onSelect={(schoolName) => {
            setSchool(schoolName);
            if (errorMsg) setErrorMsg('');
          }}
          onClose={() => setSchoolPickerOpen(false)}
          userEmail={pendingProfile.email}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  kav: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    borderRadius: 22,
    borderWidth: 1.5,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  scrollContent: {
    padding: 18,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
    marginBottom: 10,
  },
  verifiedTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 14,
  },
  identityStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 6,
  },
  avatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  identityName: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  identityEmail: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 13,
    paddingHorizontal: 13,
    height: 46,
    fontWeight: '700',
    fontSize: 14,
  },
  schoolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 13,
    paddingHorizontal: 12,
    height: 48,
  },
  schoolBtnTxt: {
    flex: 1,
    fontWeight: '700',
    fontSize: 13.5,
  },
  gradeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gradeCard: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  gradeNum: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  gradePhase: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  gradePos: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  targetPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  targetTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  errorBox: {
    marginTop: 14,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 17,
  },
  cancelBtn: {
    marginTop: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  cancelTxt: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
