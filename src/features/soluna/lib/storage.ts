import {
  CASUAL_UNLOCK_THRESHOLDS,
  CHARACTER_MODEL_FILES,
  CharacterId,
  CharacterProgress,
  CharacterStats,
  DEFAULT_CHARACTER_STATS,
  DailyPomodoroRecord,
  DrillHistoryItem,
  DrillSource,
  INACTIVITY_DECAY_DAYS,
  OutfitId,
  STAT_SAFE_MIN_FLOOR,
  SolunaStore,
  StatKey,
  StudyAmbienceTheme,
  StudyMemoryInput,
  StudyMemoryItem,
  StudyMoodSentiment,
} from "../types/soluna";

// Seluruh key localStorage Soluna menggunakan prefix `soluna_` dan terisolasi per akun (`soluna_progress_v1_<userId|guest>`)
export const SOLUNA_STORAGE_KEY_PREFIX = "soluna_progress_v1_";
export const SOLUNA_LEGACY_UNSCOPED_KEY = "soluna_progress_v1";
export const SOLUNA_LITE_MODE_KEY = "soluna_lite_mode";
export const SOLUNA_LAST_ACTIVE_KEY_PREFIX = "soluna_last_active_at_";
export const SOLUNA_LEGACY_LAST_ACTIVE_KEY = "soluna_last_active_at";
const LEGACY_PHASE1_STORAGE_KEY = "soluna.phase1.progress.v1";

const EKOPUNCAK_SB_AUTH_KEY = "ekopuncak-sb-auth";
const EKOPUNCAK_SESSION_KEY = "ekopuncak-session-v1";
const EKOPUNCAK_SESSION_ALIAS_KEY = "ekopuncak_session";
const LEGACY_DEMO_IDS = new Set(["demo-raka-001", "demo-raka-pratama"]);

const INACTIVITY_DECAY_MS = INACTIVITY_DECAY_DAYS * 24 * 60 * 60 * 1000;
export const MAX_STUDY_MEMORIES = 20;
export const MAX_DRILL_HISTORY = 15;

function sanitizeScopeId(rawId: unknown): string | null {
  if (typeof rawId !== "string") return null;
  const trimmed = rawId.trim();
  if (!trimmed || trimmed.startsWith("demo-") || LEGACY_DEMO_IDS.has(trimmed)) {
    return null;
  }
  const safe = trimmed.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
  return safe || null;
}

/**
 * Mengambil ID akun EkoPuncak yang sedang login dari localStorage tanpa memaksa login ulang.
 * Mengembalikan "guest" bila pengguna belum login atau sedang memakai mode tamu.
 */
export function resolveActiveSolunaScopeId(): string {
  if (typeof window === "undefined") return "guest";

  try {
    const rawSb = window.localStorage.getItem(EKOPUNCAK_SB_AUTH_KEY);
    if (rawSb) {
      const parsed: unknown = JSON.parse(rawSb);
      if (parsed && typeof parsed === "object") {
        const rec = parsed as Record<string, unknown>;
        const nested =
          rec.currentSession && typeof rec.currentSession === "object"
            ? (rec.currentSession as Record<string, unknown>)
            : rec;
        const userObj =
          nested.user && typeof nested.user === "object"
            ? (nested.user as Record<string, unknown>)
            : null;
        const sbId = sanitizeScopeId(userObj?.id);
        if (sbId) return sbId;
      }
    }
  } catch {
    // Abaikan JSON rusak pada sesi auth
  }

  for (const key of [EKOPUNCAK_SESSION_KEY, EKOPUNCAK_SESSION_ALIAS_KEY]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") continue;
      const rec = parsed as Record<string, unknown>;
      if (rec.mode === "demo") continue;
      const userObj =
        rec.user && typeof rec.user === "object"
          ? (rec.user as Record<string, unknown>)
          : null;
      const id = sanitizeScopeId(userObj?.id ?? rec.userId);
      if (id) return id;
    } catch {
      // Lanjut cek alias berikutnya
    }
  }

  return "guest";
}

export function getSolunaStorageKey(scopeId?: string): string {
  const resolved = sanitizeScopeId(scopeId) ?? resolveActiveSolunaScopeId();
  return `${SOLUNA_STORAGE_KEY_PREFIX}${resolved}`;
}

export function getSolunaLastActiveKey(scopeId?: string): string {
  const resolved = sanitizeScopeId(scopeId) ?? resolveActiveSolunaScopeId();
  return `${SOLUNA_LAST_ACTIVE_KEY_PREFIX}${resolved}`;
}

const STAT_KEYS: StatKey[] = [
  "bond",
  "trust",
  "synergy",
  "comfort",
  "energy",
  "respect",
];

function clampStat(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function createDefaultCharacterProgress(): CharacterProgress {
  return {
    stats: { ...DEFAULT_CHARACTER_STATS },
    completedSessions: 0,
    selectedOutfit: "school",
  };
}

export function createDefaultSolunaStore(): SolunaStore {
  return {
    activeCharacter: "luna",
    ambienceTheme: "night",
    liteMode: false,
    lastActiveAt: "",
    updatedAt: "",
    currentGoal: "",
    studyMemories: [],
    drillHistory: [],
    dailyPomodoro: {
      dateKey: "",
      count: 0,
      focusMinutes: 0,
    },
    characters: {
      luna: createDefaultCharacterProgress(),
      ren: createDefaultCharacterProgress(),
    },
  };
}

export function getLocalDateKey(): string {
  if (typeof window === "undefined") return "";
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayPomodoroStats(store: SolunaStore): {
  sessions: number;
  focusMinutes: number;
} {
  const today = getLocalDateKey();
  if (!today || store.dailyPomodoro.dateKey !== today) {
    return { sessions: 0, focusMinutes: 0 };
  }
  return {
    sessions: store.dailyPomodoro.count,
    focusMinutes: store.dailyPomodoro.focusMinutes,
  };
}

export function incrementDailyFocusMinute(
  current: DailyPomodoroRecord,
  minutesToAdd = 1
): DailyPomodoroRecord {
  const today = getLocalDateKey();
  if (!today) return current;
  if (current.dateKey === today) {
    return {
      dateKey: today,
      count: current.count,
      focusMinutes: current.focusMinutes + minutesToAdd,
    };
  }
  return {
    dateKey: today,
    count: 0,
    focusMinutes: minutesToAdd,
  };
}

export function incrementDailyPomodoro(
  current: DailyPomodoroRecord,
  extraMinutes = 0
): DailyPomodoroRecord {
  const today = getLocalDateKey();
  if (!today) return current;
  if (current.dateKey === today) {
    return {
      dateKey: today,
      count: current.count + 1,
      focusMinutes: current.focusMinutes + extraMinutes,
    };
  }
  return {
    dateKey: today,
    count: 1,
    focusMinutes: extraMinutes,
  };
}

export function addStudyMemory(
  existing: StudyMemoryItem[],
  input: StudyMemoryInput,
  character?: CharacterId
): StudyMemoryItem[] {
  const topic = input.topic.trim().slice(0, 120);
  const summary = input.summary.trim().slice(0, 280);
  if (!topic || !summary) return existing;

  const entry: StudyMemoryItem = {
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    topic,
    summary,
    createdAt: new Date().toISOString(),
    character,
  };

  return [entry, ...existing].slice(0, MAX_STUDY_MEMORIES);
}

export function removeStudyMemory(
  existing: StudyMemoryItem[],
  id: string
): StudyMemoryItem[] {
  return existing.filter((item) => item.id !== id);
}

export function addDrillHistory(
  existing: DrillHistoryItem[],
  entry: Omit<DrillHistoryItem, "id" | "completedAt">
): DrillHistoryItem[] {
  const item: DrillHistoryItem = {
    ...entry,
    id: `drill-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    completedAt: new Date().toISOString(),
  };
  return [item, ...existing].slice(0, MAX_DRILL_HISTORY);
}

const SERVER_SNAPSHOT: SolunaStore = createDefaultSolunaStore();

export function isCasualNaturallyUnlocked(
  progress: CharacterProgress
): boolean {
  return (
    progress.stats.bond >= CASUAL_UNLOCK_THRESHOLDS.bond ||
    progress.stats.synergy >= CASUAL_UNLOCK_THRESHOLDS.synergy ||
    progress.completedSessions >= CASUAL_UNLOCK_THRESHOLDS.completedSessions
  );
}

export function isOutfitUnlocked(
  progress: CharacterProgress,
  outfit: OutfitId
): boolean {
  if (outfit === "school") return true;
  return isCasualNaturallyUnlocked(progress);
}

export interface CasualUnlockProgressSummary {
  unlocked: boolean;
  percent: number;
  bondValue: number;
  bondTarget: number;
  synergyValue: number;
  synergyTarget: number;
  completedSessions: number;
  sessionsTarget: number;
  bestConditionKey: "bond" | "synergy" | "sessions";
  bestConditionLabel: string;
}

export interface CharacterHudSummary {
  stats: CharacterStats;
  completedSessions: number;
  unlock: CasualUnlockProgressSummary;
}

/**
 * Satu-satunya fungsi sumber kebenaran untuk membaca angka 6 stat & progres unlock Lv. Max
 * agar bar BOND di HUD dan kartu unlock kostum di bawahnya selalu 100% sinkron.
 */
export function getCharacterHudSummary(
  progress: CharacterProgress
): CharacterHudSummary {
  const stats: CharacterStats = {
    bond: clampStat(progress.stats.bond),
    trust: clampStat(progress.stats.trust),
    synergy: clampStat(progress.stats.synergy),
    comfort: clampStat(progress.stats.comfort),
    energy: clampStat(progress.stats.energy),
    respect: clampStat(progress.stats.respect),
  };
  const completedSessions = Math.max(0, Math.floor(progress.completedSessions));

  const bondTarget = CASUAL_UNLOCK_THRESHOLDS.bond;
  const synergyTarget = CASUAL_UNLOCK_THRESHOLDS.synergy;
  const sessionsTarget = CASUAL_UNLOCK_THRESHOLDS.completedSessions;

  const unlocked =
    stats.bond >= bondTarget ||
    stats.synergy >= synergyTarget ||
    completedSessions >= sessionsTarget;

  const bondRatio = stats.bond / bondTarget;
  const synergyRatio = stats.synergy / synergyTarget;
  const sessionRatio = completedSessions / sessionsTarget;

  const maxRatio = Math.min(1, Math.max(bondRatio, synergyRatio, sessionRatio));

  let bestConditionKey: "bond" | "synergy" | "sessions" = "bond";
  let bestConditionLabel = `BOND ${stats.bond}/${bondTarget}`;

  if (synergyRatio > bondRatio && synergyRatio >= sessionRatio) {
    bestConditionKey = "synergy";
    bestConditionLabel = `SYNERGY ${stats.synergy}/${synergyTarget}`;
  } else if (sessionRatio > bondRatio && sessionRatio > synergyRatio) {
    bestConditionKey = "sessions";
    bestConditionLabel = `${completedSessions}/${sessionsTarget} Sesi`;
  }

  return {
    stats,
    completedSessions,
    unlock: {
      unlocked,
      percent: Math.round(maxRatio * 100),
      bondValue: stats.bond,
      bondTarget,
      synergyValue: stats.synergy,
      synergyTarget,
      completedSessions,
      sessionsTarget,
      bestConditionKey,
      bestConditionLabel,
    },
  };
}

export function getCasualUnlockProgress(
  progress: CharacterProgress
): CasualUnlockProgressSummary {
  return getCharacterHudSummary(progress).unlock;
}

export function getModelPath(character: CharacterId, outfit: OutfitId): string {
  return CHARACTER_MODEL_FILES[character][outfit];
}

export interface StatUpdateResult {
  next: CharacterProgress;
  appliedDeltas: Partial<Record<StatKey, number>>;
  newlyUnlockedCasual: boolean;
}

export function applyStatChanges(
  progress: CharacterProgress,
  changes: Partial<Record<StatKey, number>>,
  options?: {
    energyFloor?: number;
    statFloor?: number;
    incrementCompletedSessions?: boolean;
  }
): StatUpdateResult {
  const wasUnlocked = isCasualNaturallyUnlocked(progress);
  const nextStats: CharacterStats = { ...progress.stats };
  const appliedDeltas: Partial<Record<StatKey, number>> = {};

  for (const key of STAT_KEYS) {
    const rawDelta = changes[key];
    if (typeof rawDelta !== "number" || rawDelta === 0) continue;

    const prevVal = progress.stats[key];
    const desiredFloor =
      key === "energy"
        ? (options?.energyFloor ?? options?.statFloor ?? 0)
        : (options?.statFloor ?? 0);
    const minBound = rawDelta < 0 ? Math.min(prevVal, desiredFloor) : 0;
    const nextVal = clampStat(prevVal + rawDelta, minBound, 100);
    nextStats[key] = nextVal;

    const actualDelta = nextVal - prevVal;
    if (actualDelta !== 0) {
      appliedDeltas[key] = actualDelta;
    }
  }

  const next: CharacterProgress = {
    ...progress,
    stats: nextStats,
    completedSessions: options?.incrementCompletedSessions
      ? progress.completedSessions + 1
      : progress.completedSessions,
  };

  const isNowUnlocked = isCasualNaturallyUnlocked(next);

  return {
    next,
    appliedDeltas,
    newlyUnlockedCasual: !wasUnlocked && isNowUnlocked,
  };
}

export function applyFocusIntervalTick(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      synergy: 1,
      energy: -3,
    },
    { energyFloor: 10 }
  );
}

export function applyFocusSessionComplete(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      bond: 6,
      trust: 4,
      synergy: 6,
      respect: 5,
    },
    { incrementCompletedSessions: true }
  );
}

export function applyBreakIntervalTick(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, { energy: 5 });
}

export function applyBreakSessionComplete(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, {
    energy: 10,
    comfort: 4,
  });
}

export function applyLiveVoiceTick(
  progress: CharacterProgress,
  withVision: boolean
): StatUpdateResult {
  const changes: Partial<Record<StatKey, number>> = {
    bond: 1,
    trust: 1,
    comfort: 1,
  };
  if (withVision) {
    changes.synergy = 2;
    changes.respect = 1;
  }
  return applyStatChanges(progress, changes);
}

export function applyVisionStudyTick(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, {
    synergy: 2,
    respect: 1,
  });
}

export function applyStudyMemoryBonus(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, {
    trust: 2,
    synergy: 2,
  });
}

export function applyDrillCorrectAnswerBonus(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, {
    synergy: 1,
  });
}

export function applyDrillCompleteBonus(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(progress, {
    synergy: 2,
    respect: 2,
  });
}

/** Batal Fokus di tengah jalan (>= 120 detik berjalan): TRUST -2, RESPECT -1 (lantai aman 10) */
export function applyFocusAbandonedPenalty(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      trust: -2,
      respect: -1,
    },
    { statFloor: STAT_SAFE_MIN_FLOOR }
  );
}

/** Memaksa mulai Fokus saat ENERGY < 25: COMFORT -2 (lantai aman 10) */
export function applyForcedLowEnergyFocusPenalty(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      comfort: -2,
    },
    { statFloor: STAT_SAFE_MIN_FLOOR }
  );
}

/** Salah 2x berturut-turut di Mode Drill atau batal Drill sebelum ada jawaban: SYNERGY -1 (lantai aman 10) */
export function applyDrillSlipPenalty(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      synergy: -1,
    },
    { statFloor: STAT_SAFE_MIN_FLOOR }
  );
}

/** Decay ringan bila tidak aktif > 3 hari: BOND -2, SYNERGY -2 (lantai aman 10) */
export function applyInactivityDecay(
  progress: CharacterProgress
): StatUpdateResult {
  return applyStatChanges(
    progress,
    {
      bond: -2,
      synergy: -2,
    },
    { statFloor: STAT_SAFE_MIN_FLOOR }
  );
}

/** Evaluasi sikap belajar lewat Live Voice AI (cooldown >= 60 detik di sisi pemanggil) */
export function applyAiStudyMoodAdjustment(
  progress: CharacterProgress,
  sentiment: StudyMoodSentiment
): StatUpdateResult {
  if (sentiment === "focused") {
    return applyStatChanges(progress, {
      respect: 1,
      comfort: 1,
    });
  }
  return applyStatChanges(
    progress,
    {
      respect: -2,
      comfort: -1,
    },
    { statFloor: STAT_SAFE_MIN_FLOOR }
  );
}

export function shouldApplyInactivityDecay(
  lastActiveAt: string,
  nowMs = Date.now()
): boolean {
  if (!lastActiveAt) return false;
  const parsedMs = Date.parse(lastActiveAt);
  if (!Number.isFinite(parsedMs)) return false;
  return nowMs - parsedMs > INACTIVITY_DECAY_MS;
}

function sanitizeCharacterProgress(raw: unknown): CharacterProgress {
  const fallback = createDefaultCharacterProgress();
  if (!raw || typeof raw !== "object") return fallback;

  const obj = raw as Record<string, unknown>;
  const rawStats =
    obj.stats && typeof obj.stats === "object"
      ? (obj.stats as Record<string, unknown>)
      : {};

  const stats: CharacterStats = { ...fallback.stats };
  for (const key of STAT_KEYS) {
    const val = rawStats[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      stats[key] = clampStat(val);
    }
  }

  const completedSessions =
    typeof obj.completedSessions === "number" &&
    Number.isFinite(obj.completedSessions) &&
    obj.completedSessions >= 0
      ? Math.floor(obj.completedSessions)
      : 0;

  const selectedOutfit: OutfitId =
    obj.selectedOutfit === "casual" ? "casual" : "school";

  return {
    stats,
    completedSessions,
    selectedOutfit,
  };
}

function sanitizeAmbienceTheme(raw: unknown): StudyAmbienceTheme {
  if (raw === "morning" || raw === "sunset" || raw === "night") {
    return raw;
  }
  return "night";
}

function sanitizeStudyMemories(raw: unknown): StudyMemoryItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: StudyMemoryItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === "string" && rec.id.trim() ? rec.id.trim() : "";
    const topic =
      typeof rec.topic === "string" && rec.topic.trim()
        ? rec.topic.trim().slice(0, 120)
        : "";
    const summary =
      typeof rec.summary === "string" && rec.summary.trim()
        ? rec.summary.trim().slice(0, 280)
        : "";
    const createdAt =
      typeof rec.createdAt === "string" && rec.createdAt.trim()
        ? rec.createdAt.trim()
        : "";
    if (!id || !topic || !summary) continue;

    const character: CharacterId | undefined =
      rec.character === "luna" || rec.character === "ren"
        ? rec.character
        : undefined;

    cleaned.push({ id, topic, summary, createdAt, character });
    if (cleaned.length >= MAX_STUDY_MEMORIES) break;
  }
  return cleaned;
}

function sanitizeDrillHistory(raw: unknown): DrillHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: DrillHistoryItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === "string" && rec.id.trim() ? rec.id.trim() : "";
    const topic =
      typeof rec.topic === "string" && rec.topic.trim()
        ? rec.topic.trim().slice(0, 120)
        : "";
    if (!id || !topic) continue;

    const source: DrillSource =
      rec.source === "memory" || rec.source === "screen"
        ? rec.source
        : "custom";
    const answeredCount =
      typeof rec.answeredCount === "number" &&
      Number.isFinite(rec.answeredCount) &&
      rec.answeredCount >= 0
        ? Math.floor(rec.answeredCount)
        : 0;
    const correctCount =
      typeof rec.correctCount === "number" &&
      Number.isFinite(rec.correctCount) &&
      rec.correctCount >= 0
        ? Math.min(answeredCount, Math.floor(rec.correctCount))
        : 0;
    const reviewPoints = Array.isArray(rec.reviewPoints)
      ? rec.reviewPoints
          .filter((p): p is string => typeof p === "string" && Boolean(p.trim()))
          .map((p) => p.trim().slice(0, 140))
          .slice(0, 8)
      : [];
    const overallNote =
      typeof rec.overallNote === "string"
        ? rec.overallNote.trim().slice(0, 260)
        : "";
    const completedAt =
      typeof rec.completedAt === "string" ? rec.completedAt : "";
    const character: CharacterId = rec.character === "ren" ? "ren" : "luna";

    cleaned.push({
      id,
      topic,
      source,
      answeredCount,
      correctCount,
      reviewPoints,
      overallNote,
      completedAt,
      character,
    });
    if (cleaned.length >= MAX_DRILL_HISTORY) break;
  }
  return cleaned;
}

function sanitizeDailyPomodoro(raw: unknown): DailyPomodoroRecord {
  if (!raw || typeof raw !== "object") {
    return { dateKey: "", count: 0, focusMinutes: 0 };
  }
  const rec = raw as Record<string, unknown>;
  const dateKey = typeof rec.dateKey === "string" ? rec.dateKey : "";
  const count =
    typeof rec.count === "number" &&
    Number.isFinite(rec.count) &&
    rec.count >= 0
      ? Math.floor(rec.count)
      : 0;
  const focusMinutes =
    typeof rec.focusMinutes === "number" &&
    Number.isFinite(rec.focusMinutes) &&
    rec.focusMinutes >= 0
      ? Math.floor(rec.focusMinutes)
      : count * 25;
  return { dateKey, count, focusMinutes };
}

export function sanitizeSolunaStore(raw: unknown): SolunaStore {
  const fallback = createDefaultSolunaStore();
  if (!raw || typeof raw !== "object") return fallback;

  const obj = raw as Record<string, unknown>;
  const activeCharacter: CharacterId =
    obj.activeCharacter === "ren" ? "ren" : "luna";
  const ambienceTheme = sanitizeAmbienceTheme(obj.ambienceTheme);
  const liteMode = Boolean(obj.liteMode);
  const lastActiveAt =
    typeof obj.lastActiveAt === "string" &&
    Number.isFinite(Date.parse(obj.lastActiveAt))
      ? obj.lastActiveAt
      : "";
  const updatedAt =
    typeof obj.updatedAt === "string" &&
    Number.isFinite(Date.parse(obj.updatedAt))
      ? obj.updatedAt
      : "";
  const currentGoal =
    typeof obj.currentGoal === "string" ? obj.currentGoal.slice(0, 160) : "";
  const studyMemories = sanitizeStudyMemories(obj.studyMemories);
  const drillHistory = sanitizeDrillHistory(obj.drillHistory);
  const dailyPomodoro = sanitizeDailyPomodoro(obj.dailyPomodoro);
  const rawChars =
    obj.characters && typeof obj.characters === "object"
      ? (obj.characters as Record<string, unknown>)
      : {};

  const luna = sanitizeCharacterProgress(rawChars.luna);
  const ren = sanitizeCharacterProgress(rawChars.ren);

  if (!isOutfitUnlocked(luna, luna.selectedOutfit)) {
    luna.selectedOutfit = "school";
  }
  if (!isOutfitUnlocked(ren, ren.selectedOutfit)) {
    ren.selectedOutfit = "school";
  }

  return {
    activeCharacter,
    ambienceTheme,
    liteMode,
    lastActiveAt,
    updatedAt,
    currentGoal,
    studyMemories,
    drillHistory,
    dailyPomodoro,
    characters: { luna, ren },
  };
}

function isCharacterProgressModified(progress: CharacterProgress): boolean {
  if (progress.completedSessions > 0) return true;
  if (progress.selectedOutfit !== "school") return true;
  for (const key of STAT_KEYS) {
    if (progress.stats[key] !== DEFAULT_CHARACTER_STATS[key]) {
      return true;
    }
  }
  return false;
}

/**
 * Menentukan apakah store berisi progres belajar nyata (bukan state default kosong),
 * agar Smart Merge tidak pernah menimpa progres asli dengan data kosong.
 */
export function hasMeaningfulSolunaProgress(store: SolunaStore): boolean {
  if (isCharacterProgressModified(store.characters.luna)) return true;
  if (isCharacterProgressModified(store.characters.ren)) return true;
  if (store.studyMemories.length > 0) return true;
  if (store.drillHistory.length > 0) return true;
  if (store.currentGoal.trim().length > 0) return true;
  if (store.dailyPomodoro.count > 0 || store.dailyPomodoro.focusMinutes > 0) {
    return true;
  }
  if (store.activeCharacter !== "luna") return true;
  if (store.ambienceTheme !== "night") return true;
  return false;
}

function inferStoreTimestampMs(
  store: SolunaStore,
  externalUpdatedAt?: string
): number {
  const candidates: number[] = [];
  const pushIso = (iso?: string) => {
    if (!iso) return;
    const ms = Date.parse(iso);
    if (Number.isFinite(ms) && ms > 0) {
      candidates.push(ms);
    }
  };
  pushIso(store.updatedAt);
  pushIso(externalUpdatedAt);
  if (hasMeaningfulSolunaProgress(store)) {
    pushIso(store.lastActiveAt);
    pushIso(store.studyMemories[0]?.createdAt);
    pushIso(store.drillHistory[0]?.completedAt);
  }
  return candidates.length > 0 ? Math.max(...candidates) : 0;
}

export interface SolunaStoreMergeResult {
  merged: SolunaStore;
  winner: "local" | "cloud" | "equal";
  shouldPushToCloud: boolean;
}

/**
 * Smart Merge antara store lokal dan cloud:
 * - Tidak pernah menimpa progres terisi dengan state default kosong.
 * - Jika keduanya terisi, memakai versi dengan updatedAt lebih baru.
 * - Preferensi grafis perangkat (`liteMode`) selalu mempertahankan setting lokal.
 */
export function mergeSolunaStores(
  localRaw: SolunaStore,
  cloudRaw: SolunaStore | null,
  cloudRowUpdatedAt?: string
): SolunaStoreMergeResult {
  const local = sanitizeSolunaStore(localRaw);
  const localFilled = hasMeaningfulSolunaProgress(local);

  if (!cloudRaw) {
    return {
      merged: local,
      winner: localFilled ? "local" : "equal",
      shouldPushToCloud: localFilled,
    };
  }

  const cloud = sanitizeSolunaStore(cloudRaw);
  const cloudFilled = hasMeaningfulSolunaProgress(cloud);

  if (localFilled && !cloudFilled) {
    return {
      merged: local,
      winner: "local",
      shouldPushToCloud: true,
    };
  }

  if (!localFilled && cloudFilled) {
    const cloudTs = inferStoreTimestampMs(cloud, cloudRowUpdatedAt);
    const mergedCloud: SolunaStore = {
      ...cloud,
      liteMode: local.liteMode,
      updatedAt:
        cloud.updatedAt ||
        (cloudTs > 0 ? new Date(cloudTs).toISOString() : new Date().toISOString()),
    };
    return {
      merged: mergedCloud,
      winner: "cloud",
      shouldPushToCloud: false,
    };
  }

  if (!localFilled && !cloudFilled) {
    return {
      merged: local,
      winner: "equal",
      shouldPushToCloud: false,
    };
  }

  const localTs = inferStoreTimestampMs(local);
  const cloudTs = inferStoreTimestampMs(cloud, cloudRowUpdatedAt);

  if (localTs > cloudTs + 500) {
    return {
      merged: {
        ...local,
        updatedAt: local.updatedAt || new Date(localTs).toISOString(),
      },
      winner: "local",
      shouldPushToCloud: true,
    };
  }

  if (cloudTs > localTs + 500) {
    return {
      merged: {
        ...cloud,
        liteMode: local.liteMode,
        updatedAt:
          cloud.updatedAt ||
          (cloudTs > 0 ? new Date(cloudTs).toISOString() : new Date().toISOString()),
      },
      winner: "cloud",
      shouldPushToCloud: false,
    };
  }

  return {
    merged: local,
    winner: "equal",
    shouldPushToCloud: false,
  };
}

let cachedSnapshot: SolunaStore | null = null;
let cachedStorageKey: string | null = null;
let cachedRawJson: string | null = null;
let cachedLiteFlag: string | null = null;
let cachedLastActive: string | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function invalidateCache(): void {
  cachedSnapshot = null;
  cachedStorageKey = null;
  cachedRawJson = null;
  cachedLiteFlag = null;
  cachedLastActive = null;
}

export function loadSolunaStore(): SolunaStore {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  try {
    const scopeId = resolveActiveSolunaScopeId();
    const storageKey = getSolunaStorageKey(scopeId);
    const lastActiveKey = getSolunaLastActiveKey(scopeId);

    let raw = window.localStorage.getItem(storageKey);

    // Migrasi aman 1 kali dari key lama tanpa scope (`soluna_progress_v1` / `soluna.phase1.progress.v1`)
    if (!raw) {
      const legacyUnscoped = window.localStorage.getItem(
        SOLUNA_LEGACY_UNSCOPED_KEY
      );
      const legacyPhase1 = legacyUnscoped
        ? null
        : window.localStorage.getItem(LEGACY_PHASE1_STORAGE_KEY);
      const legacyRaw = legacyUnscoped || legacyPhase1;

      if (legacyRaw) {
        try {
          const parsedLegacy = sanitizeSolunaStore(JSON.parse(legacyRaw));
          if (!parsedLegacy.lastActiveAt) {
            const legacyLastActive =
              window.localStorage.getItem(SOLUNA_LEGACY_LAST_ACTIVE_KEY) ?? "";
            if (
              legacyLastActive &&
              Number.isFinite(Date.parse(legacyLastActive))
            ) {
              parsedLegacy.lastActiveAt = legacyLastActive;
            }
          }
          if (
            !parsedLegacy.updatedAt &&
            hasMeaningfulSolunaProgress(parsedLegacy)
          ) {
            const inferredMs = inferStoreTimestampMs(parsedLegacy);
            parsedLegacy.updatedAt =
              inferredMs > 0
                ? new Date(inferredMs).toISOString()
                : new Date().toISOString();
          }
          const migratedJson = JSON.stringify(parsedLegacy);
          window.localStorage.setItem(storageKey, migratedJson);
          if (parsedLegacy.lastActiveAt) {
            window.localStorage.setItem(
              lastActiveKey,
              parsedLegacy.lastActiveAt
            );
          }
          window.localStorage.removeItem(SOLUNA_LEGACY_UNSCOPED_KEY);
          window.localStorage.removeItem(LEGACY_PHASE1_STORAGE_KEY);
          window.localStorage.removeItem(SOLUNA_LEGACY_LAST_ACTIVE_KEY);
          raw = migratedJson;
        } catch {
          raw = legacyRaw;
          try {
            window.localStorage.setItem(storageKey, legacyRaw);
            window.localStorage.removeItem(SOLUNA_LEGACY_UNSCOPED_KEY);
            window.localStorage.removeItem(LEGACY_PHASE1_STORAGE_KEY);
          } catch {
            // Abaikan jika storage penuh atau private mode
          }
        }
      }
    }

    const storedLite = window.localStorage.getItem(SOLUNA_LITE_MODE_KEY);
    const storedLastActive = window.localStorage.getItem(lastActiveKey);

    if (
      storageKey === cachedStorageKey &&
      raw === cachedRawJson &&
      storedLite === cachedLiteFlag &&
      storedLastActive === cachedLastActive &&
      cachedSnapshot !== null
    ) {
      return cachedSnapshot;
    }

    if (!raw) {
      const base = createDefaultSolunaStore();
      const nextBase: SolunaStore = {
        ...base,
        liteMode: storedLite === "1" || storedLite === "true",
        lastActiveAt:
          storedLastActive && Number.isFinite(Date.parse(storedLastActive))
            ? storedLastActive
            : "",
      };
      cachedStorageKey = storageKey;
      cachedRawJson = null;
      cachedLiteFlag = storedLite;
      cachedLastActive = storedLastActive;
      cachedSnapshot = nextBase;
      return cachedSnapshot;
    }

    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizeSolunaStore(parsed);
    if (storedLite === "1" || storedLite === "true") {
      sanitized.liteMode = true;
    } else if (storedLite === "0" || storedLite === "false") {
      sanitized.liteMode = false;
    }
    if (!sanitized.lastActiveAt && storedLastActive) {
      if (Number.isFinite(Date.parse(storedLastActive))) {
        sanitized.lastActiveAt = storedLastActive;
      }
    }

    cachedStorageKey = storageKey;
    cachedRawJson = raw;
    cachedLiteFlag = storedLite;
    cachedLastActive = storedLastActive;
    cachedSnapshot = sanitized;
    return sanitized;
  } catch {
    invalidateCache();
    cachedSnapshot = createDefaultSolunaStore();
    return cachedSnapshot;
  }
}

export function saveSolunaStore(
  next: SolunaStore,
  options?: { touchUpdatedAt?: boolean }
): SolunaStore {
  const shouldTouch = options?.touchUpdatedAt !== false;
  const candidate: SolunaStore = shouldTouch
    ? { ...next, updatedAt: new Date().toISOString() }
    : next;
  const sanitized = sanitizeSolunaStore(candidate);

  if (typeof window !== "undefined") {
    const scopeId = resolveActiveSolunaScopeId();
    const storageKey = getSolunaStorageKey(scopeId);
    const lastActiveKey = getSolunaLastActiveKey(scopeId);

    try {
      const serialized = JSON.stringify(sanitized);
      const liteStr = sanitized.liteMode ? "1" : "0";
      window.localStorage.setItem(storageKey, serialized);
      window.localStorage.setItem(SOLUNA_LITE_MODE_KEY, liteStr);
      if (sanitized.lastActiveAt) {
        window.localStorage.setItem(lastActiveKey, sanitized.lastActiveAt);
      }

      cachedStorageKey = storageKey;
      cachedRawJson = serialized;
      cachedLiteFlag = liteStr;
      cachedLastActive =
        window.localStorage.getItem(lastActiveKey) ??
        (sanitized.lastActiveAt || null);
      cachedSnapshot = sanitized;
    } catch {
      cachedSnapshot = sanitized;
    }
  } else {
    cachedSnapshot = sanitized;
  }

  notifyListeners();
  return sanitized;
}

export function updateSolunaStore(
  updater: (prev: SolunaStore) => SolunaStore,
  options?: { touchUpdatedAt?: boolean }
): SolunaStore {
  const current = loadSolunaStore();
  const next = updater(current);
  if (next === current) return current;
  return saveSolunaStore(next, options);
}

/**
 * Terapkan hasil Smart Merge dari cloud ke penyimpanan lokal akun aktif
 * tanpa menimpa timestamp `updatedAt` milik cloud.
 */
export function replaceSolunaStoreFromCloud(
  mergedStore: SolunaStore
): SolunaStore {
  return saveSolunaStore(mergedStore, { touchUpdatedAt: false });
}

export function getSolunaServerSnapshot(): SolunaStore {
  return SERVER_SNAPSHOT;
}

export function subscribeSolunaStore(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorageEvent = (event: StorageEvent) => {
    const key = event.key;
    if (
      key === null ||
      key.startsWith(SOLUNA_STORAGE_KEY_PREFIX) ||
      key === SOLUNA_LITE_MODE_KEY ||
      key === EKOPUNCAK_SB_AUTH_KEY ||
      key === EKOPUNCAK_SESSION_KEY ||
      key === EKOPUNCAK_SESSION_ALIAS_KEY
    ) {
      invalidateCache();
      notifyListeners();
    }
  };

  window.addEventListener("storage", handleStorageEvent);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorageEvent);
  };
}
