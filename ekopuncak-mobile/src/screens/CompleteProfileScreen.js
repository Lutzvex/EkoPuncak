import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useSyncState } from '../context/SyncStateContext';
import { autoInitials } from '../components/AvatarRenderer';
import { AppButton } from '../components/ui';
import { MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  fetchSchoolSuggestionsMobile,
  isValidSchoolName,
  normalizeSchoolName,
  parseValidGrade,
} from '../config/supabase-mobile';
import { searchSchools } from '../data/indonesia-schools';
import {
  classifyTeacherEmail,
  formatNip,
  formatNuptk,
  validateNipOrNiPppk,
  validateNuptk,
  validateTeacherIdentities,
} from '../utils/teacher-service';

const GRADE_OPTIONS = [
  { grade: 10, label: 'Kelas 10', sub: 'Mikro & Pasar' },
  { grade: 11, label: 'Kelas 11', sub: 'Makro & APBN' },
  { grade: 12, label: 'Kelas 12', sub: 'Akuntansi & Global' },
];

export default function CompleteProfileScreen() {
  const { theme } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const {
    authSession,
    serverProfile,
    pendingGoogleProfile,
    completeProfileOnboarding,
    signOut,
  } = useSyncState();

  const effectiveProfile = pendingGoogleProfile?.serverProfile || serverProfile || null;
  const email = String(
    pendingGoogleProfile?.email || authSession?.email || effectiveProfile?.email || ''
  )
    .trim()
    .toLowerCase();
  const isGoogle = Boolean(pendingGoogleProfile?.isGoogle || authSession?.isGoogle);
  const avatarUrlRaw = String(
    pendingGoogleProfile?.avatarUrl || effectiveProfile?.avatar_url || ''
  ).trim();
  const isExistingTeacher = effectiveProfile?.role === 'teacher';

  const emailCls = useMemo(() => classifyTeacherEmail(email), [email]);

  const initialName = String(
    effectiveProfile?.full_name ||
      pendingGoogleProfile?.defaultName ||
      (email ? email.split('@')[0] : '')
  ).trim();

  const initialSchool = useMemo(() => {
    const raw = String(effectiveProfile?.school || effectiveProfile?.school_name || '').trim();
    return isValidSchoolName(raw) ? normalizeSchoolName(raw) : '';
  }, [effectiveProfile?.school, effectiveProfile?.school_name]);

  const initialGrade = useMemo(() => {
    const obGrade = parseValidGrade(
      pendingGoogleProfile?.onboardingPrefs?.grade ?? pendingGoogleProfile?.onboardingPrefs?.selectedTrack
    );
    if (obGrade !== null) return obGrade;
    if (effectiveProfile?.profile_completed === true) {
      const profGrade = parseValidGrade(effectiveProfile?.grade ?? effectiveProfile?.kelas);
      if (profGrade !== null) return profGrade;
    }
    return null;
  }, [
    pendingGoogleProfile?.onboardingPrefs?.grade,
    pendingGoogleProfile?.onboardingPrefs?.selectedTrack,
    effectiveProfile?.grade,
    effectiveProfile?.kelas,
    effectiveProfile?.profile_completed,
  ]);

  const initialTarget = useMemo(() => {
    const t = Number(
      pendingGoogleProfile?.onboardingPrefs?.dailyXpTarget ||
        pendingGoogleProfile?.onboardingPrefs?.dailyTarget
    );
    return [100, 200, 300, 500].includes(t) ? t : 200;
  }, [pendingGoogleProfile?.onboardingPrefs?.dailyTarget, pendingGoogleProfile?.onboardingPrefs?.dailyXpTarget]);

  const [fullName, setFullName] = useState(initialName);
  const [role, setRole] = useState(isExistingTeacher ? 'teacher' : 'student');
  const [grade, setGrade] = useState(initialGrade);
  const [nip, setNip] = useState(effectiveProfile?.nip ? formatNip(effectiveProfile.nip) : '');
  const [nuptk, setNuptk] = useState(effectiveProfile?.nuptk ? formatNuptk(effectiveProfile.nuptk) : '');
  const [school, setSchool] = useState(initialSchool);
  const [schoolFocused, setSchoolFocused] = useState(false);
  const [rpcLoading, setRpcLoading] = useState(false);
  const [rpcSchools, setRpcSchools] = useState([]);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const rpcSeqRef = useRef(0);
  const debounceRef = useRef(null);

  // Sync defaults if the underlying authenticated user changes
  useEffect(() => {
    setFullName(initialName);
    setRole(isExistingTeacher ? 'teacher' : 'student');
    setGrade(initialGrade);
    setSchool(initialSchool);
    setNip(effectiveProfile?.nip ? formatNip(effectiveProfile.nip) : '');
    setNuptk(effectiveProfile?.nuptk ? formatNuptk(effectiveProfile.nuptk) : '');
    setAvatarFailed(false);
    setFieldErrors({});
    setFormError('');
  }, [authSession?.userId, initialName, initialGrade, initialSchool, isExistingTeacher]);

  // Block Android hardware back button while profile onboarding is mandatory
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      try {
        sub.remove();
      } catch (e) {}
    };
  }, []);

  // Debounced (~250ms) RPC get_school_suggestions query
  useEffect(() => {
    if (!schoolFocused) return undefined;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const mySeq = ++rpcSeqRef.current;
    setRpcLoading(true);
    debounceRef.current = setTimeout(() => {
      fetchSchoolSuggestionsMobile(school, 10)
        .then((res) => {
          if (mySeq !== rpcSeqRef.current) return;
          if (res?.ok && Array.isArray(res.schools)) {
            setRpcSchools(res.schools);
          }
          setRpcLoading(false);
        })
        .catch(() => {
          if (mySeq !== rpcSeqRef.current) return;
          setRpcLoading(false);
        });
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [school, schoolFocused]);

  const suggestions = useMemo(() => {
    const seen = new Set();
    const list = [];
    const pushUnique = (rawName, sourceTag) => {
      const norm = normalizeSchoolName(rawName);
      if (!isValidSchoolName(norm)) return;
      const key = norm.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push({ name: norm, tag: sourceTag });
    };

    rpcSchools.forEach((s) => pushUnique(s, 'Terdaftar'));

    const localRes = searchSchools(school, { limit: 8, popularLimit: 8 });
    (localRes?.results || []).forEach((item) => {
      if (list.length < 10) pushUnique(item.name, 'Katalog');
    });

    const normalizedTyped = normalizeSchoolName(school);
    const exactExists = list.some((it) => it.name.toLowerCase() === normalizedTyped.toLowerCase());
    if (isValidSchoolName(normalizedTyped) && !exactExists) {
      list.push({ name: normalizedTyped, tag: 'Sekolah Baru', isCustom: true });
    }
    return list;
  }, [rpcSchools, school]);

  const clearFieldErr = useCallback((key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setFormError('');
  }, []);

  const handleSelectRole = (nextRole) => {
    if (saving || signingOut) return;
    if (isExistingTeacher && nextRole !== 'teacher') return;
    if (nextRole === 'teacher' && emailCls.isStudentBelajarId) {
      setFieldErrors((prev) => ({
        ...prev,
        role:
          emailCls.error ||
          'Akun email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.',
      }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    Haptics.selectionAsync().catch(() => {});
    clearFieldErr('role');
    clearFieldErr('grade');
    setRole(nextRole);
  };

  const handleSelectGrade = (g) => {
    if (saving || signingOut) return;
    Haptics.selectionAsync().catch(() => {});
    clearFieldErr('grade');
    setGrade(g);
  };

  const handleChooseSchool = (name) => {
    const normalized = normalizeSchoolName(name);
    Haptics.selectionAsync().catch(() => {});
    setSchool(normalized);
    setSchoolFocused(false);
    clearFieldErr('school');
    Keyboard.dismiss();
  };

  const handleSchoolBlur = () => {
    setTimeout(() => {
      setSchoolFocused(false);
      setSchool((cur) => {
        const trimmed = String(cur || '').trim();
        return trimmed && isValidSchoolName(trimmed) ? normalizeSchoolName(trimmed) : trimmed;
      });
    }, 150);
  };

  const nipStatus = useMemo(() => {
    const clean = String(nip || '').replace(/\D/g, '');
    if (!clean) return null;
    return validateNipOrNiPppk(clean);
  }, [nip]);

  const nuptkStatus = useMemo(() => {
    const clean = String(nuptk || '').replace(/\D/g, '');
    if (!clean) return null;
    return validateNuptk(clean);
  }, [nuptk]);

  const handleSubmit = async () => {
    if (saving || signingOut) return;
    setFormError('');
    const nextErrors = {};

    const cleanName = String(fullName || '').replace(/\s+/g, ' ').trim();
    const normalizedSchool = normalizeSchoolName(school);
    if (normalizedSchool) setSchool(normalizedSchool);

    if (cleanName.length < 2 || cleanName.length > 100) {
      nextErrors.full_name = 'Nama tampilan wajib diisi (minimal 2 karakter).';
    }

    if (role === 'student') {
      if (!parseValidGrade(grade)) {
        nextErrors.grade = 'Pilih salah satu kelas (Kelas 10, Kelas 11, atau Kelas 12).';
      }
    } else {
      if (emailCls.isStudentBelajarId) {
        nextErrors.role =
          emailCls.error ||
          'Akun email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.';
      } else {
        const idCheck = validateTeacherIdentities({ nuptk, nip });
        if (!idCheck.ok) {
          if (idCheck.field === 'nuptk') nextErrors.nuptk = idCheck.error;
          else nextErrors.nip = idCheck.error;
        }
      }
    }

    if (!isValidSchoolName(normalizedSchool) || normalizedSchool.length > 120) {
      nextErrors.school =
        'Masukkan nama sekolah yang valid (minimal 4 karakter, bukan placeholder seperti "-" atau "Umum").';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }

    setFieldErrors({});
    setSchoolFocused(false);
    Keyboard.dismiss();
    setSaving(true);

    try {
      const res = await completeProfileOnboarding({
        name: cleanName,
        school: normalizedSchool,
        role,
        grade: role === 'student' ? parseValidGrade(grade) : null,
        dailyTarget: initialTarget,
        nuptk: role === 'teacher' ? nuptk : null,
        nip: role === 'teacher' ? nip : null,
      });

      if (!res?.ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        const errText = res?.error || 'Gagal menyimpan profil ke server. Silakan coba lagi.';
        if (res?.field && ['full_name', 'school', 'grade', 'role', 'nip', 'nuptk'].includes(res.field)) {
          setFieldErrors({ [res.field]: errText });
        } else {
          setFormError(errText);
        }
        return;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setFormError('Terjadi kendala koneksi saat menyimpan profil. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    if (saving || signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  const avatarUrl = !avatarFailed && /^https?:\/\//i.test(avatarUrlRaw) ? avatarUrlRaw : '';
  const initials = autoInitials(fullName || initialName || email, role === 'teacher' ? 'GR' : 'EP');
  const stackRoleVertically = screenWidth < 360;
  const selectedAccentInk = theme.isDark ? theme.accent : theme.accentDark;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[typography.h1, styles.title, { color: theme.text }]}>
              Lengkapi Profil Pendaki
            </Text>
            <Text style={[typography.bodySmall, styles.subtitle, { color: theme.muted }]}>
              Isi data sekolah dan peran Anda satu kali agar Jalur Gunung, Klasemen Live, dan Kelas di EkoPuncak cocok dengan sekolah Anda.
            </Text>

            {/* Account Identity Strip */}
            <View
              style={[
                styles.accountStrip,
                {
                  backgroundColor: theme.bgSoft,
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
                <View style={[styles.avatarFallback, { backgroundColor: theme.accent }]}>
                  <Text style={[styles.avatarInitials, { color: theme.onAccent }]}>{initials}</Text>
                </View>
              )}
              <View style={styles.accountMeta}>
                <Text style={[styles.accountName, { color: theme.text }]} numberOfLines={1}>
                  {fullName.trim() || initialName || 'Pendaki Baru'}
                </Text>
                <View style={styles.emailRow}>
                  {isGoogle ? (
                    <Ionicons name="logo-google" size={13} color={theme.muted} />
                  ) : null}
                  <Text style={[styles.accountEmail, { color: theme.muted }]} numberOfLines={1}>
                    {email || 'Akun Terhubung'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Form-level error alert */}
            {formError ? (
              <View
                accessibilityRole="alert"
                style={[
                  styles.alertBox,
                  {
                    backgroundColor: theme.dangerSoft,
                    borderColor: theme.dangerBorder,
                  },
                ]}
              >
                <Ionicons name="alert-circle-outline" size={18} color={theme.danger} />
                <Text style={[styles.alertTxt, { color: theme.danger }]}>{formError}</Text>
              </View>
            ) : null}

            {/* 1. Nama Tampilan */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Nama Tampilan</Text>
              <TextInput
                value={fullName}
                onChangeText={(val) => {
                  setFullName(val);
                  clearFieldErr('full_name');
                }}
                placeholder="Contoh: Nadia Putri"
                placeholderTextColor={theme.faint}
                autoCapitalize="words"
                maxLength={100}
                returnKeyType="next"
                accessibilityLabel="Nama Tampilan"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: fieldErrors.full_name ? theme.danger : theme.borderStrong,
                    color: theme.text,
                  },
                ]}
              />
              {fieldErrors.full_name ? (
                <View style={styles.errRow}>
                  <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                  <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.full_name}</Text>
                </View>
              ) : null}
            </View>

            {/* 2. Peran */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Peran di EkoPuncak</Text>
              <View style={[styles.roleGrid, stackRoleVertically && styles.roleGridStack]}>
                <Pressable
                  onPress={() => handleSelectRole('student')}
                  disabled={isExistingTeacher || saving || signingOut}
                  accessibilityRole="button"
                  accessibilityState={{ selected: role === 'student', disabled: isExistingTeacher }}
                  style={({ pressed }) => [
                    styles.roleCard,
                    {
                      backgroundColor: role === 'student' ? theme.accentSoft : theme.inputBg,
                      borderColor: role === 'student' ? theme.accent : theme.borderStrong,
                      opacity: isExistingTeacher ? 0.5 : pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.roleIconBox,
                      {
                        backgroundColor: role === 'student' ? theme.accent : theme.surface,
                        borderColor: role === 'student' ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="school-outline"
                      size={18}
                      color={role === 'student' ? theme.onAccent : theme.muted}
                    />
                  </View>
                  <View style={styles.roleTextCol}>
                    <Text
                      style={[
                        styles.roleTitle,
                        { color: role === 'student' ? selectedAccentInk : theme.text },
                      ]}
                    >
                      Siswa SMA
                    </Text>
                    <Text
                      style={[
                        styles.roleSub,
                        { color: role === 'student' ? selectedAccentInk : theme.muted },
                      ]}
                      numberOfLines={2}
                    >
                      Jalur Gunung &amp; Klasemen
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => handleSelectRole('teacher')}
                  disabled={saving || signingOut}
                  accessibilityRole="button"
                  accessibilityState={{ selected: role === 'teacher' }}
                  style={({ pressed }) => [
                    styles.roleCard,
                    {
                      backgroundColor: role === 'teacher' ? theme.accentSoft : theme.inputBg,
                      borderColor: role === 'teacher' ? theme.accent : theme.borderStrong,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.roleIconBox,
                      {
                        backgroundColor: role === 'teacher' ? theme.accent : theme.surface,
                        borderColor: role === 'teacher' ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color={role === 'teacher' ? theme.onAccent : theme.muted}
                    />
                  </View>
                  <View style={styles.roleTextCol}>
                    <Text
                      style={[
                        styles.roleTitle,
                        { color: role === 'teacher' ? selectedAccentInk : theme.text },
                      ]}
                    >
                      Guru Ekonomi
                    </Text>
                    <Text
                      style={[
                        styles.roleSub,
                        { color: role === 'teacher' ? selectedAccentInk : theme.muted },
                      ]}
                      numberOfLines={2}
                    >
                      Portal Kelas &amp; Evaluasi
                    </Text>
                  </View>
                </Pressable>
              </View>
              {fieldErrors.role ? (
                <View style={styles.errRow}>
                  <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                  <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.role}</Text>
                </View>
              ) : null}
            </View>

            {/* 3A. Kelas (khusus Siswa) */}
            {role === 'student' ? (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Pilih Kelas</Text>
                <View style={styles.gradeRow}>
                  {GRADE_OPTIONS.map((opt) => {
                    const active = grade === opt.grade;
                    return (
                      <Pressable
                        key={opt.grade}
                        onPress={() => handleSelectGrade(opt.grade)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={({ pressed }) => [
                          styles.gradeBtn,
                          {
                            backgroundColor: active ? theme.accentSoft : theme.inputBg,
                            borderColor: active ? theme.accent : theme.borderStrong,
                            opacity: pressed ? 0.88 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.gradeLabel,
                            { color: active ? selectedAccentInk : theme.text },
                          ]}
                        >
                          {opt.label}
                        </Text>
                        <Text
                          style={[
                            styles.gradeSub,
                            { color: active ? selectedAccentInk : theme.muted },
                          ]}
                          numberOfLines={2}
                        >
                          {opt.sub}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {fieldErrors.grade ? (
                  <View style={styles.errRow}>
                    <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                    <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.grade}</Text>
                  </View>
                ) : null}
              </View>
            ) : (
              /* 3B. Verifikasi Identitas Guru (selaras Web & RPC complete_profile_onboarding) */
              <View
                style={[
                  styles.teacherBox,
                  {
                    backgroundColor: theme.bgSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.noticeBox,
                    {
                      backgroundColor: emailCls.isOfficialTeacherEmail
                        ? theme.successSoft
                        : theme.warningSoft,
                      borderColor: emailCls.isOfficialTeacherEmail
                        ? theme.successBorder
                        : theme.warningBorder,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      emailCls.isOfficialTeacherEmail
                        ? 'checkmark-circle-outline'
                        : 'information-circle-outline'
                    }
                    size={17}
                    color={emailCls.isOfficialTeacherEmail ? theme.success : theme.warning}
                  />
                  <Text
                    style={[
                      styles.noticeTxt,
                      {
                        color: emailCls.isOfficialTeacherEmail ? theme.success : theme.warning,
                      },
                    ]}
                  >
                    {emailCls.isOfficialTeacherEmail
                      ? 'Email belajar.id Guru terdeteksi. Akun Guru Anda akan langsung terverifikasi otomatis.'
                      : 'Akun Guru dengan email umum akan berstatus Menunggu Verifikasi Admin, namun Anda tetap dapat membuka Portal Guru.'}
                  </Text>
                </View>

                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: theme.text }]}>NIP / NI PPPK</Text>
                    <Text style={[styles.labelNote, { color: theme.muted }]}>18 digit</Text>
                  </View>
                  <TextInput
                    value={nip}
                    onChangeText={(val) => {
                      setNip(formatNip(val));
                      clearFieldErr('nip');
                    }}
                    placeholder="Contoh: 19880512 201903 1 004"
                    placeholderTextColor={theme.faint}
                    keyboardType="number-pad"
                    maxLength={25}
                    accessibilityLabel="NIP atau NI PPPK 18 digit"
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surface,
                        borderColor: fieldErrors.nip ? theme.danger : theme.borderStrong,
                        color: theme.text,
                      },
                    ]}
                  />
                  {fieldErrors.nip ? (
                    <View style={styles.errRow}>
                      <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                      <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.nip}</Text>
                    </View>
                  ) : nipStatus ? (
                    <View style={styles.errRow}>
                      <Ionicons
                        name={nipStatus.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                        size={15}
                        color={nipStatus.ok ? theme.success : theme.danger}
                      />
                      <Text
                        style={[
                          styles.errTxt,
                          { color: nipStatus.ok ? theme.success : theme.danger },
                        ]}
                      >
                        {nipStatus.ok ? nipStatus.summary || 'Format NIP valid' : nipStatus.error}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: theme.text }]}>NUPTK</Text>
                    <Text style={[styles.labelNote, { color: theme.muted }]}>16 digit</Text>
                  </View>
                  <TextInput
                    value={nuptk}
                    onChangeText={(val) => {
                      setNuptk(formatNuptk(val));
                      clearFieldErr('nuptk');
                    }}
                    placeholder="Contoh: 4829-7656-6620-0012"
                    placeholderTextColor={theme.faint}
                    keyboardType="number-pad"
                    maxLength={22}
                    accessibilityLabel="NUPTK 16 digit"
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surface,
                        borderColor: fieldErrors.nuptk ? theme.danger : theme.borderStrong,
                        color: theme.text,
                      },
                    ]}
                  />
                  {fieldErrors.nuptk ? (
                    <View style={styles.errRow}>
                      <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                      <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.nuptk}</Text>
                    </View>
                  ) : nuptkStatus ? (
                    <View style={styles.errRow}>
                      <Ionicons
                        name={nuptkStatus.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                        size={15}
                        color={nuptkStatus.ok ? theme.success : theme.danger}
                      />
                      <Text
                        style={[
                          styles.errTxt,
                          { color: nuptkStatus.ok ? theme.success : theme.danger },
                        ]}
                      >
                        {nuptkStatus.ok ? 'Format NUPTK 16 digit valid' : nuptkStatus.error}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.helperTxt, { color: theme.muted }]}>
                  Isi minimal salah satu (NIP 18 digit atau NUPTK 16 digit) untuk verifikasi Portal Guru.
                </Text>
              </View>
            )}

            {/* 4. Nama Sekolah + Inline RPC Autocomplete (debounce 250ms) */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Nama Sekolah</Text>
              <View
                style={[
                  styles.schoolInputWrap,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: fieldErrors.school
                      ? theme.danger
                      : schoolFocused
                        ? theme.accent
                        : theme.borderStrong,
                  },
                ]}
              >
                <Ionicons name="search-outline" size={18} color={theme.muted} />
                <TextInput
                  value={school}
                  onFocus={() => setSchoolFocused(true)}
                  onBlur={handleSchoolBlur}
                  onChangeText={(val) => {
                    setSchool(val);
                    setSchoolFocused(true);
                    clearFieldErr('school');
                  }}
                  placeholder="Ketik nama sekolah, misal: SMAN 24 Bandung"
                  placeholderTextColor={theme.faint}
                  autoCorrect={false}
                  maxLength={120}
                  accessibilityLabel="Nama Sekolah"
                  style={[styles.schoolInput, { color: theme.text }]}
                />
                {school.length > 0 ? (
                  <Pressable
                    onPress={() => {
                      setSchool('');
                      setSchoolFocused(true);
                      clearFieldErr('school');
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Hapus nama sekolah"
                    style={styles.clearSchoolBtn}
                  >
                    <Ionicons name="close-circle" size={19} color={theme.muted} />
                  </Pressable>
                ) : null}
              </View>

              {schoolFocused ? (
                <View
                  style={[
                    styles.suggestionCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.borderStrong,
                    },
                  ]}
                >
                  {rpcLoading ? (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator size="small" color={theme.accent} />
                      <Text style={[styles.loadingTxt, { color: theme.muted }]}>
                        Mencari saran sekolah...
                      </Text>
                    </View>
                  ) : null}

                  {suggestions.length === 0 && !rpcLoading ? (
                    <Text style={[styles.emptySuggestTxt, { color: theme.muted }]}>
                      Ketik minimal 4 huruf nama sekolah Anda (misal: SMAN 24 Bandung).
                    </Text>
                  ) : (
                    suggestions.map((item, idx) => (
                      <Pressable
                        key={`${item.name}-${idx}`}
                        onPress={() => handleChooseSchool(item.name)}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.suggestionRow,
                          idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border },
                          pressed && { backgroundColor: theme.accentSoft },
                        ]}
                      >
                        <Text
                          style={[styles.suggestionName, { color: theme.text }]}
                          numberOfLines={1}
                        >
                          {item.isCustom ? `Gunakan "${item.name}"` : item.name}
                        </Text>
                        <View
                          style={[
                            styles.suggestionTag,
                            {
                              backgroundColor: item.tag === 'Terdaftar' ? theme.accentSoft : theme.bgSoft,
                              borderColor: item.tag === 'Terdaftar' ? theme.accentBorder : theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.suggestionTagTxt,
                              { color: item.tag === 'Terdaftar' ? selectedAccentInk : theme.muted },
                            ]}
                          >
                            {item.tag}
                          </Text>
                        </View>
                      </Pressable>
                    ))
                  )}
                </View>
              ) : null}

              <Text style={[styles.helperTxt, { color: theme.muted }]}>
                Contoh format otomatis: &quot;sman 24 bandung&quot; disimpan sebagai &quot;SMAN 24 Bandung&quot;.
              </Text>
              {fieldErrors.school ? (
                <View style={styles.errRow}>
                  <Ionicons name="alert-circle-outline" size={15} color={theme.danger} />
                  <Text style={[styles.errTxt, { color: theme.danger }]}>{fieldErrors.school}</Text>
                </View>
              ) : null}
            </View>

            {/* Primary & Secondary Actions */}
            <View style={styles.actionsWrap}>
              <AppButton
                title="Simpan & Mulai Mendaki"
                onPress={handleSubmit}
                loading={saving}
                disabled={saving || signingOut}
                variant="primary"
                fullWidth
                noTranslate
              />
              <AppButton
                title="Keluar / Ganti Akun"
                onPress={handleSignOut}
                loading={signingOut}
                disabled={saving || signingOut}
                variant="secondary"
                leftIcon="log-out-outline"
                fullWidth
                noTranslate
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  kav: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.base,
  },
  title: {
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: -8,
    lineHeight: 20,
  },
  accountStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  avatarImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 15,
    fontWeight: '800',
  },
  accountMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  accountName: {
    fontSize: 15,
    fontWeight: '800',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  accountEmail: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  alertTxt: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
  },
  labelNote: {
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    fontSize: 15,
    fontWeight: '600',
  },
  roleGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  roleGridStack: {
    flexDirection: 'column',
  },
  roleCard: {
    flex: 1,
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  roleIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderCurve: 'continuous',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  roleSub: {
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 15,
  },
  gradeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gradeBtn: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    gap: 3,
  },
  gradeLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  gradeSub: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  teacherBox: {
    padding: 14,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    gap: 12,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: radius.sm,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  noticeTxt: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  schoolInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
  },
  schoolInput: {
    flex: 1,
    minHeight: 44,
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 8,
  },
  clearSchoolBtn: {
    minWidth: 32,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionCard: {
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    overflow: 'hidden',
    marginTop: 2,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  loadingTxt: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptySuggestTxt: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  suggestionRow: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  suggestionName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  suggestionTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  suggestionTagTxt: {
    fontSize: 11,
    fontWeight: '700',
  },
  helperTxt: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  errRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  errTxt: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 17,
  },
  actionsWrap: {
    marginTop: 6,
    gap: 10,
  },
});
