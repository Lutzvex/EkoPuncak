/* ==========================================================================
   EkoPuncak Mobile Portal Guru — Tab: Siswa Sekolah (Otomatis Lintas Kelas 10–12)
   File: ekopuncak-mobile/src/screens/teacher/TeacherSchoolStudentsScreen.js
   - Memanggil RPC `get_school_students_overview` & `get_school_student_detail`
   - Filter chip: Semua, Kls 10, Kls 11, Kls 12 + Pencarian Nama + Urutkan
   - Kartu siswa ringkas: Avatar, Nama, Kelas, League Rank, Total XP,
     Progres Gunung (Pos & Gunung), Akurasi Soal, Streak + Modal Detail
   ========================================================================== */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import AvatarRenderer from '../../components/AvatarRenderer';
import LeagueRankEmblem from '../../components/LeagueRankEmblem';
import { CHAPTERS } from '../../data/curriculum-data';
import {
  enrichSchoolStudentMobile,
  formatRelativeTimeId,
  getSchoolStudentDetailMobile,
  getSchoolStudentsOverviewMobile,
} from '../../utils/teacher-service';

const GRADE_BADGE_STYLES = {
  10: { bg: '#ECFDF5', fg: '#047857', darkBg: 'rgba(16,185,129,0.2)', darkFg: '#6EE7B7' },
  11: { bg: '#EFF6FF', fg: '#1D4ED8', darkBg: 'rgba(59,130,246,0.2)', darkFg: '#93C5FD' },
  12: { bg: '#F5F3FF', fg: '#6D28D9', darkBg: 'rgba(139,92,246,0.22)', darkFg: '#C4B5FD' },
};

const SORT_OPTIONS = [
  { id: 'xp', label: 'XP Tertinggi' },
  { id: 'mountains', label: 'Gunung' },
  { id: 'accuracy', label: 'Akurasi' },
  { id: 'recent', label: 'Terbaru' },
];

export default function TeacherSchoolStudentsScreen() {
  const { state } = useSyncState();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [gradeFilter, setGradeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('xp');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadData = useCallback(async (isPull = false) => {
    if (isPull) setRefreshing(true);
    else setLoading((prev) => (overview ? prev : true));
    try {
      const res = await getSchoolStudentsOverviewMobile(null);
      setOverview(res);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const openStudentDetail = async (student) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedStudent(student);
    setDetailData(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const res = await getSchoolStudentDetailMobile(student.id);
      if (res.ok && res.student) {
        setDetailData(res.student);
      } else if (res.error) {
        setDetailError(res.error);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const counts = overview?.counts || { total: 0, grade10: 0, grade11: 0, grade12: 0 };
  const schoolName = overview?.school_name || user.schoolName || user.school || 'Sekolah Anda';

  const visibleStudents = useMemo(() => {
    const base = Array.isArray(overview?.students) ? overview.students : [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = base.filter((st) => {
      if (gradeFilter !== 'all' && Number(st.grade) !== Number(gradeFilter)) return false;
      if (q && !String(st.full_name || '').toLowerCase().includes(q)) return false;
      return true;
    });
    const list = filtered.slice();
    if (sortBy === 'mountains') {
      list.sort(
        (a, b) =>
          b.mountains_completed - a.mountains_completed ||
          b.total_posts_cleared - a.total_posts_cleared ||
          b.total_xp - a.total_xp
      );
    } else if (sortBy === 'accuracy') {
      list.sort(
        (a, b) =>
          b.hots_accuracy - a.hots_accuracy ||
          b.hots_answered - a.hots_answered ||
          b.total_xp - a.total_xp
      );
    } else if (sortBy === 'recent') {
      list.sort((a, b) => (Date.parse(b.last_active_at || '') || 0) - (Date.parse(a.last_active_at || '') || 0));
    } else {
      list.sort((a, b) => b.total_xp - a.total_xp || a.full_name.localeCompare(b.full_name, 'id'));
    }
    return list;
  }, [overview, gradeFilter, searchQuery, sortBy]);

  const modalStudent = useMemo(() => {
    if (!selectedStudent) return null;
    if (!detailData) return selectedStudent;
    return enrichSchoolStudentMobile({
      ...selectedStudent,
      ...detailData,
      school_rank: selectedStudent.school_rank,
    });
  }, [selectedStudent, detailData]);

  const modalChapters = useMemo(() => {
    if (!modalStudent) return [];
    const scores = (detailData && detailData.chapter_quiz_scores) || modalStudent.chapter_quiz_scores || {};
    return CHAPTERS.filter((c) => Number(c.kelas || c.grade_level) === Number(modalStudent.grade)).map((c) => {
      const rec = scores[c.id];
      const score = rec ? Math.round(Number(rec.score ?? rec.bestScore ?? 0)) : null;
      return { id: c.id, title: c.title, score };
    });
  }, [modalStudent, detailData]);

  const modalHotsStats = useMemo(() => {
    if (!modalStudent) return { total: 0, correct: 0, accuracy: 0 };
    const qa = detailData?.question_attempts;
    if (qa && typeof qa === 'object') {
      let tot = 0;
      let ok = 0;
      Object.values(qa).forEach((grp) => {
        if (!grp || typeof grp !== 'object') return;
        Object.values(grp).forEach((item) => {
          if (!item || typeof item !== 'object') return;
          tot += 1;
          if (item.isCorrect === true || item.correct === true) ok += 1;
        });
      });
      if (tot > 0) return { total: tot, correct: ok, accuracy: Math.round((ok / tot) * 100) };
    }
    return {
      total: modalStudent.hots_answered,
      correct: modalStudent.hots_correct,
      accuracy: modalStudent.hots_accuracy,
    };
  }, [modalStudent, detailData]);

  const filterChips = [
    { id: 'all', label: 'Semua', count: counts.total },
    { id: 10, label: 'Kls 10', count: counts.grade10 },
    { id: 11, label: 'Kls 11', count: counts.grade11 },
    { id: 12, label: 'Kls 12', count: counts.grade12 },
  ];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor="#059669"
            colors={['#059669']}
          />
        }
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={[styles.headerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.headerTopRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.eyebrow, { color: theme.isDark ? '#34D399' : '#059669' }]}>
                PANTAU PROGRES SATU SEKOLAH
              </Text>
              <Text style={[styles.pageTitle, { color: theme.text }]} numberOfLines={2}>
                Siswa {schoolName}
              </Text>
              <Text style={[styles.pageSub, { color: theme.muted }]}>
                Otomatis terhubung seluruh siswa Kelas 10, 11 &amp; 12 di sekolah Anda.
              </Text>
            </View>
            <View style={[styles.totalPill, { backgroundColor: theme.isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5' }]}>
              <Text style={[styles.totalNum, { color: theme.isDark ? '#6EE7B7' : '#047857' }]}>{counts.total}</Text>
              <Text style={[styles.totalLbl, { color: theme.isDark ? '#A7F3D0' : '#059669' }]}>Siswa</Text>
            </View>
          </View>

          {/* Search Input */}
          <View style={[styles.searchBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
            <Ionicons name="search-outline" size={16} color={theme.muted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Cari nama siswa..."
              placeholderTextColor={theme.muted}
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={16} color={theme.muted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Filter Chips: Semua, Kls 10, Kls 11, Kls 12 */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {filterChips.map((chip) => {
              const active = gradeFilter === chip.id;
              return (
                <TouchableOpacity
                  key={String(chip.id)}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setGradeFilter(chip.id);
                  }}
                  activeOpacity={0.85}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? '#059669' : theme.bgSoft,
                      borderColor: active ? '#059669' : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.filterChipTxt, { color: active ? '#FFFFFF' : theme.text }]}>
                    {chip.label}
                  </Text>
                  <View
                    style={[
                      styles.filterChipBadge,
                      { backgroundColor: active ? 'rgba(255,255,255,0.24)' : theme.elevated },
                    ]}
                  >
                    <Text style={[styles.filterChipBadgeTxt, { color: active ? '#FFFFFF' : theme.muted }]}>
                      {chip.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Sort Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
            <Text style={[styles.sortLabel, { color: theme.muted }]}>Urut:</Text>
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setSortBy(opt.id)}
                  style={[
                    styles.sortChip,
                    {
                      backgroundColor: active
                        ? theme.isDark
                          ? 'rgba(16,185,129,0.22)'
                          : '#ECFDF5'
                        : 'transparent',
                      borderColor: active ? '#10B981' : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.sortChipTxt,
                      { color: active ? (theme.isDark ? '#6EE7B7' : '#047857') : theme.muted },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Body List */}
        {loading ? (
          <View style={[styles.stateBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <ActivityIndicator size="small" color="#059669" />
            <Text style={[styles.stateTxt, { color: theme.muted }]}>Memuat progres siswa satu sekolah…</Text>
          </View>
        ) : overview && overview.ok === false ? (
          <View style={[styles.stateBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="server-outline" size={28} color="#D97706" />
            <Text style={[styles.stateTitle, { color: theme.text }]}>Data Sekolah Belum Tersedia</Text>
            <Text style={[styles.stateTxt, { color: theme.muted }]}>
              {overview.error || 'Pastikan profil sekolah terisi dan migrasi Supabase terbaru telah dijalankan.'}
            </Text>
          </View>
        ) : visibleStudents.length === 0 ? (
          <View style={[styles.stateBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Ionicons name="people-outline" size={28} color="#059669" />
            <Text style={[styles.stateTitle, { color: theme.text }]}>
              {searchQuery.trim() ? 'Siswa Tidak Ditemukan' : 'Belum Ada Siswa Terdaftar'}
            </Text>
            <Text style={[styles.stateTxt, { color: theme.muted }]}>
              {searchQuery.trim()
                ? `Tidak ada nama cocok dengan "${searchQuery.trim()}".`
                : `Siswa yang mendaftar di ${schoolName} akan otomatis muncul di daftar ini.`}
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {visibleStudents.map((st) => {
              const gStyle = GRADE_BADGE_STYLES[st.grade] || GRADE_BADGE_STYLES[11];
              const pct = Math.min(100, Math.round((st.mountains_completed / Math.max(1, st.total_mountains)) * 100));
              const accColor =
                st.hots_answered === 0
                  ? theme.muted
                  : st.hots_accuracy >= 75
                    ? '#059669'
                    : st.hots_accuracy >= 50
                      ? '#D97706'
                      : '#DC2626';

              return (
                <TouchableOpacity
                  key={st.id}
                  onPress={() => openStudentDetail(st)}
                  activeOpacity={0.88}
                  style={[styles.studentCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  {/* Top Row: Avatar + Name + Grade + Rank */}
                  <View style={styles.cardTopRow}>
                    <AvatarRenderer
                      user={{
                        name: st.full_name,
                        avatarInitials: st.avatar_initials,
                        avatarUrl: st.avatar_url,
                        avatarConfig: st.avatar_config,
                      }}
                      size={44}
                    />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={styles.nameLine}>
                        <Text style={[styles.studentName, { color: theme.text }]} numberOfLines={1}>
                          {st.full_name}
                        </Text>
                        <View
                          style={[
                            styles.gradeBadge,
                            { backgroundColor: theme.isDark ? gStyle.darkBg : gStyle.bg },
                          ]}
                        >
                          <Text style={[styles.gradeBadgeTxt, { color: theme.isDark ? gStyle.darkFg : gStyle.fg }]}>
                            Kls {st.grade}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.leagueLine}>
                        <View
                          style={[
                            styles.leaguePill,
                            { backgroundColor: theme.isDark ? st.league.darkBg : st.league.bg },
                          ]}
                        >
                          <LeagueRankEmblem tier={st.league.id} size={15} showGlow={false} animate={false} />
                          <Text
                            style={[
                              styles.leaguePillTxt,
                              { color: theme.isDark ? st.league.darkColor : st.league.color },
                            ]}
                          >
                            {st.league.name}
                          </Text>
                        </View>
                        {st.school_rank > 0 ? (
                          <Text style={[styles.rankTxt, { color: theme.muted }]}>#{st.school_rank} Sekolah</Text>
                        ) : null}
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.xpVal}>{Number(st.total_xp || 0).toLocaleString('id-ID')} XP</Text>
                      <View style={styles.streakRow}>
                        <Ionicons name="flame" size={12} color="#F59E0B" />
                        <Text style={[styles.streakTxt, { color: theme.isDark ? '#FBBF24' : '#B45309' }]}>
                          {st.streak_days} hr
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Metrics Row: Naik Gunung + Bank Soal */}
                  <View style={[styles.metricsBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                    <View style={{ flex: 1.2, minWidth: 0 }}>
                      <Text style={[styles.metricLbl, { color: theme.muted }]}>Naik Gunung</Text>
                      <Text style={[styles.metricVal, { color: theme.text }]} numberOfLines={1}>
                        {st.total_posts_cleared} Pos · {st.mountains_completed}/{st.total_mountains} Gunung
                      </Text>
                      <View style={[styles.barTrack, { backgroundColor: theme.elevated }]}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${Math.max(st.mountains_completed > 0 ? 6 : 0, pct)}%` },
                          ]}
                        />
                      </View>
                    </View>
                    <View style={[styles.metricDivider, { backgroundColor: theme.border }]} />
                    <View style={{ flex: 0.85, minWidth: 0 }}>
                      <Text style={[styles.metricLbl, { color: theme.muted }]}>Bank Soal</Text>
                      <Text style={[styles.metricVal, { color: accColor }]} numberOfLines={1}>
                        {st.hots_answered > 0 ? `${st.hots_accuracy}% akurat` : 'Belum ada'}
                      </Text>
                      <Text style={[styles.metricSub, { color: theme.muted }]} numberOfLines={1}>
                        {st.hots_answered} soal · {formatRelativeTimeId(st.last_active_at)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Modal Detail Progres Siswa */}
      <Modal
        visible={Boolean(selectedStudent)}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedStudent(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {modalStudent ? (
              <>
                <View style={[styles.modalHead, { borderBottomColor: theme.border }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, minWidth: 0 }}>
                    <AvatarRenderer
                      user={{
                        name: modalStudent.full_name,
                        avatarInitials: modalStudent.avatar_initials,
                        avatarUrl: modalStudent.avatar_url,
                        avatarConfig: modalStudent.avatar_config,
                      }}
                      size={44}
                    />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.modalTitle, { color: theme.text }]} numberOfLines={1}>
                        {modalStudent.full_name}
                      </Text>
                      <Text style={[styles.modalSub, { color: theme.muted }]} numberOfLines={1}>
                        Kelas {modalStudent.grade} · {modalStudent.league.name}
                        {modalStudent.school_rank > 0 ? ` · #${modalStudent.school_rank}` : ''}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => setSelectedStudent(null)}
                    style={[styles.closeBtn, { backgroundColor: theme.bgSoft }]}
                  >
                    <Ionicons name="close" size={18} color={theme.text} />
                  </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>
                  {/* 4 KPI Mini Grid */}
                  <View style={styles.detailKpiGrid}>
                    <View style={[styles.detailKpi, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                      <Text style={[styles.detailKpiLbl, { color: theme.muted }]}>Total XP</Text>
                      <Text style={[styles.detailKpiVal, { color: '#059669' }]}>
                        {Number(modalStudent.total_xp || 0).toLocaleString('id-ID')}
                      </Text>
                      <Text style={[styles.detailKpiSub, { color: theme.muted }]}>
                        Streak {modalStudent.streak_days} hari
                      </Text>
                    </View>
                    <View style={[styles.detailKpi, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                      <Text style={[styles.detailKpiLbl, { color: theme.muted }]}>Naik Gunung</Text>
                      <Text style={[styles.detailKpiVal, { color: theme.text }]}>
                        {modalStudent.mountains_completed}/{modalStudent.total_mountains}
                      </Text>
                      <Text style={[styles.detailKpiSub, { color: theme.muted }]}>
                        {modalStudent.total_posts_cleared} Pos · {modalStudent.total_stars}★
                      </Text>
                    </View>
                    <View style={[styles.detailKpi, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                      <Text style={[styles.detailKpiLbl, { color: theme.muted }]}>Bank Soal HOTS</Text>
                      <Text style={[styles.detailKpiVal, { color: theme.text }]}>
                        {modalHotsStats.total > 0 ? `${modalHotsStats.accuracy}%` : '0%'}
                      </Text>
                      <Text style={[styles.detailKpiSub, { color: theme.muted }]}>
                        {modalHotsStats.correct}/{modalHotsStats.total} benar
                      </Text>
                    </View>
                    <View style={[styles.detailKpi, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                      <Text style={[styles.detailKpiLbl, { color: theme.muted }]}>Materi &amp; Lencana</Text>
                      <Text style={[styles.detailKpiVal, { color: theme.text }]}>
                        {(detailData?.unlocked_badges?.length ?? modalStudent.badges_count) || 0} Lencana
                      </Text>
                      <Text style={[styles.detailKpiSub, { color: theme.muted }]}>
                        {detailData?.completed_pdfs?.length || 0} PDF · {detailData?.completed_videos?.length || 0} Vid
                      </Text>
                    </View>
                  </View>

                  {detailLoading ? (
                    <View style={{ paddingVertical: 14, alignItems: 'center', gap: 6 }}>
                      <ActivityIndicator size="small" color="#059669" />
                      <Text style={[styles.detailHint, { color: theme.muted }]}>Memuat rincian lengkap…</Text>
                    </View>
                  ) : detailError ? (
                    <Text style={[styles.detailHint, { color: theme.muted }]}>{detailError}</Text>
                  ) : null}

                  {/* Gunung Ditaklukkan */}
                  <View style={{ gap: 8 }}>
                    <Text style={[styles.detailSecTitle, { color: theme.text }]}>
                      Gunung &amp; Pos Ditaklukkan ({modalStudent.active_mountains.length})
                    </Text>
                    {modalStudent.active_mountains.length === 0 ? (
                      <View style={[styles.detailEmpty, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                        <Text style={[styles.detailHint, { color: theme.muted }]}>
                          Belum ada pos gunung yang diselesaikan siswa ini.
                        </Text>
                      </View>
                    ) : (
                      modalStudent.active_mountains
                        .slice()
                        .sort((a, b) => b.elevationMeters - a.elevationMeters)
                        .map((m) => (
                          <View
                            key={m.id}
                            style={[styles.detailRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                          >
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={[styles.detailRowTitle, { color: theme.text }]} numberOfLines={1}>
                                {m.name} · {m.elevationLabel}
                              </Text>
                              <Text style={[styles.detailRowSub, { color: theme.muted }]}>
                                Lv. {m.level} · {m.completedPos}/{m.postCount} Pos
                              </Text>
                            </View>
                            <View
                              style={[
                                styles.statusPill,
                                {
                                  backgroundColor: m.conquered
                                    ? theme.isDark
                                      ? 'rgba(16,185,129,0.22)'
                                      : '#ECFDF5'
                                    : theme.elevated,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusPillTxt,
                                  { color: m.conquered ? (theme.isDark ? '#6EE7B7' : '#047857') : theme.muted },
                                ]}
                              >
                                {m.conquered ? `${'★'.repeat(Math.max(1, m.stars))} Tuntas` : `${m.completedPos}/${m.postCount}`}
                              </Text>
                            </View>
                          </View>
                        ))
                    )}
                  </View>

                  {/* Penguasaan per Bab */}
                  <View style={{ gap: 8 }}>
                    <Text style={[styles.detailSecTitle, { color: theme.text }]}>
                      Penguasaan Bab (Kelas {modalStudent.grade})
                    </Text>
                    {modalChapters.map((ch) => {
                      const pass = ch.score != null && ch.score >= 80;
                      const rem = ch.score != null && ch.score < 80;
                      return (
                        <View
                          key={ch.id}
                          style={[styles.detailRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                        >
                          <Text style={[styles.detailRowTitle, { color: theme.text, flex: 1 }]} numberOfLines={2}>
                            {ch.title}
                          </Text>
                          <View
                            style={[
                              styles.statusPill,
                              {
                                backgroundColor: pass
                                  ? theme.isDark
                                    ? 'rgba(16,185,129,0.22)'
                                    : '#ECFDF5'
                                  : rem
                                    ? theme.isDark
                                      ? 'rgba(239,68,68,0.22)'
                                      : '#FEF2F2'
                                    : theme.elevated,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusPillTxt,
                                {
                                  color: pass
                                    ? theme.isDark
                                      ? '#6EE7B7'
                                      : '#047857'
                                    : rem
                                      ? theme.isDark
                                        ? '#FCA5A5'
                                        : '#DC2626'
                                      : theme.muted,
                                },
                              ]}
                            >
                              {ch.score == null ? 'Belum' : `${ch.score}%`}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  headerCard: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 15,
    gap: 11,
    ...UI.subtleShadow,
  },
  headerTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  eyebrow: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.5 },
  pageTitle: { fontSize: 18, fontWeight: '900', marginTop: 2 },
  pageSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  totalPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
    minWidth: 62,
  },
  totalNum: { fontSize: 20, fontWeight: '900' },
  totalLbl: { fontSize: 10, fontWeight: '800' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 13, fontWeight: '600', paddingVertical: 0 },
  chipRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  filterChipTxt: { fontSize: 12, fontWeight: '800' },
  filterChipBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 99, minWidth: 20, alignItems: 'center' },
  filterChipBadgeTxt: { fontSize: 10.5, fontWeight: '900' },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sortLabel: { fontSize: 11, fontWeight: '700', marginRight: 2 },
  sortChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, borderWidth: 1 },
  sortChipTxt: { fontSize: 11, fontWeight: '800' },
  stateBox: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 26,
    alignItems: 'center',
    gap: 8,
  },
  stateTitle: { fontSize: 14.5, fontWeight: '800', textAlign: 'center' },
  stateTxt: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  studentCard: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 14,
    gap: 10,
    ...UI.subtleShadow,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  studentName: { fontSize: 14, fontWeight: '800', maxWidth: '72%' },
  gradeBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  gradeBadgeTxt: { fontSize: 10, fontWeight: '900' },
  leagueLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  leaguePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  leaguePillTxt: { fontSize: 10.5, fontWeight: '800' },
  rankTxt: { fontSize: 10.5, fontWeight: '700' },
  xpVal: { fontSize: 13.5, fontWeight: '900', color: '#059669' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  streakTxt: { fontSize: 11, fontWeight: '800' },
  metricsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  metricDivider: { width: 1, alignSelf: 'stretch' },
  metricLbl: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  metricVal: { fontSize: 12, fontWeight: '800', marginTop: 2 },
  metricSub: { fontSize: 10.5, fontWeight: '600', marginTop: 2 },
  barTrack: { height: 5, borderRadius: 99, overflow: 'hidden', marginTop: 5 },
  barFill: { height: '100%', borderRadius: 99, backgroundColor: '#10B981' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 16, fontWeight: '900' },
  modalSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: { padding: 16, gap: 16, paddingBottom: 32 },
  detailKpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detailKpi: {
    width: '48.2%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 11,
  },
  detailKpiLbl: { fontSize: 10.5, fontWeight: '700' },
  detailKpiVal: { fontSize: 16, fontWeight: '900', marginTop: 3 },
  detailKpiSub: { fontSize: 10.5, fontWeight: '600', marginTop: 2 },
  detailSecTitle: { fontSize: 13.5, fontWeight: '900' },
  detailHint: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  detailEmpty: { borderRadius: 12, borderWidth: 1, padding: 14 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  detailRowTitle: { fontSize: 12.5, fontWeight: '800' },
  detailRowSub: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  statusPillTxt: { fontSize: 11, fontWeight: '800' },
});
