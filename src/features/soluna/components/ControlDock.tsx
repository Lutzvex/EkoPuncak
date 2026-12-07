import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AudioLines,
  BookOpen,
  Camera,
  CameraOff,
  Check,
  CloudRain,
  Gauge,
  GraduationCap,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  Moon,
  Music,
  Pause,
  PhoneOff,
  Play,
  Radio,
  Shirt,
  Sun,
  Sunset,
  Target,
  Trash2,
  Unlock,
  Volume2,
  Waves,
  X,
} from "lucide-react";
import {
  AMBIENCE_THEME_OPTIONS,
  AMBIENT_PRESET_OPTIONS,
  AmbientSoundPreset,
  CHARACTER_PROFILES,
  CharacterId,
  CharacterProgress,
  DrillHistoryItem,
  DrillSource,
  DrillState,
  OutfitId,
  StudyAmbienceTheme,
  StudyMemoryItem,
  getOutfitMetadata,
} from "../types/soluna";
import {
  MAX_STUDY_MEMORIES,
  getCasualUnlockProgress,
  isOutfitUnlocked,
} from "../lib/storage";
import type { GeminiLiveStatus, VisionMode } from "../hooks/useGeminiLive";

export type ControlDockPanel = "ambience" | "memory" | "drill" | "outfit" | null;

export interface ControlDockProps {
  character: CharacterId;
  progress: CharacterProgress;
  voiceStatus: GeminiLiveStatus;
  voiceError: string | null;
  isVoiceMuted: boolean;
  isVoiceSpeaking: boolean;
  visionMode: VisionMode;
  visionError: string | null;
  ambienceTheme: StudyAmbienceTheme;
  liteMode: boolean;
  ambientPlaying: boolean;
  ambientPreset: AmbientSoundPreset;
  ambientVolume: number;
  ambientAutoDucking: boolean;
  currentGoal: string;
  todaySessions: number;
  studyMemories: StudyMemoryItem[];
  drill: DrillState;
  drillHistory: DrillHistoryItem[];
  initialOpenPanel?: ControlDockPanel;
  initialDrillTopic?: string;
  activeTopicContext?: string;
  onSelectOutfit: (outfit: OutfitId) => void;
  onToggleVoiceConnect: () => void;
  onToggleVoiceMute: () => void;
  onToggleScreenShare: () => void;
  onToggleCamera: () => void;
  onSelectAmbienceTheme: (theme: StudyAmbienceTheme) => void;
  onToggleLiteMode: () => void;
  onToggleAmbientPlay: () => void;
  onSelectAmbientPreset: (preset: AmbientSoundPreset) => void;
  onChangeAmbientVolume: (volume: number) => void;
  onUpdateGoal: (goal: string) => void;
  onDeleteMemory: (id: string) => void;
  onStartDrill: (params: {
    topic: string;
    source: DrillSource;
    contextDetail?: string;
  }) => void;
  onFinishDrill: () => void;
}

function formatMemoryDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ControlDock({
  character,
  progress,
  voiceStatus,
  voiceError,
  isVoiceMuted,
  isVoiceSpeaking,
  visionMode,
  visionError,
  ambienceTheme,
  liteMode,
  ambientPlaying,
  ambientPreset,
  ambientVolume,
  ambientAutoDucking,
  currentGoal,
  todaySessions,
  studyMemories,
  drill,
  drillHistory,
  initialOpenPanel = null,
  initialDrillTopic = "",
  activeTopicContext = "",
  onSelectOutfit,
  onToggleVoiceConnect,
  onToggleVoiceMute,
  onToggleScreenShare,
  onToggleCamera,
  onSelectAmbienceTheme,
  onToggleLiteMode,
  onToggleAmbientPlay,
  onSelectAmbientPreset,
  onChangeAmbientVolume,
  onUpdateGoal,
  onDeleteMemory,
  onStartDrill,
  onFinishDrill,
}: ControlDockProps) {
  const [openPanel, setOpenPanel] = useState<ControlDockPanel>(initialOpenPanel);
  const [goalDraft, setGoalDraft] = useState<string | null>(null);
  const [drillTopicInput, setDrillTopicInput] = useState<string>(
    initialDrillTopic.trim().slice(0, 120)
  );
  const dockRootRef = useRef<HTMLDivElement | null>(null);

  const profile = CHARACTER_PROFILES[character];
  const currentOutfitMeta = getOutfitMetadata(character, progress.selectedOutfit);
  const unlockInfo = getCasualUnlockProgress(progress);

  useEffect(() => {
    if (!openPanel) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        dockRootRef.current &&
        !dockRootRef.current.contains(event.target as Node)
      ) {
        setOpenPanel(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPanel(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openPanel]);

  const togglePanel = (panel: Exclude<ControlDockPanel, null>) => {
    setGoalDraft(null);
    setOpenPanel((current) => (current === panel ? null : panel));
  };

  const handleGoalSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextValue = (goalDraft ?? currentGoal).trim();
    onUpdateGoal(nextValue);
    setGoalDraft(null);
  };

  const handleLaunchDrill = (params: {
    topic: string;
    source: DrillSource;
    contextDetail?: string;
  }) => {
    const cleanTopic = params.topic.trim();
    if (!cleanTopic) return;
    onStartDrill({ ...params, topic: cleanTopic });
    setDrillTopicInput("");
    setOpenPanel(null);
  };

  const handleCustomDrillSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleLaunchDrill({
      topic: drillTopicInput,
      source: activeTopicContext && drillTopicInput.trim() === activeTopicContext.trim()
        ? "memory"
        : "custom",
      contextDetail:
        activeTopicContext && drillTopicInput.trim() === activeTopicContext.trim()
          ? `Bab Ekonomi SMA EkoPuncak: ${activeTopicContext.trim()}`
          : undefined,
    });
  };

  const isVoiceConnected = voiceStatus === "connected";
  const isVoiceConnecting = voiceStatus === "connecting";
  const isVoiceError = voiceStatus === "error";
  const displayedGoalValue = goalDraft ?? currentGoal;

  return (
    <div className="pointer-events-none fixed right-0 bottom-3.5 left-0 z-30 flex flex-col items-center px-3 md:bottom-5">
      <div
        ref={dockRootRef}
        className="flex max-w-full flex-col items-center"
      >
        {isVoiceConnected && visionError && (
          <div
            role="alert"
            className="animate-panel-in pointer-events-auto mb-2.5 flex w-full max-w-sm items-center gap-2 rounded-2xl border border-amber-400/30 bg-slate-950/80 px-3.5 py-2 text-xs text-amber-100 shadow-2xl backdrop-blur-xl"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
            <p className="min-w-0 flex-1">{visionError}</p>
          </div>
        )}

        {isVoiceError && voiceError && (
          <div
            role="alert"
            className="animate-panel-in pointer-events-auto mb-2.5 flex w-full max-w-sm items-center gap-2 rounded-2xl border border-rose-400/35 bg-slate-950/85 px-3.5 py-2 text-xs text-rose-100 shadow-2xl backdrop-blur-xl"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
            <p className="min-w-0 flex-1 truncate sm:whitespace-normal">
              {voiceError}
            </p>
            <button
              type="button"
              onClick={onToggleVoiceConnect}
              className="shrink-0 cursor-pointer rounded-lg bg-rose-500/25 px-2.5 py-1 text-[11px] font-semibold text-rose-100 transition hover:bg-rose-500/40"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {openPanel && (
          <div className="animate-panel-in pointer-events-auto mb-3 w-[min(92vw,400px)] rounded-2xl border border-white/10 bg-slate-950/75 p-4 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between border-b border-white/8 pb-2.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-100">
                {openPanel === "ambience" && "Suasana Ruang & Lo-Fi"}
                {openPanel === "memory" && "Memori & Target Belajar"}
                {openPanel === "drill" && "Mode Drill & Kuis Lisan"}
                {openPanel === "outfit" && `Kostum • ${profile.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setOpenPanel(null)}
                aria-label="Tutup panel"
                className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {openPanel === "ambience" && (
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-[11px] font-medium text-slate-400">
                    Tema Ruang Belajar
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {AMBIENCE_THEME_OPTIONS.map((opt) => {
                      const selected = ambienceTheme === opt.id;
                      const Icon =
                        opt.id === "morning"
                          ? Sun
                          : opt.id === "sunset"
                            ? Sunset
                            : Moon;
                      const activeClasses =
                        opt.id === "morning"
                          ? "border-amber-300/55 bg-amber-400/18 text-amber-100"
                          : opt.id === "sunset"
                            ? "border-orange-400/55 bg-orange-500/18 text-orange-100"
                            : profile.accentPillActiveClass +
                              " border-transparent";

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSelectAmbienceTheme(opt.id)}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition ${
                            selected
                              ? activeClasses
                              : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span className="text-xs font-semibold">
                            {opt.shortLabel}
                          </span>
                          <span className="text-[10px] opacity-75">
                            {opt.label.split(" ")[1]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onToggleAmbientPlay}
                        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                          ambientPlaying
                            ? profile.accentButtonClass
                            : "bg-white/10 text-slate-100 hover:bg-white/18"
                        }`}
                      >
                        {ambientPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Jeda</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Putar</span>
                          </>
                        )}
                      </button>

                      {ambientAutoDucking && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-200">
                          <AudioLines className="h-3 w-3 animate-pulse" />
                          Auto-Duck
                        </span>
                      )}
                    </div>

                    <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                      {Math.round(ambientVolume * 100)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {AMBIENT_PRESET_OPTIONS.map((item) => {
                      const active = ambientPreset === item.id;
                      const PresetIcon =
                        item.id === "lofi"
                          ? Music
                          : item.id === "rain"
                            ? CloudRain
                            : Waves;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectAmbientPreset(item.id)}
                          title={item.description}
                          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                            active
                              ? profile.accentPillActiveClass +
                                " border-transparent"
                              : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/20 hover:text-white"
                          }`}
                        >
                          <PresetIcon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center gap-2.5">
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(ambientVolume * 100)}
                      onChange={(e) =>
                        onChangeAmbientVolume(Number(e.target.value) / 100)
                      }
                      aria-label="Volume audio ambient"
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sky-400"
                    />
                  </div>
                </div>

                {/* Mode Ringan 3D (Hemat GPU & Baterai untuk perangkat spesifikasi rendah) */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Gauge
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        liteMode ? "text-emerald-300" : "text-slate-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-100">
                          Mode Ringan
                        </span>
                        {liteMode && (
                          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-200">
                            Aktif
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] leading-snug text-slate-400">
                        Resolusi 1x &amp; matikan partikel bokeh agar lancar di HP/laptop hemat daya.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={liteMode}
                    aria-label="Aktifkan Mode Ringan 3D"
                    onClick={onToggleLiteMode}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition ${
                      liteMode
                        ? "border-emerald-400/50 bg-emerald-500/35"
                        : "border-white/15 bg-white/10"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        liteMode ? "translate-x-5.5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {openPanel === "memory" && (
              <div className="space-y-3.5">
                <form onSubmit={handleGoalSubmit} className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <label
                      htmlFor="soluna-study-goal"
                      className="flex items-center gap-1.5 font-medium text-slate-300"
                    >
                      <Target
                        className={`h-3.5 w-3.5 ${profile.accentTextClass}`}
                      />
                      Target Belajar Aktif
                    </label>
                    <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] text-slate-300 tabular-nums">
                      Hari ini: {todaySessions} sesi
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="soluna-study-goal"
                      type="text"
                      maxLength={160}
                      value={displayedGoalValue}
                      onChange={(e) => setGoalDraft(e.target.value)}
                      placeholder="Contoh: Kuasai Bab Inflasi & Kebijakan Moneter"
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-white/30"
                    />
                    <button
                      type="submit"
                      className={`shrink-0 cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition ${profile.accentButtonClass}`}
                    >
                      Simpan
                    </button>
                  </div>
                </form>

                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-300">
                      Catatan Tersimpan
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {studyMemories.length}/{MAX_STUDY_MEMORIES}
                    </span>
                  </div>

                  {studyMemories.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-3.5 text-center text-[11px] leading-relaxed text-slate-400">
                      Ceritakan materi atau tugasmu saat Live Voice aktif —{" "}
                      <strong className="text-slate-200">{profile.name}</strong>{" "}
                      akan mencatatnya otomatis untuk sesi berikutnya.
                    </div>
                  ) : (
                    <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                      {studyMemories.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] p-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-100">
                                {item.topic}
                              </span>
                              {item.character && (
                                <span className="rounded bg-white/8 px-1.5 py-0.5 text-[9px] font-medium text-slate-300 uppercase">
                                  {item.character}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                              {item.summary}
                            </p>
                            {item.createdAt && (
                              <p className="mt-1 text-[10px] text-slate-500">
                                {formatMemoryDate(item.createdAt)}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteMemory(item.id)}
                            title="Hapus catatan"
                            aria-label={`Hapus catatan ${item.topic}`}
                            className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {openPanel === "drill" && (
              <div className="space-y-3.5">
                {drill.active ? (
                  <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium tracking-wide text-emerald-300 uppercase">
                          Kuis Sedang Berjalan
                        </p>
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {drill.topic}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-slate-100 tabular-nums">
                        {drill.correctCount}/{drill.answeredCount} Benar
                      </span>
                    </div>

                    {drill.reviewPoints.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-medium text-slate-400">
                          Poin yang perlu diulang:
                        </p>
                        <ul className="space-y-1 text-[11px] text-amber-100/90">
                          {drill.reviewPoints.slice(0, 3).map((pt) => (
                            <li key={pt} className="truncate">
                              • {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={drill.finishing}
                      onClick={() => {
                        onFinishDrill();
                        setOpenPanel(null);
                      }}
                      className={`inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${profile.accentButtonClass} disabled:cursor-wait disabled:opacity-70`}
                    >
                      {drill.finishing ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Merangkum Kuis...</span>
                        </>
                      ) : (
                        <span>Selesai &amp; Rangkum</span>
                      )}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Konteks langsung dari Belajar & Materi EkoPuncak */}
                    {activeTopicContext && (
                      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/12 p-2.5 text-[11px]">
                        <p className="font-semibold text-emerald-200">
                          Materi dari Belajar &amp; Materi EkoPuncak
                        </p>
                        <p className="mt-0.5 text-slate-200">
                          {activeTopicContext}
                        </p>
                      </div>
                    )}

                    {/* Input Topik Cepat (otomatis terisi bila datang dari ?topic=...&mode=drill) */}
                    <form
                      onSubmit={handleCustomDrillSubmit}
                      className="space-y-1.5"
                    >
                      <label
                        htmlFor="soluna-drill-topic"
                        className="block text-[11px] font-medium text-slate-400"
                      >
                        Topik Kuis Lisan
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id="soluna-drill-topic"
                          type="text"
                          maxLength={120}
                          value={drillTopicInput}
                          onChange={(e) => setDrillTopicInput(e.target.value)}
                          placeholder="Mis. Elastisitas Permintaan / Inflasi"
                          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-white/30"
                        />
                        <button
                          type="submit"
                          disabled={!drillTopicInput.trim()}
                          className={`shrink-0 cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${profile.accentButtonClass}`}
                        >
                          Mulai Kuis
                        </button>
                      </div>
                    </form>

                    {/* 1-Klik dari Layar Aktif (Share Screen) */}
                    <button
                      type="button"
                      onClick={() =>
                        handleLaunchDrill({
                          topic: "Materi di Layar Aktif",
                          source: "screen",
                        })
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-cyan-400/30 bg-cyan-500/12 px-3 py-2.5 text-left transition hover:border-cyan-400/55 hover:bg-cyan-500/20"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Monitor className="h-4 w-4 shrink-0 text-cyan-300" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-cyan-100">
                            Kuis dari Layar Aktif
                          </p>
                          <p className="text-[10px] text-cyan-200/75">
                            {visionMode === "screen"
                              ? "Share Screen sudah aktif — langsung mulai"
                              : "Otomatis buka Share Screen & uji soal di layar"}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                        {visionMode === "screen" ? "Siap" : "Share"}
                      </span>
                    </button>

                    {/* 1-Klik dari Target Belajar atau Memori Tersimpan */}
                    {(currentGoal.trim() || studyMemories.length > 0) && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-medium text-slate-400">
                          Pilih dari Target / Memori
                        </p>
                        <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-0.5">
                          {currentGoal.trim() && (
                            <button
                              type="button"
                              onClick={() =>
                                handleLaunchDrill({
                                  topic: currentGoal.trim(),
                                  source: "memory",
                                  contextDetail: `Target belajar aktif pengguna: ${currentGoal.trim()}`,
                                })
                              }
                              className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-slate-100 transition hover:border-white/35 hover:bg-white/12"
                            >
                              <Target
                                className={`h-3 w-3 shrink-0 ${profile.accentTextClass}`}
                              />
                              <span className="truncate">
                                {currentGoal.trim()}
                              </span>
                            </button>
                          )}

                          {studyMemories.slice(0, 4).map((mem) => (
                            <button
                              key={mem.id}
                              type="button"
                              onClick={() =>
                                handleLaunchDrill({
                                  topic: mem.topic,
                                  source: "memory",
                                  contextDetail: `${mem.topic}: ${mem.summary}`,
                                })
                              }
                              className="inline-flex max-w-full cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-white/30 hover:bg-white/10"
                            >
                              <BookOpen className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">{mem.topic}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {!isVoiceConnected && (
                      <p className="text-[10px] text-slate-400">
                        Live Voice otomatis tersambung saat kamu menekan Mulai
                        Kuis.
                      </p>
                    )}

                    {drillHistory.length > 0 && (
                      <div className="border-t border-white/8 pt-2.5">
                        <p className="mb-1.5 text-[10px] font-medium text-slate-400">
                          Sesi Drill Terakhir
                        </p>
                        <div className="space-y-1">
                          {drillHistory.slice(0, 2).map((h) => (
                            <div
                              key={h.id}
                              className="flex items-center justify-between gap-2 text-[11px] text-slate-300"
                            >
                              <span className="truncate">{h.topic}</span>
                              <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                                {h.correctCount}/{h.answeredCount}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {openPanel === "outfit" && (
              <div className="space-y-2.5">
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Apresiasi kebiasaan belajar: buka kostum Lv. Max dengan menjaga konsistensi sesi Fokus Pomodoro, diskusi materi, dan akurasi Mode Drill.
                </p>
                {(["school", "casual"] as OutfitId[]).map((outfitId) => {
                  const meta = getOutfitMetadata(character, outfitId);
                  const unlocked = isOutfitUnlocked(progress, outfitId);
                  const selected = progress.selectedOutfit === outfitId;

                  return (
                    <button
                      key={outfitId}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectOutfit(outfitId)}
                      className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition ${
                        selected
                          ? profile.accentSoftClass
                          : unlocked
                            ? "cursor-pointer border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                            : "cursor-not-allowed border-white/8 bg-white/[0.015] opacity-70"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-200">
                            {meta.levelLabel}
                          </span>
                          <span className="text-xs font-semibold text-slate-100">
                            {meta.name}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {unlocked
                            ? meta.description
                            : `Syarat buka: ${meta.unlockRequirementText}`}
                        </p>
                        {!unlocked && (
                          <div className="mt-2">
                            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${profile.accentProgressGradient}`}
                                style={{ width: `${unlockInfo.percent}%` }}
                              />
                            </div>
                            <p className="mt-1 text-[10px] text-slate-400 tabular-nums">
                              Progres {unlockInfo.percent}% •{" "}
                              {unlockInfo.bestConditionLabel}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="mt-0.5 shrink-0">
                        {selected ? (
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-slate-950 ${profile.accentBgClass}`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : unlocked ? (
                          <Unlock className="h-4 w-4 text-slate-400" />
                        ) : (
                          <Lock className="h-4 w-4 text-slate-500" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <nav
          aria-label="Kontrol utama Soluna"
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/70 p-1.5 shadow-2xl backdrop-blur-xl sm:gap-2 sm:p-2"
        >
          <button
            type="button"
            onClick={() => togglePanel("ambience")}
            title="Suasana Ruang & Lo-Fi"
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition ${
              openPanel === "ambience" || ambientPlaying
                ? profile.accentPillActiveClass
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Music className="h-4 w-4" />
            <span className="hidden sm:inline">Suasana</span>
            {ambientPlaying && (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePanel("memory")}
            title="Memori & Target Belajar"
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition ${
              openPanel === "memory"
                ? profile.accentPillActiveClass
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Memori</span>
            {studyMemories.length > 0 && (
              <span className="rounded-full bg-white/12 px-1.5 py-0.2 font-mono text-[10px] font-semibold text-slate-100 tabular-nums">
                {studyMemories.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePanel("drill")}
            title="Mode Drill & Kuis Lisan"
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition ${
              openPanel === "drill" || drill.active
                ? profile.accentPillActiveClass
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span className="hidden sm:inline">Drill</span>
            {drill.active && (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePanel("outfit")}
            title={`Kostum: ${currentOutfitMeta.name}`}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition ${
              openPanel === "outfit"
                ? profile.accentPillActiveClass
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Shirt className="h-4 w-4" />
            <span className="hidden sm:inline">Kostum</span>
            <span className="hidden rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-200 md:inline">
              {currentOutfitMeta.shortName}
            </span>
          </button>

          <div className="h-6 w-px bg-white/10" />

          <button
            type="button"
            disabled={isVoiceConnecting}
            onClick={onToggleVoiceConnect}
            title={
              isVoiceConnected
                ? `Putuskan Live Voice dengan ${profile.name}`
                : isVoiceConnecting
                  ? "Menyambungkan ke Live Voice..."
                  : `Mulai percakapan Live Voice dengan ${profile.name}`
            }
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
              isVoiceConnected
                ? "cursor-pointer border border-emerald-400/45 bg-emerald-500/20 text-emerald-100 shadow-lg shadow-emerald-500/15 hover:bg-emerald-500/30"
                : isVoiceConnecting
                  ? "cursor-wait border border-amber-400/40 bg-amber-500/18 text-amber-100"
                  : isVoiceError
                    ? "cursor-pointer border border-rose-400/45 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                    : `cursor-pointer ${profile.accentButtonClass}`
            }`}
          >
            {isVoiceConnecting ? (
              <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
            ) : isVoiceConnected ? (
              isVoiceSpeaking ? (
                <AudioLines className="h-4 w-4 animate-pulse text-emerald-300" />
              ) : (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
              )
            ) : isVoiceError ? (
              <AlertCircle className="h-4 w-4 text-rose-300" />
            ) : (
              <Radio className="h-4 w-4" />
            )}

            <span>
              {isVoiceConnecting
                ? "Menyambung..."
                : isVoiceConnected
                  ? "Akhiri Live"
                  : isVoiceError
                    ? "Coba Live Lagi"
                    : "Live Voice"}
            </span>

            {isVoiceConnected && (
              <PhoneOff className="h-3.5 w-3.5 text-emerald-200/80" />
            )}
          </button>

          {isVoiceConnected && (
            <div className="animate-panel-in flex items-center gap-1.5 pl-0.5">
              <button
                type="button"
                onClick={onToggleVoiceMute}
                aria-label={
                  isVoiceMuted ? "Nyalakan mikrofon" : "Bisukan mikrofon"
                }
                title={isVoiceMuted ? "Nyalakan mikrofon" : "Bisukan mikrofon"}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition ${
                  isVoiceMuted
                    ? "border-rose-400/50 bg-rose-500/25 text-rose-100 hover:bg-rose-500/35"
                    : "border-white/12 bg-white/[0.06] text-slate-100 hover:bg-white/14"
                }`}
              >
                {isVoiceMuted ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleScreenShare}
                aria-label={
                  visionMode === "screen"
                    ? "Hentikan berbagi layar"
                    : "Bagikan layar"
                }
                aria-pressed={visionMode === "screen"}
                title={
                  visionMode === "screen"
                    ? "Hentikan berbagi layar"
                    : "Bagikan layar"
                }
                className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition ${
                  visionMode === "screen"
                    ? "border-cyan-400/55 bg-cyan-500/25 text-cyan-100 hover:bg-cyan-500/35"
                    : "border-white/12 bg-white/[0.06] text-slate-200 hover:bg-white/14 hover:text-white"
                }`}
              >
                {visionMode === "screen" ? (
                  <MonitorOff className="h-4 w-4" />
                ) : (
                  <Monitor className="h-4 w-4" />
                )}
                <span className="hidden md:inline">
                  {visionMode === "screen" ? "Stop Layar" : "Layar"}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleCamera}
                aria-label={
                  visionMode === "camera" ? "Matikan kamera" : "Nyalakan kamera"
                }
                aria-pressed={visionMode === "camera"}
                title={
                  visionMode === "camera" ? "Matikan kamera" : "Nyalakan kamera"
                }
                className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition ${
                  visionMode === "camera"
                    ? "border-violet-400/55 bg-violet-500/25 text-violet-100 hover:bg-violet-500/35"
                    : "border-white/12 bg-white/[0.06] text-slate-200 hover:bg-white/14 hover:text-white"
                }`}
              >
                {visionMode === "camera" ? (
                  <CameraOff className="h-4 w-4" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                <span className="hidden md:inline">
                  {visionMode === "camera" ? "Stop Cam" : "Kamera"}
                </span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}
