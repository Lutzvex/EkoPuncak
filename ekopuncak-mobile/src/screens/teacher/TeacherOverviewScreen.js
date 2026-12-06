// EkoPuncak Mobile Portal Guru — Tab 1: Ringkasan (Pantau Cepat)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { TeacherQuickstartCard } from '../../components/OnboardingComponents';
import TeacherAvatar, { TeacherAvatarModal } from '../../components/TeacherAvatar';
import BrandLogo from '../../components/BrandLogo';
import {
  TeacherPendingBanner,
  TeacherVerifiedBadge,
} from '../../components/TeacherVerificationUI';
import {
  computeWeakChapters,
  formatNip,
  formatNuptk,
  getClassStudentsWithProgress,
  getSchoolStudentsOverviewMobile,
  listTeacherAssignments,
  listTeacherClasses,
  updateTeacherProfileCloud,
} from '../../utils/teacher-service';

export default function TeacherOverviewScreen({ navigation }) {
  const { state, updateProfile } = useSyncState();
  const { theme } = useTheme();
  const ob = useOnboarding();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};
  const scrollViewRef = useRef(null);
  const analyticsYRef = useRef(0);

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [schoolOverview, setSchoolOverview] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!user.id) return;
    setRefreshing(true);
    try {
      const [clsList, schoolRes, asgs] = await Promise.all([
        listTeacherClasses(user.id),
        getSchoolStudentsOverviewMobile(null),
        listTeacherAssignments(user.id),
      ]);
      setClasses(clsList);
      setSchoolOverview(schoolRes);
      setAssignments(asgs);
      ob?.syncTeacherContext?.({ classes: clsList, assignments: asgs });
      const rosterLists = await Promise.all(clsList.map((c) => getClassStudentsWithProgress(c.id)));
      const map = new Map();
      rosterLists.forEach((arr) => {
        arr.forEach((st) => {
          if (!map.has(st.student_id)) map.set(st.student_id, st);
        });
      });
      setStudents(Array.from(map.values()));
    } finally {
      setRefreshing(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useFocusEffect(
    useCallback(() => {
      loadOverview();
    }, [loadOverview])
  );

  const handleShareCode = async (cls) => {
    Haptics.selectionAsync().catch(() => {});
    try {
      await Share.share({
        message: `Gabung ke kelas ${cls.name} (Kelas ${cls.grade}) di EkoPuncak!\nKode Kelas: ${cls.join_code}\nGuru: ${user.name || 'Guru Ekonomi'}`,
      });
    } catch (e) {
      Alert.alert(`Kode Kelas ${cls.name}`, `Kode Gabung: ${cls.join_code}`);
    }
  };

  const avgMastery = students.length
    ? Math.round(students.reduce((acc, s) => acc + (Number(s.masteryPct) || 0), 0) / students.length)
    : 0;
  const weak = computeWeakChapters(students, classes[0]?.grade || 11);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadOverview} tintColor="#059669" colors={['#059669']} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Penanda Status Verifikasi jika masih Pending */}
        <TeacherPendingBanner
          status={user.verificationStatus || user.verification_status}
        />

        {/* Header Portal Guru */}
        <LinearGradient colors={['#059669', '#047857']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
          <View style={styles.heroRow}>
            <TouchableOpacity onPress={() => setAvatarModalOpen(true)} activeOpacity={0.85}>
              <TeacherAvatar user={user} size={56} />
            </TouchableOpacity>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                <View style={[styles.portalPill, { marginBottom: 0 }]}>
                  <BrandLogo size={18} onDark borderless />
                  <Text style={styles.portalPillTxt}>PORTAL GURU EKOPUNCAK</Text>
                </View>
                <TeacherVerifiedBadge
                  status={user.verificationStatus || user.verification_status}
                  asnType={user.teacherAsnType || user.teacher_asn_type}
                  onDark
                  compact
                />
              </View>
              <Text style={styles.heroName} numberOfLines={1}>
                {user.name || 'Guru Ekonomi'}
              </Text>
              <Text style={styles.heroSub} numberOfLines={1}>
                {user.schoolName || user.school || 'SMA Indonesia'}
                {user.nip
                  ? ` · NIP ${formatNip(user.nip)}`
                  : user.nuptk
                    ? ` · NUPTK ${formatNuptk(user.nuptk)}`
                    : ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => ob?.openGuideModal?.()}
              activeOpacity={0.85}
              accessibilityLabel="Panduan Pendidik"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.16)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.28)',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Ionicons name="help-circle-outline" size={21} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Kartu Mulai Cepat Pendidik (3 Langkah Praktis — Gaya SaaS Profesional) */}
        <TeacherQuickstartCard
          navigation={navigation}
          onFocusAnalytics={() => {
            try {
              scrollViewRef.current?.scrollTo?.({
                y: Math.max(0, (analyticsYRef.current || 220) - 12),
                animated: true,
              });
            } catch (e) {}
          }}
        />

        {/* 2x2 KPI Grid */}
        <View
          style={styles.kpiGrid}
          onLayout={(e) => {
            analyticsYRef.current = e.nativeEvent.layout.y;
          }}
        >
          {[
            {
              label: 'Siswa Satu Sekolah',
              val: String(schoolOverview?.counts?.total ?? 0),
              sub: `Kls 10: ${schoolOverview?.counts?.grade10 ?? 0} · 11: ${schoolOverview?.counts?.grade11 ?? 0} · 12: ${schoolOverview?.counts?.grade12 ?? 0}`,
              icon: 'people-outline',
              bg: theme.isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5',
              fg: theme.isDark ? '#34D399' : '#059669',
            },
            {
              label: 'Kelas & Rombel',
              val: String(classes.length),
              sub: `${students.length} siswa kode 6 digit`,
              icon: 'school-outline',
              bg: theme.isDark ? 'rgba(59,130,246,0.2)' : '#EFF6FF',
              fg: theme.isDark ? '#60A5FA' : '#2563EB',
            },
            {
              label: 'Rata Penguasaan',
              val: `${avgMastery}%`,
              sub: 'Bab tuntas ≥ 80%',
              icon: 'stats-chart-outline',
              bg: theme.isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7',
              fg: theme.isDark ? '#FBBF24' : '#D97706',
            },
            {
              label: 'Tugas Aktif',
              val: String(assignments.length),
              sub: 'Tugas & Kuis HOTS',
              icon: 'clipboard-outline',
              bg: theme.isDark ? 'rgba(139,92,246,0.22)' : '#F5F3FF',
              fg: theme.isDark ? '#C4B5FD' : '#7C3AED',
            },
          ].map((k) => (
            <View key={k.label} style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.kpiTop}>
                <Text style={[styles.kpiLabel, { color: theme.muted }]} numberOfLines={1}>{k.label}</Text>
                <View style={[styles.kpiIco, { backgroundColor: k.bg }]}>
                  <Ionicons name={k.icon} size={15} color={k.fg} />
                </View>
              </View>
              <Text style={[styles.kpiVal, { color: theme.text }]}>{k.val}</Text>
              <Text style={[styles.kpiSub, { color: theme.muted }]} numberOfLines={1}>{k.sub}</Text>
            </View>
          ))}
        </View>

        {/* Pintasan Pantau Progres Siswa Satu Sekolah */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Siswa')}
          activeOpacity={0.86}
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <View style={styles.secHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <View style={[styles.kpiIco, { backgroundColor: theme.isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5' }]}>
                <Ionicons name="people" size={16} color={theme.isDark ? '#34D399' : '#059669'} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.secTitle, { color: theme.text }]} numberOfLines={1}>
                  Progres Siswa {schoolOverview?.school_name || user.schoolName || user.school || 'Sekolah'}
                </Text>
                <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 1 }} numberOfLines={1}>
                  Pantau otomatis Kelas 10, 11 &amp; 12 · XP, Gunung &amp; Akurasi
                </Text>
              </View>
            </View>
            <Text style={styles.secLink}>Lihat →</Text>
          </View>
        </TouchableOpacity>

        {/* Daftar Kelas + Tombol Bagikan Kode 6 Digit */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.secHead}>
            <Text style={[styles.secTitle, { color: theme.text }]}>Kelas &amp; Kode Gabung</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Kelas')}>
              <Text style={styles.secLink}>Kelola →</Text>
            </TouchableOpacity>
          </View>
          {classes.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
              <Ionicons name="school-outline" size={26} color="#059669" />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Belum Ada Kelas Aktif</Text>
              <Text style={[styles.emptySub, { color: theme.muted }]}>
                Buka tab Kelas untuk membuat rombel pertama dan dapatkan kode 6 digit bagi siswa.
              </Text>
            </View>
          ) : (
            classes.map((cls) => (
              <View key={cls.id} style={[styles.classRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.className, { color: theme.text }]} numberOfLines={1}>
                    {cls.name} · Kls {cls.grade}
                  </Text>
                  <Text style={styles.classCode}>{cls.join_code}</Text>
                </View>
                <TouchableOpacity onPress={() => handleShareCode(cls)} style={styles.copyBtn} activeOpacity={0.85}>
                  <Ionicons name="share-social-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.copyBtnTxt}>Bagikan Kode</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Topik Terlemah Siswa */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.secHead}>
            <Text style={[styles.secTitle, { color: theme.text }]}>Topik Terlemah Siswa</Text>
            <View style={{ backgroundColor: weak.hasData ? '#FEF2F2' : '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 }}>
              <Text style={{ fontSize: 10.5, fontWeight: '800', color: weak.hasData ? '#DC2626' : '#059669' }}>
                {weak.hasData ? 'Perlu Review' : 'Siap Pantau'}
              </Text>
            </View>
          </View>
          <View style={{ gap: 10 }}>
            {weak.items.map((item) => {
              const barColor = item.errorRate >= 50 ? '#DC2626' : item.errorRate >= 25 ? '#D97706' : '#059669';
              return (
                <View key={item.id} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <Text style={[styles.weakTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: barColor }}>
                      {item.total > 0 ? `${item.errorRate}% salah` : '0%'}
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: theme.elevated }]}>
                    <View style={[styles.barFill, { width: `${Math.max(item.total > 0 ? 10 : 4, item.errorRate)}%`, backgroundColor: barColor }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <TeacherAvatarModal
        visible={avatarModalOpen}
        user={user}
        onClose={() => setAvatarModalOpen(false)}
        onSave={async (patch) => {
          updateProfile(patch);
          const avCfgToSave = {
            ...(patch.avatarConfig && typeof patch.avatarConfig === 'object' ? patch.avatarConfig : {}),
            type: patch.avatarType || 'initial',
            initials: patch.avatarInitials || '',
            initialColor: patch.avatarColor || '#059669',
            equipped_border: null,
            equipped_badge: null,
            unlocked_cosmetics: [],
          };
          await updateTeacherProfileCloud(user.id, {
            avatar_url: patch.avatarUrl || '',
            avatar_config: avCfgToSave,
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 16 },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    elevation: 4,
    shadowColor: '#047857',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  portalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginBottom: 4,
  },
  portalPillTxt: { color: '#D1FAE5', fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  heroName: { color: '#FFFFFF', fontSize: 17.5, fontWeight: '900' },
  heroSub: { color: '#ECFDF5', fontSize: 12, fontWeight: '600', marginTop: 2 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '48.2%',
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 14,
    ...UI.subtleShadow,
  },
  kpiTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  kpiLabel: { fontSize: 11.5, fontWeight: '700', flex: 1 },
  kpiIco: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kpiVal: { fontSize: 22, fontWeight: '900', marginTop: 8 },
  kpiSub: { fontSize: 10.5, fontWeight: '600', marginTop: 3 },
  card: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 16,
    gap: 12,
    ...UI.subtleShadow,
  },
  secHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  secTitle: { fontSize: 15, fontWeight: '800' },
  secLink: { fontSize: 12.5, fontWeight: '800', color: '#059669' },
  emptyBox: { borderRadius: 14, borderWidth: 1, padding: 18, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 14, fontWeight: '800', marginTop: 4 },
  emptySub: { fontSize: 12, fontWeight: '500', textAlign: 'center', lineHeight: 17 },
  classRow: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  className: { fontSize: 13.5, fontWeight: '800' },
  classCode: { fontSize: 15, fontWeight: '900', color: '#059669', letterSpacing: 1.5, marginTop: 2 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#059669',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
  },
  copyBtnTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  weakTitle: { fontSize: 12.5, fontWeight: '700', flex: 1 },
  barTrack: { height: 7, borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99 },
});
