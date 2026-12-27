// Modern Grouped Settings Screen (14 Items · 3 Groups)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  KeyboardAvoidingView,
  Linking,
  Modal,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import {
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
} from 'expo-audio';
import { COLORS, GRADE_THEME } from '../theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import { AppButton, AppCard, StatusBarShield, triggerHaptic } from '../components/ui';
import { useSyncState } from '../context/SyncStateContext';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { LANGUAGES, REGIONS, translate } from '../i18n/translations';
import { T, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { CHAPTERS } from '../data/curriculum-data';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import BrandLogo from '../components/BrandLogo';
import { StudentClassSettingsSection } from '../components/StudentClassHub';
import { downloadAndSharePdf } from '../utils/pdf-generator';
import {
  ensureNotificationChannelAsync,
  getNotificationPermissionDetails,
  markInitialNotifPromptShown,
  requestNotificationPermissions,
  scheduleDailyReminders,
} from '../utils/notifications';
import {
  buildSolunaReminderCopy,
  buildStreakReminderCopy,
  cancelSmartStudyReminders,
  getDefaultPackageCodeForGrade,
  REMINDER_PRESETS,
  scheduleSmartStudyReminders,
  sendSmartTestReminder,
} from '../utils/smart-reminders';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import AccountSecurityCard from '../components/AccountSecurityCard';
import DeleteAccountModal from '../components/DeleteAccountModal';
import { WidgetSettingsPanel } from '../components/WidgetShowcase';
import TactileButton from '../components/TactileButton';
import SchoolPickerModal from '../components/SchoolPickerModal';
import MonetizationPlanCard from '../components/MonetizationPlanCard';

const GRADE_OPTIONS = [
  { grade: 10, phase: 'E', badge: 'Kelas 10 · Fase E', desc: '12 Bab · 40 Video · 6 Buku Paket + 12 Cheat Sheet · 57 Gunung · 365 Pos · EKO-X01 + OSN Ekonomi (357 Soal)' },
  { grade: 11, phase: 'F1', badge: 'Kelas 11 · Fase F1', desc: '10 Bab · 37 Video · 9 Buku Paket + 10 Cheat Sheet · 57 Gunung · 365 Pos · EKO-XI02 + OSN Ekonomi (355 Soal)' },
  { grade: 12, phase: 'F2', badge: 'Kelas 12 · Fase F2', desc: '10 Bab · 40 Video · 6 Buku Paket + 10 Cheat Sheet · 57 Gunung · 365 Pos · EKO-XII03 + TKA & Mandiri PTN (292 Soal)' },
];

const FAQ_ITEMS = [
  { id: 'faq-mountain', qKey: 'help.faq.1.q', aKey: 'help.faq.1.a' },
  { id: 'faq-league', qKey: 'help.faq.2.q', aKey: 'help.faq.2.a' },
  { id: 'faq-hots', qKey: 'help.faq.3.q', aKey: 'help.faq.3.a' },
  { id: 'faq-tutor', qKey: 'help.faq.4.q', aKey: 'help.faq.4.a' },
  { id: 'faq-translate', qKey: 'help.faq.5.q', aKey: 'help.faq.5.a' },
  { id: 'faq-sync', qKey: 'help.faq.6.q', aKey: 'help.faq.6.a' },
];

function mapMobileFeedbackErr(res, t) {
  const code = res?.code;
  if (code === 'MIN_LENGTH') return t('feedback.errMinLength');
  if (code === 'MAX_LENGTH') return t('feedback.errMaxLength');
  if (code === 'RATE_LIMITED' || res?.status === 429) return t('feedback.errRateLimit');
  if (code === 'UNAUTHORIZED' || res?.status === 401) return t('feedback.errAuth');
  return t('feedback.errFailed');
}

export default function SettingsScreen({ navigation, route }) {
  const {
    state,
    userGrade,
    leagueInfo,
    seasonState,
    updateProfile,
    changeUserGrade,
    setAvatarStudioOpen,
    resetProgressToZero,
    resetMountainProgress,
    clearOfflineCache,
    updatePreferences,
    submitFeedback,
    signOut,
  } = useSyncState();

  const {
    devicePrefs,
    updateDevicePrefs,
    themeMode,
    setThemeMode,
    theme,
    languageCode,
    setLanguageCode,
    langMeta,
    accessibility,
    updateAccessibility,
    textScale,
    t,
    localizeLeague,
    showToast,
  } = useTheme();
  const { tr } = useLiveTranslator();
  const ob = useOnboarding();
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const settingsCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;

  const user = state?.user || {};
  const prefs = {
    ...(devicePrefs || {}),
    ...(state?.prefs || {}),
    notifications: {
      ...(devicePrefs?.notifications || {}),
      ...(state?.prefs?.notifications || {}),
    },
  };
  const notifs = prefs.notifications || {};
  const privacy = prefs.privacy || { showOnLeaderboard: true };

  /* Sub-page navigation: null = Grouped Menu List, or panel id */
  const [activePanel, setActivePanel] = useState(route?.params?.initialPanel || null);

  useEffect(() => {
    if (route?.params && Object.prototype.hasOwnProperty.call(route.params, 'initialPanel')) {
      setActivePanel(route.params.initialPanel || null);
    }
  }, [route?.params?.initialPanel, route?.params?.nonce]);

  /* Profile state */
  const [name, setName] = useState(user.name || '');
  const [school, setSchool] = useState(user.school || '');
  const [email, setEmail] = useState(user.email || '');
  const [dailyTarget, setDailyTarget] = useState(user.dailyTarget || 200);
  const [motto, setMotto] = useState(user.motto || '');
  const [schoolPickerOpen, setSchoolPickerOpen] = useState(false);

  useEffect(() => {
    setName(user.name || '');
    setSchool(user.school || '');
    setEmail(user.email || '');
    setDailyTarget(user.dailyTarget || 200);
    setMotto(user.motto || '');
  }, [user.id, user.name, user.school, user.email, user.dailyTarget, user.motto]);

  /* Language Search */
  const [langSearch, setLangSearch] = useState('');

  /* FAQ Accordion */
  const [openFaq, setOpenFaq] = useState({ 'faq-mountain': true });

  /* Feedback Form */
  const [fbCategory, setFbCategory] = useState('feature');
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState('');
  const [fbSending, setFbSending] = useState(false);
  const [fbStatus, setFbStatus] = useState(null);

  /* Delete Confirmation Modal */
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [solunaName, setSolunaName] = useState('Luna');
  const [testingNotif, setTestingNotif] = useState(false);
  const [notifPerm, setNotifPerm] = useState({
    status: 'undetermined',
    granted: false,
    canAskAgain: true,
  });
  const [devicePerms, setDevicePerms] = useState({
    microphone: { status: 'undetermined', granted: false, canAskAgain: true },
    camera: { status: 'undetermined', granted: false, canAskAgain: true },
    gallery: { status: 'undetermined', granted: false, canAskAgain: true },
  });
  const [requestingNotifPerm, setRequestingNotifPerm] = useState(false);

  const refreshDevicePermissions = useCallback(async () => {
    const notifDetails = await getNotificationPermissionDetails();
    setNotifPerm(notifDetails);

    let micDetails = { status: 'undetermined', granted: false, canAskAgain: true };
    try {
      if (Platform.OS === 'android') {
        const hasAudio = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (hasAudio) {
          micDetails = { status: 'granted', granted: true, canAskAgain: true };
        } else if (typeof getRecordingPermissionsAsync === 'function') {
          const rec = await getRecordingPermissionsAsync();
          const st = rec?.status || (rec?.granted ? 'granted' : 'undetermined');
          micDetails = { status: st, granted: st === 'granted' || Boolean(rec?.granted), canAskAgain: rec?.canAskAgain !== false };
        }
      } else if (typeof getRecordingPermissionsAsync === 'function') {
        const rec = await getRecordingPermissionsAsync();
        const st = rec?.status || (rec?.granted ? 'granted' : 'undetermined');
        micDetails = { status: st, granted: st === 'granted' || Boolean(rec?.granted), canAskAgain: rec?.canAskAgain !== false };
      }
    } catch (e) {}

    let camDetails = { status: 'undetermined', granted: false, canAskAgain: true };
    try {
      if (typeof ImagePicker.getCameraPermissionsAsync === 'function') {
        const cam = await ImagePicker.getCameraPermissionsAsync();
        const st = cam?.status || (cam?.granted ? 'granted' : 'undetermined');
        camDetails = { status: st, granted: st === 'granted' || Boolean(cam?.granted), canAskAgain: cam?.canAskAgain !== false };
      }
    } catch (e) {}

    let galDetails = { status: 'undetermined', granted: false, canAskAgain: true };
    try {
      if (typeof ImagePicker.getMediaLibraryPermissionsAsync === 'function') {
        const gal = await ImagePicker.getMediaLibraryPermissionsAsync();
        const st = gal?.status || (gal?.granted ? 'granted' : 'undetermined');
        galDetails = { status: st, granted: st === 'granted' || Boolean(gal?.granted), canAskAgain: gal?.canAskAgain !== false };
      }
    } catch (e) {}

    setDevicePerms({
      microphone: micDetails,
      camera: camDetails,
      gallery: galDetails,
    });
    return { notifications: notifDetails, microphone: micDetails, camera: camDetails, gallery: galDetails };
  }, []);

  const refreshNotifPermission = refreshDevicePermissions;

  useEffect(() => {
    refreshDevicePermissions();
  }, [activePanel, refreshDevicePermissions]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshDevicePermissions();
      }
    });
    return () => sub.remove();
  }, [refreshDevicePermissions]);

  const showOpenSettingsAlert = useCallback((titleTxt, msgTxt) => {
    Alert.alert(titleTxt, msgTxt, [
      { text: 'Nanti', style: 'cancel' },
      { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
    ]);
  }, []);

  const handleQuickPermissionTap = useCallback(
    async (kind) => {
      triggerHaptic('selection');
      if (kind === 'notifications') {
        if (notifPerm.granted) {
          Linking.openSettings().catch(() => {});
          return;
        }
        await ensureNotificationChannelAsync();
        const res = await requestNotificationPermissions();
        await markInitialNotifPromptShown();
        await refreshDevicePermissions();
        if (res?.status === 'granted') {
          showToast('Izin notifikasi aktif.');
        } else if (res?.status !== 'unavailable') {
          showOpenSettingsAlert(
            'Izin Notifikasi Nonaktif',
            'Aktifkan izin notifikasi di Pengaturan HP agar pengingat belajar EkoPuncak dapat tampil.'
          );
        }
        return;
      }

      if (kind === 'microphone') {
        if (devicePerms.microphone.granted) {
          Linking.openSettings().catch(() => {});
          return;
        }
        let granted = false;
        try {
          if (Platform.OS === 'android') {
            const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
            granted = res === PermissionsAndroid.RESULTS.GRANTED;
          }
          if (!granted && typeof requestRecordingPermissionsAsync === 'function') {
            const rec = await requestRecordingPermissionsAsync();
            granted = rec?.status === 'granted' || Boolean(rec?.granted);
          }
        } catch (e) {}
        await refreshDevicePermissions();
        if (granted) {
          showToast('Izin mikrofon aktif untuk Soluna & EkoTutor.');
        } else {
          showOpenSettingsAlert(
            'Izin Mikrofon Diperlukan',
            'Aktifkan izin mikrofon di Pengaturan HP untuk Live Voice Soluna dan Dikte EkoTutor.'
          );
        }
        return;
      }

      if (kind === 'camera') {
        if (devicePerms.camera.granted) {
          Linking.openSettings().catch(() => {});
          return;
        }
        let granted = false;
        try {
          const cam = await ImagePicker.requestCameraPermissionsAsync();
          granted = cam?.status === 'granted' || Boolean(cam?.granted);
        } catch (e) {}
        await refreshDevicePermissions();
        if (granted) {
          showToast('Izin kamera aktif.');
        } else {
          showOpenSettingsAlert(
            'Izin Kamera Diperlukan',
            'Aktifkan izin kamera di Pengaturan HP untuk memotret soal Ekonomi dan foto profil.'
          );
        }
        return;
      }

      if (kind === 'gallery') {
        if (devicePerms.gallery.granted) {
          Linking.openSettings().catch(() => {});
          return;
        }
        let granted = false;
        try {
          const gal = await ImagePicker.requestMediaLibraryPermissionsAsync();
          granted = gal?.status === 'granted' || Boolean(gal?.granted);
        } catch (e) {}
        await refreshDevicePermissions();
        if (granted) {
          showToast('Izin galeri foto aktif.');
        } else {
          showOpenSettingsAlert(
            'Izin Galeri Diperlukan',
            'Aktifkan izin galeri foto di Pengaturan HP untuk memilih gambar soal dan avatar.'
          );
        }
      }
    },
    [devicePerms, notifPerm.granted, refreshDevicePermissions, showOpenSettingsAlert, showToast]
  );

  useEffect(() => {
    if (!user?.id) return;
    readCachedSolunaSnapshot(user.id).then((snap) => {
      if (snap?.name) setSolunaName(snap.name);
    });
  }, [user?.id]);

  const reminderEnabled = notifs.dailyStreak !== false;
  const reminderTime = notifs.reminderTime || '19:30';
  const defaultPkgCode = getDefaultPackageCodeForGrade(userGrade);
  const streakPreviewCopy = useMemo(
    () => buildStreakReminderCopy({ streak: Number(user?.streak) || 0, packageCode: defaultPkgCode }),
    [defaultPkgCode, user?.streak]
  );
  const solunaPreviewCopy = useMemo(
    () => buildSolunaReminderCopy({ characterName: solunaName, focusMinutes: 15 }),
    [solunaName]
  );

  const themeShortLabel =
    themeMode === 'dark'
      ? t('theme.darkShort')
      : themeMode === 'system'
        ? t('theme.systemShort')
        : t('theme.lightShort');

  const pdfCount = Array.isArray(state?.pdfsRead) ? state.pdfsRead.length : 0;

  const menuGroups = useMemo(
    () => [
      {
        id: 'account',
        title: t('settings.group.account'),
        items: [
          { id: 'profile', icon: 'person-outline', label: 'Profil & Akun', value: getPreferredFirstName(user.name, '') },
          { id: 'grade', icon: 'school-outline', label: 'Kelas & Kurikulum', value: `Kelas ${userGrade}` },
          { id: 'learning', icon: 'locate-outline', label: 'Target Harian', value: `${user.dailyTarget || 200} XP` },
          {
            id: 'notifications',
            icon: 'notifications-outline',
            label: 'Pengingat Belajar',
            value:
              !notifPerm.granted && notifPerm.status !== 'unavailable'
                ? 'Izin Nonaktif'
                : reminderEnabled
                  ? reminderTime
                  : 'Nonaktif',
          },
          { id: 'privacy', icon: 'lock-closed-outline', label: 'Privasi', value: '' },
          { id: 'myclass', icon: 'school-outline', label: 'Kelas Saya', value: '' },
        ],
      },
      {
        id: 'display',
        title: t('settings.group.display'),
        items: [
          { id: 'appearance', icon: 'contrast-outline', label: 'Tampilan', value: themeShortLabel },
          { id: 'language', icon: 'globe-outline', label: 'Bahasa', value: `${langMeta.flag} ${langMeta.nativeName}` },
          { id: 'accessibility', icon: 'accessibility-outline', label: 'Ukuran Teks', value: t(`a11y.${accessibility.textSize || 'normal'}`) },
          { id: 'offline', icon: 'download-outline', label: 'Materi Offline', value: `${pdfCount} PDF` },
          { id: 'widget', icon: 'apps-outline', label: 'Widget Layar Utama', value: '2×2 · 4×2 · 4×4' },
        ],
      },
      {
        id: 'support',
        title: t('settings.group.support'),
        items: [
          { id: 'help', icon: 'help-circle-outline', label: 'Bantuan & FAQ', value: '' },
          { id: 'feedback', icon: 'chatbox-ellipses-outline', label: 'Kirim Saran', value: '' },
          { id: 'terms', icon: 'document-text-outline', label: 'Ketentuan', value: '' },
          { id: 'privacyPolicy', icon: 'shield-checkmark-outline', label: 'Kebijakan Privasi', value: '' },
          { id: 'about', icon: 'information-circle-outline', label: 'Tentang Aplikasi', value: 'v1.6.0' },
        ],
      },
    ],
    [t, user.name, user.dailyTarget, userGrade, reminderEnabled, reminderTime, notifPerm.granted, notifPerm.status, themeShortLabel, langMeta.flag, langMeta.nativeName, accessibility.textSize, pdfCount]
  );

  const activeItemTitle = useMemo(() => {
    if (!activePanel) return t('settings.title');
    for (const g of menuGroups) {
      const hit = g.items.find((i) => i.id === activePanel);
      if (hit) return hit.label;
    }
    return t('settings.title');
  }, [activePanel, menuGroups, t]);

  const navigateBackOrHome = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('MainTabs', { screen: 'Beranda' });
    }
  };

  const handleHeaderBack = () => {
    triggerHaptic('selection');
    if (activePanel) setActivePanel(null);
    else navigateBackOrHome();
  };

  const handleHeaderDone = () => {
    triggerHaptic('selection');
    if (activePanel) setActivePanel(null);
    else navigateBackOrHome();
  };

  const handleSaveProfile = () => {
    if (!name.trim()) {
      Alert.alert('Nama Kosong', 'Isi nama lengkap terlebih dahulu.');
      return;
    }
    updateProfile({
      name: name.trim(),
      school: school.trim() || 'SMA Indonesia',
      dailyTarget: Number(dailyTarget) || 200,
      motto: motto.trim(),
    });
    showToast(t('common.saved'));
  };

  const handleRequestGradeChange = (targetGrade) => {
    if (targetGrade === userGrade) {
      showToast(`${tr('Kelas')} ${userGrade} ${tr('aktif')}`);
      return;
    }
    const targetMeta = GRADE_OPTIONS.find((g) => g.grade === targetGrade) || GRADE_OPTIONS[1];
    const targetBadge = t('dash.gradePhase', { grade: targetMeta.grade, phase: targetMeta.phase });
    Alert.alert(
      tr('Konfirmasi Ubah Tingkat Kelas'),
      `${tr('Pindahkan seluruh ekosistem belajar ke')} ${targetBadge}?\n\n${tr('Total XP dan lencanamu tetap aman.')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: `${tr('Ya, Pindah ke Kelas')} ${targetGrade}`,
          onPress: async () => {
            const res = await changeUserGrade(targetGrade);
            if (res?.ok) showToast(`${tr('Berhasil pindah ke Kelas')} ${targetGrade} SMA!`);
          },
        },
      ]
    );
  };

  const handleSelectTheme = async (mode) => {
    triggerHaptic('selection');
    await setThemeMode(mode);
    await updatePreferences({ theme_mode: mode });
    const lbl = mode === 'dark' ? t('theme.dark') : mode === 'system' ? t('theme.system') : t('theme.light');
    showToast(t('theme.toastChanged', { theme: lbl }));
  };

  const handleSelectLanguage = async (code) => {
    triggerHaptic('selection');
    setLangSearch('');
    await setLanguageCode(code);
    await updatePreferences({ language: code, language_code: code });
    const chosen = LANGUAGES.find((l) => l.code === code);
    showToast(translate('lang.toastChanged', code, { lang: chosen ? `${chosen.flag} ${chosen.nativeName}` : code }));
  };

  const handleRequestNotifPermissionBanner = async () => {
    if (requestingNotifPerm) return;
    setRequestingNotifPerm(true);
    try {
      await ensureNotificationChannelAsync();
      const res = await requestNotificationPermissions();
      await markInitialNotifPromptShown();
      const isGranted = res?.status === 'granted';
      setNotifPerm({
        status: res.status || (isGranted ? 'granted' : 'denied'),
        granted: isGranted,
        canAskAgain: res.canAskAgain !== false,
      });
      if (isGranted) {
        triggerHaptic('success');
        const sched = await scheduleSmartStudyReminders({
          enabled: reminderEnabled,
          timePreset: reminderTime,
          streak: Number(user?.streak) || 0,
          grade: userGrade,
          packageCode: defaultPkgCode,
          characterName: solunaName,
        });
        if (sched?.scheduled !== false) {
          showToast('Izin notifikasi aktif! Pengingat belajar siap berjalan.');
        }
      } else {
        triggerHaptic('warning');
        showOpenSettingsAlert(
          'Izin Notifikasi Nonaktif',
          'Sistem HP belum mengizinkan notifikasi EkoPuncak. Buka Pengaturan HP untuk mengaktifkannya.'
        );
      }
    } finally {
      setRequestingNotifPerm(false);
    }
  };

  const handleToggleNotif = async (key, val) => {
    triggerHaptic('selection');
    if (val) {
      await ensureNotificationChannelAsync();
      const permRes = await requestNotificationPermissions();
      await markInitialNotifPromptShown();
      const isGranted = permRes?.status === 'granted';
      setNotifPerm({
        status: permRes.status || (isGranted ? 'granted' : 'denied'),
        granted: isGranted,
        canAskAgain: permRes.canAskAgain !== false,
      });
      if (!isGranted) {
        if (permRes?.status !== 'unavailable') {
          showOpenSettingsAlert(
            'Izin Notifikasi Belum Aktif',
            'Aktifkan izin notifikasi di Pengaturan HP terlebih dahulu agar pengingat belajar dapat dijadwalkan.'
          );
        }
        return;
      }
    }

    const nextNotifs = { ...notifs, [key]: val };
    await updateDevicePrefs?.({ notifications: { [key]: val } });
    await updatePreferences({ notifications: { [key]: val } });
    if (key === 'dailyStreak') {
      if (val) {
        await scheduleSmartStudyReminders({
          enabled: true,
          timePreset: reminderTime,
          streak: Number(user?.streak) || 0,
          grade: userGrade,
          packageCode: defaultPkgCode,
          characterName: solunaName,
        });
      } else {
        await cancelSmartStudyReminders();
      }
    } else {
      await scheduleDailyReminders(nextNotifs, t);
    }
    showToast(t('pref.savedToast'));
  };

  const handleSelectReminderPreset = async (presetId) => {
    triggerHaptic('selection');
    await ensureNotificationChannelAsync();
    const permRes = await requestNotificationPermissions();
    await markInitialNotifPromptShown();
    const isGranted = permRes?.status === 'granted';
    setNotifPerm({
      status: permRes.status || (isGranted ? 'granted' : 'denied'),
      granted: isGranted,
      canAskAgain: permRes.canAskAgain !== false,
    });
    if (!isGranted) {
      if (permRes?.status !== 'unavailable') {
        showOpenSettingsAlert(
          'Izin Notifikasi Nonaktif',
          `Aktifkan izin notifikasi di Pengaturan HP terlebih dahulu untuk menjadwalkan pengingat pukul ${presetId}.`
        );
      }
      return;
    }

    await updateDevicePrefs?.({ notifications: { reminderTime: presetId, dailyStreak: true } });
    await updatePreferences({ notifications: { reminderTime: presetId, dailyStreak: true } });
    const res = await scheduleSmartStudyReminders({
      enabled: true,
      timePreset: presetId,
      streak: Number(user?.streak) || 0,
      grade: userGrade,
      packageCode: defaultPkgCode,
      characterName: solunaName,
    });
    await refreshDevicePermissions();
    if (res.scheduled) {
      showToast(`Pengingat dijadwalkan setiap pukul ${presetId}`);
    }
  };

  const handleSendTestNotif = async () => {
    if (testingNotif) return;
    setTestingNotif(true);
    try {
      const res = await sendSmartTestReminder({
        streak: Number(user?.streak) || 0,
        grade: userGrade,
        packageCode: defaultPkgCode,
        characterName: solunaName,
      });
      await refreshNotifPermission();
      triggerHaptic(res.granted ? 'success' : 'selection');
      if (res.granted) {
        showToast(`Uji pengingat dikirim: "${res.title}"`);
      } else {
        Alert.alert(
          'Izin Notifikasi Nonaktif',
          'Aktifkan izin notifikasi di Pengaturan HP untuk menerima pengingat belajar EkoPuncak.',
          [
            { text: 'Tutup', style: 'cancel' },
            { text: 'Buka Pengaturan HP', onPress: () => Linking.openSettings().catch(() => {}) },
          ]
        );
      }
    } finally {
      setTestingNotif(false);
    }
  };

  const handleA11yChange = async (patch) => {
    triggerHaptic('selection');
    await updateAccessibility(patch);
    await updatePreferences({ accessibility: { ...accessibility, ...patch } });
    showToast(t('pref.savedToast'));
  };

  const handleSubmitFeedback = async () => {
    if (fbSending) return;
    const clean = fbMessage.trim();
    if (clean.length < 10) {
      const errTxt = t('feedback.errMinLength');
      setFbStatus({ type: 'error', text: errTxt });
      showToast(errTxt);
      return;
    }
    if (clean.length > 2000) {
      const errTxt = t('feedback.errMaxLength');
      setFbStatus({ type: 'error', text: errTxt });
      showToast(errTxt);
      return;
    }
    setFbSending(true);
    setFbStatus(null);
    const res = await submitFeedback({
      category: fbCategory,
      rating: fbRating,
      message: clean,
      currentView: 'settings:feedback',
    });
    setFbSending(false);
    if (res?.ok) {
      triggerHaptic('success');
      setFbMessage('');
      setFbCategory('feature');
      setFbRating(5);
      setFbStatus({ type: 'success', text: t('feedback.sent') });
      showToast(t('feedback.sent'));
    } else {
      const errTxt = mapMobileFeedbackErr(res, t);
      setFbStatus({ type: 'error', text: errTxt });
      showToast(errTxt);
    }
  };

  const handleResetMountain = () => {
    Alert.alert(
      tr('Reset Pos Gunung?'),
      tr('Posisi pendakian akan dikembalikan ke Basecamp (Pos 0). XP dan lencanamu tetap aman.'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: tr('Ya, Reset'),
          onPress: async () => {
            await resetMountainProgress();
            showToast(tr('Jalur Gunung direset ke Pos 0'));
          },
        },
      ]
    );
  };

  const handleResetZero = () => {
    Alert.alert(
      tr('Reset Progres ke Nol?'),
      tr('Seluruh XP, Level (Lv. 1), Streak (0), Bank Soal, dan Pos Gunung kembali ke 0.'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: tr('Ya, Reset ke 0'),
          style: 'destructive',
          onPress: async () => {
            await resetProgressToZero();
            showToast(tr('Progres direset ke 0'));
          },
        },
      ]
    );
  };

  const handleDeleteSuccess = () => {
    showToast(tr('Akun berhasil dihapus secara permanen.'));
  };

  const handleLogoutConfirm = () => {
    Alert.alert(tr('Keluar Akun?'), tr('Progres terakhirmu sudah tersimpan aman.'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: tr('Ya, Keluar'), style: 'destructive', onPress: signOut },
    ]);
  };

  const sFont = (base) => Math.round(base * textScale);
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 28;

  // Sub-Page Detail Renderer
  const renderDetailContent = () => {
    switch (activePanel) {
      case 'profile':
        return (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              onPress={() => setAvatarStudioOpen(true)}
              style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.indigoSoft, borderColor: theme.indigo }]}
            >
              <AvatarRenderer user={user} size={60} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', fontSize: 14.5, color: theme.text }}>
                  {t('avatar.studioTitle')}
                </Text>
                <Text style={{ fontWeight: '600', fontSize: 11.5, color: theme.muted, marginTop: 2 }} numberOfLines={2}>
                  {`${localizeLeague(leagueInfo?.id || 'bronze', leagueInfo?.name || 'Liga Perunggu')} · ${Number(seasonState?.seasonXp ?? user.seasonXp ?? 0).toLocaleString('id-ID')} ${t('season.xpLabel')} · ${Number(user.xp || 0).toLocaleString('id-ID')} XP`}
                </Text>
              </View>
              <LeagueRankEmblem tier={leagueInfo?.id || 'bronze'} size={40} showGlow={true} animate={false} />
            </TouchableOpacity>

            <MonetizationPlanCard compact />

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.label, { color: theme.muted }]}>{t('settings.fullName')}</Text>
              <TextInput value={name} onChangeText={setName} style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]} />

              <Text style={[styles.label, { color: theme.muted }]}>{t('auth.schoolLabel')}</Text>
              <TouchableOpacity
                onPress={() => setSchoolPickerOpen(true)}
                style={[styles.schoolBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
              >
                <Ionicons name="school" size={18} color={theme.indigo} />
                <Text style={{ flex: 1, fontWeight: '700', color: theme.text }} numberOfLines={1}>
                  {school || t('settings.schoolPlaceholder')}
                </Text>
                <Ionicons name="chevron-down" size={18} color={theme.muted} />
              </TouchableOpacity>

              <Text style={[styles.label, { color: theme.muted }]}>{t('accountSec.currentEmailLabel')}</Text>
              <TextInput
                value={email}
                editable={false}
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.muted, opacity: 0.85 }]}
              />
              <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted, marginTop: 4 }}>
                {t('accountSec.emailEditHint')}
              </Text>

              <Text style={[styles.label, { color: theme.muted }]}>{t('settings.studyMotto')}</Text>
              <TextInput value={motto} onChangeText={setMotto} style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]} />

              <TactileButton title={t('common.save')} onPress={handleSaveProfile} style={{ marginTop: 16 }} />
            </View>

            <AccountSecurityCard />
          </View>
        );

      case 'myclass':
        return <StudentClassSettingsSection studentId={user.id} />;

      case 'grade':
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="school-outline" size={20} color={theme.accentDark} />
              <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text, flex: 1 }}>
                {t('settings.gradeChangeTitle')}
              </Text>
            </View>
            <Text style={{ fontSize: sFont(12), fontWeight: '600', color: theme.muted, lineHeight: 18 }}>
              {tr('Ekosistem materi, video, gunung, Bank Soal HOTS, Ruang Belajar, dan Liga saat ini terkunci ke')}{' '}
              {t('common.gradeLabel', { grade: userGrade })} SMA.
            </Text>
            {GRADE_OPTIONS.map((gOpt) => {
              const active = gOpt.grade === userGrade;
              return (
                <TouchableOpacity
                  key={gOpt.grade}
                  onPress={() => handleRequestGradeChange(gOpt.grade)}
                  style={[
                    styles.choiceRow,
                    { backgroundColor: active ? theme.accentSoft : theme.elevated, borderColor: active ? theme.accent : theme.border },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', fontSize: 13.5, color: theme.text }}>
                      {t('dash.gradePhase', { grade: gOpt.grade, phase: gOpt.phase })}
                    </Text>
                    <T style={{ fontSize: 11, fontWeight: '600', color: theme.muted, marginTop: 2 }}>{gOpt.desc}</T>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'arrow-forward-outline'}
                      size={15}
                      color={active ? theme.accentDark : theme.indigo}
                    />
                    <Text style={{ fontSize: 11, fontWeight: '900', color: active ? theme.accentDark : theme.indigo }}>
                      {active ? t('common.active') : t('settings.switchShort')}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );

      case 'learning':
        return (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.dailyTargetRange')}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                {[100, 200, 300, 500].map((xp) => {
                  const active = Number(dailyTarget) === xp;
                  return (
                    <TouchableOpacity
                      key={xp}
                      onPress={() => {
                        setDailyTarget(xp);
                        updateProfile({ dailyTarget: xp });
                        showToast(`${t('dash.dailyXpTarget')}: ${xp} XP`);
                      }}
                      style={[
                        styles.pillBtn,
                        { backgroundColor: active ? theme.accentSoft : theme.elevated, borderColor: active ? theme.accent : theme.border },
                      ]}
                    >
                      <Text style={{ fontWeight: '900', color: active ? theme.accentDark : theme.text }}>{xp}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 16 }]}>{t('settings.defaultQbMode')}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {[
                  { id: 'latihan', icon: 'book-outline', label: t('qb.practiceMode') },
                  { id: 'tryout', icon: 'timer-outline', label: t('qb.tryoutMode') },
                ].map((m) => {
                  const active = (prefs.defaultQbMode || 'latihan') === m.id;
                  return (
                    <TouchableOpacity
                      key={m.id}
                      onPress={async () => {
                        await updatePreferences({ defaultQbMode: m.id });
                        showToast(t('pref.savedToast'));
                      }}
                      style={[
                        styles.pillBtn,
                        {
                          flexDirection: 'row',
                          gap: 6,
                          backgroundColor: active ? theme.indigoSoft : theme.elevated,
                          borderColor: active ? theme.indigo : theme.border,
                        },
                      ]}
                    >
                      <Ionicons name={m.icon} size={15} color={active ? theme.indigo : theme.muted} />
                      <Text style={{ fontWeight: '800', fontSize: 12.5, color: active ? theme.indigo : theme.text }}>{m.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {[
                { key: 'sound', title: 'Efek Suara Interaktif', sub: 'Bunyi tombol 3D dan fanfare jawaban benar' },
                { key: 'haptics', title: 'Getar Tactile (Haptics)', sub: 'Umpan balik getar halus saat berinteraksi' },
                { key: 'showExpeditionStories', title: 'Tampilkan Cerita Ekspedisi', sub: 'Dialog singkat Maskot Raka saat buka Level baru & taklukkan Puncak' },
                { key: 'expeditionSfx', title: 'Efek Suara (SFX) Naik Gunung', sub: 'Nada jawaban benar/salah, Combo beruntun, langkah Pos & fanfare' },
                { key: 'expeditionBgm', title: 'Musik Latar (BGM) 3 Zona', sub: 'Musik ambient halus (22%) mengikuti zona gunung — hormati mode senyap HP' },
                { key: 'streakFreeze', title: 'Proteksi Streak Freeze', sub: 'Jaga rentetan belajar harianmu tetap aman' },
              ].map((row, idx, arr) => (
                <View key={row.key} style={[styles.switchRowItem, { borderBottomColor: theme.border }, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontWeight: '800', fontSize: 13.5, color: theme.text }}>{row.title}</T>
                    <T style={{ fontWeight: '600', fontSize: 11, color: theme.muted, marginTop: 2 }}>{row.sub}</T>
                  </View>
                  <Switch
                    value={prefs[row.key] !== false}
                    onValueChange={async (v) => {
                      if (['sound', 'haptics', 'expeditionSfx', 'expeditionBgm'].includes(row.key)) {
                        await updateDevicePrefs?.({ [row.key]: v });
                      }
                      await updatePreferences({ [row.key]: v });
                      showToast(t('pref.savedToast'));
                    }}
                    trackColor={{ false: theme.borderStrong, true: theme.accentDark }}
                  />
                </View>
              ))}
            </View>
          </View>
        );

      case 'notifications':
        return (
          <View style={{ gap: spacing.base }}>
            {/* Status Izin Notifikasi OS yang Jujur (Android 13+ POST_NOTIFICATIONS & iOS) */}
            {notifPerm.status !== 'unavailable' ? (
              notifPerm.granted ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    paddingHorizontal: 14,
                    paddingVertical: 11,
                    borderRadius: 14,
                    borderWidth: 1.2,
                    backgroundColor: theme.isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5',
                    borderColor: theme.isDark ? 'rgba(52,211,153,0.38)' : '#A7F3D0',
                  }}
                >
                  <Ionicons name="checkmark-circle" size={19} color={theme.isDark ? '#34D399' : '#059669'} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.isDark ? '#A7F3D0' : '#065F46' }}>
                      Izin Notifikasi HP Aktif
                    </Text>
                    <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.isDark ? '#6EE7B7' : '#047857', marginTop: 1 }}>
                      Pengingat belajar siap tampil sesuai jadwal pilihanmu.
                    </Text>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    padding: 14,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    gap: 10,
                    backgroundColor: theme.isDark ? 'rgba(245,158,11,0.14)' : '#FFFBEB',
                    borderColor: theme.isDark ? 'rgba(251,191,36,0.42)' : '#FCD34D',
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    <Ionicons
                      name="notifications-off-outline"
                      size={20}
                      color={theme.isDark ? '#FBBF24' : '#D97706'}
                      style={{ marginTop: 1 }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13.5, fontWeight: '900', color: theme.isDark ? '#FEF3C7' : '#92400E' }}>
                        Izin Notifikasi Nonaktif
                      </Text>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: theme.isDark ? '#FDE68A' : '#B45309', lineHeight: 17, marginTop: 2 }}>
                        Pengingat streak &amp; sesi fokus tidak dapat muncul sebelum izin notifikasi di HP-mu diaktifkan.
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {notifPerm.canAskAgain ? (
                      <TouchableOpacity
                        disabled={requestingNotifPerm}
                        onPress={handleRequestNotifPermissionBanner}
                        activeOpacity={0.85}
                        style={{
                          flex: 1,
                          minHeight: 40,
                          borderRadius: 11,
                          backgroundColor: '#059669',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          paddingHorizontal: 10,
                          opacity: requestingNotifPerm ? 0.65 : 1,
                        }}
                      >
                        <Ionicons name="notifications-outline" size={15} color="#FFFFFF" />
                        <Text style={{ fontSize: 12, fontWeight: '800', color: '#FFFFFF' }} numberOfLines={1}>
                          Izinkan Notifikasi
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('selection');
                        Linking.openSettings().catch(() => {});
                      }}
                      activeOpacity={0.85}
                      style={{
                        flex: 1,
                        minHeight: 40,
                        borderRadius: 11,
                        borderWidth: 1.2,
                        borderColor: theme.isDark ? '#FBBF24' : '#D97706',
                        backgroundColor: theme.isDark ? 'rgba(245,158,11,0.22)' : '#FEF3C7',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        paddingHorizontal: 10,
                      }}
                    >
                      <Ionicons name="settings-outline" size={15} color={theme.isDark ? '#FEF3C7' : '#92400E'} />
                      <Text style={{ fontSize: 12, fontWeight: '800', color: theme.isDark ? '#FEF3C7' : '#92400E' }} numberOfLines={1}>
                        Buka Pengaturan HP
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )
            ) : null}

            {/* Kartu Pengingat Belajar Manusiawi (Reciprocity + Preset Jam 1-Ketuk + Uji Pengingat) */}
            <AppCard padding="comfortable" style={{ gap: spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: radius.badge,
                    backgroundColor: theme.accentSoft,
                    borderWidth: 1,
                    borderColor: theme.accentBorder,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="notifications-outline" size={20} color={theme.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.h3, { color: theme.text }]}>Pengingat Belajar</Text>
                  <Text style={[typography.caption, { color: theme.muted }]}>
                    Sapaan hangat penjaga streak &amp; sesi fokus {solunaName}
                  </Text>
                </View>
                <Switch
                  value={reminderEnabled}
                  onValueChange={(v) => handleToggleNotif('dailyStreak', v)}
                  trackColor={{ false: theme.borderStrong, true: theme.accent }}
                />
              </View>

              {/* Preset Jam 1-Ketuk (16:00 | 19:30 | 20:30) */}
              <View style={{ gap: spacing.sm, opacity: reminderEnabled ? 1 : 0.55 }}>
                <Text style={[typography.caption, { color: theme.muted, fontWeight: '700' }]}>
                  Pilih Jam Pengingat Harian
                </Text>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  {REMINDER_PRESETS.map((preset) => {
                    const active = reminderTime === preset.id;
                    return (
                      <TouchableOpacity
                        key={preset.id}
                        activeOpacity={0.85}
                        onPress={() => handleSelectReminderPreset(preset.id)}
                        style={{
                          flex: 1,
                          minHeight: MIN_TOUCH_TARGET,
                          borderRadius: radius.inner,
                          borderWidth: 1,
                          borderColor: active ? theme.accent : theme.border,
                          backgroundColor: active ? theme.accentSoft : theme.bgSoft,
                          alignItems: 'center',
                          justifyContent: 'center',
                          paddingVertical: spacing.sm,
                          gap: 2,
                        }}
                      >
                        <Text
                          style={[
                            typography.label,
                            typography.tabularNums,
                            { color: active ? theme.accent : theme.text, fontWeight: '700' },
                          ]}
                        >
                          {preset.label}
                        </Text>
                        <Text style={[typography.caption, { color: active ? theme.accent : theme.muted, fontSize: 10.5 }]}>
                          {preset.caption}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Pratinjau Pesan Pengingat Aktual */}
              <View
                style={{
                  padding: spacing.md,
                  borderRadius: radius.inner,
                  backgroundColor: theme.surfaceTinted,
                  borderWidth: 1,
                  borderColor: theme.accentBorder,
                  gap: spacing.xs + 2,
                }}
              >
                <Text style={[typography.caption, { color: theme.accent, fontWeight: '700' }]}>
                  PRATINJAU PENGINGAT HARIAN
                </Text>
                <Text style={[typography.bodySmall, { color: theme.text }]}>
                  {`• "${streakPreviewCopy.body}"`}
                </Text>
                <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>
                  {`• "${solunaPreviewCopy.body}"`}
                </Text>
              </View>

              <AppButton
                title="Uji Pengingat"
                variant="secondary"
                fullWidth
                leftIcon="paper-plane-outline"
                loading={testingNotif}
                noTranslate
                onPress={handleSendTestNotif}
              />
            </AppCard>

            {/* Pengaturan Notifikasi Tambahan */}
            <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {[
                { key: 'dailyQuests', title: t('notif.dailyQuests'), sub: t('notif.dailyQuestsSub') },
                { key: 'studyRoomInvites', title: t('notif.studyRoom'), sub: t('notif.studyRoomSub') },
                { key: 'weeklyLeagueReport', title: t('notif.weeklyLeague'), sub: t('notif.weeklyLeagueSub') },
              ].map((row, idx, arr) => (
                <View key={row.key} style={[styles.switchRowItem, { borderBottomColor: theme.border }, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', fontSize: sFont(13.5), color: theme.text }}>{row.title}</Text>
                    <Text style={{ fontWeight: '600', fontSize: sFont(11), color: theme.muted, marginTop: 2 }}>{row.sub}</Text>
                  </View>
                  <Switch
                    value={notifs[row.key] !== false}
                    onValueChange={(v) => handleToggleNotif(row.key, v)}
                    trackColor={{ false: theme.borderStrong, true: theme.accentDark }}
                  />
                </View>
              ))}
            </View>
          </View>
        );

      case 'privacy':
        return (
          <View style={{ gap: 12 }}>
            <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.switchRowItem, { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', fontSize: sFont(13.5), color: theme.text }}>{t('privacy.showLeaderboard')}</Text>
                  <Text style={{ fontWeight: '600', fontSize: sFont(11), color: theme.muted, marginTop: 2 }}>{t('privacy.showLeaderboardSub')}</Text>
                </View>
                <Switch
                  value={privacy.showOnLeaderboard !== false}
                  onValueChange={async (v) => {
                    await updatePreferences({ privacy: { showOnLeaderboard: v } });
                    showToast(t('pref.savedToast'));
                  }}
                  trackColor={{ false: theme.borderStrong, true: theme.accentDark }}
                />
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.exportReportTitle')}</Text>
              <TactileButton
                title={t('privacy.downloadPdf')}
                color={COLORS.indigo}
                borderBottomColor={COLORS.indigoDark}
                onPress={async () => {
                  const firstCh = CHAPTERS.find((c) => c.grade_level === userGrade) || CHAPTERS[0];
                  if (firstCh) await downloadAndSharePdf(firstCh.id, 'modul').catch(() => {});
                  showToast(t('common.saved'));
                }}
              />
            </View>

            <View style={[styles.card, { backgroundColor: theme.dangerSoft, borderColor: theme.danger, gap: 10 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="warning-outline" size={18} color={theme.danger} />
                <Text style={[styles.sectionTitle, { color: theme.danger }]}>{t('privacy.dangerZone')}</Text>
              </View>
              <TactileButton title={t('settings.resetMountainBtn')} color={COLORS.amber} borderBottomColor={COLORS.amberDark} onPress={handleResetMountain} />
              <TactileButton title={t('settings.resetZeroBtn')} color="#64748B" borderBottomColor="#475569" onPress={handleResetZero} />
              <TactileButton
                title={t('settings.deleteAccountBtn')}
                color={COLORS.red}
                borderBottomColor={COLORS.redDark}
                onPress={() => setDeleteModalOpen(true)}
              />
            </View>
          </View>
        );

      case 'appearance':
        return (
          <View style={{ gap: 12 }}>
            {[
              { id: 'light', icon: 'sunny-outline', title: t('theme.light'), desc: t('theme.lightDesc'), previewBg: '#F8FAFC', previewCard: '#FFFFFF', previewBar: '#10B981' },
              { id: 'dark', icon: 'moon-outline', title: t('theme.dark'), desc: t('theme.darkDesc'), previewBg: '#0B1120', previewCard: '#1E293B', previewBar: '#34D399' },
              { id: 'system', icon: 'phone-portrait-outline', title: t('theme.system'), desc: t('theme.systemDesc'), previewBg: '#1E293B', previewCard: '#F8FAFC', previewBar: '#6366F1' },
            ].map((card) => {
              const active = themeMode === card.id;
              return (
                <TouchableOpacity
                  key={card.id}
                  onPress={() => handleSelectTheme(card.id)}
                  style={[
                    styles.themeCard,
                    { backgroundColor: theme.card, borderColor: active ? theme.accent : theme.border },
                    active && { borderWidth: 2.5 },
                  ]}
                >
                  <View style={[styles.themeMock, { backgroundColor: card.previewBg, borderColor: theme.border }]}>
                    <View style={{ height: 8, width: 54, borderRadius: 99, backgroundColor: card.previewBar }} />
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <View style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: card.previewCard }} />
                      <View style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: card.previewCard, opacity: 0.7 }} />
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowBetween}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                        <Ionicons name={card.icon} size={17} color={active ? theme.accent : theme.text} />
                        <Text style={{ fontWeight: '900', fontSize: sFont(14.5), color: theme.text }}>
                          {card.title}
                        </Text>
                      </View>
                      {active && <Ionicons name="checkmark-circle" size={20} color={theme.accent} />}
                    </View>
                    <Text style={{ fontSize: sFont(11.5), fontWeight: '600', color: theme.muted, marginTop: 3 }}>
                      {card.desc}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );

      case 'language': {
        const q = langSearch.trim().toLowerCase();
        return (
          <View style={{ gap: 12 }}>
            <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Ionicons name="search" size={18} color={theme.muted} />
              <TextInput
                value={langSearch}
                onChangeText={setLangSearch}
                placeholder={t('lang.searchPlaceholder')}
                placeholderTextColor={theme.muted}
                style={{ flex: 1, color: theme.text, fontWeight: '700', fontSize: sFont(13) }}
              />
            </View>
            <Text style={{ fontSize: sFont(11.5), fontWeight: '600', color: theme.muted, paddingHorizontal: 4 }}>
              {t('lang.aiNote')}
            </Text>

            {REGIONS.map((reg) => {
              const list = LANGUAGES.filter(
                (l) =>
                  l.region === reg.id &&
                  (!q ||
                    l.name.toLowerCase().includes(q) ||
                    l.nativeName.toLowerCase().includes(q) ||
                    l.code.toLowerCase().includes(q) ||
                    reg.fallback.toLowerCase().includes(q))
              );
              if (!list.length) return null;
              return (
                <View key={reg.id} style={{ gap: 6 }}>
                  <Text style={[styles.groupHeaderTxt, { color: theme.muted }]}>
                    {t(reg.labelKey).toUpperCase()} ({list.length})
                  </Text>
                  <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    {list.map((lang, idx) => {
                      const active = lang.code === languageCode;
                      return (
                        <TouchableOpacity
                          key={lang.code}
                          onPress={() => handleSelectLanguage(lang.code)}
                          style={[
                            styles.menuRow,
                            { borderBottomColor: theme.border },
                            active && { backgroundColor: theme.accentSoft },
                            idx === list.length - 1 && { borderBottomWidth: 0 },
                          ]}
                        >
                          <Text style={{ fontSize: 20 }}>{lang.flag}</Text>
                          <T noTranslate style={{ flex: 1, fontWeight: '800', fontSize: 13.5, color: theme.text }}>
                            {lang.name}
                          </T>
                          {active && <Ionicons name="checkmark-circle" size={20} color={theme.accent} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        );
      }

      case 'accessibility':
        return (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('a11y.textSize')}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                {[
                  { id: 'normal', label: t('a11y.normal'), pct: '100%', fs: 14 },
                  { id: 'large', label: t('a11y.large'), pct: '112%', fs: 17 },
                  { id: 'xlarge', label: t('a11y.xlarge'), pct: '124%', fs: 20 },
                ].map((sz) => {
                  const active = (accessibility.textSize || 'normal') === sz.id;
                  return (
                    <TouchableOpacity
                      key={sz.id}
                      onPress={() => handleA11yChange({ textSize: sz.id })}
                      style={[
                        styles.pillBtn,
                        { backgroundColor: active ? theme.accentSoft : theme.elevated, borderColor: active ? theme.accent : theme.border, paddingVertical: 12 },
                      ]}
                    >
                      <Text style={{ fontWeight: '900', fontSize: sz.fs, color: active ? theme.accentDark : theme.text }}>Aa</Text>
                      <Text style={{ fontWeight: '800', fontSize: 11, color: active ? theme.accentDark : theme.text, marginTop: 2 }}>{sz.label}</Text>
                      <Text style={{ fontWeight: '700', fontSize: 10, color: theme.muted }}>{sz.pct}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.switchRowItem, { borderBottomColor: theme.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', fontSize: sFont(13.5), color: theme.text }}>{t('a11y.highContrast')}</Text>
                  <Text style={{ fontWeight: '600', fontSize: sFont(11), color: theme.muted, marginTop: 2 }}>{t('a11y.highContrastSub')}</Text>
                </View>
                <Switch
                  value={Boolean(accessibility.highContrast)}
                  onValueChange={(v) => handleA11yChange({ highContrast: v })}
                  trackColor={{ false: theme.borderStrong, true: theme.accentDark }}
                />
              </View>
              <View style={[styles.switchRowItem, { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', fontSize: sFont(13.5), color: theme.text }}>{t('a11y.reduceMotion')}</Text>
                  <Text style={{ fontWeight: '600', fontSize: sFont(11), color: theme.muted, marginTop: 2 }}>{t('a11y.reduceMotionSub')}</Text>
                </View>
                <Switch
                  value={Boolean(accessibility.reduceMotion)}
                  onValueChange={(v) => handleA11yChange({ reduceMotion: v })}
                  trackColor={{ false: theme.borderStrong, true: theme.accentDark }}
                />
              </View>
            </View>
          </View>
        );

      case 'offline': {
        const readIds = Array.isArray(state?.pdfsRead) ? state.pdfsRead : [];
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 12 }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {t('mobile.offlinePdfsTitle')} ({readIds.length})
              </Text>
              <TouchableOpacity
                onPress={async () => {
                  await clearOfflineCache();
                  showToast(t('offline.cacheCleared'));
                }}
                style={[styles.miniOutlineBtn, { borderColor: theme.borderStrong, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
              >
                <Ionicons name="trash-outline" size={14} color={theme.text} />
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }}>{t('offline.clearCache')}</Text>
              </TouchableOpacity>
            </View>
            {readIds.length === 0 ? (
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 19 }}>
                {t('settings.offlineEmpty')}
              </Text>
            ) : (
              readIds.map((pid) => (
                <View key={pid} style={[styles.choiceRow, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                  <Ionicons name="document-text-outline" size={17} color={theme.indigo} />
                  <Text style={{ flex: 1, fontWeight: '800', fontSize: sFont(12.5), color: theme.text }}>{pid}</Text>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: theme.accentDark }}>Offline</Text>
                </View>
              ))
            )}
          </View>
        );
      }

      case 'widget':
        return <WidgetSettingsPanel />;

      case 'help':
        return (
          <View style={{ gap: 10 }}>
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 4 }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.item.help')}</Text>
              <Text style={{ fontSize: sFont(12), fontWeight: '600', color: theme.muted, lineHeight: 18 }}>
                {t('settings.helpSub')}
              </Text>
              {!ob?.isTeacher ? (
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('selection');
                    ob?.replayNewUserTutorial?.();
                  }}
                  activeOpacity={0.85}
                  style={{
                    marginTop: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    minHeight: 48,
                    borderRadius: 12,
                    backgroundColor: '#047857',
                    paddingHorizontal: 14,
                  }}
                >
                  <Ionicons name="compass-outline" size={18} color="#FFFFFF" />
                  <Text style={{ fontSize: sFont(13), fontWeight: '800', color: '#FFFFFF' }}>
                    Putar Ulang Tur Interaktif
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={() => ob?.openGuideModal?.()}
                activeOpacity={0.85}
                style={{
                  marginTop: 8,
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
                <Ionicons name="map-outline" size={17} color={theme.isDark ? '#6EE7B7' : '#047857'} />
                <Text style={{ fontSize: sFont(13), fontWeight: '800', color: theme.isDark ? '#6EE7B7' : '#047857' }}>
                  Buka Panduan EkoPuncak
                </Text>
              </TouchableOpacity>
            </View>
            {FAQ_ITEMS.map((item) => {
              const open = Boolean(openFaq[item.id]);
              return (
                <View key={item.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, padding: 0, overflow: 'hidden' }]}>
                  <TouchableOpacity
                    onPress={() => setOpenFaq((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, gap: 10 }}
                  >
                    <Text style={{ flex: 1, fontWeight: '800', fontSize: sFont(13.5), color: theme.text }}>{t(item.qKey)}</Text>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={theme.muted} />
                  </TouchableOpacity>
                  {open && (
                    <Text style={{ paddingHorizontal: 14, paddingBottom: 14, fontSize: sFont(12.5), fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
                      {t(item.aKey)}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        );

      case 'feedback': {
        const fbLen = fbMessage.trim().length;
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 12 }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.feedbackCategoryTitle')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {[
                { id: 'feature', icon: 'bulb-outline', label: t('settings.feedbackCatIdea') },
                { id: 'bug', icon: 'bug-outline', label: t('settings.feedbackCatBug') },
                { id: 'content', icon: 'library-outline', label: t('settings.feedbackCatContent') },
                { id: 'other', icon: 'sparkles-outline', label: t('settings.feedbackCatOther') },
              ].map((c) => {
                const active = fbCategory === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setFbCategory(c.id)}
                    style={[
                      styles.miniOutlineBtn,
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5,
                        backgroundColor: active ? theme.accentSoft : theme.elevated,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Ionicons name={c.icon} size={14} color={active ? theme.accentDark : theme.muted} />
                    <Text style={{ fontWeight: '800', fontSize: 12, color: active ? theme.accentDark : theme.text }}>{c.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.feedbackRatingTitle')}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((st) => (
                <TouchableOpacity
                  key={st}
                  onPress={() => setFbRating(st)}
                  style={[
                    styles.pillBtn,
                    {
                      flexDirection: 'row',
                      gap: 3,
                      backgroundColor: fbRating >= st ? theme.amberSoft : theme.elevated,
                      borderColor: fbRating >= st ? theme.amber : theme.border,
                    },
                  ]}
                >
                  <Ionicons name={fbRating >= st ? 'star' : 'star-outline'} size={13} color={fbRating >= st ? theme.amberDark : theme.muted} />
                  <Text style={{ fontWeight: '900', color: fbRating >= st ? theme.amberDark : theme.muted }}>{st}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.rowBetween}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('settings.feedbackMsgLabel')}</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: fbLen > 2000 ? theme.danger : theme.muted }}>
                {t('feedback.charCount', { count: fbLen })}
              </Text>
            </View>

            <TextInput
              value={fbMessage}
              onChangeText={(val) => {
                setFbMessage(val);
                if (fbStatus) setFbStatus(null);
              }}
              multiline
              maxLength={2000}
              numberOfLines={4}
              placeholder={t('settings.feedbackPlaceholder')}
              placeholderTextColor={theme.muted}
              style={[styles.textArea, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            />

            {fbStatus && (
              <View
                style={{
                  borderRadius: 10,
                  paddingHorizontal: 11,
                  paddingVertical: 8,
                  backgroundColor: fbStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: fbStatus.type === 'success' ? '#047857' : '#DC2626' }}>
                  {fbStatus.text}
                </Text>
              </View>
            )}

            <TactileButton
              title={fbSending ? t('settings.sending') : t('feedback.submit')}
              disabled={fbSending}
              onPress={handleSubmitFeedback}
            />
          </View>
        );
      }

      case 'terms':
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="document-text-outline" size={19} color={theme.indigo} />
              <T style={[styles.sectionTitle, { color: theme.text }]}>Ketentuan Layanan EkoPuncak</T>
            </View>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              1. Ruang Lingkup: EkoPuncak menyediakan materi Ekonomi SMA Kelas 10–12, Bank Soal HOTS, Peta Pendakian, Ruang Belajar, dan EkoTutor AI untuk tujuan belajar pribadi siswa.
            </T>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              2. Etika Akun: Pengguna wajib menjaga kerahasiaan akun serta menjaga sopan santun di ruang belajar bersama.
            </T>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              3. Kekayaan Intelektual: Seluruh soal HOTS, ringkasan, dan modul PDF EkoPuncak disediakan untuk pembelajaran non-komersial.
            </T>
          </View>
        );

      case 'privacyPolicy':
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="shield-checkmark-outline" size={19} color={theme.accent} />
              <T style={[styles.sectionTitle, { color: theme.text }]}>Kebijakan Privasi EkoPuncak</T>
            </View>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              1. Data yang Disimpan: Nama tampilan, asal sekolah, kelas aktif, avatar, progres belajar, serta preferensi tema dan bahasa.
            </T>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              2. Penggunaan Data: Semata-mata untuk menyinkronkan pengalaman belajarmu lintas perangkat dan menyusun analitik penguasaan materi.
            </T>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              3. Kendali Penuh: Kamu dapat menyembunyikan profil dari Liga, mereset progres, atau menghapus akun secara permanen kapan saja.
            </T>
            <TouchableOpacity
              onPress={() => {
                Linking.openURL('https://www.ekopuncak.my.id/privacy.html').catch(() => {
                  Alert.alert('Kebijakan Privasi', 'Buka https://www.ekopuncak.my.id/privacy.html di peramban untuk dokumen lengkap.');
                });
              }}
              style={[styles.pillBtn, { borderColor: theme.accent, alignSelf: 'flex-start', marginTop: 4 }]}
            >
              <Text style={{ fontWeight: '800', fontSize: 12.5, color: theme.accentDark }}>
                Buka Versi Web Kebijakan Privasi →
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'about':
      default:
        return (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <BrandLogo size="md" onDark={theme.isDark} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>EkoPuncak v1.6.0</Text>
                <T style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted }}>
                  Platform Gamifikasi &amp; Ekspedisi Ekonomi SMA
                </T>
              </View>
            </View>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              Platform Gamifikasi & Ekspedisi Ekonomi SMA Indonesia (Kelas 10 Mikroekonomi, Kelas 11 Makroekonomi & Moneter, Kelas 12 Akuntansi & TKA Ekonomi).
            </T>
            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              Terima kasih kepada seluruh guru Ekonomi SMA, pelajar Indonesia, dan kontributor konten yang membantu menyusun 32 Bab, 152 Video, 21 Buku Paket Resmi & 32 Cheat Sheet, 854 Soal HOTS + 75 Soal OSN Ekonomi, serta 57 Gunung (365 Pos).
            </T>
          </View>
        );
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Solid Status Bar Shield OUTSIDE Header & ScrollView */}
      <StatusBarShield backgroundColor={theme.card} />
      {/* Header Atas Bersih */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.card,
            borderBottomColor: theme.border,
            paddingTop: 10,
          },
        ]}
      >
        <TouchableOpacity onPress={handleHeaderBack} style={styles.headerSideBtn}>
          <Ionicons name="chevron-back" size={22} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text, fontSize: sFont(16.5) }]} numberOfLines={1}>
          {activeItemTitle}
        </Text>
        <TouchableOpacity onPress={handleHeaderDone} style={styles.headerDoneBtn}>
          <Text style={[styles.headerDoneTxt, { color: theme.accentDark }]}>{t('common.done')}</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
      <ScrollView
        contentContainerStyle={[styles.scroll, settingsCenterStyle, { paddingBottom: bottomScrollPad }]}
        keyboardShouldPersistTaps="handled"
      >
        {activePanel ? (
          renderDetailContent()
        ) : (
          <>
            {/* 3 Grouped Rounded Cards */}
            {menuGroups.map((group) => (
              <View key={group.id} style={{ gap: 6 }}>
                <Text style={[styles.groupHeaderTxt, { color: theme.muted }]}>{group.title}</Text>
                <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  {group.items.map((item, idx) => {
                    const isLangItem = item.id === 'language';
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.72}
                        onPress={() => {
                          triggerHaptic('selection');
                          setActivePanel(item.id);
                        }}
                        style={[
                          styles.menuRow,
                          { borderBottomColor: theme.border },
                          idx === group.items.length - 1 && { borderBottomWidth: 0 },
                        ]}
                      >
                        <View
                          style={[
                            styles.menuIcoBox,
                            { backgroundColor: isLangItem ? theme.accentSoft : theme.elevated },
                          ]}
                        >
                          <Ionicons
                            name={item.icon}
                            size={17}
                            color={isLangItem ? theme.accentDark : theme.accent}
                          />
                        </View>
                        <Text style={[styles.menuLabel, { color: theme.text, fontSize: sFont(13.5) }]} numberOfLines={1}>
                          {item.label}
                        </Text>
                        {Boolean(item.value) &&
                          (isLangItem ? (
                            <View
                              style={[
                                styles.langActivePill,
                                { backgroundColor: theme.accentSoft, borderColor: theme.accent },
                              ]}
                            >
                              <T
                                noTranslate
                                style={[styles.langActiveTxt, { color: theme.accentDark }]}
                                numberOfLines={1}
                              >
                                {item.value}
                              </T>
                            </View>
                          ) : (
                            <Text style={[styles.menuVal, { color: theme.textSecondary }]} numberOfLines={1}>
                              {item.value}
                            </Text>
                          ))}
                        <Ionicons name="chevron-forward" size={18} color={theme.muted} />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}

            {/* Status Izin Perangkat Cepat (Notifikasi, Mikrofon, Kamera, Galeri) */}
            <View style={{ gap: 6 }}>
              <Text style={[styles.groupHeaderTxt, { color: theme.muted }]}>STATUS IZIN PERANGKAT</Text>
              <View style={[styles.groupCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {[
                  {
                    id: 'notifications',
                    icon: 'notifications-outline',
                    label: 'Notifikasi',
                    sub: 'Pengingat streak & sesi fokus',
                    granted: Boolean(notifPerm.granted),
                    unavailable: notifPerm.status === 'unavailable',
                  },
                  {
                    id: 'microphone',
                    icon: 'mic-outline',
                    label: 'Mikrofon',
                    sub: 'Live Voice Soluna & Dikte EkoTutor',
                    granted: Boolean(devicePerms.microphone.granted),
                    unavailable: false,
                  },
                  {
                    id: 'camera',
                    icon: 'camera-outline',
                    label: 'Kamera',
                    sub: 'Foto soal Ekonomi & avatar profil',
                    granted: Boolean(devicePerms.camera.granted),
                    unavailable: false,
                  },
                  {
                    id: 'gallery',
                    icon: 'images-outline',
                    label: 'Galeri Foto',
                    sub: 'Unggah soal & gambar avatar',
                    granted: Boolean(devicePerms.gallery.granted),
                    unavailable: false,
                  },
                ].map((permItem, idx, arr) => {
                  const statusLabel = permItem.unavailable
                    ? 'Tidak Tersedia'
                    : permItem.granted
                      ? 'Aktif'
                      : 'Nonaktif';
                  const pillBg = permItem.granted
                    ? theme.isDark
                      ? 'rgba(16,185,129,0.18)'
                      : '#ECFDF5'
                    : theme.isDark
                      ? 'rgba(245,158,11,0.18)'
                      : '#FFFBEB';
                  const pillBorder = permItem.granted
                    ? theme.isDark
                      ? 'rgba(52,211,153,0.4)'
                      : '#A7F3D0'
                    : theme.isDark
                      ? 'rgba(251,191,36,0.4)'
                      : '#FCD34D';
                  const pillColor = permItem.granted
                    ? theme.isDark
                      ? '#6EE7B7'
                      : '#047857'
                    : theme.isDark
                      ? '#FDE68A'
                      : '#B45309';

                  return (
                    <TouchableOpacity
                      key={permItem.id}
                      activeOpacity={0.75}
                      onPress={() => handleQuickPermissionTap(permItem.id)}
                      style={[
                        styles.menuRow,
                        { borderBottomColor: theme.border },
                        idx === arr.length - 1 && { borderBottomWidth: 0 },
                      ]}
                    >
                      <View style={[styles.menuIcoBox, { backgroundColor: theme.elevated }]}>
                        <Ionicons name={permItem.icon} size={17} color={permItem.granted ? theme.accent : theme.muted} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.menuLabel, { color: theme.text, fontSize: sFont(13.5) }]} numberOfLines={1}>
                          {permItem.label}
                        </Text>
                        <Text style={{ fontSize: sFont(11), fontWeight: '600', color: theme.muted }} numberOfLines={1}>
                          {permItem.sub}
                        </Text>
                      </View>
                      <View
                        style={{
                          paddingHorizontal: 9,
                          paddingVertical: 4,
                          borderRadius: 99,
                          borderWidth: 1,
                          backgroundColor: pillBg,
                          borderColor: pillBorder,
                        }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '800', color: pillColor }}>{statusLabel}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={theme.muted} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Footer: Tombol Outline Logout + Masuk sebagai [email] + Quick Legal Links */}
            <View style={styles.footerBlock}>
              <TouchableOpacity
                onPress={handleLogoutConfirm}
                style={[styles.logoutOutlineBtn, { borderColor: theme.danger, flexDirection: 'row', gap: 8 }]}
              >
                <Ionicons name="log-out-outline" size={18} color={theme.danger} />
                <Text style={[styles.logoutOutlineTxt, { color: theme.danger }]}>{t('settings.logout')}</Text>
              </TouchableOpacity>

              <Text style={[styles.signedEmailTxt, { color: theme.muted }]}>
                {t('settings.signedInAs', { email: user.email || `${user.username || 'pendaki'}@ekopuncak.id` })}
              </Text>

              <View style={styles.legalLinksRow}>
                <TouchableOpacity onPress={() => setActivePanel('terms')}>
                  <Text style={[styles.legalLinkTxt, { color: theme.muted }]}>{t('settings.footerTerms')}</Text>
                </TouchableOpacity>
                <Text style={{ color: theme.faint }}>·</Text>
                <TouchableOpacity onPress={() => setActivePanel('privacyPolicy')}>
                  <Text style={[styles.legalLinkTxt, { color: theme.muted }]}>{t('settings.footerPrivacy')}</Text>
                </TouchableOpacity>
                <Text style={{ color: theme.faint }}>·</Text>
                <TouchableOpacity onPress={() => setActivePanel('about')}>
                  <Text style={[styles.legalLinkTxt, { color: theme.muted }]}>{t('settings.footerThanks')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </ScrollView>
      </KeyboardAvoidingView>

      <SchoolPickerModal
        visible={schoolPickerOpen}
        selectedSchool={school}
        onSelect={(sName) => setSchool(sName)}
        onClose={() => setSchoolPickerOpen(false)}
        userEmail={user.email}
      />

      {/* Modal Konfirmasi & Verifikasi Ulang Hapus Akun */}
      <DeleteAccountModal
        visible={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDeleted={handleDeleteSuccess}
        accountName={user.name || 'Pendaki'}
        fallbackEmail={user.email || ''}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 1.5,
  },
  headerSideBtn: { width: 64, height: 36, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { flex: 1, textAlign: 'center', fontWeight: '900' },
  headerDoneBtn: { width: 64, height: 36, justifyContent: 'center', alignItems: 'flex-end' },
  headerDoneTxt: { fontSize: 12.5, fontWeight: '900', letterSpacing: 0.4 },

  scroll: { padding: 15, gap: 16, paddingBottom: 42 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  groupHeaderTxt: { fontSize: 11, fontWeight: '900', letterSpacing: 0.7, paddingHorizontal: 6 },
  groupCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  menuIcoBox: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, minWidth: 0, fontWeight: '800' },
  menuVal: { fontSize: 12, fontWeight: '700', flexShrink: 0 },
  langActivePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    flexShrink: 0,
  },
  langActiveTxt: { fontSize: 11.5, fontWeight: '900' },

  card: { borderRadius: 18, borderWidth: 1.5, padding: 15 },
  sectionTitle: { fontSize: 14.5, fontWeight: '900' },
  label: { fontSize: 11.5, fontWeight: '800', marginTop: 10, marginBottom: 5 },
  input: { height: 44, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, fontWeight: '700' },
  textArea: { minHeight: 96, borderWidth: 1.5, borderRadius: 12, padding: 12, fontWeight: '600', textAlignVertical: 'top' },
  schoolBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 46, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12 },
  pillBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  choiceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5 },
  switchRowItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 1 },
  miniOutlineBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1.5 },

  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  themeMock: {
    width: 84,
    height: 62,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 8,
    justifyContent: 'space-between',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 13,
    borderWidth: 1.5,
  },

  footerBlock: { alignItems: 'center', gap: 12, paddingTop: 6, paddingBottom: 16 },
  logoutOutlineBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutOutlineTxt: { fontSize: 13.5, fontWeight: '900', letterSpacing: 0.4 },
  signedEmailTxt: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  legalLinksRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  legalLinkTxt: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.4 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  modalBox: { borderRadius: 20, borderWidth: 1.5, padding: 18 },
});
