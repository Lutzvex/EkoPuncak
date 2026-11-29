#!/usr/bin/env node
/**
 * EkoPuncak — Multi-Instrument Copyright-Free Adventure BGM Generator
 * File: scripts/generate-bgm-tracks.mjs
 * --------------------------------------------------------------------------
 * Synthesizes 3 full multi-instrument looping game music tracks (16–21s each,
 * seamless circular loop, < 800 KB per WAV, 100% original & copyright-free):
 *   1. bgm_zone_1.wav (Lv.1–4, 108 BPM, C Major pentatonic):
 *      Upbeat cheerful mountain adventure — marimba/kalimba lead melody +
 *      plucked acoustic guitar arpeggio + warm upright bass + light shaker.
 *   2. bgm_zone_2.wav (Lv.5–7, 94 BPM, D Major):
 *      Cool majestic focused expedition — soft alpine flute/bell lead +
 *      warm Rhodes piano pad + steady bass + gentle brush pulse.
 *   3. bgm_zone_3.wav (Lv.8–10 & Olympus Mons, 116 BPM, A Minor):
 *      Epic summit boss expedition — orchestral synth strings + subtle brass
 *      stabs + driving bass + resonant timpani drum pulse.
 *
 * Exports to BOTH:
 *   - assets/audio/bgm/bgm_zone_{1,2,3}.wav (Web)
 *   - ekopuncak-mobile/assets/audio/bgm/bgm_zone_{1,2,3}.wav (Mobile)
 * And updates ekopuncak-mobile/assets/audio/manifest.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const WEB_BGM_DIR = path.join(ROOT, 'assets', 'audio', 'bgm');
const MOB_BGM_DIR = path.join(ROOT, 'ekopuncak-mobile', 'assets', 'audio', 'bgm');
const MOB_MANIFEST = path.join(ROOT, 'ekopuncak-mobile', 'assets', 'audio', 'manifest.js');

const TWO_PI = Math.PI * 2;

/* MIDI note -> Hz */
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/* Note name parser (e.g. 'C4', 'F#5', 'Bb3') */
const NOTE_SEMITONES = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4,
  F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9,
  'A#': 10, Bb: 10, B: 11,
};
function noteFreq(name) {
  if (typeof name === 'number') return name;
  const m = String(name).match(/^([A-G][#b]?)(-?\d)$/);
  if (!m) return 440;
  const semi = NOTE_SEMITONES[m[1]];
  const oct = parseInt(m[2], 10);
  return midiToFreq((oct + 1) * 12 + semi);
}

/* Deterministic PRNG for clean consistent percussion noise */
function makeRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/* Circular-wrapping buffer writer (guarantees 100% seamless loop at bar boundary!) */
function createLoopBuffer(durationSec, sampleRate) {
  const totalSamples = Math.round(durationSec * sampleRate);
  const buf = new Float32Array(totalSamples);
  return {
    buf,
    totalSamples,
    sampleRate,
    add(startSec, durSec, fn) {
      const i0 = Math.floor(startSec * sampleRate);
      const len = Math.max(1, Math.floor(durSec * sampleRate));
      for (let k = 0; k < len; k++) {
        const t = k / sampleRate;
        const idx = ((i0 + k) % totalSamples + totalSamples) % totalSamples;
        buf[idx] += fn(t, durSec);
      }
    },
  };
}

/* =========================== INSTRUMENTS =========================== */

/* 1. Warm Marimba / Kalimba (Zone 1 Lead) */
function addMarimba(track, startSec, freq, durSec, amp = 0.24) {
  const f = noteFreq(freq);
  track.add(startSec, durSec + 0.12, (t) => {
    const atk = Math.min(1, t / 0.005);
    const body = Math.exp(-t * 5.8);
    const overtone = Math.exp(-t * 14.0) * 0.28;
    const click = Math.exp(-t * 55.0) * 0.22;
    const wave =
      Math.sin(TWO_PI * f * t) * body +
      Math.sin(TWO_PI * f * 2 * t) * overtone +
      Math.sin(TWO_PI * f * 3.98 * t) * click;
    return amp * atk * wave;
  });
}

/* 2. Plucked Acoustic Guitar (Zone 1 Arpeggio) */
function addPluckGuitar(track, startSec, freq, durSec, amp = 0.14) {
  const f = noteFreq(freq);
  track.add(startSec, durSec + 0.22, (t) => {
    const atk = Math.min(1, t / 0.006);
    const s1 = Math.sin(TWO_PI * f * t) * Math.exp(-t * 3.4);
    const s2 = 0.48 * Math.sin(TWO_PI * f * 2 * t) * Math.exp(-t * 5.6);
    const s3 = 0.24 * Math.sin(TWO_PI * f * 3 * t) * Math.exp(-t * 8.4);
    const s4 = 0.11 * Math.sin(TWO_PI * f * 4 * t) * Math.exp(-t * 12.0);
    return amp * atk * (s1 + s2 + s3 + s4) * 0.7;
  });
}

/* 3. Warm Upright / Sub Bass (All Zones) */
function addWarmBass(track, startSec, freq, durSec, amp = 0.24) {
  const f = noteFreq(freq);
  track.add(startSec, durSec + 0.08, (t, total) => {
    const atk = Math.min(1, t / 0.015);
    const rel = t > durSec ? Math.max(0, 1 - (t - durSec) / 0.08) : 1;
    const decay = Math.exp(-t * 2.1);
    const wave =
      Math.sin(TWO_PI * f * t) * 0.82 +
      Math.sin(TWO_PI * f * 2 * t) * 0.24 * Math.exp(-t * 3.8);
    return amp * atk * rel * (0.45 + 0.55 * decay) * wave;
  });
}

/* 4. Light Shaker Percussion (Zone 1 Rhythm) */
function addShaker(track, startSec, amp = 0.06, rng) {
  let prev = 0;
  track.add(startSec, 0.048, (t) => {
    const n = rng();
    const hp = n - 0.85 * prev; // crisp high-pass shaker shimmer
    prev = n;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 72);
    return amp * env * hp;
  });
}

/* 5. Soft Woodblock / Rim Tap (Zone 1 Accent) */
function addWoodTap(track, startSec, freq = 720, amp = 0.09) {
  track.add(startSec, 0.06, (t) => {
    const env = Math.min(1, t / 0.002) * Math.exp(-t * 62);
    return amp * env * (Math.sin(TWO_PI * freq * t) + 0.35 * Math.sin(TWO_PI * freq * 1.52 * t));
  });
}

/* 6. Soft Alpine Flute + Crystal Bell Lead (Zone 2 Lead) */
function addFluteBell(track, startSec, freq, durSec, amp = 0.19) {
  const f = noteFreq(freq);
  track.add(startSec, durSec + 0.25, (t) => {
    const atk = Math.min(1, t / 0.045);
    const rel = t > durSec ? Math.exp(-(t - durSec) * 8.5) : 1;
    const vibDepth = Math.min(1, Math.max(0, (t - 0.12) / 0.25)) * 0.0045;
    const fInst = f * (1 + vibDepth * Math.sin(TWO_PI * 5.1 * t));
    const flute = Math.sin(TWO_PI * fInst * t) * 0.78 + Math.sin(TWO_PI * fInst * 2 * t) * 0.16;
    const bell =
      (Math.sin(TWO_PI * f * 2 * t) * 0.22 + Math.sin(TWO_PI * f * 3 * t) * 0.09) *
      Math.exp(-t * 7.5);
    return amp * atk * rel * (flute + bell);
  });
}

/* 7. Warm Rhodes Electric Piano Pad (Zone 2 Harmony) */
function addPianoPad(track, startSec, chordNotes, durSec, amp = 0.14) {
  const freqs = chordNotes.map(noteFreq);
  const perNote = amp / Math.sqrt(freqs.length);
  for (let i = 0; i < freqs.length; i++) {
    const f = freqs[i];
    const detune = i % 2 === 0 ? 0.35 : -0.35;
    track.add(startSec + i * 0.025, durSec + 0.45, (t) => {
      const atk = Math.min(1, t / 0.065);
      const rel = t > durSec ? Math.exp(-(t - durSec) * 4.2) : 1;
      const body = Math.exp(-t * 0.95);
      const tine = Math.exp(-t * 8.5) * 0.22;
      const w =
        0.5 * Math.sin(TWO_PI * f * t) +
        0.5 * Math.sin(TWO_PI * (f + detune) * t) +
        tine * Math.sin(TWO_PI * f * 2 * t);
      return perNote * atk * rel * (0.45 + 0.55 * body) * w;
    });
  }
}

/* 8. Gentle Brush Snare Pulse (Zone 2 Rhythm) */
function addBrushPulse(track, startSec, amp = 0.045, rng) {
  let lp = 0;
  track.add(startSec, 0.09, (t) => {
    const n = rng();
    lp = lp * 0.65 + n * 0.35;
    const hp = n - lp * 0.55;
    const env = Math.min(1, t / 0.015) * Math.exp(-t * 28);
    return amp * env * hp;
  });
}

/* 9. Epic Orchestral Synth Strings (Zone 3 Lead & Harmony) */
function addSynthStrings(track, startSec, freq, durSec, amp = 0.16) {
  const f = noteFreq(freq);
  track.add(startSec, durSec + 0.22, (t) => {
    const atk = Math.min(1, t / 0.075);
    const rel = t > durSec ? Math.exp(-(t - durSec) * 6.5) : 1;
    const vib = 1 + 0.004 * Math.sin(TWO_PI * 5.6 * t);
    // Warm filtered ensemble saw (first 6 harmonics with gentle rolloff + chorus detune)
    let w = 0;
    for (let h = 1; h <= 6; h++) {
      const g = 1 / Math.pow(h, 1.35);
      w += g * (Math.sin(TWO_PI * f * vib * h * t) + 0.5 * Math.sin(TWO_PI * (f * 1.003) * h * t));
    }
    return amp * atk * rel * (w * 0.42);
  });
}

/* 10. Subtle Epic Brass Stab (Zone 3 Accent) */
function addBrassStab(track, startSec, chordNotes, durSec, amp = 0.15) {
  const freqs = chordNotes.map(noteFreq);
  const per = amp / Math.sqrt(freqs.length);
  for (const f of freqs) {
    track.add(startSec, durSec + 0.12, (t) => {
      const atk = Math.min(1, t / 0.028);
      const rel = t > durSec ? Math.exp(-(t - durSec) * 9.0) : 1;
      const bright = Math.exp(-t * 3.8);
      let w =
        Math.sin(TWO_PI * f * t) +
        0.65 * bright * Math.sin(TWO_PI * f * 2 * t) +
        0.38 * bright * Math.sin(TWO_PI * f * 3 * t) +
        0.22 * bright * Math.sin(TWO_PI * f * 4 * t);
      return per * atk * rel * (w * 0.46);
    });
  }
}

/* 11. Resonant Timpani Drum Pulse (Zone 3 Boss Rhythm) */
function addTimpani(track, startSec, baseFreq = 110, amp = 0.30, rng) {
  track.add(startSec, 0.34, (t) => {
    const atk = Math.min(1, t / 0.004);
    const pitchEnv = baseFreq * (1 + 0.38 * Math.exp(-t * 36));
    const phase = TWO_PI * (baseFreq * t + (0.38 * baseFreq / 36) * (1 - Math.exp(-t * 36)));
    const drum =
      Math.sin(phase) * Math.exp(-t * 7.5) +
      0.32 * Math.sin(phase * 1.5) * Math.exp(-t * 14.0);
    const mallet = (rng ? rng() : 0) * Math.exp(-t * 95) * 0.22;
    return amp * atk * (drum + mallet);
  });
}

/* Light circular room reverb + soft limiter -> Int16 PCM WAV */
function applyRoomReverbAndNormalize(buf, sampleRate, targetPeak = 0.84) {
  const N = buf.length;
  const out = new Float32Array(N);
  const taps = [
    { d: Math.round(0.037 * sampleRate), g: 0.14 },
    { d: Math.round(0.071 * sampleRate), g: 0.09 },
    { d: Math.round(0.113 * sampleRate), g: 0.06 },
  ];
  for (let i = 0; i < N; i++) {
    let s = buf[i];
    for (const tap of taps) {
      s += buf[(i - tap.d + N) % N] * tap.g;
    }
    out[i] = s;
  }

  let peak = 0;
  for (let i = 0; i < N; i++) {
    const a = Math.abs(out[i]);
    if (a > peak) peak = a;
  }
  const scale = peak > 0.001 ? targetPeak / peak : 1;
  const pcm = new Int16Array(N);
  for (let i = 0; i < N; i++) {
    // Gentle warm soft-clipping
    const v = Math.tanh(out[i] * scale * 1.05);
    pcm[i] = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  }
  return pcm;
}

function encodeWavMono16(pcm, sampleRate) {
  const dataLen = pcm.length * 2;
  const wav = Buffer.alloc(44 + dataLen);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataLen, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < pcm.length; i++) {
    wav.writeInt16LE(pcm[i], 44 + i * 2);
  }
  return wav;
}

/* ==========================================================================
   TRACK 1: bgm_zone_1.wav (Lv.1–4 · 108 BPM · C Major Pentatonic · 17.78s)
   Cheerful mountain trail adventure: Marimba lead + Guitar arpeggio + Bass + Shaker
   ========================================================================== */
function composeZone1() {
  const sampleRate = 22050;
  const bpm = 108;
  const beat = 60 / bpm;
  const totalBeats = 32; // 8 bars of 4/4 (17.78s -> ~784 KB < 800 KB)
  const track = createLoopBuffer(totalBeats * beat, sampleRate);
  const rng = makeRng(101);

  // 8-bar progression: C -> G -> Am -> F | C -> G -> F -> G (bright uplifting loop)
  const chords = [
    { bass: 'C3', arp: ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'G4', 'E4'] },
    { bass: 'G2', arp: ['G3', 'B3', 'D4', 'G4', 'D4', 'B3', 'D4', 'B3'] },
    { bass: 'A2', arp: ['A3', 'C4', 'E4', 'A4', 'E4', 'C4', 'E4', 'C4'] },
    { bass: 'F2', arp: ['F3', 'A3', 'C4', 'F4', 'C4', 'A3', 'C4', 'A3'] },
    { bass: 'C3', arp: ['C4', 'E4', 'G4', 'C5', 'E5', 'C5', 'G4', 'E4'] },
    { bass: 'G2', arp: ['G3', 'B3', 'D4', 'G4', 'B4', 'G4', 'D4', 'B3'] },
    { bass: 'F2', arp: ['F3', 'A3', 'C4', 'F4', 'A4', 'F4', 'C4', 'A3'] },
    { bass: 'G2', arp: ['G3', 'B3', 'D4', 'G4', 'D4', 'G4', 'B4', 'D5'] },
  ];

  // Bouncy C-major pentatonic marimba/kalimba melody: [beatOffset, note, durBeats]
  const melody = [
    // Phrase A (bars 1–4)
    [0.0, 'E5', 0.75], [0.75, 'G5', 0.75], [1.5, 'A5', 0.5], [2.0, 'G5', 1.0], [3.0, 'E5', 0.75],
    [4.0, 'D5', 0.75], [4.75, 'E5', 0.75], [5.5, 'G5', 0.5], [6.0, 'D5', 1.5], [7.5, 'E5', 0.5],
    [8.0, 'C5', 0.75], [8.75, 'D5', 0.75], [9.5, 'E5', 0.5], [10.0, 'A5', 1.0], [11.0, 'G5', 0.75],
    [12.0, 'A5', 0.75], [12.75, 'G5', 0.75], [13.5, 'E5', 0.5], [14.0, 'D5', 1.25], [15.5, 'C5', 0.5],
    // Phrase B (bars 5–8 — joyful climb & resolution!)
    [16.0, 'G5', 0.75], [16.75, 'A5', 0.75], [17.5, 'C6', 0.5], [18.0, 'A5', 1.0], [19.0, 'G5', 0.75],
    [20.0, 'E5', 0.5], [20.5, 'G5', 0.5], [21.0, 'A5', 1.0], [22.0, 'G5', 1.0], [23.0, 'D5', 0.75],
    [24.0, 'C5', 0.75], [24.75, 'E5', 0.75], [25.5, 'G5', 0.5], [26.0, 'A5', 1.0], [27.0, 'C6', 1.0],
    [28.0, 'A5', 0.75], [28.75, 'G5', 0.75], [29.5, 'E5', 0.5], [30.0, 'D5', 1.0], [31.0, 'G5', 0.75],
  ];

  for (let bar = 0; bar < 8; bar++) {
    const ch = chords[bar];
    const barStart = bar * 4 * beat;
    // Plucked guitar 8th-note arpeggio
    for (let step = 0; step < 8; step++) {
      addPluckGuitar(track, barStart + step * 0.5 * beat, ch.arp[step], 0.65 * beat, 0.13);
    }
    // Bouncy acoustic bass (root on beat 1 & 2.5, fifth/octave groove on beat 4)
    addWarmBass(track, barStart, ch.bass, 1.4 * beat, 0.26);
    addWarmBass(track, barStart + 2.0 * beat, ch.bass, 1.1 * beat, 0.22);
    addWarmBass(track, barStart + 3.5 * beat, ch.arp[0], 0.45 * beat, 0.16);
    // Light crisp shaker & gentle wood tap
    for (let s = 0; s < 8; s++) {
      addShaker(track, barStart + s * 0.5 * beat, s % 2 === 1 ? 0.065 : 0.032, rng);
    }
    addWoodTap(track, barStart + 1.0 * beat, 780, 0.06);
    addWoodTap(track, barStart + 3.0 * beat, 860, 0.075);
  }

  for (const [bOff, note, durB] of melody) {
    addMarimba(track, bOff * beat, note, durB * beat, 0.25);
  }

  return encodeWavMono16(applyRoomReverbAndNormalize(track.buf, sampleRate, 0.82), sampleRate);
}

/* ==========================================================================
   TRACK 2: bgm_zone_2.wav (Lv.5–7 · 94 BPM · D Major · 20.43s)
   Cool majestic focused expedition: Flute/Bell lead + Rhodes Piano Pad + Bass + Brush
   ========================================================================== */
function composeZone2() {
  const sampleRate = 16000; // Crisp warm 16kHz mono -> 653 KB (< 800 KB) for full 20.43s 8-bar loop!
  const bpm = 94;
  const beat = 60 / bpm;
  const totalBeats = 32; // 8 bars of 4/4 (20.43s)
  const track = createLoopBuffer(totalBeats * beat, sampleRate);
  const rng = makeRng(202);

  // 8-bar alpine progression in D Major: Dmaj7 -> A/C# -> Bm7 -> Gmaj7 | Em7 -> A7sus4 -> Dmaj7 -> Asus4
  const chords = [
    { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['D4', 'A4', 'F#4', 'A4'] },
    { bass: 'A2', pad: ['C#3', 'E3', 'A3', 'B3'], arp: ['E4', 'A4', 'C#5', 'A4'] },
    { bass: 'B2', pad: ['B2', 'D3', 'F#3', 'A3'], arp: ['D4', 'F#4', 'B4', 'F#4'] },
    { bass: 'G2', pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'B4', 'D5', 'B4'] },
    { bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'G4'] },
    { bass: 'A2', pad: ['A3', 'D4', 'E4', 'G4'], arp: ['A4', 'D5', 'E5', 'A4'] },
    { bass: 'D2', pad: ['D3', 'F#3', 'A3', 'E4'], arp: ['F#4', 'A4', 'D5', 'A4'] },
    { bass: 'A2', pad: ['A3', 'C#4', 'E4', 'A4'], arp: ['E4', 'A4', 'C#5', 'E5'] },
  ];

  // Expressive airy alpine flute + crystal bell melody
  const melody = [
    [0.0, 'F#5', 1.5], [1.5, 'A5', 0.5], [2.0, 'B5', 1.0], [3.0, 'A5', 1.0],
    [4.0, 'E5', 1.5], [5.5, 'F#5', 0.5], [6.0, 'A5', 2.0],
    [8.0, 'D5', 1.0], [9.0, 'F#5', 1.0], [10.0, 'A5', 1.5], [11.5, 'F#5', 0.5],
    [12.0, 'G5', 1.5], [13.5, 'F#5', 0.5], [14.0, 'E5', 1.75],
    [16.0, 'G5', 1.0], [17.0, 'A5', 1.0], [18.0, 'B5', 1.5], [19.5, 'D6', 0.5],
    [20.0, 'C#6', 1.5], [21.5, 'B5', 0.5], [22.0, 'A5', 1.75],
    [24.0, 'F#5', 1.0], [25.0, 'E5', 0.75], [25.75, 'D5', 0.75], [26.5, 'F#5', 1.5],
    [28.0, 'E5', 1.5], [29.5, 'F#5', 0.5], [30.0, 'E5', 1.75],
  ];

  for (let bar = 0; bar < 8; bar++) {
    const ch = chords[bar];
    const barStart = bar * 4 * beat;
    addPianoPad(track, barStart, ch.pad, 3.8 * beat, 0.22);
    // Delicate bell-harp quarter-note arpeggio
    for (let s = 0; s < 4; s++) {
      addPluckGuitar(track, barStart + s * beat + 0.5 * beat, ch.arp[s], 1.1 * beat, 0.085);
    }
    // Deep steady warm bass
    addWarmBass(track, barStart, ch.bass, 2.4 * beat, 0.27);
    addWarmBass(track, barStart + 2.5 * beat, ch.bass, 1.3 * beat, 0.19);
    // Gentle rhythmic brush pulse
    addBrushPulse(track, barStart + 1.0 * beat, 0.042, rng);
    addBrushPulse(track, barStart + 2.5 * beat, 0.032, rng);
    addBrushPulse(track, barStart + 3.0 * beat, 0.048, rng);
  }

  for (const [bOff, note, durB] of melody) {
    addFluteBell(track, bOff * beat, note, durB * beat, 0.21);
  }

  return encodeWavMono16(applyRoomReverbAndNormalize(track.buf, sampleRate, 0.80), sampleRate);
}

/* ==========================================================================
   TRACK 3: bgm_zone_3.wav (Lv.8–10 & Olympus Mons · 116 BPM · A Minor · 16.55s)
   Epic summit boss battle: Synth Strings + Subtle Brass Stabs + Driving Bass + Timpani
   ========================================================================== */
function composeZone3() {
  const sampleRate = 22050;
  const bpm = 116;
  const beat = 60 / bpm;
  const totalBeats = 32; // 8 bars of 4/4 (16.55s -> ~730 KB < 800 KB)
  const track = createLoopBuffer(totalBeats * beat, sampleRate);
  const rng = makeRng(303);

  // Dramatic heroic A-minor boss progression: Am -> F -> C -> G | Am -> F -> Dm -> E7
  const chords = [
    { bass: 'A2', timp: 110.0, brass: ['A3', 'C4', 'E4'], arp: ['A3', 'E4', 'A4', 'C5'] },
    { bass: 'F2', timp: 87.31, brass: ['F3', 'A3', 'C4'], arp: ['F3', 'C4', 'F4', 'A4'] },
    { bass: 'C3', timp: 130.81, brass: ['C4', 'E4', 'G4'], arp: ['C4', 'G4', 'C5', 'E5'] },
    { bass: 'G2', timp: 98.0, brass: ['G3', 'B3', 'D4'], arp: ['G3', 'D4', 'G4', 'B4'] },
    { bass: 'A2', timp: 110.0, brass: ['A3', 'C4', 'E4'], arp: ['A3', 'E4', 'A4', 'C5'] },
    { bass: 'F2', timp: 87.31, brass: ['F3', 'A3', 'C4'], arp: ['F3', 'C4', 'F4', 'A4'] },
    { bass: 'D2', timp: 73.42, brass: ['D3', 'F3', 'A3'], arp: ['D4', 'F4', 'A4', 'D5'] },
    { bass: 'E2', timp: 82.41, brass: ['E3', 'G#3', 'B3'], arp: ['E4', 'G#4', 'B4', 'E5'] },
  ];

  // Soaring heroic string lead melody
  const melody = [
    [0.0, 'A4', 1.5], [1.5, 'C5', 0.5], [2.0, 'E5', 1.5], [3.5, 'D5', 0.5],
    [4.0, 'C5', 1.5], [5.5, 'A4', 0.5], [6.0, 'C5', 2.0],
    [8.0, 'G5', 1.5], [9.5, 'E5', 0.5], [10.0, 'D5', 1.0], [11.0, 'C5', 1.0],
    [12.0, 'D5', 1.5], [13.5, 'E5', 0.5], [14.0, 'B4', 1.75],
    [16.0, 'A4', 1.0], [17.0, 'C5', 0.5], [17.5, 'E5', 0.5], [18.0, 'A5', 1.5], [19.5, 'G5', 0.5],
    [20.0, 'F5', 1.5], [21.5, 'E5', 0.5], [22.0, 'C5', 1.75],
    [24.0, 'D5', 1.0], [25.0, 'F5', 1.0], [26.0, 'A5', 1.5], [27.5, 'F5', 0.5],
    [28.0, 'E5', 1.5], [29.5, 'D5', 0.5], [30.0, 'E5', 1.75],
  ];

  for (let bar = 0; bar < 8; bar++) {
    const ch = chords[bar];
    const barStart = bar * 4 * beat;

    // Sustained low string pad chord for cinematic tension
    for (const n of ch.brass) {
      addSynthStrings(track, barStart, n, 3.85 * beat, 0.085);
    }

    // Subtle brass stabs on dramatic beats (beat 1 & beat 2.5)
    addBrassStab(track, barStart, ch.brass, 0.55 * beat, 0.14);
    addBrassStab(track, barStart + 2.5 * beat, ch.brass, 0.45 * beat, 0.11);

    // Driving 8th-note staccato ostinato bass + plucked pulse
    for (let s = 0; s < 8; s++) {
      addWarmBass(track, barStart + s * 0.5 * beat, ch.bass, 0.42 * beat, s % 2 === 0 ? 0.25 : 0.15);
      addPluckGuitar(track, barStart + s * 0.5 * beat, ch.arp[s % 4], 0.35 * beat, 0.07);
    }

    // Epic timpani drum pattern (1, 2.5, 3, + roll into next bar on bar 4 & 8)
    addTimpani(track, barStart + 0.0 * beat, ch.timp, 0.32, rng);
    addTimpani(track, barStart + 1.5 * beat, ch.timp, 0.19, rng);
    addTimpani(track, barStart + 2.5 * beat, ch.timp, 0.26, rng);
    addTimpani(track, barStart + 3.0 * beat, ch.timp * 1.12, 0.22, rng);
    if (bar === 3 || bar === 7) {
      addTimpani(track, barStart + 3.5 * beat, ch.timp * 1.25, 0.28, rng);
    }
    // Crisp hi-hat/shaker drive
    for (let s = 0; s < 8; s++) {
      addShaker(track, barStart + s * 0.5 * beat, s % 2 === 0 ? 0.045 : 0.028, rng);
    }
  }

  for (const [bOff, note, durB] of melody) {
    addSynthStrings(track, bOff * beat, note, durB * beat, 0.21);
  }

  return encodeWavMono16(applyRoomReverbAndNormalize(track.buf, sampleRate, 0.84), sampleRate);
}

function updateMobileManifest() {
  const src = `/* Auto-generated — Static Metro Audio Assets (6 SFX + 3 Multi-Instrument BGM WAVs) */
export const EXPEDITION_SFX = {
  correct: require('./sfx_correct.wav'),
  wrong: require('./sfx_wrong.wav'),
  combo: require('./sfx_combo.wav'),
  step_pos: require('./sfx_step_pos.wav'),
  summit_fanfare: require('./sfx_summit_fanfare.wav'),
  chest_unlock: require('./sfx_chest_unlock.wav'),
};

export const EXPEDITION_BGM = {
  bgm_zone_1: require('./bgm/bgm_zone_1.wav'),
  bgm_zone_2: require('./bgm/bgm_zone_2.wav'),
  bgm_zone_3: require('./bgm/bgm_zone_3.wav'),
};

export default {
  sfx: EXPEDITION_SFX,
  bgm: EXPEDITION_BGM,
};
`;
  fs.writeFileSync(MOB_MANIFEST, src, 'utf8');
}

function main() {
  fs.mkdirSync(WEB_BGM_DIR, { recursive: true });
  fs.mkdirSync(MOB_BGM_DIR, { recursive: true });

  const tracks = [
    { id: 'bgm_zone_1', label: 'Lv.1-4 Cheerful Adventure (108 BPM C Maj)', build: composeZone1 },
    { id: 'bgm_zone_2', label: 'Lv.5-7 Majestic Alpine Focus (94 BPM D Maj)', build: composeZone2 },
    { id: 'bgm_zone_3', label: 'Lv.8-10 & Mars Epic Boss (116 BPM A Min)', build: composeZone3 },
  ];

  let totalBytes = 0;
  for (const t of tracks) {
    const wav = t.build();
    const kb = (wav.length / 1024).toFixed(1);
    if (wav.length >= 800 * 1024) {
      throw new Error(`Track ${t.id}.wav exceeded 800 KB limit: ${kb} KB`);
    }
    fs.writeFileSync(path.join(WEB_BGM_DIR, `${t.id}.wav`), wav);
    fs.writeFileSync(path.join(MOB_BGM_DIR, `${t.id}.wav`), wav);
    totalBytes += wav.length;
    console.log(`OK ${t.id}.wav (${kb} KB) — ${t.label}`);
  }

  updateMobileManifest();
  console.log(`BGM_BUILD_OK: 3 multi-instrument WAV tracks ready in Web & Mobile (${(totalBytes / 1024).toFixed(1)} KB total).`);
}

main();
