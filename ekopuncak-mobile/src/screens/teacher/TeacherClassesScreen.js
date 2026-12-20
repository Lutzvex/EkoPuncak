// EkoPuncak Mobile Portal Guru — Tab Kelas: Daftar Siswa, Diskusi Kelas, Pesan Privat & Kelas Live
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../../theme/colors';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import AvatarRenderer from '../../components/AvatarRenderer';
import LeagueRankEmblem from '../../components/LeagueRankEmblem';
import ClassChatPanel from '../../components/ClassChatPanel';
import ClassLivePanel from '../../components/ClassLivePanel';
import {
  createTeacherClass,
  getClassStudentsWithProgress,
  listTeacherClasses,
  subscribeClassMembersMobile,
} from '../../utils/teacher-service';
import {
  fetchActiveSessionsForClasses,
  subscribeClassesLiveOverview,
} from '../../utils/class-live-service';
import { TOTAL_MOUNTAINS } from '../../data/mountains-expedition';

export default function TeacherClassesScreen({ route }) {
  const { state } = useSyncState();
  const { theme } = useTheme();
  const ob = useOnboarding();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 16) + 6;
  const bottomPad = Math.max(insets.bottom, 16) + 28;

  const [classes, setClasses] = useState([]);
  const [activeClassId, setActiveClassId] = useState('');
  const [detailTab, setDetailTab] = useState('roster'); // 'roster' | 'chat' | 'private' | 'live'
  const [privateStudentId, setPrivateStudentId] = useState('');
  const [roster, setRoster] = useState([]);
  const [liveSessionsByClass, setLiveSessionsByClass] = useState(() => new Map());
  const [refreshing, setRefreshing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState(11);
  const [detailStudent, setDetailStudent] = useState(null);

  const mountedRef = useRef(true);
  const obRef = useRef(ob);
  useEffect(() => {
    obRef.current = ob;
  }, [ob]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadRoster = useCallback(async (cid) => {
    if (!cid) {
      setRoster([]);
      return;
    }
    const list = await getClassStudentsWithProgress(cid);
    if (mountedRef.current) setRoster(list);
  }, []);

  const loadClasses = useCallback(async () => {
    if (!user.id) return;
    setRefreshing(true);
    try {
      const list = await listTeacherClasses(user.id);
      if (!mountedRef.current) return;
      setClasses(list);
      obRef.current?.syncTeacherContext?.({ classes: list });
      const targetId =
        activeClassId && list.some((c) => c.id === activeClassId)
          ? activeClassId
          : list[0]?.id || '';
      setActiveClassId(targetId);

      const [, liveRes] = await Promise.all([
        loadRoster(targetId),
        list.length
          ? fetchActiveSessionsForClasses(list.map((c) => c.id))
          : Promise.resolve({ ok: true, map: new Map() }),
      ]);
      if (mountedRef.current && liveRes?.ok && liveRes.map) {
        setLiveSessionsByClass(liveRes.map);
      }
    } finally {
      if (mountedRef.current) setRefreshing(false);
    }
  }, [activeClassId, loadRoster, user.id]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const classIdsKey = useMemo(
    () =>
      classes
        .map((c) => String(c.id))
        .sort()
        .join(','),
    [classes]
  );

  // Realtime daftar siswa bergabung / keluar kelas (class_members) + refresh otomatis saat fokus tab
  useEffect(() => {
    if (!isFocused || !classIdsKey) return undefined;
    const ids = classIdsKey.split(',').filter(Boolean);
    let timer = null;
    const unsub = subscribeClassMembersMobile(ids, () => {
      if (!mountedRef.current) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (mountedRef.current && activeClassId) {
          loadRoster(activeClassId);
        }
      }, 350);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsub();
    };
  }, [activeClassId, classIdsKey, isFocused, loadRoster]);

  useEffect(() => {
    if (isFocused && activeClassId) {
      loadRoster(activeClassId);
    }
  }, [activeClassId, isFocused, loadRoster]);

  // Realtime overview untuk badge LIVE per kelas Guru (dibersihkan via removeChannel saat unmount / pindah tab)
  useEffect(() => {
    if (!isFocused || !classIdsKey) return undefined;
    const ids = classIdsKey.split(',').filter(Boolean);
    const unsub = subscribeClassesLiveOverview(ids, {
      onSessionChange: (payload) => {
        if (!mountedRef.current || !payload) return;
        const evt = payload.eventType;
        const nextRow = payload.new || null;
        const oldRow = payload.old || null;
        const cid = String((nextRow && nextRow.class_id) || (oldRow && oldRow.class_id) || '');
        if (!cid) return;
        setLiveSessionsByClass((prev) => {
          const next = new Map(prev);
          if (evt === 'DELETE') {
            next.delete(cid);
          } else if (nextRow) {
            if (nextRow.status === 'live') next.set(cid, nextRow);
            else if (!next.get(cid) || next.get(cid).id === nextRow.id) next.delete(cid);
          }
          return next;
        });
      },
    });
    return () => {
      unsub();
    };
  }, [classIdsKey, isFocused]);

  useEffect(() => {
    if (route?.params?.openCreate) {
      setCreateOpen(true);
    }
    if (route?.params?.classId) {
      setActiveClassId(String(route.params.classId));
    }
    if (
      route?.params?.detailTab === 'roster' ||
      route?.params?.detailTab === 'chat' ||
      route?.params?.detailTab === 'private' ||
      route?.params?.detailTab === 'live'
    ) {
      setDetailTab(route.params.detailTab);
    }
  }, [route?.params?.classId, route?.params?.openCreate, route?.params?.detailTab, route?.params?.ts]);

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
    obRef.current?.completeTeacherStep?.('create_class', {
      classes: res.data ? [res.data, ...classes.filter((c) => c.id !== res.data.id)] : classes,
    });
    Alert.alert('Kelas Dibuat!', `Kode Gabung 6 Digit: ${res.data.join_code}`);
    setActiveClassId(res.data.id);
    loadClasses();
  };

  const activeCls = classes.find((c) => c.id === activeClassId) || null;
  const isChatTab = Boolean(activeCls) && (detailTab === 'chat' || detailTab === 'private');
  const activeClsIsLive = Boolean(activeCls && liveSessionsByClass.has(String(activeCls.id)));

  const handleLockSynced = useCallback((classIdTarget, locked) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === classIdTarget ? { ...c, is_chat_locked: Boolean(locked) } : c))
    );
  }, []);

  const handleSessionChanged = useCallback((classIdTarget, sess) => {
    setLiveSessionsByClass((prev) => {
      const next = new Map(prev);
      if (sess && sess.status === 'live') next.set(String(classIdTarget), sess);
      else next.delete(String(classIdTarget));
      return next;
    });
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Sticky Top Header + Class Selector + 4-Tab Detail Bar */}
      <View
        style={[
          styles.stickyHeader,
          { paddingTop: topPad, backgroundColor: theme.card, borderBottomColor: theme.border },
        ]}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>Kelas &amp; Ruang Belajar</Text>
            <Text style={[styles.sub, { color: theme.muted }]} numberOfLines={1}>
              Kelola siswa, Diskusi Kelas, Pesan Privat &amp; Kelas Live
            </Text>
          </View>
          <TouchableOpacity onPress={() => setCreateOpen(true)} style={styles.addBtn} activeOpacity={0.85}>
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnTxt}>Buat Kelas</Text>
          </TouchableOpacity>
        </View>

        {classes.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 7, paddingRight: 10 }}
          >
            {classes.map((c) => {
              const act = c.id === activeClassId;
              const isLive = liveSessionsByClass.has(String(c.id));
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => {
                    setActiveClassId(c.id);
                    setPrivateStudentId('');
                    loadRoster(c.id);
                  }}
                  style={[
                    styles.clsPill,
                    {
                      backgroundColor: act ? '#059669' : theme.bgSoft,
                      borderColor: act ? '#059669' : theme.border,
                    },
                  ]}
                >
                  {isLive ? <View style={styles.liveDotRed} /> : null}
                  <Text style={{ fontSize: 12, fontWeight: '800', color: act ? '#FFFFFF' : theme.text }}>
                    {c.name} · Kls {c.grade}
                  </Text>
                  {c.is_chat_locked ? (
                    <Ionicons
                      name="lock-closed"
                      size={11}
                      color={act ? '#FEF3C7' : theme.amberDark}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}

        {activeCls ? (
          <View style={[styles.detailTabBar, { backgroundColor: theme.bgSoft }]}>
            {[
              { id: 'roster', label: `Siswa (${roster.length})`, icon: 'people-outline' },
              { id: 'chat', label: 'Diskusi', icon: 'chatbubbles-outline' },
              { id: 'private', label: 'Privat', icon: 'chatbubble-ellipses-outline' },
              { id: 'live', label: 'Live', icon: 'videocam-outline', dot: activeClsIsLive },
            ].map((item) => {
              const act = detailTab === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setDetailTab(item.id)}
                  style={[
                    styles.detailTabBtn,
                    act && { backgroundColor: theme.card, ...UI.subtleShadow },
                  ]}
                >
                  <Ionicons name={item.icon} size={13.5} color={act ? '#059669' : theme.muted} />
                  <Text
                    style={[styles.detailTabTxt, { color: act ? theme.text : theme.muted }]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                  {item.dot ? <View style={styles.liveDotRed} /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* ================================================================= */}
      {/* KONTEN UTAMA: Non-ScrollView untuk Chat, ScrollView untuk lainnya */}
      {/* ================================================================= */}
      {isChatTab && activeCls ? (
        <View style={{ flex: 1 }}>
          <ClassChatPanel
            key={activeCls.id}
            classObj={activeCls}
            user={user}
            roster={roster}
            isActive={isFocused}
            showModeTabs={false}
            controlledMode={detailTab === 'private' ? 'private' : 'group'}
            onModeChange={(m) => setDetailTab(m === 'private' ? 'private' : 'chat')}
            initialStudentId={privateStudentId}
            onLockChanged={(locked) => handleLockSynced(activeCls.id, locked)}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: 14, paddingBottom: bottomPad }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadClasses} tintColor="#059669" />}
          showsVerticalScrollIndicator={false}
        >
          {detailTab === 'live' && activeCls ? (
            <ClassLivePanel
              key={activeCls.id}
              classObj={activeCls}
              allClasses={classes}
              user={user}
              roster={roster}
              isActive={isFocused}
              onSessionStateChanged={(sess) => handleSessionChanged(activeCls.id, sess)}
            />
          ) : (
            <>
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
                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 28 },
                  ]}
                >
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
                        user={{
                          name: st.full_name,
                          avatarInitials: st.avatar_initials,
                          avatarUrl: st.avatar_url,
                          avatarConfig: st.avatar_config,
                        }}
                        size={42}
                      />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.stuName, { color: theme.text }]} numberOfLines={1}>
                          {st.full_name}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                          <LeagueRankEmblem
                            tier={st.league?.id || 'bronze'}
                            size={18}
                            showGlow={false}
                            animate={false}
                          />
                          <Text style={[styles.stuMeta, { color: theme.muted }]} numberOfLines={1}>
                            {st.xp} XP · {st.mountainsConquered}/{TOTAL_MOUNTAINS} Gunung · 🔥 {st.streak} hr
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={(ev) => {
                          ev?.stopPropagation?.();
                          setPrivateStudentId(String(st.student_id));
                          setDetailTab('private');
                        }}
                        style={[styles.dmQuickBtn, { backgroundColor: theme.accentSoft }]}
                        accessibilityLabel={`Chat privat dengan ${st.full_name}`}
                      >
                        <Ionicons name="chatbubble-ellipses-outline" size={16} color="#059669" />
                      </TouchableOpacity>
                      <View style={styles.pctBadge}>
                        <Text style={styles.pctTxt}>{st.masteryPct}%</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}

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
                    {
                      backgroundColor: newGrade === g ? '#ECFDF5' : theme.bgSoft,
                      borderColor: newGrade === g ? '#059669' : theme.border,
                    },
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
                  user={{
                    name: detailStudent.full_name,
                    avatarInitials: detailStudent.avatar_initials,
                    avatarUrl: detailStudent.avatar_url,
                    avatarConfig: detailStudent.avatar_config,
                  }}
                  size={48}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.sheetTitle, { color: theme.text }]} numberOfLines={1}>
                    {detailStudent.full_name}
                  </Text>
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
                  <Text style={[styles.miniStatVal, { color: theme.text }]}>
                    {detailStudent.mountainsConquered}/{TOTAL_MOUNTAINS}
                  </Text>
                </View>
                <View style={[styles.miniStat, { backgroundColor: theme.bgSoft }]}>
                  <Text style={[styles.miniStatLbl, { color: theme.muted }]}>PDF / Vid</Text>
                  <Text style={[styles.miniStatVal, { color: theme.text }]}>
                    {detailStudent.completed_pdfs.length}/{detailStudent.completed_videos.length}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => {
                    const sid = String(detailStudent.student_id);
                    setDetailStudent(null);
                    setPrivateStudentId(sid);
                    setDetailTab('private');
                  }}
                  style={[styles.addBtn, { flex: 1, justifyContent: 'center', paddingVertical: 11 }]}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.addBtnTxt}>Pesan Privat</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setDetailStudent(null)}
                  style={[styles.cancelBtn, { justifyContent: 'center', paddingHorizontal: 16 }]}
                >
                  <Text style={{ fontWeight: '800', color: theme.muted }}>Tutup</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stickyHeader: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 9,
  },
  scroll: { paddingHorizontal: 16, gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 19, fontWeight: '900' },
  sub: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
  },
  addBtnTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  clsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6.5,
    borderRadius: 99,
    borderWidth: 1,
  },
  liveDotRed: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  detailTabBar: {
    flexDirection: 'row',
    borderRadius: 11,
    padding: 3,
    gap: 3,
  },
  detailTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6.5,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  detailTabTxt: { fontSize: 11.5, fontWeight: '800' },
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
    gap: 10,
    ...UI.subtleShadow,
  },
  stuName: { fontSize: 14, fontWeight: '800' },
  stuMeta: { fontSize: 11.5, fontWeight: '600', flex: 1 },
  dmQuickBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
