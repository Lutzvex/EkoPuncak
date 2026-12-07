// Pure React Native Real-Time Teacher-Student Class Chat Panel
// Supports Diskusi Kelas (group) & Pesan Privat Guru-Siswa with FlatList + KeyboardAvoidingView,
// Teacher-only moderation (Kunci/Buka Diskusi & Hapus Pesan), and leak-free Realtime cleanup.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { UI } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import AvatarRenderer from './AvatarRenderer';
import TeacherAvatar from './TeacherAvatar';
import {
  MAX_CHARS,
  PAGE_SIZE,
  SEND_COOLDOWN_MS,
  deleteMessage,
  fetchClassLockState,
  fetchMessages,
  fetchParticipants,
  formatChatTimestamp,
  sendMessage,
  setClassChatLocked,
  subscribeClassChat,
} from '../utils/class-chat-service';

export default function ClassChatPanel({
  classObj,
  user,
  roster = [],
  initialMode = 'group',
  controlledMode = null,
  onModeChange = null,
  showModeTabs = true,
  initialStudentId = '',
  onLockChanged = null,
  keyboardVerticalOffset = 0,
  isActive = true,
}) {
  const { theme, isDark, showToast } = useTheme();

  const classId = String(classObj?.id || '');
  const teacherId = String(classObj?.teacher_id || '');
  const myUserId = String(user?.id || '');
  const isTeacher = Boolean(
    user?.role === 'teacher' && myUserId && (!teacherId || myUserId === teacherId)
  );

  const [internalMode, setInternalMode] = useState(initialMode === 'private' ? 'private' : 'group');
  const activeMode = controlledMode === 'group' || controlledMode === 'private' ? controlledMode : internalMode;

  const setMode = useCallback(
    (next) => {
      if (next !== 'group' && next !== 'private') return;
      if (typeof onModeChange === 'function') {
        onModeChange(next);
      }
      setInternalMode(next);
    },
    [onModeChange]
  );

  const [isChatLocked, setIsChatLocked] = useState(Boolean(classObj?.is_chat_locked));
  const [togglingLock, setTogglingLock] = useState(false);

  const [participantsMap, setParticipantsMap] = useState(() => new Map());
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(initialStudentId ? String(initialStudentId) : '');
  const [studentPickerOpen, setStudentPickerOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [migrationRequired, setMigrationRequired] = useState(false);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingIds, setDeletingIds] = useState(() => new Set());
  const [cooldownSec, setCooldownSec] = useState(0);
  const [rtStatus, setRtStatus] = useState('connecting');

  const [hasUnreadBelow, setHasUnreadBelow] = useState(false);
  const [hasUnreadGroup, setHasUnreadGroup] = useState(false);
  const [hasUnreadPrivate, setHasUnreadPrivate] = useState(false);
  const [unreadStudentIds, setUnreadStudentIds] = useState(() => new Set());

  const flatListRef = useRef(null);
  const mountedRef = useRef(true);
  const loadSeqRef = useRef(0);
  const cooldownUntilRef = useRef(0);
  const cooldownTimerRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const activeModeRef = useRef(activeMode);
  const selectedStudentIdRef = useRef(selectedStudentId);
  const teacherInfoRef = useRef(teacherInfo);
  const participantsMapRef = useRef(participantsMap);
  const refreshingParticipantsRef = useRef(false);
  const classObjRef = useRef(classObj);
  const userRef = useRef(user);
  const rosterRef = useRef(roster);
  const onLockChangedRef = useRef(onLockChanged);

  useEffect(() => {
    classObjRef.current = classObj;
  }, [classObj]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    rosterRef.current = roster;
  }, [roster]);

  useEffect(() => {
    onLockChangedRef.current = onLockChanged;
  }, [onLockChanged]);

  useEffect(() => {
    activeModeRef.current = activeMode;
  }, [activeMode]);

  useEffect(() => {
    selectedStudentIdRef.current = selectedStudentId;
  }, [selectedStudentId]);

  useEffect(() => {
    teacherInfoRef.current = teacherInfo;
  }, [teacherInfo]);

  useEffect(() => {
    participantsMapRef.current = participantsMap;
  }, [participantsMap]);

  useEffect(() => {
    if (initialStudentId) {
      setSelectedStudentId(String(initialStudentId));
    }
  }, [initialStudentId]);

  useEffect(() => {
    setIsChatLocked(Boolean(classObj?.is_chat_locked));
  }, [classObj?.id, classObj?.is_chat_locked]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (cooldownTimerRef.current) {
        clearInterval(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
    };
  }, []);

  const activePeerId = useMemo(() => {
    if (activeMode !== 'private') return '';
    if (isTeacher) return selectedStudentId;
    return teacherId || teacherInfo?.id || '';
  }, [activeMode, isTeacher, selectedStudentId, teacherId, teacherInfo?.id]);

  const activePeerInfo = useMemo(() => {
    if (!activePeerId) return null;
    return participantsMap.get(activePeerId) || (activePeerId === teacherId ? teacherInfo : null);
  }, [activePeerId, participantsMap, teacherId, teacherInfo]);

  const isStudentLockedOut = !isTeacher && activeMode === 'group' && isChatLocked;

  useEffect(() => {
    if (isStudentLockedOut) {
      Keyboard.dismiss();
    }
  }, [isStudentLockedOut]);

  const startCooldown = useCallback(() => {
    cooldownUntilRef.current = Date.now() + SEND_COOLDOWN_MS;
    setCooldownSec(Math.ceil(SEND_COOLDOWN_MS / 1000));
    if (cooldownTimerRef.current) clearInterval(cooldownTimerRef.current);
    cooldownTimerRef.current = setInterval(() => {
      if (!mountedRef.current) {
        clearInterval(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
        return;
      }
      const rem = Math.max(0, cooldownUntilRef.current - Date.now());
      const sec = Math.ceil(rem / 1000);
      setCooldownSec(sec);
      if (rem <= 0) {
        clearInterval(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
    }, 250);
  }, []);

  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      try {
        flatListRef.current?.scrollToEnd?.({ animated });
      } catch (e) {}
    }, 60);
  }, []);

  const refreshParticipants = useCallback(async () => {
    if (!classId || refreshingParticipantsRef.current) return;
    refreshingParticipantsRef.current = true;
    try {
      const res = await fetchParticipants(classObjRef.current, {
        currentUser: userRef.current,
        fallbackRoster: rosterRef.current,
      });
      if (!mountedRef.current) return;
      setParticipantsMap(res.map);
      setTeacherInfo(res.teacher);
      setStudentsList(res.students);
      if (isTeacher && !selectedStudentIdRef.current && res.students.length > 0) {
        setSelectedStudentId(res.students[0].id);
      }
    } finally {
      refreshingParticipantsRef.current = false;
    }
  }, [classId, isTeacher]);

  const loadConversation = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setLoadingInitial(true);
    setLoadingOlder(false);
    setHasMore(false);
    setErrorBanner('');
    setMigrationRequired(false);
    setHasUnreadBelow(false);
    setMessages([]);

    if (activeMode === 'group') {
      setHasUnreadGroup(false);
    } else if (activePeerId) {
      setUnreadStudentIds((prev) => {
        if (!prev.has(activePeerId)) return prev;
        const next = new Set(prev);
        next.delete(activePeerId);
        if (next.size === 0) setHasUnreadPrivate(false);
        return next;
      });
      if (!isTeacher) setHasUnreadPrivate(false);
    }

    if (!classId) {
      setLoadingInitial(false);
      return;
    }
    if (activeMode === 'private' && !activePeerId) {
      setLoadingInitial(false);
      return;
    }

    const res = await fetchMessages({
      classId,
      mode: activeMode,
      myUserId,
      peerId: activePeerId,
      limit: PAGE_SIZE,
    });

    if (!mountedRef.current || seq !== loadSeqRef.current) return;
    setLoadingInitial(false);

    if (!res.ok) {
      setErrorBanner(res.error || 'Gagal memuat pesan.');
      setMigrationRequired(res.errorCode === 'MIGRATION_REQUIRED');
      return;
    }

    const list = res.messages || [];
    setMessages(list);
    setHasMore(Boolean(res.hasMore));
    isAtBottomRef.current = true;
    scrollToBottom(false);

    const hasUnknown = list.some((m) => m && m.sender_id && !participantsMapRef.current.has(String(m.sender_id)));
    if (hasUnknown) {
      refreshParticipants();
    }
  }, [activeMode, activePeerId, classId, isTeacher, myUserId, refreshParticipants, scrollToBottom]);

  // Boot peserta + status kunci + subscription Realtime Supabase (bersih saat unmount / pindah tab / ganti kelas)
  useEffect(() => {
    if (!classId || !isActive) return undefined;

    let alive = true;
    setRtStatus('connecting');

    Promise.all([
      fetchParticipants(classObjRef.current, {
        currentUser: userRef.current,
        fallbackRoster: rosterRef.current,
      }),
      fetchClassLockState(classId),
    ]).then(([partRes, lockRes]) => {
      if (!alive || !mountedRef.current) return;
      if (partRes && partRes.ok) {
        setParticipantsMap(partRes.map);
        setTeacherInfo(partRes.teacher);
        setStudentsList(partRes.students);
        if (isTeacher) {
          const curSel = selectedStudentIdRef.current;
          const stillInClass = curSel && partRes.students.some((s) => String(s.id) === String(curSel));
          if (!stillInClass) {
            setSelectedStudentId(partRes.students[0]?.id || '');
          }
        }
      }
      if (lockRes && lockRes.ok) {
        setIsChatLocked(lockRes.isChatLocked);
        if (typeof onLockChangedRef.current === 'function') {
          try {
            onLockChangedRef.current(lockRes.isChatLocked);
          } catch (e) {}
        }
      }
    });

    const unsub = subscribeClassChat(classId, {
      onInsert: (row) => {
        if (!alive || !mountedRef.current || !row || !row.id) return;
        if (String(row.class_id || '') !== classId) return;

        const isGroupRow = row.recipient_id === null || row.recipient_id === undefined || row.recipient_id === '';
        const sid = String(row.sender_id || '');
        const rid = String(row.recipient_id || '');
        const curMode = activeModeRef.current;
        const curPeer =
          curMode === 'private'
            ? isTeacher
              ? selectedStudentIdRef.current
              : teacherId || teacherInfoRef.current?.id || ''
            : '';

        const matchesView =
          curMode === 'group'
            ? isGroupRow
            : !isGroupRow &&
              Boolean(curPeer) &&
              Boolean(myUserId) &&
              ((sid === myUserId && rid === curPeer) || (sid === curPeer && rid === myUserId));

        if (matchesView) {
          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(row.id))) return prev;
            return [...prev, row];
          });
          if (isAtBottomRef.current || sid === myUserId) {
            setHasUnreadBelow(false);
            scrollToBottom(true);
          } else {
            setHasUnreadBelow(true);
          }
          if (sid && !participantsMapRef.current.has(sid)) {
            refreshParticipants();
          }
          return;
        }

        // Tandai unread pada tab/siswa lain
        if (sid === myUserId) return;
        if (isGroupRow) {
          setHasUnreadGroup(true);
        } else if (rid === myUserId) {
          setHasUnreadPrivate(true);
          if (isTeacher && sid) {
            setUnreadStudentIds((prev) => {
              const next = new Set(prev);
              next.add(sid);
              return next;
            });
          }
        }
      },
      onDelete: (oldRow) => {
        if (!alive || !mountedRef.current || !oldRow || !oldRow.id) return;
        setMessages((prev) => prev.filter((m) => String(m.id) !== String(oldRow.id)));
        setDeletingIds((prev) => {
          if (!prev.has(oldRow.id)) return prev;
          const next = new Set(prev);
          next.delete(oldRow.id);
          return next;
        });
      },
      onClassUpdate: (updatedClass) => {
        if (!alive || !mountedRef.current || !updatedClass || String(updatedClass.id) !== classId) return;
        if (typeof updatedClass.is_chat_locked === 'boolean') {
          setIsChatLocked(updatedClass.is_chat_locked);
          if (typeof onLockChangedRef.current === 'function') {
            try {
              onLockChangedRef.current(updatedClass.is_chat_locked);
            } catch (e) {}
          }
        }
      },
      onStatus: (st) => {
        if (!alive || !mountedRef.current) return;
        const next =
          st === 'SUBSCRIBED'
            ? 'live'
            : st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED'
              ? 'offline'
              : 'connecting';
        setRtStatus(next);
      },
    });

    return () => {
      alive = false;
      unsub();
    };
  }, [classId, isActive, isTeacher, myUserId, refreshParticipants, scrollToBottom, teacherId]);

  useEffect(() => {
    if (!isActive) return;
    loadConversation();
  }, [isActive, loadConversation]);

  const handleLoadOlder = async () => {
    if (loadingOlder || !hasMore || !messages.length) return;
    const oldest = messages[0];
    if (!oldest?.created_at) return;

    setLoadingOlder(true);
    const seq = loadSeqRef.current;
    const res = await fetchMessages({
      classId,
      mode: activeMode,
      myUserId,
      peerId: activePeerId,
      beforeCreatedAt: oldest.created_at,
      limit: PAGE_SIZE,
    });
    if (!mountedRef.current || seq !== loadSeqRef.current) return;
    setLoadingOlder(false);

    if (!res.ok) {
      showToast(res.error || 'Gagal memuat pesan lama.');
      return;
    }

    setMessages((prev) => {
      const existingIds = new Set(prev.map((m) => m.id));
      const olderUnique = (res.messages || []).filter((m) => m && m.id && !existingIds.has(m.id));
      return [...olderUnique, ...prev];
    });
    setHasMore(Boolean(res.hasMore));
  };

  const handleSend = async () => {
    if (sending || isStudentLockedOut || migrationRequired || cooldownSec > 0) return;
    const trimmed = String(draft || '').trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_CHARS) {
      Alert.alert('Pesan Terlalu Panjang', `Pesan maksimal ${MAX_CHARS} karakter.`);
      return;
    }
    const recipientId = activeMode === 'private' ? activePeerId : null;
    if (activeMode === 'private' && !recipientId) return;

    Haptics.selectionAsync().catch(() => {});
    setSending(true);
    const res = await sendMessage({
      classId,
      senderId: myUserId,
      recipientId,
      content: trimmed,
    });
    if (!mountedRef.current) return;
    setSending(false);

    if (!res.ok) {
      if (res.errorCode === 'MIGRATION_REQUIRED') {
        setMigrationRequired(true);
        setErrorBanner(res.error);
      } else {
        Alert.alert('Gagal Mengirim Pesan', res.error || 'Coba lagi sebentar.');
        if (res.errorCode === 'RLS_DENIED' && activeMode === 'group' && !isTeacher) {
          fetchClassLockState(classId).then((lockRes) => {
            if (mountedRef.current && lockRes?.ok) {
              setIsChatLocked(lockRes.isChatLocked);
            }
          });
        }
      }
      return;
    }

    setDraft('');
    startCooldown();

    if (res.message) {
      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(res.message.id))) return prev;
        return [...prev, res.message];
      });
      isAtBottomRef.current = true;
      setHasUnreadBelow(false);
      scrollToBottom(true);
    }
  };

  // Kontrol moderasi khusus Guru: Kunci / Buka Diskusi Kelas
  const handleToggleLock = async () => {
    if (!isTeacher || togglingLock) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const targetLocked = !isChatLocked;
    setTogglingLock(true);
    const res = await setClassChatLocked(classId, targetLocked);
    if (!mountedRef.current) return;
    setTogglingLock(false);

    if (!res.ok) {
      Alert.alert('Gagal Mengubah Status', res.error || 'Tidak dapat memperbarui status diskusi.');
      return;
    }

    setIsChatLocked(res.isChatLocked);
    if (typeof onLockChanged === 'function') {
      try {
        onLockChanged(res.isChatLocked);
      } catch (e) {}
    }
    showToast(
      res.isChatLocked
        ? 'Diskusi kelas dikunci. Siswa tidak dapat mengirim pesan.'
        : 'Diskusi kelas dibuka kembali untuk semua siswa.'
    );
  };

  // Kontrol moderasi khusus Guru: Hapus Pesan
  const handleDeleteMessage = (msg) => {
    if (!isTeacher || !msg?.id || deletingIds.has(msg.id)) return;
    Alert.alert(
      'Hapus Pesan?',
      'Pesan ini akan dihapus permanen untuk semua anggota kelas.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setDeletingIds((prev) => new Set(prev).add(msg.id));
            const res = await deleteMessage(msg.id);
            if (!mountedRef.current) return;
            setDeletingIds((prev) => {
              const next = new Set(prev);
              next.delete(msg.id);
              return next;
            });
            if (!res.ok) {
              Alert.alert('Gagal Menghapus', res.error || 'Pesan tidak dapat dihapus.');
              return;
            }
            setMessages((prev) => prev.filter((m) => m.id !== msg.id));
            showToast('Pesan berhasil dihapus.');
          },
        },
      ]
    );
  };

  const resolveSender = useCallback(
    (senderId) => {
      const sid = String(senderId || '');
      const known = participantsMap.get(sid);
      if (known) return known;
      if (sid && sid === teacherId) {
        return {
          id: sid,
          full_name: classObj?.teacher_name || 'Guru Ekonomi',
          role: 'teacher',
          is_class_teacher: true,
          avatar_url: classObj?.teacher_avatar_url || '',
          avatar_config: classObj?.teacher_avatar_config || {},
          teacher_avatar_bg: classObj?.teacher_avatar_bg || 'blue',
        };
      }
      if (sid && sid === myUserId) {
        return {
          id: sid,
          full_name: user?.name || 'Kamu',
          role: isTeacher ? 'teacher' : 'student',
          is_class_teacher: isTeacher,
          avatar_url: user?.avatarUrl || user?.avatarImage || '',
          avatar_config: user?.avatarConfig || {},
          teacher_avatar_bg: user?.teacherAvatarBg || 'blue',
        };
      }
      return {
        id: sid,
        full_name: 'Siswa EkoPuncak',
        role: 'student',
        is_class_teacher: false,
        avatar_url: '',
        avatar_config: {},
      };
    },
    [classObj, isTeacher, myUserId, participantsMap, teacherId, user]
  );

  const renderParticipantAvatar = (participant, size = 32) => {
    if (!participant) {
      return <AvatarRenderer user={{ name: '?' }} size={size} raw />;
    }
    if (participant.is_class_teacher) {
      return (
        <TeacherAvatar
          name={participant.full_name}
          bgColor={participant.teacher_avatar_bg}
          avatarUrl={participant.avatar_url}
          avatarConfig={participant.avatar_config}
          size={size}
          showBadge={false}
          animated={false}
        />
      );
    }
    return (
      <AvatarRenderer
        user={{
          name: participant.full_name,
          avatarUrl: participant.avatar_url,
          avatarImage: participant.avatar_url,
          avatarConfig: participant.avatar_config,
        }}
        size={size}
        raw
        animated={false}
      />
    );
  };

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return studentsList;
    return studentsList.filter((s) => s.full_name.toLowerCase().includes(q));
  }, [studentSearch, studentsList]);

  const rtBadge =
    rtStatus === 'live'
      ? { label: 'Real-Time', dot: '#10B981', fg: isDark ? '#34D399' : '#047857', bg: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5' }
      : rtStatus === 'offline'
        ? { label: 'Offline', dot: '#EF4444', fg: isDark ? '#F87171' : '#DC2626', bg: isDark ? 'rgba(239,68,68,0.16)' : '#FEF2F2' }
        : { label: 'Menyambung…', dot: '#F59E0B', fg: isDark ? '#FBBF24' : '#B45309', bg: isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7' };

  const noPeer = activeMode === 'private' && !activePeerId;
  const charLen = draft.length;
  const canSend =
    !sending &&
    !isStudentLockedOut &&
    !noPeer &&
    !migrationRequired &&
    cooldownSec <= 0 &&
    draft.trim().length > 0 &&
    charLen <= MAX_CHARS;

  const renderMessageItem = ({ item }) => {
    const isMe = String(item.sender_id) === myUserId;
    const sender = resolveSender(item.sender_id);
    const isMsgTeacher =
      String(item.sender_id) === teacherId || sender.is_class_teacher || sender.role === 'teacher';
    const isDeleting = deletingIds.has(item.id);
    const timeStr = formatChatTimestamp(item.created_at);

    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        <View style={styles.msgAvatarWrap}>{renderParticipantAvatar(sender, 32)}</View>
        <View style={[styles.msgCol, isMe && styles.msgColMe]}>
          <View style={[styles.msgMeta, isMe && styles.msgMetaMe]}>
            <Text style={[styles.msgSender, { color: theme.text }]} numberOfLines={1}>
              {sender.full_name}
            </Text>
            {isMsgTeacher ? (
              <View style={[styles.roleBadge, { backgroundColor: isDark ? 'rgba(16,185,129,0.22)' : '#ECFDF5' }]}>
                <Text style={[styles.roleBadgeTxt, { color: isDark ? '#34D399' : '#047857' }]}>Guru</Text>
              </View>
            ) : null}
            <Text style={[styles.msgTime, { color: theme.muted }]}>{timeStr}</Text>

            {/* Tombol Hapus Pesan — khusus role Guru (disembunyikan untuk Siswa) */}
            {isTeacher ? (
              <TouchableOpacity
                onPress={() => handleDeleteMessage(item)}
                disabled={isDeleting}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={[
                  styles.delBtn,
                  { backgroundColor: isDark ? 'rgba(239,68,68,0.16)' : '#FEF2F2', opacity: isDeleting ? 0.5 : 1 },
                ]}
                accessibilityLabel="Hapus pesan"
              >
                <Ionicons name="trash-outline" size={13} color={isDark ? '#F87171' : '#DC2626'} />
              </TouchableOpacity>
            ) : null}
          </View>

          <View
            style={[
              styles.msgBubble,
              isMe
                ? { backgroundColor: '#059669', borderColor: '#059669' }
                : isMsgTeacher
                  ? {
                      backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#F0FDF4',
                      borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#BBF7D0',
                    }
                  : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.msgText, { color: isMe ? '#FFFFFF' : theme.text }]}>
              {item.content}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderListEmpty = () => {
    if (migrationRequired) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIco, { backgroundColor: theme.amberSoft }]}>
            <Ionicons name="server-outline" size={28} color={theme.amberDark} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Database Chat Belum Diaktifkan</Text>
          <Text style={[styles.emptySub, { color: theme.muted }]}>
            {errorBanner || 'Jalankan migrasi supabase/migration_v150_class_chat.sql di Supabase SQL Editor.'}
          </Text>
          <TouchableOpacity onPress={loadConversation} style={[styles.retryBtn, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <Ionicons name="refresh" size={14} color={theme.text} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (noPeer) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIco, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={28} color={theme.accentDark} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            {isTeacher ? 'Belum Ada Siswa di Kelas Ini' : 'Guru Pengampu Belum Tersedia'}
          </Text>
          <Text style={[styles.emptySub, { color: theme.muted }]}>
            {isTeacher
              ? `Bagikan kode kelas ${classObj?.join_code || ''} agar siswa dapat bergabung dan memulai pesan privat.`
              : 'Muat ulang beberapa saat lagi untuk menghubungi Guru pengampu kelasmu.'}
          </Text>
        </View>
      );
    }

    if (loadingInitial) {
      return (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="small" color={theme.accent} />
          <Text style={[styles.emptySub, { color: theme.muted, marginTop: 8 }]}>Memuat percakapan…</Text>
        </View>
      );
    }

    if (errorBanner) {
      return (
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIco, { backgroundColor: theme.dangerSoft }]}>
            <Ionicons name="cloud-offline-outline" size={28} color={theme.danger} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Gagal Memuat Pesan</Text>
          <Text style={[styles.emptySub, { color: theme.muted }]}>{errorBanner}</Text>
          <TouchableOpacity onPress={loadConversation} style={[styles.retryBtn, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <Ionicons name="refresh" size={14} color={theme.text} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.emptyWrap}>
        <View style={[styles.emptyIco, { backgroundColor: theme.accentSoft }]}>
          <Ionicons
            name={activeMode === 'group' ? 'chatbubbles-outline' : 'chatbubble-ellipses-outline'}
            size={28}
            color={theme.accentDark}
          />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.text }]}>
          {activeMode === 'group' ? 'Belum Ada Pesan di Diskusi Kelas' : 'Belum Ada Pesan Privat'}
        </Text>
        <Text style={[styles.emptySub, { color: theme.muted }]}>
          {activeMode === 'group'
            ? 'Mulai tanya jawab materi Ekonomi atau pengumuman kelas bersama Guru & teman sekelas.'
            : isTeacher
              ? 'Kirim bimbingan pribadi atau umpan balik langsung kepada siswa ini.'
              : 'Tanyakan materi yang belum kamu pahami secara privat langsung ke Guru kelasmu.'}
        </Text>
      </View>
    );
  };

  const memberCount = Math.max(participantsMap.size, studentsList.length + (teacherInfo ? 1 : 0));

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={keyboardVerticalOffset}
      style={[styles.kav, { backgroundColor: theme.bg }]}
    >
      {/* Header sub-tab opsional + status Realtime + kontrol kunci diskusi (Guru) */}
      <View style={[styles.topBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {showModeTabs ? (
          <View style={[styles.modeBar, { backgroundColor: theme.bgSoft }]}>
            <TouchableOpacity
              onPress={() => setMode('group')}
              style={[
                styles.modeBtn,
                activeMode === 'group' && { backgroundColor: theme.card, ...UI.subtleShadow },
              ]}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={14}
                color={activeMode === 'group' ? '#059669' : theme.muted}
              />
              <Text
                style={[
                  styles.modeBtnTxt,
                  { color: activeMode === 'group' ? theme.text : theme.muted },
                ]}
                numberOfLines={1}
              >
                Diskusi Kelas
              </Text>
              {hasUnreadGroup && activeMode !== 'group' ? <View style={styles.unreadDot} /> : null}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMode('private')}
              style={[
                styles.modeBtn,
                activeMode === 'private' && { backgroundColor: theme.card, ...UI.subtleShadow },
              ]}
            >
              <Ionicons
                name="chatbubble-outline"
                size={14}
                color={activeMode === 'private' ? '#059669' : theme.muted}
              />
              <Text
                style={[
                  styles.modeBtnTxt,
                  { color: activeMode === 'private' ? theme.text : theme.muted },
                ]}
                numberOfLines={1}
              >
                Pesan Privat
              </Text>
              {(hasUnreadPrivate || unreadStudentIds.size > 0) && activeMode !== 'private' ? (
                <View style={styles.unreadDot} />
              ) : null}
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.threadHeaderRow}>
          {activeMode === 'group' ? (
            <View style={styles.threadInfo}>
              <View style={[styles.threadIconBox, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name="chatbubbles" size={16} color={theme.accentDark} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <Text style={[styles.threadTitle, { color: theme.text }]} numberOfLines={1}>
                    Diskusi · {classObj?.name || 'Kelas'}
                  </Text>
                  {isChatLocked ? (
                    <View style={[styles.lockedPill, { backgroundColor: theme.amberSoft }]}>
                      <Ionicons name="lock-closed" size={10} color={theme.amberDark} />
                      <Text style={[styles.lockedPillTxt, { color: theme.amberDark }]}>Terkunci</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.threadSub, { color: theme.muted }]} numberOfLines={1}>
                  {memberCount} anggota · Guru &amp; siswa terdaftar
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.threadInfo}>
              {activePeerInfo ? (
                renderParticipantAvatar(activePeerInfo, 34)
              ) : (
                <View style={[styles.threadIconBox, { backgroundColor: theme.indigoSoft }]}>
                  <Ionicons name="person" size={16} color={theme.indigo} />
                </View>
              )}
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[styles.threadTitle, { color: theme.text }]} numberOfLines={1}>
                    {activePeerInfo ? activePeerInfo.full_name : 'Pesan Privat Guru-Siswa'}
                  </Text>
                  {activePeerInfo ? (
                    <View
                      style={[
                        styles.roleBadge,
                        {
                          backgroundColor: activePeerInfo.is_class_teacher
                            ? isDark
                              ? 'rgba(16,185,129,0.22)'
                              : '#ECFDF5'
                            : theme.indigoSoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleBadgeTxt,
                          {
                            color: activePeerInfo.is_class_teacher
                              ? isDark
                                ? '#34D399'
                                : '#047857'
                              : theme.indigo,
                          },
                        ]}
                      >
                        {activePeerInfo.is_class_teacher ? 'Guru' : 'Siswa'}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.threadSub, { color: theme.muted }]} numberOfLines={1}>
                  {isTeacher
                    ? 'Obrolan privat 1-on-1 dengan siswa kelas ini'
                    : 'Obrolan privat 1-on-1 langsung dengan Guru'}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.headerActions}>
            {/* Tombol Kunci/Buka Diskusi — KHUSUS ROLE GURU (disembunyikan untuk Siswa) */}
            {isTeacher && activeMode === 'group' ? (
              <TouchableOpacity
                onPress={handleToggleLock}
                disabled={togglingLock}
                style={[
                  styles.lockToggleBtn,
                  {
                    backgroundColor: isChatLocked ? '#059669' : theme.amberSoft,
                    borderColor: isChatLocked ? '#059669' : theme.amber,
                    opacity: togglingLock ? 0.6 : 1,
                  },
                ]}
              >
                <Ionicons
                  name={isChatLocked ? 'lock-open-outline' : 'lock-closed-outline'}
                  size={13}
                  color={isChatLocked ? '#FFFFFF' : theme.amberDark}
                />
                <Text
                  style={[
                    styles.lockToggleTxt,
                    { color: isChatLocked ? '#FFFFFF' : theme.amberDark },
                  ]}
                >
                  {isChatLocked ? 'Buka Diskusi' : 'Kunci Diskusi'}
                </Text>
              </TouchableOpacity>
            ) : null}

            <View style={[styles.rtPill, { backgroundColor: rtBadge.bg }]}>
              <View style={[styles.rtDot, { backgroundColor: rtBadge.dot }]} />
              <Text style={[styles.rtTxt, { color: rtBadge.fg }]}>{rtBadge.label}</Text>
            </View>
          </View>
        </View>

        {/* Pemilih Siswa khusus Guru pada mode Pesan Privat */}
        {isTeacher && activeMode === 'private' && studentsList.length > 0 ? (
          <View style={styles.studentStripWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.studentStrip}
            >
              {studentsList.map((st) => {
                const act = st.id === selectedStudentId;
                const hasUnread = unreadStudentIds.has(st.id);
                return (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => {
                      setSelectedStudentId(st.id);
                      setUnreadStudentIds((prev) => {
                        if (!prev.has(st.id)) return prev;
                        const next = new Set(prev);
                        next.delete(st.id);
                        if (next.size === 0) setHasUnreadPrivate(false);
                        return next;
                      });
                    }}
                    style={[
                      styles.studentChip,
                      {
                        backgroundColor: act ? '#059669' : theme.bgSoft,
                        borderColor: act ? '#059669' : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color: act ? '#FFFFFF' : theme.text,
                        maxWidth: 130,
                      }}
                      numberOfLines={1}
                    >
                      {st.full_name}
                    </Text>
                    {hasUnread && !act ? <View style={styles.unreadDot} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {studentsList.length > 4 ? (
              <TouchableOpacity
                onPress={() => setStudentPickerOpen(true)}
                style={[styles.searchPeerBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                accessibilityLabel="Cari siswa"
              >
                <Ionicons name="search" size={14} color={theme.text} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Feed Pesan Real-Time (FlatList murni) */}
      <View style={styles.feedContainer}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMessageItem}
          contentContainerStyle={[
            styles.feedContent,
            messages.length === 0 && styles.feedContentEmpty,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onScroll={(ev) => {
            const { contentOffset, contentSize, layoutMeasurement } = ev.nativeEvent;
            const distFromBottom = contentSize.height - contentOffset.y - layoutMeasurement.height;
            const atBottom = distFromBottom < 80;
            isAtBottomRef.current = atBottom;
            if (atBottom && hasUnreadBelow) {
              setHasUnreadBelow(false);
            }
          }}
          scrollEventThrottle={120}
          ListHeaderComponent={
            hasMore ? (
              <View style={styles.loadMoreWrap}>
                <TouchableOpacity
                  onPress={handleLoadOlder}
                  disabled={loadingOlder}
                  style={[styles.loadMoreBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  {loadingOlder ? (
                    <ActivityIndicator size="small" color={theme.accent} />
                  ) : (
                    <Ionicons name="time-outline" size={14} color={theme.text} />
                  )}
                  <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>
                    {loadingOlder ? 'Memuat pesan lama…' : 'Muat pesan lama'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
          ListEmptyComponent={renderListEmpty}
        />

        {hasUnreadBelow ? (
          <TouchableOpacity
            onPress={() => {
              setHasUnreadBelow(false);
              isAtBottomRef.current = true;
              scrollToBottom(true);
            }}
            style={styles.jumpPill}
          >
            <Ionicons name="arrow-down" size={14} color="#FFFFFF" />
            <Text style={styles.jumpPillTxt}>Pesan baru</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Banner Status Terkunci (jelas bagi Siswa & info bagi Guru) */}
      {activeMode === 'group' && isChatLocked ? (
        <View
          style={[
            styles.lockBanner,
            {
              backgroundColor: isTeacher
                ? isDark
                  ? 'rgba(245,158,11,0.16)'
                  : '#FFFBEB'
                : isDark
                  ? 'rgba(239,68,68,0.16)'
                  : '#FEF2F2',
              borderTopColor: isTeacher ? theme.amber : theme.danger,
            },
          ]}
        >
          <Ionicons
            name="lock-closed"
            size={15}
            color={isTeacher ? theme.amberDark : theme.danger}
          />
          <Text
            style={[
              styles.lockBannerTxt,
              { color: isTeacher ? (isDark ? '#FDE68A' : '#92400E') : (isDark ? '#FCA5A5' : '#991B1B') },
            ]}
          >
            {isTeacher
              ? 'Diskusi kelas sedang dikunci untuk siswa. Hanya Guru yang dapat mengirim pesan.'
              : 'Diskusi kelas sedang dikunci oleh Guru. Kamu tetap dapat membaca pesan atau menghubungi Guru melalui Pesan Privat.'}
          </Text>
        </View>
      ) : null}

      {/* Composer Input */}
      <View
        style={[
          styles.composerWrap,
          { backgroundColor: theme.card, borderTopColor: theme.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            editable={!isStudentLockedOut && !noPeer && !migrationRequired}
            multiline
            maxLength={MAX_CHARS}
            placeholder={
              isStudentLockedOut
                ? 'Diskusi kelas sedang dikunci oleh Guru'
                : noPeer
                  ? 'Pilih siswa terlebih dahulu…'
                  : activeMode === 'group'
                    ? 'Tulis pesan di Diskusi Kelas…'
                    : 'Tulis pesan privat…'
            }
            placeholderTextColor={theme.muted}
            style={[
              styles.input,
              {
                backgroundColor: isStudentLockedOut ? theme.bgSoft : theme.inputBg,
                borderColor: theme.border,
                color: theme.text,
                opacity: isStudentLockedOut || noPeer ? 0.65 : 1,
              },
            ]}
            onFocus={() => {
              if (messages.length > 0) scrollToBottom(true);
            }}
          />
          {charLen >= 800 ? (
            <Text
              style={[
                styles.charCounter,
                { color: charLen >= 980 ? theme.danger : charLen >= 900 ? theme.amberDark : theme.muted },
              ]}
            >
              {charLen} / {MAX_CHARS}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={handleSend}
          disabled={!canSend}
          style={[
            styles.sendBtn,
            {
              backgroundColor: canSend ? '#059669' : theme.borderStrong,
              opacity: canSend ? 1 : 0.65,
            },
          ]}
          accessibilityLabel="Kirim pesan"
        >
          {sending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : cooldownSec > 0 ? (
            <Text style={styles.cooldownTxt}>{cooldownSec}d</Text>
          ) : (
            <Ionicons name="send" size={17} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* Modal Cari Siswa (khusus Guru bila siswa > 4) */}
      <Modal
        visible={studentPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStudentPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 15.5, fontWeight: '800', color: theme.text }}>
                Pilih Siswa ({studentsList.length})
              </Text>
              <TouchableOpacity onPress={() => setStudentPickerOpen(false)}>
                <Ionicons name="close" size={20} color={theme.muted} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={studentSearch}
              onChangeText={setStudentSearch}
              placeholder="Cari nama siswa…"
              placeholderTextColor={theme.muted}
              style={[
                styles.searchInput,
                { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
              ]}
            />
            <ScrollView style={{ maxHeight: 300 }} contentContainerStyle={{ gap: 6 }}>
              {filteredStudents.map((st) => {
                const act = st.id === selectedStudentId;
                return (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => {
                      setSelectedStudentId(st.id);
                      setStudentPickerOpen(false);
                      setStudentSearch('');
                    }}
                    style={[
                      styles.modalStudentRow,
                      {
                        backgroundColor: act ? theme.accentSoft : theme.bgSoft,
                        borderColor: act ? '#059669' : theme.border,
                      },
                    ]}
                  >
                    {renderParticipantAvatar(st, 30)}
                    <Text style={{ flex: 1, fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                      {st.full_name}
                    </Text>
                    {unreadStudentIds.has(st.id) ? <View style={styles.unreadDot} /> : null}
                  </TouchableOpacity>
                );
              })}
              {filteredStudents.length === 0 ? (
                <Text style={{ textAlign: 'center', color: theme.muted, paddingVertical: 16, fontSize: 12.5 }}>
                  Siswa tidak ditemukan.
                </Text>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  kav: { flex: 1 },
  topBar: {
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  modeBar: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  modeBtnTxt: { fontSize: 12.5, fontWeight: '800' },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  threadHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  threadInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  threadIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadTitle: { fontSize: 13.5, fontWeight: '800', flexShrink: 1 },
  threadSub: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lockToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  lockToggleTxt: { fontSize: 11, fontWeight: '800' },
  lockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 99,
  },
  lockedPillTxt: { fontSize: 10, fontWeight: '800' },
  rtPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
  },
  rtDot: { width: 6, height: 6, borderRadius: 3 },
  rtTxt: { fontSize: 10.5, fontWeight: '800' },
  studentStripWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  studentStrip: {
    gap: 6,
    paddingRight: 8,
  },
  studentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  searchPeerBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedContainer: {
    flex: 1,
    position: 'relative',
  },
  feedContent: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  feedContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  loadMoreWrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  loadMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    maxWidth: '92%',
  },
  msgRowMe: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  msgAvatarWrap: {
    marginTop: 2,
  },
  msgCol: {
    flexShrink: 1,
    alignItems: 'flex-start',
    gap: 4,
  },
  msgColMe: {
    alignItems: 'flex-end',
  },
  msgMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  msgMetaMe: {
    flexDirection: 'row-reverse',
  },
  msgSender: {
    fontSize: 11.5,
    fontWeight: '800',
    maxWidth: 150,
  },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 99,
  },
  roleBadgeTxt: {
    fontSize: 10,
    fontWeight: '800',
  },
  msgTime: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  delBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgBubble: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 15,
    borderWidth: 1,
  },
  msgText: {
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 19.5,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  emptyIco: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 4,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  jumpPill: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    elevation: 4,
    shadowColor: '#0F172A',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  jumpPillTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderTopWidth: 1.5,
  },
  lockBannerTxt: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 16.5,
  },
  composerWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  input: {
    minHeight: 42,
    maxHeight: 108,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 13.5,
    fontWeight: '600',
  },
  charCounter: {
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'right',
    marginTop: 3,
    marginRight: 4,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cooldownTxt: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 12,
    fontSize: 13,
    fontWeight: '600',
  },
  modalStudentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
});
