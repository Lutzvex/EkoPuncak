#!/usr/bin/env node
/**
 * EkoPuncak — Copyright-Free Procedural WAV Audio Generator (Zero External Deps)
 * -------------------------------------------------------------------------------
 * Generates:
 *   1. 6 crisp SFX WAV files (total < 150 KB) in ekopuncak-mobile/assets/audio/:
 *        sfx_correct.wav, sfx_wrong.wav, sfx_combo.wav,
 *        sfx_step_pos.wav, sfx_summit_fanfare.wav, sfx_chest_unlock.wav
 *   2. 3 lightweight seamless ambient chord loop WAVs in ekopuncak-mobile/assets/audio/bgm/:
 *        bgm_zone_1.wav (Lv.1-4 santai/akustik),
 *        bgm_zone_2.wav (Lv.5-7 angin pegunungan fokus),
 *        bgm_zone_3.wav (Lv.8-10 & Mars epik)
 *   3. Static Metro require() manifest at ekopuncak-mobile/assets/audio/manifest.js
 *   4. Placeholder folder + README at assets/audio/bgm/README.md for optional CC0 .mp3 overrides
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MOB_AUDIO_DIR = path.join(ROOT, 'ekopuncak-mobile', 'assets', 'audio');
const MOB_BGM_DIR = path.join(MOB_AUDIO_DIR, 'bgm');
const WEB_BGM_DIR = path.join(ROOT, 'assets', 'audio', 'bgm');

fs.mkdirSync(MOB_AUDIO_DIR, { recursive: true });
fs.mkdirSync(MOB_BGM_DIR, { recursive: true });
fs.mkdirSync(WEB_BGM_DIR, { recursive: true });

function encodeWav16Mono(samplesFloat, sampleRate) {
  const numSamples = samplesFloat.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(1, 22);  // Mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  buf.writeUInt16LE(2, 32);  // Block align
  buf.writeUInt16LE(16, 34); // Bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i += 1) {
    const s = Math.max(-1, Math.min(1, samplesFloat[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

function synthNotes(notes, durationSec, sampleRate = 16000) {
  const total = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(total);
  for (const n of notes) {
    const startIdx = Math.floor((n.start || 0) * sampleRate);
    const len = Math.floor((n.dur || 0.12) * sampleRate);
    const freq0 = n.freq;
    const freq1 = n.freqEnd || n.freq;
    const gain = n.gain || 0.35;
    const wave = n.wave || 'sine';
    const attack = Math.max(1, Math.floor((n.attack || 0.01) * sampleRate));
    const release = Math.max(1, Math.floor((n.release || 0.06) * sampleRate));

    let phase = 0;
    for (let i = 0; i < len && startIdx + i < total; i += 1) {
      const frac = i / Math.max(1, len - 1);
      const f = freq0 + (freq1 - freq0) * frac;
      phase += (2 * Math.PI * f) / sampleRate;

      let env = 1;
      if (i < attack) env = i / attack;
      else if (i > len - release) env = Math.max(0, (len - i) / release);

      let val = 0;
      if (wave === 'sine') {
        val = Math.sin(phase);
      } else if (wave === 'triangle') {
        val = (2 / Math.PI) * Math.asin(Math.sin(phase));
      } else if (wave === 'bell') {
        val = Math.sin(phase) * 0.72 + Math.sin(phase * 2) * 0.2 + Math.sin(phase * 3) * 0.08;
      } else if (wave === 'soft_square') {
        val = Math.sin(phase) * 0.75 + (Math.sin(phase * 3) / 3) * 0.25;
      }
      out[startIdx + i] += val * env * gain;
    }
  }
  // Soft limiter to prevent clipping
  for (let i = 0; i < total; i += 1) {
    out[i] = Math.tanh(out[i] * 1.15);
  }
  return out;
}

/* 1. Six Crisp SFX WAVs (16kHz Mono -> compact, clear, total < 100 KB!) */
const SFX_SPECS = {
  sfx_correct: {
    dur: 0.26,
    notes: [
      { freq: 523.25, start: 0.0, dur: 0.11, wave: 'bell', gain: 0.42 },
      { freq: 659.25, start: 0.06, dur: 0.13, wave: 'bell', gain: 0.44 },
      { freq: 783.99, start: 0.12, dur: 0.14, wave: 'bell', gain: 0.46 },
    ],
  },
  sfx_wrong: {
    dur: 0.28,
    notes: [
      { freq: 245, freqEnd: 210, start: 0.0, dur: 0.14, wave: 'triangle', gain: 0.36 },
      { freq: 196, freqEnd: 165, start: 0.11, dur: 0.16, wave: 'triangle', gain: 0.34 },
    ],
  },
  sfx_combo: {
    dur: 0.34,
    notes: [
      { freq: 587.33, start: 0.0, dur: 0.1, wave: 'bell', gain: 0.36 },
      { freq: 739.99, start: 0.06, dur: 0.1, wave: 'bell', gain: 0.38 },
      { freq: 880.0, start: 0.12, dur: 0.12, wave: 'bell', gain: 0.42 },
      { freq: 1174.66, start: 0.18, dur: 0.16, wave: 'bell', gain: 0.46 },
    ],
  },
  sfx_step_pos: {
    dur: 0.14,
    notes: [
      { freq: 340, freqEnd: 620, start: 0.0, dur: 0.12, wave: 'sine', gain: 0.44, attack: 0.006, release: 0.05 },
    ],
  },
  sfx_summit_fanfare: {
    dur: 0.72,
    notes: [
      { freq: 523.25, start: 0.0, dur: 0.16, wave: 'soft_square', gain: 0.32 },
      { freq: 659.25, start: 0.13, dur: 0.16, wave: 'soft_square', gain: 0.34 },
      { freq: 783.99, start: 0.26, dur: 0.16, wave: 'soft_square', gain: 0.36 },
      { freq: 1046.5, start: 0.39, dur: 0.32, wave: 'bell', gain: 0.46, release: 0.14 },
      { freq: 523.25, start: 0.39, dur: 0.32, wave: 'triangle', gain: 0.24, release: 0.14 },
      { freq: 783.99, start: 0.39, dur: 0.32, wave: 'sine', gain: 0.22, release: 0.14 },
    ],
  },
  sfx_chest_unlock: {
    dur: 0.48,
    notes: [
      { freq: 659.25, start: 0.0, dur: 0.14, wave: 'bell', gain: 0.34 },
      { freq: 880.0, start: 0.08, dur: 0.16, wave: 'bell', gain: 0.38 },
      { freq: 1046.5, start: 0.16, dur: 0.18, wave: 'bell', gain: 0.4 },
      { freq: 1318.51, start: 0.24, dur: 0.24, wave: 'bell', gain: 0.44, release: 0.12 },
    ],
  },
};

let totalSfxBytes = 0;
for (const [name, spec] of Object.entries(SFX_SPECS)) {
  const samples = synthNotes(spec.notes, spec.dur, 16000);
  const wav = encodeWav16Mono(samples, 16000);
  const outPath = path.join(MOB_AUDIO_DIR, `${name}.wav`);
  fs.writeFileSync(outPath, wav);
  totalSfxBytes += wav.length;
  console.log(`[SFX] ${name}.wav -> ${(wav.length / 1024).toFixed(1)} KB`);
}
console.log(`[SFX TOTAL] ${(totalSfxBytes / 1024).toFixed(1)} KB (limit < 150 KB)`);
if (totalSfxBytes >= 150 * 1024) {
  throw new Error(`Total SFX size ${(totalSfxBytes / 1024).toFixed(1)} KB exceeded 150 KB target!`);
}

/* 2. Three Seamless Ambient Chord Loop BGM WAVs (8kHz warm mellow pad -> ~64 KB each) */
function synthAmbientLoop(chords, loopSec = 4.0, sampleRate = 8000) {
  const total = Math.floor(loopSec * sampleRate);
  const out = new Float32Array(total);
  const segLen = total / chords.length;
  for (let i = 0; i < total; i += 1) {
    const t = i / sampleRate;
    const cIdx = Math.min(chords.length - 1, Math.floor(i / segLen));
    const localPos = (i % segLen) / segLen;
    // Smooth cosine crossfade envelope per chord segment for click-free seamless looping
    const segEnv = Math.sin(Math.PI * localPos);
    const lfo = 0.85 + 0.15 * Math.sin((2 * Math.PI * t) / loopSec);
    let sample = 0;
    for (const freq of chords[cIdx]) {
      // Exact integer cycle alignment over loopSec ensures 100% clickless wrap-around
      const alignedF = Math.round(freq * loopSec) / loopSec;
      sample += Math.sin(2 * Math.PI * alignedF * t) * 0.24;
      sample += Math.sin(2 * Math.PI * alignedF * 2 * t) * 0.05;
    }
    out[i] = Math.tanh(sample * (0.45 + 0.55 * segEnv) * lfo);
  }
  return out;
}

const BGM_SPECS = {
  // Zone 1 (Lv.1-4): Warm acoustic sunny major Cmaj7 -> Fmaj7
  bgm_zone_1: [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 349.23, 440.0],
  ],
  // Zone 2 (Lv.5-7): Focused airy alpine Sus2 / open fifths Dsus2 -> Asus2
  bgm_zone_2: [
    [146.83, 220.0, 293.66, 329.63],
    [164.81, 220.0, 329.63, 392.0],
  ],
  // Zone 3 (Lv.8-10 & Mars): Epic cinematic minor boss atmosphere Am -> Fmaj7/C
  bgm_zone_3: [
    [110.0, 164.81, 220.0, 261.63],
    [130.81, 174.61, 220.0, 329.63],
  ],
};

for (const [name, chords] of Object.entries(BGM_SPECS)) {
  const samples = synthAmbientLoop(chords, 4.0, 8000);
  const wav = encodeWav16Mono(samples, 8000);
  const outPath = path.join(MOB_BGM_DIR, `${name}.wav`);
  fs.writeFileSync(outPath, wav);
  console.log(`[BGM] ${name}.wav -> ${(wav.length / 1024).toFixed(1)} KB`);
}

/* 3. Static Metro require() Manifest for Mobile */
const manifestContent = `/* Auto-generated by scripts/generate-sfx-wav.mjs — Static Metro Audio Assets */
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
fs.writeFileSync(path.join(MOB_AUDIO_DIR, 'manifest.js'), manifestContent, 'utf8');
console.log('[OK] Wrote ekopuncak-mobile/assets/audio/manifest.js');

/* 4. Web CC0 BGM Override Folder README */
const webReadme = `# EkoPuncak — Folder BGM Ekspedisi Naik Gunung (Opsional CC0 .mp3)

Mesin audio EkoPuncak sudah membawa *ambient chord loop* sintetis bebas hak cipta secara default (langsung berjalan tanpa file tambahan).
Jika kelak ingin mengganti BGM dengan rekaman musik CC0 berformat \`.mp3\`, cukup letakkan file berikut di folder ini:

- \`bgm_zone_1.mp3\` — Zona 1 (Lv. 1–4: santai / akustik)
- \`bgm_zone_2.mp3\` — Zona 2 (Lv. 5–7: angin pegunungan fokus)
- \`bgm_zone_3.mp3\` — Zona 3 (Lv. 8–10 & Olympus Mons Mars: epik)

Mesin audio Web akan otomatis mendeteksi dan memutar file \`.mp3\` tersebut dengan volume bawaan 22%.
`;
fs.writeFileSync(path.join(WEB_BGM_DIR, 'README.md'), webReadme, 'utf8');
console.log('[DONE] EXPEDITION_AUDIO_ASSETS_OK');
