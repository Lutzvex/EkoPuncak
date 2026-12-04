import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import { COLORS, UI } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { CHAPTERS, MOUNTAIN_BANK } from '../data/curriculum-data';
import { supabase } from '../config/supabase-mobile';
import { sendInstantNotification } from '../utils/notifications';
import { T, useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { getDynamicText } from '../i18n/content-translator';
import AvatarRenderer from '../components/AvatarRenderer';
import TactileButton from '../components/TactileButton';
import QuizBattleModal from '../components/QuizBattleModal';

export default function StudyRoomScreen() {
  const {
    state,
    userGrade,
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
  const { theme, isDark, languageCode, t } = useTheme();
  const { tr } = useLiveTranslator();
  useContentTranslationTick();
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomPad = Math.max(insets.bottom, 16) + 24;

  const defaultTopicByGrade = userGrade === 10
    ? 'Keseimbangan Pasar, Elastisitas & OJK'
    : userGrade === 12
      ? 'Siklus Akuntansi Dagang & HPP'
      : 'Pendapatan Nasional, Moneter & Inflasi';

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

  if (activeRoom) {
    const teamPct = Math.min(
      100,
      Math.round(((activeRoom.teamPoints || 0) / Math.max(100, activeRoom.teamTarget || 500)) * 100)
    );

    return (
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.root, { backgroundColor: theme.bg }]}
      >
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
              <TouchableOpacity onPress={leaveActiveRoom} style={[styles.leaveBtn, { backgroundColor: theme.dangerSoft }]}>
                <Text style={{ fontWeight: '800', fontSize: 12, color: theme.danger }}>{t('room.leaveRoom')}</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.roomTitle, { color: theme.text }]}>{activeRoom.name}</Text>
            <Text style={[styles.roomSub, { color: theme.muted }]}>
              {t('room.topicLabel')}: {getDynamicText(`room:top:${activeRoom.code}`, activeRoom.topic, { lang: languageCode, autoQueue: true })} · {t('common.gradeLabel', { grade: activeRoom.grade })}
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
            <View style={[styles.card, { flex: 1, alignItems: 'center', backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.muted }}>{t('room.focusTimer')}</Text>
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
                  style={[styles.pomoBtn, { backgroundColor: theme.elevated, borderWidth: 1, borderColor: theme.border }]}
                >
                  <Text style={{ color: theme.text, fontWeight: '800', fontSize: 11.5 }}>{t('common.reset')}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.card, { flex: 1, justifyContent: 'space-between', backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.muted }}>{t('room.teamBattle')}</Text>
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
                <View key={`${mName}-${i}`} style={[styles.memberChip, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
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
                        <Text style={[styles.chatSender, { color: theme.muted }, isMe && { color: '#D1FAE5' }]}>{msg.who}</Text>
                        <Text style={[styles.chatTxt, { color: theme.text }, isMe && { color: '#FFFFFF' }]}>{msg.text}</Text>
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
                style={[styles.chatInp, { flex: 1, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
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

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad }]}>
        <View style={{ gap: 6 }}>
          <View
            style={[
              styles.serverBadge,
              {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: theme.accentSoft,
                borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
              },
            ]}
          >
            <Ionicons name="people" size={13} color={theme.accentDark} />
            <Text style={[styles.serverBadgeTxt, { color: theme.accentDark }]}>
              {`${t('nav.room')} · ${t('common.gradeLabel', { grade: userGrade })}`}
            </Text>
          </View>
          <Text style={[styles.pageTitle, { color: theme.text }]}>
            {`${t('nav.room')} · ${t('common.gradeLabel', { grade: userGrade })}`}
          </Text>
          <Text style={[styles.pageSub, { color: theme.muted }]}>
            {t('room.subtitle')}
          </Text>
        </View>

        {/* Join & Create Controls */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={joinCode}
              onChangeText={setJoinCode}
              placeholder={t('room.joinCodePlaceholder')}
              placeholderTextColor={theme.muted}
              autoCapitalize="characters"
              style={[
                styles.chatInp,
                { flex: 1, fontWeight: '700', backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text },
              ]}
            />
            <TactileButton title={t('room.joinShort')} size="sm" onPress={handleJoinCode} />
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <TactileButton
              title={t('room.createRoomBtn')}
              onPress={() => setCreateOpen(true)}
              style={{ flex: 1 }}
            />
            <TouchableOpacity
              onPress={() => refreshLobbyRooms(userGrade)}
              style={[styles.refreshBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              accessibilityLabel={t('room.refreshBtn')}
            >
              <Ionicons name="refresh" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Lobby List Khusus Kelas Aktif + Empty State Ramah dengan Panduan 3 Langkah */}
        {gradeRooms.length === 0 ? (
          <View style={{ gap: 14 }}>
            <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.emptyIconRing, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name="people-outline" size={34} color={theme.accentDark} />
              </View>
              <Text style={{ fontWeight: '800', fontSize: 16, color: theme.text, marginTop: 12, textAlign: 'center' }}>
                {t('room.emptyTitle')}
              </Text>
              <Text style={{ fontWeight: '500', fontSize: 12.5, color: theme.muted, textAlign: 'center', marginTop: 4, lineHeight: 18 }}>
                {t('room.emptyGradeSub', { grade: userGrade })}
              </Text>
            </View>

            {/* Panduan Ringkas 3 Langkah */}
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
                  <Text style={[styles.liveTxt, { color: theme.danger }]}>LIVE · {t('common.gradeShort', { grade: rm.grade })} · {rm.code}</Text>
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

      {/* Create Room Modal */}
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
              style={[styles.chatInp, { marginTop: 10, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            />
            <TextInput
              value={newTopic}
              onChangeText={setNewTopic}
              placeholder={t('room.topicPlaceholder')}
              placeholderTextColor={theme.muted}
              style={[styles.chatInp, { marginTop: 8, backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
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
  scroll: { padding: 16, gap: 16, paddingBottom: 32 },
  serverBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  serverBadgeTxt: { fontSize: 11.5, fontWeight: '700' },
  pageTitle: { fontSize: 21, fontWeight: '800', color: COLORS.ink },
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
  progTrack: { height: 9, backgroundColor: COLORS.bg, borderRadius: 99, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  progFill: { height: '100%', backgroundColor: COLORS.green, borderRadius: 99 },
  pomoClock: { fontSize: 24, fontWeight: '900', color: COLORS.ink, marginTop: 4 },
  pomoBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9 },
  memberChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: COLORS.bg, marginRight: 8, borderWidth: 1, borderColor: COLORS.border },
  sysPill: { alignSelf: 'center', backgroundColor: COLORS.bg, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  chatRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '88%' },
  chatRowMe: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  chatBubble: { backgroundColor: COLORS.bg, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border },
  chatBubbleMe: { backgroundColor: COLORS.greenDark, borderColor: COLORS.greenDark },
  chatSender: { fontSize: 10.5, fontWeight: '800', color: COLORS.muted },
  chatTxt: { fontSize: 13, fontWeight: '500', color: COLORS.ink },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  chatInp: { height: 44, borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, paddingHorizontal: 13, backgroundColor: COLORS.bg, color: COLORS.ink, fontWeight: '600' },
  sendIconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.greenDark, alignItems: 'center', justifyContent: 'center' },
  refreshBtn: { width: 46, height: 46, borderRadius: 14, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, ...UI.cardShadow },
  emptyIconRing: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  guideStepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  guideStepBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 },
  gradeChip: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  gradeChipActive: { backgroundColor: COLORS.greenSoft, borderColor: COLORS.green },
});
