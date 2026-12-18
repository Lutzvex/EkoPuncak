// EkoPuncak Mobile Portal Guru: Pantau Tugas, Pengaturan Mode Ujian Aman, Log Integritas & Buka Kunci
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../../context/SyncStateContext';
import { useTheme } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import {
  getCardShadow,
  hitSlop,
  MIN_TOUCH_TARGET,
  radius,
  spacing,
  typography,
} from '../../theme/tokens';
import { AppButton, AppCard, StatusBarShield, triggerHaptic } from '../../components/ui';
import {
  createQuickAnnouncement,
  createTeacherAssignmentMobile,
  getClassStudentsWithProgress,
  listAssignmentSubmissions,
  listClassAnnouncements,
  listExamGuardSessionsMobile,
  listTeacherAssignments,
  listTeacherClasses,
  unlockExamSessionMobile,
  updateTeacherAssignmentMobile,
} from '../../utils/teacher-service';
import {
  formatViolationReason,
  normalizeExamGuardConfig,
  summarizeSessionIntegrity,
  TOLERANCE_PRESETS,
} from '../../utils/exam-guard-mobile';

function formatLogTimestamp(iso) {
  if (!iso) return '-';
  const ts = Date.parse(String(iso));
  if (!Number.isFinite(ts)) return String(iso);
  try {
    return new Date(ts).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch (e) {
    return String(iso);
  }
}

function getIntegrityColors(integrityKey, theme) {
  if (integrityKey === 'locked') {
    return { bg: theme.dangerSoft, border: theme.dangerBorder, fg: theme.danger };
  }
  if (integrityKey === 'warn') {
    return { bg: theme.warningSoft, border: theme.warningBorder, fg: theme.warning };
  }
  if (integrityKey === 'auto_submitted') {
    return { bg: theme.infoSoft, border: theme.infoBorder, fg: theme.o2SkyText };
  }
  if (integrityKey === 'clean') {
    return { bg: theme.successSoft, border: theme.successBorder, fg: theme.success };
  }
  return { bg: theme.bgSoft, border: theme.border, fg: theme.muted };
}

export default function TeacherAssignmentsScreen({ route }) {
  const { state } = useSyncState();
  const { theme, isDark, showToast } = useTheme();
  const ob = useOnboarding();
  const obRef = useRef(ob);
  obRef.current = ob;
  const insets = useSafeAreaInsets();
  const user = state?.user || {};

  const bottomPad = Math.max(insets.bottom, 16) + 28;
  const cardShadow = getCardShadow(isDark);

  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [examSessions, setExamSessions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [rostersByClass, setRostersByClass] = useState({});
  const [expandedId, setExpandedId] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Modal Pengumuman Cepat
  const [annOpen, setAnnOpen] = useState(false);
  const [annClassId, setAnnClassId] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [sendingAnn, setSendingAnn] = useState(false);

  // Modal Buat / Edit Pengaturan Mode Ujian Aman Tugas
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskModalMode, setTaskModalMode] = useState('edit'); // 'create' | 'edit'
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [taskClassId, setTaskClassId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState('45');
  const [taskKktp, setTaskKktp] = useState('80');
  const [egEnabled, setEgEnabled] = useState(false);
  const [egMaxViolations, setEgMaxViolations] = useState(3);
  const [egLockAction, setEgLockAction] = useState('lock');
  const [egRequireApp, setEgRequireApp] = useState(false);
  const [egShuffleQuestions, setEgShuffleQuestions] = useState(false);
  const [egShuffleOptions, setEgShuffleOptions] = useState(false);
  const [savingTask, setSavingTask] = useState(false);

  // Modal Detail Log Integritas & Buka Kunci Siswa
  const [inspectTarget, setInspectTarget] = useState(null);
  const [unlockExtraViolations, setUnlockExtraViolations] = useState(2);
  const [unlockExtraMinutes, setUnlockExtraMinutes] = useState(0);
  const [unlocking, setUnlocking] = useState(false);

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
      obRef.current?.syncTeacherContext?.({ classes: clsList, assignments: asgList, announcements: annList });
      if (!annClassId && clsList.length) setAnnClassId(clsList[0].id);
      if (!taskClassId && clsList.length) setTaskClassId(clsList[0].id);

      const asgIds = asgList.map((a) => a.id);
      const [subs, sessList, rosterArr] = await Promise.all([
        listAssignmentSubmissions(asgIds),
        listExamGuardSessionsMobile(asgIds),
        Promise.all(clsList.map((c) => getClassStudentsWithProgress(c.id))),
      ]);
      setSubmissions(subs);
      setExamSessions(sessList);
      const rMap = {};
      clsList.forEach((c, idx) => {
        rMap[c.id] = rosterArr[idx] || [];
      });
      setRostersByClass(rMap);
    } finally {
      setRefreshing(false);
    }
  }, [annClassId, taskClassId, user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (route?.params?.openAnnouncement && classes.length > 0) {
      if (!annClassId) setAnnClassId(classes[0].id);
      setAnnOpen(true);
    }
  }, [route?.params?.openAnnouncement, route?.params?.ts, classes, annClassId]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const sessionsByAssignmentAndStudent = useMemo(() => {
    const map = new Map();
    examSessions.forEach((s) => {
      if (!s || !s.assignment_id || !s.student_id) return;
      map.set(`${s.assignment_id}:${s.student_id}`, s);
    });
    return map;
  }, [examSessions]);

  const openCreateTaskModal = () => {
    if (!classes.length) {
      Alert.alert('Buat Kelas Dulu', 'Buat rombel kelas terlebih dahulu di tab Kelas sebelum membuat tugas.');
      return;
    }
    triggerHaptic('selection');
    setTaskModalMode('create');
    setEditingAssignment(null);
    setTaskClassId(classes[0]?.id || '');
    setTaskTitle('');
    setTaskDuration('45');
    setTaskKktp('80');
    setEgEnabled(false);
    setEgMaxViolations(3);
    setEgLockAction('lock');
    setEgRequireApp(false);
    setEgShuffleQuestions(false);
    setEgShuffleOptions(false);
    setTaskModalOpen(true);
  };

  const openEditGuardModal = (asg) => {
    if (!asg) return;
    triggerHaptic('selection');
    const cfg = normalizeExamGuardConfig(asg);
    setTaskModalMode('edit');
    setEditingAssignment(asg);
    setTaskClassId(asg.class_id || classes[0]?.id || '');
    setTaskTitle(String(asg.title || ''));
    setTaskDuration(String(asg.duration_minutes || 45));
    setTaskKktp(String(asg.kktp_score ?? 80));
    setEgEnabled(cfg.enabled);
    setEgMaxViolations(cfg.maxViolations);
    setEgLockAction(cfg.lockAction);
    setEgRequireApp(cfg.requireApp);
    setEgShuffleQuestions(cfg.shuffleQuestions);
    setEgShuffleOptions(cfg.shuffleOptions);
    setTaskModalOpen(true);
  };

  const handleSaveTaskModal = async () => {
    const cleanTitle = taskTitle.trim();
    const parsedDur = Number(taskDuration);
    const parsedKktp = Number(taskKktp);

    if (!cleanTitle) {
      Alert.alert('Judul Wajib Diisi', 'Masukkan judul tugas atau ujian terlebih dahulu.');
      return;
    }
    if (egEnabled && (!Number.isFinite(parsedDur) || parsedDur <= 0)) {
      Alert.alert(
        'Durasi Wajib Valid',
        'Saat Mode Ujian Aman aktif, Batas Durasi (menit) wajib lebih dari 0.'
      );
      return;
    }

    setSavingTask(true);
    let res;
    if (taskModalMode === 'create') {
      res = await createTeacherAssignmentMobile({
        class_id: taskClassId || classes[0]?.id,
        teacher_id: user.id,
        title: cleanTitle,
        assignment_type: 'quiz_hots',
        duration_minutes: Number.isFinite(parsedDur) && parsedDur > 0 ? Math.round(parsedDur) : 45,
        kktp_score: Number.isFinite(parsedKktp) ? parsedKktp : 80,
        exam_guard_enabled: egEnabled,
        exam_guard_max_violations: egMaxViolations,
        exam_guard_lock_action: egLockAction,
        exam_guard_require_app: egRequireApp,
        exam_guard_shuffle_questions: egShuffleQuestions,
        exam_guard_shuffle_options: egShuffleOptions,
      });
    } else if (editingAssignment) {
      res = await updateTeacherAssignmentMobile(editingAssignment.id, user.id, {
        title: cleanTitle,
        duration_minutes: Number.isFinite(parsedDur) && parsedDur > 0 ? Math.round(parsedDur) : 45,
        kktp_score: Number.isFinite(parsedKktp) ? parsedKktp : 80,
        exam_guard_enabled: egEnabled,
        exam_guard_max_violations: egMaxViolations,
        exam_guard_lock_action: egLockAction,
        exam_guard_require_app: egRequireApp,
        exam_guard_shuffle_questions: egShuffleQuestions,
        exam_guard_shuffle_options: egShuffleOptions,
      });
    }
    setSavingTask(false);

    if (!res?.ok) {
      Alert.alert('Gagal Menyimpan', res?.error || 'Periksa koneksi internet lalu coba lagi.');
      return;
    }
    setTaskModalOpen(false);
    triggerHaptic('success');
    if (taskModalMode === 'create') {
      ob?.completeTeacherStep?.('assign_task');
      showToast?.('Tugas baru berhasil dibuat.');
    } else {
      showToast?.('Pengaturan Mode Ujian Aman tersimpan.');
    }
    loadData();
  };

  const openInspectModal = (asg, student, session, submission) => {
    triggerHaptic('selection');
    setUnlockExtraViolations(2);
    setUnlockExtraMinutes(0);
    setInspectTarget({ assignment: asg, student, session, submission });
  };

  const handleUnlockStudent = async () => {
    if (!inspectTarget || unlocking) return;
    setUnlocking(true);
    const res = await unlockExamSessionMobile({
      assignmentId: inspectTarget.assignment.id,
      studentId: inspectTarget.student.student_id,
      extraViolations: unlockExtraViolations,
      extraMinutes: unlockExtraMinutes,
    });
    setUnlocking(false);

    if (!res?.ok) {
      Alert.alert('Gagal Membuka Kunci', res?.error || 'Coba lagi sebentar.');
      return;
    }
    triggerHaptic('success');
    showToast?.(`Kunci ujian ${inspectTarget.student.full_name} berhasil dibuka.`);
    setInspectTarget(null);
    loadData();
  };

  const handleSendAnnouncement = async () => {
    if (!annClassId || !annTitle.trim()) {
      Alert.alert('Lengkapi Pengumuman', 'Pilih kelas dan isi judul pengumuman.');
      return;
    }
    setSendingAnn(true);
    const res = await createQuickAnnouncement({
      classId: annClassId,
      teacherId: user.id,
      title: annTitle.trim(),
      body: annBody.trim(),
    });
    setSendingAnn(false);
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

  const inspectIntegrity = useMemo(() => {
    if (!inspectTarget) return null;
    return summarizeSessionIntegrity(
      inspectTarget.session,
      inspectTarget.assignment,
      inspectTarget.submission
    );
  }, [inspectTarget]);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBarShield backgroundColor={theme.bg} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: spacing.base, paddingBottom: bottomPad }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={theme.accent} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[typography.h1, { color: theme.text }]}>Tugas &amp; Ujian Aman</Text>
            <Text style={[typography.caption, { color: theme.muted, marginTop: 2 }]}>
              Pantau pengumpulan, atur Mode Ujian Aman, dan buka kunci siswa dari HP
            </Text>
          </View>
        </View>

        <View style={styles.actionHeaderRow}>
          <AppButton
            title="Buat Tugas"
            variant="primary"
            size="sm"
            leftIcon="add-circle-outline"
            onPress={openCreateTaskModal}
            style={{ flex: 1 }}
            fullWidth
          />
          <AppButton
            title="Pengumuman"
            variant="secondary"
            size="sm"
            leftIcon="megaphone-outline"
            onPress={() => setAnnOpen(true)}
            style={{ flex: 1 }}
            fullWidth
          />
        </View>

        {/* Daftar Tugas */}
        <Text style={[typography.h3, { color: theme.text, marginTop: 4 }]}>
          Progres Tugas ({assignments.length})
        </Text>

        {assignments.length === 0 ? (
          <AppCard padding="comfortable" style={{ alignItems: 'center', gap: spacing.xs }}>
            <Ionicons name="clipboard-outline" size={28} color={theme.accent} />
            <Text style={[typography.h3, { color: theme.text, marginTop: 4 }]}>
              Belum ada tugas aktif
            </Text>
            <Text style={[typography.bodySmall, { color: theme.muted, textAlign: 'center' }]}>
              Ketuk Buat Tugas untuk menjadwalkan tugas baru atau atur butir soal lengkap di Portal Guru Web.
            </Text>
          </AppCard>
        ) : (
          assignments.map((a) => {
            const cls = classMap.get(a.class_id);
            const roster = rostersByClass[a.class_id] || [];
            const subs = submissions.filter((s) => s.assignment_id === a.id);
            const subMap = new Map(subs.map((s) => [s.student_id, s]));
            const egCfg = normalizeExamGuardConfig(a);
            const isOpen = expandedId === a.id;
            const kktp = Number(a.kktp_score ?? 80);
            const lockedCount = examSessions.filter(
              (s) => s.assignment_id === a.id && s.status === 'locked'
            ).length;

            return (
              <View
                key={a.id}
                style={[
                  styles.card,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  cardShadow,
                ]}
              >
                <TouchableOpacity
                  onPress={() => setExpandedId(isOpen ? '' : a.id)}
                  activeOpacity={0.85}
                  style={{ gap: 6 }}
                >
                  <View style={styles.badgeWrapRow}>
                    <View
                      style={[
                        styles.chip,
                        { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                      ]}
                    >
                      <Text style={[styles.chipTxt, { color: theme.success }]}>
                        {cls?.name || 'Kelas'}
                      </Text>
                    </View>

                    {egCfg.enabled ? (
                      <View
                        style={[
                          styles.chip,
                          { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                        ]}
                      >
                        <Ionicons name="shield-checkmark" size={11} color={theme.success} />
                        <Text style={[styles.chipTxt, { color: theme.success }]}>
                          Mode Ujian Aman
                        </Text>
                      </View>
                    ) : null}

                    {egCfg.enabled && egCfg.requireApp ? (
                      <View
                        style={[
                          styles.chip,
                          { backgroundColor: theme.infoSoft, borderColor: theme.infoBorder },
                        ]}
                      >
                        <Ionicons name="phone-portrait-outline" size={11} color={theme.o2SkyText} />
                        <Text style={[styles.chipTxt, { color: theme.o2SkyText }]}>
                          Wajib Aplikasi
                        </Text>
                      </View>
                    ) : null}

                    {lockedCount > 0 ? (
                      <View
                        style={[
                          styles.chip,
                          { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                        ]}
                      >
                        <Ionicons name="lock-closed" size={11} color={theme.danger} />
                        <Text style={[styles.chipTxt, { color: theme.danger }]}>
                          {lockedCount} Terkunci
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={[typography.h3, { color: theme.text }]}>{a.title}</Text>

                  <View style={styles.metaFooterRow}>
                    <Text style={[typography.caption, { color: theme.muted, flex: 1 }]}>
                      KKTP {kktp} · {a.duration_minutes || 45} mnt · {subs.length}/{roster.length || subs.length} mengumpulkan
                    </Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={theme.muted}
                    />
                  </View>
                </TouchableOpacity>

                <View style={styles.cardToolRow}>
                  <Pressable
                    onPress={() => openEditGuardModal(a)}
                    accessibilityRole="button"
                    accessibilityLabel={`Atur Mode Ujian Aman untuk ${a.title}`}
                    style={[
                      styles.toolPillBtn,
                      {
                        backgroundColor: egCfg.enabled ? theme.successSoft : theme.bgSoft,
                        borderColor: egCfg.enabled ? theme.successBorder : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-outline"
                      size={15}
                      color={egCfg.enabled ? theme.success : theme.textSecondary}
                    />
                    <Text
                      style={[
                        typography.caption,
                        {
                          fontWeight: '800',
                          color: egCfg.enabled ? theme.success : theme.text,
                        },
                      ]}
                    >
                      {egCfg.enabled
                        ? `Atur Ujian Aman (${egCfg.maxViolations}x)`
                        : 'Aktifkan Mode Ujian Aman'}
                    </Text>
                  </Pressable>
                </View>

                {isOpen ? (
                  <View
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: theme.border,
                      paddingTop: 10,
                      gap: 8,
                    }}
                  >
                    {roster.length === 0 ? (
                      <Text style={[typography.caption, { color: theme.muted }]}>
                        Belum ada siswa di rombel ini.
                      </Text>
                    ) : (
                      roster.map((st) => {
                        const sub = subMap.get(st.student_id) || null;
                        const sess = sessionsByAssignmentAndStudent.get(`${a.id}:${st.student_id}`) || null;
                        const sc = sub ? Math.round(Number(sub.score) || 0) : null;
                        const pass = sc !== null && sc >= kktp;
                        const integrity = summarizeSessionIntegrity(sess, a, sub);
                        const intPalette = getIntegrityColors(integrity.key, theme);

                        return (
                          <View
                            key={st.student_id}
                            style={[
                              styles.subRow,
                              { backgroundColor: theme.bgSoft, borderColor: theme.border },
                            ]}
                          >
                            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                              <Text
                                style={[typography.label, { color: theme.text }]}
                                numberOfLines={1}
                              >
                                {st.full_name}
                              </Text>
                              <View style={styles.badgeWrapRow}>
                                <View
                                  style={[
                                    styles.scoreBadge,
                                    {
                                      backgroundColor:
                                        sc === null
                                          ? theme.surface
                                          : pass
                                            ? theme.successSoft
                                            : theme.dangerSoft,
                                      borderColor:
                                        sc === null
                                          ? theme.border
                                          : pass
                                            ? theme.successBorder
                                            : theme.dangerBorder,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.scoreBadgeTxt,
                                      {
                                        color:
                                          sc === null
                                            ? theme.muted
                                            : pass
                                              ? theme.success
                                              : theme.danger,
                                      },
                                    ]}
                                  >
                                    {sc === null ? 'Belum Kumpul' : `${sc} · ${pass ? 'Tuntas' : 'Remedial'}`}
                                  </Text>
                                </View>

                                {egCfg.enabled || sess ? (
                                  <Pressable
                                    onPress={() => openInspectModal(a, st, sess, sub)}
                                    hitSlop={hitSlop.sm}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Status integritas ${st.full_name}: ${integrity.label}`}
                                    style={[
                                      styles.integrityChip,
                                      {
                                        backgroundColor: intPalette.bg,
                                        borderColor: intPalette.border,
                                      },
                                    ]}
                                  >
                                    <Ionicons
                                      name={
                                        integrity.isLocked
                                          ? 'lock-closed'
                                          : integrity.violationCount > 0
                                            ? 'warning-outline'
                                            : 'shield-checkmark-outline'
                                      }
                                      size={12}
                                      color={intPalette.fg}
                                    />
                                    <Text style={[styles.scoreBadgeTxt, { color: intPalette.fg }]}>
                                      {integrity.label}
                                    </Text>
                                  </Pressable>
                                ) : null}
                              </View>
                            </View>

                            {integrity.canUnlock ? (
                              <Pressable
                                onPress={() => openInspectModal(a, st, sess, sub)}
                                accessibilityRole="button"
                                accessibilityLabel={`Buka kunci ujian ${st.full_name}`}
                                style={[
                                  styles.unlockQuickBtn,
                                  { backgroundColor: theme.dangerSolid },
                                ]}
                              >
                                <Ionicons name="key-outline" size={14} color={theme.onDanger} />
                                <Text style={[styles.unlockQuickTxt, { color: theme.onDanger }]}>
                                  Buka Kunci
                                </Text>
                              </Pressable>
                            ) : null}
                          </View>
                        );
                      })
                    )}
                  </View>
                ) : null}
              </View>
            );
          })
        )}

        {/* Pengumuman Terkirim */}
        <Text style={[typography.h3, { color: theme.text, marginTop: 8 }]}>
          Pengumuman Terbaru ({announcements.length})
        </Text>
        {announcements.slice(0, 6).map((an) => (
          <View
            key={an.id}
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border, gap: 4 },
              cardShadow,
            ]}
          >
            <View style={styles.metaFooterRow}>
              <View
                style={[
                  styles.chip,
                  { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                ]}
              >
                <Text style={[styles.chipTxt, { color: theme.success }]}>
                  {classMap.get(an.class_id)?.name || 'Kelas'}
                </Text>
              </View>
              <Text style={[typography.caption, { color: theme.muted }]}>
                {new Date(an.created_at).toLocaleDateString('id-ID')}
              </Text>
            </View>
            <Text style={[typography.label, { color: theme.text, marginTop: 2 }]}>{an.title}</Text>
            {an.body ? (
              <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>{an.body}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>

      {/* ================================================================= */}
      {/* MODAL BUAT TUGAS / ATUR MODE UJIAN AMAN                           */}
      {/* ================================================================= */}
      <Modal
        visible={taskModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTaskModalOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
          <View
            style={[
              styles.sheet,
              { backgroundColor: theme.surface, borderColor: theme.border, maxHeight: '88%' },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[typography.h3, { color: theme.text, flex: 1 }]}>
                {taskModalMode === 'create'
                  ? 'Buat Tugas & Mode Ujian Aman'
                  : 'Pengaturan Mode Ujian Aman'}
              </Text>
              <Pressable
                onPress={() => setTaskModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Tutup modal pengaturan tugas"
                style={[styles.iconCloseBtn, { backgroundColor: theme.bgSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.sm }}
            >
              {taskModalMode === 'create' ? (
                <View style={{ gap: 6 }}>
                  <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '700' }]}>
                    Kelas Target
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                    {classes.map((c) => {
                      const act = c.id === taskClassId;
                      return (
                        <Pressable
                          key={c.id}
                          onPress={() => setTaskClassId(c.id)}
                          style={[
                            styles.presetChip,
                            {
                              backgroundColor: act ? theme.accent : theme.bgSoft,
                              borderColor: act ? theme.accent : theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              typography.caption,
                              { fontWeight: '800', color: act ? theme.onAccent : theme.text },
                            ]}
                          >
                            {c.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              <View style={{ gap: 6 }}>
                <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '700' }]}>
                  Judul Tugas / Ujian
                </Text>
                <TextInput
                  value={taskTitle}
                  onChangeText={setTaskTitle}
                  placeholder="Contoh: Ulangan Harian Inflasi & Kebijakan Moneter"
                  placeholderTextColor={theme.faint}
                  style={[
                    styles.input,
                    { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                  ]}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '700' }]}>
                    Batas Durasi (menit)
                  </Text>
                  <TextInput
                    value={taskDuration}
                    onChangeText={(v) => setTaskDuration(v.replace(/[^0-9]/g, '').slice(0, 3))}
                    keyboardType="number-pad"
                    placeholder="45"
                    placeholderTextColor={theme.faint}
                    style={[
                      styles.input,
                      { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                    ]}
                  />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '700' }]}>
                    KKTP (0-100)
                  </Text>
                  <TextInput
                    value={taskKktp}
                    onChangeText={(v) => setTaskKktp(v.replace(/[^0-9]/g, '').slice(0, 3))}
                    keyboardType="number-pad"
                    placeholder="80"
                    placeholderTextColor={theme.faint}
                    style={[
                      styles.input,
                      { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                    ]}
                  />
                </View>
              </View>

              {/* Panel Mode Ujian Aman */}
              <View
                style={[
                  styles.guardPanel,
                  {
                    backgroundColor: egEnabled ? theme.successSoft : theme.bgSoft,
                    borderColor: egEnabled ? theme.successBorder : theme.border,
                  },
                ]}
              >
                <View style={styles.switchRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>
                      Aktifkan Mode Ujian Aman (Anti-Curang)
                    </Text>
                    <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 2 }]}>
                      Blokir screenshot &amp; catat keluar layar otomatis ala GO Expert.
                    </Text>
                  </View>
                  <Switch
                    value={egEnabled}
                    onValueChange={setEgEnabled}
                    trackColor={{ false: theme.borderStrong, true: theme.accent }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {egEnabled ? (
                  <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
                    <View style={{ gap: 6 }}>
                      <Text style={[typography.caption, { color: theme.text, fontWeight: '800' }]}>
                        Batas Toleransi Keluar Layar
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {TOLERANCE_PRESETS.map((preset) => {
                          const selected = egMaxViolations === preset.value;
                          return (
                            <Pressable
                              key={preset.value}
                              onPress={() => setEgMaxViolations(preset.value)}
                              style={[
                                styles.choiceTile,
                                {
                                  backgroundColor: selected ? theme.accent : theme.surface,
                                  borderColor: selected ? theme.accent : theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  {
                                    fontWeight: '800',
                                    color: selected ? theme.onAccent : theme.text,
                                    textAlign: 'center',
                                  },
                                ]}
                              >
                                {preset.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={{ gap: 6 }}>
                      <Text style={[typography.caption, { color: theme.text, fontWeight: '800' }]}>
                        Tindakan Saat Batas Tercapai
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {[
                          { id: 'lock', label: 'Kunci (Izin Guru)' },
                          { id: 'auto_submit', label: 'Auto-Submit' },
                        ].map((actItem) => {
                          const selected = egLockAction === actItem.id;
                          return (
                            <Pressable
                              key={actItem.id}
                              onPress={() => setEgLockAction(actItem.id)}
                              style={[
                                styles.choiceTile,
                                {
                                  backgroundColor: selected ? theme.accent : theme.surface,
                                  borderColor: selected ? theme.accent : theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  {
                                    fontWeight: '800',
                                    color: selected ? theme.onAccent : theme.text,
                                    textAlign: 'center',
                                  },
                                ]}
                              >
                                {actItem.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View
                      style={[
                        styles.subToggleBox,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    >
                      <View style={styles.switchRow}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={[typography.caption, { color: theme.text, fontWeight: '800' }]}>
                            Wajib Aplikasi EkoPuncak (Android / Desktop)
                          </Text>
                          <Text style={[typography.caption, { color: theme.muted, marginTop: 2 }]}>
                            Proteksi anti-screenshot &amp; anti-rekam layar tingkat OS bekerja penuh di aplikasi native.
                          </Text>
                        </View>
                        <Switch
                          value={egRequireApp}
                          onValueChange={setEgRequireApp}
                          trackColor={{ false: theme.borderStrong, true: theme.accent }}
                          thumbColor="#FFFFFF"
                        />
                      </View>

                      <View style={[styles.switchRow, styles.switchDivider, { borderTopColor: theme.border }]}>
                        <Text style={[typography.caption, { color: theme.text, fontWeight: '700', flex: 1 }]}>
                          Acak Urutan Soal
                        </Text>
                        <Switch
                          value={egShuffleQuestions}
                          onValueChange={setEgShuffleQuestions}
                          trackColor={{ false: theme.borderStrong, true: theme.accent }}
                          thumbColor="#FFFFFF"
                        />
                      </View>

                      <View style={[styles.switchRow, styles.switchDivider, { borderTopColor: theme.border }]}>
                        <Text style={[typography.caption, { color: theme.text, fontWeight: '700', flex: 1 }]}>
                          Acak Opsi Jawaban
                        </Text>
                        <Switch
                          value={egShuffleOptions}
                          onValueChange={setEgShuffleOptions}
                          trackColor={{ false: theme.borderStrong, true: theme.accent }}
                          thumbColor="#FFFFFF"
                        />
                      </View>
                    </View>
                  </View>
                ) : null}
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
              <AppButton
                title="Batal"
                variant="secondary"
                disabled={savingTask}
                onPress={() => setTaskModalOpen(false)}
                style={{ flex: 1 }}
                fullWidth
              />
              <AppButton
                title={savingTask ? 'Menyimpan...' : 'Simpan'}
                variant="primary"
                loading={savingTask}
                disabled={savingTask}
                onPress={handleSaveTaskModal}
                style={{ flex: 1 }}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* ================================================================= */}
      {/* MODAL DETAIL LOG INTEGRITAS & BUKA KUNCI SISWA                    */}
      {/* ================================================================= */}
      <Modal
        visible={Boolean(inspectTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setInspectTarget(null)}
      >
        <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
          <View
            style={[
              styles.sheet,
              { backgroundColor: theme.surface, borderColor: theme.border, maxHeight: '86%' },
            ]}
          >
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.h3, { color: theme.text }]} numberOfLines={1}>
                  {inspectTarget?.student?.full_name || 'Detail Integritas'}
                </Text>
                <Text style={[typography.caption, { color: theme.muted }]} numberOfLines={1}>
                  {inspectTarget?.assignment?.title || ''}
                </Text>
              </View>
              <Pressable
                onPress={() => setInspectTarget(null)}
                accessibilityRole="button"
                accessibilityLabel="Tutup detail integritas"
                style={[styles.iconCloseBtn, { backgroundColor: theme.bgSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            {inspectIntegrity ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xs }}
              >
                <View style={styles.summaryGrid}>
                  <View style={[styles.summaryBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                    <Text style={[typography.caption, { color: theme.muted }]}>Status</Text>
                    <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>
                      {inspectIntegrity.label}
                    </Text>
                  </View>
                  <View style={[styles.summaryBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                    <Text style={[typography.caption, { color: theme.muted }]}>Total Keluar</Text>
                    <Text style={[typography.label, typography.tabularNums, { color: theme.text, fontWeight: '800' }]}>
                      {inspectIntegrity.violationCount} / {inspectIntegrity.effectiveMax}x
                    </Text>
                  </View>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '800' }]}>
                    Riwayat Log Pelanggaran ({inspectIntegrity.events.length})
                  </Text>
                  {inspectIntegrity.events.length === 0 ? (
                    <View
                      style={[
                        styles.emptyLogBox,
                        { backgroundColor: theme.bgSoft, borderColor: theme.border },
                      ]}
                    >
                      <Text style={[typography.caption, { color: theme.muted }]}>
                        Belum ada catatan pelanggaran keluar layar untuk siswa ini.
                      </Text>
                    </View>
                  ) : (
                    inspectIntegrity.events.map((ev, i) => (
                      <View
                        key={i}
                        style={[
                          styles.logRow,
                          { backgroundColor: theme.bgSoft, borderColor: theme.border },
                        ]}
                      >
                        <Text style={[typography.caption, { color: theme.text, fontWeight: '700' }]}>
                          {i + 1}. {formatViolationReason(ev?.reason)}
                        </Text>
                        <Text style={[typography.caption, { color: theme.muted }]}>
                          {formatLogTimestamp(ev?.at)} · Platform: {String(ev?.platform || 'web')}
                        </Text>
                      </View>
                    ))
                  )}
                </View>

                {inspectIntegrity.canUnlock ? (
                  <View
                    style={[
                      styles.unlockPanel,
                      { backgroundColor: theme.warningSoft, borderColor: theme.warningBorder },
                    ]}
                  >
                    <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>
                      Buka Kunci Sesi Ujian Siswa
                    </Text>
                    <Text style={[typography.caption, { color: theme.textSecondary }]}>
                      Riwayat keluar asli tetap tersimpan untuk audit, sambil memberi kuota tambahan agar siswa dapat melanjutkan.
                    </Text>

                    <View style={{ gap: 6, marginTop: 4 }}>
                      <Text style={[typography.caption, { color: theme.text, fontWeight: '700' }]}>
                        Tambahan Kesempatan Keluar
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        {[1, 2, 3].map((val) => {
                          const act = unlockExtraViolations === val;
                          return (
                            <Pressable
                              key={val}
                              onPress={() => setUnlockExtraViolations(val)}
                              style={[
                                styles.choiceTile,
                                {
                                  backgroundColor: act ? theme.accent : theme.surface,
                                  borderColor: act ? theme.accent : theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  { fontWeight: '800', color: act ? theme.onAccent : theme.text },
                                ]}
                              >
                                +{val}x
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={{ gap: 6, marginTop: 4 }}>
                      <Text style={[typography.caption, { color: theme.text, fontWeight: '700' }]}>
                        Tambahan Waktu (Opsional)
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {[0, 5, 10, 15].map((mins) => {
                          const act = unlockExtraMinutes === mins;
                          return (
                            <Pressable
                              key={mins}
                              onPress={() => setUnlockExtraMinutes(mins)}
                              style={[
                                styles.choiceTile,
                                {
                                  backgroundColor: act ? theme.accent : theme.surface,
                                  borderColor: act ? theme.accent : theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  { fontWeight: '800', color: act ? theme.onAccent : theme.text },
                                ]}
                              >
                                {mins === 0 ? 'Tetap' : `+${mins}m`}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={{ marginTop: 6 }}>
                      <AppButton
                        title={unlocking ? 'Membuka Kunci...' : 'Buka Kunci Sekarang'}
                        variant="primary"
                        leftIcon="key-outline"
                        loading={unlocking}
                        disabled={unlocking}
                        onPress={handleUnlockStudent}
                        fullWidth
                      />
                    </View>
                  </View>
                ) : null}
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Modal Pengumuman Cepat */}
      <Modal visible={annOpen} transparent animationType="fade" onRequestClose={() => setAnnOpen(false)}>
        <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[typography.h3, { color: theme.text }]}>Kirim Pengumuman Cepat</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {classes.map((c) => {
                const act = c.id === annClassId;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setAnnClassId(c.id)}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: act ? theme.accent : theme.bgSoft,
                        borderColor: act ? theme.accent : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { fontWeight: '800', color: act ? theme.onAccent : theme.text },
                      ]}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <TextInput
              value={annTitle}
              onChangeText={setAnnTitle}
              placeholder="Judul pengumuman (mis. Jadwal Ulangan)"
              placeholderTextColor={theme.faint}
              style={[
                styles.input,
                { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={annBody}
              onChangeText={setAnnBody}
              placeholder="Isi pesan singkat untuk siswa..."
              placeholderTextColor={theme.faint}
              multiline
              numberOfLines={3}
              style={[
                styles.input,
                {
                  height: 88,
                  textAlignVertical: 'top',
                  paddingTop: 10,
                  backgroundColor: theme.inputBg,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <AppButton
                title="Batal"
                variant="secondary"
                onPress={() => setAnnOpen(false)}
                style={{ flex: 1 }}
                fullWidth
              />
              <AppButton
                title={sendingAnn ? 'Mengirim...' : 'Kirim ke Kelas'}
                variant="primary"
                loading={sendingAnn}
                disabled={sendingAnn}
                onPress={handleSendAnnouncement}
                style={{ flex: 1 }}
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: spacing.screen, gap: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  actionHeaderRow: { flexDirection: 'row', gap: spacing.sm },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.base,
    gap: spacing.sm,
  },
  badgeWrapRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipTxt: { fontSize: 11, fontWeight: '800' },
  metaFooterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardToolRow: { flexDirection: 'row', alignItems: 'center' },
  toolPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 8,
  },
  scoreBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  integrityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  scoreBadgeTxt: { fontSize: 11, fontWeight: '800' },
  unlockQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 11,
    borderRadius: radius.badge,
    justifyContent: 'center',
  },
  unlockQuickTxt: { fontSize: 11.5, fontWeight: '800' },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.screen,
  },
  sheet: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.base,
    gap: spacing.md,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCloseBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.inner,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 14,
    borderRadius: radius.badge,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radius.badge,
    paddingHorizontal: 12,
    minHeight: MIN_TOUCH_TARGET,
    fontSize: 14,
    fontWeight: '600',
  },
  guardPanel: {
    borderRadius: radius.inner,
    borderWidth: 1.5,
    padding: spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TOUCH_TARGET,
  },
  switchDivider: {
    borderTopWidth: 1,
    paddingTop: 6,
    marginTop: 6,
  },
  choiceTile: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 8,
    borderRadius: radius.badge,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subToggleBox: {
    borderRadius: radius.badge,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryBox: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.badge,
    borderWidth: 1,
    gap: 2,
  },
  emptyLogBox: {
    padding: spacing.md,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  logRow: {
    padding: spacing.md,
    borderRadius: radius.badge,
    borderWidth: 1,
    gap: 2,
  },
  unlockPanel: {
    padding: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: spacing.sm,
  },
});
