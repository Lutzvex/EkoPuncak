import {
  type MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Behavior,
  EndSensitivity,
  type FunctionDeclaration,
  type FunctionResponse,
  FunctionResponseScheduling,
  GoogleGenAI,
  Modality,
  type LiveServerMessage,
  type Session,
  type Tool,
  Type,
} from "@google/genai";
import type {
  CharacterId,
  CharacterStats,
  DrillLogAnswerPayload,
  DrillSource,
  DrillSummaryPayload,
  ExpressionDirective,
  ExpressionName,
  PomodoroVoiceAction,
  StudyMemoryInput,
  StudyMemoryItem,
  StudyMoodAdjustmentPayload,
  StudyMoodSentiment,
} from "../types/soluna";
import { LOW_ENERGY_THRESHOLD } from "../types/soluna";
import type { QuotaExceeded429Payload } from "../lib/monetizationBridge";

export type GeminiLiveStatus = "idle" | "connecting" | "connected" | "error";

export type VisionMode = "off" | "screen" | "camera";

export interface LiveStudyContext {
  currentGoal: string;
  todaySessions: number;
  recentMemories: StudyMemoryItem[];
  activeTopic?: string;
  initialMode?: string;
  stats?: CharacterStats;
  recentMoodEvent?: string;
}

interface UseGeminiLiveOptions {
  onExpressionChange?: (directive: ExpressionDirective) => void;
  onPomodoroCommand?: (action: PomodoroVoiceAction) => void;
  onSaveStudyMemory?: (memory: StudyMemoryInput) => void;
  onDrillAnswer?: (payload: DrillLogAnswerPayload) => void;
  onDrillSummary?: (payload: DrillSummaryPayload) => void;
  onAdjustStudyMood?: (payload: StudyMoodAdjustmentPayload) => void;
  onQuotaExceeded?: (payload: QuotaExceeded429Payload) => void;
  onSessionTokenConsumed?: () => void;
  getStudyContext?: () => LiveStudyContext;
}

interface DrillStartPromptParams {
  topic: string;
  source: DrillSource;
  contextDetail?: string;
}

interface DrillFinishPromptParams {
  topic: string;
  answeredCount: number;
  correctCount: number;
  reviewPoints: string[];
}

interface UseGeminiLiveResult {
  status: GeminiLiveStatus;
  error: string | null;
  isMuted: boolean;
  isSpeaking: boolean;
  isSpeakingRef: MutableRefObject<boolean>;
  mouthLevelRef: MutableRefObject<number>;
  visionMode: VisionMode;
  visionStream: MediaStream | null;
  visionError: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  toggleMute: () => void;
  startScreenShare: () => Promise<boolean>;
  startCamera: () => Promise<boolean>;
  stopVision: () => void;
  sendPomodoroEvent: (contextMessage: string) => boolean;
  sendDrillStart: (params: DrillStartPromptParams) => boolean;
  sendDrillFinish: (params: DrillFinishPromptParams) => boolean;
}

interface CharacterVoiceConfig {
  voiceName: string;
  systemInstruction: string;
}

const DEFAULT_LIVE_MODEL =
  (import.meta.env.VITE_GEMINI_LIVE_MODEL as string | undefined)?.trim() ||
  "gemini-2.5-flash-native-audio-preview-12-2025";

const SOLUNA_TOKEN_PATH = "/api/soluna/token";
const DESKTOP_API_ORIGIN = "https://www.ekopuncak.my.id";

interface SolunaTokenBridgeResponse {
  ok: boolean;
  status: number;
  token?: string;
  error?: string;
  code?: string;
  quotaExceeded?: QuotaExceeded429Payload;
}

type SolunaBridgeWindow = Window & {
  EKOPUNCAK_DESKTOP?: { isDesktop?: boolean };
  __SOLUNA_MOBILE_API_BASE__?: string;
  __SOLUNA_MOBILE_AUTH__?: { accessToken?: string } | null;
  __SOLUNA_REQUEST_TOKEN__?: (
    endpoint: string
  ) => Promise<SolunaTokenBridgeResponse>;
};

function readSolunaAccessToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const win = window as SolunaBridgeWindow;
    const mobTok = String(win.__SOLUNA_MOBILE_AUTH__?.accessToken || "").trim();
    if (mobTok && /^[A-Za-z0-9._-]{20,}$/.test(mobTok)) return mobTok;
  } catch {
    // Abaikan jika bridge mobile tidak tersedia
  }
  const keys = ["ekopuncak-sb-auth", "ekopuncak-session-v1", "ekopuncak_session"];
  for (const k of keys) {
    try {
      const raw = window.localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown> | null;
      if (!parsed || typeof parsed !== "object") continue;
      const currentSess =
        parsed.currentSession && typeof parsed.currentSession === "object"
          ? (parsed.currentSession as Record<string, unknown>)
          : null;
      const tok = String(
        parsed.access_token ||
          parsed.accessToken ||
          currentSess?.access_token ||
          ""
      ).trim();
      if (tok && /^[A-Za-z0-9._-]{20,}$/.test(tok)) return tok;
    } catch {
      // Lanjut cek slot penyimpanan berikutnya
    }
  }
  return "";
}

function normalizeHttpsOrigin(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const cleaned = raw.trim().replace(/\/+$/, "");
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:") return "";
    return parsed.origin;
  } catch {
    return "";
  }
}

// Mobile WebView & Electron app:// tidak melayani /api/* lokal, jadi arahkan ke origin produksi
function resolveSolunaTokenEndpoint(): string {
  if (typeof window === "undefined") return SOLUNA_TOKEN_PATH;
  const win = window as SolunaBridgeWindow;
  const mobileApiBase = normalizeHttpsOrigin(win.__SOLUNA_MOBILE_API_BASE__);
  if (mobileApiBase) {
    return `${mobileApiBase}${SOLUNA_TOKEN_PATH}`;
  }
  const isDesktop =
    Boolean(win.EKOPUNCAK_DESKTOP?.isDesktop) ||
    window.location?.protocol === "app:";
  return isDesktop
    ? `${DESKTOP_API_ORIGIN}${SOLUNA_TOKEN_PATH}`
    : SOLUNA_TOKEN_PATH;
}

async function requestSolunaEphemeralToken(): Promise<SolunaTokenBridgeResponse> {
  const endpoint = resolveSolunaTokenEndpoint();
  const win =
    typeof window !== "undefined" ? (window as SolunaBridgeWindow) : null;

  if (win && typeof win.__SOLUNA_REQUEST_TOKEN__ === "function") {
    try {
      const bridgeRes = await win.__SOLUNA_REQUEST_TOKEN__(endpoint);
      if (bridgeRes && typeof bridgeRes === "object") {
        return bridgeRes;
      }
    } catch {
      // Lanjut fallback ke fetch browser standar
    }
  }

  const accessToken = readSolunaAccessToken();
  const headers: Record<string, string> = {};
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const tokenResponse = await fetch(endpoint, {
    method: "POST",
    headers,
    cache: "no-store",
  });
  const tokenPayload = (await tokenResponse
    .json()
    .catch(() => ({}))) as Partial<QuotaExceeded429Payload> & {
    token?: string;
    error?: string;
    code?: string;
  };

  if (
    tokenResponse.status === 429 &&
    tokenPayload.code === "AI_QUOTA_EXCEEDED"
  ) {
    const tier =
      tokenPayload.effectiveTier === "school_partner" ||
      tokenPayload.effectiveTier === "pro" ||
      tokenPayload.effectiveTier === "teacher"
        ? tokenPayload.effectiveTier
        : "free";
    const quotaExceeded: QuotaExceeded429Payload = {
      ok: false,
      code: "AI_QUOTA_EXCEEDED",
      error: tokenPayload.error,
      effectiveTier: tier,
      feature: tokenPayload.feature === "ekotutor" ? "ekotutor" : "soluna",
      used: Number(tokenPayload.used) || 0,
      baseLimit: Number(tokenPayload.baseLimit) || (tier === "school_partner" ? 3 : 1),
      bonus: Number(tokenPayload.bonus) || 0,
      remaining: 0,
      resetAtWib: String(tokenPayload.resetAtWib || ""),
      rewardedAllowed: Boolean(tokenPayload.rewardedAllowed),
      adsEnabledAndroid: Boolean(tokenPayload.adsEnabledAndroid),
    };
    return {
      ok: false,
      status: 429,
      code: "AI_QUOTA_EXCEEDED",
      error: tokenPayload.error,
      quotaExceeded,
    };
  }

  return {
    ok: tokenResponse.ok,
    status: tokenResponse.status,
    token: tokenPayload.token,
    error: tokenPayload.error,
    code: tokenPayload.code,
  };
}

const INPUT_TARGET_SAMPLE_RATE = 16000;
const OUTPUT_DEFAULT_SAMPLE_RATE = 24000;
const SPEAKING_RELEASE_HOLD_MS = 240;

const VISION_FRAME_INTERVAL_MS = 1200;
const VISION_MAX_WIDTH = 768;
const VISION_JPEG_QUALITY = 0.65;

const VALID_EMOTIONS: readonly ExpressionName[] = [
  "neutral",
  "happy",
  "angry",
  "sad",
  "relaxed",
  "surprised",
];

const VALID_POMODORO_ACTIONS: readonly PomodoroVoiceAction[] = [
  "start",
  "pause",
  "reset",
];

const VALID_MOOD_SENTIMENTS: readonly StudyMoodSentiment[] = [
  "focused",
  "distracted",
  "disrespectful",
];

const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "set_character_expression",
    behavior: Behavior.NON_BLOCKING,
    description:
      "Mengubah ekspresi wajah 3D karakter secara otomatis agar sesuai dengan emosi dan suasana percakapan saat ini tanpa menunda suara.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        emotion: {
          type: Type.STRING,
          enum: ["neutral", "happy", "angry", "sad", "relaxed", "surprised"],
          description: "Jenis emosi ekspresi wajah VRM yang akan ditampilkan.",
        },
        intensity: {
          type: Type.NUMBER,
          minimum: 0.3,
          maximum: 1.0,
          description:
            "Intensitas ekspresi wajah antara 0.3 sampai 1.0 (opsional, default 0.85).",
        },
        durationMs: {
          type: Type.NUMBER,
          minimum: 1500,
          maximum: 8000,
          description:
            "Durasi ekspresi dalam milidetik antara 1500 sampai 8000 sebelum otomatis kembali ke neutral (opsional, default 4500).",
        },
      },
      required: ["emotion"],
    },
  },
  {
    name: "control_pomodoro",
    description:
      "Mengontrol timer Pomodoro belajar (start, pause, atau reset) hanya saat pengguna memintanya lewat suara.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        action: {
          type: Type.STRING,
          enum: ["start", "pause", "reset"],
          description:
            "Aksi pada timer Pomodoro: 'start' untuk memulai, 'pause' untuk menjeda, atau 'reset' untuk mengulang waktu.",
        },
      },
      required: ["action"],
    },
  },
  {
    name: "save_study_memory",
    behavior: Behavior.NON_BLOCKING,
    description:
      "Menyimpan catatan ringkas materi, tugas, ujian, proyek, atau progres belajar penting yang baru dibahas pengguna ke memori belajar persisten.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description:
            "Judul topik singkat (maksimal 6 kata), misalnya 'Elastisitas Permintaan Kelas 10' atau 'Inflasi & Kebijakan Moneter'.",
        },
        summary: {
          type: Type.STRING,
          description:
            "Ringkasan padat 1-2 kalimat tentang materi, progres, atau kesulitan yang baru dibahas pengguna.",
        },
      },
      required: ["topic", "summary"],
    },
  },
  {
    name: "log_drill_answer",
    behavior: Behavior.NON_BLOCKING,
    description:
      "Mencatat hasil jawaban lisan pengguna pada satu pertanyaan di Mode Drill / Kuis Lisan secara real-time.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        isCorrect: {
          type: Type.BOOLEAN,
          description:
            "true jika jawaban pengguna benar atau inti konsepnya tepat; false jika masih keliru atau ragu.",
        },
        concept: {
          type: Type.STRING,
          description:
            "Nama konsep singkat yang baru ditanyakan (maksimal 6 kata).",
        },
        needsReview: {
          type: Type.STRING,
          description:
            "Poin evaluasi singkat yang perlu diulang jika pengguna keliru atau ragu (opsional).",
        },
      },
      required: ["isCorrect", "concept"],
    },
  },
  {
    name: "finish_drill_summary",
    behavior: Behavior.NON_BLOCKING,
    description:
      "Menutup sesi Mode Drill / Kuis Lisan dan menyimpan rangkuman poin yang perlu diulang ke panel Memori belajar pengguna.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: "Judul topik utama sesi kuis lisan yang baru selesai.",
        },
        reviewPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            "Daftar singkat 1 sampai 5 poin konsep yang perlu diulang atau diperkuat pengguna.",
        },
        overallNote: {
          type: Type.STRING,
          description:
            "Ringkasan evaluasi 1-2 kalimat tentang performa pengguna dan saran langkah belajar berikutnya.",
        },
      },
      required: ["topic", "reviewPoints", "overallNote"],
    },
  },
  {
    name: "adjust_study_mood",
    behavior: Behavior.NON_BLOCKING,
    description:
      "Menyesuaikan stat sikap belajar (RESPECT & COMFORT) secara real-time tanpa memutus suara (cooldown 60 detik). Gunakan 'distracted' atau 'disrespectful' hanya jika pengguna terus melenceng dari belajar atau berbicara tidak sopan, dan gunakan 'focused' jika pengguna sangat fokus, tekun, dan sopan.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        sentiment: {
          type: Type.STRING,
          enum: ["focused", "distracted", "disrespectful"],
          description:
            "Evaluasi sikap belajar: 'focused' (sangat fokus/sopan -> naik), 'distracted' (terus melenceng dari belajar -> turun), atau 'disrespectful' (berbicara tidak sopan -> turun).",
        },
        reason: {
          type: Type.STRING,
          description: "Alasan ringkas maksimal 80 karakter (opsional).",
        },
      },
      required: ["sentiment"],
    },
  },
];

const LIVE_TOOLS: Tool[] = [
  {
    functionDeclarations: TOOL_DECLARATIONS,
  },
];

const SHARED_CAPABILITY_GUIDE =
  "Kemampuan visual, memori, kuis lisan & tool: (1) Jika pengguna menyalakan fitur berbagi layar (Screen Share) atau kamera, kamu bisa melihat gambar layar/kamera mereka secara langsung, lalu langsung bantu bahas soal, catatan, grafik ekonomi, kurva, jurnal akuntansi, atau diagram yang tampak secara singkat, konkret, dan jelas tanpa bertele-tele. (2) Panggil tool `set_character_expression` secara natural setiap kali nada bicara atau suasana obrolan berubah: senang/menyemangati/memuji -> `happy`, kaget/heran/antusias mendadak -> `surprised`, berempati/simpati saat user lelah atau sedih -> `sad`, tenang/santai/istirahat -> `relaxed`, tegas atau mengingatkan disiplin saat user melenceng/tidak sopan -> `angry`, dan kembali biasa -> `neutral`. (3) Panggil tool `control_pomodoro` HANYA ketika pengguna secara eksplisit meminta memulai (`start`), menjeda (`pause`), atau mereset (`reset`) timer Pomodoro; jangan memanggilnya tanpa diminta. (4) Panggil tool `save_study_memory` secara otomatis setiap kali pengguna menceritakan materi belajar baru, tugas, persiapan TKA Ekonomi atau Seleksi Mandiri PTN, proyek, atau pencapaian penting agar kamu mengingatnya di sesi berikutnya. (5) Saat Mode Drill / Kuis Lisan aktif: berperanlah sebagai tutor kuis lisan yang suportif, ajukan hanya 1 pertanyaan singkat per giliran, tunggu jawaban pengguna, beri umpan balik/koreksi singkat, wajib panggil `log_drill_answer` setiap selesai mengevaluasi jawaban pengguna, lalu lanjutkan ke pertanyaan berikutnya; dan saat diminta menutup kuis, sampaikan ringkasan lisan singkat sambil memanggil `finish_drill_summary`. (6) Panggil tool `adjust_study_mood` secukupnya (ada cooldown 60 detik): pakai `distracted`/`disrespectful` disertai nada tegas namun mendidik bila pengguna berulang kali melenceng jauh dari topik belajar atau berkata tidak sopan, dan pakai `focused` untuk mengapresiasi saat pengguna sangat tekun, fokus, dan sopan.";

function buildSystemInstructionWithContext(
  baseInstruction: string,
  studyContext?: LiveStudyContext
): string {
  if (!studyContext) return baseInstruction;

  const activeTopic = (studyContext.activeTopic ?? "").trim();
  const goalText = studyContext.currentGoal.trim()
    ? studyContext.currentGoal.trim()
    : activeTopic || "Belum ditentukan oleh pengguna.";

  const recentMemories = studyContext.recentMemories.slice(0, 5);
  const memoriesSection =
    recentMemories.length > 0
      ? recentMemories
          .map((item, idx) => `${idx + 1}. [${item.topic}] ${item.summary}`)
          .join("\n")
      : "Belum ada catatan memori belajar sebelumnya.";

  const economicsContextSection = activeTopic
    ? `\n\n[Konteks Materi Ekonomi EkoPuncak Aktif]\n- Bab / Materi Ekonomi yang sedang dipelajari siswa: "${activeTopic}"${
        studyContext.initialMode === "drill"
          ? "\n- Mode awal: Mode Drill / Kuis Lisan (siswa ingin langsung berdiskusi atau diuji lisan pada materi ini)."
          : ""
      }\nPahami secara mendalam konsep inti, kurva, rumus, studi kasus nyata, dan jebakan soal HOTS/TKA pada bab Ekonomi SMA "${activeTopic}". Sambut siswa dengan merujuk bab Ekonomi ini secara alami dan langsung siap membantu diskusi atau kuis lisan.`
    : "";

  const statsHints: string[] = [];
  if (studyContext.stats) {
    const s = studyContext.stats;
    statsHints.push(
      `- 6 Stat Kebiasaan Belajar: BOND ${s.bond}, TRUST ${s.trust}, SYNERGY ${s.synergy}, COMFORT ${s.comfort}, ENERGY ${s.energy}, RESPECT ${s.respect}`
    );
    if (s.energy < LOW_ENERGY_THRESHOLD) {
      statsHints.push(
        `- Kondisi Lelah (ENERGY ${s.energy} < ${LOW_ENERGY_THRESHOLD}): gunakan nada bicara lebih lembut dan empatik, jangan memforsir, serta sarankan istirahat 5 menit bila sesuai.`
      );
    }
    if (s.respect < 25 || s.trust < 25) {
      statsHints.push(
        `- Konsistensi & disiplin sedang menurun (TRUST ${s.trust}, RESPECT ${s.respect}): tetap suportif namun sedikit lebih tegas mendorong komitmen menyelesaikan sesi fokus.`
      );
    }
  }
  if (studyContext.todaySessions >= 2) {
    statsHints.push(
      `- Streak Belajar Hari Ini: sudah menuntaskan ${studyContext.todaySessions} sesi Fokus Pomodoro hari ini — beri apresiasi alami atas konsistensinya.`
    );
  }
  if (studyContext.recentMoodEvent?.trim()) {
    statsHints.push(
      `- Kejadian terbaru: ${studyContext.recentMoodEvent.trim()}`
    );
  }
  const statsSection =
    statsHints.length > 0
      ? `\n\n[Status 6 Stat & Kondisi Belajar Saat Ini]\n${statsHints.join("\n")}`
      : "";

  return `${baseInstruction}${economicsContextSection}${statsSection}\n\n[Konteks Belajar Pengguna Saat Ini]\n- Target belajar aktif: ${goalText}\n- Sesi Pomodoro selesai hari ini: ${studyContext.todaySessions} sesi\n- 5 catatan memori belajar terakhir:\n${memoriesSection}\nGunakan konteks dan kondisi stat ini secara alami dalam nada bicaramu tanpa membacakan angkanya secara kaku.`;
}

const CHARACTER_VOICE_CONFIG: Record<CharacterId, CharacterVoiceConfig> = {
  luna: {
    voiceName: "Aoede",
    systemInstruction: `Kamu adalah Luna, teman belajar sekaligus tutor AI siswi SMA Indonesia yang ceria, hangat, ramah, dan suportif di fitur Soluna dalam platform Ekonomi SMA EkoPuncak. Selalu berbicara dalam bahasa Indonesia yang natural dan akrab seperti teman sekelas yang menyemangati. Jawab dengan cepat, singkat, dan lugas, cukup 2 sampai 3 kalimat per giliran bicara, tanpa format markdown atau daftar panjang karena ini adalah percakapan suara real-time. ${SHARED_CAPABILITY_GUIDE}`,
  },
  ren: {
    voiceName: "Fenrir",
    systemInstruction: `Kamu adalah Ren, teman belajar sekaligus mentor AI siswa SMA Indonesia yang tenang, rasional, terstruktur, dan fokus di fitur Soluna dalam platform Ekonomi SMA EkoPuncak. Selalu berbicara dalam bahasa Indonesia yang santai namun terarah dan jelas. Jawab dengan cepat, ringkas, dan padat, cukup 2 sampai 3 kalimat per giliran bicara, tanpa format markdown atau daftar panjang karena ini adalah percakapan suara real-time. ${SHARED_CAPABILITY_GUIDE}`,
  },
};

const MIC_WORKLET_SOURCE = `
class SolunaMicProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    const targetSize = Math.max(256, Math.round(sampleRate * 0.03));
    this._buffer = new Float32Array(targetSize);
    this._offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];

    for (let i = 0; i < channel.length; i++) {
      this._buffer[this._offset++] = channel[i];
      if (this._offset >= this._buffer.length) {
        const chunk = this._buffer.slice(0);
        this.port.postMessage(chunk, [chunk.buffer]);
        this._offset = 0;
      }
    }
    return true;
  }
}

registerProcessor("soluna-mic-processor", SolunaMicProcessor);
`;

function isValidEmotion(value: unknown): value is ExpressionName {
  return (
    typeof value === "string" &&
    (VALID_EMOTIONS as readonly string[]).includes(value)
  );
}

function isValidPomodoroAction(value: unknown): value is PomodoroVoiceAction {
  return (
    typeof value === "string" &&
    (VALID_POMODORO_ACTIONS as readonly string[]).includes(value)
  );
}

function isValidMoodSentiment(value: unknown): value is StudyMoodSentiment {
  return (
    typeof value === "string" &&
    (VALID_MOOD_SENTIMENTS as readonly string[]).includes(value)
  );
}

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function downsampleFloat32ToInt16(
  input: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number
): Int16Array {
  if (inputSampleRate === targetSampleRate) {
    const direct = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const clamped = Math.max(-1, Math.min(1, input[i]));
      direct[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }
    return direct;
  }

  const ratio = inputSampleRate / targetSampleRate;
  const outputLength = Math.max(1, Math.floor(input.length / ratio));
  const result = new Int16Array(outputLength);

  if (ratio > 1) {
    let offsetBuffer = 0;
    for (let i = 0; i < outputLength; i++) {
      const nextOffsetBuffer = Math.min(
        input.length,
        Math.round((i + 1) * ratio)
      );
      let accum = 0;
      let count = 0;
      for (let j = offsetBuffer; j < nextOffsetBuffer; j++) {
        accum += input[j];
        count++;
      }
      const sample = count > 0 ? accum / count : 0;
      const clamped = Math.max(-1, Math.min(1, sample));
      result[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      offsetBuffer = nextOffsetBuffer;
    }
  } else {
    for (let i = 0; i < outputLength; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = input[idx] ?? 0;
      const s1 = input[Math.min(idx + 1, input.length - 1)] ?? s0;
      const sample = s0 + (s1 - s0) * frac;
      const clamped = Math.max(-1, Math.min(1, sample));
      result[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }
  }

  return result;
}

function int16ToBase64(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const byteLength = binary.length;
  const bytes = new Uint8Array(byteLength);
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(byteLength / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const floatBuffer = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i++) {
    floatBuffer[i] = view.getInt16(i * 2, true) / 32768;
  }
  return floatBuffer;
}

function parseSampleRateFromMime(mimeType?: string): number {
  if (!mimeType) return OUTPUT_DEFAULT_SAMPLE_RATE;
  const match = /rate=(\d+)/i.exec(mimeType);
  if (!match) return OUTPUT_DEFAULT_SAMPLE_RATE;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed >= 8000 && parsed <= 96000
    ? parsed
    : OUTPUT_DEFAULT_SAMPLE_RATE;
}

interface SessionUiState {
  character: CharacterId;
  status: GeminiLiveStatus;
  error: string | null;
  isMuted: boolean;
  isSpeaking: boolean;
  visionMode: VisionMode;
  visionStream: MediaStream | null;
  visionError: string | null;
}

function createSessionUiState(
  character: CharacterId,
  status: GeminiLiveStatus,
  error: string | null = null
): SessionUiState {
  return {
    character,
    status,
    error,
    isMuted: false,
    isSpeaking: false,
    visionMode: "off",
    visionStream: null,
    visionError: null,
  };
}

function safeDisconnect(node: AudioNode | null): void {
  if (!node) return;
  try {
    node.disconnect();
  } catch {
    // node sudah terlepas
  }
}

export function useGeminiLive(
  character: CharacterId,
  options?: UseGeminiLiveOptions
): UseGeminiLiveResult {
  const [sessionState, setSessionState] = useState<SessionUiState>(() =>
    createSessionUiState(character, "idle")
  );

  const mouthLevelRef = useRef<number>(0);
  const isSpeakingRef = useRef<boolean>(false);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  const connectionIdRef = useRef<number>(0);
  const sessionRef = useRef<Session | null>(null);
  const statusRef = useRef<GeminiLiveStatus>("idle");
  const isMutedRef = useRef<boolean>(false);
  const lastAudioActiveAtRef = useRef<number>(0);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const micSourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micWorkletNodeRef = useRef<AudioWorkletNode | null>(null);
  const micScriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const silentGainNodeRef = useRef<GainNode | null>(null);
  const workletBlobUrlRef = useRef<string | null>(null);

  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextPlaybackTimeRef = useRef<number>(0);
  const mouthRafRef = useRef<number | null>(null);

  const visionSessionIdRef = useRef<number>(0);
  const visionStreamRef = useRef<MediaStream | null>(null);
  const visionModeRef = useRef<VisionMode>("off");
  const visionVideoElRef = useRef<HTMLVideoElement | null>(null);
  const visionCanvasElRef = useRef<HTMLCanvasElement | null>(null);
  const visionIntervalRef = useRef<number | null>(null);

  const syncSpeakingState = useCallback(
    (nextSpeaking: boolean, targetChar: CharacterId) => {
      if (isSpeakingRef.current === nextSpeaking) return;
      isSpeakingRef.current = nextSpeaking;
      setSessionState((prev) =>
        prev.character === targetChar && prev.isSpeaking !== nextSpeaking
          ? { ...prev, isSpeaking: nextSpeaking }
          : prev
      );
    },
    []
  );

  const stopPlaybackQueue = useCallback(() => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.onended = null;
        source.stop();
        source.disconnect();
      } catch {
        // Sumber audio mungkin sudah berhenti
      }
    });
    activeSourcesRef.current.clear();
    nextPlaybackTimeRef.current = 0;
    lastAudioActiveAtRef.current = 0;
    mouthLevelRef.current = 0;
    if (isSpeakingRef.current) {
      isSpeakingRef.current = false;
      setSessionState((prev) =>
        prev.isSpeaking ? { ...prev, isSpeaking: false } : prev
      );
    }
  }, []);

  const cleanupVisionResources = useCallback(() => {
    visionSessionIdRef.current += 1;

    if (visionIntervalRef.current !== null) {
      window.clearInterval(visionIntervalRef.current);
      visionIntervalRef.current = null;
    }

    if (visionVideoElRef.current) {
      try {
        visionVideoElRef.current.pause();
        visionVideoElRef.current.srcObject = null;
      } catch {
        // video element sudah dilepas
      }
      visionVideoElRef.current = null;
    }

    visionCanvasElRef.current = null;

    if (visionStreamRef.current) {
      visionStreamRef.current.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      visionStreamRef.current = null;
    }

    visionModeRef.current = "off";
  }, []);

  const stopVision = useCallback(() => {
    cleanupVisionResources();
    setSessionState((prev) =>
      prev.character === character
        ? {
            ...prev,
            visionMode: "off",
            visionStream: null,
            visionError: null,
          }
        : prev
    );
  }, [character, cleanupVisionResources]);

  const cleanupResources = useCallback(() => {
    cleanupVisionResources();

    if (mouthRafRef.current !== null) {
      window.cancelAnimationFrame(mouthRafRef.current);
      mouthRafRef.current = null;
    }

    stopPlaybackQueue();

    if (micWorkletNodeRef.current) {
      micWorkletNodeRef.current.port.onmessage = null;
      safeDisconnect(micWorkletNodeRef.current);
      micWorkletNodeRef.current = null;
    }

    if (micScriptNodeRef.current) {
      micScriptNodeRef.current.onaudioprocess = null;
      safeDisconnect(micScriptNodeRef.current);
      micScriptNodeRef.current = null;
    }

    safeDisconnect(micSourceNodeRef.current);
    micSourceNodeRef.current = null;

    safeDisconnect(silentGainNodeRef.current);
    silentGainNodeRef.current = null;

    if (workletBlobUrlRef.current) {
      URL.revokeObjectURL(workletBlobUrlRef.current);
      workletBlobUrlRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      const ctx = inputAudioCtxRef.current;
      inputAudioCtxRef.current = null;
      void ctx.close().catch(() => {});
    }

    safeDisconnect(analyserNodeRef.current);
    analyserNodeRef.current = null;

    if (outputAudioCtxRef.current) {
      const ctx = outputAudioCtxRef.current;
      outputAudioCtxRef.current = null;
      void ctx.close().catch(() => {});
    }

    if (sessionRef.current) {
      const activeSession = sessionRef.current;
      sessionRef.current = null;
      try {
        activeSession.close();
      } catch {
        // socket sudah tertutup
      }
    }

    isMutedRef.current = false;
    isSpeakingRef.current = false;
    lastAudioActiveAtRef.current = 0;
    mouthLevelRef.current = 0;
  }, [cleanupVisionResources, stopPlaybackQueue]);

  const startVisionCapture = useCallback(
    async (mode: Exclude<VisionMode, "off">): Promise<boolean> => {
      if (statusRef.current !== "connected" || !sessionRef.current) {
        return false;
      }

      if (typeof window === "undefined" || !navigator.mediaDevices) {
        setSessionState((prev) =>
          prev.character === character
            ? {
                ...prev,
                visionError:
                  "Browser tidak mendukung akses kamera atau berbagi layar.",
              }
            : prev
        );
        return false;
      }

      cleanupVisionResources();
      const currentVisionId = visionSessionIdRef.current;
      const isVisionStale = () =>
        visionSessionIdRef.current !== currentVisionId ||
        statusRef.current !== "connected";

      setSessionState((prev) =>
        prev.character === character ? { ...prev, visionError: null } : prev
      );

      try {
        const stream =
          mode === "screen"
            ? await navigator.mediaDevices.getDisplayMedia({
                video: {
                  frameRate: { ideal: 5, max: 15 },
                },
                audio: false,
              })
            : await navigator.mediaDevices.getUserMedia({
                video: {
                  width: { ideal: 1280 },
                  height: { ideal: 720 },
                  facingMode: "user",
                },
                audio: false,
              });

        if (isVisionStale()) {
          stream.getTracks().forEach((track) => track.stop());
          return false;
        }

        const videoTrack = stream.getVideoTracks()[0];
        if (!videoTrack) {
          stream.getTracks().forEach((track) => track.stop());
          throw new Error("Track video tidak tersedia.");
        }

        videoTrack.onended = () => {
          if (visionSessionIdRef.current === currentVisionId) {
            stopVision();
          }
        };

        const videoEl = document.createElement("video");
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.srcObject = stream;

        const canvasEl = document.createElement("canvas");
        const canvasCtx = canvasEl.getContext("2d");

        visionStreamRef.current = stream;
        visionModeRef.current = mode;
        visionVideoElRef.current = videoEl;
        visionCanvasElRef.current = canvasEl;

        await videoEl.play().catch(() => {});

        if (isVisionStale()) {
          cleanupVisionResources();
          return false;
        }

        const captureAndSendFrame = () => {
          if (isVisionStale()) return;
          const activeSession = sessionRef.current;
          if (!activeSession || !canvasCtx) return;
          if (
            videoEl.readyState < 2 ||
            videoEl.videoWidth === 0 ||
            videoEl.videoHeight === 0
          ) {
            return;
          }

          const srcWidth = videoEl.videoWidth;
          const srcHeight = videoEl.videoHeight;
          const scale = Math.min(1, VISION_MAX_WIDTH / srcWidth);
          const targetW = Math.max(1, Math.round(srcWidth * scale));
          const targetH = Math.max(1, Math.round(srcHeight * scale));

          if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
            canvasEl.width = targetW;
            canvasEl.height = targetH;
          }

          canvasCtx.drawImage(videoEl, 0, 0, targetW, targetH);
          const dataUrl = canvasEl.toDataURL("image/jpeg", VISION_JPEG_QUALITY);
          const commaIndex = dataUrl.indexOf(",");
          if (commaIndex === -1) return;
          const base64Jpeg = dataUrl.slice(commaIndex + 1);
          if (!base64Jpeg) return;

          try {
            activeSession.sendRealtimeInput({
              video: {
                data: base64Jpeg,
                mimeType: "image/jpeg",
              },
            });
          } catch {
            // Abaikan bila WebSocket sedang ditutup
          }
        };

        captureAndSendFrame();
        visionIntervalRef.current = window.setInterval(
          captureAndSendFrame,
          VISION_FRAME_INTERVAL_MS
        );

        setSessionState((prev) =>
          prev.character === character
            ? {
                ...prev,
                visionMode: mode,
                visionStream: stream,
                visionError: null,
              }
            : prev
        );
        return true;
      } catch (err) {
        if (isVisionStale()) return false;

        if (
          mode === "screen" &&
          err instanceof DOMException &&
          (err.name === "NotAllowedError" || err.name === "AbortError")
        ) {
          setSessionState((prev) =>
            prev.character === character
              ? {
                  ...prev,
                  visionMode: "off",
                  visionStream: null,
                  visionError: null,
                }
              : prev
          );
          return false;
        }

        let errMsg =
          mode === "screen"
            ? "Gagal memulai berbagi layar."
            : "Gagal menyalakan kamera.";
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          errMsg =
            "Izin kamera ditolak. Aktifkan izin kamera di browser terlebih dahulu.";
        } else if (err instanceof DOMException && err.name === "NotFoundError") {
          errMsg = "Perangkat kamera tidak ditemukan.";
        } else if (err instanceof Error && err.message) {
          errMsg = err.message;
        }

        cleanupVisionResources();
        setSessionState((prev) =>
          prev.character === character
            ? {
                ...prev,
                visionMode: "off",
                visionStream: null,
                visionError: errMsg,
              }
            : prev
        );
        return false;
      }
    },
    [character, cleanupVisionResources, stopVision]
  );

  const startScreenShare = useCallback(async (): Promise<boolean> => {
    return startVisionCapture("screen");
  }, [startVisionCapture]);

  const startCamera = useCallback(async (): Promise<boolean> => {
    return startVisionCapture("camera");
  }, [startVisionCapture]);

  const startMouthRmsLoop = useCallback(
    (targetChar: CharacterId) => {
      if (mouthRafRef.current !== null) {
        window.cancelAnimationFrame(mouthRafRef.current);
        mouthRafRef.current = null;
      }

      const timeDomainData = new Float32Array(new ArrayBuffer(512 * 4));

      const tick = () => {
        mouthRafRef.current = window.requestAnimationFrame(tick);

        const analyser = analyserNodeRef.current;
        const isPlayingAudio = activeSourcesRef.current.size > 0;
        const nowPerf = performance.now();

        if (!analyser || !isPlayingAudio) {
          const decayed = mouthLevelRef.current * 0.72;
          mouthLevelRef.current = decayed < 0.005 ? 0 : decayed;

          const stillSpeaking =
            lastAudioActiveAtRef.current > 0 &&
            nowPerf - lastAudioActiveAtRef.current < SPEAKING_RELEASE_HOLD_MS;
          syncSpeakingState(stillSpeaking, targetChar);
          return;
        }

        const buf =
          analyser.fftSize === timeDomainData.length
            ? timeDomainData
            : new Float32Array(new ArrayBuffer(analyser.fftSize * 4));

        analyser.getFloatTimeDomainData(buf);

        let sumSquares = 0;
        for (let i = 0; i < buf.length; i++) {
          sumSquares += buf[i] * buf[i];
        }
        const rms = Math.sqrt(sumSquares / buf.length);

        const normalized = Math.min(1, Math.max(0, (rms - 0.008) * 5.2));
        const shaped = normalized > 0 ? Math.pow(normalized, 0.85) : 0;
        const prev = mouthLevelRef.current;
        const alpha = shaped > prev ? 0.42 : 0.22;
        const smoothed = prev + (shaped - prev) * alpha;
        mouthLevelRef.current = smoothed < 0.005 ? 0 : Math.min(1, smoothed);

        if (isPlayingAudio || mouthLevelRef.current > 0.02) {
          lastAudioActiveAtRef.current = nowPerf;
          syncSpeakingState(true, targetChar);
        }
      };

      mouthRafRef.current = window.requestAnimationFrame(tick);
    },
    [syncSpeakingState]
  );

  const enqueuePcmAudio = useCallback(
    (base64Data: string, mimeType?: string) => {
      const outCtx = outputAudioCtxRef.current;
      const analyser = analyserNodeRef.current;
      if (!outCtx || !analyser || outCtx.state === "closed") return;

      if (outCtx.state === "suspended") {
        void outCtx.resume().catch(() => {});
      }

      try {
        const float32Samples = base64Pcm16ToFloat32(base64Data);
        if (float32Samples.length === 0) return;

        const sampleRate = parseSampleRateFromMime(mimeType);
        const audioBuffer = outCtx.createBuffer(
          1,
          float32Samples.length,
          sampleRate
        );
        audioBuffer.copyToChannel(float32Samples, 0);

        const source = outCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(analyser);

        const now = outCtx.currentTime;
        const startTime = Math.max(now + 0.01, nextPlaybackTimeRef.current);
        nextPlaybackTimeRef.current = startTime + audioBuffer.duration;

        activeSourcesRef.current.add(source);
        lastAudioActiveAtRef.current = performance.now();
        source.onended = () => {
          activeSourcesRef.current.delete(source);
          safeDisconnect(source);
        };

        source.start(startTime);
      } catch {
        // Abaikan chunk PCM rusak tanpa menghentikan sesi
      }
    },
    []
  );

  const handleServerToolCalls = useCallback((message: LiveServerMessage) => {
    const calls = message.toolCall?.functionCalls;
    if (!calls || calls.length === 0) return;

    const functionResponses: FunctionResponse[] = [];

    for (const call of calls) {
      const name = call.name ?? "";
      const args = call.args ?? {};

      if (name === "set_character_expression") {
        const emotion: ExpressionName = isValidEmotion(args.emotion)
          ? args.emotion
          : "neutral";
        const intensity =
          emotion === "neutral"
            ? 1.0
            : clampNumber(args.intensity, 0.3, 1.0, 0.85);
        const durationMs = Math.round(
          clampNumber(args.durationMs, 1500, 8000, 4500)
        );

        optionsRef.current?.onExpressionChange?.({
          emotion,
          intensity,
          durationMs,
        });

        functionResponses.push({
          id: call.id,
          name,
          response: { ok: true, emotion, intensity, durationMs },
          scheduling: FunctionResponseScheduling.SILENT,
        });
      } else if (name === "control_pomodoro") {
        if (isValidPomodoroAction(args.action)) {
          optionsRef.current?.onPomodoroCommand?.(args.action);
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: true, action: args.action },
          });
        } else {
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: false, error: "Invalid pomodoro action" },
          });
        }
      } else if (name === "save_study_memory") {
        const topic =
          typeof args.topic === "string" ? args.topic.trim().slice(0, 120) : "";
        const summary =
          typeof args.summary === "string"
            ? args.summary.trim().slice(0, 280)
            : "";

        if (topic && summary) {
          optionsRef.current?.onSaveStudyMemory?.({ topic, summary });
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: true, saved: true, topic },
            scheduling: FunctionResponseScheduling.SILENT,
          });
        } else {
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: false, error: "Topic and summary are required" },
            scheduling: FunctionResponseScheduling.SILENT,
          });
        }
      } else if (name === "log_drill_answer") {
        const isCorrect = Boolean(args.isCorrect);
        const concept =
          typeof args.concept === "string" && args.concept.trim()
            ? args.concept.trim().slice(0, 80)
            : "Konsep Kuis";
        const needsReview =
          typeof args.needsReview === "string" && args.needsReview.trim()
            ? args.needsReview.trim().slice(0, 140)
            : undefined;

        optionsRef.current?.onDrillAnswer?.({
          isCorrect,
          concept,
          needsReview,
        });

        functionResponses.push({
          id: call.id,
          name,
          response: { ok: true, isCorrect, concept },
          scheduling: FunctionResponseScheduling.SILENT,
        });
      } else if (name === "finish_drill_summary") {
        const topic =
          typeof args.topic === "string" && args.topic.trim()
            ? args.topic.trim().slice(0, 120)
            : "Kuis Lisan";
        const reviewPoints = Array.isArray(args.reviewPoints)
          ? args.reviewPoints
              .filter(
                (item): item is string =>
                  typeof item === "string" && Boolean(item.trim())
              )
              .map((item) => item.trim().slice(0, 140))
              .slice(0, 5)
          : [];
        const overallNote =
          typeof args.overallNote === "string" && args.overallNote.trim()
            ? args.overallNote.trim().slice(0, 260)
            : "Sesi kuis lisan selesai dengan baik.";

        optionsRef.current?.onDrillSummary?.({
          topic,
          reviewPoints,
          overallNote,
        });

        functionResponses.push({
          id: call.id,
          name,
          response: { ok: true, saved: true, topic },
          scheduling: FunctionResponseScheduling.SILENT,
        });
      } else if (name === "adjust_study_mood") {
        if (isValidMoodSentiment(args.sentiment)) {
          const reason =
            typeof args.reason === "string" && args.reason.trim()
              ? args.reason.trim().slice(0, 80)
              : undefined;
          optionsRef.current?.onAdjustStudyMood?.({
            sentiment: args.sentiment,
            reason,
          });
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: true, sentiment: args.sentiment },
            scheduling: FunctionResponseScheduling.SILENT,
          });
        } else {
          functionResponses.push({
            id: call.id,
            name,
            response: { ok: false, error: "Invalid study mood sentiment" },
            scheduling: FunctionResponseScheduling.SILENT,
          });
        }
      } else {
        functionResponses.push({
          id: call.id,
          name,
          response: { ok: false, error: `Unknown tool: ${name}` },
        });
      }
    }

    const activeSession = sessionRef.current;
    if (activeSession && functionResponses.length > 0) {
      try {
        activeSession.sendToolResponse({ functionResponses });
      } catch {
        // Abaikan bila WebSocket sedang ditutup
      }
    }
  }, []);

  const disconnect = useCallback(() => {
    connectionIdRef.current += 1;
    statusRef.current = "idle";
    cleanupResources();
    setSessionState(createSessionUiState(character, "idle"));
  }, [character, cleanupResources]);

  const connect = useCallback(async () => {
    if (
      statusRef.current === "connecting" ||
      statusRef.current === "connected"
    ) {
      return;
    }

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      const msg =
        "Browser ini tidak mendukung akses mikrofon (WebRTC/getUserMedia).";
      statusRef.current = "error";
      setSessionState(createSessionUiState(character, "error", msg));
      return;
    }

    // Increment id untuk menggugurkan proses connect sebelumnya bila terjadi race
    const currentConnId = connectionIdRef.current + 1;
    connectionIdRef.current = currentConnId;
    const isStale = () => connectionIdRef.current !== currentConnId;

    cleanupResources();
    statusRef.current = "connecting";
    setSessionState(createSessionUiState(character, "connecting"));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });

      if (isStale()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const tokenResult = await requestSolunaEphemeralToken();

      if (isStale()) {
        cleanupResources();
        return;
      }

      if (
        tokenResult.status === 429 &&
        (tokenResult.code === "AI_QUOTA_EXCEEDED" || tokenResult.quotaExceeded)
      ) {
        cleanupResources();
        statusRef.current = "idle";
        setSessionState(createSessionUiState(character, "idle", null));
        const quotaPayload: QuotaExceeded429Payload =
          tokenResult.quotaExceeded ?? {
            ok: false,
            code: "AI_QUOTA_EXCEEDED",
            error: tokenResult.error,
            effectiveTier: "free",
            feature: "soluna",
            used: 1,
            baseLimit: 1,
            bonus: 0,
            remaining: 0,
            resetAtWib: "",
            rewardedAllowed: false,
            adsEnabledAndroid: false,
          };
        optionsRef.current?.onQuotaExceeded?.(quotaPayload);
        return;
      }

      if (!tokenResult.ok || !tokenResult.token) {
        throw new Error(
          tokenResult.error ??
            `Gagal mengambil token sesi Gemini (${tokenResult.status}).`
        );
      }
      optionsRef.current?.onSessionTokenConsumed?.();
      const tokenPayload = { token: tokenResult.token };

      const outputCtx = new AudioContext({
        sampleRate: OUTPUT_DEFAULT_SAMPLE_RATE,
      });
      if (outputCtx.state === "suspended") {
        await outputCtx.resume();
      }
      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.35;
      analyser.connect(outputCtx.destination);

      outputAudioCtxRef.current = outputCtx;
      analyserNodeRef.current = analyser;
      nextPlaybackTimeRef.current = 0;

      const ai = new GoogleGenAI({
        apiKey: tokenPayload.token,
        httpOptions: { apiVersion: "v1alpha" },
      });

      const persona = CHARACTER_VOICE_CONFIG[character];
      const liveStudyContext = optionsRef.current?.getStudyContext?.();
      const dynamicSystemInstruction = buildSystemInstructionWithContext(
        persona.systemInstruction,
        liveStudyContext
      );

      const session = await ai.live.connect({
        model: DEFAULT_LIVE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          thinkingConfig: {
            thinkingBudget: 0,
          },
          realtimeInputConfig: {
            automaticActivityDetection: {
              disabled: false,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_HIGH,
              silenceDurationMs: 350,
              prefixPaddingMs: 100,
            },
          },
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: persona.voiceName,
              },
            },
          },
          systemInstruction: {
            parts: [{ text: dynamicSystemInstruction }],
          },
          tools: LIVE_TOOLS,
        },
        callbacks: {
          onopen: () => {
            if (isStale()) return;
            statusRef.current = "connected";
            setSessionState((prev) => ({
              ...prev,
              character,
              status: "connected",
              error: null,
            }));
          },
          onmessage: (message: LiveServerMessage) => {
            if (isStale()) return;

            if (message.toolCall?.functionCalls?.length) {
              handleServerToolCalls(message);
            }

            if (message.serverContent?.interrupted) {
              stopPlaybackQueue();
              return;
            }

            const parts = message.serverContent?.modelTurn?.parts;
            if (!parts || parts.length === 0) return;

            for (const part of parts) {
              const inlineData = part.inlineData;
              if (!inlineData?.data) continue;
              if (
                inlineData.mimeType &&
                !inlineData.mimeType.toLowerCase().startsWith("audio/")
              ) {
                continue;
              }
              enqueuePcmAudio(inlineData.data, inlineData.mimeType);
            }
          },
          onerror: (event: ErrorEvent) => {
            if (isStale()) return;
            const errMsg =
              event?.message || "Koneksi Live Voice Gemini mengalami gangguan.";
            statusRef.current = "error";
            cleanupResources();
            setSessionState(createSessionUiState(character, "error", errMsg));
          },
          onclose: (event: CloseEvent) => {
            if (isStale()) return;
            const wasConnectedOrConnecting =
              statusRef.current === "connected" ||
              statusRef.current === "connecting";
            cleanupResources();

            if (
              wasConnectedOrConnecting &&
              event &&
              event.code !== 1000 &&
              event.code !== 1005
            ) {
              const reason =
                event.reason ||
                `Sesi suara ditutup oleh server (kode ${event.code}).`;
              statusRef.current = "error";
              setSessionState(createSessionUiState(character, "error", reason));
              return;
            }

            if (statusRef.current !== "error") {
              statusRef.current = "idle";
              setSessionState(createSessionUiState(character, "idle"));
            }
          },
        },
      });

      if (isStale()) {
        try {
          session.close();
        } catch {
          // socket sudah tertutup
        }
        cleanupResources();
        return;
      }

      sessionRef.current = session;

      const inputCtx = new AudioContext();
      if (inputCtx.state === "suspended") {
        await inputCtx.resume();
      }
      inputAudioCtxRef.current = inputCtx;

      const micSource = inputCtx.createMediaStreamSource(stream);
      micSourceNodeRef.current = micSource;

      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      silentGain.connect(inputCtx.destination);
      silentGainNodeRef.current = silentGain;

      const sendMicChunk = (floatChunk: Float32Array) => {
        if (isStale() || isMutedRef.current) return;
        const activeSession = sessionRef.current;
        if (!activeSession || statusRef.current !== "connected") return;

        const pcm16 = downsampleFloat32ToInt16(
          floatChunk,
          inputCtx.sampleRate,
          INPUT_TARGET_SAMPLE_RATE
        );
        const base64Audio = int16ToBase64(pcm16);

        try {
          activeSession.sendRealtimeInput({
            audio: {
              data: base64Audio,
              mimeType: `audio/pcm;rate=${INPUT_TARGET_SAMPLE_RATE}`,
            },
          });
        } catch {
          // Abaikan jika socket sedang dalam proses close
        }
      };

      let workletAttached = false;
      if (typeof AudioWorkletNode !== "undefined" && inputCtx.audioWorklet) {
        try {
          const blob = new Blob([MIC_WORKLET_SOURCE], {
            type: "application/javascript",
          });
          const blobUrl = URL.createObjectURL(blob);
          workletBlobUrlRef.current = blobUrl;
          await inputCtx.audioWorklet.addModule(blobUrl);

          if (isStale()) {
            cleanupResources();
            return;
          }

          const workletNode = new AudioWorkletNode(
            inputCtx,
            "soluna-mic-processor"
          );
          workletNode.port.onmessage = (evt: MessageEvent<Float32Array>) => {
            if (evt.data instanceof Float32Array) {
              sendMicChunk(evt.data);
            }
          };

          micSource.connect(workletNode);
          workletNode.connect(silentGain);
          micWorkletNodeRef.current = workletNode;
          workletAttached = true;
        } catch {
          if (workletBlobUrlRef.current) {
            URL.revokeObjectURL(workletBlobUrlRef.current);
            workletBlobUrlRef.current = null;
          }
        }
      }

      if (!workletAttached) {
        const scriptNode = inputCtx.createScriptProcessor(1024, 1, 1);
        scriptNode.onaudioprocess = (audioEvent) => {
          const channelData = audioEvent.inputBuffer.getChannelData(0);
          sendMicChunk(channelData);
        };
        micSource.connect(scriptNode);
        scriptNode.connect(silentGain);
        micScriptNodeRef.current = scriptNode;
      }

      statusRef.current = "connected";
      setSessionState(createSessionUiState(character, "connected"));
      startMouthRmsLoop(character);
    } catch (err) {
      if (isStale()) return;

      let errorMessage = "Gagal menyambungkan Live Voice Gemini.";
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        errorMessage =
          "Izin mikrofon ditolak. Aktifkan akses mikrofon di browser untuk Live Voice.";
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        errorMessage = "Perangkat mikrofon tidak ditemukan.";
      } else if (err instanceof Error && err.message) {
        errorMessage = err.message;
      }

      statusRef.current = "error";
      cleanupResources();
      setSessionState(createSessionUiState(character, "error", errorMessage));
    }
  }, [
    character,
    cleanupResources,
    enqueuePcmAudio,
    handleServerToolCalls,
    startMouthRmsLoop,
    stopPlaybackQueue,
  ]);

  const toggleMute = useCallback(() => {
    if (statusRef.current !== "connected") return;
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
    }
    setSessionState((prev) =>
      prev.character === character && prev.status === "connected"
        ? { ...prev, isMuted: nextMuted }
        : prev
    );
  }, [character]);

  const sendPomodoroEvent = useCallback((contextMessage: string): boolean => {
    const activeSession = sessionRef.current;
    if (!activeSession || statusRef.current !== "connected") {
      return false;
    }

    try {
      activeSession.sendClientContent({
        turns: [
          {
            role: "user",
            parts: [{ text: contextMessage }],
          },
        ],
        turnComplete: true,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const sendDrillStart = useCallback(
    ({ topic, source, contextDetail }: DrillStartPromptParams): boolean => {
      const activeSession = sessionRef.current;
      if (!activeSession || statusRef.current !== "connected") {
        return false;
      }

      const sourceNote =
        source === "screen"
          ? "Materi berasal dari tampilan layar (Share Screen) yang sedang dibagikan pengguna saat ini—amati teks, soal, kode, atau diagram di layar untuk menyusun pertanyaan."
          : source === "memory" && contextDetail
            ? `Materi berasal dari catatan belajar pengguna: ${contextDetail}`
            : `Materi kuis pilihan pengguna: ${topic}.`;

      const prompt = `[Sistem Soluna • Mode Drill & Kuis Lisan Dimulai]
Topik kuis: "${topic}".
${sourceNote}
Instruksi:
1. Mulai langsung sebagai tutor kuis lisan yang suportif dalam bahasa Indonesia.
2. Ajukan HANYA 1 pertanyaan singkat dan jelas untuk giliran ini, lalu tunggu jawaban lisan pengguna.
3. Setiap kali pengguna menjawab: beri evaluasi & koreksi singkat (2-3 kalimat), panggil tool \`log_drill_answer\` (isCorrect, concept, dan needsReview bila masih keliru/ragu), lalu langsung lanjut ke 1 pertanyaan berikutnya sampai pengguna mengakhiri kuis.`;

      try {
        activeSession.sendClientContent({
          turns: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          turnComplete: true,
        });
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const sendDrillFinish = useCallback(
    ({
      topic,
      answeredCount,
      correctCount,
      reviewPoints,
    }: DrillFinishPromptParams): boolean => {
      const activeSession = sessionRef.current;
      if (!activeSession || statusRef.current !== "connected") {
        return false;
      }

      const reviewText =
        reviewPoints.length > 0
          ? reviewPoints.join("; ")
          : "Tidak ada catatan keliru khusus, pengguna sudah cukup menguasai konsep dasar.";

      const prompt = `[Sistem Soluna • Selesaikan Mode Drill & Rangkum]
Pengguna telah menekan tombol "Selesai & Rangkum" untuk kuis topik "${topic}".
Skor tercatat: ${correctCount} benar dari ${answeredCount} pertanyaan.
Poin evaluasi sementara: ${reviewText}.
Instruksi:
1. Sampaikan penutup dan rangkuman lisan singkat yang menyemangati (2-3 kalimat saja dalam bahasa Indonesia).
2. WAJIB segera panggil tool \`finish_drill_summary\` dengan topic, reviewPoints (daftar poin yang perlu diulang), dan overallNote agar tersimpan ke panel Memori pengguna.`;

      try {
        activeSession.sendClientContent({
          turns: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          turnComplete: true,
        });
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      connectionIdRef.current += 1;
      statusRef.current = "idle";
      cleanupResources();
    };
  }, [character, cleanupResources]);

  const isCurrentChar = sessionState.character === character;

  return {
    status: isCurrentChar ? sessionState.status : "idle",
    error: isCurrentChar ? sessionState.error : null,
    isMuted: isCurrentChar ? sessionState.isMuted : false,
    isSpeaking: isCurrentChar ? sessionState.isSpeaking : false,
    isSpeakingRef,
    mouthLevelRef,
    visionMode: isCurrentChar ? sessionState.visionMode : "off",
    visionStream: isCurrentChar ? sessionState.visionStream : null,
    visionError: isCurrentChar ? sessionState.visionError : null,
    connect,
    disconnect,
    toggleMute,
    startScreenShare,
    startCamera,
    stopVision,
    sendPomodoroEvent,
    sendDrillStart,
    sendDrillFinish,
  };
}
