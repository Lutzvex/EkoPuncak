import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADE_THEME, UI } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { StudentMissionCard } from '../components/OnboardingComponents';
import { T, useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateChapterFullObject, translateChapterMetaObject, translatePdfDocObject } from '../i18n/content-translator';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import BrandLogo from '../components/BrandLogo';
import LeagueRankEmblem from '../components/LeagueRankEmblem';
import TactileButton from '../components/TactileButton';
import QuizBattleModal from '../components/QuizBattleModal';
import { StudentClassBannerCard } from '../components/StudentClassHub';
import { DAILY_SPEED_QS, MOUNTAIN_BANK } from '../data/curriculum-data';
import {
  getChapterSlices,
  getGradeTextbooks,
  getOfficialBook,
  getReviewUtbkSlices,
  getTextbookForChapter,
} from '../data/textbook-library';
import {
  buildPdfDocument,
  downloadAndSharePdf,
  downloadAndShareTextbookPdf,
  openTextbookPdfInBrowser,
} from '../utils/pdf-generator';
import {
  markInitialNotifPromptShown,
  requestNotificationPermissions,
  scheduleDailyReminders,
  shouldShowInitialNotifPrompt,
} from '../utils/notifications';

const GRADE_ECOSYSTEM_META = {
  10: {
    phaseCode: 'E',
    badge: 'Kelas 10 · Fase E',
    trail: 'mikro',
    maxPos: 12,
    mapTitle: 'Peta Progres Ekonomi Kelas 10 — Mikroekonomi, Pasar & Syariah',
    pillars: [
      'Konsep Dasar Ekonomi & Biaya Peluang',
      'Permintaan, Penawaran & Elastisitas',
      'Biaya Produksi, BEP & Struktur Pasar',
      'OJK, Bank Sentral, Koperasi, POAC & Syariah',
    ],
  },
  11: {
    phaseCode: 'F1',
    badge: 'Kelas 11 · Fase F1',
    trail: 'makro',
    maxPos: 10,
    mapTitle: 'Peta Progres Ekonomi Kelas 11 — Makroekonomi, APBN & Pasar Global',
    pillars: [
      'Pendapatan Nasional (PDB/PNB) & Gini',
      'Pertumbuhan, Ketenagakerjaan & Inflasi',
      'Moneter, Fiskal, APBN/APBD & Perpajakan',
      'Perdagangan Global, Kurs Valas & Pasar Modal',
    ],
  },
  12: {
    phaseCode: 'F2',
    badge: 'Kelas 12 · Fase F2',
    trail: 'akuntansi',
    maxPos: 9,
    mapTitle: 'Peta Progres Ekonomi Kelas 12 — Akuntansi Jasa, Dagang & Fintech',
    pillars: [
      'Sistem Informasi & Persamaan Dasar (H=U+M)',
      'Siklus Akuntansi Jasa: Jurnal, AJP & Penutup',
      'Siklus Akuntansi Dagang: 5 Jurnal Khusus & HPP',
      'Ekonomi Digital, Fintech & Bedah UTBK-SNBT',
    ],
  },
};

function stripChapterPrefix(title) {
  return String(title || '').replace(/^(?:Bab|Chapter|Unit|Chapitre|Kapitel|Capítulo|Capitolo|Глава|제)\s*\d+\s*[:.\-–—]\s*/i, '').replace(/^第\s*\d+\s*章\s*[:.\-–—]?\s*/, '').trim();
}

function formatShortPosBadge(ch, t) {
  const raw = String(ch?.pos_label || '').trim();
  if (!raw) return `${t('common.chapterWord')} ${ch?.no || 1}`;
  const numMatch = raw.match(/\d+/);
  const num = numMatch ? numMatch[0] : String(ch?.no || 1);
  if (/puncak/i.test(raw)) return t('dash.posSummitBadge', { num });
  return t('dash.posLabel', { num });
}

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const isTablet = screenW >= 768;
  const tabletContainerStyle = isTablet ? { maxWidth: 860, width: '100%', alignSelf: 'center' } : null;
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomPad = Math.max(insets.bottom, 16);

  const {
    state,
    userGrade,
    syncOnline,
    leagueInfo,
    levelInfo,
    seasonInfo,
    seasonState,
    unifiedProgress,
    chapters,
    trails,
    setAvatarStudioOpen,
    markChapterStudied,
    watchVideoItem,
    toggleVideoBookmark,
    saveVideoNote,
    markPdfRead,
    refreshAllFromCloud,
    refreshOnTabFocus,
    addXP,
  } = useSyncState();
  const { theme, languageCode, t, tr, fs, borderWidth, localizeContent, localizeLeague } = useTheme();
  const ob = useOnboarding();
  const trTick = useContentTranslationTick();
  const [refreshing, setRefreshing] = useState(false);
  const [syncToast, setSyncToast] = useState(null);
  const syncToastTimerRef = useRef(null);

  const showSyncToast = useCallback((ok, text) => {
    clearTimeout(syncToastTimerRef.current);
    setSyncToast({ ok: Boolean(ok), text: String(text || '') });
    syncToastTimerRef.current = setTimeout(() => setSyncToast(null), 3200);
  }, []);

  useEffect(() => () => clearTimeout(syncToastTimerRef.current), []);

  useFocusEffect(
    useCallback(() => {
      refreshOnTabFocus?.();
    }, [refreshOnTabFocus])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await refreshAllFromCloud?.();
      if (res && res.ok) {
        const xpFmt = Number(res.xp || 0).toLocaleString('id-ID');
        showSyncToast(true, `Sinkronisasi berhasil · ${xpFmt} XP`);
      } else {
        showSyncToast(false, `Sinkronisasi gagal: ${res?.error || 'Periksa koneksi internet'}`);
      }
    } catch (e) {
      showSyncToast(false, `Sinkronisasi gagal: ${e?.message || 'Koneksi terganggu'}`);
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllFromCloud, showSyncToast]);

  const [libTab, setLibTab] = useState('videos'); // 'videos' | 'pdfs' | 'bookmarks'
  const [pdfTypeFilter, setPdfTypeFilter] = useState('all'); // 'all' | 'textbook' | 'cheatsheet'
  const [searchQuery, setSearchQuery] = useState('');
  const [readerChapter, setReaderChapter] = useState(null);
  const [selectedVidId, setSelectedVidId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [pdfModal, setPdfModal] = useState(null); // { chapter, type }
  const [textbookModal, setTextbookModal] = useState(null); // textbook item
  const [speedOpen, setSpeedOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    shouldShowInitialNotifPrompt().then((show) => {
      if (active && show) setNotifModalOpen(true);
    });
    return () => { active = false; };
  }, []);

  const handleAllowNotifs = async () => {
    setNotifModalOpen(false);
    await markInitialNotifPromptShown();
    const res = await requestNotificationPermissions();
    if (res.granted) {
      await scheduleDailyReminders(state?.prefs?.notifications || {}, t);
    }
  };

  const handleSkipNotifs = async () => {
    setNotifModalOpen(false);
    await markInitialNotifPromptShown();
  };

  const user = state?.user || {};
  const gMeta = GRADE_ECOSYSTEM_META[userGrade] || GRADE_ECOSYSTEM_META[11];
  const gTheme = GRADE_THEME[userGrade] || GRADE_THEME[11];

  const gradeChapters = useMemo(
    () =>
      chapters
        .filter((c) => Number(c.grade_level || c.kelas) === userGrade)
        .map((c) => translateChapterMetaObject(c, { lang: languageCode, autoQueue: true })),
    [chapters, userGrade, languageCode, trTick]
  );

  const gradeVideos = useMemo(
    () => gradeChapters.flatMap((c) => c.videos || []),
    [gradeChapters]
  );

  const gradeTextbooks = useMemo(() => getGradeTextbooks(userGrade), [userGrade]);
  const officialBook = useMemo(() => getOfficialBook(userGrade), [userGrade]);
  const textbookSlices = useMemo(() => getChapterSlices(userGrade), [userGrade]);
  const reviewUtbkSlices = useMemo(() => getReviewUtbkSlices(userGrade), [userGrade]);

  const watchedList = useMemo(() => state?.videosWatched || [], [state?.videosWatched]);
  const bookmarkList = useMemo(() => state?.videoBookmarks || [], [state?.videoBookmarks]);
  const pdfReadList = useMemo(() => state?.pdfsRead || [], [state?.pdfsRead]);

  const isTbRead = (id) => {
    if (!id) return false;
    const bare = String(id).replace(/\.pdf$/i, '');
    return pdfReadList.includes(id) || pdfReadList.includes(bare) || pdfReadList.includes(`${bare}.pdf`);
  };

  const watchedGradeCount = useMemo(
    () => gradeVideos.filter((v) => watchedList.includes(v.id)).length,
    [gradeVideos, watchedList]
  );
  const pdfReadGradeCount = useMemo(
    () => gradeTextbooks.filter((tb) => isTbRead(tb.id)).length,
    [gradeTextbooks, pdfReadList]
  );
  const bookmarkedGradeVideos = useMemo(
    () => gradeVideos.filter((v) => bookmarkList.includes(v.id)),
    [gradeVideos, bookmarkList]
  );

  const visibleChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return gradeChapters;
    return gradeChapters.filter((c) =>
      `${c.title} ${c.summary || ''} ${(c.subtopics || []).join(' ')} ${(c.videos || []).map((v) => `${v.title} ${v.channel}`).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [gradeChapters, searchQuery]);

  const visibleTextbookSlices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return textbookSlices;
    return textbookSlices.filter((tb) =>
      `${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`.toLowerCase().includes(q)
    );
  }, [textbookSlices, searchQuery]);

  const visibleReviewSlices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reviewUtbkSlices;
    return reviewUtbkSlices.filter((tb) =>
      `${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`.toLowerCase().includes(q)
    );
  }, [reviewUtbkSlices, searchQuery]);

  const masteryPct = unifiedProgress?.classMasteryPct ?? 0;
  const masteredChaptersCount = unifiedProgress?.masteredChaptersCount ?? 0;
  const totalChaptersCount = unifiedProgress?.totalChapters ?? gradeChapters.length;
  const rawNextChapter = unifiedProgress?.nextActiveChapter || gradeChapters[0] || null;
  const nextActiveChapter = rawNextChapter
    ? translateChapterMetaObject(rawNextChapter, { lang: languageCode, autoQueue: true })
    : null;
  const nextActiveDetail = unifiedProgress?.nextActiveChapterDetail || null;
  const streakCount = unifiedProgress?.streak ?? (user.streak || 0);
  const weekCalendar = unifiedProgress?.weekCalendar || [];
  const unlockedBadgeCount = unifiedProgress?.unlockedBadgeCount ?? 0;
  const totalBadgeCount = unifiedProgress?.totalBadges ?? 24;

  const curTrail = trails.find((t) => t.id === gMeta.trail) || trails[0];
  const maxPos = unifiedProgress?.totalPos ?? (curTrail?.maxPos || gMeta.maxPos);
  const curTrailPos = unifiedProgress?.completedPosCount ?? Math.min(maxPos, Number(state?.mountain?.[gMeta.trail]?.pos) || 0);
  const nextPosIndex = unifiedProgress?.nextPosIndex ?? Math.min(maxPos, curTrailPos + 1);

  const speedQuestions = useMemo(() => {
    const bankForTrail = MOUNTAIN_BANK?.[gMeta.trail] || {};
    const collected = Object.values(bankForTrail).flat();
    return (collected.length >= 5 ? collected : DAILY_SPEED_QS).slice(0, 5);
  }, [gMeta.trail]);

  const dailyPct = Math.min(
    100,
    Math.round(((Number(state?.counters?.xpToday) || 0) / Math.max(1, user.dailyTarget || 200)) * 100)
  );

  const openChapterModal = (ch, vidId = null) => {
    const firstVid = (ch.videos || []).find((v) => v.id === vidId) || (ch.videos || [])[0];
    setReaderChapter(ch);
    setSelectedVidId(firstVid ? firstVid.id : null);
    setNoteDraft(firstVid ? (state?.videoNotes?.[firstVid.id] || '') : '');
  };

  const activeReaderChapter = useMemo(() => {
    if (!readerChapter) return null;
    return translateChapterFullObject(readerChapter, { lang: languageCode, autoQueue: true });
  }, [readerChapter, languageCode, trTick]);

  const activeVid = useMemo(() => {
    if (!activeReaderChapter) return null;
    const list = activeReaderChapter.videos || [];
    return list.find((v) => v.id === selectedVidId) || list[0] || null;
  }, [activeReaderChapter, selectedVidId]);

  const activePdfDoc = useMemo(() => {
    if (!pdfModal) return null;
    const doc = buildPdfDocument(pdfModal.chapter, pdfModal.type);
    return translatePdfDocObject(doc, { lang: languageCode, autoQueue: true });
  }, [pdfModal, languageCode, trTick]);

  const nextChapterCleanTitle = nextActiveChapter
    ? stripChapterPrefix(nextActiveChapter.title)
    : '';
  const firstName = getPreferredFirstName(user.name, 'Pendaki');
  const xpTodayVal = Number(state?.counters?.xpToday) || 0;
  const dailyTargetVal = Math.max(1, Number(user.dailyTarget) || 200);
  const mySeasonXp = Math.max(0, Number(seasonState?.seasonXp ?? user.seasonXp) || 0);
  const myTotalXp = Math.max(0, Number(user.xp_total ?? user.xp) || 0);
  const activeSeasonNum = Number(seasonInfo?.number) || 1;
  const seasonDaysLeft = Math.max(0, Number(seasonInfo?.remainingDays) || 0);
  const seasonHoursLeft = Math.max(1, Number(seasonInfo?.remainingHours) || 0);
  const seasonBadgeText = seasonDaysLeft > 0
    ? t('season.badge', { num: activeSeasonNum, days: seasonDaysLeft })
    : t('season.badgeHours', { num: activeSeasonNum, hours: seasonHoursLeft });
  const videoPct = gradeVideos.length ? Math.min(100, Math.round((watchedGradeCount / gradeVideos.length) * 100)) : 0;
  const pdfPct = gradeTextbooks.length ? Math.min(100, Math.round((pdfReadGradeCount / gradeTextbooks.length) * 100)) : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          tabletContainerStyle,
          { paddingTop: topHeaderPad, paddingBottom: bottomPad + 28 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.accent}
            colors={[theme.accent]}
          />
        }
      >
        {/* Header Ringkas & Personal: Avatar + Sapaan + Badge Kelas + Ikon Notif & Pengaturan */}
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => setAvatarStudioOpen(true)} activeOpacity={0.85}>
            <AvatarRenderer user={user} size={46} />
          </TouchableOpacity>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.greeting, { color: theme.text, fontSize: fs(17.5) }]} numberOfLines={1}>
              {t('dash.helloName', { name: firstName })}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
              <View style={[styles.gradeLockedPill, { backgroundColor: theme.isDark ? theme.accentSoft : '#ECFDF5', borderColor: theme.isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0' }]}>
                <Text style={[styles.gradeLockedTxt, { color: theme.isDark ? '#6EE7B7' : '#047857' }]} numberOfLines={1}>
                  {t('dash.gradePhase', { grade: userGrade, phase: gMeta.phaseCode || 'E' })}
                </Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={() => ob?.openGuideModal?.()}
              style={[styles.headerIconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              accessibilityLabel="Panduan EkoPuncak"
            >
              <Ionicons name="help-circle-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setNotifModalOpen(true)}
              style={[styles.headerIconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              accessibilityLabel="Notifikasi"
            >
              <Ionicons name="notifications-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={[styles.headerIconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              accessibilityLabel="Pengaturan"
            >
              <Ionicons name="settings-outline" size={20} color={theme.text} />
              <View style={[styles.syncMiniDot, { backgroundColor: syncOnline ? COLORS.green : COLORS.amber }]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Card Ekspedisi Modern (Gradien Hijau Zamrud + Emblem 7 Liga + Season Aktif + Progress XP Musim + CTA Utama) */}
        <LinearGradient
          colors={['#059669', '#047857']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Liga')}
            style={styles.heroTopRow}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={styles.heroEyebrowRow}>
                <View style={styles.heroEyebrowPill}>
                  <Ionicons name="sparkles" size={11} color="#D1FAE5" />
                  <Text style={styles.heroEyebrowTxt} numberOfLines={1}>
                    {t('dash.expeditionBadge', { grade: userGrade, level: levelInfo.level })}
                  </Text>
                </View>
                <View style={styles.heroSeasonPill}>
                  <Ionicons name="calendar-outline" size={11} color="#FEF3C7" />
                  <Text style={styles.heroSeasonTxt} numberOfLines={1}>
                    {seasonBadgeText}
                  </Text>
                </View>
              </View>
              <Text style={styles.heroLeagueTitle} numberOfLines={1}>
                {localizeLeague(leagueInfo.id, leagueInfo.name)}
              </Text>
              <Text style={styles.heroXpLine} numberOfLines={1}>
                {`${mySeasonXp.toLocaleString('id-ID')} ${t('season.xpLabel')}`}
              </Text>
              <Text style={styles.heroTotalSub} numberOfLines={1}>
                {`${t('season.totalXpLabel')}: ${myTotalXp.toLocaleString('id-ID')} XP · ${t('dash.badgesCount', { count: unlockedBadgeCount, total: totalBadgeCount })}`}
              </Text>
            </View>
            <View style={styles.heroEmblemWrap}>
              <LeagueRankEmblem tier={leagueInfo.id} size={50} showGlow={true} animate={false} />
            </View>
          </TouchableOpacity>

          <View style={styles.heroProgWrap}>
            <View style={styles.heroProgTrack}>
              <View style={[styles.heroProgFill, { width: `${Math.max(4, leagueInfo.pct)}%` }]} />
            </View>
            <Text style={styles.heroNextHint} numberOfLines={1}>
              {leagueInfo.nextTier
                ? t('dash.xpToNextLeague', {
                    xp: Number(leagueInfo.xpToNext || 0).toLocaleString('id-ID'),
                    league: localizeLeague(leagueInfo.nextTier.id, leagueInfo.nextTier.name),
                  })
                : t('dash.topTierReached')}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigation.navigate('Gunung')}
            style={styles.heroCtaBtn}
          >
            <Ionicons name="trail-sign" size={16} color="#047857" />
            <Text style={styles.heroCtaTxt}>{`${t('dash.continueClimb')} →`}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Kartu Misi Pendaki Pemula (Onboarding Siswa) */}
        {user.role !== 'teacher' ? <StudentMissionCard navigation={navigation} /> : null}

        {/* Kartu Ringkas Tugas & Pengumuman Guru / Gabung Kelas 6 Digit (Khusus Siswa) */}
        {user.role !== 'teacher' ? (
          <StudentClassBannerCard studentId={user.id} focusTick={ob?.classCodeFocusTick || 0} />
        ) : null}

        {/* Kartu Kompak Modern: Rentetan Belajar + Target XP Harian */}
        <View style={[styles.surfaceCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.streakTopRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.softIconCircle, { backgroundColor: theme.isDark ? 'rgba(249,115,22,0.18)' : '#FFF7ED' }]}>
                <Ionicons name="flame" size={17} color="#F97316" />
              </View>
              <View>
                <Text style={[styles.cardSectionTitle, { color: theme.text }]}>
                  {`${streakCount} ${t('dash.daysInRow')}`}
                </Text>
                <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                  {t('dash.weeklyStreakSub')}
                </Text>
              </View>
            </View>
            <View style={styles.weekDotsRow}>
              {weekCalendar.map((d) => (
                <View
                  key={d.date}
                  style={[
                    styles.dayDot,
                    { backgroundColor: theme.elevated, borderColor: theme.border },
                    d.isActive && styles.dayDotOn,
                    d.isToday && { borderColor: theme.accentDark },
                  ]}
                >
                  <Text style={[styles.dayDotTxt, { color: theme.muted }, d.isActive && styles.dayDotTxtOn]}>
                    {d.short}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.dailyDivider, { backgroundColor: theme.border }]} />

          <View style={{ gap: 7 }}>
            <View style={styles.rowBetweenTight}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="sunny-outline" size={15} color="#D97706" />
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.text }}>{t('dash.dailyXpTarget')}</Text>
              </View>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#D97706' }}>
                {`${xpTodayVal}/${dailyTargetVal} XP (${dailyPct}%)`}
              </Text>
            </View>
            <View style={[styles.warmProgTrack, { backgroundColor: theme.isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7' }]}>
              <View style={[styles.warmProgFill, { width: `${Math.max(dailyPct > 0 ? 4 : 0, dailyPct)}%` }]} />
            </View>
          </View>
        </View>

        {/* Peta Progres Singkat Kelas Aktif (Title Case Bersih, Anti ALL CAPS) */}
        <View style={[styles.surfaceCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.rowBetweenTight}>
            <Text style={[styles.gradeMapBadge, { color: theme.accentDark }]}>
              {t('dash.progressMapTitle', { grade: userGrade, done: masteredChaptersCount, total: totalChaptersCount })}
            </Text>
            <View style={[styles.softPillBadge, { backgroundColor: theme.accentSoft }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.accentDark }}>
                {`${masteryPct}%`}
              </Text>
            </View>
          </View>
          <Text style={[styles.gradeMapTitle, { color: theme.text }]} numberOfLines={2}>
            {nextActiveChapter
              ? (unifiedProgress?.allChaptersMastered
                  ? t('dash.allChaptersDone', { grade: userGrade })
                  : t('dash.continueChapter', {
                      no: nextActiveChapter.no,
                      title: nextChapterCleanTitle,
                      pct: nextActiveDetail?.progress ?? 0,
                    }))
              : t(`dash.ecoSummary${userGrade}`)}
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted, marginTop: -2 }} numberOfLines={2}>
            {t(`dash.ecoSummary${userGrade}`)}
          </Text>
          <View style={styles.pillarGrid}>
            {[1, 2, 3, 4].map((pNum) => (
              <View key={pNum} style={[styles.pillarItem, { backgroundColor: theme.elevated }]}>
                <Ionicons name="checkmark-circle" size={14} color={COLORS.green} />
                <Text style={[styles.pillarTxt, { color: theme.textSecondary }]} numberOfLines={2}>
                  {t(`dash.pillar${userGrade}.${pNum}.title`)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Grid Statistik 2x2 dengan Ikon Soft-Tint & Mini Progress Bar */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.statTopRow}>
              <Text style={[styles.statLabel, { color: theme.muted }]} numberOfLines={1}>{t('dash.todayTarget')}</Text>
              <View style={[styles.statIconWrap, { backgroundColor: theme.isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5' }]}>
                <Ionicons name="flag-outline" size={15} color="#059669" />
              </View>
            </View>
            <Text style={[styles.statVal, { color: theme.text }]}>
              {xpTodayVal}/{dailyTargetVal}
            </Text>
            <View style={[styles.miniBarTrack, { backgroundColor: theme.elevated }]}>
              <View style={[styles.miniBarFill, { width: `${dailyPct}%`, backgroundColor: '#10B981' }]} />
            </View>
            <Text style={[styles.statSub, { color: theme.muted }]}>{dailyPct}% · Lv.{levelInfo.level}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.statTopRow}>
              <Text style={[styles.statLabel, { color: theme.muted }]} numberOfLines={1}>{t('dash.videosWatched')}</Text>
              <View style={[styles.statIconWrap, { backgroundColor: theme.isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF' }]}>
                <Ionicons name="play-circle-outline" size={16} color="#2563EB" />
              </View>
            </View>
            <Text style={[styles.statVal, { color: theme.text }]}>
              {watchedGradeCount}/{gradeVideos.length}
            </Text>
            <View style={[styles.miniBarTrack, { backgroundColor: theme.elevated }]}>
              <View style={[styles.miniBarFill, { width: `${videoPct}%`, backgroundColor: '#2563EB' }]} />
            </View>
            <Text style={[styles.statSub, { color: theme.muted }]}>+20 XP / {t('common.video').toLowerCase()}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.statTopRow}>
              <Text style={[styles.statLabel, { color: theme.muted }]} numberOfLines={1}>{t('dash.textbookPdf')}</Text>
              <View style={[styles.statIconWrap, { backgroundColor: theme.isDark ? 'rgba(245,158,11,0.18)' : '#FEF3C7' }]}>
                <Ionicons name="book-outline" size={15} color="#D97706" />
              </View>
            </View>
            <Text style={[styles.statVal, { color: theme.text }]}>
              {pdfReadGradeCount}/{gradeTextbooks.length}
            </Text>
            <View style={[styles.miniBarTrack, { backgroundColor: theme.elevated }]}>
              <View style={[styles.miniBarFill, { width: `${pdfPct}%`, backgroundColor: '#F59E0B' }]} />
            </View>
            <Text style={[styles.statSub, { color: theme.muted }]}>+15 XP / PDF</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.statTopRow}>
              <Text style={[styles.statLabel, { color: theme.muted }]} numberOfLines={1}>{t('dash.classMasteryShort')}</Text>
              <View style={[styles.statIconWrap, { backgroundColor: theme.isDark ? 'rgba(124,58,237,0.18)' : '#F5F3FF' }]}>
                <Ionicons name="ribbon-outline" size={15} color="#7C3AED" />
              </View>
            </View>
            <Text style={[styles.statVal, { color: theme.text }]}>{masteryPct}%</Text>
            <View style={[styles.miniBarTrack, { backgroundColor: theme.elevated }]}>
              <View style={[styles.miniBarFill, { width: `${masteryPct}%`, backgroundColor: '#7C3AED' }]} />
            </View>
            <Text style={[styles.statSub, { color: theme.muted }]}>{t('dash.posCompleted', { done: curTrailPos, total: maxPos })}</Text>
          </View>
        </View>

        {/* 3 Tombol Aksi Cepat Soft-Surface Serasi */}
        <View style={styles.quickActionRow}>
          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => navigation.navigate('Gunung')}
            style={[styles.quickActionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={[styles.quickActionCircle, { backgroundColor: theme.isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5' }]}>
              <Ionicons name="trail-sign-outline" size={20} color="#059669" />
            </View>
            <Text style={[styles.quickActionTitle, { color: theme.text }]} numberOfLines={1}>
              {t('dash.mountainPhaseLabel', { phase: t(userGrade === 10 ? 'common.phaseE' : userGrade === 11 ? 'common.phaseF1' : 'common.phaseF2') })}
            </Text>
            <Text style={[styles.quickActionSub, { color: theme.muted }]} numberOfLines={1}>
              {t('dash.posLabel', { num: nextPosIndex })} · {t('dash.posCount', { done: curTrailPos, total: maxPos })}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => navigation.navigate('BankSoal')}
            style={[styles.quickActionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={[styles.quickActionCircle, { backgroundColor: theme.isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF' }]}>
              <Ionicons name="library-outline" size={20} color="#2563EB" />
            </View>
            <Text style={[styles.quickActionTitle, { color: theme.text }]} numberOfLines={1}>
              {t('nav.questionBankShort')}
            </Text>
            <Text style={[styles.quickActionSub, { color: theme.muted }]} numberOfLines={1}>
              {t('dash.hotsDrillShort')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => navigation.navigate('Liga')}
            style={[styles.quickActionCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={[styles.quickActionCircle, { backgroundColor: theme.isDark ? 'rgba(245,158,11,0.18)' : '#FEF3C7' }]}>
              <Ionicons name="trophy-outline" size={20} color="#D97706" />
            </View>
            <Text style={[styles.quickActionTitle, { color: theme.text }]} numberOfLines={1}>
              {t('nav.leagueShort')}
            </Text>
            <Text style={[styles.quickActionSub, { color: theme.muted }]} numberOfLines={1}>
              {t('dash.missionsRankShort')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Belajar & Materi Kelas Aktif: Segmented Control 3 Kolom Rapi */}
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {`${t('nav.learning')} · ${t('common.gradeLabel', { grade: userGrade })}`}
              </Text>
              <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 2 }}>
                {t('learn.chapterMetaCounts', { chapters: gradeChapters.length, videos: gradeVideos.length, pdfs: gradeTextbooks.length })}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Learning', { initialTab: libTab === 'pdfs' ? 'pdfs' : 'curriculum' })}
              style={[styles.fullScreenPill, { backgroundColor: theme.accentSoft }]}
            >
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.accentDark }}>{t('dash.fullScreen')}</Text>
              <Ionicons name="open-outline" size={12} color={theme.accentDark} />
            </TouchableOpacity>
          </View>

          <View style={[styles.segmentedTrack, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
            {[
              { id: 'videos', label: t('learn.tabCurShort') },
              { id: 'pdfs', label: t('learn.tabBookShort') },
              { id: 'bookmarks', label: t('learn.tabSavedShort') },
            ].map((tb) => {
              const isAct = libTab === tb.id;
              return (
                <TouchableOpacity
                  key={tb.id}
                  onPress={() => setLibTab(tb.id)}
                  style={[
                    styles.segmentedTab,
                    isAct && [
                      styles.segmentedTabActive,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ],
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentedTabTxt,
                      { color: isAct ? theme.accentDark : theme.muted },
                      isAct && { fontWeight: '800' },
                    ]}
                    numberOfLines={1}
                  >
                    {tb.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="search" size={16} color={theme.muted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={
                libTab === 'pdfs'
                  ? t('learn.searchPdfsPlaceholder', { grade: userGrade })
                  : t('learn.searchVideosPlaceholder', { grade: userGrade })
              }
              placeholderTextColor={theme.faint}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color={theme.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* TAB 1: DAFTAR BAB — 2 Kolom Rapi di Tablet, 1 Kolom Lebar Penuh di HP */}
        {libTab === 'videos' && (
          <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 10 }}>
            {visibleChapters.map((ch) => {
              const chVids = ch.videos || [];
              const chDetail = unifiedProgress?.chaptersById?.[ch.id];
              const doneV = chDetail?.components?.video?.done ?? chVids.filter((v) => watchedList.includes(v.id)).length;
              const chPct = chDetail?.progress ?? 0;
              const mastered = Boolean(chDetail?.isMastered);
              const mappedTb = getTextbookForChapter(ch.id);
              const tbDone = mappedTb ? isTbRead(mappedTb.id) : false;
              const shortPos = formatShortPosBadge(ch, t);
              return (
                <View
                  key={ch.id}
                  style={[
                    styles.chCardWrap,
                    isTablet && { width: '48.8%', marginBottom: 0 },
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <TouchableOpacity onPress={() => openChapterModal(ch)} activeOpacity={0.82} style={{ gap: 6 }}>
                    <View style={styles.chTopBadgeRow}>
                      <View style={[styles.chBadge, { backgroundColor: theme.accentSoft }]}>
                        <Text style={{ fontWeight: '800', fontSize: 11, color: theme.accentDark }}>{shortPos}</Text>
                      </View>
                      <View style={[styles.chPctPill, { backgroundColor: mastered ? '#DCFCE7' : theme.elevated }]}>
                        <Text style={{ fontWeight: '800', fontSize: 10.5, color: mastered ? '#15803D' : theme.muted }}>
                          {mastered ? `${t('learn.doneShort')} ✓` : `${chPct}%`}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }} />
                      <Ionicons
                        name={mastered ? 'checkmark-circle' : 'chevron-forward'}
                        size={19}
                        color={mastered ? COLORS.green : theme.faint}
                      />
                    </View>

                    <Text style={[styles.chTitle, { color: theme.text }]} numberOfLines={2}>
                      {ch.title}
                    </Text>
                    <Text style={[styles.chSub, { color: theme.muted }]} numberOfLines={1}>
                      {`${doneV}/${chVids.length} ${t('common.videos')}${mappedTb ? ` · ${mappedTb.bookPageRange}` : ''}`}
                    </Text>
                  </TouchableOpacity>
                  <View style={[styles.quickPdfRow, { borderTopColor: theme.border }]}>
                    {mappedTb ? (
                      <TouchableOpacity
                        onPress={() => setTextbookModal(mappedTb)}
                        style={[
                          styles.quickPdfChip,
                          {
                            backgroundColor: tbDone ? '#DCFCE7' : theme.accentSoft,
                            borderColor: tbDone ? '#86EFAC' : theme.isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
                            flex: 1,
                            flexDirection: 'row',
                            justifyContent: 'center',
                            gap: 5,
                          },
                        ]}
                      >
                        <Ionicons name="book-outline" size={13} color={tbDone ? '#15803D' : theme.accentDark} />
                        <Text style={[styles.quickPdfTxt, { color: tbDone ? '#15803D' : theme.accentDark }]} numberOfLines={1}>
                          {`${t('dash.textbookPdf')}${tbDone ? ' ✓' : ''}`}
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                    <TouchableOpacity
                      onPress={() => setPdfModal({ chapter: ch, type: 'cheatsheet' })}
                      style={[styles.quickPdfChip, { backgroundColor: theme.amberSoft, borderColor: theme.isDark ? 'rgba(245,158,11,0.35)' : '#FDE68A', flexDirection: 'row', justifyContent: 'center', gap: 5 }]}
                    >
                      <Ionicons name="flash-outline" size={13} color={theme.amberDark} />
                      <Text style={[styles.quickPdfTxt, { color: theme.amberDark }]}>{t('learn.openCheatSheet')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* TAB 2: BUKU PAKET & RANGKUMAN RESMI KEMENDIKBUDRISTEK */}
        {libTab === 'pdfs' && (
          <View style={{ gap: 10 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 4 }}
              contentContainerStyle={{ paddingRight: 20 }}
            >
              {[
                { id: 'all', label: `${t('qb.all')} (${gradeTextbooks.length + gradeChapters.length})` },
                { id: 'textbook', label: `${t('learn.textbookFilter')} (${textbookSlices.length + reviewUtbkSlices.length})` },
                { id: 'cheatsheet', label: `${t('learn.cheatSheetFilter')} (${gradeChapters.length})` },
              ].map((f) => (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setPdfTypeFilter(f.id)}
                  style={[styles.filterPill, { backgroundColor: theme.card, borderColor: theme.border }, pdfTypeFilter === f.id && styles.filterPillActive]}
                >
                  <Text style={[styles.filterPillTxt, { color: theme.textSecondary }, pdfTypeFilter === f.id && { color: '#FFFFFF' }]}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {officialBook && (pdfTypeFilter === 'all' || pdfTypeFilter === 'textbook') ? (
              <View style={[styles.pdfCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.accentDark }}>
                    {t('learn.officialBookBadge', { grade: userGrade })}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: isTbRead(officialBook.id) ? COLORS.greenDark : theme.muted }}>
                    {isTbRead(officialBook.id) ? `✓ ${t('learn.pdfAlreadyRead')}` : `${officialBook.sizeLabel} · +15 XP`}
                  </Text>
                </View>
                <Text style={[styles.chTitle, { color: theme.text, marginTop: 4 }]}>
                  {getDynamicText(`tb:${officialBook.id}:title`, officialBook.bookTitle, { lang: languageCode, autoQueue: true })}
                </Text>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: gTheme.dark }}>{officialBook.publisher}</Text>
                <Text style={{ fontSize: 11, color: theme.muted, marginTop: 2 }}>
                  {`${officialBook.edition} · ISBN ${officialBook.isbn} · ${officialBook.bookPageRange} · ${officialBook.pageCount} ${t('common.pagesShort')}`}
                </Text>
                {userGrade === 10 ? (
                  <View style={{ backgroundColor: '#E0F2FE', borderRadius: 10, padding: 8, marginTop: 8 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: '#0369A1' }}>
                      {getDynamicText(`tb:${officialBook.id}:note`, `${officialBook.specialNote} — Hanya memuat Tema Ilmu Ekonomi.`, { lang: languageCode, autoQueue: true })}
                    </Text>
                  </View>
                ) : null}
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <TouchableOpacity
                    onPress={() => setTextbookModal(officialBook)}
                    style={[styles.pdfActBtn, { backgroundColor: COLORS.green, flex: 1, flexDirection: 'row', gap: 6 }]}
                  >
                    <Ionicons name="book-outline" size={14} color="#FFFFFF" />
                    <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.readFullBook')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async () => {
                      const res = await downloadAndShareTextbookPdf(officialBook);
                      if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal mengunduh PDF.'));
                    }}
                    style={[styles.pdfActBtn, { backgroundColor: theme.elevated, flexDirection: 'row', gap: 6 }]}
                  >
                    <Ionicons name="download-outline" size={14} color={theme.text} />
                    <Text style={{ fontSize: 12, fontWeight: '900', color: theme.text }}>{t('common.downloadPdf')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {(pdfTypeFilter === 'all' || pdfTypeFilter === 'textbook') && visibleTextbookSlices.map((tb) => {
              const isRead = isTbRead(tb.id);
              const ch = gradeChapters.find((c) => c.id === tb.primaryChapterId);
              return (
                <View key={tb.id} style={[styles.pdfCard, { backgroundColor: theme.card, borderColor: isRead ? COLORS.green : theme.border }]}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: gTheme.dark }}>
                      {getDynamicText(`tb:${tb.id}:badge`, tb.badge, { lang: languageCode, autoQueue: true })}
                    </Text>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: isRead ? COLORS.greenDark : theme.muted }}>
                      {isRead ? `✓ ${t('learn.pdfAlreadyRead')}` : `${tb.bookPageRange} · ${tb.pageCount} ${t('common.pagesShort')} · ${tb.sizeLabel}`}
                    </Text>
                  </View>
                  <Text style={[styles.chTitle, { color: theme.text, marginTop: 3 }]}>
                    {getDynamicText(`tb:${tb.id}:title`, tb.title, { lang: languageCode, autoQueue: true })}
                  </Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: gTheme.dark, marginTop: 2 }}>
                    {`${tb.bookPageRange} · ${tb.pageCount} ${t('common.pagesShort')} · ${tb.sizeLabel}`}
                  </Text>
                  <View style={{ gap: 7, marginTop: 10 }}>
                    <TouchableOpacity
                      onPress={() => setTextbookModal(tb)}
                      style={[styles.pdfActBtn, { backgroundColor: gTheme.color, width: '100%', flexDirection: 'row', gap: 5 }]}
                    >
                      <Ionicons name="book-outline" size={13} color="#FFFFFF" />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.readChapterPdf')}</Text>
                    </TouchableOpacity>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        onPress={async () => {
                          const res = await downloadAndShareTextbookPdf(tb);
                          if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal mengunduh PDF.'));
                        }}
                        style={[styles.pdfActBtn, { backgroundColor: theme.elevated, flex: 1, flexDirection: 'row', gap: 4 }]}
                      >
                        <Ionicons name="download-outline" size={13} color={theme.text} />
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }} numberOfLines={1}>{t('common.download')}</Text>
                      </TouchableOpacity>
                      {ch ? (
                        <TouchableOpacity
                          onPress={() => setPdfModal({ chapter: ch, type: 'cheatsheet' })}
                          style={[styles.pdfActBtn, { backgroundColor: theme.amberSoft, flex: 1, flexDirection: 'row', gap: 4 }]}
                        >
                          <Ionicons name="flash-outline" size={12} color="#B45309" />
                          <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309' }} numberOfLines={1}>{t('learn.openCheatSheet')}</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </View>
              );
            })}

            {(pdfTypeFilter === 'all' || pdfTypeFilter === 'textbook') && userGrade === 12 && visibleReviewSlices.length > 0 ? (
              <View style={{ gap: 8, padding: 10, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: theme.indigo, backgroundColor: theme.bgSoft }}>
                <Text style={{ fontSize: 13, fontWeight: '900', color: theme.indigo }}>
                  {t('learn.utbkAppendixTitle')}
                </Text>
                {visibleReviewSlices.map((tb) => {
                  const isRead = isTbRead(tb.id);
                  return (
                    <View key={tb.id} style={[styles.pdfCard, { backgroundColor: theme.card, borderColor: isRead ? COLORS.green : theme.border }]}>
                      <View style={styles.rowBetween}>
                        <Text style={{ fontSize: 11, fontWeight: '900', color: theme.indigo }}>
                          {getDynamicText(`tb:${tb.id}:badge`, tb.badge, { lang: languageCode, autoQueue: true })}
                        </Text>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: isRead ? COLORS.greenDark : theme.muted }}>
                          {isRead ? `✓ ${t('learn.pdfAlreadyRead')}` : `${tb.bookPageRange} · ${tb.sizeLabel}`}
                        </Text>
                      </View>
                      <Text style={[styles.chTitle, { color: theme.text, marginTop: 3 }]}>
                        {getDynamicText(`tb:${tb.id}:title`, tb.title, { lang: languageCode, autoQueue: true })}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                        <TouchableOpacity
                          onPress={() => setTextbookModal(tb)}
                          style={[styles.pdfActBtn, { backgroundColor: COLORS.indigo, flex: 1, flexDirection: 'row', gap: 5 }]}
                        >
                          <Ionicons name="book-outline" size={13} color="#FFFFFF" />
                          <Text style={{ fontSize: 11.5, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.readChapterPdf')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={async () => {
                            const res = await downloadAndShareTextbookPdf(tb);
                            if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal mengunduh PDF.'));
                          }}
                          style={[styles.pdfActBtn, { backgroundColor: theme.elevated, flexDirection: 'row', gap: 4 }]}
                        >
                          <Ionicons name="download-outline" size={13} color={theme.text} />
                          <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }}>{t('common.download')}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {(pdfTypeFilter === 'all' || pdfTypeFilter === 'cheatsheet') && visibleChapters.map((ch) => {
              const csId = `${ch.id}-cheatsheet`;
              const isRead = isTbRead(csId);
              return (
                <View key={csId} style={[styles.pdfCard, { backgroundColor: theme.card, borderColor: isRead ? COLORS.green : theme.border }]}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: '#B45309' }}>{`${t('learn.openCheatSheet')} · ${t('common.chapterWord')} ${ch.no}`}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: isRead ? COLORS.greenDark : theme.muted }}>
                      {isRead ? `✓ ${t('learn.pdfAlreadyRead')}` : `2 ${t('common.pagesShort')} · +15 XP`}
                    </Text>
                  </View>
                  <Text style={[styles.chTitle, { color: theme.text }]}>{stripChapterPrefix(ch.title)}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                    <TouchableOpacity
                      onPress={() => setPdfModal({ chapter: ch, type: 'cheatsheet' })}
                      style={[styles.pdfActBtn, { backgroundColor: gTheme.color, flex: 1, flexDirection: 'row', gap: 6 }]}
                    >
                      <Ionicons name="flash-outline" size={14} color="#FFFFFF" />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.readSummary')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={async () => {
                        const res = await downloadAndSharePdf(ch, 'cheatsheet');
                        if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal menyiapkan PDF.'));
                      }}
                      style={[styles.pdfActBtn, { backgroundColor: theme.elevated, flexDirection: 'row', gap: 6 }]}
                    >
                      <Ionicons name="download-outline" size={14} color={theme.text} />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: theme.text }}>{t('common.download')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {libTab === 'bookmarks' && (
          bookmarkedGradeVideos.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Ionicons name="bookmark-outline" size={28} color={theme.muted} style={{ marginBottom: 6 }} />
              <Text style={{ fontWeight: '800', fontSize: 14, color: theme.text }}>{t('learn.noBookmarks')}</Text>
              <Text style={{ fontSize: 12, color: theme.muted, marginTop: 4, textAlign: 'center' }}>
                {t('learn.noBookmarksHint')}
              </Text>
            </View>
          ) : (
            bookmarkedGradeVideos.map((v) => {
              const ch = gradeChapters.find((c) => c.id === v.chapterId);
              const done = watchedList.includes(v.id);
              return (
                <TouchableOpacity
                  key={v.id}
                  onPress={() => ch && openChapterModal(ch, v.id)}
                  style={[styles.chCardWrap, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <View style={styles.chCardTop}>
                    <View style={{ flex: 1 }}>
                      <T style={{ fontSize: 11, fontWeight: '900', color: gTheme.dark }}>{`${v.categoryPill} · ${v.duration}`}</T>
                      <Text style={[styles.chTitle, { color: theme.text }]}>{v.title}</Text>
                      <Text style={[styles.chSub, { color: theme.muted }]}>{`${ch?.title || v.chapterTitle} · ${v.channel}`}</Text>
                    </View>
                    <Ionicons name={done ? 'checkmark-circle' : 'play-circle'} size={24} color={done ? COLORS.green : gTheme.color} />
                  </View>
                </TouchableOpacity>
              );
            })
          )
        )}
      </ScrollView>

      <Modal
        visible={Boolean(activeReaderChapter)}
        animationType="slide"
        onRequestClose={() => setReaderChapter(null)}
      >
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={[styles.modalHead, { paddingTop: topHeaderPad, backgroundColor: theme.card, borderBottomColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.indigo }}>
                {formatShortPosBadge(activeReaderChapter, t)} · {t('common.gradeLabel', { grade: activeReaderChapter?.grade_level || userGrade })} · {(activeReaderChapter?.videos || []).length} {t('common.videos')}
              </Text>
              <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }} numberOfLines={2}>
                {activeReaderChapter?.title}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setReaderChapter(null)} style={[styles.closeBtn, { backgroundColor: theme.elevated }]}>
              <Ionicons name="close" size={22} color={theme.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: bottomPad + 24, gap: 12 }}>
            <View style={[styles.modalBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Ionicons name="videocam-outline" size={16} color={theme.indigo} />
                <Text style={[styles.modalBoxTitle, { color: theme.text, marginBottom: 0 }]}>{t('learn.openMaterialVideos')}</Text>
              </View>
              {(activeReaderChapter?.videos || []).map((v, i) => {
                const isAct = activeVid && v.id === activeVid.id;
                const done = watchedList.includes(v.id);
                const bm = bookmarkList.includes(v.id);
                return (
                  <TouchableOpacity
                    key={v.id}
                    onPress={() => {
                      setSelectedVidId(v.id);
                      setNoteDraft(state?.videoNotes?.[v.id] || '');
                    }}
                    style={[styles.ytBtn, { marginTop: i > 0 ? 8 : 2, borderWidth: 1.5, borderColor: isAct ? gTheme.color : 'transparent', backgroundColor: isAct ? gTheme.soft : theme.elevated }]}
                  >
                    <Ionicons name={done ? 'checkmark-circle' : 'logo-youtube'} size={22} color={done ? COLORS.green : '#EF4444'} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <T style={{ fontSize: 10.5, fontWeight: '900', color: gTheme.dark }}>
                          {`${v.categoryPill} · ${v.duration}`}
                        </T>
                        {bm && <Ionicons name="bookmark" size={11} color={COLORS.amberDark} />}
                      </View>
                      <Text style={[styles.ytTitle, { color: theme.text }]}>{`${i + 1}. ${v.title}`}</Text>
                      <Text style={[styles.ytSub, { color: theme.muted }]}>{v.channel}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {activeVid && (
                <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.border, gap: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    <TouchableOpacity
                      onPress={() => activeVid.url && Linking.openURL(activeVid.url)}
                      style={[styles.pdfActBtn, { backgroundColor: '#EF4444', flex: 1, flexDirection: 'row', gap: 5 }]}
                    >
                      <Ionicons name="play" size={13} color="#FFFFFF" />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.playVideoBtn')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        const added = watchVideoItem(activeVid.id, activeReaderChapter.id);
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                        Alert.alert(
                          added ? t('learn.markWatched') : t('learn.watchedDone'),
                          added ? tr('Progres video dan +20 XP tersimpan!') : tr('Video ini sudah kamu tandai selesai.')
                        );
                      }}
                      style={[styles.pdfActBtn, { backgroundColor: COLORS.green, flex: 1, flexDirection: 'row', gap: 5 }]}
                    >
                      <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
                      <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>
                        {watchedList.includes(activeVid.id) ? t('learn.watchedDone') : t('learn.markWatched')}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => {
                        toggleVideoBookmark(activeVid.id);
                        Haptics.selectionAsync().catch(() => {});
                      }}
                      style={[
                        styles.pdfActBtn,
                        {
                          backgroundColor: bookmarkList.includes(activeVid.id) ? theme.amberSoft : theme.elevated,
                          flex: 1,
                          flexDirection: 'row',
                          gap: 5,
                        },
                      ]}
                    >
                      <Ionicons
                        name={bookmarkList.includes(activeVid.id) ? 'bookmark' : 'bookmark-outline'}
                        size={14}
                        color={bookmarkList.includes(activeVid.id) ? theme.amberDark : theme.text}
                      />
                      <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>
                        {bookmarkList.includes(activeVid.id) ? t('learn.bookmarked') : t('learn.saveBookmark')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setReaderChapter(null);
                        navigation.navigate('EkoTutor', {
                          prefillPrompt: `Saya sedang menonton video "${activeVid.title}" pada ${activeReaderChapter.title}. Tolong jelaskan konsep intinya & berikan 1 contoh soal HOTS!`,
                        });
                      }}
                      style={[styles.pdfActBtn, { backgroundColor: theme.indigoSoft, flex: 1, flexDirection: 'row', gap: 5 }]}
                    >
                      <Ionicons name="sparkles-outline" size={14} color={theme.indigo} />
                      <Text style={{ fontSize: 12, fontWeight: '800', color: theme.indigo }}>{t('learn.askTutorVideo')}</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
                    <Ionicons name="create-outline" size={14} color={theme.text} />
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }}>
                      {t('learn.videoNoteLabel')}
                    </Text>
                  </View>
                  <TextInput
                    value={noteDraft}
                    onChangeText={setNoteDraft}
                    multiline
                    placeholder={t('learn.videoNotePlaceholder')}
                    placeholderTextColor={theme.faint}
                    style={[styles.noteInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
                  />
                  <TouchableOpacity
                    onPress={() => {
                      saveVideoNote(activeVid.id, noteDraft);
                      Alert.alert(t('learn.noteSavedTitle'), t('learn.noteSavedSub'));
                    }}
                    style={[styles.pdfActBtn, { backgroundColor: COLORS.indigo, flexDirection: 'row', gap: 6 }]}
                  >
                    <Ionicons name="save-outline" size={14} color="#FFFFFF" />
                    <Text style={{ fontSize: 12, fontWeight: '900', color: '#FFFFFF' }}>{t('learn.saveVideoNoteBtn')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={[styles.modalBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Ionicons name="book-outline" size={16} color={theme.indigo} />
                <Text style={[styles.modalBoxTitle, { color: theme.text, marginBottom: 0 }]}>{t('learn.tabPdfs')}</Text>
              </View>
              {activeReaderChapter ? (() => {
                const tb = getTextbookForChapter(activeReaderChapter.id);
                const tbDone = tb ? isTbRead(tb.id) : false;
                const csDone = isTbRead(`${activeReaderChapter.id}-cheatsheet`);
                return (
                  <>
                    {tb ? (
                      <View style={[styles.rowPdfMini, { borderTopColor: theme.border }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>
                            {getDynamicText(`tb:${tb.id}:short`, `${tb.badge} — ${tb.shortTitle}`, { lang: languageCode, autoQueue: true })}
                          </Text>
                          <Text style={{ fontSize: 11, color: theme.muted }}>
                            {`${tb.bookPageRange} · ${tb.pageCount} ${t('common.pagesShort')} · ${tb.sizeLabel} · ${tbDone ? t('learn.pdfAlreadyRead') : t('learn.unreadLabel')}`}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => setTextbookModal(tb)}
                          style={[styles.pdfMiniBtn, { backgroundColor: gTheme.color, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                        >
                          <Ionicons name="book-outline" size={12} color="#FFFFFF" />
                          <Text style={{ fontSize: 11, fontWeight: '900', color: '#FFFFFF' }}>{t('common.open')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={async () => {
                            const res = await downloadAndShareTextbookPdf(tb);
                            if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal mengunduh PDF.'));
                          }}
                          style={[styles.pdfMiniBtn, { backgroundColor: theme.elevated }]}
                        >
                          <Ionicons name="download-outline" size={14} color={theme.text} />
                        </TouchableOpacity>
                      </View>
                    ) : null}
                    <View style={[styles.rowPdfMini, { borderTopColor: theme.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>{t('learn.openCheatSheet')}</Text>
                        <Text style={{ fontSize: 11, color: theme.muted }}>
                          {`2 ${t('common.pagesShort')} · ${csDone ? t('learn.pdfAlreadyRead') : t('learn.unreadLabel')}`}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setPdfModal({ chapter: activeReaderChapter, type: 'cheatsheet' })}
                        style={[styles.pdfMiniBtn, { backgroundColor: '#F59E0B', flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                      >
                        <Ionicons name="flash-outline" size={12} color="#FFFFFF" />
                        <Text style={{ fontSize: 11, fontWeight: '900', color: '#FFFFFF' }}>{t('common.open')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => downloadAndSharePdf(activeReaderChapter, 'cheatsheet')}
                        style={[styles.pdfMiniBtn, { backgroundColor: theme.elevated }]}
                      >
                        <Ionicons name="download-outline" size={14} color={theme.text} />
                      </TouchableOpacity>
                    </View>
                  </>
                );
              })() : null}
            </View>

            <View style={[styles.modalBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.modalBoxTitle, { color: theme.text }]}>{t('learn.chapterSummaryTitle')}</Text>
              {(activeReaderChapter?.sections || []).map((s, idx) => (
                <View key={idx} style={{ marginTop: 8 }}>
                  <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>{`• ${s.h}`}</Text>
                  <Text style={[styles.modalBodyTxt, { color: theme.textSecondary }]}>{s.p}</Text>
                </View>
              ))}
              {(activeReaderChapter?.keyPoints || []).length > 0 && (
                <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.border }}>
                  <Text style={{ fontWeight: '800', fontSize: 12.5, color: theme.text, marginBottom: 4 }}>{t('learn.keyPointsTitle')}</Text>
                  {activeReaderChapter.keyPoints.map((kp, i) => (
                    <Text key={i} style={[styles.modalBodyTxt, { color: theme.textSecondary }]}>{`• ${kp}`}</Text>
                  ))}
                </View>
              )}
            </View>

            {(activeReaderChapter?.formulas || []).length > 0 && (
              <View style={[styles.modalBox, { backgroundColor: COLORS.indigoSoft }]}>
                <Text style={[styles.modalBoxTitle, { color: COLORS.indigoDark }]}>{t('learn.formulasTitle')}</Text>
                {activeReaderChapter.formulas.map((f, i) => (
                  <Text key={i} style={{ fontWeight: '800', fontSize: 13, color: COLORS.ink, marginTop: 4 }}>
                    {f.name}: {f.f}
                  </Text>
                ))}
              </View>
            )}

            {activeReaderChapter?.example && (
              <View style={[styles.modalBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.modalBoxTitle, { color: theme.text }]}>{t('learn.exampleTitle')}</Text>
                {activeReaderChapter.example.q ? (
                  <Text style={[styles.modalBodyTxt, { color: theme.text, fontWeight: '700', marginBottom: 6 }]}>{activeReaderChapter.example.q}</Text>
                ) : null}
                {(activeReaderChapter.example.steps || []).map((st, idx) => (
                  <Text key={idx} style={[styles.modalBodyTxt, { color: theme.textSecondary }]}>{`${idx + 1}. ${st}`}</Text>
                ))}
                {activeReaderChapter.example.answer ? (
                  <View style={{ marginTop: 8, backgroundColor: theme.accentSoft, padding: 10, borderRadius: 10 }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.accentDark }}>
                      {`${t('learn.finalResultLabel')} ${activeReaderChapter.example.answer}`}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}

            <TactileButton
              title={t('learn.markArticleDone')}
              onPress={() => {
                markChapterStudied(activeReaderChapter.id);
                setReaderChapter(null);
              }}
            />
          </ScrollView>
        </View>
      </Modal>

      {/* MODAL PEMBACA PDF DALAM APLIKASI (+15 XP & UNDUH .PDF) */}
      <Modal
        visible={Boolean(activePdfDoc)}
        animationType="slide"
        onRequestClose={() => setPdfModal(null)}
      >
        <View style={{ flex: 1, backgroundColor: theme.bgSoft }}>
          <View style={[styles.modalHead, { paddingTop: topHeaderPad, backgroundColor: theme.card, borderBottomColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: activePdfDoc?.palette?.main || COLORS.indigo }}>
                {activePdfDoc?.badge} · {activePdfDoc?.palette?.label}
              </Text>
              <T style={{ fontSize: 15, fontWeight: '900', color: theme.text }} numberOfLines={2}>
                {activePdfDoc?.title}
              </T>
            </View>
            <TouchableOpacity onPress={() => setPdfModal(null)} style={[styles.closeBtn, { backgroundColor: theme.elevated }]}>
              <Ionicons name="close" size={22} color={theme.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: bottomPad + 24, gap: 14 }}>
            {(activePdfDoc?.pages || []).map((pg, pIdx) => (
              <View key={pIdx} style={styles.pdfPaper}>
                <View style={[styles.pdfPaperHead, { backgroundColor: activePdfDoc.palette.main }]}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#E0F2FE' }}>{pg.tag}</Text>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: '#FFFFFF', marginTop: 4 }}>{pg.heading}</Text>
                </View>
                <View style={{ padding: 14, gap: 10 }}>
                  {(pg.sections || []).map((sec, sIdx) => (
                    <View key={sIdx} style={{ gap: 4 }}>
                      <Text style={{ fontSize: 13.5, fontWeight: '900', color: COLORS.ink }}>{sec.title}</Text>
                      {sec.text ? <Text style={styles.modalBodyTxt}>{sec.text}</Text> : null}
                      {(sec.bullets || []).map((b, bi) => (
                        <Text key={bi} style={{ fontSize: 12.5, color: COLORS.ink2, paddingLeft: 8 }}>• {b}</Text>
                      ))}
                      {(sec.formulas || []).map((f, fi) => (
                        <View key={fi} style={{ backgroundColor: COLORS.indigoSoft, padding: 10, borderRadius: 10 }}>
                          <Text style={{ fontSize: 11, fontWeight: '900', color: COLORS.indigoDark }}>{f.name}</Text>
                          <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.ink, marginTop: 2 }}>{f.f}</Text>
                        </View>
                      ))}
                      {sec.answer ? (
                        <View style={{ backgroundColor: '#ECFDF5', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#A7F3D0' }}>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: '#065F46' }}>{sec.answer}</Text>
                        </View>
                      ) : null}
                    </View>
                  ))}
                </View>
              </View>
            ))}

            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
              <TactileButton
                title={t('common.downloadPdf')}
                color={COLORS.indigo}
                borderBottomColor={COLORS.indigoDark}
                onPress={async () => {
                  if (!pdfModal) return;
                  const res = await downloadAndSharePdf(pdfModal.chapter, pdfModal.type);
                  if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal menyiapkan PDF.'));
                }}
                style={{ flex: 1 }}
              />
              <TactileButton
                title={activePdfDoc && pdfReadList.includes(activePdfDoc.id) ? t('learn.pdfAlreadyRead') : t('learn.markPdfDone')}
                onPress={() => {
                  if (!activePdfDoc) return;
                  const added = markPdfRead(activePdfDoc.id, activePdfDoc.chapterId);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                  Alert.alert(added ? t('learn.markPdfDone') : t('learn.pdfAlreadyRead'), added ? tr('+15 XP ditambahkan & tercatat di Misi Harian!') : tr('Dokumen ini sudah ditandai selesai.'));
                }}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={Boolean(textbookModal)}
        animationType="slide"
        transparent
        onRequestClose={() => setTextbookModal(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: theme.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: bottomPad + 18, gap: 8 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 11.5, fontWeight: '900', color: gTheme.dark }}>
                {textbookModal?.badge
                  ? getDynamicText(`tb:${textbookModal.id}:badge`, textbookModal.badge, { lang: languageCode, autoQueue: true })
                  : t('learn.officialBookBadge', { grade: userGrade })}
              </Text>
              <TouchableOpacity
                onPress={() => setTextbookModal(null)}
                style={[styles.closeBtn, { backgroundColor: theme.elevated }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }}>
              {textbookModal ? getDynamicText(`tb:${textbookModal.id}:title`, textbookModal.title, { lang: languageCode, autoQueue: true }) : ''}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: gTheme.dark }}>
              {`${textbookModal?.bookPageRange || ''} · ${textbookModal?.pageCount || 0} ${t('common.pagesShort')} · ${textbookModal?.sizeLabel || ''}`}
            </Text>
            <Text style={{ fontSize: 12.5, color: theme.muted, lineHeight: 19 }}>
              {textbookModal?.subtitle ? getDynamicText(`tb:${textbookModal.id}:sub`, textbookModal.subtitle, { lang: languageCode, autoQueue: true }) : ''}
            </Text>
            <View style={{ gap: 10, marginTop: 10 }}>
              <TactileButton
                title={t('learn.readChapterPdf')}
                color={gTheme.color}
                borderBottomColor={gTheme.dark}
                onPress={async () => {
                  if (!textbookModal) return;
                  const res = await openTextbookPdfInBrowser(textbookModal);
                  if (!res.ok) Alert.alert(t('learn.readChapterPdf'), res.error || tr('Tidak dapat membuka buku paket.'));
                }}
              />
              <TactileButton
                title={t('common.downloadPdf')}
                color={COLORS.indigo}
                borderBottomColor={COLORS.indigoDark}
                onPress={async () => {
                  if (!textbookModal) return;
                  const res = await downloadAndShareTextbookPdf(textbookModal);
                  if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal mengunduh PDF.'));
                }}
              />
              <TactileButton
                title={textbookModal && isTbRead(textbookModal.id) ? `✓ ${t('learn.pdfAlreadyRead')}` : t('learn.markPdfDone')}
                color={COLORS.green}
                borderBottomColor={COLORS.greenDark}
                onPress={() => {
                  if (!textbookModal) return;
                  const added = markPdfRead(textbookModal.id, textbookModal.primaryChapterId || null);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                  Alert.alert(
                    added ? t('learn.markPdfDone') : t('learn.pdfAlreadyRead'),
                    added ? tr('+15 XP ditambahkan & status baca tersinkron ke akunmu!') : tr('Buku paket ini sudah ditandai selesai dibaca.')
                  );
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL IZIN NOTIFIKASI PERTAMA KALI (EXPO-NOTIFICATIONS) */}
      <Modal visible={notifModalOpen} transparent animationType="fade" onRequestClose={handleSkipNotifs}>
        <View style={{ flex: 1, backgroundColor: 'rgba(15,23,42,0.58)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: theme.card, borderRadius: 22, padding: 22, borderWidth: borderWidth, borderColor: theme.border, gap: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="notifications-outline" size={26} color={theme.accent} />
            </View>
            <Text style={{ fontSize: fs(17), fontWeight: '900', color: theme.text }}>
              {t('notif.promptTitle')}
            </Text>
            <Text style={{ fontSize: fs(13), fontWeight: '600', color: theme.muted, lineHeight: 20 }}>
              {t('notif.promptBody')}
            </Text>
            <View style={{ gap: 8, marginTop: 6 }}>
              <TactileButton title={t('notif.promptAllow')} onPress={handleAllowNotifs} />
              <TouchableOpacity onPress={handleSkipNotifs} style={{ paddingVertical: 10, alignItems: 'center' }}>
                <Text style={{ fontSize: fs(13), fontWeight: '800', color: theme.muted }}>{t('notif.promptLater')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <QuizBattleModal
        visible={speedOpen}
        title={getDynamicText(`dash:speedTitle:${userGrade}`, `Tantangan Kilat Kelas ${userGrade}`, { lang: languageCode, autoQueue: true })}
        subtitle={getDynamicText('dash:speedSub', 'Jawab 5 soal dalam 60 detik (+30 XP / jawaban benar)', { lang: languageCode, autoQueue: true })}
        questions={speedQuestions}
        timeLimitSec={60}
        onQuestionCorrect={() => addXP(30)}
        onFinish={() => {}}
        onClose={() => setSpeedOpen(false)}
      />

      {syncToast ? (
        <View
          pointerEvents="none"
          style={[
            styles.syncToast,
            {
              bottom: bottomPad + 14,
              backgroundColor: syncToast.ok ? '#065F46' : '#991B1B',
              borderColor: syncToast.ok ? '#34D399' : '#FCA5A5',
            },
          ]}
        >
          <Ionicons
            name={syncToast.ok ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={16}
            color="#FFFFFF"
          />
          <Text style={styles.syncToastTxt} numberOfLines={2}>
            {syncToast.text}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: 16, gap: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 17.5, fontWeight: '800', color: COLORS.ink },
  gradeLockedPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99, borderWidth: 1, alignSelf: 'flex-start' },
  gradeLockedTxt: { fontSize: 11, fontWeight: '700' },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...UI.subtleShadow,
  },
  syncMiniDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 99,
  },

  /* Hero Card Ekspedisi Modern */
  heroBanner: {
    borderRadius: 20,
    padding: 16,
    gap: 14,
    elevation: 4,
    shadowColor: '#047857',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroEyebrowRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  heroEyebrowPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroEyebrowTxt: { fontSize: 11, fontWeight: '700', color: '#ECFDF5' },
  heroSeasonPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(15, 23, 42, 0.24)',
    borderWidth: 1,
    borderColor: 'rgba(254, 243, 199, 0.35)',
  },
  heroSeasonTxt: { fontSize: 10.5, fontWeight: '800', color: '#FEF3C7' },
  heroLeagueTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF' },
  heroXpLine: { fontSize: 14, fontWeight: '800', color: '#FEF3C7', marginTop: 2 },
  heroXpSub: { fontSize: 12, fontWeight: '600', color: '#D1FAE5' },
  heroTotalSub: { fontSize: 11.5, fontWeight: '600', color: '#D1FAE5', marginTop: 2 },
  heroEmblemWrap: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroProgWrap: { gap: 6 },
  heroProgTrack: { height: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' },
  heroProgFill: { height: '100%', borderRadius: 99, backgroundColor: '#FDE68A' },
  heroNextHint: { fontSize: 11.5, fontWeight: '600', color: '#D1FAE5' },
  heroCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  heroCtaTxt: { fontSize: 14, fontWeight: '800', color: '#047857' },

  /* Surface Cards (1px soft border + subtle shadow) */
  surfaceCard: {
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    gap: 10,
    ...UI.cardShadow,
  },
  streakTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  softIconCircle: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  cardSectionTitle: { fontSize: 14, fontWeight: '800' },
  weekDotsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dayDot: { width: 23, height: 23, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dayDotOn: { backgroundColor: '#F97316', borderColor: '#EA580C' },
  dayDotTxt: { fontSize: 10, fontWeight: '800' },
  dayDotTxtOn: { color: '#FFFFFF' },
  dailyDivider: { height: 1, width: '100%' },
  rowBetweenTight: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  warmProgTrack: { height: 8, borderRadius: 99, overflow: 'hidden' },
  warmProgFill: { height: '100%', borderRadius: 99, backgroundColor: '#F59E0B' },

  softPillBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  gradeMapBadge: { fontSize: 12, fontWeight: '800', flex: 1 },
  gradeMapTitle: { fontSize: 14.5, fontWeight: '800', lineHeight: 20 },
  pillarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pillarItem: { width: '48.2%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 11 },
  pillarTxt: { flex: 1, fontSize: 11, fontWeight: '600', lineHeight: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 },

  /* 2x2 Stats Grid */
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    width: '48.2%',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    gap: 6,
    ...UI.cardShadow,
  },
  statTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  statIconWrap: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  statLabel: { flex: 1, fontSize: 11.5, fontWeight: '700' },
  statVal: { fontSize: 20, fontWeight: '900' },
  miniBarTrack: { height: 5, borderRadius: 99, overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 99 },
  statSub: { fontSize: 11, fontWeight: '600' },

  /* 3 Soft-Surface Quick Actions */
  quickActionRow: { flexDirection: 'row', gap: 10 },
  quickActionCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    alignItems: 'center',
    gap: 5,
    ...UI.cardShadow,
  },
  quickActionCircle: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  quickActionTitle: { fontSize: 12.5, fontWeight: '800' },
  quickActionSub: { fontSize: 10.5, fontWeight: '600' },

  /* Section & Segmented Control */
  sectionHeader: { marginTop: 4, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  fullScreenPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  segmentedTrack: { flexDirection: 'row', padding: 4, borderRadius: 14, borderWidth: 1, gap: 4 },
  segmentedTab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentedTabActive: { borderWidth: 1, ...UI.subtleShadow },
  segmentedTabTxt: { fontSize: 12.5, fontWeight: '700' },

  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, height: 44 },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.ink },

  chCardWrap: { padding: 14, borderRadius: 18, borderWidth: 1, gap: 10, ...UI.cardShadow },
  chTopBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chBadge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
  chPctPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  chTitle: { fontSize: 14, fontWeight: '800', color: COLORS.ink, lineHeight: 20 },
  chSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted },
  quickPdfRow: { flexDirection: 'row', gap: 8, paddingTop: 10, borderTopWidth: 1 },
  quickPdfChip: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 11, borderWidth: 1, alignItems: 'center' },
  quickPdfTxt: { fontSize: 11.5, fontWeight: '700' },

  filterPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 99, borderWidth: 1, marginRight: 8 },
  filterPillActive: { backgroundColor: COLORS.greenDark, borderColor: COLORS.greenDark },
  filterPillTxt: { fontSize: 12, fontWeight: '700' },
  pdfCard: { borderRadius: 18, padding: 15, borderWidth: 1, ...UI.cardShadow },
  pdfActBtn: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emptyBox: { borderRadius: 18, padding: 26, alignItems: 'center', borderWidth: 1, ...UI.cardShadow },
  modalHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1.5, borderBottomColor: COLORS.border },
  closeBtn: { width: 36, height: 36, borderRadius: 11, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 15, borderWidth: 1.5, borderColor: COLORS.border },
  modalBoxTitle: { fontSize: 14, fontWeight: '900', color: COLORS.ink, marginBottom: 6 },
  modalBodyTxt: { fontSize: 13, fontWeight: '600', color: COLORS.ink2, lineHeight: 20 },
  ytBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, backgroundColor: COLORS.bg },
  ytTitle: { fontSize: 12.5, fontWeight: '800', color: COLORS.ink },
  ytSub: { fontSize: 11, fontWeight: '600', color: COLORS.muted },
  noteInput: { minHeight: 68, backgroundColor: COLORS.bg, borderRadius: 11, borderWidth: 1.5, borderColor: COLORS.border, padding: 10, fontSize: 12.5, fontWeight: '600', color: COLORS.ink, textAlignVertical: 'top' },
  rowPdfMini: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  pdfMiniBtn: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9 },
  pdfPaper: { backgroundColor: '#FFFFFF', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#CBD5E1' },
  pdfPaperHead: { padding: 16 },
  syncToast: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  syncToastTxt: { flex: 1, fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },
});
