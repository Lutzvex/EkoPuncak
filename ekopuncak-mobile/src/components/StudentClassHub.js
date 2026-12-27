// Koneksi Kelas Guru di Sisi Siswa
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { UI } from '../theme/colors';
import { MIN_TOUCH_TARGET, radius } from '../theme/tokens';
import { useTheme } from '../context/ThemeContext';
import { useMonetization } from '../context/MonetizationContext';
import { normalizeExamGuardConfig, summarizeSessionIntegrity } from '../utils/exam-guard-mobile';
import TeacherAvatar from './TeacherAvatar';
import { TeacherVerifiedBadge } from './TeacherVerificationUI';
import { StudentLiveQuickBanner } from './ClassLivePanel';
import {
  joinClassByCodeMobile,
  loadStudentClassFeedMobile,
  removeClassMemberMobile,
  submitAssignmentResultMobile,
} from '../utils/teacher-service';
import {
  fetchActiveSessionsForClasses,
  fetchMyAttendanceForSessions,
  subscribeClassesLiveOverview,
} from '../utils/class-live-service';
import { getMergedInstantQuestion } from '../core/hots-bank-merger';
import { HOTS_TEXTBOOK_QUESTIONS } from '../data/hots-textbook-questions';
import { HOTS_INTERNET_QUESTIONS } from '../data/hots-internet-questions';

export function resolveAssignmentQuestionsMobile(asg) {
  const out = [];
  const hotsIds = Array.isArray(asg?.question_ids) ? asg.question_ids : [];
  if (hotsIds.length) {
    const richById = new Map([
      ...(Array.isArray(HOTS_TEXTBOOK_QUESTIONS) ? HOTS_TEXTBOOK_QUESTIONS : []).map((q) => [String(q.id), q]),
      ...(Array.isArray(HOTS_INTERNET_QUESTIONS) ? HOTS_INTERNET_QUESTIONS : []).map((q) => [String(q.id), q]),
    ]);
    hotsIds.forEach((rawId) => {
      const key = String(rawId || '');
      if (key.includes('::')) {
        const [sc, qi] = key.split('::');
        const found = getMergedInstantQuestion(sc, Number(qi) || 1);
        if (found) {
          out.push({
            ...found,
            id: key,
            question_text: found.question_text || found.prompt || found.q || '',
            options: Array.isArray(found.options) ? found.options : (Array.isArray(found.opts) ? found.opts : []),
            answer_index: Number(found.answer_index ?? found.correctIndex ?? found.a ?? 0),
          });
          return;
        }
      }
      const direct = richById.get(key);
      if (direct) {
        out.push({
          ...direct,
          id: key,
          question_text: direct.question_text || direct.prompt || direct.q || '',
          options: Array.isArray(direct.options) ? direct.options : (Array.isArray(direct.opts) ? direct.opts : []),
          answer_index: Number(direct.answer_index ?? direct.correctIndex ?? direct.a ?? 0),
        });
      }
    });
  }
  (Array.isArray(asg?.custom_questions) ? asg.custom_questions : []).forEach((cq, idx) => {
    out.push({
      ...cq,
      id: cq.id || `custom-${idx + 1}`,
      question_type: cq.question_type || cq.questionType || 'mcq',
      question_text: cq.question_text || cq.prompt || cq.q || '',
      options: Array.isArray(cq.options) ? cq.options : (Array.isArray(cq.opts) ? cq.opts : []),
      answer_index: Number(cq.answer_index ?? cq.correctIndex ?? cq.a ?? 0),
      statements: Array.isArray(cq.statements) ? cq.statements : [],
    });
  });
  return out;
}

function StudentAssignmentQuizModal({ assignment, studentId, onClose, onSubmitted }) {
  const { theme } = useTheme();
  const questions = resolveAssignmentQuestionsMobile(assignment);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Jangan pernah merender tugas Mode Ujian Aman di dalam <Modal> Android (Dialog tidak mewarisi FLAG_SECURE)
  if (!assignment || assignment.exam_guard_enabled) return null;
  const q = questions[idx];

  const handleSubmit = async () => {
    setSubmitting(true);
    let correct = 0;
    questions.forEach((item) => {
      const ans = answers[item.id];
      if (item.question_type === 'true_false_table') {
        const sts = Array.isArray(item.statements) ? item.statements : [];
        if (sts.length > 0 && sts.every((st, i) => ans && ans[i] === Boolean(st.is_true))) correct += 1;
      } else {
        const expected = Number(item.answer_index ?? item.a ?? 0);
        if (Number(ans) === expected) correct += 1;
      }
    });
    const score = Math.round((correct / Math.max(1, questions.length)) * 100);
    await submitAssignmentResultMobile({
      assignmentId: assignment.id,
      studentId,
      score,
      correctCount: correct,
      totalQuestions: questions.length,
      answers,
    });
    setSubmitting(false);
    setResult({ score, correct, total: questions.length, passed: score >= Number(assignment.kktp_score ?? 80) });
    if (onSubmitted) onSubmitted();
  };

  return (
    <Modal visible={Boolean(assignment)} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: 46, paddingHorizontal: 16, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>
              TUGAS GURU · {result ? 'Selesai' : `Soal ${idx + 1}/${questions.length}`}
            </Text>
            <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }} numberOfLines={1}>
              {assignment.title}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={[styles.iconClose, { backgroundColor: theme.elevated }]}>
            <Ionicons name="close" size={19} color={theme.text} />
          </TouchableOpacity>
        </View>

        {result ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 28 }]}>
            <Text style={{ fontSize: 44, fontWeight: '900', color: result.passed ? '#059669' : '#DC2626' }}>
              {result.score}
            </Text>
            <Text style={{ fontSize: 16, fontWeight: '800', color: theme.text, marginTop: 4 }}>
              {result.passed ? 'Tuntas (Memenuhi KKTP)' : 'Belum Mencapai KKTP'}
            </Text>
            <Text style={{ fontSize: 13, color: theme.muted, marginTop: 4 }}>
              Benar {result.correct} dari {result.total} soal · KKTP {assignment.kktp_score ?? 80}
            </Text>
            <TouchableOpacity onPress={onClose} style={[styles.joinBtn, { marginTop: 18, paddingHorizontal: 24 }]}>
              <Text style={styles.joinBtnTxt}>Kembali ke Beranda</Text>
            </TouchableOpacity>
          </View>
        ) : !q ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ color: theme.muted }}>Tugas ini belum memiliki butir soal.</Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ fontSize: 14.5, fontWeight: '700', color: theme.text, lineHeight: 22 }}>
                {q.question_text || q.q}
              </Text>
            </View>
            {q.question_type === 'true_false_table' ? (
              (q.statements || []).map((st, si) => {
                const picked = answers[q.id]?.[si];
                return (
                  <View key={si} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 8 }]}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: theme.text }}>{si + 1}. {st.text}</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {[
                        { v: true, lbl: 'Benar' },
                        { v: false, lbl: 'Salah' },
                      ].map((b) => (
                        <TouchableOpacity
                          key={b.lbl}
                          onPress={() => setAnswers((p) => ({ ...p, [q.id]: { ...(p[q.id] || {}), [si]: b.v } }))}
                          style={[
                            styles.tfBtn,
                            { backgroundColor: picked === b.v ? '#059669' : theme.bgSoft, borderColor: picked === b.v ? '#059669' : theme.border },
                          ]}
                        >
                          <Text style={{ fontWeight: '800', fontSize: 12.5, color: picked === b.v ? '#FFFFFF' : theme.text }}>
                            {b.lbl}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })
            ) : (
              (q.options || q.opts || []).map((opt, oi) => {
                const active = Number(answers[q.id]) === oi;
                return (
                  <TouchableOpacity
                    key={oi}
                    onPress={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                    style={[
                      styles.optBtn,
                      { backgroundColor: active ? '#ECFDF5' : theme.card, borderColor: active ? '#059669' : theme.border },
                    ]}
                  >
                    <Text style={{ fontWeight: '900', color: '#059669', marginRight: 8 }}>
                      {String.fromCharCode(65 + oi)}.
                    </Text>
                    <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '600', color: theme.text }}>{opt}</Text>
                  </TouchableOpacity>
                );
              })
            )}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <TouchableOpacity
                disabled={idx === 0}
                onPress={() => setIdx((i) => Math.max(0, i - 1))}
                style={[styles.navBtn, { opacity: idx === 0 ? 0.4 : 1, borderColor: theme.border }]}
              >
                <Text style={{ fontWeight: '800', color: theme.text }}>← Sebelumnya</Text>
              </TouchableOpacity>
              {idx < questions.length - 1 ? (
                <TouchableOpacity onPress={() => setIdx((i) => i + 1)} style={styles.joinBtn}>
                  <Text style={styles.joinBtnTxt}>Selanjutnya →</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity disabled={submitting} onPress={handleSubmit} style={styles.joinBtn}>
                  <Text style={styles.joinBtnTxt}>{submitting ? 'Menyimpan…' : 'Kumpulkan Tugas ✓'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

export function StudentClassBannerCard({ studentId, focusTick = 0 }) {
  const { theme, t } = useTheme();
  const monetization = useMonetization();
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [feed, setFeed] = useState({ classes: [], assignments: [], submissions: [], examSessions: [], announcements: [] });
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [liveSession, setLiveSession] = useState(null);
  const [myLiveAttendance, setMyLiveAttendance] = useState(null);
  const codeInputRef = useRef(null);
  const mountedRef = useRef(true);
  const liveSessionRef = useRef(liveSession);

  useEffect(() => {
    liveSessionRef.current = liveSession;
  }, [liveSession]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (focusTick > 0) {
      setTimeout(() => {
        try { codeInputRef.current?.focus?.(); } catch (e) {}
      }, 260);
    }
  }, [focusTick]);

  const load = useCallback(async () => {
    if (!studentId) return;
    const data = await loadStudentClassFeedMobile(studentId);
    if (!mountedRef.current) return;
    setFeed(data);
    const clsList = Array.isArray(data?.classes) ? data.classes : [];
    if (clsList.length > 0) {
      const liveRes = await fetchActiveSessionsForClasses(clsList.map((c) => c.id));
      if (!mountedRef.current) return;
      const topLive = liveRes?.ok && Array.isArray(liveRes.sessions)
        ? liveRes.sessions.find((s) => s.status === 'live') || liveRes.sessions[0] || null
        : null;
      setLiveSession(topLive);
      if (topLive) {
        const attRes = await fetchMyAttendanceForSessions([topLive.id], studentId);
        if (mountedRef.current && attRes?.ok && attRes.map) {
          setMyLiveAttendance(attRes.map.get(String(topLive.id)) || null);
        }
      } else {
        setMyLiveAttendance(null);
      }
    } else {
      setLiveSession(null);
      setMyLiveAttendance(null);
    }
  }, [studentId]);

  useEffect(() => {
    if (isFocused) {
      load();
    }
  }, [isFocused, load]);

  const classIdsKey = useMemo(
    () => (feed.classes || []).map((c) => String(c.id)).sort().join(','),
    [feed.classes]
  );

  useEffect(() => {
    if (!isFocused || !classIdsKey) return undefined;
    const ids = classIdsKey.split(',').filter(Boolean);
    const unsub = subscribeClassesLiveOverview(ids, {
      onSessionChange: (payload) => {
        if (!mountedRef.current || !payload) return;
        const evt = payload.eventType;
        const nextRow = payload.new || null;
        const oldRow = payload.old || null;
        const currentLive = liveSessionRef.current;
        if (evt === 'DELETE' && oldRow) {
          if (currentLive && currentLive.id === oldRow.id) {
            setLiveSession(null);
            setMyLiveAttendance(null);
          }
        } else if (nextRow) {
          if (nextRow.status === 'live') {
            if (!currentLive || currentLive.id !== nextRow.id) {
              setMyLiveAttendance(null);
            }
            setLiveSession(nextRow);
          } else if (currentLive && currentLive.id === nextRow.id) {
            setLiveSession(null);
            setMyLiveAttendance(null);
          }
        }
      },
    });
    return () => {
      unsub();
    };
  }, [classIdsKey, isFocused]);

  const handleJoin = async () => {
    if (joinCode.trim().length < 6) {
      Alert.alert('Kode Kelas', 'Masukkan kode kelas 6 digit dari gurumu.');
      return;
    }
    setJoining(true);
    const res = await joinClassByCodeMobile(joinCode);
    setJoining(false);
    if (!res.ok) {
      Alert.alert('Gagal Bergabung', res.error || 'Kode kelas tidak ditemukan.');
      return;
    }
    setJoinCode('');
    Alert.alert(
      `Bergabung ke ${res.data.class_name}!`,
      `Guru: ${res.data.teacher_name} · Kelas ${res.data.grade}`
    );
    monetization?.refreshStatus?.({ force: true, silent: true }).catch?.(() => {});
    load();
  };

  if (!studentId) return null;

  if (!feed.classes.length) {
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={styles.softIco}><Ionicons name="school-outline" size={18} color="#059669" /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text }}>{t('class.joinTitle')}</Text>
            <Text style={{ fontSize: 11.5, color: theme.muted }}>{t('class.joinSub')}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            ref={codeInputRef}
            value={joinCode}
            onChangeText={(v) => setJoinCode(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
            placeholder={t('class.codePlaceholder')}
            placeholderTextColor={theme.faint}
            autoCapitalize="characters"
            maxLength={6}
            style={[styles.codeInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
          />
          <TouchableOpacity disabled={joining} onPress={handleJoin} style={styles.joinBtn}>
            <Text style={styles.joinBtnTxt}>{joining ? '…' : t('class.joinBtn')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const cls = feed.classes[0];
  const subMap = new Map(feed.submissions.map((s) => [s.assignment_id, s]));
  const sessionMap = new Map((feed.examSessions || []).map((s) => [s.assignment_id, s]));

  const handleOpenAssignment = (asg) => {
    if (!asg) return;
    if (asg.exam_guard_enabled || typeof navigation?.navigate === 'function') {
      navigation.navigate('ClassExam', {
        assignment: asg,
        studentId,
        className: asg.class_name || cls.name,
      });
      return;
    }
    setActiveAssignment(asg);
  };

  return (
    <>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, borderLeftWidth: 4, borderLeftColor: '#059669', gap: 10 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TeacherAvatar
            name={cls.teacher_name}
            bgColor={cls.teacher_avatar_bg}
            avatarUrl={cls.teacher_avatar_url}
            avatarConfig={cls.teacher_avatar_config}
            size={38}
          />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={{ fontSize: 10.5, fontWeight: '800', color: '#059669' }} numberOfLines={1}>
              {t('class.teacherBannerPrefix')} · {cls.name}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                {cls.teacher_name}
              </Text>
              <TeacherVerifiedBadge
                status={cls.teacher_verification_status}
                asnType={cls.teacher_asn_type}
                compact
              />
            </View>
          </View>
        </View>

        {liveSession ? (
          <StudentLiveQuickBanner
            session={liveSession}
            className={(feed.classes.find((c) => c.id === liveSession.class_id) || cls)?.name || ''}
            teacherName={(feed.classes.find((c) => c.id === liveSession.class_id) || cls)?.teacher_name || ''}
            studentId={studentId}
            myAttendance={
              myLiveAttendance && String(myLiveAttendance.session_id) === String(liveSession.id)
                ? myLiveAttendance
                : null
            }
            onAttendanceRecorded={(att) => setMyLiveAttendance(att)}
          />
        ) : null}

        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'chat', label: 'Diskusi Kelas', icon: 'chatbubbles-outline' },
            { id: 'private', label: 'Chat Guru', icon: 'chatbubble-ellipses-outline' },
            { id: 'live', label: 'Kelas Live', icon: 'videocam-outline', live: Boolean(liveSession) },
          ].map((btn) => (
            <TouchableOpacity
              key={btn.id}
              onPress={() => {
                try {
                  navigation.navigate('Ruang', {
                    section: 'classes',
                    detailTab: btn.id,
                    classId: cls.id,
                    ts: Date.now(),
                  });
                } catch (e) {}
              }}
              style={[
                styles.quickActionPill,
                {
                  backgroundColor: btn.live ? '#FEF2F2' : theme.bgSoft,
                  borderColor: btn.live ? '#FCA5A5' : theme.border,
                },
              ]}
            >
              <Ionicons
                name={btn.icon}
                size={13}
                color={btn.live ? '#DC2626' : '#059669'}
              />
              <Text
                style={{
                  fontSize: 11.5,
                  fontWeight: '800',
                  color: btn.live ? '#DC2626' : theme.text,
                }}
              >
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {feed.assignments.slice(0, 2).map((a) => {
          const sub = subMap.get(a.id);
          const sess = sessionMap.get(a.id) || null;
          const egCfg = normalizeExamGuardConfig(a);
          const integrity = summarizeSessionIntegrity(sess, a, sub);
          const isSubmittedGuarded =
            egCfg.enabled && (Boolean(sub) || sess?.status === 'submitted' || sess?.status === 'auto_submitted');
          const actionLabel = isSubmittedGuarded
            ? 'Selesai'
            : integrity.isLocked
              ? 'Terkunci'
              : egCfg.enabled
                ? (sess ? 'Lanjutkan' : 'Mulai Aman')
                : (sub ? 'Ulangi' : 'Kerjakan');
          return (
            <View key={a.id} style={[styles.itemBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                {egCfg.enabled ? (
                  <View style={styles.guardBadgeRow}>
                    <View
                      style={[
                        styles.guardPill,
                        { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                      ]}
                    >
                      <Ionicons name="shield-checkmark" size={11} color={theme.success} />
                      <Text style={[styles.guardPillTxt, { color: theme.success }]}>Mode Ujian Aman</Text>
                    </View>
                    {integrity.isLocked ? (
                      <View
                        style={[
                          styles.guardPill,
                          { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                        ]}
                      >
                        <Text style={[styles.guardPillTxt, { color: theme.danger }]}>{integrity.label}</Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
                <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={1}>{a.title}</Text>
                <Text style={{ fontSize: 11, color: theme.muted }}>
                  KKTP {a.kktp_score ?? 80} · {a.duration_minutes || 45} mnt{sub ? ` · Skor ${Math.round(Number(sub.score) || 0)}` : ''}
                </Text>
              </View>
              <TouchableOpacity
                disabled={isSubmittedGuarded}
                onPress={() => handleOpenAssignment(a)}
                style={[
                  styles.doBtn,
                  {
                    backgroundColor: isSubmittedGuarded
                      ? theme.borderStrong
                      : integrity.isLocked
                        ? theme.dangerSolid
                        : theme.accent,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.doBtnTxt,
                    { color: isSubmittedGuarded ? theme.textSecondary : (integrity.isLocked ? theme.onDanger : theme.onAccent) },
                  ]}
                >
                  {actionLabel}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {feed.announcements.slice(0, 1).map((an) => (
          <View key={an.id} style={{ paddingTop: 6, borderTopWidth: 1, borderTopColor: theme.border, gap: 3 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>📢 {an.title}</Text>
            {an.body ? <Text style={{ fontSize: 11.5, color: theme.muted }} numberOfLines={2}>{an.body}</Text> : null}
            {an.attachment_url ? (
              <TouchableOpacity onPress={() => Linking.openURL(an.attachment_url).catch(() => {})}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#059669' }}>
                  Unduh Lampiran: {an.attachment_name || 'Materi PDF'} →
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))}
      </View>

      <StudentAssignmentQuizModal
        assignment={activeAssignment}
        studentId={studentId}
        onClose={() => setActiveAssignment(null)}
        onSubmitted={load}
      />
    </>
  );
}

export function StudentClassSettingsSection({ studentId }) {
  const { theme } = useTheme();
  const monetization = useMonetization();
  const [classes, setClasses] = useState([]);
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [leavingId, setLeavingId] = useState('');

  const load = useCallback(async () => {
    if (!studentId) return;
    const feed = await loadStudentClassFeedMobile(studentId);
    setClasses(feed.classes || []);
  }, [studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleJoin = async () => {
    setJoining(true);
    const res = await joinClassByCodeMobile(code);
    setJoining(false);
    if (!res.ok) {
      Alert.alert('Gagal Bergabung', res.error || 'Kode kelas tidak ditemukan.');
      return;
    }
    setCode('');
    Alert.alert(`Bergabung ke ${res.data.class_name}!`, `Guru: ${res.data.teacher_name}`);
    monetization?.refreshStatus?.({ force: true, silent: true }).catch?.(() => {});
    load();
  };

  const handleLeaveClass = (cls) => {
    if (!cls?.id || !studentId || leavingId) return;
    Alert.alert(
      'Keluar dari Kelas?',
      `Kamu akan keluar dari ${cls.name || 'kelas ini'}. Jika kelas ini terhubung ke sekolah mitra, status kemitraanmu akan diperbarui otomatis.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar Kelas',
          style: 'destructive',
          onPress: async () => {
            setLeavingId(cls.id);
            const res = await removeClassMemberMobile(cls.id, studentId);
            setLeavingId('');
            if (!res.ok) {
              Alert.alert('Gagal Keluar Kelas', res.error || 'Coba lagi beberapa saat.');
              return;
            }
            monetization?.refreshStatus?.({ force: true, silent: true }).catch?.(() => {});
            load();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
      <Text style={{ fontSize: 14.5, fontWeight: '800', color: theme.text }}>Kelas &amp; Guru Saya</Text>
      <Text style={{ fontSize: 12, color: theme.muted }}>
        Ketik kode 6 digit dari gurumu untuk terhubung ke rombel sekolah dan menerima tugas HOTS.
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          value={code}
          onChangeText={(v) => setCode(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
          placeholder="Kode 6 digit (EKO24A)"
          placeholderTextColor={theme.faint}
          autoCapitalize="characters"
          maxLength={6}
          style={[styles.codeInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
        />
        <TouchableOpacity disabled={joining} onPress={handleJoin} style={styles.joinBtn}>
          <Text style={styles.joinBtnTxt}>{joining ? '…' : 'Gabung'}</Text>
        </TouchableOpacity>
      </View>
      {classes.map((c) => (
        <View key={c.id} style={[styles.itemBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
          <TeacherAvatar name={c.teacher_name} bgColor={c.teacher_avatar_bg} avatarUrl={c.teacher_avatar_url} size={36} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>{c.name} · Kls {c.grade}</Text>
            <Text style={{ fontSize: 11.5, color: theme.muted }} numberOfLines={1}>{c.teacher_name}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <Text style={{ fontSize: 11.5, fontWeight: '900', color: '#059669' }}>{c.join_code}</Text>
            <TouchableOpacity
              disabled={leavingId === c.id}
              onPress={() => handleLeaveClass(c)}
              accessibilityRole="button"
              accessibilityLabel={`Keluar dari kelas ${c.name}`}
              style={{
                minHeight: MIN_TOUCH_TARGET,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.card,
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.textSecondary }}>
                {leavingId === c.id ? '...' : 'Keluar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: UI.cardRadius, borderWidth: UI.cardBorderWidth, padding: 14, ...UI.subtleShadow },
  softIco: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' },
  codeInput: { flex: 1, borderWidth: 1.5, borderRadius: 11, paddingHorizontal: 12, height: 40, fontSize: 13.5, fontWeight: '800', letterSpacing: 1.2 },
  joinBtn: { backgroundColor: '#059669', borderRadius: 11, paddingHorizontal: 14, height: 40, alignItems: 'center', justifyContent: 'center' },
  joinBtnTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  itemBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1 },
  doBtn: {
    backgroundColor: '#047857',
    borderRadius: radius.badge,
    paddingHorizontal: 12,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doBtnTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  guardBadgeRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  guardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  guardPillTxt: { fontSize: 10.5, fontWeight: '800' },
  iconClose: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  optBtn: { flexDirection: 'row', alignItems: 'center', padding: 13, borderRadius: 13, borderWidth: 1.5 },
  tfBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  navBtn: { borderWidth: 1.5, borderRadius: 11, paddingHorizontal: 14, height: 40, alignItems: 'center', justifyContent: 'center' },
  quickActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: 10,
    borderWidth: 1,
  },
});
