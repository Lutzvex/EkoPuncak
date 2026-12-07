import { useCallback, useEffect, useRef, useState } from "react";
import type { AmbientSoundPreset } from "../types/soluna";

export interface UseAmbientAudioOptions {
  /** Hubungkan ke `isSpeaking` dari useGeminiLive agar volume turun otomatis saat AI bicara */
  isDucking: boolean;
}

export interface UseAmbientAudioResult {
  isPlaying: boolean;
  preset: AmbientSoundPreset;
  volume: number;
  isAutoDucking: boolean;
  togglePlay: () => void;
  setPreset: (preset: AmbientSoundPreset) => void;
  setVolume: (volume: number) => void;
}

const DEFAULT_VOLUME = 0.45;
const MASTER_SAFETY_GAIN = 0.42;
const DUCK_TARGET_RATIO = 0.2;
const DUCK_RESTORE_DELAY_MS = 400;
const LOFI_CHORD_INTERVAL_MS = 3600;

const LOFI_CHORDS: { root: number; notes: number[] }[] = [
  { root: 87.31, notes: [174.61, 220.0, 261.63, 329.63] },
  { root: 82.41, notes: [164.81, 196.0, 246.94, 293.66] },
  { root: 73.42, notes: [146.83, 174.61, 220.0, 261.63] },
  { root: 65.41, notes: [130.81, 164.81, 196.0, 246.94, 293.66] },
];

interface ActivePresetHandle {
  stop: () => void;
}

function createNoiseBuffer(
  ctx: AudioContext,
  durationSeconds: number,
  mode: "pink" | "brown" | "vinyl"
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);

    if (mode === "brown") {
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = Math.max(-1, Math.min(1, lastOut * 3.1));
      }
    } else if (mode === "pink") {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        data[i] = Math.max(-1, Math.min(1, pink * 0.11));
      }
    } else {
      for (let i = 0; i < length; i++) {
        let sample = (Math.random() * 2 - 1) * 0.014;
        const roll = Math.random();
        if (roll > 0.99965) {
          sample += (Math.random() * 2 - 1) * 0.55;
        } else if (roll > 0.9988) {
          sample += (Math.random() * 2 - 1) * 0.14;
        }
        data[i] = Math.max(-1, Math.min(1, sample));
      }
    }

    const fadeSamples = Math.min(
      Math.floor(sampleRate * 0.04),
      Math.floor(length / 4)
    );
    for (let i = 0; i < fadeSamples; i++) {
      const ratio = i / fadeSamples;
      const tailIdx = length - fadeSamples + i;
      data[tailIdx] = data[tailIdx] * (1 - ratio) + data[i] * ratio;
    }
  }

  return buffer;
}

function startLofiEngine(
  ctx: AudioContext,
  destination: AudioNode
): ActivePresetHandle {
  const nodesToDisconnect: AudioNode[] = [];
  const sourcesToStop: AudioScheduledSourceNode[] = [];

  const busGain = ctx.createGain();
  busGain.gain.setValueAtTime(0.001, ctx.currentTime);
  busGain.gain.setTargetAtTime(0.95, ctx.currentTime, 0.25);

  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = "lowpass";
  toneFilter.frequency.setValueAtTime(1100, ctx.currentTime);
  toneFilter.Q.setValueAtTime(0.7, ctx.currentTime);

  busGain.connect(toneFilter);
  toneFilter.connect(destination);
  nodesToDisconnect.push(busGain, toneFilter);

  const vinylBuffer = createNoiseBuffer(ctx, 3.5, "vinyl");
  const vinylSource = ctx.createBufferSource();
  vinylSource.buffer = vinylBuffer;
  vinylSource.loop = true;

  const vinylHp = ctx.createBiquadFilter();
  vinylHp.type = "highpass";
  vinylHp.frequency.setValueAtTime(1600, ctx.currentTime);

  const vinylLp = ctx.createBiquadFilter();
  vinylLp.type = "lowpass";
  vinylLp.frequency.setValueAtTime(5800, ctx.currentTime);

  const vinylGain = ctx.createGain();
  vinylGain.gain.setValueAtTime(0.06, ctx.currentTime);

  vinylSource.connect(vinylHp);
  vinylHp.connect(vinylLp);
  vinylLp.connect(vinylGain);
  vinylGain.connect(destination);
  vinylSource.start();

  sourcesToStop.push(vinylSource);
  nodesToDisconnect.push(vinylSource, vinylHp, vinylLp, vinylGain);

  let chordIdx = 0;
  let stopped = false;

  const playChord = () => {
    if (stopped || ctx.state === "closed") return;
    const now = ctx.currentTime;
    const chord = LOFI_CHORDS[chordIdx % LOFI_CHORDS.length];
    chordIdx += 1;

    const noteDuration = LOFI_CHORD_INTERVAL_MS / 1000 + 0.6;

    chord.notes.forEach((freq, idx) => {
      const startAt = now + idx * 0.045;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, startAt);
      voiceGain.gain.linearRampToValueAtTime(0.095, startAt + 0.2);
      voiceGain.gain.exponentialRampToValueAtTime(0.048, startAt + 1.4);
      voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        startAt + noteDuration
      );

      const oscMain = ctx.createOscillator();
      oscMain.type = "triangle";
      oscMain.frequency.setValueAtTime(freq, startAt);
      oscMain.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4, startAt);

      const oscWarm = ctx.createOscillator();
      oscWarm.type = "sine";
      oscWarm.frequency.setValueAtTime(freq * 2, startAt);
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.14, startAt);

      oscMain.connect(voiceGain);
      oscWarm.connect(harmonicGain);
      harmonicGain.connect(voiceGain);
      voiceGain.connect(busGain);

      oscMain.start(startAt);
      oscWarm.start(startAt);
      oscMain.stop(startAt + noteDuration + 0.05);
      oscWarm.stop(startAt + noteDuration + 0.05);

      oscMain.onended = () => {
        try {
          oscMain.disconnect();
          oscWarm.disconnect();
          harmonicGain.disconnect();
          voiceGain.disconnect();
        } catch {
          // ignore
        }
      };
    });

    const bassOsc = ctx.createOscillator();
    bassOsc.type = "sine";
    bassOsc.frequency.setValueAtTime(chord.root, now);

    const bassGain = ctx.createGain();
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.14, now + 0.25);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + noteDuration);

    bassOsc.connect(bassGain);
    bassGain.connect(busGain);
    bassOsc.start(now);
    bassOsc.stop(now + noteDuration + 0.05);
    bassOsc.onended = () => {
      try {
        bassOsc.disconnect();
        bassGain.disconnect();
      } catch {
        // ignore
      }
    };
  };

  playChord();
  const intervalId = window.setInterval(playChord, LOFI_CHORD_INTERVAL_MS);

  return {
    stop: () => {
      stopped = true;
      window.clearInterval(intervalId);
      sourcesToStop.forEach((src) => {
        try {
          src.stop();
        } catch {
          // ignore
        }
      });
      nodesToDisconnect.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
    },
  };
}

function startRainEngine(
  ctx: AudioContext,
  destination: AudioNode
): ActivePresetHandle {
  const rainBuffer = createNoiseBuffer(ctx, 4.0, "pink");
  const rainSource = ctx.createBufferSource();
  rainSource.buffer = rainBuffer;
  rainSource.loop = true;

  const bandFilter = ctx.createBiquadFilter();
  bandFilter.type = "bandpass";
  bandFilter.frequency.setValueAtTime(1250, ctx.currentTime);
  bandFilter.Q.setValueAtTime(0.55, ctx.currentTime);

  const highCut = ctx.createBiquadFilter();
  highCut.type = "lowpass";
  highCut.frequency.setValueAtTime(3200, ctx.currentTime);

  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.setValueAtTime(260, ctx.currentTime);
  lfo.connect(lfoDepth);
  lfoDepth.connect(bandFilter.frequency);

  const rainGain = ctx.createGain();
  rainGain.gain.setValueAtTime(0.001, ctx.currentTime);
  rainGain.gain.setTargetAtTime(0.82, ctx.currentTime, 0.3);

  rainSource.connect(bandFilter);
  bandFilter.connect(highCut);
  highCut.connect(rainGain);
  rainGain.connect(destination);

  const rumbleBuffer = createNoiseBuffer(ctx, 4.0, "brown");
  const rumbleSource = ctx.createBufferSource();
  rumbleSource.buffer = rumbleBuffer;
  rumbleSource.loop = true;

  const rumbleLp = ctx.createBiquadFilter();
  rumbleLp.type = "lowpass";
  rumbleLp.frequency.setValueAtTime(310, ctx.currentTime);

  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0.24, ctx.currentTime);

  rumbleSource.connect(rumbleLp);
  rumbleLp.connect(rumbleGain);
  rumbleGain.connect(destination);

  rainSource.start();
  rumbleSource.start();
  lfo.start();

  const nodes: AudioNode[] = [
    rainSource,
    bandFilter,
    highCut,
    lfo,
    lfoDepth,
    rainGain,
    rumbleSource,
    rumbleLp,
    rumbleGain,
  ];

  return {
    stop: () => {
      [rainSource, rumbleSource, lfo].forEach((src) => {
        try {
          src.stop();
        } catch {
          // ignore
        }
      });
      nodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
    },
  };
}

function startBrownNoiseEngine(
  ctx: AudioContext,
  destination: AudioNode
): ActivePresetHandle {
  const buffer = createNoiseBuffer(ctx, 4.0, "brown");
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(420, ctx.currentTime);
  lp.Q.setValueAtTime(0.6, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.setTargetAtTime(0.88, ctx.currentTime, 0.3);

  source.connect(lp);
  lp.connect(gain);
  gain.connect(destination);
  source.start();

  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        // ignore
      }
      [source, lp, gain].forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      });
    },
  };
}

export function useAmbientAudio({
  isDucking,
}: UseAmbientAudioOptions): UseAmbientAudioResult {
  const [isPlaying, setIsPlaying] = useState(false);
  const [preset, setPresetState] = useState<AmbientSoundPreset>("lofi");
  const [volume, setVolumeState] = useState<number>(DEFAULT_VOLUME);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const duckingGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeEngineRef = useRef<ActivePresetHandle | null>(null);
  const restoreTimerRef = useRef<number | null>(null);

  const isPlayingRef = useRef(false);
  const presetRef = useRef<AmbientSoundPreset>("lofi");
  const volumeRef = useRef<number>(DEFAULT_VOLUME);
  const isDuckingRef = useRef<boolean>(isDucking);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;

    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      const ctx = new AudioContext();
      const duckingGain = ctx.createGain();
      duckingGain.gain.setValueAtTime(
        isDuckingRef.current ? DUCK_TARGET_RATIO : 1.0,
        ctx.currentTime
      );

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(
        volumeRef.current * MASTER_SAFETY_GAIN,
        ctx.currentTime
      );

      duckingGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      duckingGainRef.current = duckingGain;
      masterGainRef.current = masterGain;
    }

    return audioCtxRef.current;
  }, []);

  const stopActiveEngine = useCallback(() => {
    if (activeEngineRef.current) {
      activeEngineRef.current.stop();
      activeEngineRef.current = null;
    }
  }, []);

  const launchPresetEngine = useCallback(
    (targetPreset: AmbientSoundPreset) => {
      const ctx = ensureAudioGraph();
      const duckingGain = duckingGainRef.current;
      if (!ctx || !duckingGain) return;

      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }

      stopActiveEngine();

      if (targetPreset === "lofi") {
        activeEngineRef.current = startLofiEngine(ctx, duckingGain);
      } else if (targetPreset === "rain") {
        activeEngineRef.current = startRainEngine(ctx, duckingGain);
      } else {
        activeEngineRef.current = startBrownNoiseEngine(ctx, duckingGain);
      }
    },
    [ensureAudioGraph, stopActiveEngine]
  );

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      isPlayingRef.current = false;
      stopActiveEngine();
      setIsPlaying(false);
      return;
    }

    isPlayingRef.current = true;
    launchPresetEngine(presetRef.current);
    setIsPlaying(true);
  }, [launchPresetEngine, stopActiveEngine]);

  const setPreset = useCallback(
    (nextPreset: AmbientSoundPreset) => {
      presetRef.current = nextPreset;
      setPresetState(nextPreset);
      if (isPlayingRef.current) {
        launchPresetEngine(nextPreset);
      }
    },
    [launchPresetEngine]
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    volumeRef.current = clamped;
    setVolumeState(clamped);

    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    if (ctx && masterGain && ctx.state !== "closed") {
      masterGain.gain.setTargetAtTime(
        clamped * MASTER_SAFETY_GAIN,
        ctx.currentTime,
        0.04
      );
    }
  }, []);

  useEffect(() => {
    isDuckingRef.current = isDucking;

    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }

    const ctx = audioCtxRef.current;
    const duckingGain = duckingGainRef.current;
    if (!ctx || !duckingGain || ctx.state === "closed") {
      return;
    }

    if (isDucking) {
      duckingGain.gain.setTargetAtTime(
        DUCK_TARGET_RATIO,
        ctx.currentTime,
        0.08
      );
    } else {
      restoreTimerRef.current = window.setTimeout(() => {
        restoreTimerRef.current = null;
        const activeCtx = audioCtxRef.current;
        const activeDuck = duckingGainRef.current;
        if (!activeCtx || !activeDuck || activeCtx.state === "closed") return;
        activeDuck.gain.setTargetAtTime(1.0, activeCtx.currentTime, 0.25);
      }, DUCK_RESTORE_DELAY_MS);
    }
  }, [isDucking]);

  useEffect(() => {
    return () => {
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
        restoreTimerRef.current = null;
      }
      stopActiveEngine();
      if (duckingGainRef.current) {
        try {
          duckingGainRef.current.disconnect();
        } catch {
          // ignore
        }
        duckingGainRef.current = null;
      }
      if (masterGainRef.current) {
        try {
          masterGainRef.current.disconnect();
        } catch {
          // ignore
        }
        masterGainRef.current = null;
      }
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        void ctx.close().catch(() => {});
      }
    };
  }, [stopActiveEngine]);

  return {
    isPlaying,
    preset,
    volume,
    isAutoDucking: isPlaying && isDucking,
    togglePlay,
    setPreset,
    setVolume,
  };
}
