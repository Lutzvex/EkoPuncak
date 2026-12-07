// Layar Belajar & Materi (Grade-Locked · Expo SDK 58)
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { CHAPTERS } from '../data/curriculum-data';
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

export default function LearningScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const isTablet = screenW >= 768;
  const tabletContainerStyle = isTablet ? { maxWidth: 860, width: '100%', alignSelf: 'center' } : null;
  const tabletCardWidth = isTablet ? { width: '48.8%' } : null;
  const topHeaderPad = Platform.OS === 'android' ? Math.max(insets.top + 8, 22) : Math.max(insets.top + 4, 16);
  const bottomPad = Math.max(insets.bottom, 16);

  const {
    state,
    unifiedProgress,
    markChapterStudied,
    watchVideoItem,
    toggleVideoBookmark,
    saveVideoNote,
    markPdfRead,
  } = useSyncState();
  const { theme, languageCode, t, tr } = useTheme();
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

  const userGrade = Number(state?.user?.kelas || state?.grade) || 11;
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
    Haptics.selectionAsync().catch(() => {});
    const rawTitle = String(chObj?.title || '').trim();
    const topic = rawTitle ? `${rawTitle} (Ekonomi Kelas ${userGrade})` : `Ekonomi Kelas ${userGrade}`;
    navigation.navigate('Soluna', { topic, mode: 'drill' });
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
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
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
      {/* Header Belajar & Materi */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topHeaderPad,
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

      {/* 2 Tab Utama Bersih & Fokus */}
      <View style={[styles.topTabBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        {[
          { id: 'curriculum', icon: 'play-circle-outline', label: `${t('learn.tabCurriculum')} · ${t('common.gradeLabel', { grade: userGrade })}` },
          { id: 'pdfs', icon: 'book-outline', label: `${t('learn.tabPdfs')} (${allGradeTextbooks.length})` },
        ].map((tb) => {
          const active = mainTab === tb.id;
          return (
            <TouchableOpacity
              key={tb.id}
              onPress={() => setMainTab(tb.id)}
              style={[
                styles.mainTabBtn,
                {
                  backgroundColor: active ? gTheme.color : theme.elevated,
                  borderColor: active ? gTheme.dark : theme.border,
                },
              ]}
            >
              <Ionicons name={tb.icon} size={15} color={active ? '#FFFFFF' : theme.textSecondary} />
              <Text
                style={[
                  styles.mainTabTxt,
                  { color: active ? '#FFFFFF' : theme.textSecondary },
                ]}
                numberOfLines={1}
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

        {/* TAB 1: KURIKULUM & VIDEO */}
        {mainTab === 'curriculum' ? (
          <View style={{ gap: 10 }}>
            <View style={[styles.summaryStrip, { backgroundColor: gTheme.soft, borderColor: gTheme.color }]}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: gTheme.dark, marginBottom: 8, lineHeight: 17 }}>
                {t(`learn.gradeDesc${userGrade}`)}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <View style={[styles.statTag, { backgroundColor: '#FFFFFF' }]}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: gTheme.dark }}>
                    {`${gradeChapters.length} ${t('common.chapterWord')} · ${videosWatchedCount}/${gradeVideos.length} ${t('common.videos')}`}
                  </Text>
                </View>
                <View style={[styles.statTag, { backgroundColor: '#DCFCE7' }]}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: '#15803D' }}>
                    {t('learn.pdfReadBadge', { done: tbReadCount, total: allGradeTextbooks.length })}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {[
                  { id: 'all', label: `${t('qb.all')} (${gradeChapters.length})` },
                  { id: 'bookmarks', label: t('learn.tabBookmarkCount', { count: bookmarkedGradeVideos.length }) },
                ].map((f) => {
                  const act = videoFilter === f.id;
                  return (
                    <TouchableOpacity
                      key={f.id}
                      onPress={() => setVideoFilter(f.id)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: act ? gTheme.color : '#FFFFFF',
                          borderColor: act ? gTheme.dark : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: act ? '#FFFFFF' : theme.text }}>
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {videoFilter === 'bookmarks' ? (
              bookmarkedGradeVideos.length === 0 ? (
                <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Ionicons name="bookmark-outline" size={26} color={theme.muted} />
                  <Text style={{ fontWeight: '800', fontSize: 13.5, color: theme.text, marginTop: 6 }}>
                    {t('learn.noBookmarks')}
                  </Text>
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
                        { backgroundColor: theme.card, borderColor: mastered ? COLORS.green : theme.border },
                      ]}
                    >
                      <TouchableOpacity onPress={() => openChapterModal(ch)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={[styles.posBadge, { backgroundColor: gTheme.soft }]}>
                          <Text style={{ fontSize: 10.5, fontWeight: '900', color: gTheme.dark }} numberOfLines={1}>
                            {`${t('common.chapterWord')} ${ch.no}`}
                          </Text>
                        </View>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
                            {ch.title}
                          </Text>
                          <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted, marginTop: 2 }} numberOfLines={1}>
                            {`${chPct}%${mastered ? ` · ${t('learn.doneShort')}` : ''} · ${doneV}/${chVids.length} ${t('common.videos')}${mappedTb ? ` · ${mappedTb.bookPageRange}` : ''}`}
                          </Text>
                        </View>
                        <Ionicons
                          name={mastered ? 'checkmark-circle' : 'chevron-forward'}
                          size={22}
                          color={mastered ? COLORS.green : theme.faint}
                        />
                      </TouchableOpacity>

                      <View style={[styles.chipRow, { borderTopColor: theme.border }]}>
                        {mappedTb ? (
                          <TouchableOpacity
                            onPress={() => setTextbookModal(mappedTb)}
                            style={[
                              styles.quickChip,
                              {
                                backgroundColor: tbDone ? '#DCFCE7' : gTheme.soft,
                                borderColor: tbDone ? '#86EFAC' : gTheme.color,
                                flex: 1,
                              },
                            ]}
                          >
                            <Ionicons name="book-outline" size={13} color={tbDone ? '#15803D' : gTheme.dark} />
                            <Text
                              style={{ fontSize: 11.5, fontWeight: '800', color: tbDone ? '#15803D' : gTheme.dark }}
                              numberOfLines={1}
                            >
                              {`${t('learn.readChapterPdf')}${tbDone ? ' ✓' : ''}`}
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          onPress={() => setCheatSheetModal(ch)}
                          style={[
                            styles.quickChip,
                            {
                              backgroundColor: theme.amberSoft,
                              borderColor: '#FDE68A',
                            },
                          ]}
                        >
                          <Ionicons name="flash-outline" size={13} color="#B45309" />
                          <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309' }}>{t('learn.openCheatSheet')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => openSolunaDrill(ch)}
                          style={[
                            styles.quickChip,
                            {
                              backgroundColor: theme.isDark ? 'rgba(139, 92, 246, 0.2)' : '#F5F3FF',
                              borderColor: theme.isDark ? 'rgba(167, 139, 250, 0.45)' : '#DDD6FE',
                            },
                          ]}
                          accessibilityLabel={`Latihan Kuis Lisan 3D Soluna untuk ${ch.title}`}
                        >
                          <SunMoonIcon size={13} color={theme.isDark ? '#C4B5FD' : '#6D28D9'} strokeWidth={2.2} />
                          <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.isDark ? '#C4B5FD' : '#6D28D9' }}>
                            Soluna
                          </Text>
                          <View style={[styles.solunaMiniBadge, { backgroundColor: theme.isDark ? '#7C3AED' : '#6D28D9' }]}>
                            <Text style={styles.solunaMiniBadgeTxt}>3D</Text>
                          </View>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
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
        <View style={styles.sheetBackdrop}>
          <View style={[styles.sheetBox, { backgroundColor: theme.card, paddingBottom: bottomPad + 16 }]}>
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
              <View style={{ paddingVertical: 14, alignItems: 'center', gap: 6 }}>
                <ActivityIndicator color={gTheme.color} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>{t('common.translating')}</Text>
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

          <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: bottomPad + 28, gap: 12 }}>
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
              <Text style={[styles.sectionHead, { color: theme.text }]}>{t('learn.openMaterialVideos')}</Text>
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
                        if (!activeVid.url) return;
                        try {
                          const ok = await Linking.canOpenURL(activeVid.url);
                          if (!ok) throw new Error('No video player available.');
                          await Linking.openURL(activeVid.url);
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
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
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
                        navigation.navigate('MainTabs', {
                          screen: 'EkoTutor',
                          params: {
                            prefillPrompt: `Jelaskan konsep inti dari "${activeVid.title}" pada ${activeReaderChapter.title} beserta 1 contoh soal HOTS!`,
                          },
                        });
                      }}
                      style={[styles.actBtn, { backgroundColor: theme.indigoSoft, flex: 1 }]}
                    >
                      <Ionicons name="sparkles-outline" size={14} color={theme.indigo} />
                      <Text style={[styles.actBtnDark, { color: theme.indigo }]}>{t('learn.askTutorVideo')}</Text>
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

            <TouchableOpacity
              onPress={() => {
                const targetCh = activeReaderChapter;
                setReaderChapter(null);
                openSolunaDrill(targetCh);
              }}
              style={[
                styles.solunaBannerBtn,
                {
                  backgroundColor: theme.isDark ? 'rgba(139, 92, 246, 0.2)' : '#F5F3FF',
                  borderColor: theme.isDark ? 'rgba(167, 139, 250, 0.45)' : '#DDD6FE',
                },
              ]}
            >
              <SunMoonIcon size={18} color={theme.isDark ? '#C4B5FD' : '#6D28D9'} strokeWidth={2.2} />
              <Text style={{ flex: 1, fontSize: 13, fontWeight: '800', color: theme.isDark ? '#EDE9FE' : '#5B21B6' }}>
                Latihan Kuis Lisan 3D dengan Soluna
              </Text>
              <View style={[styles.solunaMiniBadge, { backgroundColor: theme.isDark ? '#7C3AED' : '#6D28D9' }]}>
                <Text style={styles.solunaMiniBadgeTxt}>3D</Text>
              </View>
            </TouchableOpacity>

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
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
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
