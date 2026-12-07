import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./soluna.css";

// Lazy-load SolunaApp agar bundle Three.js & WebGL terpisah dan tidak membebani awal muat
const SolunaApp = lazy(() => import("./components/SolunaApp"));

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

const rootEl = document.getElementById("soluna-root");
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <Suspense fallback={<SolunaBootFallback />}>
        <SolunaApp />
      </Suspense>
    </React.StrictMode>
  );
}
