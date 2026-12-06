// EkoPuncak Mobile Portal Guru — Tab 2: Kelas & Daftar Siswa
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import AvatarRenderer from '../../components/AvatarRenderer';
import LeagueRankEmblem from '../../components/LeagueRankEmblem';
import {
  createTeacherClass,
  getClassStudentsWithProgress,
  listTeacherClasses,
} from '../../utils/teacher-service';

export default function TeacherClassesScreen({ route }) {
  const { state } = useSyncState();
  const { theme } = useTheme();
  const ob = useOnboarding();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [classes, setClasses] = useState([]);
  const [activeClassId, setActiveClassId] = useState('');
  const [roster, setRoster] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState(11);
  const [detailStudent, setDetailStudent] = useState(null);

  const loadRoster = useCallback(async (cid) => {
    if (!cid) {
      setRoster([]);
      return;
    }
    const list = await getClassStudentsWithProgress(cid);
    setRoster(list);
  }, []);

  const loadClasses = useCallback(async () => {
    if (!user.id) return;
    setRefreshing(true);
    try {
      const list = await listTeacherClasses(user.id);
      setClasses(list);
      ob?.syncTeacherContext?.({ classes: list });
      const targetId = activeClassId && list.some((c) => c.id === activeClassId)
        ? activeClassId
        : (list[0]?.id || '');
      setActiveClassId(targetId);
      await loadRoster(targetId);
    } finally {
      setRefreshing(false);
    }
  }, [activeClassId, loadRoster, user.id]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    if (route?.params?.openCreate) {
      setCreateOpen(true);
    }
  }, [route?.params?.openCreate, route?.params?.ts]);

  const handleCreateClass = async () => {
    if (!newName.trim()) {
      Alert.alert('Isi Nama Kelas', 'Contoh: XII IPS 1 atau XI Ekonomi A');
      return;
    }
    const res = await createTeacherClass({
      teacherId: user.id,
      name: newName.trim(),
      grade: newGrade,
    });
    if (!res.ok) {
      Alert.alert('Gagal Membuat Kelas', res.error || 'Coba lagi sebentar.');
      return;
    }
    setCreateOpen(false);
    setNewName('');
    ob?.completeTeacherStep?.('create_class', {
      classes: res.data ? [res.data, ...classes.filter((c) => c.id !== res.data.id)] : classes,
    });
    Alert.alert('Kelas Dibuat!', `Kode Gabung 6 Digit: ${res.data.join_code}`);
    setActiveClassId(res.data.id);
    loadClasses();
  };

  const activeCls = classes.find((c) => c.id === activeClassId) || null;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadClasses} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>Kelas &amp; Siswa</Text>
            <Text style={[styles.sub, { color: theme.muted }]}>Pantau status aktif dan progres gunung per siswa</Text>
          </View>
          <TouchableOpacity onPress={() => setCreateOpen(true)} style={styles.addBtn} activeOpacity={0.85}>
            <Ionicons name="add" size={17} color="#FFFFFF" />
            <Text style={styles.addBtnTxt}>Buat Kelas</Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Class Selector */}
        {classes.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 16 }}>
            {classes.map((c) => {
              const act = c.id === activeClassId;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => {
                    setActiveClassId(c.id);
                    loadRoster(c.id);
                  }}
                  style={[
                    styles.clsPill,
                    { backgroundColor: act ? '#059669' : theme.card, borderColor: act ? '#059669' : theme.border },
                  ]}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '800', color: act ? '#FFFFFF' : theme.text }}>
                    {c.name} · Kls {c.grade}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {activeCls ? (
          <View style={[styles.codeBanner, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.codeLabel, { color: theme.muted }]}>Kode Gabung {activeCls.name}</Text>
              <Text style={styles.codeBig}>{activeCls.join_code}</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                Share.share({
                  message: `Gabung ke kelas ${activeCls.name} di EkoPuncak!\nKode Gabung: ${activeCls.join_code}`,
                }).catch(() => {})
              }
              style={styles.shareBtn}
            >
              <Ionicons name="share-outline" size={16} color="#059669" />
              <Text style={styles.shareBtnTxt}>Bagikan</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Roster List */}
        {roster.length === 0 ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 28 }]}>
            <Ionicons name="people-outline" size={30} color="#059669" />
            <Text style={{ fontSize: 14.5, fontWeight: '800', color: theme.text, marginTop: 8 }}>
              {activeCls ? `Belum ada siswa di ${activeCls.name}` : 'Belum ada kelas aktif'}
            </Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center', marginTop: 4 }}>
              {activeCls
                ? `Bagikan kode ${activeCls.join_code} ke siswa agar progres mereka tampil di sini.`
                : 'Ketuk "+ Buat Kelas" di kanan atas untuk memulai.'}
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {roster.map((st) => (
              <TouchableOpacity
                key={st.student_id}
                onPress={() => setDetailStudent(st)}
                activeOpacity={0.85}
                style={[styles.studentCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <AvatarRenderer
                  user={{ name: st.full_name, avatarInitials: st.avatar_initials, avatarUrl: st.avatar_url, avatarConfig: st.avatar_config }}
                  size={42}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.stuName, { color: theme.text }]} numberOfLines={1}>{st.full_name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                    <LeagueRankEmblem tier={st.league?.id || 'bronze'} size={18} showGlow={false} animate={false} />
                    <Text style={[styles.stuMeta, { color: theme.muted }]} numberOfLines={1}>
                      {st.xp} XP · {st.mountainsConquered}/27 Gunung · 🔥 {st.streak} hr
                    </Text>
                  </View>
                </View>
                <View style={styles.pctBadge}>
                  <Text style={styles.pctTxt}>{st.masteryPct}%</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal Buat Kelas */}
      <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Buat Kelas / Rombel Baru</Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Nama rombel (mis. XII IPS 1)"
              placeholderTextColor={theme.faint}
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[10, 11, 12].map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setNewGrade(g)}
                  style={[
                    styles.gradeChoice,
                    { backgroundColor: newGrade === g ? '#ECFDF5' : theme.bgSoft, borderColor: newGrade === g ? '#059669' : theme.border },
                  ]}
                >
                  <Text style={{ fontWeight: '800', fontSize: 12.5, color: newGrade === g ? '#047857' : theme.text }}>
                    Kelas {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <TouchableOpacity onPress={() => setCreateOpen(false)} style={styles.cancelBtn}>
                <Text style={{ fontWeight: '700', color: theme.muted }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateClass} style={styles.addBtn}>
                <Text style={styles.addBtnTxt}>Simpan Kelas</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Detail Progres Siswa */}
      <Modal visible={Boolean(detailStudent)} transparent animationType="fade" onRequestClose={() => setDetailStudent(null)}>
        <View style={styles.backdrop}>
          {detailStudent ? (
            <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <AvatarRenderer
                  user={{ name: detailStudent.full_name, avatarInitials: detailStudent.avatar_initials, avatarUrl: detailStudent.avatar_url, avatarConfig: detailStudent.avatar_config }}
                  size={48}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.sheetTitle, { color: theme.text }]} numberOfLines={1}>{detailStudent.full_name}</Text>
                  <Text style={{ fontSize: 12, color: theme.muted }}>
                    Kelas {detailStudent.grade} · {detailStudent.league?.name || 'Liga Perunggu'}
                  </Text>
                </View>
              </View>
              <View style={styles.statRow}>
                <View style={[styles.miniStat, { backgroundColor: theme.bgSoft }]}>
                  <Text style={[styles.miniStatLbl, { color: theme.muted }]}>XP</Text>
                  <Text style={[styles.miniStatVal, { color: '#059669' }]}>{detailStudent.xp}</Text>
                </View>
                <View style={[styles.miniStat, { backgroundColor: theme.bgSoft }]}>
                  <Text style={[styles.miniStatLbl, { color: theme.muted }]}>Gunung</Text>
                  <Text style={[styles.miniStatVal, { color: theme.text }]}>{detailStudent.mountainsConquered}/27</Text>
                </View>
                <View style={[styles.miniStat, { backgroundColor: theme.bgSoft }]}>
                  <Text style={[styles.miniStatLbl, { color: theme.muted }]}>PDF / Vid</Text>
                  <Text style={[styles.miniStatVal, { color: theme.text }]}>
                    {detailStudent.completed_pdfs.length}/{detailStudent.completed_videos.length}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setDetailStudent(null)} style={[styles.addBtn, { justifyContent: 'center', paddingVertical: 11 }]}>
                <Text style={styles.addBtnTxt}>Tutup</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 20, fontWeight: '900' },
  sub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#059669',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  addBtnTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  clsPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  codeBanner: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  codeLabel: { fontSize: 11.5, fontWeight: '700' },
  codeBig: { fontSize: 20, fontWeight: '900', color: '#059669', letterSpacing: 2, marginTop: 2 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
  },
  shareBtnTxt: { color: '#047857', fontSize: 12, fontWeight: '800' },
  card: { borderRadius: UI.cardRadius, borderWidth: UI.cardBorderWidth, padding: 16 },
  studentCard: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...UI.subtleShadow,
  },
  stuName: { fontSize: 14, fontWeight: '800' },
  stuMeta: { fontSize: 11.5, fontWeight: '600', flex: 1 },
  pctBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  pctTxt: { color: '#047857', fontSize: 12, fontWeight: '900' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.52)', justifyContent: 'center', padding: 20 },
  sheet: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 13 },
  sheetTitle: { fontSize: 16, fontWeight: '800' },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, height: 44, fontSize: 14, fontWeight: '700' },
  gradeChoice: { flex: 1, borderWidth: 1.5, borderRadius: 11, paddingVertical: 10, alignItems: 'center' },
  cancelBtn: { paddingHorizontal: 12, paddingVertical: 9 },
  statRow: { flexDirection: 'row', gap: 8 },
  miniStat: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  miniStatLbl: { fontSize: 11, fontWeight: '700' },
  miniStatVal: { fontSize: 16, fontWeight: '900', marginTop: 3 },
});
