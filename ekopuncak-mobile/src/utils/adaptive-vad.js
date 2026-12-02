// Adaptive Noise-Floor Voice Activity Detector (VAD) for mobile audio metering.
// Runs hands-free Auto-VAD when the device reports real metering (> -155 dB),
// and signals 'switch_tap_mode' if metering stays stuck at -160 dB for ~1.5s
// (common on Android MediaRecorder in Expo Go).

export const VAD_CONFIG = Object.freeze({
  pollMs: 120,
  initialNoiseFloorDb: -52,
  noiseEmaAlpha: 0.14,
  minFloorDb: -60,
  maxFloorDb: -36,
  validFloorMinDb: -150,
  validFloorMaxDb: -32,
  realMeteringThresholdDb: -155,
  stuckMeteringMs: 1500,
  silenceSentinelDb: -150,
  startDeltaDb: 7,
  startMinDb: -42,
  startHoldMs: 150,
  stopDeltaDb: 4,
  stopFloorDb: -44,
  silenceStopMs: 950,
  minValidSpeechMs: 250,
  maxSpeechDurationMs: 25000,
  idleBufferRefreshMs: 45000,
  meterMinDb: -60,
  meterMaxDb: -5,
});

export function createAdaptiveVadState(nowMs = Date.now()) {
  return {
    startedAt: nowMs,
    lastTickMs: 0,
    noiseFloorDb: VAD_CONFIG.initialNoiseFloorDb,
    hasRealMetering: false,
    stuckMeteringMs: 0,
    meteringStuck: false,
    hasSpoken: false,
    speechStartMs: 0,
    continuousAboveMs: 0,
    totalSpeechMs: 0,
    peakSpeechDb: -160,
    silenceStartMs: 0,
  };
}

function clampFloor(db, cfg = VAD_CONFIG) {
  return Math.max(cfg.minFloorDb, Math.min(cfg.maxFloorDb, db));
}

// Map dBFS (-60..-5) directly to 0..1 for real-time avatar glow and wave bars.
export function normalizeMeteringLevel(rawDb, cfg = VAD_CONFIG) {
  if (typeof rawDb !== 'number' || !Number.isFinite(rawDb) || rawDb <= cfg.silenceSentinelDb) {
    return 0;
  }
  const span = Math.max(1, cfg.meterMaxDb - cfg.meterMinDb);
  return Math.max(0, Math.min(1, (rawDb - cfg.meterMinDb) / span));
}

// Feed one metering sample (dBFS) into the VAD ref state.
// Returns { action: 'continue' | 'send' | 'refresh_idle' | 'switch_tap_mode', speakingNow, level, noiseFloorDb, meteringStuck }.
export function stepAdaptiveVad(vad, rawDb, nowMs = Date.now(), cfg = VAD_CONFIG) {
  const elapsedMs = Math.max(0, nowMs - vad.startedAt);
  const dtMs = vad.lastTickMs > 0
    ? Math.max(40, Math.min(400, nowMs - vad.lastTickMs))
    : cfg.pollMs;
  vad.lastTickMs = nowMs;

  const hasNum = typeof rawDb === 'number' && Number.isFinite(rawDb);
  const db = hasNum ? rawDb : -160;

  if (hasNum && db > cfg.realMeteringThresholdDb) {
    vad.hasRealMetering = true;
    vad.stuckMeteringMs = 0;
    vad.meteringStuck = false;
  } else if (!vad.hasRealMetering && !vad.hasSpoken) {
    vad.stuckMeteringMs += dtMs;
    if (vad.stuckMeteringMs >= cfg.stuckMeteringMs) {
      vad.meteringStuck = true;
      return {
        action: 'switch_tap_mode',
        speakingNow: false,
        level: 0,
        noiseFloorDb: vad.noiseFloorDb,
        meteringStuck: true,
      };
    }
  }

  const level = normalizeMeteringLevel(db, cfg);

  // 1. Waiting for speech onset
  if (!vad.hasSpoken) {
    const startThreshold = Math.max(vad.noiseFloorDb + cfg.startDeltaDb, cfg.startMinDb);

    if (db >= startThreshold) {
      vad.continuousAboveMs += dtMs;
      vad.totalSpeechMs += dtMs;
      vad.peakSpeechDb = Math.max(vad.peakSpeechDb, db);
      if (!vad.speechStartMs) {
        vad.speechStartMs = nowMs;
      }
      if (vad.continuousAboveMs >= cfg.startHoldMs) {
        vad.hasSpoken = true;
        vad.silenceStartMs = 0;
        return {
          action: 'continue',
          speakingNow: true,
          level,
          noiseFloorDb: vad.noiseFloorDb,
          meteringStuck: false,
        };
      }
    } else {
      vad.continuousAboveMs = 0;
      vad.totalSpeechMs = 0;
      vad.speechStartMs = 0;
      vad.peakSpeechDb = -160;

      // Update noiseFloorDb only during idle with valid room samples (-150 < db < -32), clamped [-60, -36]
      if (db > cfg.validFloorMinDb && db < cfg.validFloorMaxDb) {
        const nextFloor = vad.noiseFloorDb * (1 - cfg.noiseEmaAlpha) + db * cfg.noiseEmaAlpha;
        vad.noiseFloorDb = clampFloor(nextFloor, cfg);
      }
    }

    if (elapsedMs >= cfg.idleBufferRefreshMs) {
      return {
        action: 'refresh_idle',
        speakingNow: false,
        level: 0,
        noiseFloorDb: vad.noiseFloorDb,
        meteringStuck: false,
      };
    }

    return {
      action: 'continue',
      speakingNow: false,
      level,
      noiseFloorDb: vad.noiseFloorDb,
      meteringStuck: false,
    };
  }

  // 2. Speech active: enforce max turn duration (25s) and detect 0.95s silence (including -160 dB)
  if (vad.speechStartMs && nowMs - vad.speechStartMs >= cfg.maxSpeechDurationMs) {
    return {
      action: 'send',
      speakingNow: false,
      level: 0,
      noiseFloorDb: vad.noiseFloorDb,
      meteringStuck: false,
    };
  }

  const stopThreshold = Math.max(vad.noiseFloorDb + cfg.stopDeltaDb, cfg.stopFloorDb);

  if (db > stopThreshold) {
    vad.totalSpeechMs += dtMs;
    vad.peakSpeechDb = Math.max(vad.peakSpeechDb, db);
    vad.silenceStartMs = 0;
    return {
      action: 'continue',
      speakingNow: true,
      level,
      noiseFloorDb: vad.noiseFloorDb,
      meteringStuck: false,
    };
  }

  if (!vad.silenceStartMs) {
    vad.silenceStartMs = nowMs;
  }

  if (nowMs - vad.silenceStartMs >= cfg.silenceStopMs) {
    const spokenSpanMs = vad.speechStartMs ? Math.max(0, vad.silenceStartMs - vad.speechStartMs) : 0;
    const effectiveSpeechMs = Math.max(vad.totalSpeechMs, spokenSpanMs);

    if (effectiveSpeechMs < cfg.minValidSpeechMs) {
      // Brief noise pop (< 250ms): reset quietly and keep listening
      vad.hasSpoken = false;
      vad.speechStartMs = 0;
      vad.continuousAboveMs = 0;
      vad.totalSpeechMs = 0;
      vad.peakSpeechDb = -160;
      vad.silenceStartMs = 0;
      return {
        action: 'continue',
        speakingNow: false,
        level,
        noiseFloorDb: vad.noiseFloorDb,
        meteringStuck: false,
      };
    }

    return {
      action: 'send',
      speakingNow: false,
      level: 0,
      noiseFloorDb: vad.noiseFloorDb,
      meteringStuck: false,
    };
  }

  return {
    action: 'continue',
    speakingNow: true,
    level,
    noiseFloorDb: vad.noiseFloorDb,
    meteringStuck: false,
  };
}
