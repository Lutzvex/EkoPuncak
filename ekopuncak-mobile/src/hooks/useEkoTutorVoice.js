// Dual-mode voice conversation hook for EkoTutor Voice Mode.
// Uses native live hands-free expo-speech-recognition -> /api/ekotutor (voiceMode: true) in EAS/APK builds,
// and falls back safely to expo-audio + /api/ekotutor-voice inside Expo Go without crashing.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { AudioQuality, IOSOutputFormat, setAudioModeAsync } from 'expo-audio';
import { File as ExpoFile } from 'expo-file-system';
import { requestLiveVoiceReply, sendVoiceTurn } from '../config/ai-config';
import { createAdaptiveVadState, stepAdaptiveVad, VAD_CONFIG } from '../utils/adaptive-vad';
import { getSpeechRecognitionModule } from '../utils/speech-recognition-loader';
import { getPreferredFirstName } from '../components/AvatarRenderer';
import { scheduleAfterInteractions } from '../utils/safeInteractions';

const POST_TTS_RESUME_DELAY_MS = 350;
const TAP_MODE_MAX_RECORD_MS = 45000;
const MIN_MANUAL_TAP_MS = 400;
const NO_SPEECH_RESTART_DELAY_MS = 450;

// Preset rekaman suara ringan 16kHz 32kbps mono (upload cepat) untuk fallback Expo Go
export const VOICE_M4A_RECORDING = {
  isMeteringEnabled: true,
  extension: '.m4a',
  sampleRate: 16000,
  numberOfChannels: 1,
  bitRate: 32000,
  android: {
    extension: '.m4a',
    outputFormat: 'mpeg4',
    audioEncoder: 'aac',
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 32000,
  },
  ios: {
    extension: '.m4a',
    outputFormat: IOSOutputFormat.MPEG4AAC,
    audioQuality: AudioQuality.LOW,
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 32000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/webm',
    bitsPerSecond: 32000,
  },
};

export function cleanSpeechText(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>|]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function readLocalFileAsBase64(uri) {
  if (!uri) return '';
  try {
    const f = new ExpoFile(uri);
    if (typeof f.base64 === 'function') {
      return await f.base64();
    }
  } catch (e) {}
  const resp = await fetch(uri);
  const blob = await resp.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result || '');
      const idx = s.indexOf(',');
      resolve(idx >= 0 ? s.slice(idx + 1) : s);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file audio'));
    reader.readAsDataURL(blob);
  });
}

async function configureSpeakerAudioMode() {
  try {
    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'doNotMix',
      shouldRouteThroughEarpiece: false,
    });
  } catch (e) {}
}

async function configureRecordingAudioMode() {
  await setAudioModeAsync({
    allowsRecording: true,
    playsInSilentMode: true,
    shouldPlayInBackground: false,
    interruptionMode: 'doNotMix',
    shouldRouteThroughEarpiece: false,
  });
}

export function useEkoTutorVoice({
  audioRecorder,
  activeRecTargetRef,
  activeSession,
  userName,
  userGrade,
  userRole = 'student',
  teacherContext = null,
  languageCode = 'id',
  ensureMicPermission,
  onMicPermissionDenied,
  cancelDictationIfActive,
  appendChatMessages,
  addXP,
  onQuotaExceeded,
  onVoiceReplySuccess,
}) {
  const speechModRef = useRef(getSpeechRecognitionModule());
  const [liveFallbackForced, setLiveFallbackForced] = useState(false);
  const useLiveSpeech = Boolean(speechModRef.current) && !liveFallbackForced;

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voicePhase, setVoicePhase] = useState('idle'); // 'idle' | 'listening' | 'muted' | 'thinking' | 'speaking'
  const [voiceSpeechDetected, setVoiceSpeechDetected] = useState(false);
  const [voiceTapToSendMode, setVoiceTapToSendMode] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceIsInterim, setVoiceIsInterim] = useState(false);
  const [voiceReply, setVoiceReply] = useState('');
  const [voiceStatusNote, setVoiceStatusNote] = useState('');
  const [voiceMicDenied, setVoiceMicDenied] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const voiceMeterAnim = useRef(new Animated.Value(0)).current;
  const vadIntervalRef = useRef(null);
  const tapMaxTimerRef = useRef(null);
  const voiceResumeTimerRef = useRef(null);
  const ttsWatchdogRef = useRef(null);
  const idSpeechVoiceRef = useRef(undefined);
  const voiceCancelledRef = useRef(false);
  const voiceMutedRef = useRef(false);
  const voiceTurnIdRef = useRef(0);
  const voiceAbortRef = useRef(null);
  const interimTranscriptRef = useRef('');
  const hasSubmittedTurnRef = useRef(false);
  const liveListeningActiveRef = useRef(false);
  const vadStateRef = useRef(createAdaptiveVadState());
  const voiceHistoryRef = useRef([]);
  const activeSessionRef = useRef(activeSession);
  const userNameRef = useRef(userName);
  const userGradeRef = useRef(userGrade);
  const userRoleRef = useRef(userRole);
  const teacherContextRef = useRef(teacherContext);
  const languageCodeRef = useRef(languageCode);
  const useLiveSpeechRef = useRef(useLiveSpeech);
  const startTurnRef = useRef(null);
  const finishTurnRef = useRef(null);
  const submitLiveTranscriptRef = useRef(null);
  const closeVoiceOverlayRef = useRef(null);
  const onQuotaExceededRef = useRef(onQuotaExceeded);
  const onVoiceReplySuccessRef = useRef(onVoiceReplySuccess);

  activeSessionRef.current = activeSession;
  userNameRef.current = userName;
  userGradeRef.current = userGrade;
  userRoleRef.current = userRole;
  teacherContextRef.current = teacherContext;
  languageCodeRef.current = languageCode;
  useLiveSpeechRef.current = useLiveSpeech;
  onQuotaExceededRef.current = onQuotaExceeded;
  onVoiceReplySuccessRef.current = onVoiceReplySuccess;

  useEffect(() => {
    voiceHistoryRef.current = Array.isArray(activeSession?.messages) ? activeSession.messages : [];
  }, [activeSession?.id, activeSession?.messages]);

  const cancelInFlightRequest = useCallback(() => {
    if (voiceAbortRef.current) {
      try {
        voiceAbortRef.current.abort();
      } catch (e) {}
      voiceAbortRef.current = null;
    }
  }, []);

  const cleanupTtsPlayback = useCallback(() => {
    clearTimeout(ttsWatchdogRef.current);
    ttsWatchdogRef.current = null;
    clearTimeout(voiceResumeTimerRef.current);
    voiceResumeTimerRef.current = null;
    try {
      Speech.stop();
    } catch (e) {}
  }, []);

  const stopLiveRecognition = useCallback((shouldAbort = false) => {
    const mod = speechModRef.current;
    liveListeningActiveRef.current = false;
    if (!mod) return;
    try {
      if (shouldAbort && typeof mod.abort === 'function') {
        mod.abort();
      } else if (typeof mod.stop === 'function') {
        mod.stop();
      }
    } catch (e) {}
  }, []);

  const stopRecordingCapture = useCallback(async () => {
    clearInterval(vadIntervalRef.current);
    vadIntervalRef.current = null;
    clearTimeout(tapMaxTimerRef.current);
    tapMaxTimerRef.current = null;
    stopLiveRecognition(true);
    if (activeRecTargetRef.current === 'voice') {
      activeRecTargetRef.current = null;
    }
    try {
      if (audioRecorder?.isRecording) {
        await audioRecorder.stop();
      }
    } catch (e) {}
  }, [audioRecorder, activeRecTargetRef, stopLiveRecognition]);

  // Animasi denyut lembut untuk mode berpikir, berbicara, dan mode ketuk-untuk-kirim
  useEffect(() => {
    if (!voiceOpen || voicePhase === 'idle' || voicePhase === 'muted') {
      pulseAnim.setValue(1);
      voiceMeterAnim.setValue(0);
      return undefined;
    }
    if (voicePhase === 'listening' && !voiceTapToSendMode) {
      pulseAnim.setValue(1);
      return undefined;
    }
    voiceMeterAnim.setValue(0);
    const peak = voicePhase === 'speaking' ? 1.15 : voicePhase === 'listening' ? 1.1 : 1.09;
    const dur = voicePhase === 'speaking' ? 620 : voicePhase === 'listening' ? 920 : 850;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: peak, duration: dur, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.96, duration: dur, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [voiceOpen, voicePhase, voiceTapToSendMode, pulseAnim, voiceMeterAnim]);

  useEffect(() => {
    return () => {
      voiceCancelledRef.current = true;
      voiceTurnIdRef.current += 1;
      clearInterval(vadIntervalRef.current);
      clearTimeout(tapMaxTimerRef.current);
      cancelInFlightRequest();
      cleanupTtsPlayback();
      stopLiveRecognition(true);
      try {
        if (audioRecorder?.isRecording) audioRecorder.stop();
      } catch (e) {}
    };
  }, [audioRecorder, cancelInFlightRequest, cleanupTtsPlayback, stopLiveRecognition]);

  // Pilih voice Bahasa Indonesia lokal terbaik (prioritas Google Neural / Enhanced id-ID)
  const resolveBestIndonesianVoice = useCallback(async () => {
    if (idSpeechVoiceRef.current !== undefined) return idSpeechVoiceRef.current;
    try {
      if (typeof Speech.getAvailableVoicesAsync === 'function') {
        const voices = await Speech.getAvailableVoicesAsync();
        const idVoices = (Array.isArray(voices) ? voices : []).filter((v) =>
          /^id(?:[-_]|$)/i.test(String(v?.language || ''))
        );
        const idRegionVoices = idVoices.filter((v) =>
          /^id[-_]id$/i.test(String(v?.language || ''))
        );
        const pool = idRegionVoices.length ? idRegionVoices : idVoices;
        const neuralMatch = pool.find((v) => {
          const quality = String(v?.quality || '').toLowerCase();
          const meta = `${v?.identifier || ''} ${v?.name || ''}`;
          return quality === 'enhanced' || /(?:network|neural|dfz|idc|ide)/i.test(meta);
        });
        const chosen = neuralMatch || pool[0] || idVoices[0] || null;
        idSpeechVoiceRef.current = chosen?.identifier || null;
        return idSpeechVoiceRef.current;
      }
    } catch (e) {}
    idSpeechVoiceRef.current = null;
    return null;
  }, []);

  const scheduleNextListeningTurn = useCallback((turnId, delayMs = POST_TTS_RESUME_DELAY_MS) => {
    clearTimeout(voiceResumeTimerRef.current);
    voiceResumeTimerRef.current = setTimeout(() => {
      if (voiceCancelledRef.current || voiceMutedRef.current || voiceTurnIdRef.current !== turnId) return;
      startTurnRef.current?.();
    }, delayMs);
  }, []);

  const persistTurnToSession = useCallback(
    (transcriptText, replyText) => {
      if (!transcriptText) return;
      setVoiceTranscript(transcriptText);
      setVoiceIsInterim(false);
      const sess = activeSessionRef.current;
      const baseHist = Array.isArray(voiceHistoryRef.current) ? voiceHistoryRef.current : [];
      voiceHistoryRef.current = [
        ...baseHist,
        { role: 'user', text: transcriptText },
        { role: 'bot', text: replyText },
      ];
      if (sess?.id) {
        const userMsgCount = (sess.messages || []).filter((m) => m.role === 'user').length;
        const autoTitle =
          userMsgCount === 0 || sess.title === 'Percakapan Baru'
            ? transcriptText.length > 30
              ? `${transcriptText.slice(0, 30)}…`
              : transcriptText
            : null;
        appendChatMessages(
          sess.id,
          [
            { role: 'user', text: transcriptText, meta: { voiceMode: true } },
            { role: 'bot', text: replyText },
          ],
          autoTitle
        );
        if (typeof addXP === 'function') addXP(10);
      }
    },
    [addXP, appendChatMessages]
  );

  const speakVoiceReply = useCallback(
    async (spokenText, turnId) => {
      cleanupTtsPlayback();
      await stopRecordingCapture();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

      setVoiceReply(spokenText);
      setVoiceTapToSendMode(false);
      setVoiceIsInterim(false);
      setVoicePhase('speaking');
      setVoiceStatusNote('');

      // Pastikan audio diarahkan ke speaker utama sebelum TTS dimulai
      await configureSpeakerAudioMode();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

      const bestVoiceId = await resolveBestIndonesianVoice();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

      try {
        Speech.stop();
      } catch (e) {}

      let settled = false;
      const onFinished = () => {
        if (settled) return;
        settled = true;
        clearTimeout(ttsWatchdogRef.current);
        ttsWatchdogRef.current = null;
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;
        if (voiceMutedRef.current) {
          setVoicePhase('muted');
          return;
        }
        // Jeda 350ms anti-gema speaker sebelum membuka pendengaran giliran berikutnya
        scheduleNextListeningTurn(turnId, POST_TTS_RESUME_DELAY_MS);
      };

      const estMs = Math.max(12000, Math.min(45000, spokenText.length * 140));
      clearTimeout(ttsWatchdogRef.current);
      ttsWatchdogRef.current = setTimeout(onFinished, estMs);

      Speech.speak(spokenText, {
        language: 'id-ID',
        ...(bestVoiceId ? { voice: bestVoiceId } : {}),
        rate: 1.03,
        pitch: 1.0,
        onDone: onFinished,
        onStopped: onFinished,
        onError: onFinished,
      });
    },
    [cleanupTtsPlayback, stopRecordingCapture, resolveBestIndonesianVoice, scheduleNextListeningTurn]
  );

  // Kirim transkrip live langsung ke /api/ekotutor (voiceMode: true) tanpa upload audio/Whisper
  const submitLiveTranscript = useCallback(
    async (rawTranscript, turnId) => {
      const cleanTranscript = String(rawTranscript || '').trim();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;
      stopLiveRecognition(false);
      voiceMeterAnim.setValue(0);
      setVoiceSpeechDetected(false);

      if (cleanTranscript.length < 2) {
        setVoiceIsInterim(false);
        scheduleNextListeningTurn(turnId, NO_SPEECH_RESTART_DELAY_MS);
        return;
      }

      setVoiceTranscript(cleanTranscript);
      setVoiceIsInterim(false);
      setVoicePhase('thinking');
      setVoiceStatusNote('');

      cancelInFlightRequest();
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      voiceAbortRef.current = ctrl;

      try {
        const res = await requestLiveVoiceReply({
          transcript: cleanTranscript,
          history: (voiceHistoryRef.current || []).slice(-8),
          userName: getPreferredFirstName(userNameRef.current, 'Teman'),
          userGrade: Number(userGradeRef.current) || 11,
          userRole: userRoleRef.current || 'student',
          teacherContext: teacherContextRef.current || null,
          languageCode: languageCodeRef.current || 'id',
          timeoutMs: 12000,
          signal: ctrl ? ctrl.signal : null,
        });

        if (voiceAbortRef.current === ctrl) voiceAbortRef.current = null;
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId || res?.aborted) return;

        if (res?.code === 'AI_QUOTA_EXCEEDED') {
          const payload429 = res.quotaExceeded || {
            code: 'AI_QUOTA_EXCEEDED',
            feature: 'ekotutor',
            error: res.error || '',
          };
          await closeVoiceOverlayRef.current?.();
          scheduleAfterInteractions(() => {
            onQuotaExceededRef.current?.(payload429);
          }, 90);
          return;
        }

        if (!res?.ok || !res.reply) {
          const msg = res?.error || 'Server EkoTutor AI sedang sibuk. Coba bicara lagi sebentar ya.';
          setVoiceStatusNote(msg);
          if (res?.status === 401) {
            voiceMutedRef.current = true;
            setVoicePhase('muted');
            return;
          }
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 1400);
          return;
        }

        const replyText = cleanSpeechText(res.reply);
        if (!replyText) {
          setVoiceStatusNote('Jawaban tidak terbaca. Silakan ulangi pertanyaanmu.');
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 1100);
          return;
        }

        persistTurnToSession(cleanTranscript, replyText);
        onVoiceReplySuccessRef.current?.();
        await speakVoiceReply(replyText, turnId);
      } catch (err) {
        if (voiceAbortRef.current === ctrl) voiceAbortRef.current = null;
        if (!voiceCancelledRef.current && voiceTurnIdRef.current === turnId) {
          setVoiceStatusNote('Koneksi sempat terganggu. Kembali mendengarkan...');
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 1300);
        }
      }
    },
    [cancelInFlightRequest, persistTurnToSession, scheduleNextListeningTurn, speakVoiceReply, stopLiveRecognition, voiceMeterAnim]
  );

  submitLiveTranscriptRef.current = submitLiveTranscript;

  // Listener native expo-speech-recognition (hanya aktif saat modul native tersedia & overlay terbuka)
  useEffect(() => {
    const mod = speechModRef.current;
    if (!mod || !voiceOpen || !useLiveSpeech) return undefined;

    const subs = [];
    const safeSub = (eventName, handler) => {
      try {
        const sub = mod.addListener(eventName, handler);
        if (sub && typeof sub.remove === 'function') subs.push(sub);
      } catch (e) {}
    };

    safeSub('start', () => {
      if (voiceCancelledRef.current || voiceMutedRef.current) return;
      liveListeningActiveRef.current = true;
      interimTranscriptRef.current = '';
      hasSubmittedTurnRef.current = false;
      setVoicePhase('listening');
      setVoiceSpeechDetected(false);
      setVoiceTapToSendMode(false);
      setVoiceIsInterim(false);
    });

    safeSub('volumechange', (ev) => {
      if (!liveListeningActiveRef.current || voiceCancelledRef.current || voiceMutedRef.current) return;
      const raw = typeof ev?.value === 'number' && Number.isFinite(ev.value) ? ev.value : -2;
      const norm = Math.max(0, Math.min(1, (raw + 2) / 12));
      Animated.timing(voiceMeterAnim, {
        toValue: norm,
        duration: 90,
        useNativeDriver: true,
      }).start();
    });

    safeSub('result', (ev) => {
      if (voiceCancelledRef.current || voiceMutedRef.current || hasSubmittedTurnRef.current) return;
      const first = Array.isArray(ev?.results) ? ev.results[0] : null;
      const text = String(first?.transcript || '').trim();
      if (text) {
        interimTranscriptRef.current = text;
        setVoiceTranscript(text);
        setVoiceSpeechDetected(true);
        setVoiceStatusNote('');
        setVoiceIsInterim(!ev?.isFinal);
      }
      if (ev?.isFinal && text.length >= 2) {
        hasSubmittedTurnRef.current = true;
        liveListeningActiveRef.current = false;
        const turnId = voiceTurnIdRef.current;
        submitLiveTranscriptRef.current?.(text, turnId);
      }
    });

    safeSub('end', () => {
      liveListeningActiveRef.current = false;
      voiceMeterAnim.setValue(0);
      if (voiceCancelledRef.current || voiceMutedRef.current || hasSubmittedTurnRef.current) return;
      const turnId = voiceTurnIdRef.current;
      const pending = interimTranscriptRef.current.trim();
      if (pending.length >= 2) {
        hasSubmittedTurnRef.current = true;
        submitLiveTranscriptRef.current?.(pending, turnId);
      } else {
        setVoiceSpeechDetected(false);
        setVoiceIsInterim(false);
        scheduleNextListeningTurn(turnId, NO_SPEECH_RESTART_DELAY_MS);
      }
    });

    safeSub('error', (ev) => {
      liveListeningActiveRef.current = false;
      voiceMeterAnim.setValue(0);
      if (voiceCancelledRef.current || voiceMutedRef.current) return;
      const code = String(ev?.error || '').toLowerCase();
      const turnId = voiceTurnIdRef.current;

      if (code === 'aborted') return;

      if (code === 'no-speech' || code === 'speech-timeout' || code === 'nomatch') {
        const pending = interimTranscriptRef.current.trim();
        if (!hasSubmittedTurnRef.current && pending.length >= 2) {
          hasSubmittedTurnRef.current = true;
          submitLiveTranscriptRef.current?.(pending, turnId);
          return;
        }
        setVoiceSpeechDetected(false);
        setVoiceIsInterim(false);
        scheduleNextListeningTurn(turnId, NO_SPEECH_RESTART_DELAY_MS);
        return;
      }

      if (code === 'not-allowed') {
        setVoiceStatusNote('Izin mikrofon atau pengenalan suara belum aktif. Aktifkan di Pengaturan HP.');
        setVoiceMicDenied(true);
        voiceMutedRef.current = true;
        setVoicePhase('muted');
        onMicPermissionDenied?.();
        return;
      }

      if (code === 'service-not-allowed' || code === 'language-not-supported') {
        // Beralih otomatis ke mode rekam fallback jika layanan Google Speech tidak tersedia di perangkat
        setLiveFallbackForced(true);
        setVoiceStatusNote('Beralih ke mode rekam suara otomatis...');
        scheduleNextListeningTurn(turnId, 400);
        return;
      }

      if (code === 'busy' || code === 'too-many-requests') {
        scheduleNextListeningTurn(turnId, 950);
        return;
      }

      setVoiceStatusNote('Pengenalan suara terganggu sejenak, mencoba mendengarkan lagi...');
      scheduleNextListeningTurn(turnId, 1100);
    });

    return () => {
      subs.forEach((s) => {
        try {
          s.remove();
        } catch (e) {}
      });
    };
  }, [scheduleNextListeningTurn, useLiveSpeech, voiceMeterAnim, voiceOpen]);

  // Mulai giliran dengar: Live Hands-Free di APK/EAS, atau fallback expo-audio di Expo Go
  const startListeningTurn = useCallback(async () => {
    if (voiceCancelledRef.current || voiceMutedRef.current) return;
    cleanupTtsPlayback();
    await stopRecordingCapture();
    if (voiceCancelledRef.current || voiceMutedRef.current) return;

    const mod = speechModRef.current;
    if (mod && useLiveSpeechRef.current) {
      try {
        const perm = await mod.requestPermissionsAsync();
        if (!perm?.granted) {
          if (!voiceCancelledRef.current) {
            setVoiceStatusNote('Izin mikrofon dan pengenalan suara diperlukan untuk Mode Suara Live.');
            setVoiceMicDenied(true);
            voiceMutedRef.current = true;
            setVoicePhase('muted');
            onMicPermissionDenied?.();
          }
          return;
        }
        setVoiceMicDenied(false);
        if (voiceCancelledRef.current || voiceMutedRef.current) return;

        const turnId = voiceTurnIdRef.current + 1;
        voiceTurnIdRef.current = turnId;
        interimTranscriptRef.current = '';
        hasSubmittedTurnRef.current = false;
        voiceMeterAnim.setValue(0);
        setVoicePhase('listening');
        setVoiceSpeechDetected(false);
        setVoiceTapToSendMode(false);
        setVoiceIsInterim(false);

        mod.start({
          lang: 'id-ID',
          interimResults: true,
          continuous: false,
          addsPunctuation: true,
          volumeChangeEventOptions: { enabled: true, intervalMillis: 120 },
        });
        return;
      } catch (err) {
        // Jika start native gagal di perangkat tertentu, fallback mulus ke expo-audio
        setLiveFallbackForced(true);
        useLiveSpeechRef.current = false;
      }
    }

    // Fallback Expo Go (expo-audio + Auto-VAD / ketuk Raka -> /api/ekotutor-voice)
    const granted = await ensureMicPermission('Mode Suara Live');
    if (!granted || voiceCancelledRef.current) {
      setVoiceMicDenied(true);
      setVoicePhase('muted');
      return;
    }
    setVoiceMicDenied(false);

    const turnId = voiceTurnIdRef.current + 1;
    voiceTurnIdRef.current = turnId;

    try {
      await configureRecordingAudioMode();
      const preStatus = typeof audioRecorder.getStatus === 'function' ? audioRecorder.getStatus() : null;
      if (!preStatus?.canRecord) {
        await audioRecorder.prepareToRecordAsync();
      }
      if (voiceCancelledRef.current || voiceMutedRef.current || voiceTurnIdRef.current !== turnId) {
        try {
          if (audioRecorder?.isRecording) await audioRecorder.stop();
        } catch (e) {}
        return;
      }

      audioRecorder.record();
      activeRecTargetRef.current = 'voice';
      vadStateRef.current = createAdaptiveVadState(Date.now());
      voiceMeterAnim.setValue(0);
      setVoicePhase('listening');
      setVoiceSpeechDetected(false);
      setVoiceTapToSendMode(false);
      setVoiceIsInterim(false);

      let pollingBusy = false;
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = setInterval(async () => {
        if (pollingBusy) return;
        if (
          voiceCancelledRef.current ||
          voiceMutedRef.current ||
          voiceTurnIdRef.current !== turnId ||
          activeRecTargetRef.current !== 'voice'
        ) {
          clearInterval(vadIntervalRef.current);
          vadIntervalRef.current = null;
          return;
        }

        pollingBusy = true;
        try {
          let status = null;
          if (typeof audioRecorder.getStatusAsync === 'function') {
            status = await audioRecorder.getStatusAsync();
          } else if (typeof audioRecorder.getStatus === 'function') {
            status = audioRecorder.getStatus();
          }
          if (
            voiceCancelledRef.current ||
            voiceMutedRef.current ||
            voiceTurnIdRef.current !== turnId ||
            activeRecTargetRef.current !== 'voice'
          ) {
            return;
          }

          const now = Date.now();
          const db =
            status && typeof status.metering === 'number' && Number.isFinite(status.metering)
              ? status.metering
              : -160;
          const step = stepAdaptiveVad(vadStateRef.current, db, now);

          if (step.action === 'switch_tap_mode') {
            clearInterval(vadIntervalRef.current);
            vadIntervalRef.current = null;
            voiceMeterAnim.setValue(0);
            setVoiceTapToSendMode(true);
            setVoiceSpeechDetected(false);
            clearTimeout(tapMaxTimerRef.current);
            tapMaxTimerRef.current = setTimeout(() => {
              if (
                !voiceCancelledRef.current &&
                !voiceMutedRef.current &&
                voiceTurnIdRef.current === turnId &&
                activeRecTargetRef.current === 'voice'
              ) {
                finishTurnRef.current?.(turnId, { forceManualTap: true });
              }
            }, TAP_MODE_MAX_RECORD_MS);
            return;
          }

          Animated.timing(voiceMeterAnim, {
            toValue: step.level,
            duration: 100,
            useNativeDriver: true,
          }).start();

          if (step.speakingNow) {
            setVoiceSpeechDetected(true);
            setVoiceStatusNote('');
          } else if (!vadStateRef.current.hasSpoken) {
            setVoiceSpeechDetected(false);
          }

          if (step.action === 'send') {
            clearInterval(vadIntervalRef.current);
            vadIntervalRef.current = null;
            finishTurnRef.current?.(turnId, { forceManualTap: false });
            return;
          }

          if (step.action === 'refresh_idle') {
            clearInterval(vadIntervalRef.current);
            vadIntervalRef.current = null;
            startTurnRef.current?.();
          }
        } catch (e) {
          // Abaikan kegagalan baca metering sementara pada satu tick
        } finally {
          pollingBusy = false;
        }
      }, VAD_CONFIG.pollMs);
    } catch (err) {
      if (!voiceCancelledRef.current) {
        setVoiceStatusNote('Mikrofon sedang sibuk. Ketuk tombol mikrofon untuk mulai ulang.');
        setVoicePhase('muted');
      }
    }
  }, [audioRecorder, activeRecTargetRef, cleanupTtsPlayback, ensureMicPermission, stopRecordingCapture, voiceMeterAnim]);

  const finishListeningTurn = useCallback(
    async (turnId, { forceManualTap = false } = {}) => {
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;
      if (activeRecTargetRef.current !== 'voice') return;
      activeRecTargetRef.current = null;

      const vadSnap = { ...vadStateRef.current };
      const recordedDurationMs = Math.max(0, Date.now() - (vadSnap.startedAt || Date.now()));
      await stopRecordingCapture();
      await configureSpeakerAudioMode();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

      voiceMeterAnim.setValue(0);
      setVoiceSpeechDetected(false);
      setVoiceTapToSendMode(false);

      const spokenSpanMs =
        vadSnap.speechStartMs && vadSnap.silenceStartMs
          ? Math.max(0, vadSnap.silenceStartMs - vadSnap.speechStartMs)
          : 0;
      const effectiveSpeechMs = Math.max(vadSnap.totalSpeechMs || 0, spokenSpanMs);
      if (!forceManualTap && (!vadSnap.hasSpoken || effectiveSpeechMs < VAD_CONFIG.minValidSpeechMs)) {
        scheduleNextListeningTurn(turnId, 200);
        return;
      }

      if (recordedDurationMs < MIN_MANUAL_TAP_MS) {
        setVoiceStatusNote('Rekaman terlalu singkat. Coba bicara sedikit lebih lama ya.');
        scheduleNextListeningTurn(turnId, 650);
        return;
      }

      setVoicePhase('thinking');
      setVoiceStatusNote('');

      cancelInFlightRequest();
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      voiceAbortRef.current = ctrl;

      try {
        const uri = audioRecorder.uri;
        if (!uri) {
          setVoiceStatusNote('Rekaman audio tidak ditemukan. Kembali mendengarkan...');
          scheduleNextListeningTurn(turnId, 600);
          return;
        }

        const audioBase64 = await readLocalFileAsBase64(uri);
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

        const voiceRes = await sendVoiceTurn({
          audioBase64,
          mimeType: 'audio/m4a',
          durationMs: recordedDurationMs,
          history: (voiceHistoryRef.current || []).slice(-8),
          studentContext: {
            name: getPreferredFirstName(userNameRef.current, 'Teman'),
            grade: Number(userGradeRef.current) || 11,
          },
          userRole: userRoleRef.current || 'student',
          teacherContext: teacherContextRef.current || null,
          languageCode: languageCodeRef.current || 'id',
          timeoutMs: 12000,
          signal: ctrl ? ctrl.signal : null,
        });

        if (voiceAbortRef.current === ctrl) voiceAbortRef.current = null;
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId || voiceRes?.aborted) return;

        if (voiceRes?.ok && voiceRes.silent) {
          setVoiceStatusNote('Suara belum terdengar jelas. Silakan bicara lebih dekat ke mikrofon.');
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 750);
          return;
        }

        if (voiceRes?.code === 'AI_QUOTA_EXCEEDED') {
          const payload429 = voiceRes.quotaExceeded || {
            code: 'AI_QUOTA_EXCEEDED',
            feature: 'ekotutor',
            error: voiceRes.error || '',
          };
          await closeVoiceOverlayRef.current?.();
          scheduleAfterInteractions(() => {
            onQuotaExceededRef.current?.(payload429);
          }, 90);
          return;
        }

        if (!voiceRes?.ok || !voiceRes.reply) {
          setVoiceStatusNote(voiceRes?.error || 'Koneksi sempat terganggu, kembali mendengarkan...');
          if (voiceRes?.status === 401) {
            voiceMutedRef.current = true;
            setVoicePhase('muted');
            return;
          }
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 1300);
          return;
        }

        const transcriptText = String(voiceRes.transcript || '').trim();
        const replyText = cleanSpeechText(voiceRes.reply);
        if (!replyText) {
          setVoiceStatusNote('Jawaban tidak terbaca. Silakan coba bicara lagi.');
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 900);
          return;
        }

        persistTurnToSession(transcriptText, replyText);
        onVoiceReplySuccessRef.current?.();
        await speakVoiceReply(replyText, turnId);
      } catch (err) {
        if (voiceAbortRef.current === ctrl) voiceAbortRef.current = null;
        if (!voiceCancelledRef.current && voiceTurnIdRef.current === turnId) {
          setVoiceStatusNote('Koneksi sempat terganggu, kembali mendengarkan...');
          setVoicePhase('listening');
          scheduleNextListeningTurn(turnId, 1200);
        }
      }
    },
    [
      activeRecTargetRef,
      audioRecorder,
      cancelInFlightRequest,
      persistTurnToSession,
      scheduleNextListeningTurn,
      speakVoiceReply,
      stopRecordingCapture,
      voiceMeterAnim,
    ]
  );

  startTurnRef.current = startListeningTurn;
  finishTurnRef.current = finishListeningTurn;

  const openVoiceOverlay = useCallback(async () => {
    await cancelDictationIfActive?.();

    // Always run just-in-time microphone explanation & RECORD_AUDIO check before launching Live Voice
    const micGranted = await ensureMicPermission('Mode Suara Live');
    if (!micGranted) {
      setVoiceMicDenied(true);
      return;
    }

    const mod = speechModRef.current;
    if (mod && useLiveSpeechRef.current) {
      try {
        const perm = await mod.requestPermissionsAsync();
        if (!perm?.granted) {
          setVoiceStatusNote('Izin pengenalan suara diperlukan untuk Mode Suara Live.');
          setVoiceMicDenied(true);
          onMicPermissionDenied?.();
          return;
        }
      } catch (e) {
        // Fallback to expo-audio path automatically
      }
    }

    voiceCancelledRef.current = false;
    voiceMutedRef.current = false;
    interimTranscriptRef.current = '';
    hasSubmittedTurnRef.current = false;
    voiceMeterAnim.setValue(0);
    setVoiceTranscript('');
    setVoiceIsInterim(false);
    setVoiceReply('');
    setVoiceStatusNote('');
    setVoiceMicDenied(false);
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoicePhase('listening');
    setVoiceOpen(true);
    Haptics.selectionAsync().catch(() => {});

    resolveBestIndonesianVoice().catch(() => {});

    setTimeout(() => {
      if (!voiceCancelledRef.current && !voiceMutedRef.current) {
        startTurnRef.current?.();
      }
    }, 180);
  }, [cancelDictationIfActive, ensureMicPermission, onMicPermissionDenied, resolveBestIndonesianVoice, voiceMeterAnim]);

  const closeVoiceOverlay = useCallback(async () => {
    voiceCancelledRef.current = true;
    voiceMutedRef.current = false;
    voiceTurnIdRef.current += 1;
    interimTranscriptRef.current = '';
    hasSubmittedTurnRef.current = false;
    cancelInFlightRequest();
    cleanupTtsPlayback();
    await stopRecordingCapture();
    await configureSpeakerAudioMode();
    voiceMeterAnim.setValue(0);
    setVoiceOpen(false);
    setVoicePhase('idle');
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoiceIsInterim(false);
    setVoiceStatusNote('');
    setVoiceMicDenied(false);
  }, [cancelInFlightRequest, cleanupTtsPlayback, stopRecordingCapture, voiceMeterAnim]);

  closeVoiceOverlayRef.current = closeVoiceOverlay;

  const handleToggleVoiceMute = useCallback(async () => {
    if (voiceCancelledRef.current) return;
    Haptics.selectionAsync().catch(() => {});
    if (voiceMutedRef.current || voicePhase === 'muted') {
      voiceMutedRef.current = false;
      setVoiceStatusNote('');
      await startListeningTurn();
      return;
    }
    voiceMutedRef.current = true;
    voiceTurnIdRef.current += 1;
    interimTranscriptRef.current = '';
    cancelInFlightRequest();
    cleanupTtsPlayback();
    await stopRecordingCapture();
    await configureSpeakerAudioMode();
    voiceMeterAnim.setValue(0);
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoiceIsInterim(false);
    setVoicePhase('muted');
  }, [cancelInFlightRequest, cleanupTtsPlayback, startListeningTurn, stopRecordingCapture, voiceMeterAnim, voicePhase]);

  const handleTapRakaOrb = useCallback(() => {
    if (voiceCancelledRef.current) return;
    if (voicePhase === 'speaking') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      voiceMutedRef.current = false;
      voiceTurnIdRef.current += 1;
      cancelInFlightRequest();
      cleanupTtsPlayback();
      setVoiceStatusNote('');
      startListeningTurn();
      return;
    }
    if (voicePhase === 'muted') {
      handleToggleVoiceMute();
      return;
    }
    if (voicePhase === 'listening') {
      if (useLiveSpeechRef.current && speechModRef.current) {
        const pending = interimTranscriptRef.current.trim();
        if (pending.length >= 2) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          stopLiveRecognition(false);
        }
        return;
      }
      const elapsed = Date.now() - (vadStateRef.current?.startedAt || 0);
      if (elapsed >= MIN_MANUAL_TAP_MS) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        finishListeningTurn(voiceTurnIdRef.current, { forceManualTap: true });
      }
    }
  }, [cancelInFlightRequest, cleanupTtsPlayback, finishListeningTurn, handleToggleVoiceMute, startListeningTurn, stopLiveRecognition, voicePhase]);

  const voiceStatusLabel =
    voicePhase === 'listening'
      ? voiceTapToSendMode
        ? 'Sedang merekam — ketuk Raka saat selesai bicara'
        : 'Mendengarkan...'
      : voicePhase === 'muted'
        ? 'Mikrofon dibisukan'
        : voicePhase === 'thinking'
          ? 'Sedang berpikir...'
          : voicePhase === 'speaking'
            ? 'Raka berbicara...'
            : 'Mendengarkan...';

  return {
    voiceOpen,
    voicePhase,
    voiceLiveMode: useLiveSpeech,
    voiceIsInterim,
    voiceSpeechDetected,
    voiceTapToSendMode,
    voiceTranscript,
    voiceReply,
    voiceStatusNote,
    voiceStatusLabel,
    voiceMicDenied,
    pulseAnim,
    voiceMeterAnim,
    openVoiceOverlay,
    closeVoiceOverlay,
    handleTapRakaOrb,
    handleToggleVoiceMute,
  };
}
