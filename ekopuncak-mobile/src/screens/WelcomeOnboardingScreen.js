import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../theme/colors';
import { T } from '../i18n/LiveTranslatorContext';
import MountainSvgHero from '../components/MountainSvgHero';
import BrandLogo from '../components/BrandLogo';
import TactileButton from '../components/TactileButton';
import { RakaMascot } from '../components/OnboardingVisuals';

export const ONBOARDING_DRAFT_KEY = '@ekopuncak_onboarding_draft';

const TRACK_OPTIONS = [
  {
    id: 'kelas10',
    grade: 10,
    chaptersCount: 12,
    icon: 'book-outline',
    posRange: 'Pos 1 – Puncak 12',
    startPos: 1,
    endPos: 12,
    title: 'Kelas 10 — Gunung Mikro & Pasar',
    sub: '12 Bab · Kelangkaan, Permintaan & Penawaran, Elastisitas, Struktur Pasar',
    shortLabel: 'Kelas 10 · 12 Bab (Pos 1–12)',
    compactLabel: 'Kelas 10',
    iconColor: '#0284C7',
    iconBg: '#E0F2FE',
  },
  {
    id: 'kelas11',
    grade: 11,
    chaptersCount: 10,
    icon: 'business-outline',
    posRange: 'Pos 13 – Puncak 22',
    startPos: 13,
    endPos: 22,
    title: 'Kelas 11 — Gunung Makro & APBN',
    sub: '10 Bab · Pendapatan Nasional, Inflasi, Kebijakan Fiskal & Moneter',
    shortLabel: 'Kelas 11 · 10 Bab (Pos 13–22)',
    compactLabel: 'Kelas 11',
    iconColor: '#4F46E5',
    iconBg: '#EEF2FF',
  },
  {
    id: 'kelas12',
    grade: 12,
    chaptersCount: 9,
    icon: 'scale-outline',
    posRange: 'Pos 23 – Puncak 31',
    startPos: 23,
    endPos: 31,
    title: 'Kelas 12 — Puncak Akuntansi & Ekonomi Digital',
    sub: '9 Bab · Siklus Akuntansi Jasa & Dagang, Neraca Saldo, Ekonomi Digital',
    shortLabel: 'Kelas 12 · 9 Bab (Pos 23–31)',
    compactLabel: 'Kelas 12',
    iconColor: '#059669',
    iconBg: '#DCFCE7',
  },
  {
    id: 'utbk',
    grade: 12,
    chaptersCount: 31,
    icon: 'ribbon-outline',
    posRange: 'Pos 1 – Puncak 31 (Lintas Fase)',
    startPos: 1,
    endPos: 31,
    title: 'Ekspedisi Lengkap (Persiapan TKA / UTBK-SNBT)',
    sub: '31 Bab Lintas Fase E–F · Penguatan soal HOTS Mikro, Makro, dan Akuntansi',
    shortLabel: 'Lintas Fase / UTBK · 31 Bab',
    compactLabel: 'Lintas Fase (TKA/UTBK)',
    iconColor: '#D97706',
    iconBg: '#FEF3C7',
  },
];

const LEVEL_OPTIONS = [
  {
    id: 'dasar',
    icon: 'compass-outline',
    iconBg: '#E0F2FE',
    iconColor: '#0284C7',
    title: 'Baru Mulai dari Dasar',
    sub: 'Butuh penjelasan konsep pelan-pelan dari awal',
    badgeText: 'Fondasi Dasar',
    diagnosisTitle: 'Bangun Fondasi Konsep Bertahap',
    recommendedStrategy:
      'Mulai dari Video Konsep & Modul PDF tiap Bab sebelum masuk Kuis Pos agar dasar teorimu kuat tanpa terburu-buru.',
    steps: [
      'Tonton Video Konsep singkat pada setiap Bab terlebih dahulu',
      'Pelajari ringkasan inti & contoh soal di Modul PDF sebelum kuis',
      'Lanjut taklukkan Kuis Pos bertahap dengan target lulus ≥ 80%',
    ],
  },
  {
    id: 'kurva',
    icon: 'calculator-outline',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    title: 'Paham Teori, Bingung Hitungan & Kurva',
    sub: 'Mau fokus latihan rumus, grafik pasar & jurnal',
    badgeText: 'Fokus Praktik & Rumus',
    diagnosisTitle: 'Penguatan Hitungan, Kurva & Jurnal',
    recommendedStrategy:
      'Fokus latihan bertahap di Kalkulator Ekonomi, bedah rumus/jurnal bersama EkoTutor AI, lalu uji di Bank Soal HOTS.',
    steps: [
      'Latih elastisitas, PDB, APBN & HPP lewat Kalkulator Ekonomi',
      'Bedah langkah rumus & jurnal akuntansi bersama EkoTutor AI',
      'Uji ketepatan hitungan secara rutin di Bank Soal HOTS',
    ],
  },
  {
    id: 'lancar',
    icon: 'book-outline',
    iconBg: '#EDE9FE',
    iconColor: '#6D28D9',
    title: 'Cukup Lancar di Kelas',
    sub: 'Ingin mengasah konsistensi & kesiapan ulangan',
    badgeText: 'Fokus Konsistensi',
    diagnosisTitle: 'Jaga Ritme Streak & Akurasi Pos',
    recommendedStrategy:
      'Jaga konsistensi streak harian, taklukkan Pos Naik Gunung target ≥ 80%, dan kejar latihan HOTS rutin.',
    steps: [
      'Pertahankan streak harian tanpa putus lewat target XP rutin',
      'Selesaikan Pos Naik Gunung dengan target akurasi ≥ 80%',
      'Perdalam ketajaman analisis soal lewat latihan Bank Soal HOTS',
    ],
  },
  {
    id: 'puncak',
    icon: 'flame-outline',
    iconBg: '#DCFCE7',
    iconColor: '#059669',
    title: 'Siap Kejar Skor Puncak',
    sub: 'Langsung tantang diri lewat kuis HOTS & Liga Zamrud',
    badgeText: 'Akselerasi Puncak',
    diagnosisTitle: 'Mode Tantangan HOTS & Podium Liga',
    recommendedStrategy:
      'Langsung terjun ke Bank Soal HOTS, Speedrun Puncak Gunung, dan bersaing di Liga Nasional.',
    steps: [
      'Langsung kerjakan paket Bank Soal HOTS Menengah & Ekstrem',
      'Uji kecepatan berpikir di Speedrun & Boss Battle Gunung',
      'Kejar promosi cepat menuju Liga Emas, Safir, dan Liga Zamrud',
    ],
  },
];

const MOTIVATION_OPTIONS = [
  {
    id: 'rapor',
    icon: 'ribbon-outline',
    iconBg: '#DCFCE7',
    iconColor: '#15803D',
    short: 'Nilai Rapor & Ujian',
    label: 'Mendongkrak Nilai Rapor & Ujian Sekolah',
    recommendedFeature: 'Video Kurikulum, Modul PDF & Kuis Bab Terstruktur',
  },
  {
    id: 'rumus',
    icon: 'calculator-outline',
    iconBg: '#E0F2FE',
    iconColor: '#0369A1',
    short: 'Rumus, Kurva & Akuntansi',
    label: 'Menaklukkan Rumus Hitungan, Kurva & Siklus Akuntansi',
    recommendedFeature: 'Kalkulator Ekonomi & Bedah Langkah EkoTutor AI',
  },
  {
    id: 'utbk',
    icon: 'school-outline',
    iconBg: '#EDE9FE',
    iconColor: '#6D28D9',
    short: 'TKA & UTBK-SNBT',
    label: 'Persiapan Lolos TKA & UTBK-SNBT ke PTN Impian',
    recommendedFeature: 'Bank Soal HOTS (1.520 Soal) & Simulasi Tryout',
  },
  {
    id: 'liga',
    icon: 'trophy-outline',
    iconBg: '#FEF3C7',
    iconColor: '#B45309',
    short: 'Liga & Study Room',
    label: 'Berkompetisi di Liga Nasional & Belajar Bareng di Study Room',
    recommendedFeature: 'Liga Nasional Angkatan & Study Room Real-Time',
  },
  {
    id: 'dunia_nyata',
    icon: 'cash-outline',
    iconBg: '#FCE7F3',
    iconColor: '#BE185D',
    short: 'Ekonomi Dunia Nyata',
    label: 'Memahami Cara Kerja Uang, Pasar & Ekonomi Dunia Nyata',
    recommendedFeature: 'Studi Kasus Aktual & Analisis Kurva Pasar',
  },
];

const RITME_OPTIONS = [
  {
    minutes: 5,
    xp: 100,
    icon: 'leaf-outline',
    iconBg: '#DCFCE7',
    iconColor: '#059669',
    timeLabel: '5 mnt / hari',
    tagLabel: 'Santai',
    sub: 'Cukup untuk menjaga nyala api streak setiap hari',
  },
  {
    minutes: 15,
    xp: 200,
    icon: 'flame-outline',
    iconBg: '#FFEDD5',
    iconColor: '#EA580C',
    timeLabel: '15 mnt / hari',
    tagLabel: 'Rutin (Disarankan)',
    sub: 'Ritme ideal menamatkan 1 bab + kuis pos gunung',
  },
  {
    minutes: 25,
    xp: 300,
    icon: 'flash-outline',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    timeLabel: '25 mnt / hari',
    tagLabel: 'Serius',
    sub: 'Percepatan naik kelas & kejar podium Liga Emas',
  },
  {
    minutes: 45,
    xp: 500,
    icon: 'rocket-outline',
    iconBg: '#EEF2FF',
    iconColor: '#4F46E5',
    timeLabel: '45 mnt / hari',
    tagLabel: 'Ambis Puncak',
    sub: 'Latihan intensif siap TKA / UTBK-SNBT & Liga Zamrud',
  },
];

/* Pertanyaan 5/5: Gaya Belajar Favorit */
const LEARNING_STYLE_OPTIONS = [
  {
    id: 'visual_video',
    icon: 'play-circle-outline',
    iconBg: '#E0F2FE',
    iconColor: '#0284C7',
    title: 'Visual & Konsep Runtut',
    sub: 'Paling cepat paham lewat video penjelasan & rangkuman modul PDF.',
    badgeText: 'Tipe Visual & Terstruktur',
    primaryFeature: 'Ruang Video Konsep & Modul PDF Kurikulum',
    openingRecommendation:
      'Mulai dari menonton Video Konsep Bab 1 dan unduh Modul PDF & Cheatsheet rumus sebelum menaklukkan Pos Gunung pertamamu.',
    featurePills: ['Video Konsep HD', 'Modul PDF & Cheatsheet', 'Catatan Pribadi Video'],
  },
  {
    id: 'practice_hots',
    icon: 'flash-outline',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    title: 'Langsung Praktik & Uji Nyali',
    sub: 'Lebih suka langsung kerjakan Bank Soal HOTS & speedrun Naik Gunung.',
    badgeText: 'Tipe Praktisi & Penakluk Soal',
    primaryFeature: 'Bank Soal HOTS & Ekspedisi Pos Gunung',
    openingRecommendation:
      'Langsung mulai dari Bank Soal HOTS dan Kuis Pos 1 Naik Gunung untuk menguji ketajaman analisis serta mencetak rekor Speedrun!',
    featurePills: ['Bank Soal HOTS (1.520 Soal)', 'Pos Naik Gunung', 'Speedrun & Boss Battle'],
  },
  {
    id: 'interactive_ai',
    icon: 'chatbubbles-outline',
    iconBg: '#DCFCE7',
    iconColor: '#059669',
    title: 'Diskusi & Bedah Rumus',
    sub: 'Suka tanya jawab pelan-pelan bareng EkoTutor AI & cek hitungan pakai kalkulator.',
    badgeText: 'Tipe Diskusi & Analitis',
    primaryFeature: 'EkoTutor AI & Kalkulator Ekonomi Interaktif',
    openingRecommendation:
      'Mulai dengan berdiskusi bareng EkoTutor AI untuk membedah konsep/rumus langkah demi langkah dan simulasikan angka di Kalkulator Ekonomi.',
    featurePills: ['Chat EkoTutor AI', 'Pembuat Kuis AI HOTS', 'Kalkulator Ekonomi'],
  },
  {
    id: 'social_league',
    icon: 'trophy-outline',
    iconBg: '#EDE9FE',
    iconColor: '#6D28D9',
    title: 'Fokus Bareng & Kompetitif',
    sub: 'Makin semangat belajar lewat timer Study Room & kejar peringkat Liga.',
    badgeText: 'Tipe Kolaboratif & Kompetitif',
    primaryFeature: 'Study Room Real-Time & Liga Nasional 5 Kasta',
    openingRecommendation:
      'Mulai dengan masuk ke Study Room angkatanmu untuk fokus bareng lewat Timer & Quiz Battle, sambil mengejar promosi cepat ke Liga Perak!',
    featurePills: ['Study Room & Quiz Battle', 'Liga Nasional Angkatan', 'Misi Harian & 24 Lencana'],
  },
];

/* Pertanyaan 6/6: Peran Pendaftar (Siswa SMA vs Guru Ekonomi) */
const ACCOUNT_ROLE_OPTIONS = [
  {
    id: 'student',
    icon: 'school-outline',
    iconBg: '#DCFCE7',
    iconColor: '#059669',
    title: 'Saya Siswa SMA',
    sub: 'Belajar Ekonomi interaktif, naik gunung 10 level, latihan Bank Soal HOTS, dan bersaing di Liga.',
    tag: 'Akun Pendaki',
  },
  {
    id: 'teacher',
    icon: 'briefcase-outline',
    iconBg: '#EFF6FF',
    iconColor: '#2563EB',
    title: 'Saya Guru Ekonomi',
    sub: 'Kelola rombel & kode kelas 6 digit, buat tugas HOTS, pantau progres & peta kelemahan siswa.',
    tag: 'Portal Guru · NUPTK',
  },
];

/* Progress bar HANYA untuk 6 Pertanyaan nyata (1/6 s/d 6/6) */
const QUESTION_PROGRESS = {
  '0': 0,
  '1A': 0.06,
  '1B': 0.11,
  '2': 1 / 6,
  '3': 2 / 6,
  '4': 3 / 6,
  '5': 4 / 6,
  '6': 5 / 6,
  '7': 1.0,
};

function formatNumberID(num) {
  return String(Math.max(0, Math.round(Number(num) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function buildPersonalAnalysis({ trackObj, levelObj, selectedGoalIds, ritmeObj, styleObj }) {
  const chaptersCount = Number(trackObj?.chaptersCount) || 10;
  const dailyXp = Number(ritmeObj?.xp) || 200;
  const dailyMinutes = Number(ritmeObj?.minutes) || 15;
  const weeklyXp = dailyXp * 7;
  const daysToSilver = Math.max(1, Math.ceil(500 / dailyXp));
  const daysToGold = Math.max(1, Math.ceil(1500 / dailyXp));
  const weeklyMinutes = dailyMinutes * 7;
  // Estimasi rata-rata 45 menit untuk menuntaskan 1 Bab (Video Konsep + Modul PDF + Kuis Pos)
  const estimatedWeeks = Math.max(1, Math.ceil((chaptersCount * 45) / Math.max(1, weeklyMinutes)));
  const week1LeagueLabel =
    weeklyXp >= 1500
      ? 'Tembus Liga Emas'
      : weeklyXp >= 500
      ? 'Tembus Liga Perak'
      : 'Naik Level Cepat';

  const checkedGoals = MOTIVATION_OPTIONS.filter((m) =>
    Array.isArray(selectedGoalIds) && selectedGoalIds.includes(m.id)
  );
  const safeLevel = levelObj || LEVEL_OPTIONS[1];
  const safeStyle = styleObj || LEARNING_STYLE_OPTIONS[0];

  const rakaSummary = `Rute ekspedisimu sudah siap! Dengan ritme ${dailyMinutes} mnt/hari (${dailyXp} XP) di jalur ${trackObj.compactLabel} (${chaptersCount} Bab), level "${safeLevel.title}", serta gaya "${safeStyle.title}", kamu diproyeksikan tuntas dalam ±${estimatedWeeks} minggu dan menembus Liga Perak dalam ${daysToSilver} hari!`;

  return {
    chaptersCount,
    dailyXp,
    dailyMinutes,
    weeklyXp,
    daysToSilver,
    daysToGold,
    estimatedWeeks,
    week1LeagueLabel,
    checkedGoals,
    safeLevel,
    safeStyle,
    rakaSummary,
  };
}

/**
 * Kartu pilihan seragam di seluruh Pertanyaan 1/5 s/d 5/5:
 * - TIDAK dipilih: backgroundColor '#FFFFFF', borderWidth 1.5, borderColor '#E2E8F0'
 * - DIPILIH:       backgroundColor '#ECFDF5', borderWidth 2,   borderColor '#10B981'
 * Tanpa border hitam/gelap maupun borderBottomWidth kondisional yang menyangkut.
 */
function BouncyOptionCard({ selected, onPress, children, style }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      speed: 32,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      speed: 26,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.optionCard,
          selected ? styles.optionCardSelected : styles.optionCardUnselected,
          style,
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export default function WelcomeOnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomDockPad = Math.max(insets.bottom, 16);

  /**
   * Stages:
   * - '0': Welcome
   * - '1A', '1B': Intro Maskot Raka
   * - '2': Pertanyaan 1/5 (Jalur & Kelas)
   * - '3': Pertanyaan 2/5 (Tingkat Pemahaman)
   * - '4': Pertanyaan 3/5 (Target Utama - Multi-select)
   * - '5': Pertanyaan 4/5 (Target Waktu & Komitmen XP)
   * - '6': Pertanyaan 5/5 (Gaya Belajar Favorit)
   * - 'analyzing': Transisi ~1,2 detik menyusun analisis
   * - 'analysis': Layar Analisis Personal Terpisah (view = 'analysis')
   */
  const [stage, setStage] = useState('0');
  const [selectedTrack, setSelectedTrack] = useState('kelas11');
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedMotivations, setSelectedMotivations] = useState([]);
  const [selectedXP, setSelectedXP] = useState(200);
  const [selectedLearningStyle, setSelectedLearningStyle] = useState(null);
  const [selectedAccountRole, setSelectedAccountRole] = useState(null);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const analyzeAnim = useRef(new Animated.Value(0)).current;
  const stageSlide = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);
  const analyzeTimerRef = useRef(null);

  const triggerHaptic = (type = 'selection') => {
    try {
      if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else Haptics.selectionAsync();
    } catch (e) {}
  };

  /* Pulihkan draft onboarding sebelumnya jika pengguna menekan tombol kembali */
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(ONBOARDING_DRAFT_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return;
        if (parsed.selectedTrack && TRACK_OPTIONS.some((t) => t.id === parsed.selectedTrack)) {
          setSelectedTrack(parsed.selectedTrack);
        }
        if (parsed.proficiencyLevel && LEVEL_OPTIONS.some((l) => l.id === parsed.proficiencyLevel)) {
          setSelectedLevel(parsed.proficiencyLevel);
        }
        if (Array.isArray(parsed.learningGoals) && parsed.learningGoals.length > 0) {
          const validIds = parsed.learningGoals.filter((id) =>
            MOTIVATION_OPTIONS.some((m) => m.id === id)
          );
          if (validIds.length > 0) setSelectedMotivations(validIds);
        }
        if (parsed.dailyXpTarget && RITME_OPTIONS.some((r) => r.xp === Number(parsed.dailyXpTarget))) {
          setSelectedXP(Number(parsed.dailyXpTarget));
        }
        if (
          parsed.learningStyle &&
          LEARNING_STYLE_OPTIONS.some((s) => s.id === parsed.learningStyle)
        ) {
          setSelectedLearningStyle(parsed.learningStyle);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
      if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (QUESTION_PROGRESS[stage] !== undefined) {
      Animated.timing(progressAnim, {
        toValue: QUESTION_PROGRESS[stage],
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }

    /* Tanpa fade-to-0 opacity lambat agar kartu Pertanyaan 1/5–5/5 selalu langsung tajam */
    stageSlide.setValue(10);
    Animated.timing(stageSlide, {
      toValue: 0,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    scrollRef.current?.scrollTo?.({ y: 0, animated: false });
  }, [progressAnim, stage, stageSlide]);

  /* Transisi ~1,2 detik saat masuk tahap 'analyzing' menuju layar 'analysis' */
  useEffect(() => {
    if (stage !== 'analyzing') return undefined;
    analyzeAnim.setValue(0);
    Animated.timing(analyzeAnim, {
      toValue: 1,
      duration: 1150,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();

    analyzeTimerRef.current = setTimeout(() => {
      triggerHaptic('success');
      setStage('analysis');
    }, 1200);

    return () => {
      if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
    };
  }, [analyzeAnim, stage]);

  const activeTrackObj = useMemo(
    () => TRACK_OPTIONS.find((t) => t.id === selectedTrack) || TRACK_OPTIONS[1],
    [selectedTrack]
  );

  const activeLevelObj = useMemo(
    () => LEVEL_OPTIONS.find((l) => l.id === selectedLevel) || LEVEL_OPTIONS[1],
    [selectedLevel]
  );

  const activeRitmeObj = useMemo(
    () => RITME_OPTIONS.find((r) => r.xp === selectedXP) || RITME_OPTIONS[1],
    [selectedXP]
  );

  const activeStyleObj = useMemo(
    () =>
      LEARNING_STYLE_OPTIONS.find((s) => s.id === selectedLearningStyle) ||
      LEARNING_STYLE_OPTIONS[0],
    [selectedLearningStyle]
  );

  const analysis = useMemo(
    () =>
      buildPersonalAnalysis({
        trackObj: activeTrackObj,
        levelObj: activeLevelObj,
        selectedGoalIds: selectedMotivations,
        ritmeObj: activeRitmeObj,
        styleObj: activeStyleObj,
      }),
    [activeTrackObj, activeLevelObj, selectedMotivations, activeRitmeObj, activeStyleObj]
  );

  const buildOnboardingPayload = (isCompleted = false) => {
    const resolvedStyle =
      LEARNING_STYLE_OPTIONS.find((s) => s.id === selectedLearningStyle) || activeStyleObj;
    const resolvedLevel =
      LEVEL_OPTIONS.find((l) => l.id === selectedLevel) || activeLevelObj;
    return {
      selectedTrack: activeTrackObj.id,
      track: activeTrackObj.id,
      trackLabel: activeTrackObj.shortLabel,
      grade: activeTrackObj.grade,
      chaptersCount: activeTrackObj.chaptersCount,
      proficiencyLevel: selectedLevel || resolvedLevel.id,
      conceptLevel: selectedLevel || resolvedLevel.id,
      proficiencyLabel: resolvedLevel.title,
      learningGoals: [...selectedMotivations],
      motivations: [...selectedMotivations],
      learningGoalLabels: analysis.checkedGoals.map((g) => g.short),
      dailyMinutes: activeRitmeObj.minutes,
      dailyXpTarget: activeRitmeObj.xp,
      dailyTarget: activeRitmeObj.xp,
      learningStyle: selectedLearningStyle || resolvedStyle.id,
      learningStyleLabel: resolvedStyle.title,
      primaryFeatureRecommendation: resolvedStyle.primaryFeature,
      openingActionRecommendation: resolvedStyle.openingRecommendation,
      recommendedStrategy: analysis.safeLevel.recommendedStrategy,
      weeklyXpProjection: analysis.weeklyXp,
      estimatedWeeks: analysis.estimatedWeeks,
      daysToSilverLeague: analysis.daysToSilver,
      daysToGoldLeague: analysis.daysToGold,
      completedAt: isCompleted ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString(),
    };
  };

  /* Simpan otomatis ke AsyncStorage (@ekopuncak_onboarding_draft) dari Q1 sampai Layar Analisis */
  useEffect(() => {
    if (!['2', '3', '4', '5', '6', 'analysis'].includes(stage)) return;
    const draft = buildOnboardingPayload(stage === 'analysis');
    AsyncStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft)).catch(() => {});
  }, [stage, selectedTrack, selectedLevel, selectedMotivations, selectedXP, selectedLearningStyle]);

  const goStage = (nextStage, hapticType = 'medium') => {
    triggerHaptic(hapticType);
    setStage(nextStage);
  };

  const handleFinishRoleStep = () => {
    if (!selectedAccountRole) return;
    if (selectedAccountRole === 'teacher') {
      /* Abaikan preferensi siswa sebelumnya -> langsung arahkan ke Form Daftar Guru (NUPTK) */
      triggerHaptic('success');
      navigation.navigate('Auth', { mode: 'register', role: 'teacher' });
      return;
    }
    triggerHaptic('medium');
    const draft = buildOnboardingPayload(true);
    AsyncStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft)).catch(() => {});
    setStage('analyzing');
  };

  const handleBack = () => {
    triggerHaptic('selection');
    if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
    const prevMap = {
      '1A': '0',
      '1B': '1A',
      '2': '1B',
      '3': '2',
      '4': '3',
      '5': '4',
      '6': '5',
      '7': '6',
      analyzing: '7',
      analysis: '7',
    };
    if (prevMap[stage]) setStage(prevMap[stage]);
  };

  const toggleMotivation = (id) => {
    triggerHaptic('selection');
    setSelectedMotivations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  /* Jalur A: KHUSUS LOGIN SAJA (mode: 'login') */
  const goToLogin = () => {
    triggerHaptic('selection');
    navigation.navigate('Auth', { mode: 'login' });
  };

  /* Jalur B: KHUSUS DAFTAR AKUN SAJA (mode: 'register') + simpan draft Q1–Q5 permanen */
  const goToRegister = async () => {
    triggerHaptic('success');
    const finalDraft = buildOnboardingPayload(true);
    try {
      await AsyncStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(finalDraft));
    } catch (e) {}
    navigation.navigate('Auth', {
      mode: 'register',
      onboarding: finalDraft,
    });
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const analyzeFillWidth = analyzeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['8%', '100%'],
  });

  const stepNumMap = { '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };
  const currentStepNum = stepNumMap[stage] || 0;
  const view = stage === 'analysis' ? 'analysis' : 'questions';

  /* =====================================================================
     TAHAP 0: WELCOME SCREEN
     ===================================================================== */
  if (stage === '0') {
    return (
      <View style={styles.safe}>
        <Animated.View
          style={[
            styles.welcomeContainer,
            {
              paddingTop: topHeaderPad,
              transform: [{ translateY: stageSlide }],
            },
          ]}
        >
          <View style={styles.welcomeTopPill}>
            <T style={styles.welcomeTopPillText}>EKSPEDISI EKONOMI SMA · KELAS 10–12</T>
          </View>

          <View style={styles.welcomeHeroStage}>
            <MountainSvgHero height={175} />
            <View style={styles.welcomeMascotOverlay}>
              <RakaMascot mood="waving" size={118} />
            </View>
          </View>

          <View style={styles.welcomeCopy}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <BrandLogo size={42} />
              <T noTranslate style={styles.welcomeTitle}>EkoPuncak</T>
            </View>
            <T style={styles.welcomeSubtitle}>
              Taklukkan Ekonomi SMA Lewat Ekspedisi Puncak &amp; EkoTutor AI.
            </T>

            <View style={styles.welcomeFeatureChips}>
              <View style={styles.featureChip}>
                <T style={styles.featureChipText}>31 Pos Puncak</T>
              </View>
              <View style={styles.featureChip}>
                <T noTranslate style={styles.featureChipText}>EkoTutor AI</T>
              </View>
              <View style={styles.featureChip}>
                <T style={styles.featureChipText}>Liga Nasional</T>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.welcomeActions,
              { paddingBottom: Math.max(insets.bottom, 20) + 12 },
            ]}
          >
            <Pressable
              onPress={() => goStage('1A', 'medium')}
              style={({ pressed }) => [
                styles.welcomePrimaryBtn,
                pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
              ]}
            >
              <Ionicons name="compass" size={20} color="#FFFFFF" />
              <T style={styles.welcomePrimaryBtnText}>MULAI PENDAKIAN BARU</T>
            </Pressable>

            <Pressable
              onPress={goToLogin}
              style={({ pressed }) => [
                styles.welcomeSecondaryBtn,
                pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
              ]}
            >
              <T style={styles.welcomeSecondaryBtnText}>SUDAH PUNYA AKUN? MASUK</T>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    );
  }

  /* =====================================================================
     TAHAP 1A & 1B: INTRO MASKOT RAKA & SPEECH BUBBLE
     ===================================================================== */
  if (stage === '1A' || stage === '1B') {
    const is1B = stage === '1B';
    return (
      <View style={styles.safe}>
        <View style={[styles.headerBar, { paddingTop: topHeaderPad }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.75}>
            <Ionicons name="arrow-back" size={22} color="#475569" />
          </TouchableOpacity>
          <View style={styles.progressTrackWrap}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
          <T style={styles.stepPillText}>Mulai</T>
        </View>

        <Animated.View style={[styles.introCenter, { transform: [{ translateY: stageSlide }] }]}>
          <View style={styles.bigBubble}>
            <T style={styles.bigBubbleTitle}>
              {is1B
                ? 'Jawab 5 pertanyaan singkat ini dulu yuk, supaya jalur pendakian dan materi Ekonomimu pas dengan targetmu!'
                : 'Halo Calon Pendaki! Aku Raka, pemandu ekspedisi Ekonomimu di EkoPuncak!'}
            </T>
            <View style={styles.bubblePointerDown} />
          </View>

          <View style={{ marginTop: 18 }}>
            <RakaMascot mood={is1B ? 'excited' : 'waving'} size={156} />
          </View>

          <T style={styles.introHint}>
            {is1B
              ? 'Cuma butuh sekitar 30 detik untuk merancang rute pribadimu.'
              : 'Setiap langkah belajarmu akan diukur adil mulai dari 0 XP di Basecamp sesuai kelasmu.'}
          </T>
        </Animated.View>

        <View style={[styles.bottomDock, { paddingBottom: bottomDockPad }]}>
          <TactileButton
            title={is1B ? 'SIAP, MULAI!' : 'LANJUTKAN'}
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            onPress={() => goStage(is1B ? '2' : '1B', 'medium')}
          />
        </View>
      </View>
    );
  }

  /* =====================================================================
     TRANSISI ~1,2 DETIK SEBELUM MASUK LAYAR ANALISIS TERPISAH
     ===================================================================== */
  if (stage === 'analyzing') {
    return (
      <View style={styles.safe}>
        <View style={styles.analyzingContainer}>
          <View style={styles.analyzingIconRing}>
            <RakaMascot mood="excited" size={138} />
          </View>

          <View style={styles.analyzingBadge}>
            <Ionicons name="sparkles" size={14} color="#059669" />
            <Text style={styles.analyzingBadgeTxt}>MERANCANG RUTE EKSPEDISIMU</Text>
          </View>

          <Text style={styles.analyzingTitle}>
            Menyusun peta pendakian &amp; strategi belajarmu...
          </Text>
          <Text style={styles.analyzingSub}>
            Menggabungkan pilihan Kelas {activeTrackObj.grade}, target {activeRitmeObj.xp} XP/hari,
            dan gaya belajar {activeStyleObj.title}.
          </Text>

          <View style={styles.analyzingBarTrack}>
            <Animated.View style={[styles.analyzingBarFill, { width: analyzeFillWidth }]} />
          </View>
        </View>
      </View>
    );
  }

  /* =====================================================================
     PERTANYAAN 1/5 s/d 5/5 & LAYAR ANALISIS PERSONAL TERPISAH (view = 'analysis')
     ===================================================================== */
  const renderMascotSpeech = (text, mood = 'coach') => (
    <View style={styles.mascotSpeechRow}>
      <RakaMascot mood={mood} size={66} />
      <View style={styles.inlineBubbleWrap}>
        <View style={styles.inlineBubbleTail} />
        <View style={styles.inlineBubble}>
          <Text style={styles.inlineBubbleText}>{text}</Text>
        </View>
      </View>
    </View>
  );

  const canContinue =
    stage === '2'
      ? Boolean(selectedTrack)
      : stage === '3'
      ? Boolean(selectedLevel)
      : stage === '4'
      ? selectedMotivations.length > 0
      : stage === '5'
      ? Boolean(selectedXP)
      : stage === '6'
      ? Boolean(selectedLearningStyle)
      : stage === '7'
      ? Boolean(selectedAccountRole)
      : true;

  return (
    <View style={styles.safe}>
      {/* HEADER ATAS:
          - Saat view === 'analysis': TANPA progress bar 5/5 & TANPA label Pertanyaan -> Tampilkan ← + badge HASIL ANALISIS RUTE
          - Saat Pertanyaan 1/5..5/5: Tampilkan ← + progress bar 1/5..5/5 + label Pertanyaan X/5 */}
      {view === 'analysis' ? (
        <View style={[styles.headerBar, styles.analysisHeaderBar, { paddingTop: topHeaderPad }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.75}>
            <Ionicons name="arrow-back" size={22} color="#475569" />
          </TouchableOpacity>

          <View style={styles.analysisHeaderBadge}>
            <Ionicons name="sparkles" size={14} color="#059669" />
            <Text style={styles.analysisHeaderBadgeText}>HASIL ANALISIS RUTE</Text>
          </View>

          <View style={{ width: 38 }} />
        </View>
      ) : (
        <View style={[styles.headerBar, { paddingTop: topHeaderPad }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.75}>
            <Ionicons name="arrow-back" size={22} color="#475569" />
          </TouchableOpacity>

          <View style={styles.progressTrackWrap}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          <Text style={styles.stepPillText}>Pertanyaan {currentStepNum}/6</Text>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ transform: [{ translateY: stageSlide }] }}>
          {/* ---------- PERTANYAAN 1/5: JALUR KURIKULUM & KELAS ---------- */}
          {stage === '2' && (
            <View>
              {renderMascotSpeech('Jalur gunung Ekonomi mana yang ingin kamu taklukkan lebih dulu?')}
              <View style={styles.cardsStack}>
                {TRACK_OPTIONS.map((opt) => {
                  const active = selectedTrack === opt.id;
                  return (
                    <BouncyOptionCard
                      key={opt.id}
                      selected={active}
                      onPress={() => {
                        triggerHaptic('selection');
                        setSelectedTrack(opt.id);
                      }}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={22} color={opt.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T style={styles.optionTitle}>{opt.title}</T>
                        <T style={styles.optionSub}>{opt.sub}</T>
                      </View>
                      <View
                        style={[
                          styles.radioCircle,
                          active ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- PERTANYAAN 2/5: TINGKAT PEMAHAMAN (4 IKON VEKTOR BERBEDA) ---------- */}
          {stage === '3' && (
            <View>
              {renderMascotSpeech(
                'Sejauh mana pemahamanmu tentang materi Ekonomi & Akuntansi saat ini?'
              )}
              <View style={styles.cardsStack}>
                {LEVEL_OPTIONS.map((opt) => {
                  const active = selectedLevel === opt.id;
                  return (
                    <BouncyOptionCard
                      key={opt.id}
                      selected={active}
                      onPress={() => {
                        triggerHaptic('selection');
                        setSelectedLevel(opt.id);
                      }}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={23} color={opt.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.optionTitle}>{opt.title}</Text>
                        <Text style={styles.optionSub}>{opt.sub}</Text>
                      </View>
                      <View
                        style={[
                          styles.radioCircle,
                          active ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- PERTANYAAN 3/5: TARGET UTAMA (MULTI-SELECT SERAGAM) ---------- */}
          {stage === '4' && (
            <View>
              {renderMascotSpeech(
                'Apa target utamamu belajar di EkoPuncak? (Boleh pilih lebih dari satu)'
              )}
              <View style={styles.cardsStack}>
                {MOTIVATION_OPTIONS.map((opt) => {
                  const checked = selectedMotivations.includes(opt.id);
                  return (
                    <BouncyOptionCard
                      key={opt.id}
                      selected={checked}
                      onPress={() => toggleMotivation(opt.id)}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={22} color={opt.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.optionTitle}>{opt.label}</Text>
                      </View>
                      <View
                        style={[
                          styles.checkSquare,
                          checked ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {checked && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- PERTANYAAN 4/5: TARGET WAKTU & KOMITMEN XP ---------- */}
          {stage === '5' && (
            <View>
              {renderMascotSpeech(
                'Konsistensi adalah kunci menuju Puncak! Ayo atur ritme pendakian harianmu.',
                'excited'
              )}
              <Text style={styles.sectionPrompt}>Pilih target waktu &amp; komitmen XP harian:</Text>
              <View style={styles.cardsStack}>
                {RITME_OPTIONS.map((opt) => {
                  const active = selectedXP === opt.xp;
                  return (
                    <BouncyOptionCard
                      key={opt.xp}
                      selected={active}
                      onPress={() => {
                        triggerHaptic('selection');
                        setSelectedXP(opt.xp);
                      }}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={22} color={opt.iconColor} />
                      </View>

                      <View style={{ flex: 1 }}>
                        <View style={styles.ritmeTitleRow}>
                          <T style={styles.optionTitle}>{opt.timeLabel}</T>
                          <View
                            style={[
                              styles.ritmePillBadge,
                              active ? styles.ritmePillSelected : styles.ritmePillUnselected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.ritmePillText,
                                active
                                  ? styles.ritmePillTextSelected
                                  : styles.ritmePillTextUnselected,
                              ]}
                            >
                              {opt.tagLabel}
                            </Text>
                          </View>
                        </View>
                        <T style={styles.optionSub}>{opt.sub}</T>
                        <Text
                          style={[
                            styles.ritmeXpLine,
                            { color: active ? '#059669' : '#4F46E5' },
                          ]}
                        >
                          Target harian: +{opt.xp} XP / hari
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.radioCircle,
                          active ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- PERTANYAAN 5/5: GAYA BELAJAR FAVORIT (SINGLE-SELECT) ---------- */}
          {stage === '6' && (
            <View>
              {renderMascotSpeech(
                'Bagaimana gaya belajar Ekonomi yang paling cocok buat kamu?',
                'coach'
              )}
              <View style={styles.cardsStack}>
                {LEARNING_STYLE_OPTIONS.map((opt) => {
                  const active = selectedLearningStyle === opt.id;
                  return (
                    <BouncyOptionCard
                      key={opt.id}
                      selected={active}
                      onPress={() => {
                        triggerHaptic('selection');
                        setSelectedLearningStyle(opt.id);
                      }}
                    >
                      <View style={[styles.iconBadge, { backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={23} color={opt.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.optionTitle}>{opt.title}</Text>
                        <Text style={styles.optionSub}>{opt.sub}</Text>
                      </View>
                      <View
                        style={[
                          styles.radioCircle,
                          active ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- PERTANYAAN 6/6: PERAN PENDAFTAR (SISWA SMA vs GURU EKONOMI) ---------- */}
          {stage === '7' && (
            <View>
              {renderMascotSpeech(
                'Apakah Anda mendaftar sebagai Siswa atau Guru?',
                'waving'
              )}
              <View style={styles.cardsStack}>
                {ACCOUNT_ROLE_OPTIONS.map((opt) => {
                  const active = selectedAccountRole === opt.id;
                  return (
                    <BouncyOptionCard
                      key={opt.id}
                      selected={active}
                      onPress={() => {
                        triggerHaptic('selection');
                        setSelectedAccountRole(opt.id);
                      }}
                      style={{ paddingVertical: 18 }}
                    >
                      <View style={[styles.iconBadge, { width: 52, height: 52, borderRadius: 16, backgroundColor: opt.iconBg }]}>
                        <Ionicons name={opt.icon} size={26} color={opt.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <Text style={[styles.optionTitle, { fontSize: 16 }]}>{opt.title}</Text>
                          <View style={{ backgroundColor: opt.iconBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 }}>
                            <Text style={{ fontSize: 10.5, fontWeight: '800', color: opt.iconColor }}>{opt.tag}</Text>
                          </View>
                        </View>
                        <Text style={[styles.optionSub, { marginTop: 4 }]}>{opt.sub}</Text>
                      </View>
                      <View
                        style={[
                          styles.radioCircle,
                          active ? styles.indicatorSelected : styles.indicatorUnselected,
                        ]}
                      >
                        {active && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </BouncyOptionCard>
                  );
                })}
              </View>
            </View>
          )}

          {/* ---------- LAYAR ANALISIS PERSONAL TERPISAH (view === 'analysis') ---------- */}
          {view === 'analysis' && (
            <View style={styles.analysisStack}>
              {/* 1. Header Maskot Raka + Ringkasan Personal Dinamis (Q1–Q5) */}
              {renderMascotSpeech(analysis.rakaSummary, 'celebrate')}

              {/* 2. Kartu Proyeksi Pencapaian (Dinamis dari Q1 & Q4) */}
              <View style={styles.analysisCard}>
                <View style={styles.analysisCardHead}>
                  <View style={styles.analysisHeadBadge}>
                    <Ionicons name="analytics-outline" size={14} color="#059669" />
                    <Text style={styles.analysisHeadBadgeTxt}>PROYEKSI EKSPEDISI PERSONAL</Text>
                  </View>
                  <Text style={styles.analysisTrackChip}>{activeTrackObj.compactLabel}</Text>
                </View>

                <Text style={styles.analysisCardTitle}>
                  Rencana {analysis.chaptersCount} Bab · {analysis.dailyMinutes} mnt/hari
                </Text>

                {/* 3 Metrik Utama */}
                <View style={styles.metricsRow}>
                  <View style={[styles.metricTile, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                    <Ionicons name="flash" size={16} color="#059669" />
                    <Text style={[styles.metricValue, { color: '#047857' }]}>
                      +{formatNumberID(analysis.weeklyXp)}
                    </Text>
                    <Text style={styles.metricLabel}>XP / Minggu</Text>
                    <Text style={styles.metricTiny}>{analysis.dailyXp} XP × 7 hari</Text>
                  </View>

                  <View style={[styles.metricTile, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}>
                    <Ionicons name="trophy" size={16} color="#4F46E5" />
                    <Text style={[styles.metricValue, { color: '#4338CA' }]}>
                      ±{analysis.daysToSilver} Hari
                    </Text>
                    <Text style={styles.metricLabel}>Liga Perak</Text>
                    <Text style={styles.metricTiny}>Emas ±{analysis.daysToGold} hari</Text>
                  </View>

                  <View style={[styles.metricTile, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                    <Ionicons name="flag" size={16} color="#D97706" />
                    <Text style={[styles.metricValue, { color: '#B45309' }]}>
                      ±{analysis.estimatedWeeks} Mgg
                    </Text>
                    <Text style={styles.metricLabel}>Tuntas Bab</Text>
                    <Text style={styles.metricTiny}>{analysis.chaptersCount} Bab penuh</Text>
                  </View>
                </View>

                {/* Timeline Langkah Progres (Start 0 XP -> Minggu 1 -> Target Puncak) */}
                <View style={styles.milestoneBox}>
                  <Text style={styles.milestoneHeading}>Peta Milestone Pencapaianmu</Text>
                  <View style={styles.milestoneTrackLineWrap}>
                    <View style={styles.milestoneLineBg} />
                    <View style={styles.milestoneLineFill} />
                    <View style={styles.milestoneNodesRow}>
                      <View style={styles.milestoneCol}>
                        <View style={[styles.milestoneDot, { backgroundColor: '#10B981', borderColor: '#ECFDF5' }]}>
                          <Ionicons name="play" size={10} color="#FFFFFF" />
                        </View>
                        <Text style={styles.milestoneStepTitle}>Start</Text>
                        <Text style={styles.milestoneStepSub}>0 XP · Perunggu</Text>
                      </View>

                      <View style={styles.milestoneCol}>
                        <View style={[styles.milestoneDot, { backgroundColor: '#0EA5E9', borderColor: '#E0F2FE' }]}>
                          <Ionicons name="trending-up" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.milestoneStepTitle}>Minggu 1</Text>
                        <Text style={styles.milestoneStepSub}>
                          +{formatNumberID(analysis.weeklyXp)} XP
                        </Text>
                        <Text style={styles.milestoneStepTiny}>{analysis.week1LeagueLabel}</Text>
                      </View>

                      <View style={styles.milestoneCol}>
                        <View style={[styles.milestoneDot, { backgroundColor: '#6366F1', borderColor: '#EEF2FF' }]}>
                          <Ionicons name="ribbon" size={11} color="#FFFFFF" />
                        </View>
                        <Text style={styles.milestoneStepTitle}>Target Puncak</Text>
                        <Text style={styles.milestoneStepSub}>
                          Tuntas {analysis.chaptersCount} Bab
                        </Text>
                        <Text style={styles.milestoneStepTiny}>±{analysis.estimatedWeeks} minggu</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.zeroHonestBar}>
                    <Ionicons name="shield-checkmark" size={15} color="#059669" />
                    <Text style={styles.zeroHonestTxt}>
                      Dimulai bersih dari 0 XP ({activeTrackObj.posRange}) · Target kelulusan Pos ≥ 80%
                    </Text>
                  </View>
                </View>
              </View>

              {/* 3. Kartu Rekomendasi Fitur Andalan Pembuka (Dari Q5 — Gaya Belajar Favorit) */}
              <View style={styles.analysisCard}>
                <View style={styles.analysisCardHead}>
                  <View
                    style={[
                      styles.analysisHeadBadge,
                      { backgroundColor: analysis.safeStyle.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={analysis.safeStyle.icon}
                      size={14}
                      color={analysis.safeStyle.iconColor}
                    />
                    <Text
                      style={[
                        styles.analysisHeadBadgeTxt,
                        { color: analysis.safeStyle.iconColor },
                      ]}
                    >
                      FITUR ANDALAN PEMBUKA · GAYA BELAJARMU
                    </Text>
                  </View>
                </View>

                <Text style={styles.analysisCardTitle}>{analysis.safeStyle.primaryFeature}</Text>
                <Text style={styles.diagnosisLevelSub}>
                  Gaya belajar favorit: {analysis.safeStyle.title} ({analysis.safeStyle.badgeText})
                </Text>

                <View style={styles.strategyHighlightBox}>
                  <Text style={styles.strategyHighlightTxt}>
                    {analysis.safeStyle.openingRecommendation}
                  </Text>
                </View>

                <View style={styles.styleFeaturePillsRow}>
                  {analysis.safeStyle.featurePills.map((pill, idx) => (
                    <View key={idx} style={styles.styleFeaturePill}>
                      <Ionicons name="checkmark-circle" size={13} color="#059669" />
                      <Text style={styles.styleFeaturePillTxt}>{pill}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 4. Kartu Diagnosis Level & Strategi Belajar (Dari Q2) */}
              <View style={styles.analysisCard}>
                <View style={styles.analysisCardHead}>
                  <View
                    style={[
                      styles.analysisHeadBadge,
                      { backgroundColor: analysis.safeLevel.iconBg },
                    ]}
                  >
                    <Ionicons
                      name={analysis.safeLevel.icon}
                      size={14}
                      color={analysis.safeLevel.iconColor}
                    />
                    <Text
                      style={[
                        styles.analysisHeadBadgeTxt,
                        { color: analysis.safeLevel.iconColor },
                      ]}
                    >
                      DIAGNOSIS LEVEL · {analysis.safeLevel.badgeText.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.analysisCardTitle}>{analysis.safeLevel.diagnosisTitle}</Text>
                <Text style={styles.diagnosisLevelSub}>
                  Profil pemahaman: {analysis.safeLevel.title}
                </Text>

                <View style={styles.strategyHighlightBox}>
                  <Text style={styles.strategyHighlightTxt}>
                    {analysis.safeLevel.recommendedStrategy}
                  </Text>
                </View>

                <View style={styles.strategyStepsList}>
                  {analysis.safeLevel.steps.map((stepTxt, idx) => (
                    <View key={idx} style={styles.strategyStepRow}>
                      <View style={styles.strategyStepBullet}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                      <Text style={styles.strategyStepTxt}>{stepTxt}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 5. Kartu Fokus Target Utamamu (Dari Q3) */}
              <View style={styles.analysisCard}>
                <View style={styles.analysisCardHead}>
                  <View style={[styles.analysisHeadBadge, { backgroundColor: '#EEF2FF' }]}>
                    <Ionicons name="compass-outline" size={14} color="#4F46E5" />
                    <Text style={[styles.analysisHeadBadgeTxt, { color: '#4F46E5' }]}>
                      FOKUS TARGET UTAMAMU ({analysis.checkedGoals.length})
                    </Text>
                  </View>
                </View>

                <Text style={styles.analysisCardTitle}>Target Prioritas yang Kamu Pilih</Text>

                <View style={styles.goalsListWrap}>
                  {(analysis.checkedGoals.length > 0
                    ? analysis.checkedGoals
                    : [MOTIVATION_OPTIONS[0]]
                  ).map((goal) => (
                    <View key={goal.id} style={styles.goalRecItem}>
                      <View style={[styles.goalRecIcon, { backgroundColor: goal.iconBg }]}>
                        <Ionicons name={goal.icon} size={18} color={goal.iconColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.goalRecTitle}>{goal.short}</Text>
                        <Text style={styles.goalRecFeature}>
                          Rekomendasi fitur: {goal.recommendedFeature}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Bottom Fixed Dock */}
      <View style={[styles.bottomDock, { paddingBottom: bottomDockPad }]}>
        {stage === '2' && (
          <TactileButton
            title="LANJUTKAN"
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            disabled={!canContinue}
            onPress={() => goStage('3', 'medium')}
          />
        )}
        {stage === '3' && (
          <TactileButton
            title="LANJUTKAN"
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            disabled={!canContinue}
            onPress={() => goStage('4', 'medium')}
          />
        )}
        {stage === '4' && (
          <TactileButton
            title={
              selectedMotivations.length
                ? `LANJUTKAN (${selectedMotivations.length} DIPILIH)`
                : 'PILIH MINIMAL 1 TARGET'
            }
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            disabled={!canContinue}
            onPress={() => goStage('5', 'medium')}
          />
        )}
        {stage === '5' && (
          <TactileButton
            title="AKU BERKOMITMEN"
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            disabled={!canContinue}
            onPress={() => goStage('6', 'medium')}
          />
        )}
        {stage === '6' && (
          <TactileButton
            title="LANJUTKAN"
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            disabled={!canContinue}
            onPress={() => goStage('7', 'medium')}
          />
        )}
        {stage === '7' && (
          <TactileButton
            title={
              selectedAccountRole === 'teacher'
                ? 'LANJUT KE FORM DAFTAR GURU'
                : 'ANALISIS RUTE BELAJARKU'
            }
            color={selectedAccountRole === 'teacher' ? '#059669' : '#10B981'}
            borderBottomColor={selectedAccountRole === 'teacher' ? '#047857' : '#059669'}
            size="lg"
            disabled={!canContinue}
            onPress={handleFinishRoleStep}
            icon={
              <Ionicons
                name={selectedAccountRole === 'teacher' ? 'school' : 'analytics'}
                size={19}
                color="#FFFFFF"
              />
            }
          />
        )}
        {view === 'analysis' && (
          <TactileButton
            title="BUAT AKUN PENDAKI & SIMPAN RUTE"
            color="#10B981"
            borderBottomColor="#059669"
            size="lg"
            onPress={goToRegister}
            icon={<Ionicons name="rocket" size={18} color="#FFFFFF" />}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  /* Welcome Screen (Tahap 0) */
  welcomeContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 14,
    justifyContent: 'space-between',
  },
  welcomeTopPill: {
    alignSelf: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  welcomeTopPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.4,
  },
  welcomeHeroStage: {
    position: 'relative',
    width: '100%',
    marginTop: 6,
  },
  welcomeMascotOverlay: {
    position: 'absolute',
    right: 12,
    bottom: -14,
  },
  welcomeCopy: {
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  welcomeTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: -0.6,
  },
  welcomeSubtitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
    maxWidth: 320,
  },
  welcomeFeatureChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  featureChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  featureChipText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.ink,
  },
  welcomeActions: {
    gap: 12,
  },
  welcomePrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#10B981',
    elevation: 0,
    shadowOpacity: 0,
  },
  welcomePrimaryBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  welcomeSecondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    elevation: 0,
    shadowOpacity: 0,
  },
  welcomeSecondaryBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.3,
  },

  /* Header Bar + Progress */
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    zIndex: 10,
  },
  analysisHeaderBar: {
    justifyContent: 'space-between',
  },
  analysisHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  analysisHeaderBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.4,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrackWrap: {
    flex: 1,
    height: 12,
    borderRadius: 99,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#10B981',
  },
  stepPillText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#475569',
    minWidth: 92,
    textAlign: 'right',
  },

  /* Transisi ~1,2 Detik Menyusun Analisis */
  analyzingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: '#F8FAFC',
  },
  analyzingIconRing: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  analyzingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 5,
    marginBottom: 12,
  },
  analyzingBadgeTxt: {
    fontSize: 11,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.4,
  },
  analyzingTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 26,
  },
  analyzingSub: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 8,
    maxWidth: 310,
  },
  analyzingBarTrack: {
    width: '86%',
    height: 12,
    borderRadius: 99,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginTop: 22,
  },
  analyzingBarFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#10B981',
  },

  /* Tahap 1A & 1B */
  introCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  bigBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 20,
    paddingVertical: 18,
    maxWidth: 340,
    position: 'relative',
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  bigBubbleTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.ink,
    lineHeight: 24,
    textAlign: 'center',
  },
  bubblePointerDown: {
    position: 'absolute',
    bottom: -9,
    alignSelf: 'center',
    width: 16,
    height: 16,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#E2E8F0',
    transform: [{ rotate: '45deg' }],
  },
  introHint: {
    marginTop: 18,
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    maxWidth: 290,
    lineHeight: 19,
  },

  /* Scroll body for Questions 1..5 & Analysis */
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  mascotSpeechRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  inlineBubbleWrap: {
    flex: 1,
    position: 'relative',
  },
  inlineBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inlineBubbleTail: {
    position: 'absolute',
    left: -6,
    top: 22,
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#E2E8F0',
    transform: [{ rotate: '45deg' }],
    zIndex: 2,
  },
  inlineBubbleText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.ink,
    lineHeight: 20,
  },

  sectionPrompt: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 10,
  },
  cardsStack: {
    gap: 11,
  },

  /* Uniform Card System (Pertanyaan 1/5–5/5) */
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  optionCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  optionCardSelected: {
    backgroundColor: '#ECFDF5',
    borderWidth: 2,
    borderColor: '#10B981',
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0F172A',
    lineHeight: 19,
  },
  optionSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 2,
    lineHeight: 17,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSquare: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorUnselected: {
    borderColor: '#CBD5E1',
    backgroundColor: 'transparent',
  },
  indicatorSelected: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },

  /* Step 4 Ritme Badge (High-Contrast in Both States) */
  ritmeTitleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  ritmePillBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  ritmePillUnselected: {
    backgroundColor: '#F1F5F9',
  },
  ritmePillSelected: {
    backgroundColor: '#10B981',
  },
  ritmePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  ritmePillTextUnselected: {
    color: '#334155',
  },
  ritmePillTextSelected: {
    color: '#FFFFFF',
  },
  ritmeXpLine: {
    fontSize: 11.5,
    fontWeight: '800',
    marginTop: 4,
  },

  /* Separate Personal Analysis View Cards */
  analysisStack: {
    gap: 14,
  },
  analysisCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 15,
    gap: 10,
  },
  analysisCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  analysisHeadBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  analysisHeadBadgeTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 0.3,
  },
  analysisTrackChip: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#334155',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  analysisCardTitle: {
    fontSize: 15.5,
    fontWeight: '900',
    color: '#0F172A',
    lineHeight: 21,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricTile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#334155',
    textAlign: 'center',
  },
  metricTiny: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  milestoneBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    gap: 10,
  },
  milestoneHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  milestoneTrackLineWrap: {
    position: 'relative',
    paddingTop: 2,
  },
  milestoneLineBg: {
    position: 'absolute',
    top: 13,
    left: '16%',
    right: '16%',
    height: 4,
    borderRadius: 99,
    backgroundColor: '#CBD5E1',
  },
  milestoneLineFill: {
    position: 'absolute',
    top: 13,
    left: '16%',
    width: '68%',
    height: 4,
    borderRadius: 99,
    backgroundColor: '#10B981',
  },
  milestoneNodesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  milestoneCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  milestoneDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  milestoneStepTitle: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  milestoneStepSub: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
    textAlign: 'center',
    marginTop: 1,
  },
  milestoneStepTiny: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 1,
  },
  zeroHonestBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  zeroHonestTxt: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
    lineHeight: 15,
  },
  diagnosisLevelSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginTop: -4,
  },
  strategyHighlightBox: {
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3.5,
    borderLeftColor: '#10B981',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  strategyHighlightTxt: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
  },
  styleFeaturePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  styleFeaturePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  styleFeaturePillTxt: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065F46',
  },
  strategyStepsList: {
    gap: 7,
  },
  strategyStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  strategyStepBullet: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  strategyStepTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    lineHeight: 17,
  },
  goalsListWrap: {
    gap: 9,
  },
  goalRecItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
  },
  goalRecIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalRecTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#0F172A',
  },
  goalRecFeature: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
    marginTop: 1,
    lineHeight: 16,
  },

  /* Bottom Sticky Dock */
  bottomDock: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
});
