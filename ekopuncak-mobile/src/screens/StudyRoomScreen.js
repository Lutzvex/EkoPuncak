import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, UI } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { CHAPTERS, MOUNTAIN_BANK } from '../data/curriculum-data';
import { supabase } from '../config/supabase-mobile';
import { sendInstantNotification } from '../utils/notifications';
import { useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { getDynamicText } from '../i18n/content-translator';
import AvatarRenderer from '../components/AvatarRenderer';
import TactileButton from '../components/TactileButton';
import QuizBattleModal from '../components/QuizBattleModal';
import ClassChatPanel from '../components/ClassChatPanel';
import ClassLivePanel, { StudentLiveQuickBanner } from '../components/ClassLivePanel';
import { AppButton, AppCard, EmptyState, ListCardSkeleton, OfflineBanner, StatusBarShield, triggerHaptic } from '../components/ui';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  joinClassByCodeMobile,
  loadStudentClassFeedMobile,
} from '../utils/teacher-service';
import {
  normalizeExamGuardConfig,
  summarizeSessionIntegrity,
} from '../utils/exam-guard-mobile';
import {
  fetchActiveSessionsForClasses,
  fetchMyAttendanceForSessions,
  subscribeClassesLiveOverview,
} from '../utils/class-live-service';

export default function StudyRoomScreen({ navigation, route }) {
  const {
    state,
    userGrade,
    syncOnline,
    rooms,
    activeRoom,
    leaderboard,
    refreshLobbyRooms,
    createStudyRoom,
    joinRoomByCode,
    leaveActiveRoom,
    sendRoomMessage,
    contributeRoomBattlePoints,
  } = useSyncState();
  const { theme, isDark, languageCode, t, showToast } = useTheme();
  const isFocused = useIsFocused();
  const { tr } = useLiveTranslator();
  useContentTranslationTick();
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const roomCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topPad = Math.max(insets.top, androidTop, 20) + 6;
  const bottomPad = Math.max(insets.bottom, 16) + 24;

  const user = state?.user || {};
  const myUserId = String(user.id || '');

  const defaultTopicByGrade =
    userGrade === 10
      ? 'Keseimbangan Pasar, Elastisitas & OJK'
      : userGrade === 12
        ? 'Siklus Akuntansi Dagang & HPP'
        : 'Pendapatan Nasional, Moneter & Inflasi';

  // Bagian Utama Ruang Belajar: 'classes' (Chat Guru-Siswa, Tugas & Kelas Live) | 'study' (Study Room Kolaboratif)
  const [section, setSection] = useState('classes');
  const [classDetailTab, setClassDetailTab] = useState('chat'); // 'chat' | 'tasks' | 'private' | 'live'
  const [studentClasses, setStudentClasses] = useState([]);
  const [studentAssignments, setStudentAssignments] = useState([]);
  const [studentSubmissions, setStudentSubmissions] = useState([]);
  const [studentExamSessions, setStudentExamSessions] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [refreshingClasses, setRefreshingClasses] = useState(false);

  // Gabung kelas via kode 6 digit
  const [classJoinCode, setClassJoinCode] = useState('');
  const [joiningClass, setJoiningClass] = useState(false);
  const [joinClassModalOpen, setJoinClassModalOpen] = useState(false);

  // Status Kelas Live lintas seluruh kelas yang diikuti siswa
  const [liveSessionsByClass, setLiveSessionsByClass] = useState(() => new Map());
  const [activeLiveList, setActiveLiveList] = useState([]);
  const [myAttendanceBySession, setMyAttendanceBySession] = useState(() => new Map());

  // State Study Room Kolaboratif (eksisting)
  const [joinCode, setJoinCode] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTopic, setNewTopic] = useState(defaultTopicByGrade);
  const [chatText, setChatText] = useState('');
  const [battleOpen, setBattleOpen] = useState(false);
  const roomScrollRef = useRef(null);

  /* Timer Fokus 25:00 (Pomodoro tersinkron real-time antar anggota room) */
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Tangani parameter deep-link dari Beranda / notifikasi
  useEffect(() => {
    const p = route?.params;
    if (!p) return;
    if (p.section === 'classes' || p.section === 'study') {
      setSection(p.section);
    }
    if (
      p.detailTab === 'chat' ||
      p.detailTab === 'tasks' ||
      p.detailTab === 'private' ||
      p.detailTab === 'live'
    ) {
      setSection('classes');
      setClassDetailTab(p.detailTab);
    }
    if (p.classId) {
      setSelectedClassId(String(p.classId));
    }
  }, [route?.params]);

  const classIdsKey = useMemo(
    () =>
      studentClasses
        .map((c) => String(c.id))
        .sort()
        .join(','),
    [studentClasses]
  );

  const loadStudentClassesAndLive = useCallback(
    async (silent = false) => {
      if (!myUserId || user.role === 'teacher') {
        setStudentClasses([]);
        setLoadingClasses(false);
        return;
      }
      if (!silent) setLoadingClasses(true);
      else setRefreshingClasses(true);

      try {
        const feed = await loadStudentClassFeedMobile(myUserId);
        if (!mountedRef.current) return;
        const list = Array.isArray(feed?.classes) ? feed.classes : [];
        setStudentClasses(list);
        setStudentAssignments(Array.isArray(feed?.assignments) ? feed.assignments : []);
        setStudentSubmissions(Array.isArray(feed?.submissions) ? feed.submissions : []);
        setStudentExamSessions(Array.isArray(feed?.examSessions) ? feed.examSessions : []);
        setSelectedClassId((prev) => {
          if (prev && list.some((c) => c.id === prev)) return prev;
          return list[0]?.id || '';
        });

        if (list.length > 0) {
          const ids = list.map((c) => c.id);
          const liveRes = await fetchActiveSessionsForClasses(ids);
          if (!mountedRef.current) return;
          if (liveRes?.ok) {
            setLiveSessionsByClass(liveRes.map || new Map());
            setActiveLiveList(liveRes.sessions || []);
            if (liveRes.sessions?.length > 0) {
              const attRes = await fetchMyAttendanceForSessions(
                liveRes.sessions.map((s) => s.id),
                myUserId
              );
              if (mountedRef.current && attRes?.ok && attRes.map) {
                setMyAttendanceBySession(attRes.map);
              }
            }
          }
        } else {
          setLiveSessionsByClass(new Map());
          setActiveLiveList([]);
        }
      } finally {
        if (mountedRef.current) {
          setLoadingClasses(false);
          setRefreshingClasses(false);
        }
      }
    },
    [myUserId, user.role]
  );

  useEffect(() => {
    loadStudentClassesAndLive(false);
  }, [loadStudentClassesAndLive]);

  useFocusEffect(
    useCallback(() => {
      if (myUserId && user.role !== 'teacher') {
        loadStudentClassesAndLive(true);
      }
    }, [loadStudentClassesAndLive, myUserId, user.role])
  );

  // Realtime overview untuk status LIVE lintas kelas siswa (rapi dibersihkan saat unmount / pindah tab)
  useEffect(() => {
    if (!isFocused || !classIdsKey || activeRoom) return undefined;
    const ids = classIdsKey.split(',').filter(Boolean);
    if (!ids.length) return undefined;

    const unsub = subscribeClassesLiveOverview(ids, {
      onSessionChange: async (payload) => {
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

        setActiveLiveList((prev) => {
          if (evt === 'DELETE' && oldRow) {
            return prev.filter((s) => s.id !== oldRow.id);
          }
          if (nextRow) {
            if (nextRow.status === 'live' || nextRow.status === 'scheduled') {
              return [nextRow, ...prev.filter((s) => s.id !== nextRow.id)];
            }
            return prev.filter((s) => s.id !== nextRow.id);
          }
          return prev;
        });
      },
    });

    return () => {
      unsub();
    };
  }, [activeRoom, classIdsKey, isFocused]);

  const handleJoinTeacherClass = async () => {
    const clean = classJoinCode.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (clean.length < 6) {
      Alert.alert('Kode Kelas', 'Masukkan kode kelas 6 digit dari gurumu.');
      return;
    }
    setJoiningClass(true);
    const res = await joinClassByCodeMobile(clean);
    if (!mountedRef.current) return;
    setJoiningClass(false);

    if (!res.ok) {
      Alert.alert('Gagal Bergabung', res.error || 'Kode kelas tidak ditemukan.');
      return;
    }
    setClassJoinCode('');
    setJoinClassModalOpen(false);
    showToast(`Bergabung ke kelas ${res.data?.class_name || ''}!`);
    await loadStudentClassesAndLive(false);
    if (res.data?.class_id) {
      setSelectedClassId(String(res.data.class_id));
    }
  };

  useEffect(() => {
    setNewTopic(defaultTopicByGrade);
    refreshLobbyRooms(userGrade);
  }, [refreshLobbyRooms, userGrade, defaultTopicByGrade]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          sendInstantNotification(
            'Sesi Fokus Ruang Belajar Selesai',
            'Pomodoro 25 menit tuntas! Waktunya istirahat sejenak atau lanjut Adu Kuis.'
          ).catch(() => {});
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  /* Subscribe Pomodoro broadcast inside active room */
  useEffect(() => {
    if (!activeRoom?.code) return undefined;
    const ch = supabase
      .channel(`ekopuncak-room-pomo-${activeRoom.code}`)
      .on('broadcast', { event: 'pomodoro_sync' }, ({ payload }) => {
        if (!payload || payload.senderId === state?.user?.id) return;
        if (typeof payload.seconds === 'number') setTimerSec(payload.seconds);
        if (typeof payload.running === 'boolean') setTimerRunning(payload.running);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [activeRoom?.code, state?.user?.id]);

  const broadcastTimer = async (nextSec, nextRun) => {
    setTimerSec(nextSec);
    setTimerRunning(nextRun);
    if (!activeRoom?.code) return;
    try {
      await supabase.channel(`ekopuncak-room-pomo-${activeRoom.code}`).send({
        type: 'broadcast',
        event: 'pomodoro_sync',
        payload: { senderId: state?.user?.id, seconds: nextSec, running: nextRun },
      });
    } catch (e) {}
  };

  const handleJoinCode = async () => {
    if (!joinCode.trim()) return;
    const res = await joinRoomByCode(joinCode);
    if (!res.ok) {
      Alert.alert(
        res.gradeMismatch ? 'Server Kelas Berbeda' : 'Gagal Gabung',
        res.error || 'Kode room tidak ditemukan.'
      );
    } else {
      setJoinCode('');
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) {
      Alert.alert('Nama Ruang Kosong', 'Masukkan nama Ruang Belajar kamu.');
      return;
    }
    const res = await createStudyRoom({
      name: newName.trim(),
      topic: newTopic.trim(),
      mode: 'Quiz Battle',
    });
    if (!res.ok) Alert.alert('Gagal Membuat Room', res.error || 'Periksa koneksi internet.');
    else {
      setCreateOpen(false);
      setNewName('');
    }
  };

  const resolvePeerByName = (nm, msgAvatar) => {
    if (nm === state?.user?.name) return state.user;
    if (msgAvatar && (msgAvatar.avatarConfig || msgAvatar.avatarImage)) {
      return { name: nm, ...msgAvatar };
    }
    return leaderboard.find((p) => p.name === nm) || { name: nm };
  };

  const trailKey = userGrade === 10 ? 'mikro' : userGrade === 12 ? 'akuntansi' : 'makro';
  const gradeMountainQs = Object.values(MOUNTAIN_BANK?.[trailKey] || {}).flat();
  const gradeChapterQs = (CHAPTERS || [])
    .filter((c) => c.grade_level === userGrade)
    .flatMap((c) => c.quiz || []);
  const battleQuestions = [...gradeMountainQs, ...gradeChapterQs].slice(0, 5);
  const gradeRooms = rooms.filter((rm) => Number(rm.grade_level || rm.grade) === userGrade);
  const fmtTimer = `${String(Math.floor(timerSec / 60)).padStart(2, '0')}:${String(timerSec % 60).padStart(2, '0')}`;

  const activeCls = useMemo(
    () => studentClasses.find((c) => c.id === selectedClassId) || studentClasses[0] || null,
    [selectedClassId, studentClasses]
  );

  const activeClsLiveSession = activeCls ? liveSessionsByClass.get(String(activeCls.id)) || null : null;
  const anyLiveActive = liveSessionsByClass.size > 0 || activeLiveList.length > 0;
  const activeClassAssignments = useMemo(() => {
    if (!activeCls) return [];
    return studentAssignments.filter((a) => String(a.class_id) === String(activeCls.id));
  }, [activeCls, studentAssignments]);
  const submissionByAssignmentId = useMemo(
    () => new Map(studentSubmissions.map((s) => [String(s.assignment_id), s])),
    [studentSubmissions]
  );
  const examSessionByAssignmentId = useMemo(
    () => new Map(studentExamSessions.map((s) => [String(s.assignment_id), s])),
    [studentExamSessions]
  );
  const pendingClassTaskCount = useMemo(
    () =>
      activeClassAssignments.filter((a) => !submissionByAssignmentId.has(String(a.id))).length,
    [activeClassAssignments, submissionByAssignmentId]
  );

  const openClassAssignment = useCallback(
    (asg) => {
      if (!asg) return;
      triggerHaptic('light');
      navigation?.navigate?.('ClassExam', {
        assignment: asg,
        studentId: myUserId,
        studentName: user.name || 'Siswa EkoPuncak',
        className: activeCls?.name || asg.class_name || 'Kelas Ekonomi',
      });
    },
    [activeCls?.name, myUserId, navigation, user.name]
  );

  const handleClassLockSynced = useCallback((classIdTarget, locked) => {
    setStudentClasses((prev) =>
      prev.map((c) => (c.id === classIdTarget ? { ...c, is_chat_locked: Boolean(locked) } : c))
    );
  }, []);

  const handleLiveStateChangedFromPanel = useCallback((classIdTarget, sess, myAtt) => {
    setLiveSessionsByClass((prev) => {
      const next = new Map(prev);
      if (sess && sess.status === 'live') next.set(String(classIdTarget), sess);
      else next.delete(String(classIdTarget));
      return next;
    });
    if (myAtt && myAtt.session_id) {
      setMyAttendanceBySession((prev) => {
        const next = new Map(prev);
        next.set(String(myAtt.session_id), myAtt);
        return next;
      });
    }
  }, []);

  // =========================================================================
  // ACTIVE PEER STUDY ROOM (eksisting)
  // =========================================================================
  if (activeRoom) {
    const teamPct = Math.min(
      100,
      Math.round(((activeRoom.teamPoints || 0) / Math.max(100, activeRoom.teamTarget || 500)) * 100)
    );

    return (
      <KeyboardAvoidingView behavior="padding" style={[styles.root, { backgroundColor: theme.bg }]}>
        <ScrollView
          ref={roomScrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}
        >
          {/* Active Room Header */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={[styles.liveBadge, { backgroundColor: theme.dangerSoft }]}>
                <Text style={[styles.liveTxt, { color: theme.danger }]}>LIVE · {activeRoom.code}</Text>
              </View>
              <TouchableOpacity
                onPress={leaveActiveRoom}
                style={[styles.leaveBtn, { backgroundColor: theme.dangerSoft }]}
              >
                <Text style={{ fontWeight: '800', fontSize: 12, color: theme.danger }}>
                  {t('room.leaveRoom')}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.roomTitle, { color: theme.text }]}>{activeRoom.name}</Text>
            <Text style={[styles.roomSub, { color: theme.muted }]}>
              {t('room.topicLabel')}:{' '}
              {getDynamicText(`room:top:${activeRoom.code}`, activeRoom.topic, {
                lang: languageCode,
                autoQueue: true,
              })}{' '}
              · {t('common.gradeLabel', { grade: activeRoom.grade })}
            </Text>

            {/* Misi Tim */}
            <View style={{ marginTop: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Ionicons name="flag-outline" size={14} color={theme.accentDark} />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>
                    {t('room.teamMission')}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, fontWeight: '900', color: theme.accentDark }}>
                  {activeRoom.teamPoints || 0} / {activeRoom.teamTarget || 500} pts
                </Text>
              </View>
              <View style={[styles.progTrack, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                <View style={[styles.progFill, { width: `${teamPct}%` }]} />
              </View>
            </View>
          </View>

          {/* Timer Fokus Pomodoro 25:00 & Quiz Battle */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View
              style={[
                styles.card,
                { flex: 1, alignItems: 'center', backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.muted }}>
                {t('room.focusTimer')}
              </Text>
              <Text style={[styles.pomoClock, { color: theme.text }]}>{fmtTimer}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                <TouchableOpacity
                  onPress={() => broadcastTimer(timerSec, !timerRunning)}
                  style={[styles.pomoBtn, { backgroundColor: COLORS.green }]}
                >
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11.5 }}>
                    {timerRunning ? t('room.pauseBtn') : t('common.start')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => broadcastTimer(25 * 60, false)}
                  style={[
                    styles.pomoBtn,
                    { backgroundColor: theme.elevated, borderWidth: 1, borderColor: theme.border },
                  ]}
                >
                  <Text style={{ color: theme.text, fontWeight: '800', fontSize: 11.5 }}>
                    {t('common.reset')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={[
                styles.card,
                { flex: 1, justifyContent: 'space-between', backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.muted }}>
                {t('room.teamBattle')}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.textSecondary, marginVertical: 4 }}>
                {t('room.teamBattleDesc')}
              </Text>
              <TactileButton
                title={t('room.playBattleBtn')}
                size="sm"
                color={COLORS.pink}
                borderBottomColor={COLORS.pinkDark}
                onPress={() => setBattleOpen(true)}
              />
            </View>
          </View>

          {/* Members */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ fontSize: 13, fontWeight: '900', color: theme.text, marginBottom: 8 }}>
              {t('room.activeMembers')} ({activeRoom.members.length}/{activeRoom.maxMembers})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {activeRoom.members.map((mName, i) => (
                <View
                  key={`${mName}-${i}`}
                  style={[styles.memberChip, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                >
                  <AvatarRenderer user={resolvePeerByName(mName)} size={32} />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>{mName}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Live Group Chat (room_messages) */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Ionicons name="chatbubbles-outline" size={15} color={theme.indigo} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>
                {t('room.groupChatTitle')}
              </Text>
            </View>
            <View style={{ gap: 8, maxHeight: 280 }}>
              <ScrollView nestedScrollEnabled contentContainerStyle={{ gap: 8 }}>
                {(activeRoom.chat || []).map((msg, i) => {
                  if (msg.sys) {
                    return (
                      <View key={msg.id || i} style={[styles.sysPill, { backgroundColor: theme.elevated }]}>
                        <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted, textAlign: 'center' }}>
                          {msg.text}
                        </Text>
                      </View>
                    );
                  }
                  const isMe = msg.who === state?.user?.name;
                  return (
                    <View key={msg.id || i} style={[styles.chatRow, isMe && styles.chatRowMe]}>
                      <AvatarRenderer user={resolvePeerByName(msg.who, msg.avatar)} size={28} />
                      <View
                        style={[
                          styles.chatBubble,
                          { backgroundColor: theme.elevated, borderColor: theme.border },
                          isMe && styles.chatBubbleMe,
                        ]}
                      >
                        <Text style={[styles.chatSender, { color: theme.muted }, isMe && { color: '#D1FAE5' }]}>
                          {msg.who}
                        </Text>
                        <Text style={[styles.chatTxt, { color: theme.text }, isMe && { color: '#FFFFFF' }]}>
                          {msg.text}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.chatInputRow}>
              <TextInput
                value={chatText}
                onChangeText={setChatText}
                onFocus={() => setTimeout(() => roomScrollRef.current?.scrollToEnd({ animated: true }), 140)}
                placeholder={t('room.chatPlaceholder')}
                placeholderTextColor={theme.muted}
                style={[
                  styles.chatInp,
                  { flex: 1, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
                ]}
                onSubmitEditing={() => {
                  sendRoomMessage(chatText);
                  setChatText('');
                }}
              />
              <TouchableOpacity
                onPress={() => {
                  sendRoomMessage(chatText);
                  setChatText('');
                }}
                style={styles.sendIconBtn}
              >
                <Ionicons name="send" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        <QuizBattleModal
          visible={battleOpen}
          title={`Quiz Battle · ${activeRoom.code}`}
          subtitle={tr('Skor benar langsung menambah Poin Misi Tim & XP kamu')}
          questions={battleQuestions}
          onFinish={(score, total) => contributeRoomBattlePoints(score, total)}
          onClose={() => setBattleOpen(false)}
        />
      </KeyboardAvoidingView>
    );
  }

  // =========================================================================
  // MAIN RUANG BELAJAR (Kelas & Chat Guru + Kelas Live | Study Room)
  // =========================================================================
  const isChatMode = section === 'classes' && Boolean(activeCls) && (classDetailTab === 'chat' || classDetailTab === 'private');

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBarShield backgroundColor={theme.card} />
      {/* Compact Sticky Header + Top Segmented Switcher */}
      <View
        style={[
          styles.stickyHeader,
          {
            paddingTop: 10,
            backgroundColor: theme.card,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Ruang Belajar</Text>
            <View style={[styles.gradeMiniBadge, { backgroundColor: theme.accentSoft }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.accentDark }}>
                Kls {userGrade}
              </Text>
            </View>
          </View>
          {section === 'classes' && studentClasses.length > 0 ? (
            <TouchableOpacity
              onPress={() => {
                triggerHaptic('selection');
                setJoinClassModalOpen(true);
              }}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Gabung Kelas dengan Kode 6 Digit"
              style={[
                styles.joinPlusBtn,
                {
                  backgroundColor: theme.accentSoft,
                  borderColor: theme.accentBorder || theme.border,
                  minHeight: 38,
                },
              ]}
            >
              <Ionicons name="add" size={16} color={theme.accent} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accent }}>Gabung Kelas</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Segmented Top Section Switcher */}
        <View style={[styles.topSegment, { backgroundColor: theme.bgSoft }]}>
          <TouchableOpacity
            onPress={() => setSection('classes')}
            style={[
              styles.topSegBtn,
              section === 'classes' && { backgroundColor: theme.card, ...UI.subtleShadow },
            ]}
          >
            <Ionicons
              name="chatbubbles-outline"
              size={14}
              color={section === 'classes' ? '#059669' : theme.muted}
            />
            <Text
              style={[
                styles.topSegTxt,
                { color: section === 'classes' ? theme.text : theme.muted },
              ]}
              numberOfLines={1}
            >
              Kelas &amp; Chat Guru ({studentClasses.length})
            </Text>
            {anyLiveActive ? <View style={styles.liveRedDot} /> : null}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSection('study')}
            style={[
              styles.topSegBtn,
              section === 'study' && { backgroundColor: theme.card, ...UI.subtleShadow },
            ]}
          >
            <Ionicons
              name="people-outline"
              size={14}
              color={section === 'study' ? '#059669' : theme.muted}
            />
            <Text
              style={[
                styles.topSegTxt,
                { color: section === 'study' ? theme.text : theme.muted },
              ]}
              numberOfLines={1}
            >
              Study Room ({gradeRooms.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Class Picker Strip + Detail Tabs saat berada di section Kelas & Chat Guru */}
        {section === 'classes' && studentClasses.length > 0 && activeCls ? (
          <>
            {studentClasses.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingRight: 8 }}
              >
                {studentClasses.map((c) => {
                  const act = c.id === activeCls.id;
                  const isLive = liveSessionsByClass.has(String(c.id));
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setSelectedClassId(c.id)}
                      style={[
                        styles.clsChip,
                        {
                          backgroundColor: act ? '#059669' : theme.bgSoft,
                          borderColor: act ? '#059669' : theme.border,
                        },
                      ]}
                    >
                      {isLive ? <View style={styles.liveRedDot} /> : null}
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color: act ? '#FFFFFF' : theme.text,
                        }}
                        numberOfLines={1}
                      >
                        {c.name}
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

            {/* 4 Sub-tab: Diskusi | Tugas | Privat | Live */}
            <View style={[styles.subTabBar, { backgroundColor: theme.bgSoft }]}>
              {[
                { id: 'chat', label: 'Diskusi', icon: 'chatbubbles-outline' },
                {
                  id: 'tasks',
                  label: pendingClassTaskCount > 0 ? `Tugas (${pendingClassTaskCount})` : 'Tugas',
                  icon: 'clipboard-outline',
                },
                { id: 'private', label: 'Privat', icon: 'chatbubble-ellipses-outline' },
                { id: 'live', label: 'Live', icon: 'videocam-outline', dot: anyLiveActive },
              ].map((tabItem) => {
                const act = classDetailTab === tabItem.id;
                return (
                  <TouchableOpacity
                    key={tabItem.id}
                    onPress={() => setClassDetailTab(tabItem.id)}
                    style={[
                      styles.subTabBtn,
                      act && { backgroundColor: theme.card, ...UI.subtleShadow },
                    ]}
                  >
                    <Ionicons
                      name={tabItem.icon}
                      size={14}
                      color={act ? theme.accent : theme.muted}
                    />
                    <Text
                      style={[styles.subTabTxt, { color: act ? theme.text : theme.muted }]}
                      numberOfLines={1}
                    >
                      {tabItem.label}
                    </Text>
                    {tabItem.dot ? <View style={styles.liveRedDot} /> : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : null}
      </View>

      {/* Banner Offline Tenang (tidak tumpang tindih dengan header) */}
      {!syncOnline ? (
        <View style={{ paddingHorizontal: spacing.screen, paddingTop: spacing.sm }}>
          <OfflineBanner
            visible={!syncOnline}
            subtitle="Diskusi & Kelas Live butuh internet · Bank Soal HOTS, Materi tersimpan & Soluna Pomodoro tetap siap dipakai."
            onRetry={() => loadStudentClassesAndLive(true)}
            retrying={refreshingClasses}
          />
        </View>
      ) : null}

      {/* ================================================================= */}
      {/* KONTEN SECTION 1: KELAS & CHAT GURU + KELAS LIVE                  */}
      {/* ================================================================= */}
      {section === 'classes' ? (
        loadingClasses && studentClasses.length === 0 ? (
          <View style={{ paddingHorizontal: spacing.screen, paddingTop: spacing.base }}>
            <ListCardSkeleton count={3} />
          </View>
        ) : studentClasses.length === 0 ? (
          <ScrollView
            contentContainerStyle={[
              styles.scroll,
              roomCenterStyle,
              {
                paddingHorizontal: spacing.screen,
                paddingTop: spacing.lg,
                paddingBottom: bottomPad,
              },
            ]}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshingClasses}
                onRefresh={() => loadStudentClassesAndLive(true)}
                tintColor={theme.accent}
              />
            }
          >
            <AppCard padding="comfortable">
              <EmptyState
                compact
                icon="school-outline"
                title="Belum ada kelas sekolah"
                description="Masukkan kode 6 digit dari guru Ekonomimu untuk membuka diskusi kelas, tugas, dan jadwal kelas live."
              />

              <View style={{ gap: spacing.md, marginTop: spacing.xs }}>
                <TextInput
                  value={classJoinCode}
                  onChangeText={(v) => setClassJoinCode(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
                  placeholder="Kode 6 digit (mis. EKO24A)"
                  placeholderTextColor={theme.faint}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={6}
                  accessibilityLabel="Masukkan kode kelas 6 digit"
                  style={[
                    typography.h3,
                    typography.tabularNums,
                    {
                      minHeight: MIN_TOUCH_TARGET,
                      paddingHorizontal: spacing.base,
                      borderRadius: radius.inner,
                      borderWidth: 1,
                      letterSpacing: 2.2,
                      textAlign: 'center',
                      backgroundColor: theme.inputBg,
                      borderColor: theme.borderStrong || theme.border,
                      color: theme.text,
                    },
                  ]}
                />

                <AppButton
                  title="Gabung Kelas"
                  variant="primary"
                  fullWidth
                  loading={joiningClass}
                  disabled={classJoinCode.trim().length < 4}
                  onPress={handleJoinTeacherClass}
                />

                <AppButton
                  title="Kembali ke Bank Soal Mandiri"
                  variant="ghost"
                  fullWidth
                  leftIcon="library-outline"
                  onPress={() =>
                    navigation?.navigate?.('Belajar', {
                      initialSegment: 'hots',
                      nonce: Date.now(),
                    })
                  }
                />
              </View>
            </AppCard>
          </ScrollView>
        ) : isChatMode && activeCls ? (
          /* Mode Chat (Diskusi Kelas / Pesan Privat): non-ScrollView container -> FlatList + KeyboardAvoidingView murni */
          <View style={{ flex: 1 }}>
            {activeClsLiveSession ? (
              <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 4 }}>
                <StudentLiveQuickBanner
                  session={activeClsLiveSession}
                  className={activeCls.name}
                  teacherName={activeCls.teacher_name}
                  studentId={myUserId}
                  myAttendance={myAttendanceBySession.get(String(activeClsLiveSession.id)) || null}
                  onAttendanceRecorded={(att) =>
                    handleLiveStateChangedFromPanel(activeCls.id, activeClsLiveSession, att)
                  }
                />
              </View>
            ) : null}

            <ClassChatPanel
              key={activeCls.id}
              classObj={activeCls}
              user={user}
              isActive={isFocused}
              showModeTabs={false}
              controlledMode={classDetailTab === 'private' ? 'private' : 'group'}
              onModeChange={(m) => setClassDetailTab(m === 'private' ? 'private' : 'chat')}
              onLockChanged={(locked) => handleClassLockSynced(activeCls.id, locked)}
            />
          </View>
        ) : classDetailTab === 'tasks' ? (
          /* Mode Tugas & Ujian Kelas (mendukung Mode Ujian Aman native FLAG_SECURE) */
          <ScrollView
            contentContainerStyle={[styles.scroll, roomCenterStyle, { paddingBottom: bottomPad }]}
            refreshControl={
              <RefreshControl
                refreshing={refreshingClasses}
                onRefresh={() => loadStudentClassesAndLive(true)}
                tintColor={theme.accent}
              />
            }
          >
            {activeClassAssignments.length === 0 ? (
              <AppCard padding="comfortable">
                <EmptyState
                  compact
                  icon="clipboard-outline"
                  title="Belum ada tugas di kelas ini"
                  description="Tugas atau ujian dari guru Ekonomimu akan muncul otomatis di sini."
                />
              </AppCard>
            ) : (
              activeClassAssignments.map((asg) => {
                const sub = submissionByAssignmentId.get(String(asg.id)) || null;
                const sess = examSessionByAssignmentId.get(String(asg.id)) || null;
                const egCfg = normalizeExamGuardConfig(asg);
                const integrity = summarizeSessionIntegrity(sess, asg, sub);
                const isSubmittedGuarded =
                  egCfg.enabled && (Boolean(sub) || sess?.status === 'submitted' || sess?.status === 'auto_submitted');
                const scoreNum = sub ? Math.round(Number(sub.score) || 0) : null;
                const passed = scoreNum !== null && scoreNum >= Number(asg.kktp_score ?? 80);

                return (
                  <AppCard key={asg.id} padding="comfortable" style={{ gap: spacing.sm }}>
                    <View style={styles.taskBadgeRow}>
                      {egCfg.enabled ? (
                        <View
                          style={[
                            styles.taskPill,
                            { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                          ]}
                        >
                          <Ionicons name="shield-checkmark" size={12} color={theme.success} />
                          <Text style={[styles.taskPillTxt, { color: theme.success }]}>Mode Ujian Aman</Text>
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.taskPill,
                            { backgroundColor: theme.bgSoft, borderColor: theme.border },
                          ]}
                        >
                          <Text style={[styles.taskPillTxt, { color: theme.textSecondary }]}>Tugas Reguler</Text>
                        </View>
                      )}
                      {egCfg.enabled && egCfg.requireApp ? (
                        <View
                          style={[
                            styles.taskPill,
                            { backgroundColor: theme.infoSoft, borderColor: theme.infoBorder },
                          ]}
                        >
                          <Ionicons name="phone-portrait-outline" size={12} color={theme.o2SkyText} />
                          <Text style={[styles.taskPillTxt, { color: theme.o2SkyText }]}>Wajib Aplikasi</Text>
                        </View>
                      ) : null}
                      {integrity.isLocked ? (
                        <View
                          style={[
                            styles.taskPill,
                            { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                          ]}
                        >
                          <Ionicons name="lock-closed" size={12} color={theme.danger} />
                          <Text style={[styles.taskPillTxt, { color: theme.danger }]}>{integrity.label}</Text>
                        </View>
                      ) : scoreNum !== null ? (
                        <View
                          style={[
                            styles.taskPill,
                            {
                              backgroundColor: passed ? theme.successSoft : theme.warningSoft,
                              borderColor: passed ? theme.successBorder : theme.warningBorder,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.taskPillTxt,
                              { color: passed ? theme.success : theme.warning },
                            ]}
                          >
                            Skor {scoreNum} · {passed ? 'Tuntas' : 'Belum KKTP'}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Text style={[typography.h3, { color: theme.text }]}>{asg.title}</Text>
                    {asg.description ? (
                      <Text style={[typography.bodySmall, { color: theme.textSecondary }]} numberOfLines={2}>
                        {asg.description}
                      </Text>
                    ) : null}
                    <Text style={[typography.caption, { color: theme.muted }]}>
                      Durasi {asg.duration_minutes || 45} menit · KKTP {asg.kktp_score ?? 80}
                      {egCfg.enabled ? ` · Toleransi keluar ${egCfg.maxViolations}x` : ''}
                    </Text>

                    <View style={{ marginTop: spacing.xs }}>
                      {isSubmittedGuarded ? (
                        <AppButton
                          title={`Sudah Dikumpulkan · Skor ${scoreNum ?? '-'}`}
                          variant="secondary"
                          leftIcon="checkmark-circle-outline"
                          disabled
                          fullWidth
                        />
                      ) : (
                        <AppButton
                          title={
                            integrity.isLocked
                              ? 'Cek Status Buka Kunci'
                              : egCfg.enabled
                                ? (sess ? 'Lanjutkan Ujian Aman' : 'Mulai Ujian Aman')
                                : (sub ? 'Kerjakan Ulang Tugas' : 'Kerjakan Tugas')
                          }
                          variant={integrity.isLocked ? 'danger' : 'primary'}
                          leftIcon={
                            integrity.isLocked
                              ? 'key-outline'
                              : egCfg.enabled
                                ? 'shield-checkmark-outline'
                                : 'create-outline'
                          }
                          fullWidth
                          onPress={() => openClassAssignment(asg)}
                        />
                      )}
                    </View>
                  </AppCard>
                );
              })
            )}
          </ScrollView>
        ) : (
          /* Mode Kelas Live */
          <ScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
            refreshControl={
              <RefreshControl
                refreshing={refreshingClasses}
                onRefresh={() => loadStudentClassesAndLive(true)}
                tintColor="#059669"
              />
            }
          >
            {activeCls ? (
              <ClassLivePanel
                key={activeCls.id}
                classObj={activeCls}
                allClasses={studentClasses}
                user={user}
                isActive={isFocused}
                onSessionStateChanged={(sess, myAtt) =>
                  handleLiveStateChangedFromPanel(activeCls.id, sess, myAtt)
                }
              />
            ) : null}
          </ScrollView>
        )
      ) : (
        /* ================================================================= */
        /* KONTEN SECTION 2: STUDY ROOM KOLABORATIF (eksisting)              */
        /* ================================================================= */
        <ScrollView contentContainerStyle={[styles.scroll, roomCenterStyle, { paddingBottom: bottomPad }]}>
          <View style={{ gap: 6 }}>
            <Text style={[styles.pageSub, { color: theme.muted }]}>{t('room.subtitle')}</Text>
          </View>

          {/* Join by Code (compact, zero placeholder truncation) — strictly 1 Primary CTA on screen */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TextInput
                value={joinCode}
                onChangeText={(v) => setJoinCode(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
                placeholder="Kode ruang (6 digit)"
                placeholderTextColor={theme.muted}
                autoCapitalize="characters"
                maxLength={6}
                style={[
                  styles.chatInp,
                  {
                    flex: 1,
                    minHeight: MIN_TOUCH_TARGET,
                    fontWeight: '700',
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
              <AppButton
                title="Gabung"
                variant="secondary"
                size="sm"
                noTranslate
                onPress={handleJoinCode}
              />
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('selection');
                  refreshLobbyRooms(userGrade);
                }}
                style={[styles.refreshBtn, { backgroundColor: theme.elevated, borderColor: theme.border, minHeight: MIN_TOUCH_TARGET, width: MIN_TOUCH_TARGET }]}
                accessibilityLabel={t('room.refreshBtn')}
              >
                <Ionicons name="refresh" size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            {/* Tampilkan tombol Buat Ruang di sini HANYA jika daftar ruang tidak kosong (agar tidak duplikat dengan EmptyState!) */}
            {gradeRooms.length > 0 ? (
              <AppButton
                title="+ Buat Ruang Belajar Baru"
                variant="primary"
                fullWidth
                noTranslate
                onPress={() => setCreateOpen(true)}
                style={{ marginTop: 12 }}
              />
            ) : null}
          </View>

          {/* Lobby List Khusus Kelas Aktif */}
          {gradeRooms.length === 0 ? (
            <View style={{ gap: 14 }}>
              <AppCard padding="comfortable">
                <EmptyState
                  compact
                  mascotMood="thinking"
                  title={t('room.emptyTitle')}
                  description={t('room.emptyGradeSub', { grade: userGrade })}
                  actionLabel="+ Buat Ruang Belajar Baru"
                  onAction={() => setCreateOpen(true)}
                  secondaryActionLabel="Latihan Mandiri di Bank HOTS"
                  onSecondaryAction={() =>
                    navigation?.navigate?.('Belajar', {
                      initialSegment: 'hots',
                      nonce: Date.now(),
                    })
                  }
                />
              </AppCard>

              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 12 }]}>
                <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text }}>
                  {t('room.guideTitle')}
                </Text>
                {[
                  {
                    num: '1',
                    icon: 'add-circle-outline',
                    tintBg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
                    tintFg: '#059669',
                    title: t('room.guideStep1Title'),
                    desc: t('room.guideStep1Desc'),
                  },
                  {
                    num: '2',
                    icon: 'share-social-outline',
                    tintBg: isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF',
                    tintFg: '#2563EB',
                    title: t('room.guideStep2Title'),
                    desc: t('room.guideStep2Desc'),
                  },
                  {
                    num: '3',
                    icon: 'trophy-outline',
                    tintBg: isDark ? 'rgba(245,158,11,0.18)' : '#FEF3C7',
                    tintFg: '#D97706',
                    title: t('room.guideStep3Title'),
                    desc: t('room.guideStep3Desc'),
                  },
                ].map((step) => (
                  <View key={step.num} style={styles.guideStepRow}>
                    <View style={[styles.guideStepBadge, { backgroundColor: step.tintBg }]}>
                      <Ionicons name={step.icon} size={18} color={step.tintFg} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>
                        {step.title}
                      </Text>
                      <Text style={{ fontSize: 11.5, fontWeight: '500', color: theme.muted, marginTop: 2, lineHeight: 16 }}>
                        {step.desc}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            gradeRooms.map((rm) => (
              <View key={rm.code} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={[styles.liveBadge, { backgroundColor: theme.dangerSoft }]}>
                    <Text style={[styles.liveTxt, { color: theme.danger }]}>
                      LIVE · {t('common.gradeShort', { grade: rm.grade })} · {rm.code}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="people-outline" size={13} color={theme.muted} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.muted }}>
                      {rm.members.length}/{rm.maxMembers} {t('room.studentsWord')}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.roomTitle, { color: theme.text }]}>{rm.name}</Text>
                <Text style={[styles.roomSub, { color: theme.muted }]}>
                  Host: {rm.host} · {t('room.topicLabel')}: {rm.topic}
                </Text>
                <TactileButton
                  title={t('room.enterRoomBtn')}
                  onPress={async () => {
                    const res = await joinRoomByCode(rm.code);
                    if (!res.ok) Alert.alert(tr('Gagal Masuk'), res.error || tr('Tidak dapat bergabung ke ruang.'));
                  }}
                  color={COLORS.green}
                  borderBottomColor={COLORS.greenDark}
                  size="sm"
                  style={{ marginTop: 10 }}
                />
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Modal Gabung Kelas Lain */}
      <Modal
        visible={joinClassModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setJoinClassModalOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.scrim || 'rgba(11, 20, 17, 0.5)' }]}>
          <AppCard variant="elevated" padding="comfortable" style={{ width: '100%', maxWidth: 400, gap: spacing.md }}>
            <Text style={[typography.h3, { color: theme.text }]}>
              Gabung Kelas Guru
            </Text>
            <Text style={[typography.bodySmall, { color: theme.textSecondary }]}>
              Masukkan kode 6 digit dari guru Ekonomimu untuk membuka diskusi kelas, tugas, dan jadwal kelas live.
            </Text>
            <TextInput
              value={classJoinCode}
              onChangeText={(v) => setClassJoinCode(v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6))}
              placeholder="Kode 6 digit (mis. EKO24A)"
              placeholderTextColor={theme.faint}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={6}
              style={[
                typography.h3,
                typography.tabularNums,
                {
                  minHeight: MIN_TOUCH_TARGET,
                  paddingHorizontal: spacing.base,
                  borderRadius: radius.inner,
                  borderWidth: 1,
                  letterSpacing: 2.2,
                  textAlign: 'center',
                  backgroundColor: theme.inputBg,
                  borderColor: theme.borderStrong || theme.border,
                  color: theme.text,
                },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <AppButton
                title="Batal"
                variant="secondary"
                onPress={() => setJoinClassModalOpen(false)}
                style={{ flex: 1 }}
                fullWidth
              />
              <AppButton
                title="Gabung"
                variant="primary"
                loading={joiningClass}
                disabled={classJoinCode.trim().length < 4}
                onPress={handleJoinTeacherClass}
                style={{ flex: 1 }}
                fullWidth
              />
            </View>
          </AppCard>
        </View>
      </Modal>

      {/* Create Study Room Modal */}
      <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}>
            <Text style={{ fontSize: 17, fontWeight: '800', color: theme.text }}>
              {t('room.createModalTitle')}
            </Text>
            <View
              style={[
                styles.serverBadge,
                {
                  marginTop: 10,
                  marginBottom: 2,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: theme.accentSoft,
                  borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
                },
              ]}
            >
              <Ionicons name="people" size={12} color={theme.accentDark} />
              <Text style={[styles.serverBadgeTxt, { color: theme.accentDark }]}>
                {`${t('nav.room')} · ${t('common.gradeLabel', { grade: userGrade })}`}
              </Text>
            </View>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder={t('room.roomNamePlaceholder', { grade: userGrade })}
              placeholderTextColor={theme.muted}
              style={[
                styles.chatInp,
                { marginTop: 10, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TextInput
              value={newTopic}
              onChangeText={setNewTopic}
              placeholder={t('room.topicPlaceholder')}
              placeholderTextColor={theme.muted}
              style={[
                styles.chatInp,
                { marginTop: 8, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <TouchableOpacity
                onPress={() => setCreateOpen(false)}
                style={[styles.gradeChip, { flex: 1, alignItems: 'center', borderColor: theme.border }]}
              >
                <Text style={{ fontWeight: '700', color: theme.muted }}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TactileButton title={t('room.openRoomBtn')} onPress={handleCreate} style={{ flex: 1 }} size="sm" />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  stickyHeader: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 9,
  },
  headerTitle: { fontSize: 19, fontWeight: '900' },
  gradeMiniBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  joinPlusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  topSegment: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  topSegBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 9,
  },
  topSegTxt: { fontSize: 12, fontWeight: '800' },
  clsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  subTabBar: {
    flexDirection: 'row',
    borderRadius: 11,
    padding: 3,
    gap: 4,
  },
  subTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 6.5,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  subTabTxt: { fontSize: 11.5, fontWeight: '800' },
  liveRedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  centerEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  serverBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  serverBadgeTxt: { fontSize: 11.5, fontWeight: '700' },
  pageSub: { fontSize: 13, fontWeight: '500', color: COLORS.muted, lineHeight: 19 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...UI.cardShadow,
  },
  liveBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: COLORS.redSoft },
  liveTxt: { fontSize: 11, fontWeight: '800', color: COLORS.redDark },
  leaveBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: COLORS.redSoft },
  roomTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, marginTop: 6 },
  roomSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  progTrack: {
    height: 9,
    backgroundColor: COLORS.bg,
    borderRadius: 99,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progFill: { height: '100%', backgroundColor: COLORS.green, borderRadius: 99 },
  pomoClock: { fontSize: 24, fontWeight: '900', color: COLORS.ink, marginTop: 4 },
  pomoBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9 },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sysPill: { alignSelf: 'center', backgroundColor: COLORS.bg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  chatRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '88%' },
  chatRowMe: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  chatBubble: {
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatBubbleMe: { backgroundColor: COLORS.greenDark, borderColor: COLORS.greenDark },
  chatSender: { fontSize: 10.5, fontWeight: '800', color: COLORS.muted },
  chatTxt: { fontSize: 13, fontWeight: '500', color: COLORS.ink },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  chatInp: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    backgroundColor: COLORS.bg,
    color: COLORS.ink,
    fontWeight: '600',
  },
  sendIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...UI.cardShadow,
  },
  emptyIconRing: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  guideStepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  guideStepBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 },
  gradeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  taskBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  taskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  taskPillTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
});
