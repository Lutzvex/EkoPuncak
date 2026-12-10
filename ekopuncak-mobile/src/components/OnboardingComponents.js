// Komponen UI Onboarding Native EkoPuncak Mobile:
// 1. StudentSetupModal (Single-Screen Raka Melambai < 5 detik)
// 2. StudentMissionCard (Checklist 4 Misi Pendaki Pemula + Selebrasi 4/4)
// 3. TeacherQuickstartCard (Kartu SaaS "Mulai Cepat Pendidik" 3 Langkah — tanpa maskot kartun)
// 4. AdaptiveGuideModal (Modal Panduan "?" Adaptif: Peta Raka untuk Siswa vs Panduan Pendidik untuk Guru)
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { AnimatedProgressBar } from './ui';

const RAKA_ASSETS = {
  wave1: require('../../assets/mascot/raka-wave-1.webp'),
  wave2: require('../../assets/mascot/raka-wave-2.webp'),
  checklist: require('../../assets/mascot/raka-guide-checklist.webp'),
  celebrate: require('../../assets/mascot/raka-guide-celebrate.webp'),
  map: require('../../assets/mascot/raka-guide-map.webp'),
};

function RakaWaveStage({ reduceMotion }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setFrame(0);
      return undefined;
    }
    const id = setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 300);
    return () => clearInterval(id);
  }, [reduceMotion]);

  return (
    <View style={styles.waveStage} accessible={false}>
      <Image
        source={RAKA_ASSETS.wave1}
        style={[styles.waveImg, { opacity: frame === 0 || reduceMotion ? 1 : 0 }]}
        resizeMode="contain"
        fadeDuration={0}
      />
      <Image
        source={RAKA_ASSETS.wave2}
        style={[styles.waveImg, { opacity: frame === 1 && !reduceMotion ? 1 : 0 }]}
        resizeMode="contain"
        fadeDuration={0}
      />
    </View>
  );
}

function BreathingRaka({ source, size = 62, reduceMotion }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    if (reduceMotion) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, reduceMotion]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -3],
  });

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: reduceMotion ? undefined : [{ translateY }],
      }}
    >
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" />
    </Animated.View>
  );
}

// ============================================================================
// 1. SINGLE-SCREEN RAKA SETUP CARD (SISWA BARU)
// ============================================================================
export function StudentSetupModal() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const ob = useOnboarding();
  if (!ob || ob.isTeacher || !ob.setupModalOpen) return null;

  const isDark = theme.isDark;
  const grades = [
    {
      grade: 10,
      title: 'Kelas 10',
      sub: 'Fase E · Mikroekonomi, Pasar & Lembaga Keuangan',
      icon: 'compass-outline',
      accent: isDark ? '#38BDF8' : '#0284C7',
      bg: isDark ? 'rgba(14,165,233,0.16)' : '#E0F2FE',
    },
    {
      grade: 11,
      title: 'Kelas 11',
      sub: 'Fase F1 · Makroekonomi, PDB, Inflasi & APBN',
      icon: 'trending-up-outline',
      accent: isDark ? '#A5B4FC' : '#4F46E5',
      bg: isDark ? 'rgba(99,102,241,0.18)' : '#EEF2FF',
    },
    {
      grade: 12,
      title: 'Kelas 12 / UTBK',
      sub: 'Fase F2 · Siklus Akuntansi, Ekonomi Digital & SNBT',
      icon: 'ribbon-outline',
      accent: isDark ? '#34D399' : '#059669',
      bg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
    },
  ];

  return (
    <Modal
      visible={ob.setupModalOpen}
      transparent
      animationType={ob.reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={ob.dismissSetupModal}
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
            styles.setupCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={ob.dismissSetupModal}
            style={[
              styles.closeCircleBtn,
              { backgroundColor: theme.bgSoft, borderColor: theme.border },
            ]}
            accessibilityLabel="Tutup kartu persiapan"
            hitSlop={8}
          >
            <Ionicons name="close" size={18} color={theme.textSecondary} />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 4 }}>
            {/* Endowed Progress Header — never starts at 0% (account creation = Step 1/2 done) */}
            <View style={{ marginBottom: 12, gap: 6, paddingRight: 36 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.accent }}>
                  Langkah 1/2 selesai · Akun siap!
                </Text>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.muted, fontVariant: ['tabular-nums'] }}>
                  50%
                </Text>
              </View>
              <AnimatedProgressBar progress={50} height={6} />
            </View>

            <View
              style={[
                styles.setupHero,
                {
                  backgroundColor: isDark ? 'rgba(16,185,129,0.12)' : '#ECFDF5',
                  borderColor: isDark ? 'rgba(52,211,153,0.28)' : '#A7F3D0',
                },
              ]}
            >
              <RakaWaveStage reduceMotion={ob.reduceMotion} />
              <View
                style={[
                  styles.speechBubble,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.speechKicker, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                  RAKA · PEMANDU PENDAKI
                </Text>
                <Text style={[styles.speechTxt, { color: theme.text }]}>
                  Halo Pendaki! Siap taklukkan Ekonomi SMA bareng aku?
                </Text>
              </View>
            </View>

            <Text style={[styles.setupQuestion, { color: theme.text }]}>
              Kamu sekarang kelas berapa?
            </Text>
            <Text style={[styles.setupHint, { color: theme.muted }]}>
              Kelas 11 disiapkan sebagai awal cepat — ketuk kelasmu untuk langsung masuk.
            </Text>

            <View style={{ gap: 10, marginTop: 14 }}>
              {grades.map((g) => {
                const isRecommended = g.grade === 11;
                return (
                  <TouchableOpacity
                    key={g.grade}
                    activeOpacity={0.85}
                    onPress={() => ob.completeStudentGradeSetup(g.grade)}
                    style={[
                      styles.gradeBtn,
                      {
                        backgroundColor: isRecommended ? theme.surfaceTinted : theme.elevated,
                        borderColor: isRecommended ? theme.accentBorder : theme.border,
                      },
                    ]}
                  >
                    <View style={[styles.gradeIconBox, { backgroundColor: g.bg }]}>
                      <Ionicons name={g.icon} size={22} color={g.accent} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[styles.gradeTitle, { color: theme.text }]}>{g.title}</Text>
                        {isRecommended ? (
                          <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99, backgroundColor: theme.accentSoft }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: theme.accent }}>Siap pakai</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={[styles.gradeSub, { color: theme.muted }]} numberOfLines={2}>
                        {g.sub}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={isRecommended ? theme.accent : theme.muted} />
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={ob.jumpToClassCodeFromSetup}
              style={styles.classCodeLinkBtn}
              activeOpacity={0.75}
            >
              <Ionicons name="key-outline" size={15} color={isDark ? '#6EE7B7' : '#047857'} />
              <Text style={[styles.classCodeLinkTxt, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                Punya kode kelas 6 digit?
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ============================================================================
// 2. KARTU "MISI PENDAKI PEMULA" (BERANDA SISWA)
// ============================================================================
export function StudentMissionCard({ navigation }) {
  const { theme } = useTheme();
  const ob = useOnboarding();
  if (!ob || !ob.isMissionCardVisible) return null;

  const isDark = theme.isDark;
  const st = ob.studentState;
  const missions = [
    {
      id: 'pos1',
      title: 'Taklukkan Pos 1',
      sub: 'Buka Peta Naik Gunung & selesaikan pos pertamamu',
      done: Boolean(st.missions.pos1),
      cta: 'Mulai',
      onPress: () => navigation?.navigate?.('Belajar', { initialSegment: 'gunung', nonce: Date.now() }),
    },
    {
      id: 'materi',
      title: 'Buka Materi & Cheat Sheet',
      sub: 'Lihat ringkasan bab atau buku paket Ekonomi kelasmu',
      done: Boolean(st.missions.materi),
      cta: 'Buka',
      onPress: () => navigation?.navigate?.('Belajar', { initialSegment: 'materi', nonce: Date.now() }),
    },
    {
      id: 'hots',
      title: 'Uji 1 Soal HOTS',
      sub: 'Kerjakan minimal 1 soal latihan HOTS di Bank Soal',
      done: Boolean(st.missions.hots),
      cta: 'Latihan',
      onPress: () => navigation?.navigate?.('Belajar', { initialSegment: 'hots', nonce: Date.now() }),
    },
    {
      id: 'ekotutor',
      title: 'Tanya EkoTutor AI',
      sub: 'Kirim 1 pertanyaan konsep, rumus, atau jurnal akuntansi',
      done: Boolean(st.missions.ekotutor),
      cta: 'Tanya',
      onPress: () => navigation?.navigate?.('EkoTutor', { nonce: Date.now() }),
    },
  ];

  const doneCount = missions.filter((m) => m.done).length;
  // Endowed Progress: account setup counts as Step 1/5 (starts at 20%, never 0%)
  const endowedDone = 1 + doneCount;
  const endowedTotal = 5;
  const pct = Math.round((endowedDone / endowedTotal) * 100);
  const allDone = doneCount === 4;

  const dynamicGreet =
    doneCount === 0
      ? 'Langkah 1/5 selesai! Akunmu sudah siap — selesaikan 4 langkah ringan berikutnya.'
      : doneCount === 1
        ? 'Langkah 2/5 tuntas! Tinggal 3 misi lagi menuju Pendaki Siap Tempur.'
        : doneCount === 2
          ? 'Langkah 3/5! Lebih dari setengah jalan — lanjutkan 2 misi tersisa.'
          : doneCount === 3
            ? 'Langkah 4/5! Tinggal 1 misi terakhir lagi.'
            : 'Luar biasa! Semua 5/5 Misi Pendaki Pemula telah tuntas!';

  return (
    <View
      style={[
        styles.missionCard,
        {
          backgroundColor: theme.card,
          borderColor: allDone
            ? isDark
              ? 'rgba(52,211,153,0.55)'
              : '#6EE7B7'
            : theme.border,
        },
      ]}
    >
      <View style={styles.missionHead}>
        <BreathingRaka
          source={allDone ? RAKA_ASSETS.celebrate : RAKA_ASSETS.checklist}
          size={62}
          reduceMotion={ob.reduceMotion}
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={styles.missionTopLine}>
            <Text style={[styles.missionTitle, { color: theme.text }]} numberOfLines={1}>
              {allDone ? 'Misi Pendaki Tuntas!' : 'Misi Pendaki Pemula'}
            </Text>
            <View
              style={[
                styles.missionPill,
                {
                  backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5',
                  borderColor: isDark ? 'rgba(52,211,153,0.4)' : '#A7F3D0',
                },
              ]}
            >
              <Text style={[styles.missionPillTxt, { color: isDark ? '#6EE7B7' : '#047857', fontVariant: ['tabular-nums'] }]}>
                {endowedDone}/{endowedTotal}
              </Text>
            </View>
          </View>
          <Text style={[styles.missionSub, { color: theme.muted }]} numberOfLines={2}>
            {dynamicGreet}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => ob.dismissMissionCard(allDone)}
          style={styles.missionDismissBtn}
          hitSlop={8}
        >
          <Text style={[styles.missionDismissTxt, { color: theme.muted }]}>
            {allDone ? 'Tutup' : 'Sembunyikan'}
          </Text>
        </TouchableOpacity>
      </View>

      <AnimatedProgressBar
        progress={Math.max(20, pct)}
        height={8}
        trackColor={theme.bgSoft}
        fillColor={theme.accent}
      />

      {allDone ? (
        <View
          style={[
            styles.celebrateBox,
            {
              backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5',
              borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
            },
          ]}
        >
          <Text style={[styles.celebrateTxt, { color: isDark ? '#D1FAE5' : '#065F46' }]}>
            Raka bangga! Semua fondasi belajar EkoPuncak sudah kamu kuasai. Selamat mengejar Puncak &amp; Liga Zamrud!
          </Text>
          <TouchableOpacity
            onPress={() => ob.dismissMissionCard(true)}
            style={[styles.primaryBtn, { backgroundColor: '#059669', marginTop: 10 }]}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnTxt}>Selesai &amp; Tutup Kartu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ gap: 8, marginTop: 12 }}>
          {missions.map((m) => (
            <TouchableOpacity
              key={m.id}
              activeOpacity={0.85}
              onPress={m.onPress}
              style={[
                styles.missionRow,
                {
                  backgroundColor: m.done
                    ? isDark
                      ? 'rgba(16,185,129,0.14)'
                      : '#F0FDF4'
                    : theme.elevated,
                  borderColor: m.done
                    ? isDark
                      ? 'rgba(52,211,153,0.4)'
                      : '#86EFAC'
                    : theme.border,
                },
              ]}
            >
              <View
                style={[
                  styles.missionCheck,
                  {
                    backgroundColor: m.done ? '#059669' : 'transparent',
                    borderColor: m.done ? '#059669' : theme.borderStrong,
                  },
                ]}
              >
                {m.done ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={[
                    styles.missionRowTitle,
                    {
                      color: m.done
                        ? isDark
                          ? '#6EE7B7'
                          : '#065F46'
                        : theme.text,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {m.title}
                </Text>
                <Text style={[styles.missionRowSub, { color: theme.muted }]} numberOfLines={2}>
                  {m.sub}
                </Text>
              </View>
              <View
                style={[
                  styles.missionRowCta,
                  {
                    backgroundColor: m.done
                      ? isDark
                        ? 'rgba(16,185,129,0.18)'
                        : '#DCFCE7'
                      : isDark
                        ? '#1E293B'
                        : '#FFFFFF',
                    borderColor: m.done
                      ? isDark
                        ? 'rgba(52,211,153,0.4)'
                        : '#86EFAC'
                      : theme.borderStrong,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.missionRowCtaTxt,
                    { color: m.done ? (isDark ? '#6EE7B7' : '#047857') : theme.text },
                  ]}
                >
                  {m.done ? 'Selesai' : m.cta}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ============================================================================
// 3. KARTU "MULAI CEPAT PENDIDIK" (PORTAL GURU — PREMIUM SAAS, TANPA MASKOT)
// ============================================================================
export function TeacherQuickstartCard({ navigation, onFocusAnalytics }) {
  const { theme } = useTheme();
  const ob = useOnboarding();
  const [copiedId, setCopiedId] = useState(false);

  if (!ob || !ob.isTeacherCardVisible) return null;

  const isDark = theme.isDark;
  const st = ob.teacherState;
  const primaryClass = ob.teacherClasses.find((c) => c && c.join_code) || ob.teacherClasses[0] || null;
  const hasClass = Boolean(primaryClass);
  const doneCount = ['create_class', 'assign_task', 'view_analytics'].reduce(
    (acc, k) => acc + (st.steps[k] ? 1 : 0),
    0
  );
  const pct = Math.round((doneCount / 3) * 100);
  const isAllDone = doneCount === 3;
  const isCollapsed = Boolean(st.collapsed);

  const handleInvitePress = async () => {
    if (!primaryClass) return;
    await ob.shareTeacherInvite(primaryClass);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2400);
  };

  const steps = [
    {
      id: 'create_class',
      num: 1,
      title: 'Buat Ruang Kelas & Bagikan Kode 6 Digit',
      desc: hasClass
        ? `Kelas aktif: ${primaryClass.name} (Kelas ${primaryClass.grade || 11}) · Kode ${primaryClass.join_code}`
        : 'Buat rombel baru agar sistem menerbitkan Kode Kelas 6 Digit untuk siswa Anda.',
      done: Boolean(st.steps.create_class),
      cta: hasClass ? 'Kelola Kelas' : 'Buat Kelas',
      onPress: () => navigation?.navigate?.('Kelas', { openCreate: !hasClass, ts: Date.now() }),
    },
    {
      id: 'assign_task',
      num: 2,
      title: 'Kirim Tugas HOTS atau Pengumuman',
      desc: 'Distribusikan tugas kelas atau kirim pengumuman dan materi langsung ke Beranda siswa.',
      done: Boolean(st.steps.assign_task),
      cta: 'Buka Tugas',
      onPress: () => navigation?.navigate?.('Tugas', { openAnnouncement: true, ts: Date.now() }),
    },
    {
      id: 'view_analytics',
      num: 3,
      title: 'Tinjau Analitik Progres Siswa',
      desc: 'Pantau penguasaan kelas, peta kelemahan bab, dan kesiapan belajar siswa secara real-time.',
      done: Boolean(st.steps.view_analytics),
      cta: 'Tinjau Analitik',
      onPress: () => {
        ob.completeTeacherStep('view_analytics');
        onFocusAnalytics?.();
      },
    },
  ];

  return (
    <View
      style={[
        styles.tobCard,
        {
          backgroundColor: theme.card,
          borderColor: isAllDone
            ? isDark
              ? 'rgba(52,211,153,0.5)'
              : '#A7F3D0'
            : theme.border,
        },
      ]}
    >
      {/* Aksen Tipis Emerald-Gold */}
      <View style={styles.tobAccentRow}>
        <View style={[styles.tobAccentLeft, { backgroundColor: '#059669' }]} />
        <View style={[styles.tobAccentRight, { backgroundColor: '#D97706' }]} />
      </View>

      <View style={styles.tobBody}>
        <View style={styles.tobHead}>
          <View
            style={[
              styles.tobEmblem,
              {
                backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                borderColor: isDark ? 'rgba(245,158,11,0.38)' : '#A7F3D0',
              },
            ]}
          >
            <Ionicons
              name={isAllDone ? 'shield-checkmark-outline' : 'school-outline'}
              size={22}
              color={isDark ? '#6EE7B7' : '#047857'}
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={styles.tobBadgeRow}>
              <View
                style={[
                  styles.tobPortalBadge,
                  {
                    backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7',
                    borderColor: isDark ? 'rgba(251,191,36,0.35)' : '#FDE68A',
                  },
                ]}
              >
                <Text style={[styles.tobPortalBadgeTxt, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                  Portal Pendidik
                </Text>
              </View>
              <View
                style={[
                  styles.tobProgPill,
                  {
                    backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
                    borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
                  },
                ]}
              >
                <Text style={[styles.tobProgPillTxt, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                  {isAllDone ? '3/3 Selesai' : `${doneCount}/3 Langkah`}
                </Text>
              </View>
            </View>
            <Text style={[styles.tobTitle, { color: theme.text }]}>
              {isAllDone ? 'Ruang kelas Anda siap digunakan' : 'Mulai Cepat Pendidik'}
            </Text>
            <Text style={[styles.tobSub, { color: theme.muted }]}>
              {isAllDone
                ? 'Seluruh langkah persiapan dasar telah terpenuhi. Anda dapat memantau kelas dan analitik siswa kapan saja.'
                : 'Selamat datang di Portal Pendidik — siapkan ruang kelas Anda dalam hitungan menit.'}
            </Text>
          </View>
        </View>

        {/* Bar Kontrol Lipat & Sembunyikan / Tutup Panduan */}
        <View style={styles.tobCtrlRow}>
          <TouchableOpacity
            onPress={ob.toggleTeacherCollapsed}
            style={[
              styles.tobCtrlBtn,
              { backgroundColor: theme.bgSoft, borderColor: theme.border },
            ]}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isCollapsed ? 'chevron-down' : 'chevron-up'}
              size={15}
              color={theme.textSecondary}
            />
            <Text style={[styles.tobCtrlTxt, { color: theme.textSecondary }]}>
              {isCollapsed ? 'Tampilkan' : 'Lipat'}
            </Text>
          </TouchableOpacity>

          {isAllDone ? (
            <TouchableOpacity
              onPress={ob.dismissTeacherCard}
              style={[styles.tobReadyCloseBtn, { backgroundColor: '#059669' }]}
              activeOpacity={0.85}
            >
              <Ionicons name="checkmark" size={15} color="#FFFFFF" />
              <Text style={styles.tobReadyCloseTxt}>Tutup Panduan</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={ob.dismissTeacherCard}
              style={[styles.tobCtrlBtn, { backgroundColor: 'transparent', borderColor: theme.border }]}
              activeOpacity={0.75}
            >
              <Text style={[styles.tobCtrlTxt, { color: theme.muted }]}>Sembunyikan</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.progTrack, { backgroundColor: isDark ? '#1E293B' : '#E2E8F0', marginTop: 12 }]}>
          <View
            style={[
              styles.progFill,
              { width: `${Math.max(4, pct)}%`, backgroundColor: isDark ? '#34D399' : '#059669' },
            ]}
          />
        </View>

        {!isCollapsed && (
          <View style={{ gap: 10, marginTop: 14 }}>
            {steps.map((step) => (
              <View
                key={step.id}
                style={[
                  styles.tobStepRow,
                  {
                    backgroundColor: step.done
                      ? isDark
                        ? 'rgba(16,185,129,0.12)'
                        : '#F0FDF4'
                      : theme.elevated,
                    borderColor: step.done
                      ? isDark
                        ? 'rgba(52,211,153,0.35)'
                        : '#A7F3D0'
                      : theme.border,
                  },
                ]}
              >
                <View style={styles.tobStepTop}>
                  <View
                    style={[
                      styles.tobStepNum,
                      {
                        backgroundColor: step.done
                          ? '#059669'
                          : isDark
                            ? '#1E293B'
                            : '#FFFFFF',
                        borderColor: step.done ? '#059669' : theme.borderStrong,
                      },
                    ]}
                  >
                    {step.done ? (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    ) : (
                      <Text style={[styles.tobStepNumTxt, { color: theme.text }]}>{step.num}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <Text style={[styles.tobStepTitle, { color: theme.text }]}>{step.title}</Text>
                      {step.done && (
                        <Text style={[styles.tobDoneTag, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                          · Selesai
                        </Text>
                      )}
                    </View>
                    <Text style={[styles.tobStepDesc, { color: theme.muted }]}>{step.desc}</Text>
                  </View>
                </View>

                <View style={styles.tobStepActions}>
                  {step.id === 'create_class' && hasClass ? (
                    <TouchableOpacity
                      onPress={handleInvitePress}
                      style={[
                        styles.tobInviteBtn,
                        {
                          backgroundColor: copiedId
                            ? '#059669'
                            : isDark
                              ? 'rgba(16,185,129,0.18)'
                              : '#ECFDF5',
                          borderColor: copiedId
                            ? '#059669'
                            : isDark
                              ? 'rgba(52,211,153,0.45)'
                              : '#6EE7B7',
                        },
                      ]}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name={copiedId ? 'checkmark' : 'copy-outline'}
                        size={15}
                        color={copiedId ? '#FFFFFF' : isDark ? '#6EE7B7' : '#047857'}
                      />
                      <Text
                        style={[
                          styles.tobInviteTxt,
                          { color: copiedId ? '#FFFFFF' : isDark ? '#6EE7B7' : '#047857' },
                        ]}
                      >
                        {copiedId ? 'Tersalin' : 'Salin Undangan Kelas'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    onPress={step.onPress}
                    style={[
                      styles.tobActionBtn,
                      {
                        backgroundColor: step.done
                          ? theme.card
                          : isDark
                            ? '#10B981'
                            : '#059669',
                        borderColor: step.done ? theme.borderStrong : 'transparent',
                      },
                    ]}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.tobActionTxt,
                        { color: step.done ? theme.text : '#FFFFFF' },
                      ]}
                    >
                      {step.cta}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={14}
                      color={step.done ? theme.textSecondary : '#FFFFFF'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

// ============================================================================
// 4. MODAL PANDUAN (?) ADAPTIF — SISWA (RAKA PETA) VS GURU (PANDUAN PENDIDIK)
// ============================================================================
export function AdaptiveGuideModal({ navigationRef }) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const ob = useOnboarding();
  const [inviteSent, setInviteSent] = useState(false);

  if (!ob || !ob.guideModalOpen) return null;
  const isDark = theme.isDark;

  const navigateSafe = (screenName, params) => {
    ob.closeGuideModal();
    try {
      if (navigationRef?.current?.isReady?.()) {
        navigationRef.current.navigate(screenName, params);
      }
    } catch (e) {}
  };

  // --- VARIAN GURU: PANDUAN PENDIDIK (TANPA MASKOT KARTUN) ---
  if (ob.isTeacher) {
    const primaryClass = ob.teacherClasses.find((c) => c && c.join_code) || ob.teacherClasses[0] || null;
    const canRestore = Boolean(ob.teacherAutoSkipped || ob.teacherState.dismissed);

    const teacherFeatures = [
      {
        icon: 'school-outline',
        title: 'Manajemen Kelas & Kode 6 Digit',
        desc: 'Buat rombel per tingkat dan bagikan kode 6 karakter agar siswa terhubung otomatis ke kelas Anda.',
        onPress: () => navigateSafe('TeacherTabs', { screen: 'Kelas' }),
      },
      {
        icon: 'clipboard-outline',
        title: 'Distribusi Tugas HOTS & Pengumuman',
        desc: 'Pantau ketuntasan tugas kelas dan kirim pengumuman langsung ke Beranda siswa.',
        onPress: () => navigateSafe('TeacherTabs', { screen: 'Tugas' }),
      },
      {
        icon: 'bar-chart-outline',
        title: 'Pemantauan Analitik Siswa',
        desc: 'Tinjau penguasaan kelas, peta kelemahan bab, dan aktivitas pengerjaan siswa satu sekolah.',
        onPress: () => {
          ob.completeTeacherStep('view_analytics');
          navigateSafe('TeacherTabs', { screen: 'Ringkasan' });
        },
      },
    ];

    return (
      <Modal
        visible={ob.guideModalOpen}
        transparent
        animationType={ob.reduceMotion ? 'none' : 'fade'}
        statusBarTranslucent
        onRequestClose={ob.closeGuideModal}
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
          <View style={[styles.guideModalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.tobAccentRow}>
              <View style={[styles.tobAccentLeft, { backgroundColor: '#059669' }]} />
              <View style={[styles.tobAccentRight, { backgroundColor: '#D97706' }]} />
            </View>

            <View style={[styles.guideHead, { borderBottomColor: theme.border }]}>
              <View
                style={[
                  styles.tobEmblem,
                  {
                    backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                    borderColor: isDark ? 'rgba(245,158,11,0.38)' : '#A7F3D0',
                  },
                ]}
              >
                <Ionicons name="book-outline" size={21} color={isDark ? '#6EE7B7' : '#047857'} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.guideKicker, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                  PANDUAN PENDIDIK
                </Text>
                <Text style={[styles.guideTitle, { color: theme.text }]}>
                  Panduan Ringkas Portal Guru
                </Text>
              </View>
              <TouchableOpacity
                onPress={ob.closeGuideModal}
                style={[styles.iconCloseBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                accessibilityLabel="Tutup panduan"
              >
                <Ionicons name="close" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 16, gap: 14 }}
            >
              <View
                style={[
                  styles.scenarioBox,
                  {
                    backgroundColor: isDark ? 'rgba(16,185,129,0.1)' : '#F8FAFC',
                    borderColor: isDark ? 'rgba(52,211,153,0.3)' : '#CBD5E1',
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Ionicons name="time-outline" size={16} color={isDark ? '#6EE7B7' : '#047857'} />
                  <Text style={[styles.scenarioTitle, { color: theme.text }]}>
                    Skenario 5 Menit Pertama di Kelas
                  </Text>
                </View>

                {[
                  'Arahkan siswa membuka ekopuncak.my.id atau aplikasi EkoPuncak di HP / laptop.',
                  'Minta siswa masuk atau mendaftar akun menggunakan email sekolah maupun akun Google.',
                  'Siswa mengetuk "Punya kode kelas 6 digit?" di layar awal atau memasukkan Kode Kelas 6 Digit di Beranda.',
                ].map((line, idx) => (
                  <View key={idx} style={styles.scenarioRow}>
                    <View
                      style={[
                        styles.scenarioNum,
                        { backgroundColor: isDark ? '#065F46' : '#ECFDF5', borderColor: '#10B981' },
                      ]}
                    >
                      <Text style={[styles.scenarioNumTxt, { color: isDark ? '#D1FAE5' : '#047857' }]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={[styles.scenarioTxt, { color: theme.textSecondary }]}>{line}</Text>
                  </View>
                ))}

                {primaryClass ? (
                  <View style={[styles.scenarioInviteBox, { borderTopColor: theme.border }]}>
                    <Text style={[styles.scenarioCodeTxt, { color: theme.text }]}>
                      Kelas aktif: {primaryClass.name} · Kode {primaryClass.join_code}
                    </Text>
                    <TouchableOpacity
                      onPress={async () => {
                        await ob.shareTeacherInvite(primaryClass);
                        setInviteSent(true);
                        setTimeout(() => setInviteSent(false), 2200);
                      }}
                      style={[
                        styles.tobInviteBtn,
                        {
                          marginTop: 8,
                          backgroundColor: inviteSent
                            ? '#059669'
                            : isDark
                              ? 'rgba(16,185,129,0.2)'
                              : '#ECFDF5',
                          borderColor: isDark ? 'rgba(52,211,153,0.45)' : '#6EE7B7',
                        },
                      ]}
                    >
                      <Ionicons
                        name={inviteSent ? 'checkmark' : 'copy-outline'}
                        size={15}
                        color={inviteSent ? '#FFFFFF' : isDark ? '#6EE7B7' : '#047857'}
                      />
                      <Text
                        style={[
                          styles.tobInviteTxt,
                          { color: inviteSent ? '#FFFFFF' : isDark ? '#6EE7B7' : '#047857' },
                        ]}
                      >
                        {inviteSent ? 'Tersalin' : 'Salin Undangan Kelas'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>

              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionMicro, { color: theme.muted }]}>FITUR INTI PORTAL GURU</Text>
                {teacherFeatures.map((f) => (
                  <TouchableOpacity
                    key={f.title}
                    onPress={f.onPress}
                    style={[styles.guideFeatureBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                    activeOpacity={0.85}
                  >
                    <View
                      style={[
                        styles.guideFeatureIcon,
                        { backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5' },
                      ]}
                    >
                      <Ionicons name={f.icon} size={18} color={isDark ? '#6EE7B7' : '#047857'} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.guideFeatureTitle, { color: theme.text }]}>{f.title}</Text>
                      <Text style={[styles.guideFeatureDesc, { color: theme.muted }]}>{f.desc}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={theme.muted} />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={[styles.guideFoot, { borderTopColor: theme.border }]}>
              {canRestore ? (
                <TouchableOpacity
                  onPress={() => {
                    ob.restoreTeacherCard();
                    navigateSafe('TeacherTabs', { screen: 'Ringkasan' });
                  }}
                  style={[styles.restoreBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                >
                  <Ionicons name="list-outline" size={15} color={theme.text} />
                  <Text style={[styles.restoreBtnTxt, { color: theme.text }]} numberOfLines={1}>
                    Tampilkan Mulai Cepat
                  </Text>
                </TouchableOpacity>
              ) : (
                <View />
              )}
              <TouchableOpacity
                onPress={ob.closeGuideModal}
                style={[styles.primaryBtn, { backgroundColor: '#059669', paddingHorizontal: 18 }]}
              >
                <Text style={styles.primaryBtnTxt}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  // --- VARIAN SISWA: PETA PANDUAN RAKA ---
  const canRestoreStudent = Boolean(ob.autoSkipped || ob.studentState.mission_card_dismissed);
  const studentFeatures = [
    {
      icon: 'trail-sign-outline',
      title: 'Naik Gunung (Peta Pos)',
      desc: 'Taklukkan pos demi pos untuk naik level, kumpulkan bintang & buka puncak baru.',
      onPress: () => navigateSafe('MainTabs', { screen: 'Belajar', params: { initialSegment: 'gunung', nonce: Date.now() } }),
    },
    {
      icon: 'book-outline',
      title: 'Belajar & Buku Paket Resmi',
      desc: 'Pelajari ringkasan bab, video kurikulum, dan PDF Kemendikbudristek kelasmu.',
      onPress: () => navigateSafe('MainTabs', { screen: 'Belajar', params: { initialSegment: 'materi', nonce: Date.now() } }),
    },
    {
      icon: 'library-outline',
      title: 'Bank Soal HOTS & UTBK',
      desc: 'Latihan drilling sub-bab, pembahasan tuntas, dan simulasi tryout berbatas waktu.',
      onPress: () => navigateSafe('MainTabs', { screen: 'Belajar', params: { initialSegment: 'hots', nonce: Date.now() } }),
    },
    {
      icon: 'sparkles-outline',
      title: 'EkoTutor AI 24/7',
      desc: 'Tanya konsep Ekonomi, bedah rumus, foto soal, hingga cek jurnal akuntansi.',
      onPress: () => navigateSafe('EkoTutor', { nonce: Date.now() }),
    },
    {
      icon: 'trophy-outline',
      title: 'Ruang Belajar & Liga Zamrud',
      desc: 'Belajar bareng teman, ikut Quiz Battle, dan kejar promosi liga mingguan.',
      onPress: () => navigateSafe('MainTabs', { screen: 'Profil', params: { section: 'league', nonce: Date.now() } }),
    },
  ];

  return (
    <Modal
      visible={ob.guideModalOpen}
      transparent
      animationType={ob.reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={ob.closeGuideModal}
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
        <View style={[styles.guideModalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.guideHead, { borderBottomColor: theme.border }]}>
            <Image source={RAKA_ASSETS.map} style={{ width: 58, height: 58 }} resizeMode="contain" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.guideKicker, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                PETA PANDUAN EKOPUNCAK
              </Text>
              <Text style={[styles.guideTitle, { color: theme.text }]}>
                Siap Jelajahi 5 Fitur Utama?
              </Text>
            </View>
            <TouchableOpacity
              onPress={ob.closeGuideModal}
              style={[styles.iconCloseBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
              accessibilityLabel="Tutup panduan"
            >
              <Ionicons name="close" size={18} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, gap: 10 }}>
            {studentFeatures.map((f) => (
              <TouchableOpacity
                key={f.title}
                onPress={f.onPress}
                style={[styles.guideFeatureBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.guideFeatureIcon,
                    { backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5' },
                  ]}
                >
                  <Ionicons name={f.icon} size={18} color={isDark ? '#6EE7B7' : '#047857'} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.guideFeatureTitle, { color: theme.text }]}>{f.title}</Text>
                  <Text style={[styles.guideFeatureDesc, { color: theme.muted }]}>{f.desc}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.muted} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={[styles.guideFoot, { borderTopColor: theme.border }]}>
            {canRestoreStudent ? (
              <TouchableOpacity
                onPress={() => {
                  ob.restoreMissionCard();
                  navigateSafe('MainTabs', { screen: 'Beranda' });
                }}
                style={[styles.restoreBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
              >
                <Ionicons name="checkbox-outline" size={15} color={theme.text} />
                <Text style={[styles.restoreBtnTxt, { color: theme.text }]} numberOfLines={1}>
                  Tampilkan Misi Pemula
                </Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
            <TouchableOpacity
              onPress={ob.closeGuideModal}
              style={[styles.primaryBtn, { backgroundColor: '#059669', paddingHorizontal: 18 }]}
            >
              <Text style={styles.primaryBtnTxt}>Siap Mendaki!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  setupCard: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '92%',
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    overflow: 'hidden',
  },
  closeCircleBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setupHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  waveStage: {
    width: 78,
    height: 112,
    position: 'relative',
    flexShrink: 0,
  },
  waveImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 78,
    height: 112,
  },
  speechBubble: {
    flex: 1,
    minWidth: 0,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
  },
  speechKicker: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  speechTxt: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  setupQuestion: {
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 24,
  },
  setupHint: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 3,
    lineHeight: 18,
  },
  gradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 62,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 15,
    borderWidth: 1,
  },
  gradeIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  gradeSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
    lineHeight: 16,
  },
  classCodeLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    marginTop: 12,
  },
  classCodeLinkTxt: {
    fontSize: 13,
    fontWeight: '800',
  },

  // Mission Card
  missionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  missionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  missionTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  missionTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    flexShrink: 1,
  },
  missionPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  missionPillTxt: {
    fontSize: 11,
    fontWeight: '900',
  },
  missionSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    lineHeight: 17,
  },
  missionDismissBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  missionDismissTxt: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  progTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 10,
  },
  progFill: {
    height: '100%',
    borderRadius: 999,
  },
  missionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  missionCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  missionRowTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  missionRowSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
    lineHeight: 15.5,
  },
  missionRowCta: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    flexShrink: 0,
  },
  missionRowCtaTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  celebrateBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
  celebrateTxt: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
  },

  // Teacher Quickstart Card (Premium SaaS)
  tobCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  tobAccentRow: {
    flexDirection: 'row',
    height: 4,
    width: '100%',
  },
  tobAccentLeft: {
    flex: 7,
  },
  tobAccentRight: {
    flex: 3,
  },
  tobBody: {
    padding: 15,
  },
  tobHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  tobEmblem: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tobBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  tobPortalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  tobPortalBadgeTxt: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  tobProgPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  tobProgPillTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  tobTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    lineHeight: 22,
  },
  tobSub: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 3,
    lineHeight: 18,
  },
  tobCtrlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  tobCtrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  tobCtrlTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
  tobReadyCloseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  tobReadyCloseTxt: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  tobStepRow: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  tobStepTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tobStepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  tobStepNumTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  tobStepTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 19,
  },
  tobDoneTag: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  tobStepDesc: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    lineHeight: 17,
  },
  tobStepActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tobInviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    flexGrow: 1,
  },
  tobInviteTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  tobActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    flexGrow: 1,
  },
  tobActionTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Adaptive Guide Modal
  guideModalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '88%',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  guideHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  guideKicker: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  guideTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    marginTop: 2,
  },
  iconCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  scenarioBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 8,
  },
  scenarioTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  scenarioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  scenarioNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  scenarioNumTxt: {
    fontSize: 11,
    fontWeight: '900',
  },
  scenarioTxt: {
    flex: 1,
    minWidth: 0,
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  scenarioInviteBox: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  scenarioCodeTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  sectionMicro: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  guideFeatureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  guideFeatureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  guideFeatureTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  guideFeatureDesc: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
    lineHeight: 16,
  },
  guideFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    flexShrink: 1,
  },
  restoreBtnTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  primaryBtnTxt: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
