import { useEffect, useRef } from "react";
import { ArrowLeft, Coffee, Flame, Pause, Play, RotateCcw } from "lucide-react";
import {
  CHARACTER_PROFILES,
  CharacterId,
  POMODORO_DURATIONS,
  PomodoroMode,
  PomodoroState,
} from "../types/soluna";
import type { QuotaPillDisplay } from "../lib/monetizationBridge";

interface PomodoroWidgetProps {
  activeCharacter: CharacterId;
  onSelectCharacter: (character: CharacterId) => void;
  pomodoro: PomodoroState;
  onToggleRun: () => void;
  onReset: () => void;
  onSwitchMode: (mode: PomodoroMode) => void;
  onBackToEkoPuncak: () => void;
  quotaPill?: QuotaPillDisplay | null;
  quotaInteractive?: boolean;
  onQuotaPillClick?: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function postReactNativeExit(): boolean {
  if (typeof window === "undefined") return false;
  const rnWebView = (
    window as Window & {
      ReactNativeWebView?: { postMessage?: (message: string) => void };
    }
  ).ReactNativeWebView;
  if (typeof rnWebView?.postMessage === "function") {
    rnWebView.postMessage("SOLUNA_EXIT");
    return true;
  }
  return false;
}

export default function PomodoroWidget({
  activeCharacter,
  onSelectCharacter,
  pomodoro,
  onToggleRun,
  onReset,
  onSwitchMode,
  onBackToEkoPuncak,
  quotaPill = null,
  quotaInteractive = false,
  onQuotaPillClick,
}: PomodoroWidgetProps) {
  const headerBarRef = useRef<HTMLDivElement | null>(null);
  const profile = CHARACTER_PROFILES[activeCharacter];
  const totalDuration = POMODORO_DURATIONS[pomodoro.mode];

  useEffect(() => {
    const barEl = headerBarRef.current;
    if (!barEl || typeof window === "undefined") return;

    const updateHeaderBottom = () => {
      const rect = barEl.getBoundingClientRect();
      if (rect.height <= 0) return;
      const bottomPx = Math.max(52, Math.ceil(rect.bottom));
      document.documentElement.style.setProperty(
        "--soluna-header-bottom",
        `${bottomPx}px`
      );
    };

    updateHeaderBottom();
    const ro =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(updateHeaderBottom)
        : null;
    ro?.observe(barEl);
    window.addEventListener("resize", updateHeaderBottom, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateHeaderBottom);
    };
  }, []);
  const progressRatio =
    totalDuration > 0
      ? Math.max(
          0,
          Math.min(1, (totalDuration - pomodoro.timeLeftSeconds) / totalDuration)
        )
      : 0;

  const isFocus = pomodoro.mode === "focus";

  const handleBackClick = () => {
    onBackToEkoPuncak();
    postReactNativeExit();
  };

  const quotaToneClasses =
    quotaPill?.tone === "exhausted"
      ? "border-red-500/70 bg-[#7F1D1D] text-[#FECACA]"
      : quotaPill?.tone === "partner"
        ? "border-emerald-600 bg-[#064E3B] text-[#A7F3D0]"
        : quotaPill?.tone === "pro"
          ? "border-indigo-500 bg-[#312E81] text-[#E0E7FF]"
          : quotaPill?.tone === "teacher"
            ? "border-amber-600 bg-[#451A03] text-[#FDE68A]"
            : "border-slate-600 bg-[#1E293B] text-slate-100";

  const renderQuotaPillEl = (extraClassName: string) => {
    if (!quotaPill || !quotaPill.visible) return null;
    if (quotaInteractive && onQuotaPillClick) {
      return (
        <button
          type="button"
          onClick={onQuotaPillClick}
          aria-label={quotaPill.ariaLabel}
          title={quotaPill.ariaLabel}
          className={`inline-flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-xs font-bold tabular-nums transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${quotaToneClasses} ${extraClassName}`}
        >
          {quotaPill.text}
        </button>
      );
    }
    return (
      <span
        role="status"
        aria-label={quotaPill.ariaLabel}
        title={quotaPill.ariaLabel}
        className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-xs font-bold tabular-nums ${quotaToneClasses} ${extraClassName}`}
      >
        {quotaPill.text}
      </span>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={handleBackClick}
        title="Kembali ke Beranda EkoPuncak"
        aria-label="Kembali ke EkoPuncak"
        className="pointer-events-auto fixed top-3.5 left-4 z-40 hidden cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-slate-950/65 px-3.5 py-2 text-xs font-medium text-slate-200 shadow-2xl backdrop-blur-xl transition hover:border-emerald-400/40 hover:bg-slate-900/85 hover:text-white md:inline-flex"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-emerald-400" />
        <span>Kembali ke EkoPuncak</span>
      </button>

      {renderQuotaPillEl(
        "pointer-events-auto fixed top-3.5 right-4 z-40 hidden md:inline-flex"
      )}

      <header className="pointer-events-none fixed top-3.5 right-0 left-0 z-30 flex justify-center px-3">
        <div
          ref={headerBarRef}
          className="pointer-events-auto relative flex w-full max-w-[600px] flex-col gap-2.5 rounded-2xl border border-white/10 bg-slate-950/65 px-4 py-2.5 shadow-2xl backdrop-blur-xl sm:w-auto sm:flex-row sm:items-center sm:gap-3.5 sm:rounded-full sm:px-5 sm:py-2"
        >
          <div className="flex items-center justify-between gap-2.5 sm:justify-start">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBackClick}
                title="Kembali ke EkoPuncak"
                aria-label="Kembali ke EkoPuncak"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:border-emerald-400/40 hover:bg-white/12 hover:text-white md:hidden"
              >
                <ArrowLeft className="h-3 w-3 text-emerald-400" />
                <span>EkoPuncak</span>
              </button>

              <span className="text-[11px] font-bold tracking-[0.26em] text-slate-200/90 uppercase">
                Soluna
              </span>
            </div>

            <div
              className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5"
              role="tablist"
              aria-label="Pilih karakter pendamping"
            >
              {(["luna", "ren"] as CharacterId[]).map((charId) => {
                const selected = activeCharacter === charId;
                const prof = CHARACTER_PROFILES[charId];
                return (
                  <button
                    key={charId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectCharacter(charId)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      selected
                        ? prof.accentPillActiveClass
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full transition-colors"
                      style={{
                        backgroundColor: selected ? prof.accentHex : "#64748b",
                      }}
                    />
                    {prof.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden h-5 w-px bg-white/10 sm:block" />

          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onSwitchMode("focus")}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
                  isFocus
                    ? profile.accentPillActiveClass
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Flame className="h-3 w-3" />
                <span>Fokus</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode("break")}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-medium transition ${
                  !isFocus
                    ? "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Coffee className="h-3 w-3" />
                <span>Istirahat</span>
              </button>
            </div>

            <span
              className={`font-mono text-xl font-semibold tracking-tight tabular-nums ${
                isFocus ? "text-slate-50" : "text-emerald-200"
              }`}
            >
              {formatClock(pomodoro.timeLeftSeconds)}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleRun}
                aria-label={pomodoro.isRunning ? "Jeda timer" : "Mulai timer"}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                  pomodoro.isRunning
                    ? "bg-white/12 text-slate-100 hover:bg-white/20"
                    : isFocus
                      ? profile.accentButtonClass
                      : "bg-emerald-400 text-slate-950 shadow-md shadow-emerald-400/25 hover:bg-emerald-300"
                }`}
              >
                {pomodoro.isRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span className="hidden sm:inline">Mulai</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                title="Reset timer"
                aria-label="Reset timer"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/12 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {quotaPill && quotaPill.visible && (
            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2 md:hidden">
              <span className="text-[11px] font-medium text-slate-300">
                Kuota AI Harian
              </span>
              {renderQuotaPillEl(quotaInteractive ? "min-h-[44px]" : "min-h-[32px]")}
            </div>
          )}

          <div className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] overflow-hidden rounded-full bg-white/8">
            <div
              className={`h-full bg-gradient-to-r transition-all duration-500 ${
                isFocus
                  ? profile.accentProgressGradient
                  : "from-emerald-400 to-teal-300"
              }`}
              style={{ width: `${progressRatio * 100}%` }}
            />
          </div>
        </div>
      </header>
    </>
  );
}
