import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  GraduationCap,
  Info,
  Loader2,
  Monitor,
  Sparkles,
  X,
} from "lucide-react";
import {
  CHARACTER_PROFILES,
  CharacterId,
  CharacterProgress,
  DrillLogAnswerPayload,
  DrillSource,
  DrillState,
  DrillSummaryPayload,
  ExpressionDirective,
  ExpressionName,
  GestureCue,
  GestureCueType,
  LOW_ENERGY_THRESHOLD,
  OutfitId,
  POMODORO_DURATIONS,
  PomodoroMode,
  PomodoroState,
  PomodoroVoiceAction,
  SolunaCloudSyncStatus,
  StatDeltaEvent,
  StatKey,
  StudyAmbienceTheme,
  StudyMemoryInput,
  StudyMoodAdjustmentPayload,
  ToastNotification,
  getOutfitMetadata,
} from "../types/soluna";
import {
  type StatUpdateResult,
  addDrillHistory,
  addStudyMemory,
  applyAiStudyMoodAdjustment,
  applyBreakIntervalTick,
  applyBreakSessionComplete,
  applyDrillCompleteBonus,
  applyDrillCorrectAnswerBonus,
  applyDrillSlipPenalty,
  applyFocusAbandonedPenalty,
  applyFocusIntervalTick,
  applyFocusSessionComplete,
  applyForcedLowEnergyFocusPenalty,
  applyInactivityDecay,
  applyLiveVoiceTick,
  applyStudyMemoryBonus,
  applyVisionStudyTick,
  getSolunaServerSnapshot,
  getTodayPomodoroStats,
  incrementDailyFocusMinute,
  incrementDailyPomodoro,
  isOutfitUnlocked,
  loadSolunaStore,
  removeStudyMemory,
  shouldApplyInactivityDecay,
  subscribeSolunaStore,
  updateSolunaStore,
} from "../lib/storage";
import {
  type GeminiLiveStatus,
  type LiveStudyContext,
  type VisionMode,
  useGeminiLive,
} from "../hooks/useGeminiLive";
import {
  hasCloudSyncCapability,
  pullAndMergeSolunaCloud,
  pushSolunaProgressToCloud,
} from "../lib/cloudSync";
import { useAmbientAudio } from "../hooks/useAmbientAudio";
import StatsHud from "./StatsHud";
import PomodoroWidget from "./PomodoroWidget";
import ControlDock from "./ControlDock";
import SolunaMonetizationModals, {
  type SolunaMonetizationModalMode,
} from "./SolunaMonetizationModals";
import {
  type MonetizationStoreSnapshot,
  type NormalizedQuotaExceededInfo,
  type QuotaExceeded429Payload,
  formatQuotaPill,
  normalizeQuotaExceededPayload,
  solunaMonetization,
} from "../lib/monetizationBridge";

// Pisahkan chunk Three.js + VRM dari bundle utama SolunaApp
const VrmStage = lazy(() => import("./VrmStage"));

const FOCUS_LIVE_TICK_SECONDS = 5 * 60;
const BREAK_LIVE_TICK_SECONDS = 60;
const LIVE_VOICE_REWARD_COOLDOWN_MS = 45_000;
const DRILL_FINISH_FALLBACK_MS = 6500;
const FOCUS_ABANDON_PENALTY_SECONDS = 120;
const STUDY_MOOD_COOLDOWN_MS = 60_000;
const CLOUD_SYNC_DEBOUNCE_MS = 2500;

function formatAppliedDeltaSummary(
  deltas: Partial<Record<StatKey, number>> | undefined
): string {
  if (!deltas) return "";
  const parts: string[] = [];
  for (const [key, value] of Object.entries(deltas)) {
    if (typeof value === "number" && value !== 0) {
      parts.push(`${key.toUpperCase()} ${value > 0 ? `+${value}` : value}`);
    }
  }
  return parts.join(", ");
}

interface PendingDrillLaunch {
  topic: string;
  source: DrillSource;
  contextDetail?: string;
}

interface InitialQueryParams {
  topic: string;
  mode: string;
}

function readInitialQueryParams(): InitialQueryParams {
  if (typeof window === "undefined") {
    return { topic: "", mode: "" };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const topic = (params.get("topic") ?? "").trim().slice(0, 140);
    const mode = (params.get("mode") ?? "").trim().toLowerCase();
    return { topic, mode };
  } catch {
    return { topic: "", mode: "" };
  }
}

const INITIAL_DRILL_STATE: DrillState = {
  active: false,
  finishing: false,
  topic: "",
  source: "custom",
  answeredCount: 0,
  correctCount: 0,
  reviewPoints: [],
};

function VisionPreviewPiP({
  mode,
  stream,
  onStop,
}: {
  mode: Exclude<VisionMode, "off">;
  stream: MediaStream;
  onStop: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.srcObject = stream;
    void videoEl.play().catch(() => {});
    return () => {
      videoEl.srcObject = null;
    };
  }, [stream]);

  const isScreen = mode === "screen";

  return (
    <div className="animate-panel-in pointer-events-auto fixed right-3 bottom-24 z-30 w-44 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 shadow-2xl backdrop-blur-xl sm:w-56 md:right-5 md:bottom-5">
      <div className="relative aspect-video w-full bg-slate-900">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`h-full w-full object-cover ${
            isScreen ? "" : "-scale-x-100"
          }`}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-slate-950/85 to-transparent" />

        <div className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full border border-white/12 bg-slate-950/75 px-2 py-0.5 text-[10px] font-semibold text-slate-100 backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 animate-pulse rounded-full ${
              isScreen ? "bg-cyan-400" : "bg-violet-400"
            }`}
          />
          {isScreen ? (
            <Monitor className="h-3 w-3 text-cyan-300" />
          ) : (
            <Camera className="h-3 w-3 text-violet-300" />
          )}
          <span>{isScreen ? "Layar Aktif" : "Kamera Aktif"}</span>
        </div>

        <button
          type="button"
          onClick={onStop}
          title={isScreen ? "Hentikan berbagi layar" : "Matikan kamera"}
          aria-label={isScreen ? "Hentikan berbagi layar" : "Matikan kamera"}
          className="absolute top-1.5 right-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-slate-950/80 text-slate-200 backdrop-blur-md transition hover:border-rose-400/50 hover:bg-rose-500/80 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function SolunaApp() {
  const initialQuery = useMemo(() => readInitialQueryParams(), []);

  const store = useSyncExternalStore(
    subscribeSolunaStore,
    loadSolunaStore,
    getSolunaServerSnapshot
  );

  const activeCharacter = store.activeCharacter;
  const activeProgress = store.characters[activeCharacter];
  const activeOutfit = isOutfitUnlocked(
    activeProgress,
    activeProgress.selectedOutfit
  )
    ? activeProgress.selectedOutfit
    : "school";

  const [activeExpression, setActiveExpression] = useState<{
    emotion: ExpressionName;
    intensity: number;
  }>({
    emotion: "neutral",
    intensity: 1.0,
  });

  const [pomodoro, setPomodoro] = useState<
    PomodoroState & { endAtMs: number | null }
  >({
    mode: "focus",
    timeLeftSeconds: POMODORO_DURATIONS.focus,
    isRunning: false,
    endAtMs: null,
  });

  const [deltaEvent, setDeltaEvent] = useState<StatDeltaEvent | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [drill, setDrill] = useState<DrillState>(INITIAL_DRILL_STATE);
  const [cloudSync, setCloudSync] = useState<{
    status: SolunaCloudSyncStatus;
    lastSyncedAt: string | null;
  }>(() => ({
    status: hasCloudSyncCapability() ? "syncing" : "local",
    lastSyncedAt: null,
  }));
  const [monetizationSnap, setMonetizationSnap] =
    useState<MonetizationStoreSnapshot>(() => solunaMonetization.getState());
  const [monetizationModal, setMonetizationModal] =
    useState<SolunaMonetizationModalMode>("none");
  const [quotaExceededInfo, setQuotaExceededInfo] =
    useState<NormalizedQuotaExceededInfo | null>(null);

  const exprTimerRef = useRef<number | null>(null);
  const deltaTimerRef = useRef<number | null>(null);
  const drillFinishTimerRef = useRef<number | null>(null);
  const debouncedCloudTimerRef = useRef<number | null>(null);
  const dirtyCloudSyncRef = useRef<boolean>(false);
  const deltaSeqRef = useRef<number>(0);
  const gestureSeqRef = useRef<number>(0);
  const gestureCueRef = useRef<GestureCue | null>(null);
  const activeCharacterRef = useRef<CharacterId>(activeCharacter);
  const pomodoroRef = useRef<PomodoroState & { endAtMs: number | null }>(
    pomodoro
  );
  const drillRef = useRef<DrillState>(INITIAL_DRILL_STATE);
  const pendingDrillRef = useRef<PendingDrillLaunch | null>(null);
  const prevVoiceStatusRef = useRef<GeminiLiveStatus>("idle");
  const appliedQueryContextRef = useRef<boolean>(false);
  const inactivityCheckedRef = useRef<boolean>(false);
  const forcedLowEnergyPenalizedRef = useRef<boolean>(false);
  const consecutiveDrillWrongRef = useRef<number>(0);
  const lastAiMoodAdjustAtRef = useRef<number>(0);
  const recentMoodEventRef = useRef<string>("");

  const focusMinuteAccRef = useRef<number>(0);
  const focusIntervalAccRef = useRef<number>(0);
  const breakIntervalAccRef = useRef<number>(0);

  const hadVoiceActivityRef = useRef<boolean>(false);
  const lastVoiceRewardAtRef = useRef<number>(0);

  const triggerGesture = useCallback((type: GestureCueType) => {
    gestureSeqRef.current += 1;
    gestureCueRef.current = { id: gestureSeqRef.current, type };
  }, []);

  const pushToast = useCallback((toast: Omit<ToastNotification, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const flushCloudSyncNow = useCallback(
    async (options?: { keepalive?: boolean }) => {
      if (debouncedCloudTimerRef.current !== null) {
        window.clearTimeout(debouncedCloudTimerRef.current);
        debouncedCloudTimerRef.current = null;
      }

      if (!hasCloudSyncCapability()) {
        dirtyCloudSyncRef.current = false;
        setCloudSync({ status: "local", lastSyncedAt: null });
        return;
      }

      const snapshot = loadSolunaStore();
      dirtyCloudSyncRef.current = false;

      if (options?.keepalive) {
        void pushSolunaProgressToCloud(snapshot, { keepalive: true });
        return;
      }

      setCloudSync((prev) => ({
        status: "syncing",
        lastSyncedAt: prev.lastSyncedAt,
      }));

      const outcome = await pushSolunaProgressToCloud(snapshot);
      if (outcome.status === "synced") {
        setCloudSync({
          status: "synced",
          lastSyncedAt: outcome.lastSyncedAt ?? new Date().toISOString(),
        });
      } else if (outcome.status === "offline" || outcome.status === "error") {
        dirtyCloudSyncRef.current = true;
        setCloudSync((prev) => ({
          status: outcome.status,
          lastSyncedAt: prev.lastSyncedAt,
        }));
      } else {
        setCloudSync({ status: "local", lastSyncedAt: null });
      }
    },
    []
  );

  const scheduleDebouncedCloudSync = useCallback(
    (delayMs = CLOUD_SYNC_DEBOUNCE_MS) => {
      dirtyCloudSyncRef.current = true;
      if (!hasCloudSyncCapability()) return;

      if (debouncedCloudTimerRef.current !== null) {
        window.clearTimeout(debouncedCloudTimerRef.current);
      }
      debouncedCloudTimerRef.current = window.setTimeout(() => {
        debouncedCloudTimerRef.current = null;
        void flushCloudSyncNow();
      }, delayMs);
    },
    [flushCloudSyncNow]
  );

  useEffect(() => {
    if (appliedQueryContextRef.current) return;
    appliedQueryContextRef.current = true;

    if (!initialQuery.topic) return;

    const beforeGoal = loadSolunaStore().currentGoal;
    if (beforeGoal !== initialQuery.topic) {
      updateSolunaStore((prev) =>
        prev.currentGoal === initialQuery.topic
          ? prev
          : {
              ...prev,
              currentGoal: initialQuery.topic,
            }
      );
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    }

    const charId = activeCharacterRef.current;
    const profile = CHARACTER_PROFILES[charId];
    const toastTimer = window.setTimeout(() => {
      pushToast({
        title:
          initialQuery.mode === "drill"
            ? `${profile.name} • Mode Drill Siap`
            : `${profile.name} • Konteks Materi Aktif`,
        message:
          initialQuery.mode === "drill"
            ? `Topik "${initialQuery.topic}" sudah terisi di Mode Drill. Klik Mulai Kuis kapan saja.`
            : `Target belajar aktif disetel ke "${initialQuery.topic}".`,
        variant: "info",
      });
    }, 150);

    return () => {
      window.clearTimeout(toastTimer);
    };
  }, [
    initialQuery.topic,
    initialQuery.mode,
    pushToast,
    scheduleDebouncedCloudSync,
  ]);

  const triggerTemporaryExpression = useCallback(
    (expr: ExpressionName, durationMs = 4000, intensity = 0.85) => {
      if (exprTimerRef.current !== null) {
        window.clearTimeout(exprTimerRef.current);
        exprTimerRef.current = null;
      }

      if (expr === "neutral") {
        setActiveExpression({ emotion: "neutral", intensity: 1.0 });
        return;
      }

      setActiveExpression({ emotion: expr, intensity });
      exprTimerRef.current = window.setTimeout(() => {
        setActiveExpression({ emotion: "neutral", intensity: 1.0 });
        exprTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const flashDeltas = useCallback(
    (deltas: Partial<Record<StatKey, number>>) => {
      const hasChange = Object.values(deltas).some(
        (v) => typeof v === "number" && v !== 0
      );
      if (!hasChange) return;

      if (deltaTimerRef.current !== null) {
        window.clearTimeout(deltaTimerRef.current);
      }

      deltaSeqRef.current += 1;
      setDeltaEvent({ id: deltaSeqRef.current, deltas });

      deltaTimerRef.current = window.setTimeout(() => {
        setDeltaEvent(null);
        deltaTimerRef.current = null;
      }, 3700);
    },
    []
  );

  const commitStatUpdate = useCallback(
    (
      charId: CharacterId,
      compute: (progress: CharacterProgress) => StatUpdateResult,
      extraStoreUpdate?: (
        prev: ReturnType<typeof loadSolunaStore>
      ) => Partial<ReturnType<typeof loadSolunaStore>>
    ): StatUpdateResult | null => {
      let captured: StatUpdateResult | null = null;

      updateSolunaStore((prev) => {
        const currentChar = prev.characters[charId];
        const result = compute(currentChar);
        captured = result;
        const extras = extraStoreUpdate ? extraStoreUpdate(prev) : {};
        return {
          ...prev,
          lastActiveAt: new Date().toISOString(),
          ...extras,
          characters: {
            ...prev.characters,
            [charId]: result.next,
          },
        };
      });

      const finalResult = captured as StatUpdateResult | null;
      if (!finalResult) return null;

      dirtyCloudSyncRef.current = true;
      flashDeltas(finalResult.appliedDeltas);

      if (finalResult.newlyUnlockedCasual) {
        const profile = CHARACTER_PROFILES[charId];
        triggerTemporaryExpression("happy", 4500, 0.92);
        triggerGesture("celebrate");
        pushToast({
          title: "Kostum Lv. Max Terbuka!",
          message: profile.unlockCasualMessage,
          variant: "unlock",
        });
        void flushCloudSyncNow();
      }

      return finalResult;
    },
    [
      flashDeltas,
      flushCloudSyncNow,
      pushToast,
      triggerGesture,
      triggerTemporaryExpression,
    ]
  );

  useEffect(() => {
    let cancelled = false;

    const runInitialCloudSyncAndInactivityCheck = async () => {
      const outcome = await pullAndMergeSolunaCloud();
      if (cancelled) return;

      setCloudSync({
        status: outcome.status,
        lastSyncedAt: outcome.lastSyncedAt,
      });

      // Pertahankan ?topic=... dari URL jika hasil merge cloud baru menimpa currentGoal
      if (
        initialQuery.topic &&
        outcome.winner === "cloud" &&
        loadSolunaStore().currentGoal !== initialQuery.topic
      ) {
        updateSolunaStore((prev) => ({
          ...prev,
          currentGoal: initialQuery.topic,
        }));
        scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
      }

      if (inactivityCheckedRef.current) return;
      inactivityCheckedRef.current = true;

      const latest = loadSolunaStore();
      const nowIso = new Date().toISOString();

      if (shouldApplyInactivityDecay(latest.lastActiveAt)) {
        const charId = latest.activeCharacter;
        const profile = CHARACTER_PROFILES[charId];
        const result = commitStatUpdate(charId, applyInactivityDecay, () => ({
          lastActiveAt: nowIso,
        }));
        const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

        recentMoodEventRef.current =
          "Pelajar baru kembali setelah lebih dari 3 hari tidak aktif di Soluna (decay ringan BOND -2, SYNERGY -2).";
        triggerTemporaryExpression("sad", 3200, 0.72);
        pushToast({
          title: `${profile.name} • Selamat Datang Kembali!`,
          message: deltaText
            ? `Sudah lebih dari 3 hari belum latihan bareng (${deltaText}). Yuk mulai sesi fokus ringan hari ini!`
            : "Sudah lebih dari 3 hari belum latihan bareng. Yuk bangun lagi ritme fokus hari ini!",
          variant: "warning",
        });
        scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
      } else {
        // Jangan ubah updatedAt pada kunjungan pasif agar state lokal kosong tidak menang merge
        updateSolunaStore(
          (prev) => ({
            ...prev,
            lastActiveAt: nowIso,
          }),
          { touchUpdatedAt: false }
        );
      }
    };

    const bootTimer = window.setTimeout(() => {
      void runInitialCloudSyncAndInactivityCheck();
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(bootTimer);
    };
  }, [
    commitStatUpdate,
    initialQuery.topic,
    pushToast,
    scheduleDebouncedCloudSync,
    triggerTemporaryExpression,
  ]);

  useEffect(() => {
    const flushIfDirty = () => {
      if (dirtyCloudSyncRef.current || debouncedCloudTimerRef.current !== null) {
        void flushCloudSyncNow({ keepalive: true });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushIfDirty();
      }
    };

    const handlePageHide = () => {
      flushIfDirty();
    };

    const handleOnline = () => {
      if (!hasCloudSyncCapability()) return;
      if (dirtyCloudSyncRef.current || debouncedCloudTimerRef.current !== null) {
        void flushCloudSyncNow();
      } else {
        setCloudSync((prev) => ({
          status: "syncing",
          lastSyncedAt: prev.lastSyncedAt,
        }));
        void pullAndMergeSolunaCloud().then((outcome) => {
          setCloudSync({
            status: outcome.status,
            lastSyncedAt: outcome.lastSyncedAt,
          });
        });
      }
    };

    const handleOffline = () => {
      if (!hasCloudSyncCapability()) return;
      setCloudSync((prev) => ({
        status: "offline",
        lastSyncedAt: prev.lastSyncedAt,
      }));
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [flushCloudSyncNow]);

  const checkAndPenalizeLowEnergyFocus = useCallback(() => {
    if (forcedLowEnergyPenalizedRef.current) return;
    const charId = activeCharacterRef.current;
    const latest = loadSolunaStore();
    const energy = latest.characters[charId].stats.energy;
    if (energy >= LOW_ENERGY_THRESHOLD) return;

    forcedLowEnergyPenalizedRef.current = true;
    const profile = CHARACTER_PROFILES[charId];
    const result = commitStatUpdate(charId, applyForcedLowEnergyFocusPenalty);
    const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

    recentMoodEventRef.current = `Pelajar memaksa memulai Fokus saat ENERGY rendah (${energy}/100) sehingga COMFORT -2.`;
    triggerTemporaryExpression("sad", 3000, 0.8);
    pushToast({
      title: `${profile.name} • Stamina Belajar Rendah`,
      message: `ENERGY saat ini ${energy}/100${deltaText ? ` (${deltaText})` : ""}. Ambil Istirahat 5 menit dulu supaya belajarmu tetap optimal ya.`,
      variant: "warning",
    });
  }, [commitStatUpdate, pushToast, triggerTemporaryExpression]);

  const evaluateAbandonedFocusPenalty = useCallback(
    (curPomodoro: PomodoroState & { endAtMs: number | null }): boolean => {
      if (curPomodoro.mode !== "focus") return false;
      const remaining =
        curPomodoro.isRunning && curPomodoro.endAtMs !== null
          ? Math.max(0, Math.ceil((curPomodoro.endAtMs - Date.now()) / 1000))
          : curPomodoro.timeLeftSeconds;
      const elapsedSeconds = POMODORO_DURATIONS.focus - remaining;
      if (elapsedSeconds < FOCUS_ABANDON_PENALTY_SECONDS) return false;

      const charId = activeCharacterRef.current;
      const profile = CHARACTER_PROFILES[charId];
      const result = commitStatUpdate(charId, applyFocusAbandonedPenalty);
      const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

      recentMoodEventRef.current =
        "Pelajar baru saja membatalkan sesi Fokus Pomodoro di tengah jalan setelah berjalan >= 2 menit (TRUST -2, RESPECT -1).";
      triggerTemporaryExpression("sad", 3500, 0.85);
      pushToast({
        title: `${profile.name} • Sesi Fokus Dibatalkan`,
        message: `Sesi dihentikan di tengah jalan${deltaText ? ` (${deltaText})` : ""}. Tarik napas sebentar, lalu tuntaskan sesi berikutnya ya.`,
        variant: "warning",
      });

      return true;
    },
    [commitStatUpdate, pushToast, triggerTemporaryExpression]
  );

  const abortUnansweredDrill = useCallback(
    (charId: CharacterId, topic: string) => {
      if (drillFinishTimerRef.current !== null) {
        window.clearTimeout(drillFinishTimerRef.current);
        drillFinishTimerRef.current = null;
      }
      consecutiveDrillWrongRef.current = 0;
      drillRef.current = INITIAL_DRILL_STATE;
      setDrill(INITIAL_DRILL_STATE);

      const profile = CHARACTER_PROFILES[charId];
      const result = commitStatUpdate(charId, applyDrillSlipPenalty);
      const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

      recentMoodEventRef.current = `Pelajar menghentikan sesi Mode Drill "${topic}" sebelum menjawab satu soal pun (SYNERGY -1).`;
      triggerTemporaryExpression("surprised", 2500, 0.82);
      pushToast({
        title: `${profile.name} • Mode Drill Dibatalkan`,
        message: `Kuis "${topic}" dihentikan sebelum ada jawaban${deltaText ? ` (${deltaText})` : ""}. Siap ulangi pelan-pelan kapan saja.`,
        variant: "warning",
      });
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    },
    [
      commitStatUpdate,
      pushToast,
      scheduleDebouncedCloudSync,
      triggerTemporaryExpression,
    ]
  );

  const handleAiStudyMoodAdjustment = useCallback(
    (payload: StudyMoodAdjustmentPayload) => {
      const now = Date.now();
      if (now - lastAiMoodAdjustAtRef.current < STUDY_MOOD_COOLDOWN_MS) {
        return;
      }
      lastAiMoodAdjustAtRef.current = now;

      const charId = activeCharacterRef.current;
      const profile = CHARACTER_PROFILES[charId];
      const result = commitStatUpdate(charId, (prog) =>
        applyAiStudyMoodAdjustment(prog, payload.sentiment)
      );
      const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

      if (payload.sentiment === "focused") {
        recentMoodEventRef.current = `Pelajar menjaga sikap belajar yang fokus dan sopan saat Live Voice (${deltaText || "RESPECT +1, COMFORT +1"}).`;
        triggerTemporaryExpression("happy", 3200, 0.85);
        pushToast({
          title: `${profile.name} • Fokus Terjaga!`,
          message: `${payload.reason ? `${payload.reason} ` : "Diskusinya fokus banget! "}${deltaText ? `(${deltaText})` : ""}`.trim(),
          variant: "focus",
        });
      } else {
        recentMoodEventRef.current =
          payload.sentiment === "disrespectful"
            ? `Pelajar sempat berbicara kurang sopan saat Live Voice (${deltaText || "RESPECT -2, COMFORT -1"}).`
            : `Pelajar terus melenceng dari topik belajar saat Live Voice (${deltaText || "RESPECT -2, COMFORT -1"}).`;
        triggerTemporaryExpression("angry", 3800, 0.78);
        pushToast({
          title: `${profile.name} • Yuk Kembali Fokus`,
          message: `${payload.reason ? `${payload.reason} ` : "Yuk balik ke materi dan jaga obrolan tetap nyaman ya. "}${deltaText ? `(${deltaText})` : ""}`.trim(),
          variant: "warning",
        });
      }
    },
    [commitStatUpdate, pushToast, triggerTemporaryExpression]
  );

  const handleAiExpressionChange = useCallback(
    (directive: ExpressionDirective) => {
      triggerTemporaryExpression(
        directive.emotion,
        directive.durationMs,
        directive.intensity
      );
    },
    [triggerTemporaryExpression]
  );

  const handleAiPomodoroCommand = useCallback(
    (action: PomodoroVoiceAction) => {
      const now = Date.now();
      const charId = activeCharacterRef.current;
      const profile = CHARACTER_PROFILES[charId];
      const curPomodoro = pomodoroRef.current;

      if (action === "start") {
        if (!curPomodoro.isRunning && curPomodoro.mode === "focus") {
          checkAndPenalizeLowEnergyFocus();
        }
        setPomodoro((prev) => {
          if (prev.isRunning) return prev;
          const seconds = Math.max(1, prev.timeLeftSeconds);
          return {
            ...prev,
            isRunning: true,
            endAtMs: now + seconds * 1000,
          };
        });
        pushToast({
          title: `${profile.name} • Pomodoro Dimulai`,
          message: "Timer dimulai lewat perintah suara.",
          variant: "info",
        });
      } else if (action === "pause") {
        setPomodoro((prev) =>
          prev.isRunning ? { ...prev, isRunning: false, endAtMs: null } : prev
        );
        pushToast({
          title: `${profile.name} • Pomodoro Dijeda`,
          message: "Timer dijeda lewat perintah suara.",
          variant: "info",
        });
      } else if (action === "reset") {
        const penalized = evaluateAbandonedFocusPenalty(curPomodoro);
        forcedLowEnergyPenalizedRef.current = false;
        focusMinuteAccRef.current = 0;
        focusIntervalAccRef.current = 0;
        breakIntervalAccRef.current = 0;
        setPomodoro((prev) => ({
          ...prev,
          isRunning: false,
          endAtMs: null,
          timeLeftSeconds: POMODORO_DURATIONS[prev.mode],
        }));
        if (!penalized) {
          pushToast({
            title: `${profile.name} • Pomodoro Direset`,
            message: "Waktu timer dikembalikan ke awal.",
            variant: "info",
          });
        }
        if (penalized || dirtyCloudSyncRef.current) {
          void flushCloudSyncNow();
        }
      }
    },
    [
      checkAndPenalizeLowEnergyFocus,
      evaluateAbandonedFocusPenalty,
      flushCloudSyncNow,
      pushToast,
    ]
  );

  const handleSaveStudyMemory = useCallback(
    (memory: StudyMemoryInput) => {
      const charId = activeCharacterRef.current;
      const profile = CHARACTER_PROFILES[charId];

      commitStatUpdate(charId, applyStudyMemoryBonus, (prev) => ({
        studyMemories: addStudyMemory(prev.studyMemories, memory, charId),
      }));

      pushToast({
        title: `${profile.name} • Memori Tersimpan`,
        message: `${memory.topic} (+2 TRUST, +2 SYNERGY)`,
        variant: "info",
      });
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    },
    [commitStatUpdate, pushToast, scheduleDebouncedCloudSync]
  );

  const finalizeDrillSession = useCallback(
    (summary: DrillSummaryPayload) => {
      const currentDrill = drillRef.current;
      if (!currentDrill.active) return;

      if (drillFinishTimerRef.current !== null) {
        window.clearTimeout(drillFinishTimerRef.current);
        drillFinishTimerRef.current = null;
      }

      const charId = activeCharacterRef.current;
      if (currentDrill.answeredCount === 0) {
        abortUnansweredDrill(charId, currentDrill.topic || "Kuis Lisan");
        return;
      }

      const profile = CHARACTER_PROFILES[charId];
      const finalTopic =
        summary.topic.trim() || currentDrill.topic || "Kuis Lisan";

      const mergedPoints = Array.from(
        new Set(
          [...summary.reviewPoints, ...currentDrill.reviewPoints]
            .map((p) => p.trim())
            .filter(Boolean)
        )
      ).slice(0, 5);

      const scoreSummary =
        currentDrill.answeredCount > 0
          ? `Skor ${currentDrill.correctCount}/${currentDrill.answeredCount}. `
          : "";
      const reviewSuffix =
        mergedPoints.length > 0
          ? ` Perlu diulang: ${mergedPoints.join("; ")}.`
          : "";
      const memorySummary = `${scoreSummary}${summary.overallNote.trim()}${reviewSuffix}`.trim();

      commitStatUpdate(charId, applyDrillCompleteBonus, (prev) => ({
        studyMemories: addStudyMemory(
          prev.studyMemories,
          {
            topic: `Drill: ${finalTopic}`,
            summary: memorySummary,
          },
          charId
        ),
        drillHistory: addDrillHistory(prev.drillHistory, {
          topic: finalTopic,
          source: currentDrill.source,
          answeredCount: currentDrill.answeredCount,
          correctCount: currentDrill.correctCount,
          reviewPoints: mergedPoints,
          overallNote: summary.overallNote.trim(),
          character: charId,
        }),
      }));

      const hasGoodScore =
        currentDrill.answeredCount > 0 &&
        currentDrill.correctCount / currentDrill.answeredCount >= 0.6;
      if (hasGoodScore) {
        triggerTemporaryExpression("happy", 4500, 0.9);
        triggerGesture("celebrate");
      } else {
        triggerTemporaryExpression("relaxed", 3500, 0.8);
      }

      consecutiveDrillWrongRef.current = 0;
      drillRef.current = INITIAL_DRILL_STATE;
      setDrill(INITIAL_DRILL_STATE);

      pushToast({
        title: `${profile.name} • Kuis Selesai & Dirangkum`,
        message: `${finalTopic} tersimpan di Memori (+2 SYNERGY, +2 RESPECT).`,
        variant: "focus",
      });
      void flushCloudSyncNow();
    },
    [
      abortUnansweredDrill,
      commitStatUpdate,
      flushCloudSyncNow,
      pushToast,
      triggerGesture,
      triggerTemporaryExpression,
    ]
  );

  const handleDrillAnswer = useCallback(
    (payload: DrillLogAnswerPayload) => {
      const currentDrill = drillRef.current;
      if (!currentDrill.active) return;

      const reviewCandidate =
        payload.needsReview?.trim() ||
        (!payload.isCorrect ? payload.concept.trim() : "");

      const nextPoints = reviewCandidate
        ? Array.from(
            new Set([...currentDrill.reviewPoints, reviewCandidate])
          ).slice(0, 6)
        : currentDrill.reviewPoints;

      const nextDrill: DrillState = {
        ...currentDrill,
        answeredCount: currentDrill.answeredCount + 1,
        correctCount: currentDrill.correctCount + (payload.isCorrect ? 1 : 0),
        reviewPoints: nextPoints,
      };
      drillRef.current = nextDrill;
      setDrill(nextDrill);

      const charId = activeCharacterRef.current;
      if (payload.isCorrect) {
        consecutiveDrillWrongRef.current = 0;
        commitStatUpdate(charId, applyDrillCorrectAnswerBonus);
        triggerTemporaryExpression("happy", 2600, 0.85);
      } else {
        consecutiveDrillWrongRef.current += 1;
        if (consecutiveDrillWrongRef.current >= 2) {
          consecutiveDrillWrongRef.current = 0;
          const profile = CHARACTER_PROFILES[charId];
          const result = commitStatUpdate(charId, applyDrillSlipPenalty);
          const deltaText = formatAppliedDeltaSummary(result?.appliedDeltas);

          recentMoodEventRef.current = `Pelajar salah 2 kali berturut-turut di Mode Drill topik "${currentDrill.topic}" (SYNERGY -1).`;
          triggerTemporaryExpression("surprised", 2500, 0.85);
          pushToast({
            title: `${profile.name} • Yuk Ulas Konsepnya`,
            message: `2 jawaban keliru berturut-turut${deltaText ? ` (${deltaText})` : ""}. Kita pelan-pelan bedah konsep "${payload.concept || currentDrill.topic}" bareng ya.`,
            variant: "warning",
          });
        }
      }
    },
    [commitStatUpdate, pushToast, triggerTemporaryExpression]
  );

  const getLiveStudyContext = useCallback((): LiveStudyContext => {
    const latest = loadSolunaStore();
    const today = getTodayPomodoroStats(latest);
    const charId = activeCharacterRef.current;
    const charProgress = latest.characters[charId];
    return {
      currentGoal: latest.currentGoal || initialQuery.topic,
      todaySessions: today.sessions,
      recentMemories: latest.studyMemories.slice(0, 5),
      activeTopic: initialQuery.topic || undefined,
      initialMode: initialQuery.mode || undefined,
      stats: charProgress.stats,
      recentMoodEvent: recentMoodEventRef.current || undefined,
    };
  }, [initialQuery.topic, initialQuery.mode]);

  const handleSolunaQuotaExceeded = useCallback(
    (payload: QuotaExceeded429Payload) => {
      pendingDrillRef.current = null;
      const normalized = solunaMonetization.applyQuotaExceeded(payload);
      setQuotaExceededInfo(normalized);
      setMonetizationModal("quota");
    },
    []
  );

  const handleSolunaTokenConsumed = useCallback(() => {
    void solunaMonetization.refresh({ force: true, silent: true });
  }, []);

  useEffect(() => {
    const unsubscribe = solunaMonetization.subscribe((snap) => {
      setMonetizationSnap(snap);
    });
    void solunaMonetization.refresh({ force: true, silent: true });
    return () => {
      unsubscribe();
    };
  }, []);

  const geminiLive = useGeminiLive(activeCharacter, {
    onExpressionChange: handleAiExpressionChange,
    onPomodoroCommand: handleAiPomodoroCommand,
    onSaveStudyMemory: handleSaveStudyMemory,
    onDrillAnswer: handleDrillAnswer,
    onDrillSummary: finalizeDrillSession,
    onAdjustStudyMood: handleAiStudyMoodAdjustment,
    onQuotaExceeded: handleSolunaQuotaExceeded,
    onSessionTokenConsumed: handleSolunaTokenConsumed,
    getStudyContext: getLiveStudyContext,
  });

  const ambientAudio = useAmbientAudio({
    isDucking: geminiLive.isSpeaking,
  });

  const voiceStatusRef = useRef<GeminiLiveStatus>(geminiLive.status);
  const visionModeRef = useRef<VisionMode>(geminiLive.visionMode);
  const sendPomodoroEventRef = useRef(geminiLive.sendPomodoroEvent);
  const sendDrillStartRef = useRef(geminiLive.sendDrillStart);
  const sendDrillFinishRef = useRef(geminiLive.sendDrillFinish);
  const startScreenShareRef = useRef(geminiLive.startScreenShare);

  useEffect(() => {
    activeCharacterRef.current = activeCharacter;
    pomodoroRef.current = pomodoro;
    voiceStatusRef.current = geminiLive.status;
    visionModeRef.current = geminiLive.visionMode;
    sendPomodoroEventRef.current = geminiLive.sendPomodoroEvent;
    sendDrillStartRef.current = geminiLive.sendDrillStart;
    sendDrillFinishRef.current = geminiLive.sendDrillFinish;
    startScreenShareRef.current = geminiLive.startScreenShare;
  }, [
    activeCharacter,
    pomodoro,
    geminiLive.status,
    geminiLive.visionMode,
    geminiLive.sendPomodoroEvent,
    geminiLive.sendDrillStart,
    geminiLive.sendDrillFinish,
    geminiLive.startScreenShare,
  ]);

  const executeConnectedDrill = useCallback(
    async (launch: PendingDrillLaunch) => {
      if (voiceStatusRef.current !== "connected") return;

      if (launch.source === "screen" && visionModeRef.current !== "screen") {
        const started = await startScreenShareRef.current();
        if (!started) {
          pushToast({
            title: "Share Screen Dibatalkan",
            message:
              "Pilih layar atau jendela yang ingin diujikan untuk memulai kuis dari layar.",
            variant: "info",
          });
          return;
        }
      }

      consecutiveDrillWrongRef.current = 0;
      const nextDrill: DrillState = {
        active: true,
        finishing: false,
        topic: launch.topic,
        source: launch.source,
        answeredCount: 0,
        correctCount: 0,
        reviewPoints: [],
      };
      drillRef.current = nextDrill;
      setDrill(nextDrill);

      sendDrillStartRef.current({
        topic: launch.topic,
        source: launch.source,
        contextDetail: launch.contextDetail,
      });
    },
    [pushToast]
  );

  useEffect(() => {
    const prev = prevVoiceStatusRef.current;
    prevVoiceStatusRef.current = geminiLive.status;

    if (prev !== "connected" && geminiLive.status === "connected") {
      triggerGesture("wave");

      const pending = pendingDrillRef.current;
      if (pending) {
        pendingDrillRef.current = null;
        void Promise.resolve().then(() => executeConnectedDrill(pending));
      }
    } else if (geminiLive.status === "error") {
      pendingDrillRef.current = null;
    }
  }, [geminiLive.status, executeConnectedDrill, triggerGesture]);

  useEffect(() => {
    if (geminiLive.status === "connected" && geminiLive.isSpeaking) {
      hadVoiceActivityRef.current = true;
    }
  }, [geminiLive.status, geminiLive.isSpeaking]);

  useEffect(() => {
    if (geminiLive.status !== "connected") {
      hadVoiceActivityRef.current = false;
      lastVoiceRewardAtRef.current = 0;
      return;
    }

    lastVoiceRewardAtRef.current = Date.now();
    hadVoiceActivityRef.current = false;

    const intervalId = window.setInterval(() => {
      if (voiceStatusRef.current !== "connected") return;
      const now = Date.now();
      if (now - lastVoiceRewardAtRef.current < LIVE_VOICE_REWARD_COOLDOWN_MS) {
        return;
      }

      const hasVoiceActivity = hadVoiceActivityRef.current;
      const hasVisionActive = visionModeRef.current !== "off";
      if (!hasVoiceActivity && !hasVisionActive) return;

      const charId = activeCharacterRef.current;
      lastVoiceRewardAtRef.current = now;
      hadVoiceActivityRef.current = false;

      if (hasVoiceActivity) {
        commitStatUpdate(charId, (prog) =>
          applyLiveVoiceTick(prog, hasVisionActive)
        );
      } else if (hasVisionActive) {
        commitStatUpdate(charId, applyVisionStudyTick);
      }
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [geminiLive.status, commitStatUpdate]);

  useEffect(() => {
    return () => {
      if (exprTimerRef.current !== null) {
        window.clearTimeout(exprTimerRef.current);
      }
      if (deltaTimerRef.current !== null) {
        window.clearTimeout(deltaTimerRef.current);
      }
      if (drillFinishTimerRef.current !== null) {
        window.clearTimeout(drillFinishTimerRef.current);
      }
      if (debouncedCloudTimerRef.current !== null) {
        window.clearTimeout(debouncedCloudTimerRef.current);
      }
    };
  }, []);

  const handlePomodoroSessionComplete = useCallback(
    (finishedMode: PomodoroMode) => {
      forcedLowEnergyPenalizedRef.current = false;
      const charId = activeCharacterRef.current;
      const profile = CHARACTER_PROFILES[charId];

      if (finishedMode === "focus") {
        const remainingMinuteCredit = focusMinuteAccRef.current >= 30 ? 1 : 0;
        focusMinuteAccRef.current = 0;
        focusIntervalAccRef.current = 0;

        const result = commitStatUpdate(
          charId,
          applyFocusSessionComplete,
          (prev) => ({
            dailyPomodoro: incrementDailyPomodoro(
              prev.dailyPomodoro,
              remainingMinuteCredit
            ),
          })
        );

        const nextSessions = result?.next.completedSessions ?? 1;
        triggerTemporaryExpression("happy", 4000, 0.9);
        triggerGesture("celebrate");

        const messagePool = profile.focusCompleteMessages;
        const message =
          messagePool[(Math.max(1, nextSessions) - 1) % messagePool.length];

        pushToast({
          title: `${profile.name} • Sesi Fokus Selesai!`,
          message,
          variant: "focus",
        });

        if (voiceStatusRef.current === "connected") {
          const maxOutfitName = getOutfitMetadata(charId, "casual").name;
          const unlockNote = result?.newlyUnlockedCasual
            ? ` Apresiasi konsistensi belajar: kostum Lv. Max (${maxOutfitName}) juga baru terbuka!`
            : "";
          const eventPrompt = `[Sistem Soluna] Pelajar baru saja menuntaskan sesi Fokus Pomodoro ke-${nextSessions} dan mencatat peningkatan kebiasaan belajar (BOND +6, TRUST +4, SYNERGY +6, RESPECT +5).${unlockNote} Berikan apresiasi belajar yang hangat, edukatif, dan singkat (2-3 kalimat saja) dalam bahasa Indonesia serta ingatkan manfaat jeda istirahat singkat.`;
          sendPomodoroEventRef.current(eventPrompt);
        }

        setPomodoro({
          mode: "break",
          timeLeftSeconds: POMODORO_DURATIONS.break,
          isRunning: false,
          endAtMs: null,
        });
        void flushCloudSyncNow();
      } else {
        breakIntervalAccRef.current = 0;
        commitStatUpdate(charId, applyBreakSessionComplete);
        triggerTemporaryExpression("relaxed", 4000, 0.85);

        const messagePool = profile.breakCompleteMessages;
        const message =
          messagePool[Math.floor(Date.now() / 1000) % messagePool.length];

        pushToast({
          title: `${profile.name} • Istirahat Selesai`,
          message,
          variant: "break",
        });

        setPomodoro({
          mode: "focus",
          timeLeftSeconds: POMODORO_DURATIONS.focus,
          isRunning: false,
          endAtMs: null,
        });
        void flushCloudSyncNow();
      }
    },
    [
      commitStatUpdate,
      flushCloudSyncNow,
      pushToast,
      triggerGesture,
      triggerTemporaryExpression,
    ]
  );

  useEffect(() => {
    if (!pomodoro.isRunning || pomodoro.endAtMs === null) {
      return;
    }

    const targetEndAtMs = pomodoro.endAtMs;
    const activeMode = pomodoro.mode;
    let lastCheckedAtMs = Date.now();
    let completed = false;

    const timerId = window.setInterval(() => {
      if (completed) return;
      const now = Date.now();
      const deltaSec = Math.max(0, (now - lastCheckedAtMs) / 1000);
      lastCheckedAtMs = now;

      const remainingMs = targetEndAtMs - now;
      const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));

      if (activeMode === "focus") {
        focusMinuteAccRef.current += deltaSec;
        focusIntervalAccRef.current += deltaSec;

        if (focusMinuteAccRef.current >= 60) {
          const wholeMins = Math.floor(focusMinuteAccRef.current / 60);
          focusMinuteAccRef.current -= wholeMins * 60;
          updateSolunaStore((prev) => ({
            ...prev,
            dailyPomodoro: incrementDailyFocusMinute(
              prev.dailyPomodoro,
              wholeMins
            ),
          }));
        }

        if (focusIntervalAccRef.current >= FOCUS_LIVE_TICK_SECONDS) {
          focusIntervalAccRef.current -= FOCUS_LIVE_TICK_SECONDS;
          commitStatUpdate(activeCharacterRef.current, applyFocusIntervalTick);
        }
      } else {
        breakIntervalAccRef.current += deltaSec;
        if (breakIntervalAccRef.current >= BREAK_LIVE_TICK_SECONDS) {
          breakIntervalAccRef.current -= BREAK_LIVE_TICK_SECONDS;
          commitStatUpdate(activeCharacterRef.current, applyBreakIntervalTick);
        }
      }

      if (remainingSec <= 0) {
        completed = true;
        window.clearInterval(timerId);
        handlePomodoroSessionComplete(activeMode);
        return;
      }

      setPomodoro((prev) =>
        prev.timeLeftSeconds === remainingSec
          ? prev
          : { ...prev, timeLeftSeconds: remainingSec }
      );
    }, 250);

    return () => {
      window.clearInterval(timerId);
    };
  }, [
    pomodoro.isRunning,
    pomodoro.endAtMs,
    pomodoro.mode,
    commitStatUpdate,
    handlePomodoroSessionComplete,
  ]);

  const handleSelectCharacter = useCallback(
    (character: CharacterId) => {
      const prevCharId = activeCharacterRef.current;
      const activeDrill = drillRef.current;
      if (activeDrill.active && activeDrill.answeredCount === 0) {
        abortUnansweredDrill(prevCharId, activeDrill.topic || "Kuis Lisan");
      } else {
        if (drillFinishTimerRef.current !== null) {
          window.clearTimeout(drillFinishTimerRef.current);
          drillFinishTimerRef.current = null;
        }
        consecutiveDrillWrongRef.current = 0;
        drillRef.current = INITIAL_DRILL_STATE;
        setDrill(INITIAL_DRILL_STATE);
      }

      forcedLowEnergyPenalizedRef.current = false;
      recentMoodEventRef.current = "";
      pendingDrillRef.current = null;
      updateSolunaStore((prev) => ({
        ...prev,
        activeCharacter: character,
      }));
      setDeltaEvent(null);
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    },
    [abortUnansweredDrill, scheduleDebouncedCloudSync]
  );

  const handleSelectOutfit = useCallback(
    (outfit: OutfitId) => {
      let changed = false;
      updateSolunaStore((prev) => {
        const charId = prev.activeCharacter;
        const progress = prev.characters[charId];
        if (!isOutfitUnlocked(progress, outfit) || progress.selectedOutfit === outfit) {
          return prev;
        }
        changed = true;
        return {
          ...prev,
          characters: {
            ...prev.characters,
            [charId]: {
              ...progress,
              selectedOutfit: outfit,
            },
          },
        };
      });
      if (changed) {
        scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
      }
    },
    [scheduleDebouncedCloudSync]
  );

  const handleTogglePomodoroRun = useCallback(() => {
    const now = Date.now();
    const curPomodoro = pomodoroRef.current;
    if (!curPomodoro.isRunning && curPomodoro.mode === "focus") {
      checkAndPenalizeLowEnergyFocus();
    }
    setPomodoro((prev) => {
      const nextRunning = !prev.isRunning;
      const seconds = Math.max(1, prev.timeLeftSeconds);
      return {
        ...prev,
        isRunning: nextRunning,
        endAtMs: nextRunning ? now + seconds * 1000 : null,
      };
    });
  }, [checkAndPenalizeLowEnergyFocus]);

  const handleResetPomodoro = useCallback(() => {
    const curPomodoro = pomodoroRef.current;
    const penalized = evaluateAbandonedFocusPenalty(curPomodoro);
    if (penalized && voiceStatusRef.current === "connected") {
      sendPomodoroEventRef.current(
        "[Sistem Soluna] Pelajar baru saja mereset dan membatalkan sesi Fokus Pomodoro di tengah jalan (TRUST -2, RESPECT -1). Tanggapi singkat (1-2 kalimat) dengan ramah namun mengingatkan pentingnya menuntaskan komitmen fokus."
      );
    }
    forcedLowEnergyPenalizedRef.current = false;
    focusMinuteAccRef.current = 0;
    focusIntervalAccRef.current = 0;
    breakIntervalAccRef.current = 0;
    setPomodoro((prev) => ({
      ...prev,
      isRunning: false,
      endAtMs: null,
      timeLeftSeconds: POMODORO_DURATIONS[prev.mode],
    }));
    if (penalized || dirtyCloudSyncRef.current) {
      void flushCloudSyncNow();
    }
  }, [evaluateAbandonedFocusPenalty, flushCloudSyncNow]);

  const handleSwitchPomodoroMode = useCallback((mode: PomodoroMode) => {
    forcedLowEnergyPenalizedRef.current = false;
    focusMinuteAccRef.current = 0;
    focusIntervalAccRef.current = 0;
    breakIntervalAccRef.current = 0;
    setPomodoro({
      mode,
      isRunning: false,
      endAtMs: null,
      timeLeftSeconds: POMODORO_DURATIONS[mode],
    });
  }, []);

  const handleQuickStartBreak = useCallback(() => {
    const now = Date.now();
    forcedLowEnergyPenalizedRef.current = false;
    breakIntervalAccRef.current = 0;
    const duration = POMODORO_DURATIONS.break;
    setPomodoro({
      mode: "break",
      timeLeftSeconds: duration,
      isRunning: true,
      endAtMs: now + duration * 1000,
    });
  }, []);

  const handleToggleVoiceConnect = useCallback(() => {
    if (geminiLive.status === "connected") {
      pendingDrillRef.current = null;
      const activeDrill = drillRef.current;
      if (activeDrill.active && activeDrill.answeredCount === 0) {
        abortUnansweredDrill(
          activeCharacterRef.current,
          activeDrill.topic || "Kuis Lisan"
        );
      } else {
        if (drillFinishTimerRef.current !== null) {
          window.clearTimeout(drillFinishTimerRef.current);
          drillFinishTimerRef.current = null;
        }
        if (activeDrill.active) {
          consecutiveDrillWrongRef.current = 0;
          drillRef.current = INITIAL_DRILL_STATE;
          setDrill(INITIAL_DRILL_STATE);
        }
      }
      geminiLive.disconnect();
    } else if (geminiLive.status !== "connecting") {
      void geminiLive.connect();
    }
  }, [abortUnansweredDrill, geminiLive]);

  const handleStartDrill = useCallback(
    (launch: PendingDrillLaunch) => {
      if (voiceStatusRef.current === "connected") {
        void executeConnectedDrill(launch);
        return;
      }

      pendingDrillRef.current = launch;
      if (voiceStatusRef.current !== "connecting") {
        void geminiLive.connect();
      }
    },
    [executeConnectedDrill, geminiLive]
  );

  const handleFinishDrill = useCallback(() => {
    const currentDrill = drillRef.current;
    if (!currentDrill.active || currentDrill.finishing) return;

    if (currentDrill.answeredCount === 0) {
      const topicName = currentDrill.topic || "Kuis Lisan";
      abortUnansweredDrill(activeCharacterRef.current, topicName);
      if (voiceStatusRef.current === "connected") {
        sendPomodoroEventRef.current(
          `[Sistem Soluna] Pelajar membatalkan Mode Drill "${topicName}" sebelum menjawab soal pertama (SYNERGY -1). Tanggapi singkat (1 kalimat) dengan ekspresi terkejut lembut lalu tetap menyemangati.`
        );
      }
      return;
    }

    const finishingDrill: DrillState = {
      ...currentDrill,
      finishing: true,
    };
    drillRef.current = finishingDrill;
    setDrill(finishingDrill);

    const sent = sendDrillFinishRef.current({
      topic: currentDrill.topic,
      answeredCount: currentDrill.answeredCount,
      correctCount: currentDrill.correctCount,
      reviewPoints: currentDrill.reviewPoints,
    });

    const fallbackSummary: DrillSummaryPayload = {
      topic: currentDrill.topic,
      reviewPoints: currentDrill.reviewPoints,
      overallNote: `Menyelesaikan ${currentDrill.answeredCount} pertanyaan dengan ${currentDrill.correctCount} jawaban benar.`,
    };

    if (!sent) {
      finalizeDrillSession(fallbackSummary);
      return;
    }

    if (drillFinishTimerRef.current !== null) {
      window.clearTimeout(drillFinishTimerRef.current);
    }
    drillFinishTimerRef.current = window.setTimeout(() => {
      drillFinishTimerRef.current = null;
      finalizeDrillSession(fallbackSummary);
    }, DRILL_FINISH_FALLBACK_MS);
  }, [abortUnansweredDrill, finalizeDrillSession]);

  const handleToggleScreenShare = useCallback(() => {
    if (geminiLive.status !== "connected") return;
    if (geminiLive.visionMode === "screen") {
      geminiLive.stopVision();
    } else {
      void geminiLive.startScreenShare();
    }
  }, [geminiLive]);

  const handleToggleCamera = useCallback(() => {
    if (geminiLive.status !== "connected") return;
    if (geminiLive.visionMode === "camera") {
      geminiLive.stopVision();
    } else {
      void geminiLive.startCamera();
    }
  }, [geminiLive]);

  const handleSelectAmbienceTheme = useCallback(
    (theme: StudyAmbienceTheme) => {
      updateSolunaStore((prev) => ({
        ...prev,
        ambienceTheme: theme,
      }));
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    },
    [scheduleDebouncedCloudSync]
  );

  const handleToggleLiteMode = useCallback(() => {
    let nextLite = false;
    updateSolunaStore(
      (prev) => {
        nextLite = !prev.liteMode;
        return {
          ...prev,
          liteMode: nextLite,
        };
      },
      { touchUpdatedAt: false }
    );
    pushToast({
      title: nextLite ? "Mode Ringan Aktif" : "Mode 3D Standar Aktif",
      message: nextLite
        ? "Resolusi 1x tanpa partikel latar agar lebih ringan di perangkatmu."
        : "Kualitas grafis penuh dan efek latar kembali aktif.",
      variant: "info",
    });
  }, [pushToast]);

  const handleAutoEnableLiteMode = useCallback(
    (avgFps: number) => {
      updateSolunaStore(
        (prev) => (prev.liteMode ? prev : { ...prev, liteMode: true }),
        { touchUpdatedAt: false }
      );
      pushToast({
        title: "Mode Ringan Diaktifkan Otomatis",
        message: `Frame rate turun ke ~${Math.max(1, avgFps)} FPS. Grafis diturunkan sementara biar tetap lancar.`,
        variant: "info",
      });
    },
    [pushToast]
  );

  const handleOpenTextTutor = useCallback(() => {
    pendingDrillRef.current = null;
    if (dirtyCloudSyncRef.current || debouncedCloudTimerRef.current !== null) {
      void flushCloudSyncNow({ keepalive: true });
    }
    geminiLive.disconnect();
    const rnWebView =
      typeof window !== "undefined"
        ? (
            window as Window & {
              ReactNativeWebView?: { postMessage?: (message: string) => void };
            }
          ).ReactNativeWebView
        : undefined;
    if (typeof rnWebView?.postMessage === "function") {
      rnWebView.postMessage("SOLUNA_OPEN_TUTOR");
      return;
    }
    window.location.href = "/app#tutor";
  }, [flushCloudSyncNow, geminiLive]);

  const handleUpdateGoal = useCallback(
    (goal: string) => {
      updateSolunaStore((prev) => ({
        ...prev,
        currentGoal: goal,
      }));
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
      pushToast({
        title: goal ? "Target Belajar Diperbarui" : "Target Belajar Dihapus",
        message: goal || "Kamu bisa pasang target baru kapan saja.",
        variant: "info",
      });
    },
    [pushToast, scheduleDebouncedCloudSync]
  );

  const handleDeleteMemory = useCallback(
    (id: string) => {
      updateSolunaStore((prev) => ({
        ...prev,
        studyMemories: removeStudyMemory(prev.studyMemories, id),
      }));
      scheduleDebouncedCloudSync(CLOUD_SYNC_DEBOUNCE_MS);
    },
    [scheduleDebouncedCloudSync]
  );

  const handleBackToEkoPuncak = useCallback(() => {
    pendingDrillRef.current = null;
    if (dirtyCloudSyncRef.current || debouncedCloudTimerRef.current !== null) {
      void flushCloudSyncNow({ keepalive: true });
    }
    geminiLive.disconnect();
    const hasRnBridge =
      typeof window !== "undefined" &&
      typeof (
        window as Window & {
          ReactNativeWebView?: { postMessage?: (message: string) => void };
        }
      ).ReactNativeWebView?.postMessage === "function";
    if (!hasRnBridge) {
      window.location.href = "/app#dashboard";
    }
  }, [flushCloudSyncNow, geminiLive]);

  const todayStats = getTodayPomodoroStats(store);
  const initialOpenPanel = initialQuery.mode === "drill" ? "drill" : null;

  const solunaQuotaPill = useMemo(() => {
    if (!monetizationSnap.authenticated || !monetizationSnap.status) return null;
    return formatQuotaPill(monetizationSnap.status, "soluna");
  }, [monetizationSnap.authenticated, monetizationSnap.status]);

  const canInteractWithQuotaPill = useMemo(() => {
    const st = monetizationSnap.status;
    if (!st || !solunaQuotaPill || !solunaQuotaPill.visible) return false;
    if (st.effectiveTier === "free" && st.pricing.proPaywallEnabled !== false) {
      return true;
    }
    if (st.effectiveTier === "school_partner" && solunaQuotaPill.isExhausted) {
      return true;
    }
    return false;
  }, [monetizationSnap.status, solunaQuotaPill]);

  const handleQuotaPillClick = useCallback(() => {
    const st = monetizationSnap.status;
    if (!st || !solunaQuotaPill) return;
    void solunaMonetization.refreshIfPastReset();
    if (solunaQuotaPill.isExhausted) {
      const payload: QuotaExceeded429Payload = {
        ok: false,
        code: "AI_QUOTA_EXCEEDED",
        effectiveTier: st.effectiveTier,
        feature: "soluna",
        used: solunaQuotaPill.used,
        baseLimit: solunaQuotaPill.baseLimit ?? 0,
        bonus: solunaQuotaPill.bonus,
        remaining: 0,
        resetAtWib: st.quotas.resetAtWib,
        rewardedAllowed: st.adsPolicy.rewardedEnabled,
        adsEnabledAndroid: st.adsPolicy.adsEnabledAndroid,
      };
      setQuotaExceededInfo(normalizeQuotaExceededPayload(payload, st));
      setMonetizationModal("quota");
      return;
    }
    if (st.effectiveTier === "free" && st.pricing.proPaywallEnabled !== false) {
      setMonetizationModal("pro");
    }
  }, [monetizationSnap.status, solunaQuotaPill]);

  return (
    <main className="soluna-root relative h-dvh w-screen overflow-hidden bg-[#050814] text-slate-100">
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#050814] text-xs text-slate-400">
            Menyiapkan ruang belajar 3D...
          </div>
        }
      >
        <VrmStage
          character={activeCharacter}
          outfit={activeOutfit}
          ambienceTheme={store.ambienceTheme}
          liteMode={store.liteMode}
          energy={activeProgress.stats.energy}
          voiceStatus={geminiLive.status}
          isVoiceSpeaking={geminiLive.isSpeaking}
          expression={activeExpression.emotion}
          expressionIntensity={activeExpression.intensity}
          gestureCueRef={gestureCueRef}
          mouthLevelRef={geminiLive.mouthLevelRef}
          isSpeakingRef={geminiLive.isSpeakingRef}
          onAutoEnableLiteMode={handleAutoEnableLiteMode}
          onOpenTextTutor={handleOpenTextTutor}
        />
      </Suspense>

      <PomodoroWidget
        activeCharacter={activeCharacter}
        onSelectCharacter={handleSelectCharacter}
        pomodoro={pomodoro}
        onToggleRun={handleTogglePomodoroRun}
        onReset={handleResetPomodoro}
        onSwitchMode={handleSwitchPomodoroMode}
        onBackToEkoPuncak={handleBackToEkoPuncak}
        quotaPill={solunaQuotaPill}
        quotaInteractive={canInteractWithQuotaPill}
        onQuotaPillClick={handleQuotaPillClick}
      />

      {drill.active && (
        <div className="soluna-mobile-below-chip pointer-events-none fixed top-[156px] right-0 left-0 z-30 flex justify-center px-3 sm:top-[66px]">
          <div className="animate-panel-in pointer-events-auto flex max-w-lg flex-col gap-1.5 rounded-2xl border border-white/10 bg-slate-950/75 px-3.5 py-2 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                <GraduationCap
                  className={`h-3.5 w-3.5 shrink-0 ${CHARACTER_PROFILES[activeCharacter].accentTextClass}`}
                />
                <span className="max-w-[170px] truncate text-xs font-semibold text-slate-100 sm:max-w-[220px]">
                  {drill.topic}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-200 tabular-nums">
                  {drill.correctCount}/{drill.answeredCount} Benar
                </span>
              </div>

              <button
                type="button"
                disabled={drill.finishing}
                onClick={handleFinishDrill}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-wait disabled:opacity-70 ${CHARACTER_PROFILES[activeCharacter].accentButtonClass}`}
              >
                {drill.finishing ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Merangkum...</span>
                  </>
                ) : (
                  <span>Selesai &amp; Rangkum</span>
                )}
              </button>
            </div>

            {drill.reviewPoints.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-1 text-[10px] text-amber-200/90">
                <span className="font-medium text-slate-400">Review:</span>
                {drill.reviewPoints.slice(-2).map((point) => (
                  <span
                    key={point}
                    className="max-w-[200px] truncate rounded-full border border-amber-400/25 bg-amber-500/12 px-2 py-0.5"
                  >
                    {point}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <StatsHud
        character={activeCharacter}
        progress={{ ...activeProgress, selectedOutfit: activeOutfit }}
        deltaEvent={deltaEvent}
        todaySessions={todayStats.sessions}
        todayFocusMinutes={todayStats.focusMinutes}
        pomodoro={pomodoro}
        voiceStatus={geminiLive.status}
        isVoiceSpeaking={geminiLive.isSpeaking}
        isVoiceMuted={geminiLive.isMuted}
        visionMode={geminiLive.visionMode}
        expression={activeExpression.emotion}
        syncStatus={cloudSync.status}
        lastSyncedAt={cloudSync.lastSyncedAt}
        onQuickStartBreak={handleQuickStartBreak}
      />

      <ControlDock
        character={activeCharacter}
        progress={{ ...activeProgress, selectedOutfit: activeOutfit }}
        voiceStatus={geminiLive.status}
        voiceError={geminiLive.error}
        isVoiceMuted={geminiLive.isMuted}
        isVoiceSpeaking={geminiLive.isSpeaking}
        visionMode={geminiLive.visionMode}
        visionError={geminiLive.visionError}
        ambienceTheme={store.ambienceTheme}
        liteMode={store.liteMode}
        ambientPlaying={ambientAudio.isPlaying}
        ambientPreset={ambientAudio.preset}
        ambientVolume={ambientAudio.volume}
        ambientAutoDucking={ambientAudio.isAutoDucking}
        currentGoal={store.currentGoal}
        todaySessions={todayStats.sessions}
        studyMemories={store.studyMemories}
        drill={drill}
        drillHistory={store.drillHistory}
        initialOpenPanel={initialOpenPanel}
        initialDrillTopic={initialQuery.topic}
        activeTopicContext={initialQuery.topic}
        onSelectOutfit={handleSelectOutfit}
        onToggleVoiceConnect={handleToggleVoiceConnect}
        onToggleVoiceMute={geminiLive.toggleMute}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleCamera={handleToggleCamera}
        onSelectAmbienceTheme={handleSelectAmbienceTheme}
        onToggleLiteMode={handleToggleLiteMode}
        onToggleAmbientPlay={ambientAudio.togglePlay}
        onSelectAmbientPreset={ambientAudio.setPreset}
        onChangeAmbientVolume={ambientAudio.setVolume}
        onUpdateGoal={handleUpdateGoal}
        onDeleteMemory={handleDeleteMemory}
        onStartDrill={handleStartDrill}
        onFinishDrill={handleFinishDrill}
      />

      {geminiLive.visionMode !== "off" && geminiLive.visionStream && (
        <VisionPreviewPiP
          mode={geminiLive.visionMode}
          stream={geminiLive.visionStream}
          onStop={geminiLive.stopVision}
        />
      )}

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="soluna-mobile-below-chip pointer-events-none fixed top-[156px] right-3 z-40 flex w-[calc(100vw-24px)] max-w-xs flex-col gap-2 sm:top-20 md:top-16 md:right-4"
        >
          {toasts.map((toast) => {
            const borderClass =
              toast.variant === "unlock"
                ? "border-amber-400/45 bg-amber-950/75"
                : toast.variant === "warning"
                  ? "border-rose-400/40 bg-rose-950/75"
                  : toast.variant === "focus"
                    ? "border-sky-400/40 bg-slate-950/82"
                    : toast.variant === "break"
                      ? "border-emerald-400/40 bg-slate-950/82"
                      : "border-white/12 bg-slate-950/82";

            return (
              <div
                key={toast.id}
                className={`animate-panel-in pointer-events-auto flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs shadow-2xl backdrop-blur-xl ${borderClass}`}
              >
                <div className="mt-0.5 shrink-0">
                  {toast.variant === "unlock" ? (
                    <Sparkles className="h-4 w-4 text-amber-300" />
                  ) : toast.variant === "warning" ? (
                    <AlertTriangle className="h-4 w-4 text-rose-300" />
                  ) : toast.variant === "focus" || toast.variant === "break" ? (
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        toast.variant === "focus"
                          ? "text-sky-300"
                          : "text-emerald-300"
                      }`}
                    />
                  ) : (
                    <Info className="h-4 w-4 text-slate-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-100">{toast.title}</p>
                  <p className="mt-0.5 leading-relaxed text-slate-300">
                    {toast.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Tutup notifikasi"
                  className="cursor-pointer rounded-md p-0.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
      <SolunaMonetizationModals
        mode={monetizationModal}
        quotaInfo={quotaExceededInfo}
        status={monetizationSnap.status}
        onClose={() => setMonetizationModal("none")}
        onOpenPro={() => setMonetizationModal("pro")}
      />
    </main>
  );
}
