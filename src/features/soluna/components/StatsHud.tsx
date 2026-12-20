import React, { useEffect, useState } from "react";
import {
  Award,
  BatteryLow,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Coffee,
  GraduationCap,
  HardDrive,
  Loader2,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  CHARACTER_PROFILES,
  CharacterId,
  CharacterProgress,
  CharacterStats,
  ExpressionName,
  LOW_ENERGY_THRESHOLD,
  PomodoroState,
  STAT_METADATA,
  SolunaCloudSyncStatus,
  StatDeltaEvent,
  StatKey,
  getOutfitMetadata,
} from "../types/soluna";
import {
  type CasualUnlockProgressSummary,
  getCharacterHudSummary,
} from "../lib/storage";
import type { GeminiLiveStatus, VisionMode } from "../hooks/useGeminiLive";

interface StatsHudProps {
  character: CharacterId;
  progress: CharacterProgress;
  deltaEvent: StatDeltaEvent | null;
  todaySessions: number;
  todayFocusMinutes: number;
  pomodoro: PomodoroState;
  voiceStatus: GeminiLiveStatus;
  isVoiceSpeaking: boolean;
  isVoiceMuted: boolean;
  visionMode: VisionMode;
  expression: ExpressionName;
  syncStatus?: SolunaCloudSyncStatus;
  lastSyncedAt?: string | null;
  onQuickStartBreak: () => void;
}

const STAT_ICONS: Record<StatKey, React.ComponentType<{ className?: string }>> =
  {
    bond: Users,
    trust: ShieldCheck,
    synergy: Sparkles,
    comfort: Sun,
    energy: Zap,
    respect: Award,
  };

const EMOTION_PILL_STYLES: Record<
  ExpressionName,
  { label: string; className: string }
> = {
  neutral: {
    label: "Neutral",
    className: "border-white/10 bg-white/[0.05] text-slate-300",
  },
  happy: {
    label: "Happy",
    className: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  },
  relaxed: {
    label: "Relaxed",
    className: "border-emerald-400/35 bg-emerald-500/15 text-emerald-200",
  },
  surprised: {
    label: "Surprised",
    className: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  },
  sad: {
    label: "Sad",
    className: "border-indigo-400/35 bg-indigo-500/15 text-indigo-200",
  },
  angry: {
    label: "Angry",
    className: "border-rose-400/35 bg-rose-500/15 text-rose-200",
  },
};

function getLiveActivityBadge({
  voiceStatus,
  isVoiceSpeaking,
  isVoiceMuted,
  visionMode,
  pomodoro,
  character,
}: {
  voiceStatus: GeminiLiveStatus;
  isVoiceSpeaking: boolean;
  isVoiceMuted: boolean;
  visionMode: VisionMode;
  pomodoro: PomodoroState;
  character: CharacterId;
}): { label: string; dotClass: string; pulse: boolean } {
  if (voiceStatus === "connected") {
    if (visionMode === "screen") {
      return {
        label: "Live • Melihat Layar",
        dotClass: "bg-cyan-400",
        pulse: true,
      };
    }
    if (visionMode === "camera") {
      return {
        label: "Live • Melihat Kamera",
        dotClass: "bg-violet-400",
        pulse: true,
      };
    }
    if (isVoiceSpeaking) {
      return {
        label: "Live • Berbicara",
        dotClass: character === "luna" ? "bg-sky-400" : "bg-indigo-400",
        pulse: true,
      };
    }
    if (isVoiceMuted) {
      return {
        label: "Live • Mic Dibisukan",
        dotClass: "bg-rose-400",
        pulse: false,
      };
    }
    return {
      label: "Live • Mendengarkan",
      dotClass: "bg-emerald-400",
      pulse: true,
    };
  }

  if (voiceStatus === "connecting") {
    return {
      label: "Menyambungkan...",
      dotClass: "bg-amber-400",
      pulse: true,
    };
  }

  if (pomodoro.isRunning) {
    if (pomodoro.mode === "focus") {
      return {
        label: "Fokus Berjalan",
        dotClass: character === "luna" ? "bg-sky-400" : "bg-indigo-400",
        pulse: true,
      };
    }
    return {
      label: "Istirahat",
      dotClass: "bg-emerald-400",
      pulse: true,
    };
  }

  return {
    label: "Siap Belajar",
    dotClass: character === "luna" ? "bg-sky-400/80" : "bg-indigo-400/80",
    pulse: false,
  };
}

function getDeltaBadgeClass(key: StatKey, delta: number): string {
  if (delta > 0) {
    return "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-400/35";
  }
  if (key === "energy") {
    return "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/35";
  }
  return "bg-rose-500/22 text-rose-200 ring-1 ring-rose-400/40";
}

function formatUnlockSyncDetail(unlock: CasualUnlockProgressSummary): string {
  if (unlock.bestConditionKey === "synergy") {
    return `SYNERGY ${unlock.synergyValue}/${unlock.synergyTarget} • BOND ${unlock.bondValue}/${unlock.bondTarget}`;
  }
  if (unlock.bestConditionKey === "sessions") {
    return `${unlock.completedSessions}/${unlock.sessionsTarget} Sesi • BOND ${unlock.bondValue}/${unlock.bondTarget}`;
  }
  return `BOND ${unlock.bondValue}/${unlock.bondTarget} • ${unlock.completedSessions}/${unlock.sessionsTarget} sesi`;
}

function StatRows({
  stats,
  deltaEvent,
  lowEnergy,
}: {
  stats: CharacterStats;
  deltaEvent: StatDeltaEvent | null;
  lowEnergy: boolean;
}) {
  const activeDeltaEntries = deltaEvent
    ? STAT_METADATA.flatMap((meta) => {
        const delta = deltaEvent.deltas[meta.key];
        return typeof delta === "number" && delta !== 0
          ? [{ key: meta.key, label: meta.label, delta }]
          : [];
      })
    : [];

  return (
    <div className="space-y-2">
      {activeDeltaEntries.length > 0 && deltaEvent && (
        <div
          key={`strip-${deltaEvent.id}`}
          className="flex flex-wrap items-center gap-1"
        >
          {activeDeltaEntries.map((item) => (
            <span
              key={`${deltaEvent.id}-pill-${item.key}`}
              className={`animate-delta-pop rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight ${getDeltaBadgeClass(
                item.key,
                item.delta
              )}`}
            >
              {item.delta > 0 ? `+${item.delta}` : item.delta} {item.label}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
        {STAT_METADATA.map((meta) => {
          const value = stats[meta.key];
          const delta = deltaEvent?.deltas[meta.key];
          const Icon = STAT_ICONS[meta.key];
          const isLowEnergyBar = meta.key === "energy" && lowEnergy;
          const hasDelta = typeof delta === "number" && delta !== 0;
          const isNegativeHabitDelta =
            hasDelta && delta < 0 && meta.key !== "energy";

          return (
            <div key={meta.key} className="group min-w-0" title={meta.description}>
              <div className="mb-1 flex items-center justify-between gap-1 text-[10px]">
                <div className="flex min-w-0 items-center gap-1 font-semibold tracking-wider text-slate-300">
                  <Icon
                    className={`h-3 w-3 shrink-0 ${
                      isLowEnergyBar
                        ? "text-amber-400"
                        : isNegativeHabitDelta
                          ? "text-rose-300"
                          : "text-slate-400/90"
                    }`}
                  />
                  <span className="truncate">{meta.label}</span>
                </div>

                <div className="flex shrink-0 items-center gap-1 font-mono">
                  {hasDelta && deltaEvent && (
                    <span
                      key={`${deltaEvent.id}-${meta.key}`}
                      className={`animate-delta-pop rounded px-1 py-0 text-[9px] font-semibold leading-tight ${getDeltaBadgeClass(
                        meta.key,
                        delta
                      )}`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </span>
                  )}
                  <span
                    className={`tabular-nums text-[11px] font-semibold ${
                      isLowEnergyBar
                        ? "text-amber-300"
                        : isNegativeHabitDelta
                          ? "text-rose-200"
                          : "text-slate-100"
                    }`}
                  >
                    {value}
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${
                    isLowEnergyBar
                      ? "from-rose-500 to-amber-400"
                      : isNegativeHabitDelta
                        ? "from-rose-500 to-amber-400"
                        : meta.barColorClass
                  }`}
                  style={{
                    width: `${Math.max(0, Math.min(100, value))}%`,
                    boxShadow: isNegativeHabitDelta
                      ? "0 0 10px rgba(244, 63, 94, 0.45)"
                      : hasDelta
                        ? `0 0 12px ${meta.glowColor}`
                        : `0 0 7px ${meta.glowColor}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatSyncTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SyncStatusPill({
  status,
  lastSyncedAt,
}: {
  status: SolunaCloudSyncStatus;
  lastSyncedAt?: string | null;
}) {
  const timeText = formatSyncTime(lastSyncedAt);

  if (status === "synced") {
    return (
      <span
        title={
          timeText
            ? `Progres tersinkron ke akun EkoPuncak (${timeText})`
            : "Progres tersinkron ke akun EkoPuncak"
        }
        className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300/85"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        <Cloud className="h-2.5 w-2.5" />
        <span>Cloud tersinkron</span>
      </span>
    );
  }

  if (status === "syncing") {
    return (
      <span
        title="Menyinkronkan progres Soluna ke cloud..."
        className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-300/90"
      >
        <Loader2 className="h-2.5 w-2.5 animate-spin" />
        <span>Menyinkronkan...</span>
      </span>
    );
  }

  if (status === "offline" || status === "error") {
    return (
      <span
        title="Sinkronisasi tertunda. Progres tetap aman di perangkat ini dan otomatis tersinkron saat online."
        className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-300/85"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        <CloudOff className="h-2.5 w-2.5" />
        <span>{status === "offline" ? "Offline · Lokal" : "Mode Lokal"}</span>
      </span>
    );
  }

  return (
    <span
      title="Progres tersimpan lokal. Masuk ke akun EkoPuncak agar otomatis sinkron di perangkat lain."
      className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400/90"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400/80" />
      <HardDrive className="h-2.5 w-2.5" />
      <span>Mode Lokal</span>
    </span>
  );
}

export default function StatsHud({
  character,
  progress,
  deltaEvent,
  todaySessions,
  todayFocusMinutes,
  pomodoro,
  voiceStatus,
  isVoiceSpeaking,
  isVoiceMuted,
  visionMode,
  expression,
  syncStatus = "local",
  lastSyncedAt = null,
  onQuickStartBreak,
}: StatsHudProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  useEffect(() => {
    if (!mobileExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileExpanded]);

  const profile = CHARACTER_PROFILES[character];
  const hudSummary = getCharacterHudSummary(progress);
  const lowEnergy = hudSummary.stats.energy < LOW_ENERGY_THRESHOLD;
  const unlockInfo = hudSummary.unlock;
  const maxOutfitMeta = getOutfitMetadata(character, "casual");
  const liveStatus = getLiveActivityBadge({
    voiceStatus,
    isVoiceSpeaking,
    isVoiceMuted,
    visionMode,
    pomodoro,
    character,
  });
  const emotionPill = EMOTION_PILL_STYLES[expression];

  return (
    <>
      <aside className="pointer-events-none fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 md:block">
        {desktopCollapsed ? (
          <button
            type="button"
            onClick={() => setDesktopCollapsed(false)}
            className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-xs font-medium text-slate-200 shadow-2xl backdrop-blur-xl transition hover:border-white/25 hover:bg-slate-900/80"
          >
            <GraduationCap className={`h-4 w-4 ${profile.accentTextClass}`} />
            <span>{profile.name}</span>
            <span
              className={`h-2 w-2 rounded-full ${liveStatus.dotClass} ${
                liveStatus.pulse ? "animate-pulse" : ""
              }`}
            />
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          </button>
        ) : (
          <div className="pointer-events-auto w-[272px] rounded-2xl border border-white/12 bg-slate-950/72 p-3.5 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 border-b border-white/8 pb-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2 shrink-0">
                      {liveStatus.pulse && (
                        <span
                          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${liveStatus.dotClass}`}
                        />
                      )}
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${liveStatus.dotClass}`}
                      />
                    </span>
                    <span className="truncate text-xs font-semibold tracking-wide text-slate-100">
                      {liveStatus.label}
                    </span>
                  </div>

                  {voiceStatus === "connected" && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${emotionPill.className}`}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        {emotionPill.label}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDesktopCollapsed(true)}
                  title="Sembunyikan panel status"
                  aria-label="Sembunyikan panel status"
                  className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                <span>
                  <strong className="font-semibold text-slate-200">
                    {todaySessions}
                  </strong>{" "}
                  sesi
                </span>
                <span className="text-slate-600">•</span>
                <span>
                  <strong className="font-semibold text-slate-200">
                    {todayFocusMinutes}
                  </strong>{" "}
                  mnt fokus hari ini
                </span>
              </div>
            </div>

            <StatRows
              stats={hudSummary.stats}
              deltaEvent={deltaEvent}
              lowEnergy={lowEnergy}
            />

            <div
              className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
              title={maxOutfitMeta.unlockRequirementText}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-200">
                  Target Lv. Max • {maxOutfitMeta.shortName}
                </span>
                <span
                  className={
                    unlockInfo.unlocked
                      ? "font-semibold text-emerald-300"
                      : "font-mono text-[10px] text-slate-300 tabular-nums"
                  }
                >
                  {unlockInfo.unlocked ? "Terbuka" : `${unlockInfo.percent}%`}
                </span>
              </div>
              {!unlockInfo.unlocked && (
                <>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${profile.accentProgressGradient}`}
                      style={{ width: `${unlockInfo.percent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-300/90 tabular-nums">
                    {formatUnlockSyncDetail(unlockInfo)}
                  </p>
                </>
              )}
            </div>

            {lowEnergy && (
              <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-100/90">
                <div className="flex items-start gap-2">
                  <BatteryLow className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p>{profile.lowEnergyHint}</p>
                </div>
                <button
                  type="button"
                  onClick={onQuickStartBreak}
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-400/20 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-400/30"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  Mulai Istirahat (5m)
                </button>
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-end border-t border-white/6 pt-2">
              <SyncStatusPill status={syncStatus} lastSyncedAt={lastSyncedAt} />
            </div>
          </div>
        )}
      </aside>

      <div
        className="pointer-events-none fixed left-3 z-30 md:hidden"
        style={{ top: "calc(var(--soluna-header-bottom, 112px) + 10px)" }}
      >
        <button
          type="button"
          onClick={() => setMobileExpanded((open) => !open)}
          aria-expanded={mobileExpanded}
          aria-label={
            mobileExpanded ? "Tutup ringkasan 6 stat" : "Buka ringkasan 6 stat"
          }
          className="pointer-events-auto flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-slate-950/75 px-3 py-1.5 text-[11px] font-medium text-slate-100 shadow-xl backdrop-blur-xl transition hover:border-white/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          <span
            className={`h-2 w-2 rounded-full ${liveStatus.dotClass} ${
              liveStatus.pulse ? "animate-pulse" : ""
            }`}
          />
          <span className="whitespace-nowrap">{liveStatus.label}</span>
          {lowEnergy && (
            <BatteryLow className="h-3.5 w-3.5 animate-pulse text-amber-400" />
          )}
          {mobileExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>
      </div>

      {mobileExpanded && (
        <div className="md:hidden">
          <div
            role="presentation"
            onClick={() => setMobileExpanded(false)}
            className="fixed inset-0 z-30 bg-slate-950/25"
          />

          <div
            role="dialog"
            aria-label="Ringkasan 6 Stat Soluna"
            style={{
              bottom: "calc(var(--soluna-dock-offset, 82px) + 10px)",
            }}
            className="animate-panel-in fixed right-2 left-2 z-40 mx-auto box-border max-h-[46dvh] w-auto max-w-[400px] overflow-y-auto rounded-2xl border border-white/14 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-xl"
          >
            <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-white/18" />

            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${liveStatus.dotClass} ${
                      liveStatus.pulse ? "animate-pulse" : ""
                    }`}
                  />
                  <span className="truncate text-xs font-semibold text-slate-100">
                    {liveStatus.label}
                  </span>
                  {voiceStatus === "connected" && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.2 text-[9px] font-medium ${emotionPill.className}`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {emotionPill.label}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                  {todaySessions} sesi • {todayFocusMinutes} mnt hari ini
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileExpanded(false)}
                aria-label="Tutup panel status"
                className="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <StatRows
              stats={hudSummary.stats}
              deltaEvent={deltaEvent}
              lowEnergy={lowEnergy}
            />

            <div
              className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2"
              title={maxOutfitMeta.unlockRequirementText}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-medium text-slate-200">
                  Target Lv. Max • {maxOutfitMeta.shortName}
                </span>
                <span
                  className={
                    unlockInfo.unlocked
                      ? "font-semibold text-emerald-300"
                      : "font-mono text-slate-300 tabular-nums"
                  }
                >
                  {unlockInfo.unlocked ? "Terbuka" : `${unlockInfo.percent}%`}
                </span>
              </div>
              {!unlockInfo.unlocked && (
                <>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${profile.accentProgressGradient}`}
                      style={{ width: `${unlockInfo.percent}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-slate-300/90 tabular-nums">
                    {formatUnlockSyncDetail(unlockInfo)}
                  </p>
                </>
              )}
            </div>

            {lowEnergy && (
              <div className="mt-2.5 rounded-xl border border-amber-400/25 bg-amber-500/10 p-2 text-[11px] text-amber-100">
                <p>{profile.lowEnergyHint}</p>
                <button
                  type="button"
                  onClick={() => {
                    onQuickStartBreak();
                    setMobileExpanded(false);
                  }}
                  className="mt-1.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-400/20 px-2 py-1 text-[11px] font-semibold text-amber-200"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  Istirahat Sekarang
                </button>
              </div>
            )}

            <div className="mt-2 flex items-center justify-end border-t border-white/8 pt-1.5">
              <SyncStatusPill status={syncStatus} lastSyncedAt={lastSyncedAt} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
