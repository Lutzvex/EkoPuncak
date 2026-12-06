// EkoPuncak Mobile Portal Guru — Tab 3: Pantau Tugas & Pengumuman Cepat
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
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
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import {
  createQuickAnnouncement,
  getClassStudentsWithProgress,
  listAssignmentSubmissions,
  listClassAnnouncements,
  listTeacherAssignments,
  listTeacherClasses,
} from '../../utils/teacher-service';

export default function TeacherAssignmentsScreen({ route }) {
  const { state } = useSyncState();
  const { theme } = useTheme();
  const ob = useOnboarding();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [rostersByClass, setRostersByClass] = useState({});
  const [expandedId, setExpandedId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  /* Quick Announcement Modal */
  const [annOpen, setAnnOpen] = useState(false);
  const [annClassId, setAnnClassId] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    if (!user.id) return;
    setRefreshing(true);
    try {
      const [clsList, asgList, annList] = await Promise.all([
        listTeacherClasses(user.id),
        listTeacherAssignments(user.id),
        listClassAnnouncements(user.id),
      ]);
      setClasses(clsList);
      setAssignments(asgList);
      setAnnouncements(annList);
      ob?.syncTeacherContext?.({ classes: clsList, assignments: asgList, announcements: annList });
      if (!annClassId && clsList.length) setAnnClassId(clsList[0].id);

      const [subs, rosterArr] = await Promise.all([
        listAssignmentSubmissions(asgList.map((a) => a.id)),
        Promise.all(clsList.map((c) => getClassStudentsWithProgress(c.id))),
      ]);
      setSubmissions(subs);
      const rMap = {};
      clsList.forEach((c, idx) => { rMap[c.id] = rosterArr[idx] || []; });
      setRostersByClass(rMap);
    } finally {
      setRefreshing(false);
    }
  }, [annClassId, user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (route?.params?.openAnnouncement && classes.length > 0) {
      if (!annClassId) setAnnClassId(classes[0].id);
      setAnnOpen(true);
    }
  }, [route?.params?.openAnnouncement, route?.params?.ts, classes, annClassId]);

  const handleSendAnnouncement = async () => {
    if (!annClassId || !annTitle.trim()) {
      Alert.alert('Lengkapi Pengumuman', 'Pilih kelas dan isi judul pengumuman.');
      return;
    }
    setSending(true);
    const res = await createQuickAnnouncement({
      classId: annClassId,
      teacherId: user.id,
      title: annTitle.trim(),
      body: annBody.trim(),
    });
    setSending(false);
    if (!res.ok) {
      Alert.alert('Gagal Mengirim', res.error || 'Coba lagi sebentar.');
      return;
    }
    setAnnOpen(false);
    setAnnTitle('');
    setAnnBody('');
    ob?.completeTeacherStep?.('assign_task');
    Alert.alert('Terkirim!', 'Pengumuman langsung tampil di Beranda siswa kelas tersebut.');
    loadData();
  };

  const classMap = new Map(classes.map((c) => [c.id, c]));

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#059669" />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>Pantau Tugas &amp; Info</Text>
            <Text style={[styles.sub, { color: theme.muted }]}>Cek progres pengumpulan siswa &amp; kirim pengumuman cepat</Text>
          </View>
          <TouchableOpacity onPress={() => setAnnOpen(true)} style={styles.annBtn} activeOpacity={0.85}>
            <Ionicons name="megaphone-outline" size={16} color="#FFFFFF" />
            <Text style={styles.annBtnTxt}>Pengumuman</Text>
          </TouchableOpacity>
        </View>

        {/* Daftar Tugas */}
        <Text style={[styles.secLabel, { color: theme.text }]}>Progres Tugas ({assignments.length})</Text>
        {assignments.length === 0 ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 22 }]}>
            <Ionicons name="clipboard-outline" size={26} color="#059669" />
            <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text, marginTop: 6 }}>Belum ada tugas aktif</Text>
            <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center', marginTop: 3 }}>
              Buat tugas HOTS atau soal mandiri lengkap melalui Portal Guru Web, lalu pantau pengumpulannya secara cepat di sini.
            </Text>
          </View>
        ) : (
          assignments.map((a) => {
            const cls = classMap.get(a.class_id);
            const roster = rostersByClass[a.class_id] || [];
            const subs = submissions.filter((s) => s.assignment_id === a.id);
            const subMap = new Map(subs.map((s) => [s.student_id, s]));
            const isOpen = expandedId === a.id;
            const kktp = Number(a.kktp_score ?? 80);

            return (
              <View key={a.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
                <TouchableOpacity onPress={() => setExpandedId(isOpen ? '' : a.id)} activeOpacity={0.85}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <View style={styles.chip}><Text style={styles.chipTxt}>{cls?.name || 'Kelas'}</Text></View>
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#059669' }}>
                      {subs.length}/{roster.length || subs.length} Mengumpulkan
                    </Text>
                  </View>
                  <Text style={[styles.asgTitle, { color: theme.text }]}>{a.title}</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                    KKTP {kktp} · {a.duration_minutes || 45} mnt · Ketuk untuk lihat rincian siswa {isOpen ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>

                {isOpen && (
                  <View style={{ borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10, gap: 7 }}>
                    {roster.length === 0 ? (
                      <Text style={{ fontSize: 12, color: theme.muted }}>Belum ada siswa di rombel ini.</Text>
                    ) : (
                      roster.map((st) => {
                        const sub = subMap.get(st.student_id);
                        const sc = sub ? Math.round(Number(sub.score) || 0) : null;
                        const pass = sc != null && sc >= kktp;
                        return (
                          <View key={st.student_id} style={[styles.subRow, { backgroundColor: theme.bgSoft }]}>
                            <Text style={{ flex: 1, fontSize: 12.5, fontWeight: '700', color: theme.text }} numberOfLines={1}>
                              {st.full_name}
                            </Text>
                            <View
                              style={{
                                paddingHorizontal: 9,
                                paddingVertical: 3,
                                borderRadius: 99,
                                backgroundColor: sc == null ? '#F1F5F9' : pass ? '#DCFCE7' : '#FEF2F2',
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 11,
                                  fontWeight: '800',
                                  color: sc == null ? '#64748B' : pass ? '#15803D' : '#DC2626',
                                }}
                              >
                                {sc == null ? 'Belum' : `${sc} · ${pass ? 'Tuntas' : 'Remedial'}`}
                              </Text>
                            </View>
                          </View>
                        );
                      })
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}

        {/* Pengumuman Terkirim */}
        <Text style={[styles.secLabel, { color: theme.text, marginTop: 6 }]}>Pengumuman Terbaru ({announcements.length})</Text>
        {announcements.slice(0, 6).map((an) => (
          <View key={an.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 4 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={styles.chip}><Text style={styles.chipTxt}>{classMap.get(an.class_id)?.name || 'Kelas'}</Text></View>
              <Text style={{ fontSize: 11, color: theme.muted }}>{new Date(an.created_at).toLocaleDateString('id-ID')}</Text>
            </View>
            <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text, marginTop: 2 }}>{an.title}</Text>
            {an.body ? <Text style={{ fontSize: 12, color: theme.textSecondary, lineHeight: 17 }}>{an.body}</Text> : null}
          </View>
        ))}
      </ScrollView>

      {/* Modal Pengumuman Cepat */}
      <Modal visible={annOpen} transparent animationType="fade" onRequestClose={() => setAnnOpen(false)}>
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Kirim Pengumuman Cepat</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {classes.map((c) => {
                const act = c.id === annClassId;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setAnnClassId(c.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: act ? '#059669' : theme.bgSoft, paddingHorizontal: 12, paddingVertical: 6 },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '800', color: act ? '#FFFFFF' : theme.text }}>{c.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TextInput
              value={annTitle}
              onChangeText={setAnnTitle}
              placeholder="Judul pengumuman (mis. Jadwal Ulangan)"
              placeholderTextColor={theme.faint}
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={annBody}
              onChangeText={setAnnBody}
              placeholder="Isi pesan singkat untuk siswa..."
              placeholderTextColor={theme.faint}
              multiline
              numberOfLines={3}
              style={[styles.input, { height: 84, textAlignVertical: 'top', paddingTop: 10, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <TouchableOpacity onPress={() => setAnnOpen(false)} style={{ paddingHorizontal: 12, paddingVertical: 9 }}>
                <Text style={{ fontWeight: '700', color: theme.muted }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={sending} onPress={handleSendAnnouncement} style={styles.annBtn}>
                <Text style={styles.annBtnTxt}>{sending ? 'Mengirim…' : 'Kirim ke Kelas'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 20, fontWeight: '900' },
  sub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  annBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  annBtnTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  secLabel: { fontSize: 14.5, fontWeight: '800' },
  card: { borderRadius: UI.cardRadius, borderWidth: UI.cardBorderWidth, padding: 14, ...UI.subtleShadow },
  chip: { alignSelf: 'flex-start', backgroundColor: '#ECFDF5', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  chipTxt: { fontSize: 11, fontWeight: '800', color: '#047857' },
  asgTitle: { fontSize: 14.5, fontWeight: '800', marginTop: 6, marginBottom: 2 },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 9, borderRadius: 10, gap: 8 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.52)', justifyContent: 'center', padding: 20 },
  sheet: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 12 },
  sheetTitle: { fontSize: 16, fontWeight: '800' },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, height: 44, fontSize: 13.5, fontWeight: '600' },
});
