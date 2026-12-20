import React, { Component, type ReactNode, Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./soluna.css";

// Pisahkan bundle Three.js/WebGL dari entry awal
const SolunaApp = lazy(() => import("./components/SolunaApp"));

type RnWebViewWindow = Window & {
  ReactNativeWebView?: {
    postMessage?: (message: string) => void;
  };
  __SOLUNA_MOBILE_AUTH__?: {
    role?: string;
  } | null;
};

function isTeacherRoleSession(): boolean {
  try {
    const win = window as RnWebViewWindow;
    if (win.__SOLUNA_MOBILE_AUTH__?.role === "teacher") return true;
  } catch {
    // Abaikan jika gagal membaca bridge mobile
  }
  const sessionKeys = [
    "ekopuncak-sb-auth",
    "ekopuncak-session-v1",
    "ekopuncak_session",
    "ekopuncak_sb_auth",
  ];
  for (const key of sessionKeys) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown> | null;
      if (!parsed || typeof parsed !== "object") continue;
      const userObj = (parsed.user && typeof parsed.user === "object"
        ? parsed.user
        : null) as Record<string, unknown> | null;
      const profileObj = (parsed.profile && typeof parsed.profile === "object"
        ? parsed.profile
        : null) as Record<string, unknown> | null;
      const metaObj = (userObj?.user_metadata && typeof userObj.user_metadata === "object"
        ? userObj.user_metadata
        : null) as Record<string, unknown> | null;
      const role = String(
        profileObj?.role || userObj?.role || metaObj?.role || parsed.role || ""
      )
        .trim()
        .toLowerCase();
      if (role === "teacher") return true;
    } catch {
      // Lanjut cek key sesi berikutnya
    }
  }
  return false;
}

function postRnBridgeEvent(payload: Record<string, unknown>): void {
  try {
    const rn = (window as RnWebViewWindow).ReactNativeWebView;
    if (typeof rn?.postMessage === "function") {
      rn.postMessage(JSON.stringify(payload));
    }
  } catch {
    // Abaikan di luar ReactNativeWebView
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class SolunaRootErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg =
      error instanceof Error
        ? error.message
        : String(error || "Terjadi kesalahan saat merender Soluna 3D.");
    return { hasError: true, message: msg };
  }

  componentDidCatch(error: unknown): void {
    const msg =
      error instanceof Error
        ? error.message
        : String(error || "Terjadi kesalahan saat merender Soluna 3D.");
    postRnBridgeEvent({
      type: "SOLUNA_ERROR",
      message: msg.slice(0, 320),
      source: "ReactErrorBoundary",
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="soluna-root flex h-dvh w-screen flex-col items-center justify-center gap-3 bg-[#050814] px-6 text-center text-slate-200">
          <p className="text-sm font-bold text-rose-300">
            Soluna 3D mengalami kendala tampilan
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-slate-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-xl bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950"
          >
            Muat Ulang Soluna
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function SolunaBootFallback() {
  return (
    <div className="soluna-root flex h-dvh w-screen flex-col items-center justify-center gap-3 bg-[#050814] text-slate-200">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400/30 border-t-sky-400" />
      <p className="text-xs font-medium tracking-wide text-slate-400">
        Menyiapkan Soluna Tutor AI 3D...
      </p>
    </div>
  );
}

function SolunaMountNotifier() {
  useEffect(() => {
    postRnBridgeEvent({ type: "SOLUNA_READY" });
  }, []);
  return null;
}

const rootEl = document.getElementById("soluna-root");
if (rootEl) {
  if (isTeacherRoleSession()) {
    const rn = (window as RnWebViewWindow).ReactNativeWebView;
    if (typeof rn?.postMessage === "function") {
      try {
        rn.postMessage("SOLUNA_EXIT");
      } catch {
        // Abaikan jika bridge belum siap
      }
    } else {
      window.location.replace("/app.html#teacher-dashboard");
    }
  } else {
    createRoot(rootEl).render(
      <React.StrictMode>
        <SolunaRootErrorBoundary>
          <SolunaMountNotifier />
          <Suspense fallback={<SolunaBootFallback />}>
            <SolunaApp />
          </Suspense>
        </SolunaRootErrorBoundary>
      </React.StrictMode>
    );
  }
}
