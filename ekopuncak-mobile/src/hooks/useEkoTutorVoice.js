// Decoupled voice conversation hook for EkoTutor Voice Mode.
// Runs 100% inside Expo Go using expo-audio + hybrid Auto-VAD / tap-Raka capture,
// 1-hop /api/ekotutor-voice, and local Google Neural id-ID speech via expo-speech.
// For EAS production builds, swapping the input capture adapter to live
// expo-speech-recognition only requires updating startListeningTurn/finishListeningTurn here.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { AudioQuality, IOSOutputFormat, setAudioModeAsync } from 'expo-audio';
import { File as ExpoFile } from 'expo-file-system';
import { sendVoiceTurn } from '../config/ai-config';
import { createAdaptiveVadState, stepAdaptiveVad, VAD_CONFIG } from '../utils/adaptive-vad';
import { getPreferredFirstName } from '../components/AvatarRenderer';

const POST_TTS_RESUME_DELAY_MS = 250;
const TAP_MODE_MAX_RECORD_MS = 45000;
const MIN_MANUAL_TAP_MS = 320;

// Preset rekaman suara ringan 16kHz 32kbps mono (upload cepat) dengan metering di root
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
  ensureMicPermission,
  cancelDictationIfActive,
  appendChatMessages,
  addXP,
}) {
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voicePhase, setVoicePhase] = useState('idle'); // 'idle' | 'listening' | 'muted' | 'thinking' | 'speaking'
  const [voiceSpeechDetected, setVoiceSpeechDetected] = useState(false);
  const [voiceTapToSendMode, setVoiceTapToSendMode] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceReply, setVoiceReply] = useState('');
  const [voiceStatusNote, setVoiceStatusNote] = useState('');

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
  const vadStateRef = useRef(createAdaptiveVadState());
  const voiceHistoryRef = useRef([]);
  const activeSessionRef = useRef(activeSession);
  const userNameRef = useRef(userName);
  const userGradeRef = useRef(userGrade);
  const startTurnRef = useRef(null);
  const finishTurnRef = useRef(null);

  activeSessionRef.current = activeSession;
  userNameRef.current = userName;
  userGradeRef.current = userGrade;

  useEffect(() => {
    voiceHistoryRef.current = Array.isArray(activeSession?.messages) ? activeSession.messages : [];
  }, [activeSession?.id, activeSession?.messages]);

  const cleanupTtsPlayback = useCallback(() => {
    clearTimeout(ttsWatchdogRef.current);
    ttsWatchdogRef.current = null;
    clearTimeout(voiceResumeTimerRef.current);
    voiceResumeTimerRef.current = null;
    try {
      Speech.stop();
    } catch (e) {}
  }, []);

  const stopRecordingCapture = useCallback(async () => {
    clearInterval(vadIntervalRef.current);
    vadIntervalRef.current = null;
    clearTimeout(tapMaxTimerRef.current);
    tapMaxTimerRef.current = null;
    if (activeRecTargetRef.current === 'voice') {
      activeRecTargetRef.current = null;
    }
    try {
      if (audioRecorder?.isRecording) {
        await audioRecorder.stop();
      }
    } catch (e) {}
  }, [audioRecorder, activeRecTargetRef]);

  // Animasi denyut lembut untuk mode rekam stuck-metering (-160 dB), berpikir, dan berbicara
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
      cleanupTtsPlayback();
      try {
        if (audioRecorder?.isRecording) audioRecorder.stop();
      } catch (e) {}
    };
  }, [audioRecorder, cleanupTtsPlayback]);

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

  const speakVoiceReply = useCallback(
    async (spokenText, turnId) => {
      cleanupTtsPlayback();
      await stopRecordingCapture();
      if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

      setVoiceReply(spokenText);
      setVoiceTapToSendMode(false);
      setVoicePhase('speaking');
      setVoiceStatusNote('');

      // Pastikan rekaman berhenti total dan audio keluar lewat speaker utama sebelum berbicara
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
        // Jeda 250ms agar gema speaker tidak masuk mikrofon sebelum merekam giliran berikutnya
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

  // Adapter input suara Expo Go (Auto-VAD bila metering nyata > -155 dB; ketuk Raka bila stuck -160 dB)
  const startListeningTurn = useCallback(async () => {
    if (voiceCancelledRef.current || voiceMutedRef.current) return;
    cleanupTtsPlayback();
    await stopRecordingCapture();
    if (voiceCancelledRef.current || voiceMutedRef.current) return;

    const granted = await ensureMicPermission();
    if (!granted || voiceCancelledRef.current) {
      setVoicePhase('muted');
      return;
    }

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

      let pollingBusy = false;
      clearInterval(vadIntervalRef.current);
      // Satu pembaca metering setiap 120ms agar MediaRecorder.getMaxAmplitude() Android tidak ter-reset ganda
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
            // Metering stuck di -160 dB selama ~1,5 detik: hentikan polling VAD, aktifkan denyut lembut & ketuk Raka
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
        scheduleNextListeningTurn(turnId, 160);
        return;
      }

      setVoicePhase('thinking');
      setVoiceStatusNote('');

      try {
        const uri = audioRecorder.uri;
        if (!uri) {
          scheduleNextListeningTurn(turnId, 240);
          return;
        }

        const audioBase64 = await readLocalFileAsBase64(uri);
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

        const voiceRes = await sendVoiceTurn({
          audioBase64,
          mimeType: 'audio/m4a',
          history: (voiceHistoryRef.current || []).slice(-8),
          studentContext: {
            name: getPreferredFirstName(userNameRef.current, 'Teman'),
            grade: Number(userGradeRef.current) || 11,
          },
        });
        if (voiceCancelledRef.current || voiceTurnIdRef.current !== turnId) return;

        if (voiceRes?.ok && voiceRes.silent) {
          scheduleNextListeningTurn(turnId, 200);
          return;
        }

        if (!voiceRes?.ok || !voiceRes.reply) {
          setVoiceStatusNote(voiceRes?.error || 'Koneksi sempat terganggu, kembali merekam...');
          scheduleNextListeningTurn(turnId, 850);
          return;
        }

        const transcriptText = String(voiceRes.transcript || '').trim();
        const replyText = cleanSpeechText(voiceRes.reply);
        if (!replyText) {
          scheduleNextListeningTurn(turnId, 200);
          return;
        }

        if (transcriptText) {
          setVoiceTranscript(transcriptText);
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
            addXP(10);
          }
        }

        await speakVoiceReply(replyText, turnId);
      } catch (err) {
        if (!voiceCancelledRef.current && voiceTurnIdRef.current === turnId) {
          setVoiceStatusNote('Koneksi sempat terganggu, kembali merekam...');
          scheduleNextListeningTurn(turnId, 850);
        }
      }
    },
    [
      activeRecTargetRef,
      addXP,
      appendChatMessages,
      audioRecorder,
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
    const granted = await ensureMicPermission();
    if (!granted) return;

    voiceCancelledRef.current = false;
    voiceMutedRef.current = false;
    voiceMeterAnim.setValue(0);
    setVoiceTranscript('');
    setVoiceReply('');
    setVoiceStatusNote('');
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoicePhase('listening');
    setVoiceOpen(true);
    Haptics.selectionAsync().catch(() => {});

    // Muat daftar voice lokal id-ID sekali di awal agar balasan suara keluar instan
    resolveBestIndonesianVoice().catch(() => {});

    setTimeout(() => {
      if (!voiceCancelledRef.current && !voiceMutedRef.current) {
        startTurnRef.current?.();
      }
    }, 180);
  }, [cancelDictationIfActive, ensureMicPermission, resolveBestIndonesianVoice, voiceMeterAnim]);

  const closeVoiceOverlay = useCallback(async () => {
    voiceCancelledRef.current = true;
    voiceMutedRef.current = false;
    voiceTurnIdRef.current += 1;
    cleanupTtsPlayback();
    await stopRecordingCapture();
    await configureSpeakerAudioMode();
    voiceMeterAnim.setValue(0);
    setVoiceOpen(false);
    setVoicePhase('idle');
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoiceStatusNote('');
  }, [cleanupTtsPlayback, stopRecordingCapture, voiceMeterAnim]);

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
    cleanupTtsPlayback();
    await stopRecordingCapture();
    await configureSpeakerAudioMode();
    voiceMeterAnim.setValue(0);
    setVoiceSpeechDetected(false);
    setVoiceTapToSendMode(false);
    setVoicePhase('muted');
  }, [cleanupTtsPlayback, startListeningTurn, stopRecordingCapture, voiceMeterAnim, voicePhase]);

  const handleTapRakaOrb = useCallback(() => {
    if (voiceCancelledRef.current) return;
    if (voicePhase === 'speaking') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      voiceMutedRef.current = false;
      voiceTurnIdRef.current += 1;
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
      const elapsed = Date.now() - (vadStateRef.current?.startedAt || 0);
      if (elapsed >= MIN_MANUAL_TAP_MS) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        finishListeningTurn(voiceTurnIdRef.current, { forceManualTap: true });
      }
    }
  }, [cleanupTtsPlayback, finishListeningTurn, handleToggleVoiceMute, startListeningTurn, voicePhase]);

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
    voiceSpeechDetected,
    voiceTapToSendMode,
    voiceTranscript,
    voiceReply,
    voiceStatusNote,
    voiceStatusLabel,
    pulseAnim,
    voiceMeterAnim,
    openVoiceOverlay,
    closeVoiceOverlay,
    handleTapRakaOrb,
    handleToggleVoiceMute,
  };
}
