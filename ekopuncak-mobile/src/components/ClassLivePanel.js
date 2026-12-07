// Pure React Native Class Live (Zoom / Google Meet / Teams / LiveKit) & Auto-Attendance Panel
// Aligned 1:1 with supabase/migration_v151_class_live.sql & Web class-live-panel.js.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { File as ExpoFile, Paths } from 'expo-file-system';
import { UI } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import AvatarRenderer from './AvatarRenderer';
import {
  HISTORY_LIMIT,
  LIVE_PROVIDERS,
  MAX_TITLE_CHARS,
  MAX_URL_CHARS,
  buildAttendanceCsv,
  endLiveSession,
  fetchActiveSession,
  fetchActiveSessionsForClasses,
  fetchMyAttendance,
  fetchMyAttendanceForSessions,
  fetchSessionAttendance,
  fetchSessionHistory,
  formatClockHm,
  formatDurationClock,
  formatSessionDateRange,
  getProviderMeta,
  openMeetingUrlMobile,
  recordAttendance,
  startLiveSession,
  subscribeClassLive,
  subscribeClassesLiveOverview,
  validateMeetingUrl,
} from '../utils/class-live-service';

const PROVIDER_LIST = [
  LIVE_PROVIDERS.gmeet,
  LIVE_PROVIDERS.zoom,
  LIVE_PROVIDERS.teams,
  LIVE_PROVIDERS.livekit,
];

function showOpenUrlFallbackAlert(session, errorMsg, validatedUrl) {
  const prov = getProviderMeta(session?.provider);
  Alert.alert(
    `Gagal Membuka ${prov.name}`,
    errorMsg ||
      `Aplikasi ${prov.name} atau browser tidak dapat dibuka otomatis di perangkat ini. Kamu bisa menyalin atau membagikan tautan rapat untuk membukanya secara manual.`,
    [
      {
        text: 'Bagikan / Salin Link',
        onPress: () => {
          Share.share({
            message: `${session?.title || 'Kelas Live EkoPuncak'}\n${validatedUrl || session?.meeting_url || ''}`,
          }).catch(() => {});
        },
      },
      { text: 'Tutup', style: 'cancel' },
    ]
  );
}

/**
 * Helper terpadu saat Siswa menekan tombol "Gabung Kelas":
 * 1. Validasi ketat tautan https://
 * 2. Kirim absensi otomatis idempoten/upsert ke Supabase (`record_live_attendance` / upsert)
 * 3. Buka aplikasi Zoom / Google Meet via `Linking.openURL` dengan fallback alert ramah
 */
export async function executeStudentJoinLiveClass({
  session,
  studentId,
  onAttendanceRecorded,
  showToast,
}) {
  if (!session) return { ok: false };

  const urlCheck = validateMeetingUrl(session.meeting_url);
  if (!urlCheck.ok) {
    Alert.alert('Tautan Rapat Tidak Valid', urlCheck.error || 'Hanya tautan aman https:// yang diizinkan.');
    return { ok: false, error: urlCheck.error };
  }

  let attendanceRecord = null;
  // (a) Kirim absensi otomatis idempoten/upsert untuk sesi yang berstatus live
  if (session.status === 'live' && studentId) {
    const rec = await recordAttendance({
      sessionId: session.id,
      classId: session.class_id,
      studentId,
    });
    if (rec.ok && rec.attendance) {
      attendanceRecord = rec.attendance;
      if (typeof onAttendanceRecorded === 'function') {
        try {
          onAttendanceRecorded(rec.attendance);
        } catch (e) {}
      }
      if (typeof showToast === 'function') {
        showToast(`Hadir tercatat • ${formatClockHm(rec.attendance.joined_at)}`);
      }
    } else if (rec.errorCode === 'RLS_DENIED') {
      Alert.alert('Akses Ditolak', rec.error || 'Kamu tidak terdaftar di kelas ini atau sesi telah berakhir.');
      return { ok: false, error: rec.error };
    } else if (rec.error && typeof showToast === 'function') {
      showToast(rec.error);
    }
  }

  // (b) Buka aplikasi Zoom / Google Meet / Teams via Linking.openURL
  const openRes = await openMeetingUrlMobile(urlCheck.url);
  if (!openRes.ok) {
    showOpenUrlFallbackAlert(session, openRes.error, urlCheck.url);
    return { ok: false, attendance: attendanceRecord, error: openRes.error };
  }

  return { ok: true, attendance: attendanceRecord, url: openRes.url };
}

/**
 * Banner kompak Kelas Live Aktif untuk Siswa (ditampilkan di Ruang Belajar & Beranda).
 */
export function StudentLiveQuickBanner({
  session,
  className = '',
  teacherName = '',
  studentId = '',
  myAttendance = null,
  onAttendanceRecorded = null,
}) {
  const { theme, isDark, showToast } = useTheme();
  const [joining, setJoining] = useState(false);
  const joiningRef = useRef(false);
  const sessionStatus = session?.status || '';
  const sessionStartedAt = session?.started_at || '';
  const [clockText, setClockText] = useState(() => formatDurationClock(sessionStartedAt));

  useEffect(() => {
    if (sessionStatus !== 'live' || !sessionStartedAt) return undefined;
    setClockText(formatDurationClock(sessionStartedAt));
    const timer = setInterval(() => {
      setClockText(formatDurationClock(sessionStartedAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStatus, sessionStartedAt]);

  if (!session || (session.status !== 'live' && session.status !== 'scheduled')) return null;

  const prov = getProviderMeta(session.provider);
  const isLive = session.status === 'live';
  const hasJoined = Boolean(
    myAttendance &&
      myAttendance.joined_at &&
      (!myAttendance.session_id || String(myAttendance.session_id) === String(session.id))
  );
  const joinedHm = hasJoined ? formatClockHm(myAttendance.joined_at) : '';

  const handleJoin = async () => {
    if (joiningRef.current || joining) return;
    joiningRef.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setJoining(true);
    try {
      await executeStudentJoinLiveClass({
        session,
        studentId,
        onAttendanceRecorded,
        showToast,
      });
    } finally {
      joiningRef.current = false;
      setJoining(false);
    }
  };

  return (
    <View
      style={[
        styles.quickBanner,
        {
          backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : '#FFF5F5',
          borderColor: isDark ? 'rgba(248,113,113,0.4)' : '#FECACA',
        },
      ]}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <View style={[styles.livePill, !isLive && { backgroundColor: '#4F46E5' }]}>
            <View style={styles.liveDotWhite} />
            <Text style={styles.livePillTxt}>{isLive ? 'LIVE' : 'TERJADWAL'}</Text>
          </View>
          <View
            style={[
              styles.provPill,
              { backgroundColor: isDark ? prov.darkBg : prov.softBg },
            ]}
          >
            <Text style={[styles.provPillTxt, { color: isDark ? prov.darkColor : prov.color }]}>
              {prov.name}
            </Text>
          </View>
          {isLive ? (
            <Text style={[styles.timerChip, { color: theme.muted }]}>{clockText}</Text>
          ) : null}
        </View>

        <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.text }} numberOfLines={1}>
          {session.title}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }} numberOfLines={1}>
            {[className, teacherName].filter(Boolean).join(' · ') || 'Kelas Live Aktif'}
          </Text>
          {hasJoined ? (
            <View style={[styles.joinedBadge, { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5' }]}>
              <Ionicons name="checkmark-circle" size={11} color="#059669" />
              <Text style={{ fontSize: 10.5, fontWeight: '800', color: isDark ? '#34D399' : '#047857' }}>
                Hadir • {joinedHm}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        onPress={handleJoin}
        disabled={joining}
        activeOpacity={0.85}
        style={[styles.quickJoinBtn, { opacity: joining ? 0.7 : 1 }]}
      >
        {joining ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="videocam" size={14} color="#FFFFFF" />
            <Text style={styles.quickJoinTxt}>{hasJoined ? 'Gabung Ulang' : 'Gabung Kelas'}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

async function exportAttendanceCsvMobile({ classObj, session, attendance, roster, showToast }) {
  const csv = buildAttendanceCsv({ classObj, session, attendance, roster });
  const safeClass = String(classObj?.name || 'Kelas').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 36);
  const safeTitle = String(session?.title || 'Sesi_Live').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 36);
  const dateTag = String(session?.started_at || new Date().toISOString()).slice(0, 10);
  const filename = `Absensi_Live_${safeClass}_${safeTitle}_${dateTag}.csv`;

  try {
    const canShare = typeof Sharing?.isAvailableAsync === 'function' ? await Sharing.isAvailableAsync() : false;
    if (canShare && ExpoFile && Paths?.cache) {
      const target = new ExpoFile(Paths.cache, filename);
      target.write(csv);
      await Sharing.shareAsync(target.uri, {
        mimeType: 'text/csv',
        dialogTitle: `Ekspor ${filename}`,
      });
      if (typeof showToast === 'function') showToast('Rekap absensi CSV siap dibagikan!');
      return;
    }
  } catch (e) {}

  try {
    await Share.share({
      title: filename,
      message: csv.replace(/^\uFEFF/, ''),
    });
  } catch (e) {
    Alert.alert('Gagal Ekspor', 'Tidak dapat membagikan file rekap absensi saat ini.');
  }
}

export default function ClassLivePanel({
  classObj,
  allClasses = [],
  user,
  roster = [],
  onSessionStateChanged = null,
  isActive = true,
}) {
  const { theme, isDark, showToast } = useTheme();

  const classId = String(classObj?.id || '');
  const teacherId = String(classObj?.teacher_id || '');
  const myUserId = String(user?.id || '');
  const isTeacher = Boolean(
    user?.role === 'teacher' && myUserId && (!teacherId || myUserId === teacherId)
  );

  const allClassMap = useMemo(() => {
    const m = new Map();
    if (classObj?.id) m.set(String(classObj.id), classObj);
    (Array.isArray(allClasses) ? allClasses : []).forEach((c) => {
      if (c?.id) m.set(String(c.id), c);
    });
    return m;
  }, [allClasses, classObj]);

  const overviewClassIdsKey = useMemo(() => {
    const ids = Array.from(allClassMap.keys()).sort();
    return ids.join(',');
  }, [allClassMap]);

  const [loading, setLoading] = useState(true);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [activeSession, setActiveSession] = useState(null);
  const [activeScheduleList, setActiveScheduleList] = useState([]);
  const [liveAttendance, setLiveAttendance] = useState([]);
  const [myAttendanceMap, setMyAttendanceMap] = useState(() => new Map());
  const [historySessions, setHistorySessions] = useState([]);
  const [rtStatus, setRtStatus] = useState('connecting');

  // Form Guru
  const [draftTitle, setDraftTitle] = useState('');
  const [draftUrl, setDraftUrl] = useState('');
  const [draftProvider, setDraftProvider] = useState('gmeet');
  const [detectedProvider, setDetectedProvider] = useState(null);
  const [urlError, setUrlError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [joiningSessionId, setJoiningSessionId] = useState('');

  // Modal Detail Hadir Riwayat (Guru)
  const [historyDetailSession, setHistoryDetailSession] = useState(null);
  const [historyDetailRows, setHistoryDetailRows] = useState([]);
  const [historyDetailLoading, setHistoryDetailLoading] = useState(false);

  // Live duration clock tick
  const [tickNow, setTickNow] = useState(() => Date.now());

  const mountedRef = useRef(true);
  const joiningRef = useRef(false);
  const activeSessionRef = useRef(activeSession);
  const rosterRef = useRef(roster);
  const onSessionStateChangedRef = useRef(onSessionStateChanged);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    rosterRef.current = roster;
  }, [roster]);

  useEffect(() => {
    onSessionStateChangedRef.current = onSessionStateChanged;
  }, [onSessionStateChanged]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const hasAnyLiveSession = Boolean(
    (activeSession && activeSession.status === 'live') ||
      activeScheduleList.some((s) => s.status === 'live')
  );

  useEffect(() => {
    if (!hasAnyLiveSession) return undefined;
    const id = setInterval(() => {
      if (mountedRef.current) setTickNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [hasAnyLiveSession]);

  const notifyParent = useCallback((sess, myAtt = null) => {
    if (typeof onSessionStateChangedRef.current === 'function') {
      try {
        onSessionStateChangedRef.current(sess, myAtt);
      } catch (e) {}
    }
  }, []);

  const refreshAttendanceForActive = useCallback(
    async (targetSession) => {
      const sess = targetSession || activeSessionRef.current;
      if (!sess || !sess.id) return;
      if (isTeacher) {
        const res = await fetchSessionAttendance(sess.id, rosterRef.current);
        if (mountedRef.current && res.ok) {
          setLiveAttendance(res.attendance || []);
        }
      } else if (myUserId) {
        const res = await fetchMyAttendance(sess.id, myUserId);
        if (mountedRef.current && res.ok && res.attendance) {
          setMyAttendanceMap((prev) => {
            const next = new Map(prev);
            next.set(String(sess.id), res.attendance);
            return next;
          });
          notifyParent(sess, res.attendance);
        }
      }
    },
    [isTeacher, myUserId, notifyParent]
  );

  const loadAll = useCallback(async () => {
    if (!classId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorBanner('');
    setMigrationRequired(false);

    const classIdsForSchedule = overviewClassIdsKey
      ? overviewClassIdsKey.split(',').filter(Boolean)
      : [classId];

    const [actRes, allActRes, histRes] = await Promise.all([
      fetchActiveSession(classId),
      !isTeacher && classIdsForSchedule.length > 0
        ? fetchActiveSessionsForClasses(classIdsForSchedule)
        : Promise.resolve({ ok: true, sessions: [] }),
      fetchSessionHistory(classId, { limit: HISTORY_LIMIT, includeCounts: isTeacher }),
    ]);

    if (!mountedRef.current) return;

    if (!actRes.ok && actRes.errorCode === 'MIGRATION_REQUIRED') {
      setLoading(false);
      setMigrationRequired(true);
      setErrorBanner(actRes.error || '');
      return;
    }

    if (!actRes.ok) {
      setErrorBanner(actRes.error || '');
    }

    const currentLive = actRes.ok ? actRes.session : null;
    const currentScheduled = actRes.ok && Array.isArray(actRes.scheduled) ? actRes.scheduled : [];
    const combinedSchedule = !isTeacher && allActRes?.ok
      ? allActRes.sessions || []
      : [currentLive, ...currentScheduled].filter(Boolean);

    // Pastikan sesi dari kelas terpilih tampil paling atas
    combinedSchedule.sort((a, b) => {
      const aCur = String(a.class_id) === classId ? 0 : 1;
      const bCur = String(b.class_id) === classId ? 0 : 1;
      if (aCur !== bCur) return aCur - bCur;
      const aLive = a.status === 'live' ? 0 : 1;
      const bLive = b.status === 'live' ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;
      return Date.parse(b.started_at || 0) - Date.parse(a.started_at || 0);
    });

    setActiveSession(currentLive);
    setActiveScheduleList(combinedSchedule);
    setHistorySessions(histRes?.ok ? histRes.sessions || [] : []);

    let myAttForCurrent = null;
    if (isTeacher) {
      if (currentLive) {
        const attRes = await fetchSessionAttendance(currentLive.id, rosterRef.current);
        if (!mountedRef.current) return;
        setLiveAttendance(attRes?.ok ? attRes.attendance || [] : []);
      } else {
        setLiveAttendance([]);
      }
    } else if (myUserId && combinedSchedule.length > 0) {
      const myRes = await fetchMyAttendanceForSessions(
        combinedSchedule.map((s) => s.id),
        myUserId
      );
      if (!mountedRef.current) return;
      const map = myRes?.ok && myRes.map ? myRes.map : new Map();
      setMyAttendanceMap(map);
      if (currentLive) {
        myAttForCurrent = map.get(String(currentLive.id)) || null;
      }
    } else {
      setMyAttendanceMap(new Map());
    }

    setLoading(false);
    notifyParent(currentLive, myAttForCurrent);
  }, [classId, isTeacher, myUserId, notifyParent, overviewClassIdsKey]);

  useEffect(() => {
    if (!isActive) return;
    loadAll();
  }, [isActive, loadAll]);

  // Supabase Realtime subscriptions + pembersihan `removeChannel` rapi saat unmount atau pindah tab
  useEffect(() => {
    if (!classId || !isActive) return undefined;
    let alive = true;
    setRtStatus('connecting');

    const unsubMain = subscribeClassLive(classId, {
      onSessionChange: async (payload) => {
        if (!alive || !mountedRef.current || !payload) return;
        const evt = payload.eventType;
        const nextRow = payload.new || null;
        const oldRow = payload.old || null;

        if (evt === 'DELETE' && oldRow) {
          setActiveScheduleList((prev) => prev.filter((s) => s.id !== oldRow.id));
          if (activeSessionRef.current && activeSessionRef.current.id === oldRow.id) {
            setActiveSession(null);
            setLiveAttendance([]);
            notifyParent(null, null);
          }
          return;
        }

        if (nextRow && String(nextRow.class_id || '') === classId) {
          if (nextRow.status === 'live' || nextRow.status === 'scheduled') {
            setActiveScheduleList((prev) => {
              const filtered = prev.filter((s) => s.id !== nextRow.id);
              return [nextRow, ...filtered];
            });
            if (nextRow.status === 'live') {
              const isNew = !activeSessionRef.current || activeSessionRef.current.id !== nextRow.id;
              setActiveSession(nextRow);
              if (isNew) setLiveAttendance([]);
              notifyParent(nextRow, null);
              if (isNew) await refreshAttendanceForActive(nextRow);
            }
          } else if (nextRow.status === 'ended') {
            setActiveScheduleList((prev) => prev.filter((s) => s.id !== nextRow.id));
            if (activeSessionRef.current && activeSessionRef.current.id === nextRow.id) {
              setActiveSession(null);
              setLiveAttendance([]);
              notifyParent(null, null);
              if (!isTeacher) {
                showToast('Sesi Kelas Live telah diakhiri oleh Guru.');
              }
            }
            const histRes = await fetchSessionHistory(classId, {
              limit: HISTORY_LIMIT,
              includeCounts: isTeacher,
            });
            if (alive && mountedRef.current && histRes.ok) {
              setHistorySessions(histRes.sessions || []);
            }
          }
        }
      },
      onAttendanceChange: async (payload) => {
        if (!alive || !mountedRef.current || !payload) return;
        const row = payload.new || payload.old || null;
        const cur = activeSessionRef.current;
        if (!row || !cur || String(row.session_id || '') !== String(cur.id)) return;
        if (isTeacher) {
          await refreshAttendanceForActive(cur);
        } else if (String(row.student_id || '') === myUserId && payload.new) {
          setMyAttendanceMap((prev) => {
            const next = new Map(prev);
            next.set(String(cur.id), payload.new);
            return next;
          });
        }
      },
      onStatus: (st) => {
        if (!alive || !mountedRef.current) return;
        setRtStatus(
          st === 'SUBSCRIBED'
            ? 'live'
            : st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED'
              ? 'offline'
              : 'connecting'
        );
      },
    });

    // Untuk siswa multi-kelas: sinkronkan juga sesi live dari kelas lain agar jadwal selalu segar
    const otherIds = !isTeacher
      ? overviewClassIdsKey
          .split(',')
          .filter((id) => id && id !== classId)
      : [];

    const unsubOther =
      otherIds.length > 0
        ? subscribeClassesLiveOverview(otherIds, {
            onSessionChange: (payload) => {
              if (!alive || !mountedRef.current || !payload) return;
              const evt = payload.eventType;
              const nextRow = payload.new || null;
              const oldRow = payload.old || null;
              if (evt === 'DELETE' && oldRow) {
                setActiveScheduleList((prev) => prev.filter((s) => s.id !== oldRow.id));
              } else if (nextRow) {
                if (nextRow.status === 'live' || nextRow.status === 'scheduled') {
                  setActiveScheduleList((prev) => [nextRow, ...prev.filter((s) => s.id !== nextRow.id)]);
                } else {
                  setActiveScheduleList((prev) => prev.filter((s) => s.id !== nextRow.id));
                }
              }
            },
          })
        : () => {};

    return () => {
      alive = false;
      unsubMain();
      unsubOther();
    };
  }, [classId, isActive, isTeacher, myUserId, notifyParent, overviewClassIdsKey, refreshAttendanceForActive, showToast]);

  const handleUrlChange = (val) => {
    setDraftUrl(val);
    const trimmed = String(val || '').trim();
    if (!trimmed) {
      setDetectedProvider(null);
      setUrlError('');
      return;
    }
    const check = validateMeetingUrl(trimmed);
    if (check.ok) {
      setDetectedProvider(check.provider);
      setDraftProvider(check.provider);
      setUrlError('');
    } else {
      setDetectedProvider(null);
      setUrlError(check.error);
    }
  };

  const handleTeacherStartLive = async () => {
    if (!isTeacher || submitting) return;
    const cleanTitle = draftTitle.trim();
    if (!cleanTitle) {
      Alert.alert('Judul Kosong', 'Masukkan judul pertemuan Kelas Live.');
      return;
    }
    const urlCheck = validateMeetingUrl(draftUrl);
    if (!urlCheck.ok) {
      setUrlError(urlCheck.error);
      Alert.alert('Tautan Tidak Valid', urlCheck.error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSubmitting(true);
    const res = await startLiveSession({
      classId,
      teacherId: myUserId,
      title: cleanTitle,
      provider: draftProvider,
      meetingUrl: urlCheck.url,
    });
    if (!mountedRef.current) return;
    setSubmitting(false);

    if (!res.ok) {
      if (res.errorCode === 'MIGRATION_REQUIRED') {
        setMigrationRequired(true);
        setErrorBanner(res.error);
      } else {
        Alert.alert('Gagal Memulai Kelas Live', res.error || 'Coba lagi sebentar.');
      }
      return;
    }

    setDraftTitle('');
    setDraftUrl('');
    setDetectedProvider(null);
    setUrlError('');
    setActiveSession(res.session);
    setActiveScheduleList((prev) => [res.session, ...prev.filter((s) => s.id !== res.session.id)]);
    setLiveAttendance([]);
    notifyParent(res.session, null);
    showToast('Kelas Live dimulai! Banner tampil otomatis di layar siswa.');
  };

  const handleTeacherOpenMeeting = async (session) => {
    if (!session) return;
    const openRes = await openMeetingUrlMobile(session.meeting_url);
    if (!openRes.ok) {
      showOpenUrlFallbackAlert(session, openRes.error, openRes.url);
    }
  };

  const handleTeacherEndLive = () => {
    if (!isTeacher || ending || !activeSession) return;
    Alert.alert(
      'Akhiri Kelas Live?',
      `Sesi "${activeSession.title}" akan dipindahkan ke riwayat dan banner live di layar siswa akan segera ditutup.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Akhiri Sesi',
          style: 'destructive',
          onPress: async () => {
            setEnding(true);
            const countSnap = liveAttendance.length;
            const targetId = activeSession.id;
            const res = await endLiveSession(targetId, myUserId);
            if (!mountedRef.current) return;
            setEnding(false);
            if (!res.ok) {
              Alert.alert('Gagal Mengakhiri', res.error || 'Coba lagi sebentar.');
              return;
            }
            const finished = { ...(res.session || activeSession), status: 'ended', attendance_count: countSnap };
            setActiveSession(null);
            setActiveScheduleList((prev) => prev.filter((s) => s.id !== targetId));
            setLiveAttendance([]);
            setHistorySessions((prev) => [finished, ...prev.filter((h) => h.id !== finished.id)].slice(0, HISTORY_LIMIT));
            notifyParent(null, null);
            showToast('Kelas Live diakhiri dan tersimpan di riwayat.');
          },
        },
      ]
    );
  };

  const handleStudentJoin = async (session) => {
    if (!session || joiningRef.current || joiningSessionId) return;
    joiningRef.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setJoiningSessionId(session.id);
    try {
      await executeStudentJoinLiveClass({
        session,
        studentId: myUserId,
        showToast,
        onAttendanceRecorded: (att) => {
          if (!mountedRef.current || !att) return;
          setMyAttendanceMap((prev) => {
            const next = new Map(prev);
            next.set(String(session.id), att);
            return next;
          });
          if (String(session.class_id) === classId) {
            notifyParent(session, att);
          }
        },
      });
    } finally {
      joiningRef.current = false;
      if (mountedRef.current) setJoiningSessionId('');
    }
  };

  const openHistoryAttendanceModal = async (session) => {
    setHistoryDetailSession(session);
    setHistoryDetailRows([]);
    setHistoryDetailLoading(true);
    const res = await fetchSessionAttendance(session.id, rosterRef.current);
    if (!mountedRef.current) return;
    setHistoryDetailLoading(false);
    setHistoryDetailRows(res?.ok ? res.attendance || [] : []);
  };

  const rtBadge =
    rtStatus === 'live'
      ? { label: 'Real-Time', dot: '#10B981', fg: isDark ? '#34D399' : '#047857', bg: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5' }
      : rtStatus === 'offline'
        ? { label: 'Offline', dot: '#EF4444', fg: isDark ? '#F87171' : '#DC2626', bg: isDark ? 'rgba(239,68,68,0.16)' : '#FEF2F2' }
        : { label: 'Menyambung…', dot: '#F59E0B', fg: isDark ? '#FBBF24' : '#B45309', bg: isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7' };

  if (migrationRequired) {
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 24 }]}>
        <View style={[styles.icoCircle, { backgroundColor: theme.amberSoft }]}>
          <Ionicons name="server-outline" size={26} color={theme.amberDark} />
        </View>
        <Text style={{ fontSize: 14.5, fontWeight: '800', color: theme.text, marginTop: 10 }}>
          Database Kelas Live Belum Aktif
        </Text>
        <Text style={{ fontSize: 12, color: theme.muted, textAlign: 'center', marginTop: 4, lineHeight: 18 }}>
          {errorBanner || 'Jalankan migrasi supabase/migration_v151_class_live.sql di Supabase SQL Editor.'}
        </Text>
        <TouchableOpacity onPress={loadAll} style={[styles.secBtn, { borderColor: theme.border, marginTop: 12 }]}>
          <Ionicons name="refresh" size={14} color={theme.text} />
          <Text style={{ fontSize: 12, fontWeight: '800', color: theme.text }}>Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 28 }]}>
        <ActivityIndicator size="small" color={theme.accent} />
        <Text style={{ fontSize: 12.5, fontWeight: '700', color: theme.muted, marginTop: 8 }}>
          Memuat jadwal Kelas Live…
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      {/* ================================================================= */}
      {/* TAMPILAN GURU: Mulai Sesi Live / Hero Sesi Aktif + Daftar Hadir   */}
      {/* ================================================================= */}
      {isTeacher ? (
        activeSession && activeSession.status === 'live' ? (
          <>
            {(() => {
              const prov = getProviderMeta(activeSession.provider);
              return (
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: isDark ? 'rgba(239,68,68,0.10)' : '#FFF7F7',
                      borderColor: isDark ? 'rgba(248,113,113,0.4)' : '#FECACA',
                      gap: 10,
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                      <View style={styles.livePill}>
                        <View style={styles.liveDotWhite} />
                        <Text style={styles.livePillTxt}>LIVE</Text>
                      </View>
                      <View style={[styles.provPill, { backgroundColor: isDark ? prov.darkBg : prov.softBg }]}>
                        <Text style={[styles.provPillTxt, { color: isDark ? prov.darkColor : prov.color }]}>
                          {prov.name}
                        </Text>
                      </View>
                      <Text style={[styles.timerChip, { color: theme.text }]}>
                        {formatDurationClock(activeSession.started_at, tickNow)}
                      </Text>
                    </View>
                    <View style={[styles.rtPill, { backgroundColor: rtBadge.bg }]}>
                      <View style={[styles.rtDot, { backgroundColor: rtBadge.dot }]} />
                      <Text style={[styles.rtTxt, { color: rtBadge.fg }]}>{rtBadge.label}</Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }}>{activeSession.title}</Text>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted }}>
                    Dimulai pukul {formatClockHm(activeSession.started_at)} · {classObj?.name || ''}
                  </Text>

                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <TouchableOpacity
                      onPress={() => handleTeacherOpenMeeting(activeSession)}
                      style={styles.primaryBtn}
                    >
                      <Ionicons name="open-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.primaryBtnTxt}>Buka Rapat</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        Share.share({
                          message: `Kelas Live ${classObj?.name || ''}: ${activeSession.title}\nGabung via EkoPuncak atau tautan:\n${activeSession.meeting_url}`,
                        }).catch(() => {})
                      }
                      style={[styles.secBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                    >
                      <Ionicons name="share-outline" size={15} color={theme.text} />
                      <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>Bagikan</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleTeacherEndLive}
                      disabled={ending}
                      style={[styles.dangerBtn, { opacity: ending ? 0.65 : 1 }]}
                    >
                      <Ionicons name="stop-circle-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.primaryBtnTxt}>{ending ? 'Mengakhiri…' : 'Akhiri Live'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })()}

            {/* Daftar Hadir Real-Time */}
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="checkmark-done-circle" size={17} color="#059669" />
                  <Text style={{ fontSize: 14, fontWeight: '800', color: theme.text }}>Daftar Hadir Real-Time</Text>
                  <View style={[styles.countPill, { backgroundColor: theme.accentSoft }]}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: theme.accentDark }}>
                      {roster.length > 0
                        ? `${liveAttendance.length}/${roster.length} Hadir`
                        : `${liveAttendance.length} Hadir`}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    exportAttendanceCsvMobile({
                      classObj,
                      session: activeSession,
                      attendance: liveAttendance,
                      roster,
                      showToast,
                    })
                  }
                  style={[styles.secBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                >
                  <Ionicons name="download-outline" size={14} color={theme.text} />
                  <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }}>Ekspor CSV</Text>
                </TouchableOpacity>
              </View>

              {liveAttendance.length === 0 ? (
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, lineHeight: 18 }}>
                  Menunggu siswa menekan tombol "Gabung Kelas". Nama &amp; waktu masuk akan muncul otomatis di sini.
                </Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {liveAttendance.map((att) => (
                    <View
                      key={att.student_id}
                      style={[styles.attRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                    >
                      <AvatarRenderer
                        user={{ name: att.full_name, avatarUrl: att.avatar_url, avatarConfig: att.avatar_config }}
                        size={32}
                        raw
                      />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                          {att.full_name}
                        </Text>
                        <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted }}>
                          Masuk pukul {formatClockHm(att.joined_at)}
                        </Text>
                      </View>
                      <View style={[styles.countPill, { backgroundColor: theme.accentSoft }]}>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: theme.accentDark }}>Hadir</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        ) : (
          /* Form Mulai Kelas Live (Guru) */
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 12 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={[styles.icoCircle, { width: 40, height: 40, borderRadius: 13, backgroundColor: theme.accentSoft }]}>
                  <Ionicons name="videocam" size={20} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text }}>Mulai Kelas Live</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                    Tempel tautan https:// Zoom atau Google Meet. Absensi siswa tercatat otomatis.
                  </Text>
                </View>
              </View>
              <View style={[styles.rtPill, { backgroundColor: rtBadge.bg }]}>
                <View style={[styles.rtDot, { backgroundColor: rtBadge.dot }]} />
                <Text style={[styles.rtTxt, { color: rtBadge.fg }]}>{rtBadge.label}</Text>
              </View>
            </View>

            <View style={{ gap: 5 }}>
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Judul Pertemuan</Text>
              <TextInput
                value={draftTitle}
                onChangeText={setDraftTitle}
                maxLength={MAX_TITLE_CHARS}
                placeholder="Contoh: Pembahasan Jurnal Penyesuaian"
                placeholderTextColor={theme.faint}
                style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
              />
            </View>

            <View style={{ gap: 5 }}>
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Tautan Rapat (Wajib https://)</Text>
              <TextInput
                value={draftUrl}
                onChangeText={handleUrlChange}
                maxLength={MAX_URL_CHARS}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                placeholder={getProviderMeta(draftProvider).placeholder}
                placeholderTextColor={theme.faint}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: urlError ? theme.danger : detectedProvider ? '#059669' : theme.border,
                    color: theme.text,
                  },
                ]}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: urlError ? theme.danger : detectedProvider ? '#059669' : theme.muted,
                }}
              >
                {urlError
                  ? urlError
                  : detectedProvider
                    ? `✓ Platform terdeteksi otomatis: ${getProviderMeta(detectedProvider).name}`
                    : 'Mendukung meet.google.com, *.zoom.us, teams.microsoft.com, teams.live.com, dan LiveKit.'}
              </Text>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Platform Rapat</Text>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                {PROVIDER_LIST.map((p) => {
                  const act = draftProvider === p.id;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => setDraftProvider(p.id)}
                      style={[
                        styles.provPickBtn,
                        {
                          backgroundColor: act ? '#059669' : theme.bgSoft,
                          borderColor: act ? '#059669' : theme.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: act ? '#FFFFFF' : theme.text }}>
                        {p.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              onPress={handleTeacherStartLive}
              disabled={submitting}
              style={[styles.primaryBtn, { justifyContent: 'center', paddingVertical: 12, opacity: submitting ? 0.65 : 1 }]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="radio" size={16} color="#FFFFFF" />
                  <Text style={styles.primaryBtnTxt}>Mulai Kelas Live Sekarang</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )
      ) : (
        /* ================================================================= */
        /* TAMPILAN SISWA: Daftar Jadwal Kelas Live Aktif + Gabung Kelas     */
        /* ================================================================= */
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '900', color: theme.text }}>
                Jadwal Kelas Live Aktif ({activeScheduleList.length})
              </Text>
              <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                Tekan Gabung Kelas untuk mencatat absensi otomatis &amp; membuka Zoom / Google Meet.
              </Text>
            </View>
            <View style={[styles.rtPill, { backgroundColor: rtBadge.bg }]}>
              <View style={[styles.rtDot, { backgroundColor: rtBadge.dot }]} />
              <Text style={[styles.rtTxt, { color: rtBadge.fg }]}>{rtBadge.label}</Text>
            </View>
          </View>

          {activeScheduleList.length === 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center', paddingVertical: 28 },
              ]}
            >
              <View style={[styles.icoCircle, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name="videocam-off-outline" size={28} color={theme.accentDark} />
              </View>
              <Text style={{ fontSize: 14.5, fontWeight: '800', color: theme.text, marginTop: 10, textAlign: 'center' }}>
                Belum Ada Kelas Live Aktif
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: theme.muted,
                  textAlign: 'center',
                  marginTop: 4,
                  lineHeight: 18,
                }}
              >
                Saat Guru memulai sesi Zoom, Google Meet, atau Microsoft Teams, jadwal dan tombol Gabung Kelas akan muncul otomatis di sini secara real-time.
              </Text>
            </View>
          ) : (
            activeScheduleList.map((sess) => {
              const prov = getProviderMeta(sess.provider);
              const clsMeta = allClassMap.get(String(sess.class_id)) || classObj || {};
              const myAtt = myAttendanceMap.get(String(sess.id)) || null;
              const hasJoined = Boolean(myAtt && myAtt.joined_at);
              const isLive = sess.status === 'live';
              const isJoiningThis = joiningSessionId === sess.id;

              return (
                <View
                  key={sess.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: isLive
                        ? isDark
                          ? 'rgba(239,68,68,0.10)'
                          : '#FFF7F7'
                        : theme.card,
                      borderColor: isLive
                        ? isDark
                          ? 'rgba(248,113,113,0.4)'
                          : '#FECACA'
                        : theme.border,
                      gap: 10,
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <View style={[styles.livePill, !isLive && { backgroundColor: '#4F46E5' }]}>
                      <View style={styles.liveDotWhite} />
                      <Text style={styles.livePillTxt}>{isLive ? 'LIVE' : 'TERJADWAL'}</Text>
                    </View>
                    <View style={[styles.provPill, { backgroundColor: isDark ? prov.darkBg : prov.softBg }]}>
                      <Text style={[styles.provPillTxt, { color: isDark ? prov.darkColor : prov.color }]}>
                        {prov.name}
                      </Text>
                    </View>
                    {isLive ? (
                      <Text style={[styles.timerChip, { color: theme.text }]}>
                        {formatDurationClock(sess.started_at, tickNow)}
                      </Text>
                    ) : (
                      <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>
                        {formatSessionDateRange(sess.started_at)}
                      </Text>
                    )}
                    {hasJoined ? (
                      <View style={[styles.joinedBadge, { backgroundColor: isDark ? 'rgba(16,185,129,0.22)' : '#ECFDF5' }]}>
                        <Ionicons name="checkmark-circle" size={12} color="#059669" />
                        <Text style={{ fontSize: 11, fontWeight: '800', color: isDark ? '#34D399' : '#047857' }}>
                          Hadir tercatat • {formatClockHm(myAtt.joined_at)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View>
                    <Text style={{ fontSize: 15.5, fontWeight: '900', color: theme.text }}>{sess.title}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, marginTop: 2 }}>
                      {clsMeta.name ? `${clsMeta.name} · ` : ''}
                      {clsMeta.teacher_name || 'Guru Ekonomi'} · Mulai pukul {formatClockHm(sess.started_at)}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => handleStudentJoin(sess)}
                      disabled={Boolean(joiningSessionId)}
                      activeOpacity={0.85}
                      style={[
                        styles.primaryBtn,
                        { flex: 1, justifyContent: 'center', paddingVertical: 11, opacity: isJoiningThis ? 0.7 : 1 },
                      ]}
                    >
                      {isJoiningThis ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="videocam" size={16} color="#FFFFFF" />
                          <Text style={styles.primaryBtnTxt}>
                            {hasJoined ? 'Gabung Ulang Kelas' : 'Gabung Kelas'}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {/* ================================================================= */}
      {/* RIWAYAT SESI KELAS LIVE (Maksimal 10 Sesi Terakhir)               */}
      {/* ================================================================= */}
      {isTeacher || historySessions.length > 0 ? (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 10 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: theme.text }}>
                Riwayat Sesi &amp; Rekap Absen
              </Text>
              <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                Maksimal {HISTORY_LIMIT} sesi terakhir di {classObj?.name || 'kelas ini'}.
              </Text>
            </View>
            <View style={[styles.countPill, { backgroundColor: theme.bgSoft }]}>
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.text }}>{historySessions.length}</Text>
            </View>
          </View>

          {historySessions.length === 0 ? (
            <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted }}>
              Belum ada riwayat sesi Kelas Live yang selesai.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {historySessions.map((s) => {
                const prov = getProviderMeta(s.provider);
                return (
                  <View
                    key={s.id}
                    style={[styles.histRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                  >
                    <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <View style={[styles.provPill, { backgroundColor: isDark ? prov.darkBg : prov.softBg }]}>
                          <Text style={[styles.provPillTxt, { color: isDark ? prov.darkColor : prov.color }]}>
                            {prov.short}
                          </Text>
                        </View>
                        <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted }}>
                          {formatSessionDateRange(s.started_at, s.ended_at)}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                        {s.title}
                      </Text>
                    </View>

                    {isTeacher ? (
                      <TouchableOpacity
                        onPress={() => openHistoryAttendanceModal(s)}
                        style={[styles.secBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                      >
                        <Ionicons name="people-outline" size={13} color="#059669" />
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#059669' }}>
                          {s.attendance_count || 0} Hadir
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={[styles.countPill, { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }]}>
                        <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted }}>Selesai</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      ) : null}

      {/* Modal Detail Kehadiran Riwayat (khusus Guru) */}
      <Modal
        visible={Boolean(historyDetailSession)}
        transparent
        animationType="fade"
        onRequestClose={() => setHistoryDetailSession(null)}
      >
        <View style={styles.modalBackdrop}>
          {historyDetailSession ? (
            <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15.5, fontWeight: '900', color: theme.text }} numberOfLines={1}>
                    {historyDetailSession.title}
                  </Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted }}>
                    {formatSessionDateRange(historyDetailSession.started_at, historyDetailSession.ended_at)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setHistoryDetailSession(null)}>
                  <Ionicons name="close" size={20} color={theme.muted} />
                </TouchableOpacity>
              </View>

              {historyDetailLoading ? (
                <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                  <ActivityIndicator size="small" color={theme.accent} />
                </View>
              ) : historyDetailRows.length === 0 ? (
                <Text style={{ fontSize: 12.5, color: theme.muted, textAlign: 'center', paddingVertical: 16 }}>
                  Belum ada siswa tercatat hadir pada sesi ini.
                </Text>
              ) : (
                <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 7 }}>
                  {historyDetailRows.map((a) => (
                    <View
                      key={a.student_id}
                      style={[styles.attRow, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
                    >
                      <AvatarRenderer
                        user={{ name: a.full_name, avatarUrl: a.avatar_url, avatarConfig: a.avatar_config }}
                        size={30}
                        raw
                      />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }} numberOfLines={1}>
                          {a.full_name}
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.muted }}>
                          Masuk pukul {formatClockHm(a.joined_at)}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: '#059669' }}>Hadir</Text>
                    </View>
                  ))}
                </ScrollView>
              )}

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                <TouchableOpacity
                  disabled={historyDetailLoading}
                  onPress={() =>
                    exportAttendanceCsvMobile({
                      classObj,
                      session: historyDetailSession,
                      attendance: historyDetailRows,
                      roster,
                      showToast,
                    })
                  }
                  style={[styles.primaryBtn, { flex: 1, justifyContent: 'center' }]}
                >
                  <Ionicons name="download-outline" size={15} color="#FFFFFF" />
                  <Text style={styles.primaryBtnTxt}>Ekspor CSV</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setHistoryDetailSession(null)}
                  style={[styles.secBtn, { borderColor: theme.border, paddingHorizontal: 16 }]}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>Tutup</Text>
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
  card: {
    borderRadius: UI.cardRadius,
    borderWidth: UI.cardBorderWidth,
    padding: 15,
    ...UI.subtleShadow,
  },
  icoCircle: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  liveDotWhite: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  livePillTxt: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.4 },
  provPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  provPillTxt: { fontSize: 10.5, fontWeight: '800' },
  timerChip: { fontSize: 11.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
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
  fieldLabel: { fontSize: 12, fontWeight: '800' },
  input: {
    height: 44,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 13.5,
    fontWeight: '600',
  },
  provPickBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  primaryBtnTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  secBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  countPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  attRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
  },
  quickJoinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
  },
  quickJoinTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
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
    gap: 12,
  },
});
