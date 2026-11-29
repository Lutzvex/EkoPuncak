/* ==========================================================================
   EkoPuncak — Mesin Audio Ekspedisi Bebas Hak Cipta (Multi-Instrument BGM WAV + SFX)
   File: src/core/expedition-audio.js
   --------------------------------------------------------------------------
   - 6 SFX sintetis jernih via Web Audio API:
     correct, wrong, combo, step_pos, summit_fanfare, chest_unlock
   - 3 Zona BGM multi-instrumen bebas hak cipta (default volume 35% / 0.35):
     * assets/audio/bgm/bgm_zone_1.wav (Lv.1-4 ceria petualangan, 108 BPM C Maj)
     * assets/audio/bgm/bgm_zone_2.wav (Lv.5-7 megah fokus alpine, 94 BPM D Maj)
     * assets/audio/bgm/bgm_zone_3.wav (Lv.8-10 & Mars epik boss, 116 BPM A Min)
   - Penanganan autoplay policy browser: otomatis mencoba putar saat masuk peta,
     dan bila diblokir browser langsung memasang unlock listener sekali-pakai
     sehingga begitu user klik kartu gunung / tombol "Mulai" Pos, musik langsung
     mengalir halus di peta maupun selama Kuis Pos!
   - Toggle SFX dan BGM terpisah penuh dan tersinkron ke profil/Supabase.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;
  const DEFAULT_BGM_VOLUME = 0.35;
  const BGM_PATHS = {
    bgm_zone_1: 'assets/audio/bgm/bgm_zone_1.wav',
    bgm_zone_2: 'assets/audio/bgm/bgm_zone_2.wav',
    bgm_zone_3: 'assets/audio/bgm/bgm_zone_3.wav',
  };

  let ctx = null;
  let activeZone = null;
  let bgmHtmlAudio = null;
  let pendingUnlockZone = null;
  let unlockListenersAttached = false;

  function getAudioCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function isSfxEnabled() {
    const prefs = (EK.store && EK.store.get && EK.store.get().prefs) || {};
    if (prefs.expeditionSfx === false) return false;
    if (prefs.sound === false && prefs.expeditionSfx === undefined) return false;
    return true;
  }

  function isBgmEnabled() {
    const prefs = (EK.store && EK.store.get && EK.store.get().prefs) || {};
    if (prefs.expeditionBgm === false) return false;
    return true;
  }

  function scheduleTone(c, { freq, freqEnd, startOffset = 0, dur = 0.14, gain = 0.18, type = 'sine' }) {
    try {
      const now = c.currentTime + startOffset;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd && freqEnd !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + Math.min(0.02, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  function playSfx(name, extra = {}) {
    if (!isSfxEnabled()) return false;
    const c = getAudioCtx();
    if (!c) return false;

    if (name === 'correct') {
      scheduleTone(c, { freq: 523.25, startOffset: 0.0, dur: 0.12, gain: 0.16, type: 'triangle' });
      scheduleTone(c, { freq: 659.25, startOffset: 0.06, dur: 0.14, gain: 0.18, type: 'triangle' });
      scheduleTone(c, { freq: 783.99, startOffset: 0.12, dur: 0.18, gain: 0.2, type: 'sine' });
      return true;
    }

    if (name === 'wrong') {
      scheduleTone(c, { freq: 245, freqEnd: 205, startOffset: 0.0, dur: 0.14, gain: 0.15, type: 'triangle' });
      scheduleTone(c, { freq: 196, freqEnd: 162, startOffset: 0.11, dur: 0.17, gain: 0.14, type: 'triangle' });
      return true;
    }

    if (name === 'combo') {
      const boost = Math.min(4, Math.max(0, (Number(extra.combo) || 2) - 2));
      const mul = Math.pow(1.06, boost);
      scheduleTone(c, { freq: 587.33 * mul, startOffset: 0.0, dur: 0.11, gain: 0.15, type: 'triangle' });
      scheduleTone(c, { freq: 739.99 * mul, startOffset: 0.055, dur: 0.11, gain: 0.17, type: 'triangle' });
      scheduleTone(c, { freq: 880.0 * mul, startOffset: 0.11, dur: 0.13, gain: 0.19, type: 'sine' });
      scheduleTone(c, { freq: 1174.66 * mul, startOffset: 0.165, dur: 0.2, gain: 0.21, type: 'sine' });
      return true;
    }

    if (name === 'step_pos') {
      scheduleTone(c, { freq: 340, freqEnd: 620, startOffset: 0.0, dur: 0.12, gain: 0.16, type: 'sine' });
      return true;
    }

    if (name === 'summit_fanfare') {
      scheduleTone(c, { freq: 523.25, startOffset: 0.0, dur: 0.16, gain: 0.17, type: 'triangle' });
      scheduleTone(c, { freq: 659.25, startOffset: 0.13, dur: 0.16, gain: 0.18, type: 'triangle' });
      scheduleTone(c, { freq: 783.99, startOffset: 0.26, dur: 0.16, gain: 0.19, type: 'triangle' });
      scheduleTone(c, { freq: 1046.5, startOffset: 0.39, dur: 0.38, gain: 0.22, type: 'sine' });
      scheduleTone(c, { freq: 523.25, startOffset: 0.39, dur: 0.38, gain: 0.12, type: 'triangle' });
      scheduleTone(c, { freq: 783.99, startOffset: 0.39, dur: 0.38, gain: 0.11, type: 'sine' });
      return true;
    }

    if (name === 'chest_unlock') {
      scheduleTone(c, { freq: 659.25, startOffset: 0.0, dur: 0.15, gain: 0.15, type: 'sine' });
      scheduleTone(c, { freq: 880.0, startOffset: 0.08, dur: 0.17, gain: 0.17, type: 'sine' });
      scheduleTone(c, { freq: 1046.5, startOffset: 0.16, dur: 0.19, gain: 0.19, type: 'triangle' });
      scheduleTone(c, { freq: 1318.51, startOffset: 0.24, dur: 0.28, gain: 0.21, type: 'sine' });
      return true;
    }

    return false;
  }

  function resolveZone(zoneOrLevel) {
    if (typeof zoneOrLevel === 'string' && BGM_PATHS[zoneOrLevel]) return zoneOrLevel;
    const lv = Number(zoneOrLevel) || 1;
    if (lv <= 4) return 'bgm_zone_1';
    if (lv <= 7) return 'bgm_zone_2';
    return 'bgm_zone_3';
  }

  function detachUnlockListeners() {
    if (!unlockListenersAttached || typeof window === 'undefined') return;
    unlockListenersAttached = false;
    try {
      window.removeEventListener('pointerdown', handleAutoplayUnlock, true);
      window.removeEventListener('click', handleAutoplayUnlock, true);
      window.removeEventListener('keydown', handleAutoplayUnlock, true);
    } catch (e) {}
  }

  function handleAutoplayUnlock() {
    const zone = pendingUnlockZone || activeZone;
    detachUnlockListeners();
    pendingUnlockZone = null;
    if (!zone || !isBgmEnabled()) return;
    if (bgmHtmlAudio && activeZone === zone) {
      bgmHtmlAudio.volume = DEFAULT_BGM_VOLUME;
      bgmHtmlAudio.loop = true;
      const p = bgmHtmlAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      startBgm(zone);
    }
  }

  function attachUnlockListeners(zone) {
    pendingUnlockZone = zone;
    if (unlockListenersAttached || typeof window === 'undefined') return;
    unlockListenersAttached = true;
    try {
      window.addEventListener('pointerdown', handleAutoplayUnlock, true);
      window.addEventListener('click', handleAutoplayUnlock, true);
      window.addEventListener('keydown', handleAutoplayUnlock, true);
    } catch (e) {}
  }

  function stopBgm() {
    detachUnlockListeners();
    pendingUnlockZone = null;
    if (bgmHtmlAudio) {
      try {
        bgmHtmlAudio.pause();
        bgmHtmlAudio.currentTime = 0;
      } catch (e) {}
      bgmHtmlAudio = null;
    }
    activeZone = null;
  }

  function unlockBgm(zoneOrLevel = null) {
    if (!isBgmEnabled()) return false;
    const targetZone = zoneOrLevel !== null ? resolveZone(zoneOrLevel) : (pendingUnlockZone || activeZone || 'bgm_zone_1');
    if (bgmHtmlAudio && activeZone === targetZone) {
      try {
        bgmHtmlAudio.volume = DEFAULT_BGM_VOLUME;
        bgmHtmlAudio.loop = true;
        if (bgmHtmlAudio.paused) {
          const p = bgmHtmlAudio.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
        detachUnlockListeners();
        pendingUnlockZone = null;
        return true;
      } catch (e) {}
    }
    return startBgm(targetZone);
  }

  function startBgm(zoneOrLevel = 1) {
    const zone = resolveZone(zoneOrLevel);
    if (!isBgmEnabled()) {
      stopBgm();
      return false;
    }
    // Jika zona sama sudah aktif & sedang diputar, biarkan lanjut mulus tanpa restart!
    if (activeZone === zone && bgmHtmlAudio) {
      bgmHtmlAudio.volume = DEFAULT_BGM_VOLUME;
      bgmHtmlAudio.loop = true;
      if (bgmHtmlAudio.paused) {
        try {
          const playProm = bgmHtmlAudio.play();
          if (playProm && typeof playProm.catch === 'function') {
            playProm.catch(() => attachUnlockListeners(zone));
          }
        } catch (e) {
          attachUnlockListeners(zone);
        }
      }
      return true;
    }

    stopBgm();
    activeZone = zone;
    const url = BGM_PATHS[zone] || BGM_PATHS.bgm_zone_1;

    if (typeof Audio === 'function') {
      try {
        const el = new Audio(url);
        el.loop = true;
        el.preload = 'auto';
        el.volume = DEFAULT_BGM_VOLUME;
        bgmHtmlAudio = el;
        const playProm = el.play();
        if (playProm && typeof playProm.then === 'function') {
          playProm
            .then(() => {
              detachUnlockListeners();
              pendingUnlockZone = null;
            })
            .catch(() => {
              // Browser autoplay policy blocked before gesture -> unlock automatically on first click!
              if (activeZone === zone && isBgmEnabled()) {
                attachUnlockListeners(zone);
              }
            });
        }
        return true;
      } catch (e) {
        bgmHtmlAudio = null;
      }
    }
    return false;
  }

  function syncWithPrefs(zoneOrLevel = null) {
    if (!isBgmEnabled()) {
      stopBgm();
    } else if (zoneOrLevel !== null) {
      startBgm(zoneOrLevel);
    }
  }

  window.EK.expeditionAudio = Object.freeze({
    DEFAULT_BGM_VOLUME,
    BGM_PATHS: Object.freeze({ ...BGM_PATHS }),
    SFX_NAMES: Object.freeze(['correct', 'wrong', 'combo', 'step_pos', 'summit_fanfare', 'chest_unlock']),
    BGM_ZONES: Object.freeze(['bgm_zone_1', 'bgm_zone_2', 'bgm_zone_3']),
    isSfxEnabled,
    isBgmEnabled,
    resolveZone,
    playSfx,
    startBgm,
    unlockBgm,
    stopBgm,
    syncWithPrefs,
    getActiveZone: () => activeZone,
  });
})();
