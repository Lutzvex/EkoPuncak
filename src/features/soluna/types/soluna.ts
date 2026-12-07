export type CharacterId = "luna" | "ren";

export type OutfitId = "school" | "casual";

export type StatKey =
  | "bond"
  | "trust"
  | "synergy"
  | "comfort"
  | "energy"
  | "respect";

export type CharacterStats = Record<StatKey, number>;

export type ExpressionName =
  | "neutral"
  | "happy"
  | "angry"
  | "sad"
  | "relaxed"
  | "surprised";

export type LipSyncVowel = "aa" | "ih" | "ou" | "ee" | "oh";

export type PomodoroMode = "focus" | "break";

export type PomodoroVoiceAction = "start" | "pause" | "reset";

export type GestureCueType = "wave" | "celebrate";

export interface GestureCue {
  id: number;
  type: GestureCueType;
}

export type DrillSource = "memory" | "screen" | "custom";

export interface DrillState {
  active: boolean;
  finishing: boolean;
  topic: string;
  source: DrillSource;
  answeredCount: number;
  correctCount: number;
  reviewPoints: string[];
}

export interface DrillLogAnswerPayload {
  isCorrect: boolean;
  concept: string;
  needsReview?: string;
}

export interface DrillSummaryPayload {
  topic: string;
  reviewPoints: string[];
  overallNote: string;
}

export interface DrillHistoryItem {
  id: string;
  topic: string;
  source: DrillSource;
  answeredCount: number;
  correctCount: number;
  reviewPoints: string[];
  overallNote: string;
  completedAt: string;
  character: CharacterId;
}

export type StudyAmbienceTheme = "morning" | "sunset" | "night";

export type AmbientSoundPreset = "lofi" | "rain" | "brown";

export interface StudyMemoryInput {
  topic: string;
  summary: string;
}

export interface StudyMemoryItem extends StudyMemoryInput {
  id: string;
  createdAt: string;
  character?: CharacterId;
}

export interface DailyPomodoroRecord {
  dateKey: string;
  count: number;
  focusMinutes: number;
}

export type StudyMoodSentiment = "focused" | "distracted" | "disrespectful";

export interface StudyMoodAdjustmentPayload {
  sentiment: StudyMoodSentiment;
  reason?: string;
}

export interface ExpressionDirective {
  emotion: ExpressionName;
  intensity: number;
  durationMs: number;
}

export interface PomodoroState {
  mode: PomodoroMode;
  timeLeftSeconds: number;
  isRunning: boolean;
}

export interface CharacterProgress {
  stats: CharacterStats;
  completedSessions: number;
  selectedOutfit: OutfitId;
}

export type SolunaCloudSyncStatus =
  | "local"
  | "syncing"
  | "synced"
  | "offline"
  | "error";

export interface SolunaStore {
  activeCharacter: CharacterId;
  ambienceTheme: StudyAmbienceTheme;
  liteMode: boolean;
  lastActiveAt: string;
  updatedAt: string;
  currentGoal: string;
  studyMemories: StudyMemoryItem[];
  drillHistory: DrillHistoryItem[];
  dailyPomodoro: DailyPomodoroRecord;
  characters: Record<CharacterId, CharacterProgress>;
}

export interface StatDeltaEvent {
  id: number;
  deltas: Partial<Record<StatKey, number>>;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  tagline: string;
  accentHex: string;
  accentSoftClass: string;
  accentRingClass: string;
  accentTextClass: string;
  accentBgClass: string;
  accentButtonClass: string;
  accentPillActiveClass: string;
  accentProgressGradient: string;
  focusCompleteMessages: string[];
  breakCompleteMessages: string[];
  lowEnergyHint: string;
  unlockCasualMessage: string;
}

export interface OutfitMetadata {
  id: OutfitId;
  levelLabel: string;
  name: string;
  shortName: string;
  description: string;
  unlockRequirementText: string;
}

export interface StatMeta {
  key: StatKey;
  label: string;
  description: string;
  barColorClass: string;
  glowColor: string;
}

export interface ToastNotification {
  id: string;
  character: CharacterId;
  title: string;
  message: string;
  variant: "focus" | "break" | "unlock" | "warning" | "info";
}

export const DEFAULT_CHARACTER_STATS: CharacterStats = {
  bond: 20,
  trust: 20,
  synergy: 15,
  comfort: 25,
  energy: 100,
  respect: 20,
};

export const POMODORO_DURATIONS = {
  focus: 25 * 60,
  break: 5 * 60,
} as const;

export const CASUAL_UNLOCK_THRESHOLDS = {
  bond: 80,
  synergy: 80,
  completedSessions: 10,
} as const;

export const LOW_ENERGY_THRESHOLD = 25;

export const STAT_SAFE_MIN_FLOOR = 10;

export const INACTIVITY_DECAY_DAYS = 3;

export const STAT_METADATA: StatMeta[] = [
  {
    key: "bond",
    label: "BOND",
    description: "Keaktifan diskusi materi & kebiasaan belajar rutin",
    barColorClass: "from-sky-400 to-cyan-300",
    glowColor: "rgba(56, 189, 248, 0.38)",
  },
  {
    key: "trust",
    label: "TRUST",
    description: "Konsistensi menuntaskan sesi Fokus Pomodoro & catatan belajar",
    barColorClass: "from-indigo-400 to-blue-300",
    glowColor: "rgba(129, 140, 248, 0.38)",
  },
  {
    key: "synergy",
    label: "SYNERGY",
    description: "Akurasi jawaban Mode Drill & kolaborasi telaah materi layar",
    barColorClass: "from-violet-400 to-fuchsia-300",
    glowColor: "rgba(192, 132, 252, 0.38)",
  },
  {
    key: "comfort",
    label: "COMFORT",
    description: "Ritme istirahat sehat & keseimbangan tempo belajar",
    barColorClass: "from-emerald-400 to-teal-300",
    glowColor: "rgba(52, 211, 153, 0.38)",
  },
  {
    key: "energy",
    label: "ENERGY",
    description: "Stamina fokus belajar saat ini (pulih lewat Istirahat 5m)",
    barColorClass: "from-amber-400 to-yellow-300",
    glowColor: "rgba(251, 191, 36, 0.38)",
  },
  {
    key: "respect",
    label: "RESPECT",
    description: "Disiplin target belajar & ketuntasan sesi kuis lisan",
    barColorClass: "from-rose-400 to-pink-300",
    glowColor: "rgba(251, 113, 133, 0.38)",
  },
];

export const LIP_SYNC_VOWELS: LipSyncVowel[] = ["aa", "ih", "ou", "ee", "oh"];

export const AMBIENCE_THEME_OPTIONS: {
  id: StudyAmbienceTheme;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: "morning",
    label: "Pagi Cerah",
    shortLabel: "Pagi",
    description: "Cahaya mentari pagi lembut untuk semangat belajar segar.",
  },
  {
    id: "sunset",
    label: "Senja Hangat",
    shortLabel: "Senja",
    description: "Pendaran jingga keemasan hangat untuk sesi belajar sore.",
  },
  {
    id: "night",
    label: "Malam Fokus",
    shortLabel: "Malam",
    description: "Suasana malam tenang dengan bokeh lembut untuk deep work.",
  },
];

export const AMBIENT_PRESET_OPTIONS: {
  id: AmbientSoundPreset;
  label: string;
  description: string;
}[] = [
  {
    id: "lofi",
    label: "Lo-Fi",
    description: "Chord elektrik hangat + vinyl crackle lembut",
  },
  {
    id: "rain",
    label: "Hujan",
    description: "Rintik hujan lembut dinamis",
  },
  {
    id: "brown",
    label: "Brown Noise",
    description: "Derau rendah hangat untuk fokus dalam",
  },
];

export const CHARACTER_MODEL_FILES: Record<
  CharacterId,
  Record<OutfitId, string>
> = {
  luna: {
    school: "/models/Luna_Uniform.vrm",
    casual: "/models/Luna_Dress.vrm",
  },
  ren: {
    school: "/models/Ren_Uniform.vrm",
    casual: "/models/Ren_Tuxedo.vrm",
  },
};

export const CHARACTER_OUTFIT_CATALOG: Record<
  CharacterId,
  Record<OutfitId, OutfitMetadata>
> = {
  luna: {
    school: {
      id: "school",
      levelLabel: "Lv. 1",
      name: "Seragam Putih Abu-Abu",
      shortName: "Seragam",
      description:
        "Seragam belajar standar untuk mendampingi sesi Fokus Pomodoro dan kuis Ekonomi harian.",
      unlockRequirementText: "Terbuka sejak awal",
    },
    casual: {
      id: "casual",
      levelLabel: "Lv. Max",
      name: "Dress",
      shortName: "Dress",
      description:
        "Kostum apresiasi kebiasaan belajar atas konsistensi sesi Fokus, keaktifan diskusi, dan akurasi Mode Drill.",
      unlockRequirementText:
        "Konsistensi belajar: BOND >= 80, SYNERGY >= 80, atau 10 sesi Fokus Pomodoro",
    },
  },
  ren: {
    school: {
      id: "school",
      levelLabel: "Lv. 1",
      name: "Seragam Putih Abu-Abu",
      shortName: "Seragam",
      description:
        "Seragam belajar standar untuk mendampingi sesi Fokus Pomodoro dan kuis Ekonomi harian.",
      unlockRequirementText: "Terbuka sejak awal",
    },
    casual: {
      id: "casual",
      levelLabel: "Lv. Max",
      name: "Tuxedo",
      shortName: "Tuxedo",
      description:
        "Kostum apresiasi kebiasaan belajar atas disiplin sesi Fokus, akurasi Mode Drill, dan ritme latihan konsisten.",
      unlockRequirementText:
        "Konsistensi belajar: BOND >= 80, SYNERGY >= 80, atau 10 sesi Fokus Pomodoro",
    },
  },
};

export function getOutfitMetadata(
  character: CharacterId,
  outfit: OutfitId
): OutfitMetadata {
  return CHARACTER_OUTFIT_CATALOG[character][outfit];
}

export const CHARACTER_PROFILES: Record<CharacterId, CharacterProfile> = {
  luna: {
    id: "luna",
    name: "Luna",
    role: "Study Buddy · Strategist",
    tagline:
      "Partner belajar suportif untuk menjaga konsistensi Pomodoro & diskusi materi.",
    accentHex: "#38bdf8",
    accentSoftClass: "bg-sky-500/15 border-sky-400/35 text-sky-200",
    accentRingClass: "ring-sky-400/50",
    accentTextClass: "text-sky-300",
    accentBgClass: "bg-sky-400",
    accentButtonClass:
      "bg-sky-400 text-slate-950 shadow-md shadow-sky-400/25 hover:bg-sky-300",
    accentPillActiveClass:
      "bg-sky-500/22 text-sky-100 ring-1 ring-sky-400/45",
    accentProgressGradient: "from-sky-400 to-cyan-300",
    focusCompleteMessages: [
      "Kerja bagus! Sesi Fokus 25 menit tuntas rapi. Konsistensi kecil seperti ini bikin konsep Ekonomi lebih mudah diingat.",
      "Satu blok Pomodoro lagi selesai! Pertahankan streak belajarmu dan ambil jeda singkat agar daya serap tetap optimal.",
      "Mantap! Progres belajarmu hari ini makin solid. Siap lanjut ke latihan kuis setelah istirahat sebentar.",
    ],
    breakCompleteMessages: [
      "Jeda 5 menit selesai dan stamina fokusmu sudah pulih. Siap masuk sesi belajar berikutnya!",
      "Ritme istirahat yang sehat bikin konsentrasi lebih tahan lama. Yuk lanjutkan target belajarmu.",
    ],
    lowEnergyHint:
      "Stamina fokus (ENERGY) di bawah 25. Ambil jeda Istirahat 5 menit agar konsentrasi dan daya serap materi tetap optimal.",
    unlockCasualMessage:
      "Apresiasi konsistensi belajar! Kostum Lv. Max Luna (Dress) kini terbuka berkat disiplin sesi Fokus & latihanmu.",
  },
  ren: {
    id: "ren",
    name: "Ren",
    role: "Study Buddy · Mentor",
    tagline:
      "Partner belajar terstruktur untuk mempertajam konsep, Mode Drill, & disiplin waktu.",
    accentHex: "#818cf8",
    accentSoftClass: "bg-indigo-500/15 border-indigo-400/35 text-indigo-200",
    accentRingClass: "ring-indigo-400/50",
    accentTextClass: "text-indigo-300",
    accentBgClass: "bg-indigo-400",
    accentButtonClass:
      "bg-indigo-400 text-slate-950 shadow-md shadow-indigo-400/25 hover:bg-indigo-300",
    accentPillActiveClass:
      "bg-indigo-500/24 text-indigo-100 ring-1 ring-indigo-400/45",
    accentProgressGradient: "from-indigo-400 to-slate-300",
    focusCompleteMessages: [
      "Eksekusi Fokus yang bersih! Disiplin menuntaskan blok Pomodoro penuh adalah kunci penguasaan materi.",
      "Sesi Fokus tuntas tanpa distraksi. Progres latihan dan konsistensimu hari ini makin terukur.",
      "Bagus! Ritme belajar dan ketepatan konsep makin stabil. Jaga jeda istirahat sebelum ronde berikutnya.",
    ],
    breakCompleteMessages: [
      "Waktu istirahat tuntas. Pikiran yang segar bikin analisis soal dan kuis lisan jauh lebih tajam.",
      "Stamina fokus sudah terisi kembali. Siap lanjut menuntaskan target materi berikutnya?",
    ],
    lowEnergyHint:
      "ENERGY di bawah 25. Ambil jeda Istirahat 5 menit untuk menjaga kualitas konsentrasi dan akurasi Mode Drill.",
    unlockCasualMessage:
      "Apresiasi disiplin belajar! Kostum Lv. Max Ren (Tuxedo) kini terbuka berkat konsistensi sesi Fokus & latihanmu.",
  },
};
