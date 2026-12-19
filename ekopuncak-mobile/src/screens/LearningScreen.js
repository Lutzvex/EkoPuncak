// Layar Belajar & Materi (Grade-Locked · Expo SDK 58)
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useSyncState } from '../context/SyncStateContext';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { CHAPTERS, DAILY_SPEED_QS, MOUNTAIN_BANK } from '../data/curriculum-data';
import { radius, spacing, typography } from '../theme/tokens';
import { AnimatedProgressBar, AppButton, AppCard, CelebrationModal, EmptyState, SkeletonBox, StatusBarShield, triggerHaptic } from '../components/ui';
import QuizBattleModal from '../components/QuizBattleModal';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';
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
import { COLORS, GRADE_THEME } from '../theme/colors';
import { T, useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateChapterFullObject, translateChapterMetaObject, translatePdfDocObject } from '../i18n/content-translator';
import TactileButton from '../components/TactileButton';
import SunMoonIcon from '../components/SunMoonIcon';
import OsnLearningSection from '../components/OsnLearningSection';

export default function LearningScreen({ navigation, route, embedded = false, onOpenHotsTab }) {
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const tabletContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;
  const readingContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const sheetTabletStyle = isTablet
    ? { maxWidth: contentMaxWidth.sheet, width: '100%', alignSelf: 'center', borderRadius: 24 }
    : null;
  const tabletCardWidth = isTablet ? { width: '48.8%' } : null;
  const topHeaderPad = Platform.OS === 'android' ? Math.max(insets.top + 8, 22) : Math.max(insets.top + 4, 16);
  const bottomPad = Math.max(insets.bottom, 16);

  const {
    state,
    userGrade: ctxUserGrade,
    seasonState,
    unifiedProgress,
    markChapterStudied,
    watchVideoItem,
    toggleVideoBookmark,
    saveVideoNote,
    markPdfRead,
    addXP,
  } = useSyncState();
  const { theme, isDark, languageCode, t, tr } = useTheme();
  const trTick = useContentTranslationTick();

  const initialTab = route?.params?.initialTab === 'pdfs' ? 'pdfs' : 'curriculum';
  const [mainTab, setMainTab] = useState(initialTab); // 'curriculum' | 'pdfs'
  const [videoFilter, setVideoFilter] = useState('all'); // 'all' | 'bookmarks'
  const [pdfFilter, setPdfFilter] = useState('all'); // 'all' | 'textbook' | 'cheatsheet'
  const [searchQuery, setSearchQuery] = useState('');

  const [readerChapter, setReaderChapter] = useState(null);
  const [selectedVidId, setSelectedVidId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [cheatSheetModal, setCheatSheetModal] = useState(null); // chapter object
  const [textbookModal, setTextbookModal] = useState(null); // textbook item
  const [busyAction, setBusyAction] = useState(false);
  const [chapterQuiz, setChapterQuiz] = useState(null); // { chapter, questions }
  const [materiCelebration, setMateriCelebration] = useState(null);
  const [solunaName, setSolunaName] = useState('Luna');

  useEffect(() => {
    const uid = state?.user?.id;
    if (!uid) return;
    readCachedSolunaSnapshot(uid).then((snap) => {
      if (snap?.name) setSolunaName(snap.name);
    });
  }, [state?.user?.id]);

  const userGrade = Number(ctxUserGrade) || Number(state?.user?.kelas || state?.grade) || 11;
  const gTheme = GRADE_THEME[userGrade] || GRADE_THEME[11];

  const watchedList = useMemo(() => (Array.isArray(state?.videosWatched) ? state.videosWatched : []), [state?.videosWatched]);
  const bookmarkList = useMemo(() => (Array.isArray(state?.videoBookmarks) ? state.videoBookmarks : []), [state?.videoBookmarks]);
  const pdfReadList = useMemo(() => (Array.isArray(state?.pdfsRead) ? state.pdfsRead : []), [state?.pdfsRead]);

  const isPdfRead = (id) => {
    if (!id) return false;
    const bare = String(id).replace(/\.pdf$/i, '');
    return pdfReadList.includes(id) || pdfReadList.includes(bare) || pdfReadList.includes(`${bare}.pdf`);
  };

  const openSolunaDrill = (chObj) => {
    triggerHaptic('selection');
    const rawTitle = String(chObj?.title || '').trim();
    const topic = rawTitle ? `${rawTitle} (Ekonomi Kelas ${userGrade})` : `Ekonomi Kelas ${userGrade}`;
    navigation.navigate('Soluna', { topic, mode: 'drill' });
  };

  const openTutorForChapter = (chObj) => {
    triggerHaptic('light');
    const rawTitle = String(chObj?.title || '').trim();
    const prompt = rawTitle
      ? `Jelaskan konsep inti bab "${rawTitle}" (Ekonomi Kelas ${userGrade}) secara ringkas beserta 1 contoh soal HOTS dan pembahasannya.`
      : `Bantu rangkum materi inti Ekonomi Kelas ${userGrade} beserta contoh soal HOTS.`;
    navigation.navigate('EkoTutor', { prefillPrompt: prompt, nonce: Date.now() });
  };

  const openChapterQuickCheck = (chObj) => {
    if (!chObj) return;
    markChapterStudied(chObj.id);
    const trailKey = userGrade === 10 ? 'mikro' : userGrade === 12 ? 'akuntansi' : 'makro';
    const bankForTrail = MOUNTAIN_BANK?.[trailKey] || {};
    const posKey = Number(chObj.pos || chObj.no || 1);
    const directPool = Array.isArray(bankForTrail[posKey]) ? bankForTrail[posKey] : [];
    const fallbackPool = Object.values(bankForTrail).flat();
    const combined = [...directPool, ...fallbackPool, ...DAILY_SPEED_QS];
    const picked3 = combined.slice(0, 3);
    setReaderChapter(null);
    setChapterQuiz({ chapter: chObj, questions: picked3 });
  };

  const gradeChapters = useMemo(
    () =>
      CHAPTERS
        .filter((c) => Number(c.kelas || c.grade_level) === userGrade)
        .map((c) => translateChapterMetaObject(c, { lang: languageCode, autoQueue: true })),
    [userGrade, languageCode, trTick]
  );
  const gradeVideos = useMemo(() => gradeChapters.flatMap((c) => c.videos || []), [gradeChapters]);
  const bookmarkedGradeVideos = useMemo(
    () => gradeVideos.filter((v) => bookmarkList.includes(v.id)),
    [gradeVideos, bookmarkList]
  );

  const officialBook = useMemo(() => getOfficialBook(userGrade), [userGrade]);
  const chapterSlices = useMemo(() => getChapterSlices(userGrade), [userGrade]);
  const reviewSlices = useMemo(() => getReviewUtbkSlices(userGrade), [userGrade]);
  const allGradeTextbooks = useMemo(() => getGradeTextbooks(userGrade), [userGrade]);

  const tbReadCount = useMemo(
    () => allGradeTextbooks.filter((tb) => isPdfRead(tb.id)).length,
    [allGradeTextbooks, pdfReadList]
  );
  const videosWatchedCount = useMemo(
    () => gradeVideos.filter((v) => watchedList.includes(v.id)).length,
    [gradeVideos, watchedList]
  );

  const q = searchQuery.trim().toLowerCase();
  const visibleChapters = useMemo(() => {
    if (!q) return gradeChapters;
    return gradeChapters.filter(
      (c) =>
        String(c.title || '').toLowerCase().includes(q) ||
        String(c.subtitle || '').toLowerCase().includes(q) ||
        (c.videos || []).some((v) => String(v.title || '').toLowerCase().includes(q))
    );
  }, [gradeChapters, q]);

  const visibleSlices = useMemo(() => {
    if (!q) return chapterSlices;
    return chapterSlices.filter((tb) =>
      `${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`.toLowerCase().includes(q)
    );
  }, [chapterSlices, q]);

  const visibleReviews = useMemo(() => {
    if (!q) return reviewSlices;
    return reviewSlices.filter((tb) =>
      `${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`.toLowerCase().includes(q)
    );
  }, [reviewSlices, q]);

  const activeReaderChapter = useMemo(() => {
    if (!readerChapter) return null;
    return translateChapterFullObject(readerChapter, { lang: languageCode, autoQueue: true });
  }, [readerChapter, languageCode, trTick]);

  const activeVid = useMemo(() => {
    if (!activeReaderChapter) return null;
    const vids = activeReaderChapter.videos || [];
    return vids.find((v) => v.id === selectedVidId) || vids[0] || null;
  }, [activeReaderChapter, selectedVidId]);

  const activeCheatSheetDoc = useMemo(
    () =>
      cheatSheetModal
        ? translatePdfDocObject(buildPdfDocument(cheatSheetModal, 'cheatsheet'), {
            lang: languageCode,
            autoQueue: true,
          })
        : null,
    [cheatSheetModal, languageCode, trTick]
  );

  const openChapterModal = (ch, vidId = null) => {
    const firstId = vidId || ch?.videos?.[0]?.id || null;
    setReaderChapter(ch);
    setSelectedVidId(firstId);
    setNoteDraft(firstId ? state?.videoNotes?.[firstId] || '' : '');
  };

  const handleOpenTextbookBrowser = async (tb) => {
    setBusyAction(true);
    try {
      const res = await openTextbookPdfInBrowser(tb);
      if (!res.ok) {
        Alert.alert('Gagal Membuka PDF', res.error || 'Tidak dapat membuka buku paket saat ini.');
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleDownloadTextbook = async (tb) => {
    setBusyAction(true);
    try {
      const res = await downloadAndShareTextbookPdf(tb);
      if (!res.ok) {
        Alert.alert('Unduh / Simpan Offline', res.error || 'Gagal mengunduh file PDF.');
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleMarkTextbookRead = (tb) => {
    if (!tb) return;
    const added = markPdfRead(tb.id, tb.primaryChapterId || null);
    triggerHaptic('success');
    Alert.alert(
      added ? tr('Tandai Selesai Dibaca (+15 XP)') : tr('Sudah Dibaca'),
      added
        ? tr('Status baca buku paket & +15 XP telah tersimpan dan disinkronkan ke akunmu!')
        : tr('Buku paket ini sudah ditandai selesai dibaca.')
    );
  };

  const renderTextbookSliceCard = (tb) => {
    const done = isPdfRead(tb.id);
    const linkedChapter = gradeChapters.find((c) => c.id === tb.primaryChapterId);
    return (
      <View
        key={tb.id}
        style={[
          styles.card,
          tabletCardWidth,
          {
            backgroundColor: theme.card,
            borderColor: done ? COLORS.green : theme.border,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <View
            style={[
              styles.badgePill,
              { backgroundColor: tb.section === 'review_utbk' ? theme.indigoSoft : gTheme.soft },
            ]}
          >
            <Text
              style={[
                styles.badgeTxt,
                { color: tb.section === 'review_utbk' ? theme.indigo : gTheme.dark },
              ]}
            >
              {getDynamicText(`tb:${tb.id}:badge`, tb.badge, { lang: languageCode, autoQueue: true })}
            </Text>
          </View>
          {done ? (
            <View style={[styles.badgePill, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="checkmark-circle" size={12} color="#15803D" />
              <Text style={[styles.badgeTxt, { color: '#15803D' }]}>{t('learn.pdfAlreadyRead')}</Text>
            </View>
          ) : (
            <Text style={{ fontSize: 11, fontWeight: '800', color: theme.muted }}>
              {tb.sizeLabel} · +15 XP
            </Text>
          )}
        </View>

        <Text style={[styles.metaRange, { color: gTheme.dark }]}>
          {`${tb.bookPageRange} · ${tb.pageCount} ${t('common.pagesShort')} · ${tb.sizeLabel}`}
        </Text>
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          {getDynamicText(`tb:${tb.id}:title`, tb.title, { lang: languageCode, autoQueue: true })}
        </Text>
        <Text style={[styles.cardSub, { color: theme.muted }]} numberOfLines={2}>
          {getDynamicText(`tb:${tb.id}:sub`, tb.subtitle, { lang: languageCode, autoQueue: true })}
        </Text>

        <View style={{ gap: 8, marginTop: 8 }}>
          <TouchableOpacity
            onPress={() => setTextbookModal(tb)}
            style={[styles.actBtn, { backgroundColor: gTheme.color, width: '100%' }]}
          >
            <Ionicons name="book-outline" size={14} color="#FFFFFF" />
            <Text style={styles.actBtnWhite}>{t('learn.readChapterPdf')}</Text>
          </TouchableOpacity>
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={() => handleDownloadTextbook(tb)}
              style={[styles.actBtn, { backgroundColor: theme.elevated, borderColor: theme.border, borderWidth: 1, flex: 1 }]}
            >
              <Ionicons name="download-outline" size={14} color={theme.text} />
              <Text style={[styles.actBtnDark, { color: theme.text }]} numberOfLines={1}>{t('common.download')}</Text>
            </TouchableOpacity>
            {linkedChapter ? (
              <TouchableOpacity
                onPress={() => setCheatSheetModal(linkedChapter)}
                style={[styles.actBtn, { backgroundColor: theme.amberSoft, borderColor: '#FDE68A', borderWidth: 1, flex: 1 }]}
              >
                <Ionicons name="flash-outline" size={13} color="#B45309" />
                <Text style={[styles.actBtnDark, { color: '#B45309' }]} numberOfLines={1}>{t('learn.openCheatSheet')}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    );
  };

  const showTextbooks = pdfFilter === 'all' || pdfFilter === 'textbook';
  const showCheatSheets = pdfFilter === 'all' || pdfFilter === 'cheatsheet';
  const bookDone = officialBook ? isPdfRead(officialBook.id) : false;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!embedded ? <StatusBarShield backgroundColor={theme.card} /> : null}
      {/* Header Belajar & Materi (disembunyikan saat tersemat di StudyHubScreen) */}
      {!embedded ? (
        <View
          style={[
            styles.header,
            {
              paddingTop: 10,
              backgroundColor: theme.card,
              borderBottomColor: theme.border,
            },
          ]}
        >
          {navigation?.canGoBack && navigation.canGoBack() ? (
            <TouchableOpacity
              onPress={() => {
                if (navigation?.canGoBack?.()) {
                  navigation.goBack();
                } else {
                  navigation?.navigate?.('MainTabs', { screen: 'Beranda' });
                }
              }}
              style={[styles.backBtn, { backgroundColor: theme.elevated }]}
            >
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
          ) : null}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>{t('nav.learning')}</Text>
            <Text style={[styles.headerSub, { color: theme.muted }]} numberOfLines={1}>
              {t('learn.pdfReadSummary', {
                grade: userGrade,
                phase: t(userGrade === 10 ? 'common.phaseE' : userGrade === 11 ? 'common.phaseF1' : 'common.phaseF2'),
                read: tbReadCount,
                total: allGradeTextbooks.length,
                pct: unifiedProgress?.classMasteryPct ?? 0,
              })}
            </Text>
          </View>
          <View style={[styles.gradePill, { backgroundColor: gTheme.soft }]}>
            <Text style={{ fontSize: 11, fontWeight: '900', color: gTheme.dark }}>{t('common.gradeLabel', { grade: userGrade })}</Text>
          </View>
        </View>
      ) : null}

      {/* 2 Sub-Tab Utama Bersih & Utuh 100% (flex: 1, nol elipsis) */}
      <View style={[styles.topTabBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        {[
          { id: 'curriculum', icon: 'play-circle-outline', label: 'Kurikulum' },
          { id: 'pdfs', icon: 'book-outline', label: 'Buku & Rangkuman' },
        ].map((tb) => {
          const active = mainTab === tb.id;
          return (
            <TouchableOpacity
              key={tb.id}
              onPress={() => {
                triggerHaptic('selection');
                setMainTab(tb.id);
              }}
              style={[
                styles.mainTabBtn,
                {
                  backgroundColor: active ? theme.accent : theme.elevated,
                  borderColor: active ? theme.accentDark : theme.border,
                },
              ]}
            >
              <Ionicons name={tb.icon} size={15} color={active ? theme.onAccent : theme.textSecondary} />
              <Text
                style={[
                  styles.mainTabTxt,
                  { color: active ? theme.onAccent : theme.textSecondary },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {tb.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={[
          { padding: 14, paddingBottom: bottomPad + 28, gap: 12 },
          tabletContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Kotak Pencarian */}
        <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="search" size={16} color={theme.muted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={
              mainTab === 'pdfs'
                ? t('learn.searchPdfsPlaceholder', { grade: userGrade })
                : t('learn.searchVideosPlaceholder', { grade: userGrade })
            }
            placeholderTextColor={theme.faint}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={theme.muted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* TAB 1: KURIKULUM & VIDEO (Header ringkas agar daftar bab langsung lega) */}
        {mainTab === 'curriculum' ? (
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  { id: 'all', label: `Semua (${gradeChapters.length})` },
                  { id: 'bookmarks', label: `Tersimpan (${bookmarkedGradeVideos.length})` },
                ].map((f) => {
                  const act = videoFilter === f.id;
                  return (
                    <TouchableOpacity
                      key={f.id}
                      onPress={() => {
                        triggerHaptic('selection');
                        setVideoFilter(f.id);
                      }}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: act ? theme.accent : theme.card,
                          borderColor: act ? theme.accentDark : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: act ? theme.onAccent : theme.text }}>
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted }} numberOfLines={1}>
                {`${videosWatchedCount}/${gradeVideos.length} video`}
              </Text>
            </View>

            {videoFilter === 'bookmarks' ? (
              bookmarkedGradeVideos.length === 0 ? (
                <AppCard padding="comfortable">
                  <EmptyState
                    compact
                    icon="bookmark-outline"
                    title={t('learn.noBookmarks', { grade: userGrade })}
                    description={t('learn.noBookmarksHint')}
                    actionLabel="Jelajahi Semua Materi"
                    onAction={() => setVideoFilter('all')}
                  />
                </AppCard>
              ) : (
                bookmarkedGradeVideos.map((v) => {
                  const ch = gradeChapters.find((c) => c.id === v.chapterId);
                  const done = watchedList.includes(v.id);
                  return (
                    <TouchableOpacity
                      key={v.id}
                      onPress={() => ch && openChapterModal(ch, v.id)}
                      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ fontSize: 11, fontWeight: '900', color: gTheme.dark }}>
                          {`${v.categoryPill} · ${v.duration}`}
                        </Text>
                        <Ionicons
                          name={done ? 'checkmark-circle' : 'play-circle'}
                          size={20}
                          color={done ? COLORS.green : gTheme.color}
                        />
                      </View>
                      <Text style={[styles.cardTitle, { color: theme.text }]}>{v.title}</Text>
                      <Text style={[styles.cardSub, { color: theme.muted }]}>
                        {`${ch?.title || v.chapterTitle} · ${v.channel}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )
            ) : visibleChapters.length === 0 ? (
              <AppCard padding="comfortable">
                <EmptyState
                  compact
                  icon="search-outline"
                  title="Materi tidak ditemukan"
                  description="Coba kata kunci lain atau reset pencarian untuk menampilkan seluruh bab Ekonomi kelasmu."
                  actionLabel="Reset Pencarian"
                  onAction={() => setSearchQuery('')}
                />
              </AppCard>
            ) : (
              <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 10 }}>
                {visibleChapters.map((ch) => {
                  const chVids = ch.videos || [];
                  const chDet = unifiedProgress?.chaptersById?.[ch.id];
                  const doneV = chDet?.components?.video?.done ?? chVids.filter((v) => watchedList.includes(v.id)).length;
                  const chPct = chDet?.progress ?? 0;
                  const mastered = Boolean(chDet?.isMastered);
                  const mappedTb = getTextbookForChapter(ch.id);
                  const tbDone = mappedTb ? isPdfRead(mappedTb.id) : false;

                  return (
                    <View
                      key={ch.id}
                      style={[
                        styles.card,
                        tabletCardWidth,
                        { backgroundColor: theme.card, borderColor: mastered ? theme.accent : theme.border },
                      ]}
                    >
                      {/* Seluruh area utama kartu bisa diketuk langsung untuk membuka materi/video */}
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={() => {
                          triggerHaptic('light');
                          openChapterModal(ch);
                        }}
                        style={{ gap: 10 }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                          <View style={[styles.posBadge, { backgroundColor: theme.accentSoft }]}>
                            <Text style={{ fontSize: 11, fontWeight: '900', color: theme.accent }} numberOfLines={1}>
                              {`Bab ${ch.no}`}
                            </Text>
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
                              {ch.title}
                            </Text>
                            <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted, marginTop: 2 }} numberOfLines={1}>
                              {`${doneV}/${chVids.length} video · ${chPct}%${mastered ? ' · Tuntas' : ''}${mappedTb ? ` · ${mappedTb.bookPageRange}` : ''}`}
                            </Text>
                          </View>
                          <Ionicons
                            name={mastered ? 'checkmark-circle' : 'chevron-forward'}
                            size={21}
                            color={mastered ? theme.accent : theme.faint}
                          />
                        </View>

                        <AnimatedProgressBar
                          progress={chPct > 0 ? Math.max(8, chPct) : 0}
                          height={6}
                          trackColor={theme.bgSoft}
                          fillColor={mastered ? theme.gold || '#F59E0B' : theme.accent}
                        />
                      </TouchableOpacity>

                      {/* Maksimal 2 aksi sejajar rapi (Buku Paket PDF + Cheat Sheet, atau Cheat Sheet + Tanya AI) */}
                      <View style={[styles.chipRow, { borderTopColor: theme.borderSubtle || theme.border }]}>
                        {mappedTb ? (
                          <TouchableOpacity
                            onPress={() => {
                              triggerHaptic('selection');
                              setTextbookModal(mappedTb);
                            }}
                            style={[
                              styles.quickChip,
                              {
                                flex: 1,
                                minHeight: 40,
                                backgroundColor: tbDone
                                  ? isDark
                                    ? 'rgba(52, 211, 153, 0.20)'
                                    : '#D1FAE5'
                                  : isDark
                                    ? 'rgba(56, 189, 248, 0.18)'
                                    : '#E0F2FE',
                                borderColor: tbDone
                                  ? isDark
                                    ? 'rgba(52, 211, 153, 0.46)'
                                    : '#10B981'
                                  : isDark
                                    ? 'rgba(56, 189, 248, 0.44)'
                                    : '#38BDF8',
                              },
                            ]}
                          >
                            <Ionicons
                              name="book-outline"
                              size={14}
                              color={
                                tbDone
                                  ? isDark
                                    ? '#6EE7B7'
                                    : '#047857'
                                  : isDark
                                    ? '#7DD3FC'
                                    : '#0369A1'
                              }
                            />
                            <Text
                              style={{
                                fontSize: 12,
                                fontWeight: '800',
                                color: tbDone
                                  ? isDark
                                    ? '#6EE7B7'
                                    : '#047857'
                                  : isDark
                                    ? '#7DD3FC'
                                    : '#0369A1',
                              }}
                              numberOfLines={1}
                            >
                              {tbDone ? 'Buku PDF ✓' : 'Buku Paket PDF'}
                            </Text>
                          </TouchableOpacity>
                        ) : null}

                        <TouchableOpacity
                          onPress={() => {
                            triggerHaptic('selection');
                            setCheatSheetModal(ch);
                          }}
                          style={[
                            styles.quickChip,
                            {
                              flex: 1,
                              minHeight: 40,
                              backgroundColor: isDark ? 'rgba(251, 191, 36, 0.20)' : '#FEF3C7',
                              borderColor: isDark ? 'rgba(251, 191, 36, 0.48)' : '#F59E0B',
                            },
                          ]}
                        >
                          <Ionicons name="flash" size={14} color={isDark ? '#FCD34D' : '#92400E'} />
                          <Text
                            style={{ fontSize: 12, fontWeight: '800', color: isDark ? '#FCD34D' : '#92400E' }}
                            numberOfLines={1}
                          >
                            Cheat Sheet
                          </Text>
                        </TouchableOpacity>

                        {!mappedTb ? (
                          <TouchableOpacity
                            onPress={() => openTutorForChapter(ch)}
                            style={[
                              styles.quickChip,
                              {
                                flex: 1,
                                minHeight: 40,
                                backgroundColor: isDark ? 'rgba(139, 92, 246, 0.22)' : '#EDE9FE',
                                borderColor: isDark ? 'rgba(167, 139, 250, 0.46)' : '#A78BFA',
                              },
                            ]}
                            accessibilityLabel={`Tanya AI tentang ${ch.title}`}
                          >
                            <Ionicons name="sparkles" size={14} color={isDark ? '#C4B5FD' : '#6D28D9'} />
                            <Text
                              style={{ fontSize: 12, fontWeight: '800', color: isDark ? '#C4B5FD' : '#6D28D9' }}
                              numberOfLines={1}
                            >
                              Tanya AI
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
            <OsnLearningSection
              grade={userGrade}
              theme={theme}
              isDark={isDark}
              onPressOpenBank={() => {
                if (typeof onOpenHotsTab === 'function') {
                  onOpenHotsTab();
                } else if (navigation && typeof navigation.navigate === 'function') {
                  navigation.navigate('StudyHub', { initialSegment: 'hots' });
                }
              }}
            />
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  { id: 'all', label: `${t('qb.all')} (${allGradeTextbooks.length + gradeChapters.length})` },
                  { id: 'textbook', label: `${t('learn.textbookFilter')} (${chapterSlices.length + reviewSlices.length})` },
                  { id: 'cheatsheet', label: `${t('learn.cheatSheetFilter')} (${gradeChapters.length})` },
                ].map((f) => {
                  const act = pdfFilter === f.id;
                  return (
                    <TouchableOpacity
                      key={f.id}
                      onPress={() => setPdfFilter(f.id)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: act ? gTheme.color : theme.card,
                          borderColor: act ? gTheme.dark : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: act ? '#FFFFFF' : theme.textSecondary }}>
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {officialBook && showTextbooks ? (
              <View
                style={[
                  styles.bannerCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: gTheme.color,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={[styles.badgePill, { backgroundColor: gTheme.color }]}>
                    <Ionicons name="book" size={12} color="#FFFFFF" />
                    <Text style={[styles.badgeTxt, { color: '#FFFFFF' }]}>
                      {t('learn.officialBookBadge', { grade: userGrade })}
                    </Text>
                  </View>
                  {bookDone ? (
                    <View style={[styles.badgePill, { backgroundColor: '#DCFCE7' }]}>
                      <Ionicons name="checkmark-circle" size={12} color="#15803D" />
                      <Text style={[styles.badgeTxt, { color: '#15803D' }]}>{t('learn.pdfAlreadyRead')}</Text>
                    </View>
                  ) : (
                    <Text style={{ fontSize: 11, fontWeight: '900', color: '#B45309' }}>+15 XP</Text>
                  )}
                </View>

                <Text style={[styles.bannerTitle, { color: theme.text }]}>
                  {getDynamicText(`tb:${officialBook.id}:title`, officialBook.bookTitle, { lang: languageCode, autoQueue: true })}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '800', color: gTheme.dark, marginTop: 2 }}>
                  {officialBook.publisher}
                </Text>
                <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted, marginTop: 4 }}>
                  {`${officialBook.edition} · ISBN ${officialBook.isbn} · ${officialBook.bookPageRange} · ${officialBook.pageCount} ${t('common.pagesShort')} · ${officialBook.sizeLabel}`}
                </Text>

                {userGrade === 10 ? (
                  <View style={styles.k10Highlight}>
                    <Ionicons name="sparkles" size={15} color="#0284C7" />
                    <Text style={{ flex: 1, fontSize: 11.5, fontWeight: '800', color: '#0369A1', lineHeight: 17 }}>
                      {getDynamicText(`tb:${officialBook.id}:note`, `${officialBook.specialNote} — Ringkas tanpa Sejarah, Sosiologi & Geografi.`, { lang: languageCode, autoQueue: true })}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.btnRow}>
                  <TouchableOpacity
                    onPress={() => setTextbookModal(officialBook)}
                    style={[styles.actBtn, { backgroundColor: COLORS.green, flex: 1, paddingVertical: 11 }]}
                  >
                    <Ionicons name="book-outline" size={15} color="#FFFFFF" />
                    <Text style={styles.actBtnWhite}>{t('learn.readFullBook')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDownloadTextbook(officialBook)}
                    style={[
                      styles.actBtn,
                      {
                        backgroundColor: theme.elevated,
                        borderColor: theme.border,
                        borderWidth: 1,
                        paddingVertical: 11,
                      },
                    ]}
                  >
                    <Ionicons name="download-outline" size={15} color={theme.text} />
                    <Text style={[styles.actBtnDark, { color: theme.text }]}>{t('common.downloadPdf')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {showTextbooks ? (
              <View style={{ gap: 10 }}>
                <Text style={[styles.sectionHead, { color: theme.text }]}>
                  {`${t('learn.textbookFilter')} · ${t('common.gradeLabel', { grade: userGrade })} (${visibleSlices.length} PDF)`}
                </Text>
                <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 10 }}>
                  {visibleSlices.map(renderTextbookSliceCard)}
                </View>
              </View>
            ) : null}

            {showTextbooks && userGrade === 12 && visibleReviews.length > 0 ? (
              <View style={[styles.reviewBox, { backgroundColor: theme.bgSoft, borderColor: theme.indigo }]}>
                <Text style={[styles.sectionHead, { color: theme.indigo }]}>
                  {t('learn.utbkAppendixTitle')}
                </Text>
                <Text style={{ fontSize: 11.5, color: theme.muted, marginBottom: 6 }}>
                  {t('learn.utbkAppendixSub')}
                </Text>
                <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 10 }}>
                  {visibleReviews.map(renderTextbookSliceCard)}
                </View>
              </View>
            ) : null}

            {showCheatSheets ? (
              <View style={{ gap: 10, marginTop: 4 }}>
                <Text style={[styles.sectionHead, { color: theme.text }]}>
                  {`${t('learn.cheatSheetFilter')} (${visibleChapters.length})`}
                </Text>
                <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 10 }}>
                  {visibleChapters.map((ch) => {
                    const csDone = isPdfRead(`${ch.id}-cheatsheet`);
                    const shortT = String(ch.title || '').replace(/^(?:Bab|Chapter|Kapitel|Chapitre|Capítulo)\s+\d+\s*[:.\-–—]\s*/i, '').trim() || ch.title;
                    return (
                      <View
                        key={`cs-${ch.id}`}
                        style={[
                          styles.card,
                          tabletCardWidth,
                          { backgroundColor: theme.card, borderColor: csDone ? COLORS.green : theme.border },
                        ]}
                      >
                      <View style={styles.rowBetween}>
                        <View style={[styles.badgePill, { backgroundColor: theme.amberSoft }]}>
                          <Ionicons name="flash" size={11} color="#B45309" />
                          <Text style={[styles.badgeTxt, { color: '#B45309' }]}>{`${t('learn.openCheatSheet')} · ${t('common.chapterWord')} ${ch.no}`}</Text>
                        </View>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: csDone ? '#15803D' : theme.muted }}>
                          {csDone ? `✓ ${t('learn.pdfAlreadyRead')}` : `2 ${t('common.pagesShort')} · +15 XP`}
                        </Text>
                      </View>
                      <Text style={[styles.cardTitle, { color: theme.text }]}>{shortT}</Text>
                      <View style={styles.btnRow}>
                        <TouchableOpacity
                          onPress={() => setCheatSheetModal(ch)}
                          style={[styles.actBtn, { backgroundColor: gTheme.color, flex: 1 }]}
                        >
                          <Ionicons name="flash-outline" size={14} color="#FFFFFF" />
                          <Text style={styles.actBtnWhite}>{t('learn.readSummary')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => downloadAndSharePdf(ch, 'cheatsheet')}
                          style={[styles.actBtn, { backgroundColor: theme.elevated, borderColor: theme.border, borderWidth: 1 }]}
                        >
                          <Ionicons name="download-outline" size={14} color={theme.text} />
                          <Text style={[styles.actBtnDark, { color: theme.text }]}>{t('common.download')}</Text>
                        </TouchableOpacity>
                      </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {Boolean(q) && visibleSlices.length === 0 && visibleReviews.length === 0 && (!showCheatSheets || visibleChapters.length === 0) ? (
              <AppCard padding="comfortable">
                <EmptyState
                  compact
                  icon="search-outline"
                  title="PDF & ringkasan tidak ditemukan"
                  description={`Tidak ada modul atau cheat sheet yang cocok dengan "${searchQuery.trim()}".`}
                  actionLabel="Reset Pencarian"
                  onAction={() => {
                    setSearchQuery('');
                    setPdfFilter('all');
                  }}
                />
              </AppCard>
            ) : null}
          </View>
        )}
      </ScrollView>

      {/* MODAL PEMBACA BUKU PAKET RESMI KEMENDIKBUDRISTEK */}
      <Modal
        visible={Boolean(textbookModal)}
        animationType="slide"
        transparent
        onRequestClose={() => setTextbookModal(null)}
      >
        <View style={[styles.sheetBackdrop, isTablet && { justifyContent: 'center', padding: 24 }]}>
          <View style={[styles.sheetBox, sheetTabletStyle, { backgroundColor: theme.card, paddingBottom: bottomPad + 16 }]}>
            <View style={styles.rowBetween}>
              <View style={[styles.badgePill, { backgroundColor: gTheme.soft }]}>
                <Ionicons name="book" size={12} color={gTheme.dark} />
                <Text style={[styles.badgeTxt, { color: gTheme.dark }]}>
                  {textbookModal?.badge
                    ? getDynamicText(`tb:${textbookModal.id}:badge`, textbookModal.badge, { lang: languageCode, autoQueue: true })
                    : t('learn.officialBookBadge', { grade: userGrade })}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setTextbookModal(null)}
                style={[styles.closeBtn, { backgroundColor: theme.elevated }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.sheetTitle, { color: theme.text }]}>
              {textbookModal ? getDynamicText(`tb:${textbookModal.id}:title`, textbookModal.title, { lang: languageCode, autoQueue: true }) : ''}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: gTheme.dark, marginTop: 4 }}>
              {`${textbookModal?.bookPageRange || ''} · ${textbookModal?.pageCount || 0} ${t('common.pagesShort')} · ${textbookModal?.sizeLabel || ''}`}
            </Text>
            <Text style={{ fontSize: 12.5, color: theme.muted, marginTop: 6, lineHeight: 19 }}>
              {textbookModal?.subtitle ? getDynamicText(`tb:${textbookModal.id}:sub`, textbookModal.subtitle, { lang: languageCode, autoQueue: true }) : ''}
            </Text>

            {busyAction ? (
              <View style={{ paddingVertical: 14, gap: 8 }}>
                <SkeletonBox variant="line" lines={2} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted, textAlign: 'center' }}>{t('common.translating')}</Text>
              </View>
            ) : null}

            <View style={{ gap: 10, marginTop: 16 }}>
              <TactileButton
                title={t('learn.readChapterPdf')}
                color={gTheme.color}
                borderBottomColor={gTheme.dark}
                onPress={() => textbookModal && handleOpenTextbookBrowser(textbookModal)}
              />
              <TactileButton
                title={t('common.downloadPdf')}
                color={COLORS.indigo}
                borderBottomColor={COLORS.indigoDark}
                onPress={() => textbookModal && handleDownloadTextbook(textbookModal)}
              />
              <TactileButton
                title={
                  textbookModal && isPdfRead(textbookModal.id)
                    ? `✓ ${t('learn.pdfAlreadyRead')}`
                    : t('learn.markPdfDone')
                }
                color={COLORS.green}
                borderBottomColor={COLORS.greenDark}
                onPress={() => textbookModal && handleMarkTextbookRead(textbookModal)}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(activeReaderChapter)}
        animationType="slide"
        onRequestClose={() => setReaderChapter(null)}
      >
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          <View
            style={[
              styles.header,
              { paddingTop: topHeaderPad, backgroundColor: theme.card, borderBottomColor: theme.border },
            ]}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: gTheme.dark }}>
                {`${t('common.chapterWord')} ${activeReaderChapter?.no || 1} · ${t('common.gradeLabel', { grade: activeReaderChapter?.grade_level || userGrade })} · ${(activeReaderChapter?.videos || []).length} ${t('common.videos')}`}
              </Text>
              <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text }} numberOfLines={2}>
                {activeReaderChapter?.title}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setReaderChapter(null)}
              style={[styles.closeBtn, { backgroundColor: theme.elevated }]}
            >
              <Ionicons name="close" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={[{ padding: 14, paddingBottom: bottomPad + 28, gap: 12 }, readingContainerStyle]}>
            {activeReaderChapter ? (() => {
              const chDet = unifiedProgress?.chaptersById?.[activeReaderChapter.id];
              const comp = chDet?.components || {};
              const videoDone = comp.video?.done ?? 0;
              const videoTotal = comp.video?.total ?? (activeReaderChapter.videos || []).length;
              const pdfDone = comp.pdf?.done ?? 0;
              const pdfTotal = comp.pdf?.total ?? 1;
              const artDone = Boolean(comp.article?.done);
              const quizDone = Boolean(comp.quiz?.done);
              const rows = [
                { label: t('learn.chkVideo'), status: `${videoDone}/${videoTotal}`, ok: videoTotal > 0 && videoDone >= videoTotal },
                { label: t('learn.chkPdf'), status: `${pdfDone}/${pdfTotal}`, ok: pdfTotal > 0 && pdfDone >= pdfTotal },
                { label: t('learn.chkArticle'), status: artDone ? t('learn.articleRead') : t('learn.articleUnread'), ok: artDone },
                { label: t('learn.chkQuiz'), status: quizDone ? t('common.done') : '0/1', ok: quizDone },
              ];
              return (
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.sectionHead, { color: theme.text, marginBottom: 0 }]}>{t('learn.checklistTitle')}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '900', color: gTheme.dark }}>{`${chDet?.progress ?? 0}%`}</Text>
                  </View>
                  <View style={{ gap: 6, marginTop: 4 }}>
                    {rows.map((r, ri) => (
                      <View key={ri} style={styles.rowBetween}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                          <Ionicons
                            name={r.ok ? 'checkmark-circle' : 'ellipse-outline'}
                            size={15}
                            color={r.ok ? COLORS.green : theme.muted}
                          />
                          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text, flex: 1 }}>{r.label}</Text>
                        </View>
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: r.ok ? '#15803D' : theme.muted }}>
                          {r.status}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })() : null}

            {activeReaderChapter ? (() => {
              const tb = getTextbookForChapter(activeReaderChapter.id);
              const tbDone = tb ? isPdfRead(tb.id) : false;
              const csDone = isPdfRead(`${activeReaderChapter.id}-cheatsheet`);
              return (
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.sectionHead, { color: theme.text }]}>{t('learn.tabPdfs')}</Text>
                  {tb ? (
                    <View style={{ gap: 6, paddingTop: 6 }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: gTheme.dark }}>
                        {`${getDynamicText(`tb:${tb.id}:badge`, tb.badge, { lang: languageCode, autoQueue: true })} · ${tb.bookPageRange} · ${tb.pageCount} ${t('common.pagesShort')} · ${tb.sizeLabel}`}
                      </Text>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>
                        {getDynamicText(`tb:${tb.id}:title`, tb.title, { lang: languageCode, autoQueue: true })}
                      </Text>
                      <View style={styles.btnRow}>
                        <TouchableOpacity
                          onPress={() => setTextbookModal(tb)}
                          style={[styles.actBtn, { backgroundColor: gTheme.color, flex: 1 }]}
                        >
                          <Ionicons name="book-outline" size={14} color="#FFFFFF" />
                          <Text style={styles.actBtnWhite}>{tbDone ? `${t('learn.readChapterPdf')} ✓` : t('learn.readChapterPdf')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setCheatSheetModal(activeReaderChapter)}
                          style={[styles.actBtn, { backgroundColor: theme.amberSoft, borderColor: '#FDE68A', borderWidth: 1 }]}
                        >
                          <Ionicons name="flash-outline" size={14} color="#B45309" />
                          <Text style={[styles.actBtnDark, { color: '#B45309' }]}>
                            {csDone ? `${t('learn.openCheatSheet')} ✓` : t('learn.openCheatSheet')}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })() : null}

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.sectionHead, { color: theme.text }]}>
                {t('learn.openMaterialVideos', { count: (activeReaderChapter?.videos || []).length })}
              </Text>
              {(activeReaderChapter?.videos || []).map((v, idx) => {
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
                    style={[
                      styles.videoRow,
                      {
                        borderColor: isAct ? gTheme.color : 'transparent',
                        backgroundColor: isAct ? gTheme.soft : theme.elevated,
                      },
                    ]}
                  >
                    <Ionicons
                      name={done ? 'checkmark-circle' : 'logo-youtube'}
                      size={20}
                      color={done ? COLORS.green : '#EF4444'}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10.5, fontWeight: '900', color: gTheme.dark }}>
                        {`${v.categoryPill} · ${v.duration}${bm ? ` · ${t('learn.bookmarked')}` : ''}`}
                      </Text>
                      <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>
                        {`${idx + 1}. ${v.title}`}
                      </Text>
                      <Text style={{ fontSize: 11, color: theme.muted }}>{v.channel}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {activeVid ? (
                <View style={{ gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.border }}>
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      onPress={async () => {
                        const rawUrl = String(activeVid?.url || '').trim();
                        if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
                          Alert.alert(t('learn.playVideoBtn'), tr('Tautan video tidak valid atau belum tersedia.'));
                          return;
                        }
                        try {
                          const ok = await Linking.canOpenURL(rawUrl);
                          if (!ok) throw new Error('No video player available.');
                          await Linking.openURL(rawUrl);
                        } catch (e) {
                          Alert.alert(t('learn.playVideoBtn'), tr('Pastikan aplikasi YouTube atau browser tersedia dan koneksi internet aktif.'));
                        }
                      }}
                      style={[styles.actBtn, { backgroundColor: '#EF4444', flex: 1 }]}
                    >
                      <Ionicons name="play" size={13} color="#FFFFFF" />
                      <Text style={styles.actBtnWhite}>{t('learn.playVideoBtn')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        const added = watchVideoItem(activeVid.id, activeReaderChapter.id);
                        triggerHaptic('success');
                        Alert.alert(added ? t('learn.markWatched') : t('learn.watchedDone'), added ? tr('Progres video tersimpan!') : tr('Video sudah ditandai selesai.'));
                      }}
                      style={[styles.actBtn, { backgroundColor: COLORS.green, flex: 1 }]}
                    >
                      <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
                      <Text style={styles.actBtnWhite}>
                        {watchedList.includes(activeVid.id) ? `${t('learn.watchedDone')} ✓` : t('learn.markWatched')}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      onPress={() => toggleVideoBookmark(activeVid.id)}
                      style={[styles.actBtn, { backgroundColor: theme.elevated, flex: 1 }]}
                    >
                      <Ionicons
                        name={bookmarkList.includes(activeVid.id) ? 'bookmark' : 'bookmark-outline'}
                        size={14}
                        color={theme.text}
                      />
                      <Text style={[styles.actBtnDark, { color: theme.text }]}>
                        {bookmarkList.includes(activeVid.id) ? t('learn.bookmarked') : t('learn.saveBookmark')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setReaderChapter(null);
                        navigation.navigate('EkoTutor', {
                          prefillPrompt: `Jelaskan konsep inti dari "${activeVid.title}" pada ${activeReaderChapter.title} beserta 1 contoh soal HOTS!`,
                          nonce: Date.now(),
                        });
                      }}
                      style={[styles.actBtn, { backgroundColor: theme.accentSoft, flex: 1 }]}
                    >
                      <Ionicons name="sparkles-outline" size={14} color={theme.accent} />
                      <Text style={[styles.actBtnDark, { color: theme.accent }]}>{t('learn.askTutorVideo')}</Text>
                    </TouchableOpacity>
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
                    style={[styles.actBtn, { backgroundColor: COLORS.indigo }]}
                  >
                    <Ionicons name="save-outline" size={14} color="#FFFFFF" />
                    <Text style={styles.actBtnWhite}>{t('learn.saveVideoNoteBtn')}</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.sectionHead, { color: theme.text }]}>{t('learn.chapterSummaryTitle')}</Text>
              {(activeReaderChapter?.sections || []).map((s, idx) => (
                <View key={idx} style={{ marginTop: 8 }}>
                  <Text style={{ fontWeight: '800', fontSize: 13, color: theme.text }}>{`• ${s.h}`}</Text>
                  <Text style={{ fontSize: 12.5, color: theme.textSecondary, lineHeight: 19, marginTop: 2 }}>{s.p}</Text>
                </View>
              ))}
            </View>

            {(activeReaderChapter?.keyPoints || []).length > 0 ? (
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.sectionHead, { color: theme.text }]}>{t('learn.keyPointsTitle')}</Text>
                {activeReaderChapter.keyPoints.map((kp, idx) => (
                  <Text key={idx} style={{ fontSize: 12.5, color: theme.textSecondary, lineHeight: 19, marginTop: 4 }}>
                    {`✓ ${kp}`}
                  </Text>
                ))}
              </View>
            ) : null}

            {(activeReaderChapter?.formulas || []).length > 0 ? (
              <View style={[styles.card, { backgroundColor: theme.indigoSoft, borderColor: theme.indigo }]}>
                <Text style={[styles.sectionHead, { color: theme.indigo }]}>{t('learn.formulasTitle')}</Text>
                {activeReaderChapter.formulas.map((f, idx) => (
                  <View key={idx} style={{ marginTop: 6 }}>
                    <Text style={{ fontWeight: '800', fontSize: 12, color: theme.indigo }}>{f.name}</Text>
                    <Text style={{ fontWeight: '900', fontSize: 13, color: theme.text, marginTop: 2 }}>{f.f}</Text>
                    {f.note ? <Text style={{ fontSize: 11.5, color: theme.muted, marginTop: 2 }}>{f.note}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}

            {activeReaderChapter?.example ? (
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: gTheme.color }]}>
                <Text style={[styles.sectionHead, { color: gTheme.dark }]}>{t('learn.exampleTitle')}</Text>
                <Text style={{ fontWeight: '700', fontSize: 12.5, color: theme.text, lineHeight: 19, marginTop: 4 }}>
                  {activeReaderChapter.example.q}
                </Text>
                {(activeReaderChapter.example.steps || []).map((st, idx) => (
                  <Text key={idx} style={{ fontSize: 12, color: theme.textSecondary, lineHeight: 18, marginTop: 4 }}>
                    {`${idx + 1}. ${st}`}
                  </Text>
                ))}
                {activeReaderChapter.example.a ? (
                  <View style={{ backgroundColor: '#ECFDF5', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#A7F3D0', marginTop: 8 }}>
                    <Text style={{ fontSize: 12, fontWeight: '800', color: '#065F46' }}>
                      {`${t('learn.finalResultLabel')} ${activeReaderChapter.example.a}`}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Zero Dead-End Closing Card (Akhir Materi -> Uji Pemahaman 3 Soal Kilat + Tanya EkoTutor) */}
            <AppCard variant="tinted" padding="comfortable" style={{ gap: spacing.md }}>
              <View style={{ gap: 4 }}>
                <Text style={[typography.h3, { color: theme.text }]}>
                  Selesai membaca bab ini?
                </Text>
                <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>
                  Uji pemahamanmu lewat 3 soal kilat atau tanyakan bagian yang masih mengganjal ke EkoTutor.
                </Text>
              </View>

              <AppButton
                title="Uji Pemahaman (3 Soal Kilat)"
                variant="primary"
                fullWidth
                leftIcon="flash-outline"
                noTranslate
                onPress={() => openChapterQuickCheck(activeReaderChapter)}
              />

              <AppButton
                title="Tanya EkoTutor tentang Bab Ini"
                variant="secondary"
                fullWidth
                leftIcon="sparkles-outline"
                noTranslate
                onPress={() => {
                  const targetCh = activeReaderChapter;
                  setReaderChapter(null);
                  openTutorForChapter(targetCh);
                }}
              />

              <AppButton
                title="Latihan Kuis Lisan 3D dengan Soluna"
                variant="ghost"
                fullWidth
                leftIcon={<SunMoonIcon size={17} color={theme.accent} strokeWidth={2.1} />}
                noTranslate
                onPress={() => {
                  const targetCh = activeReaderChapter;
                  setReaderChapter(null);
                  openSolunaDrill(targetCh);
                }}
              />
            </AppCard>
          </ScrollView>
        </View>
      </Modal>

      {/* Mini Uji Pemahaman 3 Soal Kilat dari Akhir Materi */}
      <QuizBattleModal
        visible={Boolean(chapterQuiz)}
        title={`Uji Pemahaman · ${chapterQuiz?.chapter?.title || 'Materi Ekonomi'}`}
        subtitle="3 soal kilat untuk mengunci pemahaman bab ini"
        questions={chapterQuiz?.questions || []}
        onFinish={(score, total, _ids, meta) => {
          const safeTotal = Math.max(1, Number(total) || 3);
          const safeScore = Math.max(0, Number(score) || 0);
          const xpEarned = Math.max(15, safeScore * 15);
          const chTitle = chapterQuiz?.chapter?.title || `Materi Kelas ${userGrade}`;
          addXP?.(xpEarned);
          setChapterQuiz(null);
          setMateriCelebration({
            title: 'Pemahaman Terkunci!',
            subtitle: chTitle,
            xpEarned,
            correctCount: safeScore,
            totalCount: safeTotal,
            durationSec: Number(meta?.durationSec) || 0,
          });
        }}
        onClose={() => setChapterQuiz(null)}
      />

      {/* Peak-End Celebration setelah 3 Soal Uji Pemahaman */}
      <CelebrationModal
        visible={Boolean(materiCelebration)}
        kind="streak"
        title={materiCelebration?.title || 'Pemahaman Terkunci!'}
        subtitle={materiCelebration?.subtitle || ''}
        xpEarned={materiCelebration?.xpEarned || 0}
        correctCount={materiCelebration?.correctCount || 0}
        totalCount={materiCelebration?.totalCount || 0}
        durationSec={materiCelebration?.durationSec || 0}
        streak={Math.max(1, Number(unifiedProgress?.streak ?? state?.user?.streak) || 0)}
        streakProtectedNow
        seasonXp={Number(seasonState?.seasonXp ?? state?.user?.seasonXp) || 0}
        characterName={solunaName}
        primaryActionLabel="Lanjut ke Bank HOTS"
        primaryActionIcon="library-outline"
        onPrimaryAction={() => {
          setMateriCelebration(null);
          navigation.navigate('Belajar', { initialSegment: 'hots', nonce: Date.now() });
        }}
        secondaryActionLabel="Kembali ke Materi"
        onSecondaryAction={() => setMateriCelebration(null)}
        onClose={() => setMateriCelebration(null)}
      />

      {/* MODAL CHEAT SHEET IN-APP READER */}
      <Modal
        visible={Boolean(activeCheatSheetDoc)}
        animationType="slide"
        onRequestClose={() => setCheatSheetModal(null)}
      >
        <View style={{ flex: 1, backgroundColor: theme.bgSoft }}>
          <View
            style={[
              styles.header,
              { paddingTop: topHeaderPad, backgroundColor: theme.card, borderBottomColor: theme.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '900', color: '#B45309' }}>
                {activeCheatSheetDoc?.badge} · {activeCheatSheetDoc?.palette?.label}
              </Text>
              <T style={{ fontSize: 15, fontWeight: '900', color: theme.text }} numberOfLines={2}>
                {activeCheatSheetDoc?.title}
              </T>
            </View>
            <TouchableOpacity
              onPress={() => setCheatSheetModal(null)}
              style={[styles.closeBtn, { backgroundColor: theme.elevated }]}
            >
              <Ionicons name="close" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: bottomPad + 24, gap: 14 }}>
            {(activeCheatSheetDoc?.pages || []).map((pg, pIdx) => (
              <View key={pIdx} style={[styles.paperCard, { backgroundColor: '#FFFFFF' }]}>
                <View style={{ backgroundColor: activeCheatSheetDoc.palette.main, padding: 14 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#E0F2FE' }}>{pg.tag}</Text>
                  <Text style={{ fontSize: 16, fontWeight: '900', color: '#FFFFFF', marginTop: 4 }}>{pg.heading}</Text>
                </View>
                <View style={{ padding: 14, gap: 10 }}>
                  {(pg.sections || []).map((sec, sIdx) => (
                    <View key={sIdx} style={{ gap: 4 }}>
                      <Text style={{ fontSize: 13.5, fontWeight: '900', color: COLORS.ink }}>{sec.title}</Text>
                      {sec.text ? <Text style={{ fontSize: 12.5, color: COLORS.ink2, lineHeight: 19 }}>{sec.text}</Text> : null}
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

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TactileButton
                title={t('common.downloadPdf')}
                color={COLORS.indigo}
                borderBottomColor={COLORS.indigoDark}
                onPress={async () => {
                  if (!cheatSheetModal) return;
                  const res = await downloadAndSharePdf(cheatSheetModal, 'cheatsheet');
                  if (!res.ok) Alert.alert(t('common.downloadPdf'), res.error || tr('Gagal menyiapkan PDF.'));
                }}
                style={{ flex: 1 }}
              />
              <TactileButton
                title={activeCheatSheetDoc && isPdfRead(activeCheatSheetDoc.id) ? `${t('learn.pdfAlreadyRead')} ✓` : t('learn.markPdfDone')}
                onPress={() => {
                  if (!activeCheatSheetDoc) return;
                  const added = markPdfRead(activeCheatSheetDoc.id, activeCheatSheetDoc.chapterId);
                  triggerHaptic('success');
                  Alert.alert(added ? t('learn.markPdfDone') : t('learn.pdfAlreadyRead'), added ? tr('+15 XP ditambahkan!') : tr('Ringkasan ini sudah ditandai selesai.'));
                }}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '900' },
  headerSub: { fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  gradePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  topTabBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  mainTabTxt: { fontSize: 11.5, fontWeight: '900' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600' },
  summaryStrip: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
  },
  statTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  bannerCard: {
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 15,
    gap: 6,
  },
  bannerTitle: { fontSize: 16, fontWeight: '900', marginTop: 4 },
  k10Highlight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#E0F2FE',
    borderColor: '#7DD3FC',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginTop: 6,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 13,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeTxt: { fontSize: 10.5, fontWeight: '900' },
  metaRange: { fontSize: 11.5, fontWeight: '800', marginTop: 2 },
  cardTitle: { fontSize: 14, fontWeight: '900', lineHeight: 19 },
  cardSub: { fontSize: 12, fontWeight: '600', lineHeight: 17 },
  posBadge: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 54,
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  solunaMiniBadge: {
    paddingHorizontal: 4.5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  solunaMiniBadgeTxt: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  solunaBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  actBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
  },
  actBtnWhite: { fontSize: 12, fontWeight: '900', color: '#FFFFFF' },
  actBtnDark: { fontSize: 12, fontWeight: '800' },
  sectionHead: { fontSize: 14.5, fontWeight: '900', marginBottom: 2 },
  reviewBox: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    padding: 12,
    gap: 6,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'flex-end',
  },
  sheetBox: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
  },
  sheetTitle: { fontSize: 17, fontWeight: '900', marginTop: 10, lineHeight: 23 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 6,
  },
  noteInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 10,
    minHeight: 68,
    fontSize: 12.5,
    textAlignVertical: 'top',
  },
  paperCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
});
