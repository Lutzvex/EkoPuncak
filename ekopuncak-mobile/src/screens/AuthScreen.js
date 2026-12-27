import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADE_THEME } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { T, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import MountainSvgHero from '../components/MountainSvgHero';
import BrandLogo from '../components/BrandLogo';
import TactileButton from '../components/TactileButton';
import AvatarRenderer, { autoInitials, defaultBuilder } from '../components/AvatarRenderer';
import { ErrorState } from '../components/ui';
import AvatarStudioModal from '../components/AvatarStudioModal';
import { extractTeacherInitials } from '../components/TeacherAvatar';
import SchoolPickerModal from '../components/SchoolPickerModal';
import GoogleAuthButton, { OrDivider } from '../components/GoogleAuthButton';
import { isValidSchoolName, normalizeSchoolName, parseValidGrade } from '../utils/profile-onboarding';
import { ONBOARDING_DRAFT_KEY } from './WelcomeOnboardingScreen';
import {
  checkTeacherIdentityAvailable,
  classifyTeacherEmail,
  formatNip,
  formatNuptk,
  resolveTeacherVerification,
  validateNip,
  validateNuptk,
  validateTeacherIdentities,
} from '../utils/teacher-service';

const TARGET_PILLS = [100, 200, 300, 500];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(val) {
  return EMAIL_REGEX.test(String(val || '').trim());
}

function evaluatePasswordStrength(pw) {
  const str = String(pw || '');
  if (!str) return { level: '', label: '', widthPct: '0%', color: '#E2E8F0' };
  let score = 0;
  if (str.length >= 6) score += 1;
  if (str.length >= 10) score += 1;
  if (/[a-z]/.test(str) && /[A-Z]/.test(str)) score += 1;
  if (/\d/.test(str)) score += 1;
  if (/[^A-Za-z0-9]/.test(str)) score += 1;

  if (str.length < 6 || score <= 1) {
    return { level: 'weak', label: 'Lemah', widthPct: '34%', color: '#EF4444' };
  }
  if (score <= 3) {
    return { level: 'medium', label: 'Sedang', widthPct: '68%', color: '#F59E0B' };
  }
  return { level: 'strong', label: 'Kuat', widthPct: '100%', color: '#10B981' };
}

function formatClock(sec) {
  const safe = Math.max(0, Number(sec) || 0);
  return `00:${String(safe).padStart(2, '0')}`;
}

function formatNumberID(num) {
  return String(Math.max(0, Math.round(Number(num) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function AuthScreen({ navigation, route }) {
  const { signIn, signInWithGoogle, signUp, verifySignupOtp, resendSignupOtp } = useSyncState();
  const { theme, isDark, showToast, t } = useTheme();
  const { tr } = useLiveTranslator();
  const insets = useSafeAreaInsets();
  const params = route?.params || {};

  /* Pemisahan total layar Login vs Daftar Akun berdasarkan route.params.mode (tanpa segmented tab) */
  const resolvedInitialMode =
    (params.mode || params.initialTab) === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(resolvedInitialMode);
  const [teacherLoginMode, setTeacherLoginMode] = useState(params.role === 'teacher' && resolvedInitialMode === 'login');
  const [registerRole, setRegisterRole] = useState(params.role === 'teacher' ? 'teacher' : 'student');
  const [onboardingData, setOnboardingData] = useState(params.onboarding || null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  /* Teacher Sign Up Extra State */
  const [regNip, setRegNip] = useState('');
  const [regNuptk, setRegNuptk] = useState('');

  /* Login Form State */
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [authRecoveryErr, setAuthRecoveryErr] = useState(null); // { title, reason, kind }
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  /* Register Form State (Tetap tersimpan saat user kembali dari layar OTP) */
  const [regName, setRegName] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirmPass, setRegConfirmPass] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regErrorField, setRegErrorField] = useState('');
  const [regGrade, setRegGrade] = useState(
    parseValidGrade(params?.onboarding?.grade ?? params?.onboarding?.selectedTrack) || 11
  );
  const [regTarget, setRegTarget] = useState(
    Number(params?.onboarding?.dailyXpTarget || params?.onboarding?.dailyTarget) || 200
  );
  const [regAvatarCfg, setRegAvatarCfg] = useState({
    version: 2,
    type: 'initial',
    initials: '',
    initialColor: 'linear-gradient(135deg, #10B981, #047857)',
    initialFont: 'display',
    builder: defaultBuilder(),
    uploadDataUrl: '',
    history: [],
  });

  const [schoolPickerOpen, setSchoolPickerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  /* 6-Digit Email OTP State */
  const [otpMode, setOtpMode] = useState(false);
  const [otpFromMode, setOtpFromMode] = useState(resolvedInitialMode);
  const [otpTargetEmail, setOtpTargetEmail] = useState('');
  const [pendingSignupData, setPendingSignupData] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpCountdown, setOtpCountdown] = useState(60);
  const [otpError, setOtpError] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);

  const regEmailRef = useRef(null);
  const regPassRef = useRef(null);
  const regConfirmRef = useRef(null);
  const otpRefs = useRef([]);
  const verifyingLockRef = useRef(false);
  const resendLockRef = useRef(false);

  useEffect(() => {
    const p = route?.params;
    if (!p) return;
    const nextMode = p.mode || p.initialTab;
    if (nextMode === 'login' || nextMode === 'register') {
      setMode(nextMode);
      setOtpMode(false);
    }
    if (p.role === 'teacher' || p.role === 'student') {
      if (nextMode === 'login') setTeacherLoginMode(p.role === 'teacher');
      else setRegisterRole(p.role);
    }
    if (p.onboarding) {
      setOnboardingData(p.onboarding);
      const parsedObGrade = parseValidGrade(p.onboarding.grade ?? p.onboarding.selectedTrack);
      if (parsedObGrade) setRegGrade(parsedObGrade);
      const xpT = Number(p.onboarding.dailyXpTarget || p.onboarding.dailyTarget);
      if (xpT) setRegTarget(xpT);
    }
  }, [route?.params]);

  /* Fallback otomatis baca draft onboarding dari AsyncStorage (@ekopuncak_onboarding_draft) saat mode register */
  useEffect(() => {
    if (mode !== 'register' || onboardingData) return;
    let active = true;
    AsyncStorage.getItem(ONBOARDING_DRAFT_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
          return;
        }
        if (!parsed || typeof parsed !== 'object') return;
        setOnboardingData(parsed);
        const parsedDraftGrade = parseValidGrade(parsed.grade ?? parsed.selectedTrack);
        if (parsedDraftGrade) {
          setRegGrade(parsedDraftGrade);
        }
        const xpT = Number(parsed.dailyXpTarget || parsed.dailyTarget);
        if (xpT && TARGET_PILLS.includes(xpT)) {
          setRegTarget(xpT);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, onboardingData]);

  /* Countdown 60 detik untuk tombol Kirim Ulang Kode OTP */
  useEffect(() => {
    if (!otpMode || otpVerified || otpCountdown <= 0) return undefined;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpMode, otpVerified, otpCountdown]);

  const triggerShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -5, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  };

  const openOtpScreen = ({ email, fromMode = 'register', pendingSignup = null }) => {
    setOtpTargetEmail(String(email || '').trim().toLowerCase());
    setOtpFromMode(fromMode);
    setPendingSignupData(pendingSignup);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError('');
    setOtpVerified(false);
    setOtpCountdown(60);
    setOtpMode(true);
    setUnverifiedEmail('');
    verifyingLockRef.current = false;
    resendLockRef.current = false;
    setTimeout(() => {
      otpRefs.current[0]?.focus?.();
    }, 160);
  };

  /* Derived Real-Time Validation States */
  const emailTrimmed = regEmail.trim();
  const emailHasInput = emailTrimmed.length > 0;
  const emailValid = isValidEmail(emailTrimmed);
  const pwStrength = evaluatePasswordStrength(regPass);
  const passTooShort = regPass.length > 0 && regPass.length < 6;
  const confirmHasInput = regConfirmPass.length > 0;
  const confirmMismatch = confirmHasInput && regConfirmPass !== regPass;
  const confirmMatchValid = confirmHasInput && regConfirmPass === regPass && regPass.length >= 6;
  const otpCodeJoined = otpDigits.join('');

  /* Login Handler + Deteksi Akun Belum Terverifikasi + NUPTK 16 Digit untuk Guru */
  const handleLogin = async () => {
    setUnverifiedEmail('');
    if (!loginEmail.trim() || !loginPass) {
      triggerShake();
      Alert.alert(
        'Periksa Data',
        teacherLoginMode
          ? 'Masukkan Email atau NUPTK 16 digit beserta kata sandi Anda.'
          : 'Masukkan email dan kata sandi kamu.'
      );
      return;
    }
    setAuthRecoveryErr(null);
    setBusy(true);
    let res = null;
    try {
      res = await signIn({ email: loginEmail, identifier: loginEmail, password: loginPass });
    } catch (err) {
      res = { ok: false, error: 'Koneksi internet sedang tidak stabil. Coba masuk kembali.' };
    } finally {
      setBusy(false);
    }
    if (!res?.ok) {
      triggerShake();
      if (res.emailUnconfirmed) {
        setUnverifiedEmail(res.email || loginEmail.trim().toLowerCase());
        showToast?.('Email belum diverifikasi. Klik Verifikasi Email Sekarang.');
        return;
      }
      setAuthRecoveryErr({
        title: 'Masuk ke akun belum berhasil',
        reason:
          res.error ||
          'Email/NUPTK atau kata sandi belum cocok, atau koneksi internet sedang tidak stabil.',
        kind: 'password',
      });
    }
  };

  /* Google OAuth Handler (Chrome Custom Tabs / ASWebAuthenticationSession; tidak tersedia untuk Portal Guru) */
  const handleGoogleAuth = async () => {
    if (busy || googleBusy) return;
    setUnverifiedEmail('');
    setAuthRecoveryErr(null);
    setGoogleBusy(true);
    try {
      const res = await signInWithGoogle({
        intentRole: 'student',
        onboardingPrefs: onboardingData || null,
      });
      if (!res.ok) {
        if (res.cancelled) return;
        triggerShake();
        setAuthRecoveryErr({
          title: 'Login dengan Google belum berhasil',
          reason:
            res.error ||
            'Koneksi internet sempat terputus atau jendela login Google ditutup sebelum selesai.',
          kind: 'google',
        });
        return;
      }
      if (res.needsProfileCompletion) {
        showToast?.('Akun Google terhubung! Lengkapi profil pendakimu.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  /* Register Handler Khusus Guru Ekonomi (NUPTK 16 Digit + Pas Foto Biru/Merah) */
  const handleTeacherRegister = async () => {
    setRegErrorField('');
    if (!regName.trim()) {
      setRegErrorField('name');
      triggerShake();
      Alert.alert('Lengkapi Nama', 'Nama lengkap guru (beserta gelar jika ada) wajib diisi.');
      return;
    }
    const idCheck = validateTeacherIdentities({ nuptk: regNuptk, nip: regNip });
    if (!idCheck.ok) {
      setRegErrorField(idCheck.field === 'nip' ? 'nip' : idCheck.field === 'nuptk' ? 'nuptk' : 'nip');
      triggerShake();
      Alert.alert('Identitas Guru Tidak Valid', idCheck.error);
      return;
    }
    const normalizedTeacherSchool = normalizeSchoolName(regSchool);
    if (!isValidSchoolName(normalizedTeacherSchool)) {
      setRegErrorField('school');
      triggerShake();
      Alert.alert('Nama Sekolah Belum Valid', 'Pilih atau ketik nama sekolah SMA/MA/SMK yang valid (minimal 4 karakter).');
      return;
    }
    if (normalizedTeacherSchool !== regSchool) {
      setRegSchool(normalizedTeacherSchool);
    }
    const emailCheck = classifyTeacherEmail(emailTrimmed);
    if (emailCheck.isStudentBelajarId) {
      setRegErrorField('email');
      triggerShake();
      Alert.alert('Email Siswa Ditolak', emailCheck.error);
      return;
    }
    if (!emailValid) {
      setRegErrorField('email');
      triggerShake();
      Alert.alert('Format Email Belum Valid', 'Masukkan alamat email aktif yang valid.');
      return;
    }
    if (regPass.length < 6) {
      setRegErrorField('password');
      triggerShake();
      Alert.alert('Kata Sandi Terlalu Pendek', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (regConfirmPass !== regPass) {
      setRegErrorField('confirm');
      triggerShake();
      Alert.alert('Kata Sandi Belum Cocok', 'Konfirmasi kata sandi harus sama persis.');
      return;
    }
    const verResult = resolveTeacherVerification({
      email: emailTrimmed,
    });
    const teacherAsnType = idCheck.asnType || (idCheck.nip ? 'PNS' : 'Non-ASN');

    setBusy(true);
    const avail = await checkTeacherIdentityAvailable({ nuptk: idCheck.nuptk, nip: idCheck.nip });
    if (!avail.available) {
      setBusy(false);
      setRegErrorField(avail.field === 'nip' ? 'nip' : 'nuptk');
      triggerShake();
      Alert.alert('Identitas Sudah Terdaftar', avail.error || 'Nomor identitas ini sudah terdaftar pada akun guru lain.');
      return;
    }

    const teacherIni = extractTeacherInitials(regName.trim(), 'GR');
    const teacherAvCfg = {
      version: 3,
      type: 'initial',
      initials: teacherIni,
      initialColor: '#059669',
      initialFont: 'display',
    };
    const res = await signUp({
      name: regName.trim(),
      email: emailTrimmed,
      password: regPass,
      school: normalizedTeacherSchool,
      grade: 11,
      dailyTarget: 200,
      role: 'teacher',
      nuptk: idCheck.nuptk,
      nip: idCheck.nip,
      verificationStatus: verResult.verificationStatus,
      verificationMethod: verResult.verificationMethod,
      teacherAsnType,
      subjectFocus: 'Ekonomi SMA',
      avatarConfig: teacherAvCfg,
      onboardingPrefs: null,
    });
    setBusy(false);

    if (!res.ok) {
      triggerShake();
      Alert.alert('Pendaftaran Guru Gagal', res.error || 'Terjadi kendala saat mendaftar.');
      return;
    }

    if (res.needsOtp) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      showToast?.('Kode verifikasi 6 digit telah dikirim ke email Anda.');
      openOtpScreen({
        email: res.email || emailTrimmed,
        fromMode: 'register',
        pendingSignup: res.pendingSignup || null,
      });
    }
  };

  const handleVerifyFromLogin = async () => {
    const target = (unverifiedEmail || loginEmail).trim().toLowerCase();
    if (!target || resendLockRef.current || resendBusy) return;
    resendLockRef.current = true;
    setResendBusy(true);
    let r = { ok: false };
    try {
      r = await resendSignupOtp({ email: target });
    } catch (err) {
      r = { ok: false, error: 'Gagal mengirim kode OTP. Periksa koneksi internetmu.' };
    } finally {
      setResendBusy(false);
      resendLockRef.current = false;
    }
    if (r?.ok) {
      showToast?.('Kode OTP telah dikirim ke emailmu.');
    } else if (r?.error) {
      showToast?.(r.error);
    }
    openOtpScreen({ email: target, fromMode: 'login', pendingSignup: null });
  };

  /* Register Handler (Proteksi Confirm Password, Simpan Onboarding Permanen & Kirim OTP) */
  const handleRegister = async () => {
    setRegErrorField('');
    if (!regName.trim()) {
      setRegErrorField('name');
      triggerShake();
      Alert.alert('Lengkapi Nama', 'Nama lengkap siswa wajib diisi.');
      return;
    }
    const normalizedStudentSchool = normalizeSchoolName(regSchool);
    if (!isValidSchoolName(normalizedStudentSchool)) {
      setRegErrorField('school');
      triggerShake();
      Alert.alert('Nama Sekolah Belum Valid', 'Pilih atau ketik nama sekolah SMA/MA/SMK yang valid (minimal 4 karakter).');
      return;
    }
    if (normalizedStudentSchool !== regSchool) {
      setRegSchool(normalizedStudentSchool);
    }
    if (!emailValid) {
      setRegErrorField('email');
      triggerShake();
      regEmailRef.current?.focus?.();
      Alert.alert('Format Email Belum Valid', 'Masukkan alamat email aktif yang valid untuk menerima kode OTP.');
      return;
    }
    if (regPass.length < 6) {
      setRegErrorField('password');
      triggerShake();
      regPassRef.current?.focus?.();
      Alert.alert('Password Terlalu Pendek', 'Password minimal harus terdiri dari 6 karakter.');
      return;
    }
    if (regConfirmPass !== regPass) {
      setRegErrorField('confirm');
      triggerShake();
      regConfirmRef.current?.focus?.();
      Alert.alert('Password Belum Cocok', 'Pastikan kolom Konfirmasi Password sama persis dengan Password.');
      return;
    }

    const derivedMinutes =
      regTarget === 100 ? 5 : regTarget === 300 ? 25 : regTarget === 500 ? 45 : 15;
    const finalOnboardingPrefs = onboardingData
      ? {
          ...onboardingData,
          grade: regGrade,
          dailyXpTarget: regTarget,
          dailyTarget: regTarget,
          dailyMinutes:
            regTarget === Number(onboardingData.dailyXpTarget || onboardingData.dailyTarget)
              ? Number(onboardingData.dailyMinutes) || derivedMinutes
              : derivedMinutes,
          learningStyle: onboardingData.learningStyle || 'visual_video',
          learningStyleLabel: onboardingData.learningStyleLabel || 'Visual & Konsep Runtut',
          recommendedStrategy: onboardingData.recommendedStrategy || '',
          completedAt: onboardingData.completedAt || new Date().toISOString(),
        }
      : {
          selectedTrack: `kelas${regGrade}`,
          track: `kelas${regGrade}`,
          grade: regGrade,
          proficiencyLevel: 'kurva',
          learningGoals: [],
          dailyMinutes: derivedMinutes,
          dailyXpTarget: regTarget,
          dailyTarget: regTarget,
          learningStyle: 'visual_video',
          learningStyleLabel: 'Visual & Konsep Runtut',
          recommendedStrategy: '',
          completedAt: new Date().toISOString(),
        };

    setBusy(true);
    let res = null;
    try {
      res = await signUp({
        name: regName.trim(),
        email: emailTrimmed,
        password: regPass,
        school: normalizedStudentSchool,
        grade: regGrade,
        dailyTarget: regTarget,
        avatarConfig: regAvatarCfg,
        onboardingPrefs: finalOnboardingPrefs,
      });
    } catch (err) {
      res = { ok: false, error: 'Koneksi internet sedang terganggu. Coba daftar kembali.' };
    } finally {
      setBusy(false);
    }

    if (!res?.ok) {
      triggerShake();
      Alert.alert('Pendaftaran Gagal', res?.error || 'Terjadi kesalahan saat mendaftar.');
      return;
    }

    if (res.needsOtp) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      showToast?.('Kode verifikasi 6 digit telah dikirim ke emailmu.');
      openOtpScreen({
        email: res.email || emailTrimmed,
        fromMode: 'register',
        pendingSignup: res.pendingSignup || null,
      });
    }
  };

  /* 6-Digit OTP Verification Submit */
  const submitOtpCode = async (overrideCode) => {
    const code = String(overrideCode ?? otpDigits.join('')).replace(/\D/g, '');
    if (code.length !== 6 || verifyingLockRef.current || otpVerified) return;

    verifyingLockRef.current = true;
    setOtpBusy(true);
    setOtpError('');
    let verifiedOk = false;

    try {
      const res = await verifySignupOtp({
        email: otpTargetEmail,
        token: code,
        pendingSignup: pendingSignupData,
        deferActivate: true,
      });

      if (!res?.ok) {
        setOtpError(
          res?.error ||
            'Kode OTP tidak cocok atau sudah kedaluwarsa. Periksa kembali atau klik Kirim Ulang Kode.'
        );
        triggerShake();
        return;
      }

      verifiedOk = true;
      setOtpVerified(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => {
        if (typeof res.activate === 'function') {
          res.activate();
        }
      }, 750);
    } catch (err) {
      setOtpError('Gagal memverifikasi kode OTP. Periksa koneksi internetmu lalu coba lagi.');
      triggerShake();
    } finally {
      setOtpBusy(false);
      if (!verifiedOk) {
        verifyingLockRef.current = false;
      }
    }
  };

  /* 6-Box OTP Smart Input (Auto-Advance + Full Copy-Paste 6 Digit) */
  const handleOtpChange = (idx, rawText) => {
    setOtpError('');
    const cleanDigits = String(rawText || '').replace(/\D/g, '');

    if (cleanDigits.length > 1) {
      const next = [...otpDigits];
      const base = cleanDigits.length >= 6 ? 0 : idx;
      for (let i = 0; i < cleanDigits.length && base + i < 6; i++) {
        next[base + i] = cleanDigits[i];
      }
      setOtpDigits(next);
      const focusIdx = Math.min(base + cleanDigits.length, 5);
      otpRefs.current[focusIdx]?.focus?.();
      const joined = next.join('');
      if (joined.length === 6) {
        submitOtpCode(joined);
      }
      return;
    }

    const digit = cleanDigits.slice(0, 1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);

    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus?.();
    }
    const joined = next.join('');
    if (joined.length === 6) {
      submitOtpCode(joined);
    }
  };

  /* Smart Backspace: jika kotak kosong, mundur & hapus kotak sebelumnya */
  const handleOtpKeyPress = (idx, e) => {
    if (e?.nativeEvent?.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      const next = [...otpDigits];
      next[idx - 1] = '';
      setOtpDigits(next);
      otpRefs.current[idx - 1]?.focus?.();
    }
  };

  const handleResendOtp = async () => {
    if (otpCountdown > 0 || resendLockRef.current || resendBusy || otpBusy || otpVerified) return;
    resendLockRef.current = true;
    setResendBusy(true);
    setOtpError('');
    try {
      const res = await resendSignupOtp({ email: otpTargetEmail });
      if (!res?.ok) {
        setOtpError(res?.error || 'Terlalu banyak permintaan kode. Tunggu sebentar lalu coba lagi.');
        triggerShake();
        return;
      }
      setOtpDigits(['', '', '', '', '', '']);
      setOtpCountdown(60);
      Haptics.selectionAsync().catch(() => {});
      showToast?.('Kode OTP baru telah dikirim ke emailmu!');
      otpRefs.current[0]?.focus?.();
    } catch (err) {
      setOtpError('Gagal mengirim ulang kode OTP. Periksa koneksi internetmu lalu coba lagi.');
      triggerShake();
    } finally {
      setResendBusy(false);
      resendLockRef.current = false;
    }
  };

  const computedRegInitials = autoInitials(regName || 'Siswa');
  const previewUser = {
    name: regName || 'Siswa Baru',
    avatarType: regAvatarCfg.type,
    avatarInitials:
      regAvatarCfg.type === 'initial' && !regAvatarCfg.customManual
        ? computedRegInitials
        : regAvatarCfg.initials || computedRegInitials,
    avatarColor: regAvatarCfg.initialColor,
    avatarImage: regAvatarCfg.uploadDataUrl,
    avatarConfig: {
      ...regAvatarCfg,
      initials:
        regAvatarCfg.type === 'initial' && !regAvatarCfg.customManual
          ? computedRegInitials
          : regAvatarCfg.initials || computedRegInitials,
    },
  };

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 28;

  const inputBaseStyle = [
    styles.input,
    {
      backgroundColor: theme.inputBg,
      borderColor: theme.border,
      color: theme.text,
    },
  ];

  const dynamicCardStyle = [
    styles.card,
    {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
  ];

  const headerSubtitle = otpMode
    ? 'Verifikasi Keamanan Email (OTP 6 Digit)'
    : mode === 'register'
      ? (registerRole === 'teacher' ? 'Pendaftaran Akun Guru (NUPTK)' : 'Pendaftaran Pendaki Baru')
      : (teacherLoginMode ? 'Masuk Portal Guru' : 'Masuk Akun Pendaki');

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* FIXED SOLID HEADER DI LUAR SCROLLVIEW — Anti-Tabrak Jam/Baterai Status Bar Android */}
      <View
        style={[
          styles.fixedHeader,
          {
            paddingTop: topHeaderPad,
            backgroundColor: theme.card,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View style={styles.brandRow}>
          <TouchableOpacity
            onPress={() => {
              if (otpMode) {
                setOtpMode(false);
                return;
              }
              if (navigation?.canGoBack?.()) navigation.goBack();
              else navigation?.navigate?.('WelcomeOnboarding');
            }}
            style={[
              styles.backToGuideBtn,
              { backgroundColor: theme.elevated, borderColor: theme.border },
            ]}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={19} color={theme.text} />
          </TouchableOpacity>
          <BrandLogo size="sm" onDark={theme.isDark} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.brandName, { color: theme.text }]}>EkoPuncak Mobile</Text>
            <T style={[styles.brandSub, { color: theme.muted }]}>{headerSubtitle}</T>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scroll, { paddingTop: 14, paddingBottom: bottomScrollPad }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!otpMode && <MountainSvgHero height={124} style={{ marginBottom: 14 }} />}

          {/* LAYAR VERIFIKASI OTP 6 DIGIT (IN-PLACE) */}
          {otpMode ? (
            <Animated.View
              style={[
                dynamicCardStyle,
                styles.otpCard,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              <View
                style={[
                  styles.otpIconBadge,
                  {
                    backgroundColor: theme.accentSoft,
                    borderColor: theme.accent,
                  },
                ]}
              >
                <Ionicons name="mail-open" size={30} color={theme.accentDark} />
              </View>

              <T style={[styles.otpTitle, { color: theme.text }]}>Verifikasi Email (OTP 6 Digit)</T>
              <Text style={[styles.otpSubtitle, { color: theme.textSecondary }]}>
                {tr('Kami telah mengirim kode verifikasi 6 digit ke')}{' '}
                <Text style={{ fontWeight: '900', color: theme.text }}>{otpTargetEmail}</Text>.{' '}
                {tr('Cek kotak masuk atau folder Spam Anda.')}
              </Text>

              <TouchableOpacity
                onPress={() => {
                  if (otpBusy || otpVerified) return;
                  setOtpMode(false);
                  setMode(otpFromMode);
                }}
                style={[styles.otpEditBtn, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={otpFromMode === 'login' ? 'arrow-back-outline' : 'create-outline'}
                  size={15}
                  color={theme.indigo}
                />
                <T style={[styles.otpEditTxt, { color: theme.indigo }]}>
                  {otpFromMode === 'login'
                    ? 'Kembali ke halaman Masuk Akun'
                    : 'Salah alamat email? Ubah data'}
                </T>
              </TouchableOpacity>

              {/* 6 Kotak Input OTP Numerik Terpisah */}
              <View style={styles.otpRow}>
                {otpDigits.map((digit, idx) => {
                  const hasVal = Boolean(digit);
                  const hasErr = Boolean(otpError);
                  return (
                    <TextInput
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      value={digit}
                      onChangeText={(txt) => handleOtpChange(idx, txt)}
                      onKeyPress={(e) => handleOtpKeyPress(idx, e)}
                      keyboardType="number-pad"
                      textContentType="oneTimeCode"
                      autoComplete="one-time-code"
                      maxLength={6}
                      selectTextOnFocus
                      editable={!otpBusy && !otpVerified}
                      style={[
                        styles.otpBox,
                        {
                          backgroundColor: hasErr
                            ? theme.dangerSoft
                            : hasVal
                              ? theme.accentSoft
                              : theme.inputBg,
                          borderColor: hasErr
                            ? theme.danger
                            : hasVal
                              ? theme.accent
                              : theme.borderStrong,
                          color: hasErr ? theme.danger : theme.text,
                        },
                      ]}
                    />
                  );
                })}
              </View>

              {Boolean(otpError) && (
                <View
                  style={[
                    styles.otpErrorBox,
                    { backgroundColor: theme.dangerSoft, borderColor: theme.danger },
                  ]}
                >
                  <Text style={[styles.otpErrorTxt, { color: theme.danger }]}>{otpError}</Text>
                </View>
              )}

              {otpVerified && (
                <View
                  style={[
                    styles.otpSuccessBox,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.accent,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={18} color={theme.accentDark} />
                  <T style={[styles.otpSuccessTxt, { color: theme.accentDark }]}>
                    {pendingSignupData?.role === 'teacher' || teacherLoginMode
                      ? 'Email Terverifikasi! Membuka Portal Guru...'
                      : 'Email Terverifikasi! Menyiapkan Ekspedisimu...'}
                  </T>
                </View>
              )}

              <TactileButton
                title={tr(
                  otpVerified
                    ? 'Email Terverifikasi!'
                    : otpBusy
                      ? 'Memverifikasi Kode OTP...'
                      : 'Verifikasi & Masuk'
                )}
                onPress={() => submitOtpCode()}
                disabled={otpCodeJoined.length !== 6 || otpBusy || otpVerified}
                size="lg"
                style={{ width: '100%', marginTop: 6 }}
              />

              {/* Countdown 60 Detik & Resend OTP */}
              <View style={styles.otpResendWrap}>
                {otpCountdown > 0 ? (
                  <Text style={[styles.otpTimerTxt, { color: theme.muted }]}>
                    {tr('Kirim ulang dalam')}{' '}
                    <Text style={{ fontWeight: '900', color: theme.text }}>
                      {otpCountdown} dtk
                    </Text>
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={resendBusy || otpBusy || otpVerified}
                    style={[
                      styles.otpResendBtn,
                      {
                        backgroundColor: theme.indigoSoft,
                        borderColor: theme.indigo,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="refresh-outline" size={15} color={theme.indigo} />
                    <T style={[styles.otpResendTxt, { color: theme.indigo }]}>
                      {resendBusy ? 'Mengirim ulang kode...' : 'Kirim Ulang Kode'}
                    </T>
                  </TouchableOpacity>
                )}
              </View>
            </Animated.View>
          ) : mode === 'login' ? (
            // JALUR A: KHUSUS LOGIN SAJA (DEFAULT SISWA + LINK PORTAL GURU DI BAWAH)
            <Animated.View style={[dynamicCardStyle, { transform: [{ translateX: shakeAnim }] }]}>
              {teacherLoginMode ? (
                <View style={styles.teacherBadgePill}>
                  <Ionicons name="school" size={13} color="#047857" />
                  <Text style={styles.teacherBadgeTxt}>PORTAL GURU EKOPUNCAK</Text>
                </View>
              ) : null}
              <T style={[styles.cardTitle, { color: theme.text }]}>
                {teacherLoginMode ? 'Masuk Portal Guru' : 'Selamat Datang Kembali'}
              </T>
              <T style={[styles.cardSub, { color: theme.muted }]}>
                {teacherLoginMode
                  ? 'Gunakan Email, NUPTK (16 digit), atau NIP/NI PPPK (18 digit) untuk memantau rombel, tugas, dan nilai siswa.'
                  : 'Masuk untuk melanjutkan progres pendakian dan streak belajarmu.'}
              </T>

              <T style={[styles.label, { color: theme.textSecondary }]}>
                {teacherLoginMode ? 'Email, NUPTK (16 digit), atau NIP (18 digit)' : 'Email Akun'}
              </T>
              <TextInput
                value={loginEmail}
                onChangeText={(v) => {
                  setLoginEmail(v);
                  if (unverifiedEmail) setUnverifiedEmail('');
                }}
                placeholder={teacherLoginMode ? 'guru@sekolah.sch.id, NUPTK 16 digit, atau NIP 18 digit' : 'nama@sekolah.sch.id'}
                placeholderTextColor={theme.faint}
                keyboardType={teacherLoginMode ? 'default' : 'email-address'}
                autoCapitalize="none"
                style={inputBaseStyle}
              />

              <T style={[styles.label, { color: theme.textSecondary }]}>Kata Sandi</T>
              <View style={styles.pwInputWrap}>
                <TextInput
                  value={loginPass}
                  onChangeText={setLoginPass}
                  placeholder={tr('Masukkan kata sandi...')}
                  placeholderTextColor={theme.faint}
                  secureTextEntry={!showLoginPass}
                  style={[...inputBaseStyle, styles.pwInputPad]}
                />
                <TouchableOpacity
                  onPress={() => setShowLoginPass((v) => !v)}
                  style={styles.eyeBtn}
                  accessibilityLabel="Lihat atau sembunyikan kata sandi"
                >
                  <Ionicons
                    name={showLoginPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.muted}
                  />
                </TouchableOpacity>
              </View>

              {/* Banner Pintasan Akun Belum Terverifikasi */}
              {Boolean(unverifiedEmail) && (
                <View
                  style={[
                    styles.unverifiedBox,
                    { backgroundColor: theme.amberSoft, borderColor: theme.amber },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="mail-unread-outline" size={16} color={theme.amberDark} />
                    <T style={[styles.unverifiedTitle, { color: theme.amberDark }]}>
                      Email Belum Diverifikasi
                    </T>
                  </View>
                  <Text style={[styles.unverifiedDesc, { color: theme.textSecondary }]}>
                    {tr('Email')} {unverifiedEmail}{' '}
                    {tr('belum diverifikasi. Klik tombol di bawah untuk memasukkan kode OTP 6 digit.')}
                  </Text>
                  <TouchableOpacity
                    onPress={handleVerifyFromLogin}
                    disabled={resendBusy}
                    style={[
                      styles.verifyNowBtn,
                      {
                        backgroundColor: theme.indigoDark,
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 6,
                      },
                    ]}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="mail-outline" size={15} color="#FFFFFF" />
                    <T style={styles.verifyNowTxt}>
                      {resendBusy ? 'Mengirim Kode OTP...' : 'Kirim Ulang Kode OTP & Verifikasi'}
                    </T>
                  </TouchableOpacity>
                </View>
              )}

              {authRecoveryErr ? (
                <View style={{ marginTop: 14 }}>
                  <ErrorState
                    compact
                    icon="alert-circle-outline"
                    title={authRecoveryErr.title}
                    reason={authRecoveryErr.reason}
                    retryLabel="Coba Lagi"
                    onRetry={authRecoveryErr.kind === 'google' ? handleGoogleAuth : handleLogin}
                    retrying={busy || googleBusy}
                  />
                </View>
              ) : null}

              <TactileButton
                title={tr(
                  busy
                    ? 'Memverifikasi Akun...'
                    : teacherLoginMode
                      ? 'Masuk Portal Guru'
                      : 'Masuk & Mulai Mendaki'
                )}
                onPress={handleLogin}
                disabled={busy || googleBusy}
                size="lg"
                style={{ marginTop: 18 }}
              />

              {!teacherLoginMode ? (
                <>
                  <OrDivider label={tr('atau')} />
                  <GoogleAuthButton
                    label={tr('Lanjutkan dengan Google')}
                    loadingLabel={tr('Menghubungkan ke Google...')}
                    onPress={handleGoogleAuth}
                    loading={googleBusy}
                    disabled={busy || googleBusy}
                  />
                </>
              ) : null}

              {/* Pemisah Halus & Tombol Beralih Peran / Daftar Akun Guru (EXACT 1 Mode Aktif) */}
              <View style={[styles.teacherSwitchWrap, { borderTopColor: theme.border, gap: 10 }]}>
                {!teacherLoginMode ? (
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setTeacherLoginMode(true);
                    }}
                    style={[styles.teacherSwitchBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                    activeOpacity={0.82}
                  >
                    <Ionicons name="school-outline" size={16} color="#059669" />
                    <Text style={[styles.teacherSwitchTxt, { color: theme.textSecondary }]}>
                      Masuk untuk Guru?{' '}
                      <Text style={{ color: '#059669', fontWeight: '800' }}>Portal Guru →</Text>
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setRegisterRole('teacher');
                        setMode('register');
                      }}
                      style={[
                        styles.teacherSwitchBtn,
                        { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
                      ]}
                      activeOpacity={0.82}
                    >
                      <Ionicons name="person-add-outline" size={16} color="#047857" />
                      <Text style={[styles.teacherSwitchTxt, { color: '#065F46' }]}>
                        Belum punya akun guru?{' '}
                        <Text style={{ color: '#047857', fontWeight: '900' }}>Daftar Guru (NUPTK) →</Text>
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setTeacherLoginMode(false);
                      }}
                      style={[styles.teacherSwitchBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                      activeOpacity={0.82}
                    >
                      <Ionicons name="arrow-back" size={15} color="#059669" />
                      <Text style={[styles.teacherSwitchTxt, { color: theme.textSecondary }]}>
                        Bukan Guru?{' '}
                        <Text style={{ color: '#059669', fontWeight: '800' }}>Masuk sebagai Siswa</Text>
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </Animated.View>
          ) : registerRole === 'teacher' ? (
            // JALUR B2: FORM DAFTAR PORTAL GURU (NUPTK 16 DIGIT + PAS FOTO BIRU/MERAH)
            <Animated.View style={[dynamicCardStyle, { transform: [{ translateX: shakeAnim }] }]}>
              <View style={styles.teacherBadgePill}>
                <Ionicons name="school" size={13} color="#047857" />
                <Text style={styles.teacherBadgeTxt}>PENDAFTARAN PORTAL GURU</Text>
              </View>
              <T style={[styles.cardTitle, { color: theme.text }]}>
                Daftar Akun Guru Ekonomi
              </T>
              <T style={[styles.cardSub, { color: theme.muted }]}>
                Lengkapi NUPTK 16 digit &amp; identitas pendidik untuk mengelola kelas dan nilai siswa.
              </T>

              <T style={[styles.label, { color: theme.textSecondary }]}>Nama Lengkap &amp; Gelar</T>
              <TextInput
                value={regName}
                onChangeText={setRegName}
                placeholder="Contoh: Dra. Sari Wulandari, M.Pd."
                placeholderTextColor={theme.faint}
                style={[...inputBaseStyle, regErrorField === 'name' && { borderColor: theme.danger }]}
              />

              <T style={[styles.label, { color: theme.textSecondary }]}>NIP / NI PPPK (18 Digit)</T>
              <TextInput
                value={regNip}
                onChangeText={(v) => {
                  setRegNip(formatNip(v));
                  if (regErrorField === 'nip') setRegErrorField('');
                }}
                placeholder="19850412 201001 2 004"
                placeholderTextColor={theme.faint}
                keyboardType="number-pad"
                maxLength={21}
                style={[...inputBaseStyle, regErrorField === 'nip' && { borderColor: theme.danger }]}
              />
              {regNip.length > 0 && (() => {
                const nipCheck = validateNip(regNip);
                return (
                  <Text
                    style={[
                      styles.feedbackTxt,
                      { color: nipCheck.ok ? theme.accentDark : theme.danger },
                    ]}
                  >
                    {nipCheck.ok ? nipCheck.summary : `✕ ${nipCheck.error}`}
                  </Text>
                );
              })()}

              <T style={[styles.label, { color: theme.textSecondary }]}>NUPTK (16 Digit)</T>
              <TextInput
                value={regNuptk}
                onChangeText={(v) => {
                  setRegNuptk(formatNuptk(v));
                  if (regErrorField === 'nuptk') setRegErrorField('');
                }}
                placeholder="1234-5678-9012-3456"
                placeholderTextColor={theme.faint}
                keyboardType="number-pad"
                maxLength={19}
                style={[...inputBaseStyle, regErrorField === 'nuptk' && { borderColor: theme.danger }]}
              />
              {regNuptk.length > 0 && (() => {
                const nuptkCheck = validateNuptk(regNuptk);
                return (
                  <Text
                    style={[
                      styles.feedbackTxt,
                      { color: nuptkCheck.ok ? theme.accentDark : theme.danger },
                    ]}
                  >
                    {nuptkCheck.ok ? nuptkCheck.badge : `✕ ${nuptkCheck.error}`}
                  </Text>
                );
              })()}
              <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 6, lineHeight: 16 }}>
                Wajib isi minimal salah satu: Guru PNS/PPPK dapat mengisi NIP (atau keduanya), Guru Swasta/Non-ASN cukup mengisi NUPTK.
              </Text>

              <T style={[styles.label, { color: theme.textSecondary }]}>Nama Sekolah SMA / MA</T>
              <TouchableOpacity
                onPress={() => setSchoolPickerOpen(true)}
                activeOpacity={0.8}
                style={[
                  ...inputBaseStyle,
                  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
                  regErrorField === 'school' && { borderColor: theme.danger },
                ]}
              >
                <Text
                  style={{ fontSize: 13.5, fontWeight: '700', color: regSchool ? theme.text : theme.faint, flex: 1 }}
                  numberOfLines={1}
                >
                  {regSchool || 'Pilih atau ketik nama sekolah (mis. SMAN 24 Bandung)'}
                </Text>
                <Ionicons name="search-outline" size={18} color={theme.muted} />
              </TouchableOpacity>

              <T style={[styles.label, { color: theme.textSecondary }]}>Email Aktif Guru</T>
              <TextInput
                ref={regEmailRef}
                value={regEmail}
                onChangeText={(v) => {
                  setRegEmail(v);
                  if (regErrorField === 'email') setRegErrorField('');
                }}
                placeholder="nama@guru.sma.belajar.id atau email aktif guru"
                placeholderTextColor={theme.faint}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  ...inputBaseStyle,
                  (regErrorField === 'email' || classifyTeacherEmail(regEmail).isStudentBelajarId) && { borderColor: theme.danger },
                ]}
              />
              {(() => {
                const emailCls = classifyTeacherEmail(regEmail);
                if (emailCls.isOfficialTeacherEmail) {
                  return (
                    <View
                      style={{
                        alignSelf: 'flex-start',
                        marginTop: 6,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 99,
                        backgroundColor: '#ECFDF5',
                        borderWidth: 1,
                        borderColor: '#A7F3D0',
                      }}
                    >
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#047857' }}>
                        {emailCls.badge}
                      </Text>
                    </View>
                  );
                }
                if (emailCls.isStudentBelajarId) {
                  return (
                    <Text style={[styles.feedbackTxt, { color: theme.danger }]}>
                      ✕ {emailCls.error}
                    </Text>
                  );
                }
                return (
                  <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 5, lineHeight: 16 }}>
                    Gunakan email @guru.*.belajar.id untuk verifikasi otomatis, atau daftar dengan email aktif Anda.
                  </Text>
                );
              })()}

              <T style={[styles.label, { color: theme.textSecondary }]}>Kata Sandi (Min. 6 Karakter)</T>
              <View style={styles.pwInputWrap}>
                <TextInput
                  ref={regPassRef}
                  value={regPass}
                  onChangeText={setRegPass}
                  placeholder="Minimal 6 karakter..."
                  placeholderTextColor={theme.faint}
                  secureTextEntry={!showRegPass}
                  style={[...inputBaseStyle, styles.pwInputPad]}
                />
                <TouchableOpacity onPress={() => setShowRegPass((v) => !v)} style={styles.eyeBtn}>
                  <Ionicons name={showRegPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.muted} />
                </TouchableOpacity>
              </View>

              <T style={[styles.label, { color: theme.textSecondary }]}>Konfirmasi Kata Sandi</T>
              <View style={styles.pwInputWrap}>
                <TextInput
                  ref={regConfirmRef}
                  value={regConfirmPass}
                  onChangeText={setRegConfirmPass}
                  placeholder="Ketik ulang kata sandi..."
                  placeholderTextColor={theme.faint}
                  secureTextEntry={!showRegConfirm}
                  style={[...inputBaseStyle, styles.pwInputPad]}
                />
                <TouchableOpacity onPress={() => setShowRegConfirm((v) => !v)} style={styles.eyeBtn}>
                  <Ionicons name={showRegConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.muted} />
                </TouchableOpacity>
              </View>

              <TactileButton
                title={busy ? 'Memvalidasi Identitas...' : 'Daftar Akun Guru'}
                onPress={handleTeacherRegister}
                disabled={busy || classifyTeacherEmail(regEmail).isStudentBelajarId}
                size="lg"
                style={{ marginTop: 18 }}
              />

              <View style={[styles.teacherSwitchWrap, { borderTopColor: theme.border, gap: 10 }]}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setTeacherLoginMode(true);
                    setMode('login');
                  }}
                  style={[styles.teacherSwitchBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
                  activeOpacity={0.82}
                >
                  <Ionicons name="log-in-outline" size={15} color="#047857" />
                  <Text style={[styles.teacherSwitchTxt, { color: '#065F46' }]}>
                    Sudah punya akun guru?{' '}
                    <Text style={{ color: '#047857', fontWeight: '900' }}>Masuk di sini</Text>
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setRegisterRole('student');
                  }}
                  style={[styles.teacherSwitchBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                  activeOpacity={0.82}
                >
                  <Ionicons name="arrow-back" size={15} color="#059669" />
                  <Text style={[styles.teacherSwitchTxt, { color: theme.textSecondary }]}>
                    Daftar sebagai <Text style={{ color: '#059669', fontWeight: '800' }}>Siswa</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ) : (
            // JALUR B: KHUSUS DAFTAR AKUN SAJA (TANPA TAB LOGIN)
            <Animated.View style={[dynamicCardStyle, { transform: [{ translateX: shakeAnim }] }]}>
              <T style={[styles.cardTitle, { color: theme.text }]}>
                Buat Akun Pendaki (Mulai 0 XP)
              </T>
              <T style={[styles.cardSub, { color: theme.muted }]}>
                Semua pendaki baru memulai murni dari 0 XP, Level 1, &amp; Liga Perunggu.
              </T>

              {/* Ringkasan Analisis Hasil Onboarding (Q1–Q4) */}
              {onboardingData && (
                <View
                  style={[
                    styles.routeMappedBanner,
                    {
                      backgroundColor: isDark ? theme.accentSoft : '#ECFDF5',
                      borderColor: isDark ? theme.accent : '#A7F3D0',
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={20} color={theme.accentDark} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[styles.routeMappedTitle, { color: theme.accentDark }]}>
                      {tr('Rute Siap')}: {onboardingData.trackLabel || `${tr('Kelas')} ${regGrade}`} ·{' '}
                      {regTarget} XP/{tr('hari')}
                    </Text>
                    {Boolean(onboardingData.proficiencyLabel) && (
                      <Text style={[styles.routeMappedMeta, { color: theme.text }]}>
                        Level: {onboardingData.proficiencyLabel}
                      </Text>
                    )}
                    {Boolean(onboardingData.learningStyleLabel || onboardingData.learningStyle) && (
                      <Text style={[styles.routeMappedMeta, { color: theme.text }]}>
                        Gaya Belajar: {onboardingData.learningStyleLabel || onboardingData.learningStyle}
                      </Text>
                    )}
                    <Text style={[styles.routeMappedSub, { color: theme.textSecondary }]}>
                      {onboardingData.dailyMinutes
                        ? `Ritme ${onboardingData.dailyMinutes} mnt/hari (±${formatNumberID(
                            onboardingData.weeklyXpProjection || regTarget * 7
                          )} XP/mgg${
                            onboardingData.estimatedWeeks
                              ? ` · Estimasi ±${onboardingData.estimatedWeeks} minggu`
                              : ''
                          }).`
                        : 'Pilihan kelas & target harian dari pemetaan awal sudah otomatis terisi.'}
                    </Text>
                    {Array.isArray(onboardingData.learningGoalLabels) &&
                      onboardingData.learningGoalLabels.length > 0 && (
                        <View style={styles.routeGoalsRow}>
                          {onboardingData.learningGoalLabels.map((lbl, i) => (
                            <View
                              key={i}
                              style={[
                                styles.routeGoalChip,
                                {
                                  backgroundColor: isDark ? theme.card : '#FFFFFF',
                                  borderColor: isDark ? theme.accent : '#A7F3D0',
                                },
                              ]}
                            >
                              <Text style={[styles.routeGoalChipTxt, { color: theme.accentDark }]}>
                                {lbl}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                  </View>
                </View>
              )}

              {/* Opsi Daftar Cepat dengan Google (khusus Pendaki Siswa; Portal Guru tetap wajib NUPTK + Email & Sandi) */}
              <GoogleAuthButton
                label={tr('Lanjutkan dengan Google')}
                loadingLabel={tr('Menghubungkan ke Google...')}
                onPress={handleGoogleAuth}
                loading={googleBusy}
                disabled={busy || googleBusy}
                style={{ marginTop: 4 }}
              />
              <OrDivider label={tr('atau')} />

              {/* Avatar Preview + Studio Opener (Border tipis bersih, tanpa border gelap tebal) */}
              <TouchableOpacity
                onPress={() => setStudioOpen(true)}
                activeOpacity={0.82}
                style={[
                  styles.avPickCard,
                  {
                    backgroundColor: isDark ? theme.elevated : '#F8FAFC',
                    borderColor: isDark ? theme.borderStrong : '#CBD5E1',
                  },
                ]}
              >
                <AvatarRenderer user={previewUser} size={52} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontWeight: '900', fontSize: 13.5, color: theme.text }}>
                    Kustomisasi Avatar (3 Mode Lengkap)
                  </T>
                  <T style={{ fontWeight: '600', fontSize: 11.5, color: theme.muted, marginTop: 2 }}>
                    Inisial, Karakter Modular (154 Aset), atau Foto HP
                  </T>
                </View>
                <View
                  style={[
                    styles.avPickIconPill,
                    { backgroundColor: isDark ? theme.accentSoft : '#ECFDF5' },
                  ]}
                >
                  <Ionicons name="color-palette-outline" size={18} color={theme.accentDark} />
                </View>
              </TouchableOpacity>

              {/* Baris 1: Nama Lengkap & Asal Sekolah */}
              <T style={[styles.label, { color: theme.textSecondary }]}>Nama Lengkap Siswa</T>
              <TextInput
                value={regName}
                onChangeText={(v) => {
                  setRegName(v);
                  if (regErrorField === 'name') setRegErrorField('');
                  setRegAvatarCfg((p) => ({ ...p, initials: autoInitials(v) }));
                }}
                placeholder={tr('Contoh: Nadia Putri')}
                placeholderTextColor={theme.faint}
                style={[
                  ...inputBaseStyle,
                  regErrorField === 'name' && { borderColor: theme.danger },
                ]}
              />

              <T style={[styles.label, { color: theme.textSecondary }]}>
                Asal Sekolah SMA / MA
              </T>
              <TouchableOpacity
                onPress={() => {
                  setSchoolPickerOpen(true);
                  if (regErrorField === 'school') setRegErrorField('');
                }}
                style={[
                  styles.schoolSelectBtn,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: regErrorField === 'school' ? theme.danger : theme.border,
                  },
                ]}
              >
                <Ionicons name="school" size={18} color={theme.indigo} />
                <Text
                  style={{
                    flex: 1,
                    fontWeight: '700',
                    fontSize: 13.5,
                    color: regSchool ? theme.text : theme.faint,
                  }}
                  numberOfLines={1}
                >
                  {regSchool || tr('Cari dari 38 Provinsi Indonesia (mis. SMAN 3 Bandung)...')}
                </Text>
                <Ionicons name="chevron-down" size={18} color={theme.muted} />
              </TouchableOpacity>

              {/* Baris 2: Email Aktif dengan Validasi Real-Time */}
              <T style={[styles.label, { color: theme.textSecondary }]}>Email Aktif</T>
              <TextInput
                ref={regEmailRef}
                value={regEmail}
                onChangeText={(v) => {
                  setRegEmail(v);
                  if (regErrorField === 'email') setRegErrorField('');
                }}
                placeholder="nadia@sekolah.sch.id"
                placeholderTextColor={theme.faint}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  ...inputBaseStyle,
                  emailHasInput &&
                    !emailValid && {
                      borderColor: theme.danger,
                      backgroundColor: theme.dangerSoft,
                    },
                  emailValid && {
                    borderColor: theme.accent,
                    backgroundColor: theme.accentSoft,
                  },
                ]}
              />
              {emailHasInput && (
                <T
                  style={[
                    styles.feedbackTxt,
                    { color: emailValid ? theme.accentDark : theme.danger },
                  ]}
                >
                  {emailValid
                    ? 'Format email valid'
                    : 'Format email belum valid (contoh: nama@sekolah.sch.id)'}
                </T>
              )}

              {/* Baris 3A: Password (Min. 6 Karakter) + Strength Bar + Eye Toggle */}
              <T style={[styles.label, { color: theme.textSecondary }]}>
                Password (Min. 6 Karakter)
              </T>
              <View style={styles.pwInputWrap}>
                <TextInput
                  ref={regPassRef}
                  value={regPass}
                  onChangeText={(v) => {
                    setRegPass(v);
                    if (regErrorField === 'password') setRegErrorField('');
                  }}
                  placeholder={tr('Minimal 6 karakter...')}
                  placeholderTextColor={theme.faint}
                  secureTextEntry={!showRegPass}
                  style={[
                    ...inputBaseStyle,
                    styles.pwInputPad,
                    (passTooShort || regErrorField === 'password') && {
                      borderColor: theme.danger,
                      backgroundColor: theme.dangerSoft,
                    },
                    regPass.length >= 6 && {
                      borderColor: theme.accent,
                    },
                  ]}
                />
                <TouchableOpacity
                  onPress={() => setShowRegPass((v) => !v)}
                  style={styles.eyeBtn}
                  accessibilityLabel="Lihat atau sembunyikan password"
                >
                  <Ionicons
                    name={showRegPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.muted}
                  />
                </TouchableOpacity>
              </View>

              {regPass.length > 0 && (
                <View style={styles.strengthRow}>
                  <View style={[styles.strengthTrack, { backgroundColor: theme.border }]}>
                    <View
                      style={[
                        styles.strengthFill,
                        { width: pwStrength.widthPct, backgroundColor: pwStrength.color },
                      ]}
                    />
                  </View>
                  <T style={[styles.strengthLabel, { color: pwStrength.color }]}>
                    {pwStrength.label}
                  </T>
                </View>
              )}
              {passTooShort && (
                <T style={[styles.feedbackTxt, { color: theme.danger }]}>
                  Password minimal 6 karakter.
                </T>
              )}

              {/* Baris 3B: Konfirmasi Password + Eye Toggle Independen + Real-Time Match */}
              <T style={[styles.label, { color: theme.textSecondary }]}>
                Konfirmasi Password
              </T>
              <View style={styles.pwInputWrap}>
                <TextInput
                  ref={regConfirmRef}
                  value={regConfirmPass}
                  onChangeText={(v) => {
                    setRegConfirmPass(v);
                    if (regErrorField === 'confirm') setRegErrorField('');
                  }}
                  placeholder={tr('Ketik ulang password...')}
                  placeholderTextColor={theme.faint}
                  secureTextEntry={!showRegConfirm}
                  style={[
                    ...inputBaseStyle,
                    styles.pwInputPad,
                    (confirmMismatch || regErrorField === 'confirm') && {
                      borderColor: theme.danger,
                      backgroundColor: theme.dangerSoft,
                    },
                    confirmMatchValid && {
                      borderColor: theme.accent,
                      backgroundColor: theme.accentSoft,
                    },
                  ]}
                />
                <TouchableOpacity
                  onPress={() => setShowRegConfirm((v) => !v)}
                  style={styles.eyeBtn}
                  accessibilityLabel="Lihat atau sembunyikan konfirmasi password"
                >
                  <Ionicons
                    name={showRegConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.muted}
                  />
                </TouchableOpacity>
              </View>

              {confirmMismatch && (
                <T style={[styles.feedbackTxt, { color: theme.danger }]}>
                  Password belum cocok
                </T>
              )}
              {confirmMatchValid && (
                <T style={[styles.feedbackTxt, { color: theme.accentDark }]}>
                  Password cocok
                </T>
              )}

              {/* 3 Visual Grade Cards (Otomatis terisi dari Q1) */}
              <T style={[styles.label, { color: theme.textSecondary }]}>
                Pilih Kelas &amp; Kurikulum
              </T>
              <View style={styles.gradeRow}>
                {[10, 11, 12].map((g) => {
                  const th = GRADE_THEME[g];
                  const active = regGrade === g;
                  return (
                    <TouchableOpacity
                      key={g}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setRegGrade(g);
                      }}
                      style={[
                        styles.gradeCard,
                        { backgroundColor: theme.elevated, borderColor: theme.border },
                        active && {
                          backgroundColor: isDark ? theme.accentSoft : th.soft,
                          borderColor: th.color,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.gradeNum,
                          { color: theme.text },
                          active && { color: isDark ? theme.accent : th.dark },
                        ]}
                      >
                        Kls {g}
                      </Text>
                      <Text style={[styles.gradePhase, { color: theme.muted }]}>
                        {t(g === 10 ? 'common.phaseE' : g === 11 ? 'common.phaseF1' : 'common.phaseF2')}
                      </Text>
                      <Text style={[styles.gradePos, { color: theme.faint }]}>{th.posLabel}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Daily Target XP Pills (Otomatis terisi dari Q4) */}
              <T style={[styles.label, { color: theme.textSecondary }]}>Target XP Harian</T>
              <View style={styles.pillRow}>
                {TARGET_PILLS.map((xp) => {
                  const active = regTarget === xp;
                  return (
                    <TouchableOpacity
                      key={xp}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setRegTarget(xp);
                      }}
                      style={[
                        styles.targetPill,
                        { borderColor: theme.border, backgroundColor: theme.elevated },
                        active && {
                          backgroundColor: theme.accentSoft,
                          borderColor: theme.accent,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.targetTxt,
                          { color: theme.muted },
                          active && { color: theme.accentDark },
                        ]}
                      >
                        {xp} XP
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TactileButton
                title={tr(
                  busy
                    ? 'Mengirim Kode Verifikasi...'
                    : 'Daftar & Kirim Kode Verifikasi'
                )}
                onPress={handleRegister}
                disabled={busy}
                size="lg"
                style={{ marginTop: 18 }}
              />

              <View style={[styles.teacherSwitchWrap, { borderTopColor: theme.border }]}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setRegisterRole('teacher');
                  }}
                  style={[styles.teacherSwitchBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                  activeOpacity={0.82}
                >
                  <Ionicons name="school-outline" size={16} color="#059669" />
                  <Text style={[styles.teacherSwitchTxt, { color: theme.textSecondary }]}>
                    <Text style={{ color: '#059669', fontWeight: '800' }}>Daftar untuk Guru?</Text> (Menggunakan NUPTK) →
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <SchoolPickerModal
        visible={schoolPickerOpen}
        selectedSchool={regSchool}
        onSelect={(schoolName) => setRegSchool(normalizeSchoolName(schoolName))}
        onClose={() => setSchoolPickerOpen(false)}
        userEmail={regEmail}
      />

      <AvatarStudioModal
        visible={studioOpen}
        user={previewUser}
        onSave={(payload) => setRegAvatarCfg({ ...payload.avatarConfig, customManual: true })}
        onClose={() => setStudioOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  fixedHeader: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    zIndex: 10,
    elevation: 2,
  },
  scroll: { paddingHorizontal: 16, paddingBottom: 38 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: { fontSize: 17.5, fontWeight: '900', color: COLORS.ink },
  brandSub: { fontSize: 11.5, fontWeight: '700', color: COLORS.muted, marginTop: 1 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: '900', color: COLORS.ink },
  cardSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, marginTop: 2, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '800', color: COLORS.ink2, marginTop: 10, marginBottom: 5 },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    height: 46,
    backgroundColor: COLORS.bg,
    fontWeight: '700',
    fontSize: 14,
    color: COLORS.ink,
  },
  pwInputWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  pwInputPad: {
    paddingRight: 44,
  },
  eyeBtn: {
    position: 'absolute',
    right: 6,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 7,
  },
  strengthTrack: {
    flex: 1,
    height: 5,
    borderRadius: 99,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 99,
  },
  strengthLabel: {
    fontSize: 11.5,
    fontWeight: '900',
    minWidth: 46,
    textAlign: 'right',
  },
  feedbackTxt: {
    fontSize: 11.5,
    fontWeight: '800',
    marginTop: 5,
  },
  unverifiedBox: {
    marginTop: 14,
    padding: 13,
    borderRadius: 15,
    borderWidth: 1.5,
    gap: 8,
  },
  teacherBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: 8,
  },
  teacherBadgeTxt: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: 0.4,
  },
  teacherSwitchWrap: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  teacherSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  teacherSwitchTxt: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  pasFotoBox: {
    marginTop: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pasFotoPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  unverifiedTitle: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  unverifiedDesc: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  verifyNowBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 2,
  },
  verifyNowTxt: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  schoolSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 12,
    height: 48,
    backgroundColor: COLORS.bg,
  },
  avPickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginTop: 4,
    marginBottom: 4,
  },
  avPickIconPill: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeRow: { flexDirection: 'row', gap: 8 },
  gradeCard: {
    flex: 1,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  gradeNum: { fontSize: 14, fontWeight: '900' },
  gradePhase: { fontSize: 11, fontWeight: '800', marginTop: 2 },
  gradePos: { fontSize: 10, fontWeight: '700', marginTop: 1 },
  pillRow: { flexDirection: 'row', gap: 8 },
  targetPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  targetTxt: { fontSize: 12, fontWeight: '800' },
  backToGuideBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeMappedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  routeMappedTitle: { fontSize: 12.5, fontWeight: '900' },
  routeMappedMeta: { fontSize: 11.5, fontWeight: '800' },
  routeMappedSub: { fontSize: 11, fontWeight: '700', lineHeight: 15.5 },
  routeGoalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 4,
  },
  routeGoalChip: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
  },
  routeGoalChipTxt: {
    fontSize: 10,
    fontWeight: '800',
  },

  /* 6-Digit Email OTP Screen Styles */
  otpCard: {
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 16,
  },
  otpIconBadge: {
    width: 66,
    height: 66,
    borderRadius: 22,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  otpTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 6,
  },
  otpSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 8,
  },
  otpEditBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: 18,
  },
  otpEditTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    width: '100%',
    marginBottom: 16,
  },
  otpBox: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
  },
  otpErrorBox: {
    width: '100%',
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  otpErrorTxt: {
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 17,
  },
  otpSuccessBox: {
    width: '100%',
    padding: 12,
    borderRadius: 14,
    borderWidth: 2,
    marginBottom: 12,
  },
  otpSuccessTxt: {
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  otpResendWrap: {
    marginTop: 14,
    alignItems: 'center',
    minHeight: 34,
    justifyContent: 'center',
  },
  otpTimerTxt: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  otpResendBtn: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  otpResendTxt: {
    fontSize: 12.5,
    fontWeight: '900',
  },
});
