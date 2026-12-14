// Interactive 5-Step New User Onboarding Tour for Mobile (aligned with Web & Desktop EkoPuncak).
// Automatically shown once per new student account on entering Beranda, and replayable anytime
// from Pengaturan -> Bantuan & FAQ -> "Ulangi Tutorial Pengguna Baru".

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useOnboarding } from '../context/OnboardingContext';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import useResponsive from '../hooks/useResponsive';
import {
  AnimatedProgressBar,
  AppButton,
  RakaMascot,
  triggerHaptic,
  useUiRuntime,
} from './ui';
import { getPreferredFirstName } from './AvatarRenderer';
import {
  ensureNotificationChannelAsync,
  getNotificationPermissionDetails,
  markInitialNotifPromptShown,
  requestNotificationPermissions,
} from '../utils/notifications';
import {
  getDefaultPackageCodeForGrade,
  scheduleSmartStudyReminders,
} from '../utils/smart-reminders';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';

const TOTAL_STEPS = 5;

export default function NewUserOnboardingModal() {
  const ob = useOnboarding();
  const { state, userGrade, updatePreferences } = useSyncState();
  const { showToast } = useTheme();
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const { isTablet, insets } = useResponsive();

  const visible = Boolean(ob?.tourModalOpen);
  const [stepIdx, setStepIdx] = useState(0);
  const [notifPerm, setNotifPerm] = useState({
    status: 'undetermined',
    granted: false,
    canAskAgain: true,
  });
  const [requestingNotif, setRequestingNotif] = useState(false);
  const [notifJustAttempted, setNotifJustAttempted] = useState(false);
  const [solunaName, setSolunaName] = useState('Luna');

  const user = state?.user || {};
  const firstName = getPreferredFirstName(user.name, 'Pendaki');
  const activeGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const dailyTarget = Math.max(50, Number(user.dailyTarget) || 200);
  const reminderTime = state?.prefs?.notifications?.reminderTime || '19:30';

  const refreshNotifPerm = useCallback(async () => {
    const details = await getNotificationPermissionDetails();
    setNotifPerm(details);
    return details;
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    setStepIdx(0);
    setNotifJustAttempted(false);
    refreshNotifPerm();
    if (user?.id) {
      readCachedSolunaSnapshot(user.id)
        .then((snap) => {
          if (snap?.name) setSolunaName(snap.name);
        })
        .catch(() => {});
    }
    return undefined;
  }, [refreshNotifPerm, user?.id, visible]);

  // Re-check OS notification permission when returning from Android/iOS Settings
  useEffect(() => {
    if (!visible) return undefined;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshNotifPerm();
      }
    });
    return () => sub.remove();
  }, [refreshNotifPerm, visible]);

  const steps = useMemo(
    () => [
      {
        id: 'welcome',
        kicker: 'LANGKAH 1 DARI 5 · SELAMAT DATANG',
        title: `Halo ${firstName}, kenalan dulu yuk!`,
        subtitle:
          'Aku Raka, pemandu ekspedisi Ekonomi SMA-mu. Setiap hari belajar di EkoPuncak membantu menjaga ritme belajarmu sampai Puncak!',
        mood: 'cheering',
        accent: '#059669',
        softBg: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
        borderCol: isDark ? 'rgba(52,211,153,0.38)' : '#A7F3D0',
        highlights: [
          {
            icon: 'flame-outline',
            iconColor: '#EA580C',
            iconBg: isDark ? 'rgba(234,88,12,0.18)' : '#FFF7ED',
            title: 'Jaga Streak Harian',
            desc: 'Selesaikan minimal 1 aktivitas tiap hari agar api streak tetap menyala (dilindungi Streak Freeze).',
          },
          {
            icon: 'flash-outline',
            iconColor: '#059669',
            iconBg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
            title: `Target ${dailyTarget} XP per Hari`,
            desc: 'Kumpulkan XP dari Pos Gunung & Bank HOTS untuk naik tingkat di 7 Liga Zamrud.',
          },
        ],
      },
      {
        id: 'mountain',
        kicker: 'LANGKAH 2 DARI 5 · EKSPEDISI GUNUNG',
        title: 'Daki Gunung & Pos dari Basecamp ke Puncak',
        subtitle:
          'Belajar Ekonomi jadi serasa mendaki gunung sungguhan — satu pos demi satu pos sampai menaklukkan Puncak!',
        mood: 'happy',
        accent: '#0284C7',
        softBg: isDark ? 'rgba(14,165,233,0.16)' : '#F0F9FF',
        borderCol: isDark ? 'rgba(56,189,248,0.38)' : '#BAE6FD',
        highlights: [
          {
            icon: 'trail-sign-outline',
            iconColor: '#0284C7',
            iconBg: isDark ? 'rgba(14,165,233,0.18)' : '#E0F2FE',
            title: 'Progres Bertahap per Pos',
            desc: 'Buka tab Belajar → Gunung, selesaikan kuis tiap pos untuk meraih 1–3 bintang.',
          },
          {
            icon: 'ribbon-outline',
            iconColor: '#D97706',
            iconBg: isDark ? 'rgba(245,158,11,0.18)' : '#FEF3C7',
            title: 'Cerita Raka & Lencana Puncak',
            desc: 'Buka gunung baru dan simpan koleksi lencana puncak di profil pendakimu.',
          },
        ],
      },
      {
        id: 'hots',
        kicker: `LANGKAH 3 DARI 5 · KHUSUS KELAS ${activeGrade} SMA`,
        title: 'Bank Soal HOTS & Materi Kelasmu',
        subtitle: `Seluruh materi, video, modul PDF, dan paket Bank Soal HOTS sudah otomatis terkunci mengikuti Kelas ${activeGrade} akunmu.`,
        mood: 'thinking',
        accent: '#4F46E5',
        softBg: isDark ? 'rgba(99,102,241,0.16)' : '#EEF2FF',
        borderCol: isDark ? 'rgba(129,140,248,0.38)' : '#C7D2FE',
        highlights: [
          {
            icon: 'library-outline',
            iconColor: '#4F46E5',
            iconBg: isDark ? 'rgba(99,102,241,0.18)' : '#E0E7FF',
            title: 'Latihan Fokus & Simulasi Tryout',
            desc: 'Dilengkapi tabel data, kurva pasar, diagram alur, matriks Benar/Salah, dan pembahasan tuntas.',
          },
          {
            icon: 'book-outline',
            iconColor: '#0D9488',
            iconBg: isDark ? 'rgba(20,184,166,0.18)' : '#CCFBF1',
            title: 'Materi Ringkas & Cheat Sheet',
            desc: 'Baca rangkuman bab & rumus inti di tab Belajar → Materi kapan saja sebelum latihan.',
          },
        ],
      },
      {
        id: 'soluna_tutor',
        kicker: 'LANGKAH 4 DARI 5 · SOLUNA 3D & EKOTUTOR AI',
        title: 'Teman Fokus 3D & Tanya Jawab Instan',
        subtitle:
          'Butuh teman fokus belajar atau mentok saat ngerjain soal? Dua asisten cerdas ini siap menemanimu 24/7.',
        mood: 'focus',
        accent: '#7C3AED',
        softBg: isDark ? 'rgba(139,92,246,0.16)' : '#F5F3FF',
        borderCol: isDark ? 'rgba(167,139,250,0.38)' : '#DDD6FE',
        highlights: [
          {
            icon: 'planet-outline',
            iconColor: '#7C3AED',
            iconBg: isDark ? 'rgba(139,92,246,0.18)' : '#EDE9FE',
            title: 'Ruang Soluna 3D',
            desc: `Ketuk tombol orb Soluna 3D di tengah bilah bawah untuk sesi fokus belajar bersama ${solunaName}.`,
          },
          {
            icon: 'sparkles-outline',
            iconColor: '#059669',
            iconBg: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5',
            title: 'EkoTutor AI (Teks, Foto, & Suara)',
            desc: 'Kirim pertanyaan, foto soal Ekonomi, atau ngobrol langsung lewat Mode Suara Live.',
          },
        ],
      },
      {
        id: 'permissions',
        kicker: 'LANGKAH 5 DARI 5 · IZIN & PENGINGAT BELAJAR',
        title: 'Aktifkan Pengingat Belajar Harian',
        subtitle:
          'Izinkan notifikasi agar Raka bisa mengingatkanmu sekali sehari sebelum streak padam — tanpa spam, dan bebas diatur kapan saja.',
        mood: notifPerm.granted ? 'cheering' : 'encouraging',
        accent: '#059669',
        softBg: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
        borderCol: isDark ? 'rgba(52,211,153,0.38)' : '#A7F3D0',
        highlights: [
          {
            icon: 'notifications-outline',
            iconColor: '#059669',
            iconBg: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5',
            title: `Sapaan Hangat Pukul ${reminderTime}`,
            desc: 'Pengingat singkat 2 menit untuk jaga streak & ajakan sesi fokus dari Soluna.',
          },
          {
            icon: 'mic-outline',
            iconColor: '#0284C7',
            iconBg: isDark ? 'rgba(14,165,233,0.18)' : '#E0F2FE',
            title: 'Izin Mikrofon Saat Dibutuhkan',
            desc: 'Akses mikrofon hanya akan diminta saat kamu menekan tombol suara/Live Voice di EkoTutor AI.',
          },
        ],
      },
    ],
    [activeGrade, dailyTarget, firstName, isDark, notifPerm.granted, reminderTime, solunaName]
  );

  const currentStep = steps[stepIdx] || steps[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOTAL_STEPS - 1;
  const progressPct = ((stepIdx + 1) / TOTAL_STEPS) * 100;

  const handleFinishTour = useCallback(() => {
    triggerHaptic('success');
    markInitialNotifPromptShown().catch(() => {});
    ob?.completeNewUserTutorial?.();
  }, [ob]);

  const handleSkipTour = useCallback(() => {
    triggerHaptic('selection');
    ob?.completeNewUserTutorial?.();
  }, [ob]);

  const handleNext = useCallback(() => {
    triggerHaptic('selection');
    if (stepIdx < TOTAL_STEPS - 1) {
      setStepIdx((prev) => Math.min(TOTAL_STEPS - 1, prev + 1));
    } else {
      handleFinishTour();
    }
  }, [handleFinishTour, stepIdx]);

  const handleBack = useCallback(() => {
    triggerHaptic('selection');
    setStepIdx((prev) => Math.max(0, prev - 1));
  }, []);

  const handleRequestNotifications = useCallback(async () => {
    if (requestingNotif) return;
    setRequestingNotif(true);
    try {
      await markInitialNotifPromptShown();
      await ensureNotificationChannelAsync();
      const res = await requestNotificationPermissions();
      const isGranted = res?.status === 'granted';
      setNotifPerm({
        status: res.status || (isGranted ? 'granted' : 'denied'),
        granted: isGranted,
        canAskAgain: res.canAskAgain !== false,
      });
      setNotifJustAttempted(true);

      if (isGranted) {
        triggerHaptic('success');
        await updatePreferences?.({ notifications: { dailyStreak: true, reminderTime } }).catch(() => {});
        const sched = await scheduleSmartStudyReminders({
          enabled: true,
          timePreset: reminderTime,
          streak: Math.max(1, Number(user?.streak) || 0),
          grade: activeGrade,
          packageCode: getDefaultPackageCodeForGrade(activeGrade),
          characterName: solunaName,
        }).catch(() => ({ scheduled: false }));
        if (sched?.scheduled !== false) {
          showToast?.(`Notifikasi aktif! Pengingat belajar pukul ${reminderTime} siap menemani.`);
        }
      } else {
        triggerHaptic('warning');
        if (res?.status !== 'unavailable') {
          Alert.alert(
            'Izin Notifikasi Nonaktif',
            'Aktifkan izin notifikasi di Pengaturan HP jika kamu ingin menerima pengingat belajar EkoPuncak.',
            [
              { text: 'Nanti', style: 'cancel' },
              { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
            ]
          );
        }
      }
    } finally {
      setRequestingNotif(false);
    }
  }, [activeGrade, reminderTime, requestingNotif, showToast, solunaName, updatePreferences, user?.streak]);

  const handleOpenSystemSettings = useCallback(() => {
    triggerHaptic('selection');
    Linking.openSettings().catch(() => {});
  }, []);

  if (!visible) return null;

  const isPermanentlyDenied =
    !notifPerm.granted &&
    notifPerm.status !== 'unavailable' &&
    (notifPerm.status === 'denied' && (!notifPerm.canAskAgain || notifJustAttempted));

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={handleSkipTour}
    >
      <View
        style={[
          styles.backdrop,
          {
            paddingTop: Math.max(insets.top + 12, 24),
            paddingBottom: Math.max(insets.bottom + 12, 24),
          },
        ]}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              maxWidth: isTablet ? 500 : 420,
            },
          ]}
        >
          {/* Top Progress Bar & Skip */}
          <View style={styles.topRow}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.topMetaRow}>
                <Text style={[styles.kickerTxt, { color: isDark ? '#6EE7B7' : currentStep.accent }]} numberOfLines={1}>
                  {currentStep.kicker}
                </Text>
                <TouchableOpacity
                  onPress={handleSkipTour}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={[styles.skipPill, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                >
                  <Text style={[styles.skipTxt, { color: theme.muted }]}>Lewati</Text>
                </TouchableOpacity>
              </View>
              <AnimatedProgressBar
                progress={progressPct}
                height={6}
                fillColor={currentStep.accent}
                trackColor={isDark ? 'rgba(148,163,184,0.18)' : '#E2E8F0'}
              />
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {/* Hero Mascot Stage */}
            <View
              style={[
                styles.heroBox,
                {
                  backgroundColor: currentStep.softBg,
                  borderColor: currentStep.borderCol,
                },
              ]}
            >
              <RakaMascot
                mood={currentStep.mood}
                size={88}
                animated={!reduceMotion}
                interactive={!reduceMotion}
                triggerKey={stepIdx}
                accessibilityLabel="Maskot Raka memandu tutorial"
              />
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Text style={[styles.heroTitle, { color: theme.text }]}>{currentStep.title}</Text>
                <Text style={[styles.heroSub, { color: theme.textSecondary }]}>{currentStep.subtitle}</Text>
              </View>
            </View>

            {/* Feature Highlight Rows */}
            <View style={{ gap: 10 }}>
              {currentStep.highlights.map((hl) => (
                <View
                  key={hl.title}
                  style={[
                    styles.highlightRow,
                    {
                      backgroundColor: theme.elevated,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View style={[styles.highlightIconBox, { backgroundColor: hl.iconBg }]}>
                    <Ionicons name={hl.icon} size={19} color={hl.iconColor} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Text style={[styles.highlightTitle, { color: theme.text }]}>{hl.title}</Text>
                    <Text style={[styles.highlightDesc, { color: theme.muted }]}>{hl.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Step 5 Live Permission Feedback Box */}
            {isLast ? (
              notifPerm.granted ? (
                <View
                  style={[
                    styles.permStatusBox,
                    {
                      backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                      borderColor: isDark ? 'rgba(52,211,153,0.42)' : '#6EE7B7',
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={20} color={isDark ? '#34D399' : '#059669'} />
                  <Text style={[styles.permStatusTxt, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
                    Izin notifikasi sudah aktif! Pengingat belajar harian pukul {reminderTime} siap menemanimu.
                  </Text>
                </View>
              ) : isPermanentlyDenied ? (
                <View
                  style={[
                    styles.permStatusBox,
                    {
                      backgroundColor: isDark ? 'rgba(245,158,11,0.15)' : '#FFFBEB',
                      borderColor: isDark ? 'rgba(251,191,36,0.42)' : '#FCD34D',
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      gap: 8,
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="alert-circle" size={19} color={isDark ? '#FBBF24' : '#D97706'} />
                    <Text style={[styles.permStatusTxt, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                      Izin notifikasi masih nonaktif di pengaturan {Platform.OS === 'android' ? 'HP Android' : 'perangkat'}mu.
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleOpenSystemSettings}
                    activeOpacity={0.85}
                    style={[
                      styles.settingsMiniBtn,
                      {
                        backgroundColor: isDark ? 'rgba(245,158,11,0.24)' : '#FEF3C7',
                        borderColor: isDark ? '#FBBF24' : '#F59E0B',
                      },
                    ]}
                  >
                    <Ionicons name="settings-outline" size={15} color={isDark ? '#FEF3C7' : '#92400E'} />
                    <Text style={[styles.settingsMiniBtnTxt, { color: isDark ? '#FEF3C7' : '#92400E' }]}>
                      Buka Pengaturan HP
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null
            ) : null}
          </ScrollView>

          {/* Step Dots */}
          <View style={styles.dotsRow}>
            {steps.map((st, idx) => {
              const active = idx === stepIdx;
              return (
                <Pressable
                  key={st.id}
                  onPress={() => {
                    triggerHaptic('selection');
                    setStepIdx(idx);
                  }}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Ke langkah ${idx + 1}`}
                  style={[
                    styles.dot,
                    {
                      width: active ? 22 : 7,
                      backgroundColor: active
                        ? currentStep.accent
                        : isDark
                          ? 'rgba(148,163,184,0.32)'
                          : '#CBD5E1',
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Footer Action Buttons */}
          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            {isLast ? (
              <View style={{ gap: 8, width: '100%' }}>
                <View style={styles.footerRow}>
                  <TouchableOpacity
                    onPress={handleBack}
                    style={[styles.backBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  >
                    <Ionicons name="chevron-back" size={17} color={theme.text} />
                    <Text style={[styles.backBtnTxt, { color: theme.text }]}>Kembali</Text>
                  </TouchableOpacity>

                  {notifPerm.granted || isPermanentlyDenied ? (
                    <AppButton
                      title="Mulai Belajar Sekarang!"
                      variant="primary"
                      size="md"
                      rightIcon="arrow-forward"
                      noTranslate
                      onPress={handleFinishTour}
                      style={{ flex: 1 }}
                    />
                  ) : (
                    <AppButton
                      title="Izinkan Notifikasi"
                      variant="primary"
                      size="md"
                      leftIcon="notifications-outline"
                      loading={requestingNotif}
                      noTranslate
                      onPress={handleRequestNotifications}
                      style={{ flex: 1 }}
                    />
                  )}
                </View>

                {!notifPerm.granted && !isPermanentlyDenied ? (
                  <TouchableOpacity onPress={handleFinishTour} style={styles.laterLinkBtn}>
                    <Text style={[styles.laterLinkTxt, { color: theme.muted }]}>
                      Nanti Saja, Langsung Masuk Beranda
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : (
              <View style={styles.footerRow}>
                {!isFirst ? (
                  <TouchableOpacity
                    onPress={handleBack}
                    style={[styles.backBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  >
                    <Ionicons name="chevron-back" size={17} color={theme.text} />
                    <Text style={[styles.backBtnTxt, { color: theme.text }]}>Kembali</Text>
                  </TouchableOpacity>
                ) : null}
                <AppButton
                  title="Lanjut"
                  variant="primary"
                  size="md"
                  rightIcon="arrow-forward"
                  noTranslate
                  onPress={handleNext}
                  style={{ flex: 1 }}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    maxHeight: '90%',
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  topRow: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kickerTxt: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  skipPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  skipTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  scrollBody: {
    paddingHorizontal: 18,
    paddingBottom: 12,
    gap: 12,
  },
  heroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1.2,
    padding: 13,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 22,
  },
  heroSub: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    borderRadius: 15,
    borderWidth: 1,
    padding: 12,
  },
  highlightIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  highlightTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 18,
  },
  highlightDesc: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  permStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 14,
    borderWidth: 1.2,
    padding: 12,
  },
  permStatusTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  settingsMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  settingsMiniBtnTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  dot: {
    height: 7,
    borderRadius: 99,
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 46,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  backBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  laterLinkBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  laterLinkTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
});
