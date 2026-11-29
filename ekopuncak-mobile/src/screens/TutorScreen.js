import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, UI } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { T } from '../i18n/LiveTranslatorContext';
import { generateTutorReply } from '../config/ai-config';
import { CHAPTERS, getChapterById } from '../data/curriculum-data';
import AvatarRenderer from '../components/AvatarRenderer';
import CalculatorSheet from '../components/CalculatorSheet';
import MarkdownText from '../components/MarkdownText';

const QUICK_CHIPS_BY_GRADE = {
  10: [
    'Apa itu kelangkaan & biaya peluang?',
    'Rumus elastisitas harga apa?',
    'Hitung keseimbangan pasar Qd=60-2P dan Qs=-12+4P setelah pajak t=3',
    'Cara menghitung BEP dan laba maksimum',
    'Bedanya Bank Indonesia dan OJK',
  ],
  11: [
    'Apa itu inflasi & rumusnya?',
    'Cek hitungan Pendapatan Nasionalku: C=850 I=320 G=280 X=210 M=160',
    'Bedanya Kebijakan Moneter dan Fiskal',
    'Cara hitung PPh Pasal 21 UU HPP',
    'Kapan pakai Kurs Beli & Kurs Jual?',
  ],
  12: [
    'Cara cepat hafal Debit dan Kredit',
    'Cek Persamaan Dasar Akuntansi (H=U+M)',
    'Cara menghitung HPP perusahaan dagang',
    'Langkah menyusun Laporan Laba Rugi dagang',
    'Kasih 1 soal latihan HOTS Akuntansi',
  ],
};

function cleanChapterTitle(rawTitle) {
  return String(rawTitle || '')
    .replace(/^\s*(?:Bab|Chapter|Kapitel|Chapitre|Capítulo)\s*\d+\s*[:.\-–—]\s*/i, '')
    .trim();
}

export default function TutorScreen({ route }) {
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomBarPad = Math.max(insets.bottom, 16);

  const {
    state,
    userGrade,
    chatSessions,
    activeChatId,
    setActiveChatId,
    createNewChatSession,
    appendChatMessages,
    resetChatSession,
    togglePinChatSession,
    deleteChatSession,
    pullChatSessionsFromCloud,
    addXP,
  } = useSyncState();

  const { theme, isDark, languageCode, t, tr, fs } = useTheme();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [syncingHistory, setSyncingHistory] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [quizGenOpen, setQuizGenOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerAnim = useRef(new Animated.Value(-310)).current;
  const scrollRef = useRef(null);
  const lastPrefillNonceRef = useRef(null);

  const handleSyncHistory = useCallback(
    async (autoSelectLatest = false) => {
      if (!pullChatSessionsFromCloud) return;
      setSyncingHistory(true);
      try {
        await pullChatSessionsFromCloud({ autoSelectLatest });
      } catch (err) {
        console.warn('[TutorScreen] Gagal menyegarkan riwayat EkoTutor AI:', err?.message || err);
      } finally {
        setSyncingHistory(false);
      }
    },
    [pullChatSessionsFromCloud]
  );

  /* Langsung tarik semua riwayat dari public.ai_chat_sessions (Web & Mobile) saat layar dibuka */
  useEffect(() => {
    handleSyncHistory(true);
  }, [handleSyncHistory, state?.user?.id]);

  const sortedSessions = useMemo(
    () =>
      [...(Array.isArray(chatSessions) ? chatSessions : [])].sort(
        (a, b) => (Boolean(b.pinned) - Boolean(a.pinned)) || ((b.updatedAt || 0) - (a.updatedAt || 0))
      ),
    [chatSessions]
  );

  const activeSession =
    sortedSessions.find((s) => s.id === activeChatId) || sortedSessions[0];
  const rawChapter = getChapterById(state?.activeChapterId);
  const gradeChapters = useMemo(
    () => CHAPTERS.filter((c) => Number(c.grade_level) === Number(userGrade)),
    [userGrade]
  );
  const activeChapter =
    rawChapter && Number(rawChapter.grade_level) === Number(userGrade)
      ? rawChapter
      : gradeChapters[0] || CHAPTERS[0];
  const quickChips = QUICK_CHIPS_BY_GRADE[userGrade] || QUICK_CHIPS_BY_GRADE[11];

  const toggleDrawer = (open) => {
    const target = typeof open === 'boolean' ? open : !drawerOpen;
    setDrawerOpen(target);
    if (target) {
      /* Setiap tombol History ditekan, langsung sinkronkan data terbaru dari public.ai_chat_sessions */
      handleSyncHistory(false);
    }
    Animated.spring(drawerAnim, {
      toValue: target ? 0 : -310,
      useNativeDriver: true,
      speed: 24,
      bounciness: 5,
    }).start();
  };

  const handleNewChat = () => {
    Haptics.selectionAsync().catch(() => {});
    createNewChatSession();
    toggleDrawer(false);
  };

  const handleResetActiveChat = () => {
    if (!activeSession) return;
    Haptics.selectionAsync().catch(() => {});
    Alert.alert(
      tr('Atur Ulang Obrolan'),
      tr('Bersihkan pesan pada obrolan ini dan mulai ulang dari sapaan awal?'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: tr('Atur Ulang'),
          style: 'destructive',
          onPress: () => {
            resetChatSession?.(activeSession.id);
            toggleDrawer(false);
          },
        },
      ]
    );
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 18 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.4,
      onPanResponderRelease: (_, gs) => {
        if (gs.dx > 45) toggleDrawer(true);
        else if (gs.dx < -45) toggleDrawer(false);
      },
    })
  ).current;

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [activeSession?.messages?.length, thinking]);

  const sendMessage = async (rawText) => {
    const clean = String(rawText || input).trim();
    if (!clean || !activeSession || thinking) return;
    setInput('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    const userMsgCount = (activeSession.messages || []).filter((m) => m.role === 'user').length;
    const autoTitle =
      userMsgCount === 0 || activeSession.title === 'Percakapan Baru'
        ? clean.length > 30
          ? `${clean.slice(0, 30)}…`
          : clean
        : null;

    appendChatMessages(activeSession.id, [{ role: 'user', text: clean }], autoTitle);
    setThinking(true);

    const res = await generateTutorReply({
      prompt: clean,
      history: activeSession.messages || [],
      userName: state?.user?.name || 'Pendaki',
      userGrade,
      activeChapter,
      languageCode,
      onboardingPrefs: state?.prefs?.onboarding || null,
    });

    setThinking(false);
    appendChatMessages(activeSession.id, [
      { role: 'bot', text: res.answer || tr('Halo! Ada soal Ekonomi yang mau kita bahas?') },
    ]);
    addXP(10);
  };

  const handleGenerateHotsQuiz = (chapterObj = activeChapter) => {
    const ch = chapterObj || activeChapter;
    setQuizGenOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const cleanTitle = cleanChapterTitle(ch?.title || `Kelas ${userGrade}`);
    sendMessage(
      `Buat 1 soal latihan HOTS Ekonomi (5 opsi pilihan ganda A–E) lengkap dengan kunci jawaban & pembahasan langkah demi langkah untuk ${ch?.pos_label || `Kelas ${userGrade}`} — ${cleanTitle}`
    );
  };

  useEffect(() => {
    const prefill = route?.params?.prefillPrompt;
    const nonce = route?.params?.nonce || prefill;
    if (prefill && nonce && lastPrefillNonceRef.current !== nonce && activeSession && !thinking) {
      lastPrefillNonceRef.current = nonce;
      sendMessage(prefill);
    }
  }, [route?.params?.prefillPrompt, route?.params?.nonce, activeSession?.id]);

  const firstName = String(state?.user?.name || 'Pendaki').trim().split(/\s+/)[0] || 'Pendaki';
  const hasUserMessages = Boolean(
    activeSession?.messages?.some((m) => m && m.role === 'user')
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]} {...panResponder.panHandlers}>
      {/* Top Chat Header + Riwayat, Baru, Atur Ulang, Kuis AI & Kalkulator */}
      <View style={[styles.headerWrap, { paddingTop: topHeaderPad, backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.headerTopRow}>
          <View style={styles.botBadge}>
            <Ionicons name="sparkles" size={16} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.headerTitle, { color: theme.text, fontSize: fs(15.5) }]} numberOfLines={1}>
              EkoTutor AI · {t('common.gradeLabel', { grade: userGrade })}
            </Text>
            <T style={[styles.headerSub, { color: theme.muted }]} numberOfLines={1}>
              {`Asisten Ekonomi Khusus Kelas ${userGrade} · ${activeChapter?.pos_label || ''}`}
            </T>
          </View>
          <TouchableOpacity
            onPress={handleResetActiveChat}
            style={[styles.resetIconBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
            accessibilityLabel={tr('Atur Ulang Obrolan')}
          >
            <Ionicons name="refresh-outline" size={15} color={theme.textSecondary} />
            <T style={[styles.resetBtnTxt, { color: theme.textSecondary }]}>Atur Ulang</T>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.headerActionRow}
        >
          <TouchableOpacity
            onPress={() => toggleDrawer(true)}
            style={[styles.actionPill, { backgroundColor: theme.elevated, borderColor: theme.border }]}
          >
            <Ionicons name="menu-outline" size={15} color={theme.text} />
            <T style={[styles.actionPillTxt, { color: theme.text }]}>Riwayat</T>
            <View style={[styles.countChip, { backgroundColor: theme.indigoSoft }]}>
              <Text style={[styles.countChipTxt, { color: theme.indigo }]}>{sortedSessions.length}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNewChat}
            style={[styles.actionPill, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}
          >
            <Ionicons name="add-circle-outline" size={15} color={theme.accentDark} />
            <T style={[styles.actionPillTxt, { color: theme.accentDark }]}>Baru</T>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setQuizGenOpen(true)}
            style={[
              styles.actionPill,
              {
                backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7',
                borderColor: isDark ? 'rgba(245,158,11,0.35)' : '#FDE68A',
              },
            ]}
          >
            <Ionicons name="sparkles-outline" size={14} color={isDark ? COLORS.amber : COLORS.amberDark} />
            <T style={[styles.actionPillTxt, { color: isDark ? COLORS.amber : COLORS.amberDark }]}>
              Kuis AI
            </T>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCalcOpen(true)}
            style={[
              styles.actionPill,
              {
                backgroundColor: isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF',
                borderColor: isDark ? 'rgba(96,165,250,0.35)' : '#BFDBFE',
              },
            ]}
          >
            <Ionicons name="calculator-outline" size={14} color={isDark ? '#93C5FD' : '#2563EB'} />
            <T style={[styles.actionPillTxt, { color: isDark ? '#93C5FD' : '#2563EB' }]}>Kalkulator</T>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Quick Chips Khusus Kelas Aktif */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.chipsRow, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        {quickChips.map((c, idx) => (
          <TouchableOpacity key={idx} onPress={() => sendMessage(c)} style={[styles.chip, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
            <T style={[styles.chipTxt, { color: theme.textSecondary }]}>{c}</T>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Messages Stream (User Photo Avatar on Right + Clean Markdown) */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.stream}>
          {(activeSession?.messages || []).map((m, idx) => {
            const isUser = m.role === 'user';
            const isInitialWelcome =
              !isUser &&
              idx === 0 &&
              !hasUserMessages &&
              /Ada materi Ekonomi|EkoTutor|ingin kita bahas/i.test(String(m.text || ''));
            const welcomeBase = `Halo **${firstName}**! Ada materi Ekonomi atau soal hitungan yang ingin kita bahas bersama hari ini?`;
            const rawBody = isInitialWelcome ? welcomeBase : String(m.text || '');
            const displayMsg = !isUser && languageCode !== 'id' ? tr(rawBody) : rawBody;
            return (
              <View key={idx} style={[styles.msgRow, isUser && styles.msgRowUser]}>
                {!isUser ? (
                  <View style={styles.botAvatar}>
                    <Ionicons name="sparkles" size={16} color="#fff" />
                  </View>
                ) : (
                  <AvatarRenderer user={state?.user} size={32} />
                )}
                <View
                  style={[
                    styles.bubble,
                    isUser
                      ? styles.bubbleUser
                      : [styles.bubbleBot, { backgroundColor: theme.card, borderColor: theme.border }],
                  ]}
                >
                  <MarkdownText
                    style={[styles.bubbleTxt, { color: isUser ? '#FFFFFF' : theme.text }]}
                    boldStyle={{ fontWeight: '700', color: isUser ? '#FFFFFF' : theme.text }}
                  >
                    {displayMsg}
                  </MarkdownText>
                </View>
              </View>
            );
          })}
          {thinking && (
            <View style={styles.msgRow}>
              <View style={styles.botAvatar}>
                <Ionicons name="sparkles" size={16} color="#fff" />
              </View>
              <View style={[styles.bubble, styles.bubbleBot, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <T style={{ color: theme.muted, fontWeight: '700' }}>EkoTutor sedang mengetik...</T>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.inputBar, { paddingBottom: bottomBarPad, backgroundColor: theme.card, borderTopColor: theme.border }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={tr('Tanya materi Ekonomi, soal hitungan, atau kuis...')}
            placeholderTextColor={theme.muted}
            style={[styles.textInput, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
            onSubmitEditing={() => sendMessage(input)}
            returnKeyType="send"
          />
          <TouchableOpacity onPress={() => sendMessage(input)} style={styles.sendBtn}>
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Slide-Over Left History Drawer (100% Synced with Web public.ai_chat_sessions) */}
      {drawerOpen && (
        <Pressable onPress={() => toggleDrawer(false)} style={styles.drawerBackdrop} />
      )}
      <Animated.View
        style={[
          styles.drawerPanel,
          { backgroundColor: theme.card, transform: [{ translateX: drawerAnim }] },
        ]}
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.drawerTop, { paddingTop: topHeaderPad, borderBottomColor: theme.border }]}>
            <TouchableOpacity
              onPress={handleNewChat}
              style={[styles.newChatBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
            >
              <Ionicons name="create-outline" size={16} color="#fff" />
              <T style={styles.newChatTxt}>Percakapan baru</T>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleSyncHistory(false)}
              style={[styles.drawerIconBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              accessibilityLabel={tr('Segarkan Riwayat')}
            >
              {syncingHistory ? (
                <ActivityIndicator size="small" color={theme.indigo} />
              ) : (
                <Ionicons name="refresh" size={17} color={theme.indigo} />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleDrawer(false)} style={{ padding: 6 }}>
              <Ionicons name="close" size={22} color={theme.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.drawerSubHead}>
            <T style={[styles.drawerSection, { color: theme.muted, paddingVertical: 0, paddingHorizontal: 0 }]}>
              Semua Percakapan ({sortedSessions.length})
            </T>
            <Text style={{ fontSize: 10, fontWeight: '800', color: theme.accentDark }}>
              Web ⇄ HP
            </Text>
          </View>

          <ScrollView style={{ flex: 1, paddingHorizontal: 10 }} contentContainerStyle={{ paddingBottom: bottomBarPad }}>
            {sortedSessions.map((sess) => {
              const active = sess.id === activeSession?.id;
              const msgCount = Array.isArray(sess.messages) ? sess.messages.filter((m) => m?.role === 'user').length : 0;
              return (
                <TouchableOpacity
                  key={sess.id}
                  onPress={() => {
                    setActiveChatId(sess.id);
                    toggleDrawer(false);
                  }}
                  style={[styles.sessRow, active && { backgroundColor: theme.accentSoft, borderColor: theme.accent, borderWidth: 1 }]}
                >
                  <Ionicons
                    name={sess.pinned ? 'pin' : 'chatbubble-ellipses-outline'}
                    size={16}
                    color={sess.pinned ? COLORS.amberDark : theme.muted}
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.sessTitle, { color: theme.text, fontSize: fs(13) }]} numberOfLines={1}>
                      {sess.title === 'Percakapan Baru' ? tr('Percakapan Baru') : sess.title}
                    </Text>
                    <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: theme.muted, marginTop: 1 }}>
                      {msgCount > 0 ? `${msgCount} ${tr('pertanyaan')}` : tr('Baru dimulai')}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => togglePinChatSession(sess.id)} style={{ padding: 4 }}>
                    <Ionicons
                      name={sess.pinned ? 'pin' : 'pin-outline'}
                      size={15}
                      color={sess.pinned ? COLORS.amberDark : theme.muted}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteChatSession(sess.id)} style={{ padding: 4 }}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={[styles.drawerFooter, { borderTopColor: theme.border, paddingBottom: bottomBarPad }]}>
            <TouchableOpacity
              onPress={handleResetActiveChat}
              style={[styles.drawerResetBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
            >
              <Ionicons name="refresh-outline" size={16} color={theme.textSecondary} />
              <T style={{ fontSize: 12.5, fontWeight: '800', color: theme.textSecondary }}>
                Atur Ulang Obrolan
              </T>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      {/* Modal Pembuat Kuis AI (Latihan HOTS) — Setara Versi Web */}
      <Modal
        visible={quizGenOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setQuizGenOpen(false)}
      >
        <View style={styles.quizBackdrop}>
          <View style={[styles.quizSheet, { backgroundColor: theme.card, paddingBottom: bottomBarPad + 8 }]}>
            <View style={[styles.quizHead, { borderBottomColor: theme.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.accentDark }}>
                  {tr('Pembuat Kuis AI')} · {t('common.gradeLabel', { grade: userGrade })}
                </Text>
                <T style={{ fontSize: 16.5, fontWeight: '900', color: theme.text, marginTop: 2 }}>
                  Latihan Soal HOTS (5 Opsi A–E)
                </T>
              </View>
              <View style={[styles.hotsPill, { backgroundColor: theme.accentSoft }]}>
                <Text style={{ fontSize: 10.5, fontWeight: '900', color: theme.accentDark }}>HOTS</Text>
              </View>
              <TouchableOpacity onPress={() => setQuizGenOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>

            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, marginTop: 10, lineHeight: 18 }}>
              Hasilkan latihan soal pilihan ganda 5 opsi (A–E) lengkap dengan kunci jawaban dan pembahasan langkah demi langkah langsung di ruang obrolan EkoTutor AI.
            </T>

            <TouchableOpacity
              onPress={() => handleGenerateHotsQuiz(activeChapter)}
              style={styles.quizPrimaryBtn}
            >
              <Ionicons name="sparkles" size={17} color="#FFFFFF" />
              <Text style={styles.quizPrimaryTxt} numberOfLines={1}>
                {tr('Buat Kuis Otomatis')} · {activeChapter?.pos_label || `Kelas ${userGrade}`}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.quizChapHeading, { color: theme.muted }]}>
              {tr('Pilih Bab Kurikulum')} ({gradeChapters.length} {t('common.chapterWord')} · {t('common.gradeLabel', { grade: userGrade })})
            </Text>

            <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {gradeChapters.map((ch) => {
                const cleanT = cleanChapterTitle(ch.title);
                return (
                  <TouchableOpacity
                    key={ch.id}
                    onPress={() => handleGenerateHotsQuiz(ch)}
                    style={[styles.quizChapRow, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  >
                    <View style={[styles.quizChapNum, { backgroundColor: theme.indigoSoft }]}>
                      <Text style={{ fontSize: 11, fontWeight: '900', color: theme.indigo }}>
                        {ch.no}
                      </Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={2}>
                        {t('common.chapterWord')} {ch.no}: {tr(cleanT)}
                      </Text>
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, marginTop: 1 }}>
                        {ch.pos_label} · {tr('5 Opsi A–E + Pembahasan')}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward-circle" size={20} color={COLORS.green} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <CalculatorSheet
        visible={calcOpen}
        grade={userGrade}
        onClose={() => setCalcOpen(false)}
        onSendToChat={(promptText) => sendMessage(promptText)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  headerWrap: {
    paddingHorizontal: 16,
    paddingBottom: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  botBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  headerSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 1 },
  resetIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: 10,
    borderWidth: 1,
  },
  resetBtnTxt: { fontSize: 11.5, fontWeight: '700' },
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 16,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionPillTxt: { fontSize: 12, fontWeight: '700' },
  countChip: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 99,
    minWidth: 20,
    alignItems: 'center',
  },
  countChipTxt: { fontSize: 10.5, fontWeight: '800' },
  chipsRow: { maxHeight: 50, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6.5, borderRadius: 99, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, marginRight: 8 },
  chipTxt: { fontSize: 11.5, fontWeight: '600', color: COLORS.ink2 },
  stream: { padding: 16, gap: 14, paddingBottom: 24 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '88%' },
  msgRowUser: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  botAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.greenDark, alignItems: 'center', justifyContent: 'center' },
  bubble: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 18, flexShrink: 1 },
  bubbleBot: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border, borderBottomLeftRadius: 4, ...UI.subtleShadow },
  bubbleUser: { backgroundColor: COLORS.greenDark, borderBottomRightRadius: 4 },
  bubbleTxt: { fontSize: 13.5, fontWeight: '500', color: COLORS.ink2, lineHeight: 21 },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 14, paddingTop: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: COLORS.border },
  textInput: { flex: 1, height: 46, borderRadius: 23, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bg, paddingHorizontal: 16, fontWeight: '600', fontSize: 13.5, color: COLORS.ink },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.greenDark, alignItems: 'center', justifyContent: 'center', ...UI.subtleShadow },
  drawerBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.45)', zIndex: 20 },
  drawerPanel: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 296, backgroundColor: '#FFFFFF', zIndex: 30, elevation: 12, borderTopRightRadius: 20, borderBottomRightRadius: 20 },
  drawerTop: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 14, borderBottomWidth: 1.5, borderBottomColor: COLORS.border },
  drawerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatBtn: { flex: 1, backgroundColor: COLORS.green, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  newChatTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  drawerSubHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  drawerSection: { fontSize: 11, fontWeight: '800', color: COLORS.muted, textTransform: 'uppercase' },
  sessRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, marginBottom: 4 },
  sessTitle: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.ink },
  drawerFooter: {
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  drawerResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  quizBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.52)',
    justifyContent: 'flex-end',
  },
  quizSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    maxHeight: '85%',
  },
  quizHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  hotsPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  quizPrimaryBtn: {
    marginTop: 12,
    backgroundColor: COLORS.green,
    borderBottomWidth: 4,
    borderBottomColor: COLORS.greenDark,
    borderRadius: 13,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quizPrimaryTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  quizChapHeading: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    marginTop: 14,
    marginBottom: 8,
  },
  quizChapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 13,
    borderWidth: 1,
  },
  quizChapNum: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
