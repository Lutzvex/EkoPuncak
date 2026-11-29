/* =========================================================
   EkoPuncak — Audio FX (Web Audio API, tanpa file audio)
   Suara klik, jawaban benar/salah, XP, level up & puncak.
   Menghormati preferensi `prefs.sound` di Pengaturan.
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;
  let ctx = null;
  let lastClick = 0;

  const enabled = () => {
    try {
      const S = EK.state && EK.state.get && EK.state.get();
      if (S && S.prefs) return S.prefs.sound !== false;
    } catch (e) { /* state belum siap */ }
    return true;
  };

  const getCtx = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  };

  /** Mainkan satu nada sederhana */
  const tone = (freq, start, dur, type = 'sine', gain = 0.12) => {
    const c = getCtx();
    if (!c) return;
    const t0 = c.currentTime + start;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  };

  const play = (fn) => {
    if (!enabled()) return;
    const c = getCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    try { fn(); } catch (e) { /* abaikan */ }
  };

  EK.audio = {
    click() {
      const now = performance.now();
      if (now - lastClick < 60) return;
      lastClick = now;
      play(() => tone(520, 0, 0.06, 'triangle', 0.06));
    },
    correct() {
      play(() => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.1, 0.22, 'triangle'); });
    },
    wrong() {
      play(() => { tone(220, 0, 0.16, 'sawtooth', 0.05); tone(180, 0.12, 0.24, 'sawtooth', 0.05); });
    },
    xp() {
      play(() => { tone(880, 0, 0.08, 'square', 0.04); tone(1320, 0.07, 0.12, 'square', 0.04); });
    },
    levelUp() {
      play(() => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle')));
    },
    summit() {
      play(() => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.1, 0.32, 'triangle', 0.1)));
    },
    test() { this.correct(); },
  };

  /* Klik global pada tombol 3D — memberi rasa "tactile" ala Duolingo */
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest && e.target.closest('.btn:not(:disabled), .opt:not(:disabled), .node-btn:not(:disabled), .choice, .toggle')) {
      EK.audio.click();
    }
  }, { passive: true });
})();
