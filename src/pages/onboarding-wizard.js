/* ==========================================================================
   EkoPuncak — Interactive First-Time Onboarding Wizard (Mode Web App Mobile)
   7 Tahap: Welcome -> Intro Raka -> Jalur (20%) -> Pemahaman (40%) ->
            Target Multi-Select (60%) -> Ritme XP (80%) -> Gauge Rute (100%)
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const TRACK_OPTIONS = [
    {
      id: 'kelas10',
      grade: 10,
      emoji: '📘',
      title: 'Kelas 10 — Gunung Mikro & Pasar',
      sub: 'Kelangkaan, Permintaan & Penawaran, Elastisitas, Struktur Pasar',
      shortLabel: 'Kelas 10 · Mikro',
      tone: 'sky',
    },
    {
      id: 'kelas11',
      grade: 11,
      emoji: '🏛️',
      title: 'Kelas 11 — Gunung Makro & APBN',
      sub: 'Pendapatan Nasional, Inflasi, Kebijakan Fiskal & Moneter',
      shortLabel: 'Kelas 11 · Makro',
      tone: 'indigo',
    },
    {
      id: 'kelas12',
      grade: 12,
      emoji: '⚖️',
      title: 'Kelas 12 — Puncak Akuntansi & Ekonomi Digital',
      sub: 'Siklus Akuntansi Jasa & Dagang, Neraca Saldo, Ekonomi Digital',
      shortLabel: 'Kelas 12 · Akuntansi',
      tone: 'emerald',
    },
    {
      id: 'utbk',
      grade: 12,
      emoji: '🎯',
      title: 'Ekspedisi Lengkap (Persiapan TKA / UTBK-SNBT)',
      sub: 'Lintas Fase E–F: Penguatan soal HOTS Mikro, Makro, dan Akuntansi',
      shortLabel: 'TKA / UTBK-SNBT',
      tone: 'amber',
    },
  ];

  const LEVEL_OPTIONS = [
    { id: 'dasar', bars: 1, title: 'Baru Mulai dari Dasar', sub: 'Butuh penjelasan konsep pelan-pelan dari awal' },
    { id: 'kurva', bars: 2, title: 'Paham Teori, Bingung Hitungan & Kurva', sub: 'Mau fokus latihan rumus, grafik pasar & jurnal' },
    { id: 'lancar', bars: 3, title: 'Cukup Lancar di Kelas', sub: 'Ingin mengasah konsistensi & kesiapan ulangan' },
    { id: 'puncak', bars: 4, title: 'Siap Kejar Skor Puncak', sub: 'Langsung tantang diri lewat kuis HOTS & Liga Zamrud' },
  ];

  const MOTIVATION_OPTIONS = [
    { id: 'rapor', ico: 'award', cls: 'ob-ico-green', label: 'Mendongkrak Nilai Rapor & Ujian Sekolah' },
    { id: 'rumus', ico: 'calculator', cls: 'ob-ico-sky', label: 'Menaklukkan Rumus Hitungan, Kurva & Siklus Akuntansi' },
    { id: 'utbk', ico: 'graduation-cap', cls: 'ob-ico-violet', label: 'Persiapan Lolos TKA & UTBK-SNBT ke PTN Impian' },
    { id: 'liga', ico: 'trophy', cls: 'ob-ico-amber', label: 'Berkompetisi di Liga Nasional & Belajar Bareng di Study Room' },
    { id: 'dunia_nyata', ico: 'wallet', cls: 'ob-ico-rose', label: 'Memahami Cara Kerja Uang, Pasar & Ekonomi Dunia Nyata' },
  ];

  const RITME_OPTIONS = [
    { minutes: 5, xp: 100, emoji: '🌱', time: '5 mnt / hari', tag: 'Santai', sub: 'Menjaga nyala streak belajar harian', rec: false },
    { minutes: 15, xp: 200, emoji: '🔥', time: '15 mnt / hari', tag: 'Rutin (Disarankan)', sub: 'Ritme ideal menamatkan 1 bab + kuis pos', rec: true },
    { minutes: 25, xp: 300, emoji: '⚡', time: '25 mnt / hari', tag: 'Serius', sub: 'Percepatan naik kelas & Liga Emas', rec: false },
    { minutes: 45, xp: 500, emoji: '🚀', time: '45 mnt / hari', tag: 'Ambis Puncak', sub: 'Intensif siap TKA / UTBK-SNBT & Liga Zamrud', rec: false },
  ];

  const PROGRESS_MAP = {
    '0': 0,
    '1A': 8,
    '1B': 14,
    '2': 20,
    '3': 40,
    '4': 60,
    '5': 80,
    '6': 100,
  };

  function feedback(kind = 'tap') {
    try {
      if (EK.sfx) {
        if (kind === 'success') EK.sfx.correct();
        else EK.sfx.click();
      }
    } catch (e) {}
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(kind === 'success' ? [14, 24, 18] : 10);
      }
    } catch (e) {}
  }

  function renderRakaMascot(mood = 'waving', compact = false) {
    const cls = `ob-raka-svg ob-raka-${mood} ${compact ? 'is-compact' : ''}`;
    return `
      <div class="${cls}" aria-hidden="true">
        <svg viewBox="0 0 120 120" width="${compact ? 64 : 132}" height="${compact ? 64 : 132}">
          <defs>
            <linearGradient id="obRakaCoat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#10B981" />
              <stop offset="100%" stop-color="#047857" />
            </linearGradient>
            <linearGradient id="obRakaBeanie" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#4F46E5" />
              <stop offset="100%" stop-color="#312E81" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="111" rx="34" ry="6" fill="rgba(15,23,42,0.12)" />
          <rect x="25" y="64" width="70" height="36" rx="14" fill="#EA580C" />
          <rect x="28" y="68" width="64" height="10" rx="5" fill="#F97316" />
          <path d="M32 76 C32 63 44 58 60 58 C76 58 88 63 88 76 L85 103 C85 107 80 109 60 109 C40 109 35 107 35 103 Z" fill="url(#obRakaCoat)" />
          <path d="M42 62 C48 69 72 69 78 62 L76 70 C68 75 52 75 44 70 Z" fill="#F59E0B" />
          <circle cx="60" cy="87" r="9" fill="#FFFFFF" stroke="#065F46" stroke-width="2.5" />
          <path d="M60 81 L64 87 L60 93 L56 87 Z" fill="#10B981" />
          <circle cx="60" cy="87" r="2" fill="#0F172A" />
          <circle cx="28" cy="84" r="8" fill="#FDBA74" stroke="#C2410C" stroke-width="1.5" />
          <circle cx="60" cy="43" r="23" fill="#FED7AA" stroke="#F59E0B" stroke-width="1.5" />
          <path d="M36 39 C37 21 48 15 60 15 C72 15 83 21 84 39 Z" fill="url(#obRakaBeanie)" />
          <rect x="34" y="34" width="52" height="9" rx="4.5" fill="#6366F1" />
          <path d="M55 28 L60 20 L65 28 Z" fill="#FFFFFF" />
          <circle cx="60" cy="13" r="5" fill="#F59E0B" />
          ${
            mood === 'excited' || mood === 'celebrate'
              ? '<path d="M47 46 Q51 41 55 46" stroke="#0F172A" stroke-width="3" stroke-linecap="round" fill="none" /><path d="M65 46 Q69 41 73 46" stroke="#0F172A" stroke-width="3" stroke-linecap="round" fill="none" />'
              : '<circle cx="51" cy="46" r="3.4" fill="#0F172A" /><circle cx="69" cy="46" r="3.4" fill="#0F172A" /><circle cx="52.2" cy="44.8" r="1.1" fill="#FFFFFF" /><circle cx="70.2" cy="44.8" r="1.1" fill="#FFFFFF" />'
          }
          <ellipse cx="44" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />
          <ellipse cx="76" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />
          ${
            mood === 'excited' || mood === 'celebrate'
              ? '<path d="M52 54 Q60 63 68 54 Z" fill="#E11D48" stroke="#9F1239" stroke-width="1.5" />'
              : '<path d="M52 54 Q60 60 68 54" stroke="#9A3412" stroke-width="2.6" stroke-linecap="round" fill="none" />'
          }
        </svg>
        ${mood === 'waving' || mood === 'celebrate' ? '<span class="ob-raka-wave-hand">👋</span>' : ''}
        ${mood === 'excited' || mood === 'celebrate' ? '<span class="ob-raka-sparkle">✨</span>' : ''}
      </div>
    `;
  }

  function renderWelcomeMountain() {
    return `
      <svg class="ob-mountain-svg" viewBox="0 0 360 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <linearGradient id="obSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D1FAE5" />
            <stop offset="100%" stop-color="#F8FAFC" />
          </linearGradient>
          <linearGradient id="obPeakMain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" />
            <stop offset="100%" stop-color="#065F46" />
          </linearGradient>
        </defs>
        <rect width="360" height="170" rx="22" fill="url(#obSky)" />
        <circle cx="68" cy="42" r="20" fill="#FEF3C7" />
        <g class="ob-cloud-drift">
          <rect x="34" y="28" width="54" height="14" rx="7" fill="#FFFFFF" opacity="0.9" />
          <rect x="240" y="34" width="66" height="16" rx="8" fill="#FFFFFF" opacity="0.88" />
        </g>
        <path d="M0 150 L92 78 L168 150 Z" fill="#94A3B8" opacity="0.4" />
        <path d="M210 150 L294 68 L360 142 L360 150 Z" fill="#64748B" opacity="0.35" />
        <path d="M58 164 L176 30 L296 164 Z" fill="url(#obPeakMain)" />
        <path d="M176 30 L152 62 L166 56 L176 66 L190 55 L202 62 Z" fill="#FFFFFF" />
        <path d="M176 30 L176 12" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round" />
        <path d="M177 12 L198 18 L177 25 Z" fill="#F59E0B" />
        <path d="M116 164 Q160 130 148 106 Q138 86 176 66" fill="none" stroke="#FEF08A" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round" />
      </svg>
    `;
  }

  function renderSignalBars(level, active) {
    return `
      <span class="ob-signal-box ${active ? 'is-active' : ''}" aria-hidden="true">
        ${[1, 2, 3, 4]
          .map((i) => `<span class="ob-sig-bar ${i <= level ? 'is-lit' : ''}" style="height:${6 + i * 4}px"></span>`)
          .join('')}
      </span>
    `;
  }

  function createWizardController() {
    const root = document.getElementById('onboardingWizardRoot');
    if (!root) return null;

    const state = {
      isOpen: false,
      stage: '0',
      track: 'kelas11',
      level: null,
      motivations: [],
      dailyTarget: 200,
    };

    const getTrackObj = () => TRACK_OPTIONS.find((t) => t.id === state.track) || TRACK_OPTIONS[1];
    const getRitmeObj = () => RITME_OPTIONS.find((r) => r.xp === state.dailyTarget) || RITME_OPTIONS[1];

    function setStage(nextStage, kind = 'tap') {
      feedback(kind);
      state.stage = nextStage;
      render();
    }

    function prevStage() {
      const map = { '1A': '0', '1B': '1A', '2': '1B', '3': '2', '4': '3', '5': '4', '6': '5' };
      if (map[state.stage]) setStage(map[state.stage], 'tap');
    }

    function open(initialStage = '0') {
      state.stage = initialStage || '0';
      state.isOpen = true;
      document.documentElement.classList.remove('ob-booting');
      document.body.classList.add('ob-wizard-active');
      root.hidden = false;
      render();
    }

    function close() {
      state.isOpen = false;
      document.documentElement.classList.remove('ob-booting');
      document.body.classList.remove('ob-wizard-active');
      root.hidden = true;
    }

    function finishToAuth(mode = 'register') {
      feedback(mode === 'register' ? 'success' : 'tap');
      close();
      const tr = getTrackObj();
      const rt = getRitmeObj();
      if (EK.authPage) {
        if (mode === 'register' && typeof EK.authPage.applyOnboarding === 'function') {
          EK.authPage.applyOnboarding({
            grade: tr.grade,
            track: tr.id,
            trackLabel: tr.shortLabel,
            conceptLevel: state.level || 'kurva',
            motivations: state.motivations.slice(),
            dailyTarget: rt.xp,
            dailyMinutes: rt.minutes,
          });
        } else if (typeof EK.authPage.setTab === 'function') {
          EK.authPage.setTab('login');
        }
      }
    }

    function renderHeader(pct, stepText) {
      return `
        <header class="ob-header">
          <button type="button" class="ob-back-btn" data-ob-action="back" aria-label="Kembali">
            <i data-lucide="arrow-left" class="ic-sm"></i>
          </button>
          <div class="ob-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="ob-progress-fill" style="width:${pct}%"></div>
          </div>
          <span class="ob-step-tag">${stepText}</span>
        </header>
      `;
    }

    function renderSpeech(text, mood = 'coach') {
      return `
        <div class="ob-speech-row">
          ${renderRakaMascot(mood, true)}
          <div class="ob-inline-bubble">
            <p>${u.esc(text)}</p>
          </div>
        </div>
      `;
    }

    function render() {
      const s = state.stage;
      const pct = PROGRESS_MAP[s] ?? 0;

      /* ---------- TAHAP 0: WELCOME SCREEN ---------- */
      if (s === '0') {
        root.innerHTML = `
          <div class="ob-stage ob-welcome" data-ob-stage="0">
            <div class="ob-top-pill">EKSPEDISI EKONOMI SMA · KELAS 10–12</div>
            <div class="ob-welcome-hero">
              ${renderWelcomeMountain()}
              <div class="ob-welcome-mascot">${renderRakaMascot('waving', false)}</div>
            </div>
            <div class="ob-welcome-copy">
              <h1 class="ob-welcome-title">EkoPuncak</h1>
              <p class="ob-welcome-sub">Taklukkan Ekonomi SMA Lewat Ekspedisi Puncak &amp; AI Tutor.</p>
              <div class="ob-chip-row">
                <span>🏔️ 27 Pos Puncak</span>
                <span>🤖 EkoTutor AI</span>
                <span>🏆 Liga Nasional</span>
              </div>
            </div>
            <div class="ob-welcome-actions">
              <button type="button" class="btn btn-primary btn-lg w-full ob-cta-main" data-ob-next="1A">
                MULAI PENDAKIAN BARU
              </button>
              <button type="button" class="btn btn-secondary btn-lg w-full ob-cta-ghost" data-ob-auth="login">
                SUDAH PUNYA AKUN? MASUK
              </button>
            </div>
          </div>
        `;
        bindEvents();
        return;
      }

      /* ---------- TAHAP 1A & 1B: INTRO MASKOT ---------- */
      if (s === '1A' || s === '1B') {
        const is1B = s === '1B';
        root.innerHTML = `
          <div class="ob-stage" data-ob-stage="${s}">
            ${renderHeader(pct, 'Mulai')}
            <div class="ob-intro-body">
              <div class="ob-big-bubble">
                <p>${
                  is1B
                    ? 'Jawab 5 pertanyaan singkat ini dulu yuk, supaya jalur pendakian dan materi Ekonomimu pas dengan targetmu!'
                    : 'Halo Calon Pendaki! Aku Raka, pemandu ekspedisi Ekonomimu di EkoPuncak! ⛰️'
                }</p>
              </div>
              <div class="ob-intro-mascot">
                ${renderRakaMascot(is1B ? 'excited' : 'waving', false)}
              </div>
              <p class="ob-intro-hint">${
                is1B
                  ? 'Cuma butuh sekitar 30 detik untuk merancang rute pribadimu.'
                  : 'Setiap progresmu dimulai murni dari 0 XP di Pos 1 Liga Perunggu.'
              }</p>
            </div>
            <div class="ob-dock">
              <button type="button" class="btn btn-primary btn-lg w-full" data-ob-next="${is1B ? '2' : '1B'}">
                ${is1B ? 'SIAP, MULAI!' : 'LANJUTKAN'}
              </button>
            </div>
          </div>
        `;
        bindEvents();
        return;
      }

      /* ---------- TAHAP 2..6 ---------- */
      let mainHtml = '';
      let footerHtml = '';
      let stepLabel = '1/5 · 20%';

      if (s === '2') {
        stepLabel = '1/5 · 20%';
        mainHtml = `
          ${renderSpeech('Jalur gunung Ekonomi mana yang ingin kamu taklukkan lebih dulu?', 'coach')}
          <div class="ob-cards-list">
            ${TRACK_OPTIONS.map((opt) => {
              const active = state.track === opt.id;
              return `
                <button type="button" class="ob-opt-card ${active ? 'is-selected' : ''}" data-ob-track="${opt.id}" aria-pressed="${active}">
                  <span class="ob-opt-emoji tone-${opt.tone}">${opt.emoji}</span>
                  <span class="ob-opt-copy">
                    <strong>${u.esc(opt.title)}</strong>
                    <small>${u.esc(opt.sub)}</small>
                  </span>
                  <span class="ob-radio ${active ? 'is-on' : ''}">${active ? '<i data-lucide="check" class="ic-xs"></i>' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
        footerHtml = `
          <button type="button" class="btn btn-primary btn-lg w-full" data-ob-next="3" ${state.track ? '' : 'disabled'}>
            LANJUTKAN
          </button>
        `;
      } else if (s === '3') {
        stepLabel = '2/5 · 40%';
        mainHtml = `
          ${renderSpeech('Sejauh mana pemahamanmu tentang materi Ekonomi & Akuntansi saat ini?', 'coach')}
          <div class="ob-cards-list">
            ${LEVEL_OPTIONS.map((opt) => {
              const active = state.level === opt.id;
              return `
                <button type="button" class="ob-opt-card ${active ? 'is-selected' : ''}" data-ob-level="${opt.id}" aria-pressed="${active}">
                  ${renderSignalBars(opt.bars, active)}
                  <span class="ob-opt-copy">
                    <strong>${u.esc(opt.title)}</strong>
                    <small>${u.esc(opt.sub)}</small>
                  </span>
                  <span class="ob-radio ${active ? 'is-on' : ''}">${active ? '<i data-lucide="check" class="ic-xs"></i>' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
        footerHtml = `
          <button type="button" class="btn btn-primary btn-lg w-full" data-ob-next="4" ${state.level ? '' : 'disabled'}>
            LANJUTKAN
          </button>
        `;
      } else if (s === '4') {
        stepLabel = '3/5 · 60%';
        mainHtml = `
          ${renderSpeech('Apa target utamamu belajar di EkoPuncak? (Boleh pilih lebih dari satu)', 'coach')}
          <div class="ob-cards-list">
            ${MOTIVATION_OPTIONS.map((opt) => {
              const checked = state.motivations.includes(opt.id);
              return `
                <button type="button" class="ob-opt-card ob-opt-indigo ${checked ? 'is-selected' : ''}" data-ob-motiv="${opt.id}" aria-pressed="${checked}">
                  <span class="ob-color-ico ${opt.cls}"><i data-lucide="${opt.ico}" class="ic-md"></i></span>
                  <span class="ob-opt-copy">
                    <strong>${u.esc(opt.label)}</strong>
                  </span>
                  <span class="ob-checkbox ${checked ? 'is-on' : ''}">${checked ? '<i data-lucide="check" class="ic-xs"></i>' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        `;
        footerHtml = `
          <button type="button" class="btn btn-primary btn-lg w-full" data-ob-next="5" ${state.motivations.length > 0 ? '' : 'disabled'}>
            ${state.motivations.length > 0 ? `LANJUTKAN (${state.motivations.length} DIPILIH)` : 'PILIH MINIMAL 1 TARGET'}
          </button>
        `;
      } else if (s === '5') {
        stepLabel = '4/5 · 80%';
        mainHtml = `
          ${renderSpeech('Konsistensi adalah kunci menuju Puncak! Ayo atur ritme pendakian harianmu.', 'excited')}
          <div class="ob-prompt-label">Pilih target waktu &amp; komitmen XP harian:</div>
          <div class="ob-cards-list">
            ${RITME_OPTIONS.map((opt) => {
              const active = state.dailyTarget === opt.xp;
              return `
                <button type="button" class="ob-opt-card ${active ? 'is-selected' : ''}" data-ob-xp="${opt.xp}" aria-pressed="${active}">
                  <span class="ob-ritme-emoji">${opt.emoji}</span>
                  <span class="ob-opt-copy">
                    <strong>${u.esc(opt.time)}</strong>
                    <small>${u.esc(opt.sub)}</small>
                  </span>
                  <span class="ob-ritme-right">
                    <span class="ob-ritme-tag ${opt.rec ? 'is-rec' : ''} ${active ? 'is-on' : ''}">${u.esc(opt.tag)}</span>
                    <b>${opt.xp} XP</b>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        `;
        footerHtml = `
          <button type="button" class="btn btn-primary btn-lg w-full" data-ob-next="6">
            AKU BERKOMITMEN
          </button>
        `;
      } else if (s === '6') {
        stepLabel = '5/5 · 100%';
        const tr = getTrackObj();
        const rt = getRitmeObj();
        const arcLen = 289.03;
        const targetOffset = (arcLen * (1 - 0.82)).toFixed(2);
        mainHtml = `
          ${renderSpeech('Rute ekspedisimu sudah siap! Kita mulai pendakian dari Pos 1 di Liga Perunggu menuju target penguasaan puncak!', 'celebrate')}
          <div class="ob-gauge-card">
            <div class="ob-gauge-badges">
              <span class="ob-gb-start">POS 1 · 0 XP</span>
              <span class="ob-gb-end">TARGET ≥ 80% · PUNCAK 27</span>
            </div>
            <div class="ob-gauge-wrap">
              <svg viewBox="0 0 240 134" width="240" height="134" aria-hidden="true">
                <defs>
                  <linearGradient id="obWebGaugeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#10B981" />
                    <stop offset="55%" stop-color="#0EA5E9" />
                    <stop offset="100%" stop-color="#4F46E5" />
                  </linearGradient>
                </defs>
                <path d="M 28 114 A 92 92 0 0 1 212 114" fill="none" stroke="#E2E8F0" stroke-width="18" stroke-linecap="round" />
                <path id="obGaugeArcPath" d="M 28 114 A 92 92 0 0 1 212 114" fill="none" stroke="url(#obWebGaugeGrad)" stroke-width="18" stroke-linecap="round" stroke-dasharray="${arcLen} ${arcLen}" stroke-dashoffset="${arcLen}" data-target-offset="${targetOffset}" />
                <circle cx="28" cy="114" r="9.5" fill="#FFFFFF" stroke="#B45309" stroke-width="4" />
                <circle cx="197" cy="61" r="8" fill="#FFFFFF" stroke="#4F46E5" stroke-width="3.5" />
              </svg>
              <div class="ob-gauge-readout">
                <strong>0 XP</strong>
                <span>Pos 1 · Liga Perunggu</span>
                <small>Target Lulus ≥ 80% (Puncak 27)</small>
              </div>
            </div>
            <div class="ob-summary-grid">
              <div class="ob-sum-item">
                <span>JALUR DIPILIH</span>
                <b>${u.esc(tr.shortLabel)}</b>
              </div>
              <div class="ob-sum-item">
                <span>RITME HARIAN</span>
                <b>${rt.minutes} mnt · ${rt.xp} XP</b>
              </div>
            </div>
          </div>
          <div class="ob-route-note">
            <i data-lucide="shield-check" class="ic-sm c-emerald"></i>
            <span>Akun baru dimulai bersih dari <b>0 XP · Pos 1 · Liga Perunggu</b>. Kelas (${tr.grade}) dan Target (${rt.xp} XP/hari) langsung terisi saat daftar.</span>
          </div>
        `;
        footerHtml = `
          <button type="button" class="btn btn-indigo btn-lg w-full" data-ob-auth="register">
            BUAT AKUN PENDAKI &amp; SIMPAN RUTE
          </button>
          <button type="button" class="ob-login-inline" data-ob-auth="login">
            Sudah punya akun? <b>Masuk di sini</b>
          </button>
        `;
      }

      root.innerHTML = `
        <div class="ob-stage" data-ob-stage="${s}">
          ${renderHeader(pct, stepLabel)}
          <div class="ob-scroll">${mainHtml}</div>
          <div class="ob-dock">${footerHtml}</div>
        </div>
      `;
      bindEvents();

      if (s === '6') {
        const arc = document.getElementById('obGaugeArcPath');
        if (arc) {
          requestAnimationFrame(() => {
            arc.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)';
            arc.style.strokeDashoffset = arc.getAttribute('data-target-offset') || '52';
          });
        }
      }
    }

    function bindEvents() {
      u.icons(root);
      const backBtn = root.querySelector('[data-ob-action="back"]');
      if (backBtn) backBtn.addEventListener('click', prevStage);

      root.querySelectorAll('[data-ob-next]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-ob-next');
          if (target) setStage(target, target === '6' ? 'success' : 'tap');
        });
      });

      root.querySelectorAll('[data-ob-auth]').forEach((btn) => {
        btn.addEventListener('click', () => finishToAuth(btn.getAttribute('data-ob-auth')));
      });

      root.querySelectorAll('[data-ob-track]').forEach((card) => {
        card.addEventListener('click', () => {
          feedback('tap');
          state.track = card.getAttribute('data-ob-track');
          render();
        });
      });

      root.querySelectorAll('[data-ob-level]').forEach((card) => {
        card.addEventListener('click', () => {
          feedback('tap');
          state.level = card.getAttribute('data-ob-level');
          render();
        });
      });

      root.querySelectorAll('[data-ob-motiv]').forEach((card) => {
        card.addEventListener('click', () => {
          feedback('tap');
          const id = card.getAttribute('data-ob-motiv');
          if (!id) return;
          if (state.motivations.includes(id)) {
            state.motivations = state.motivations.filter((m) => m !== id);
          } else {
            state.motivations.push(id);
          }
          render();
        });
      });

      root.querySelectorAll('[data-ob-xp]').forEach((card) => {
        card.addEventListener('click', () => {
          feedback('tap');
          state.dailyTarget = Number(card.getAttribute('data-ob-xp')) || 200;
          render();
        });
      });
    }

    return {
      open,
      close,
      setStage,
      getState: () => ({ ...state, motivations: state.motivations.slice() }),
      shouldAutoOpen() {
        try {
          const params = new URLSearchParams(window.location.search || '');
          if (params.get('onboarding') === '1') return true;
          if (params.get('direct') === '1') return false;
          const tabParam = params.get('tab');
          if (tabParam === 'login' || tabParam === 'register') return false;
          return Boolean(window.matchMedia && window.matchMedia('(max-width: 768px)').matches);
        } catch (e) {
          return false;
        }
      },
    };
  }

  function initOnboardingWizard() {
    const ctrl = createWizardController();
    EK.onboardingWizard = ctrl;
    if (!ctrl) {
      document.documentElement.classList.remove('ob-booting');
      return;
    }
    if (ctrl.shouldAutoOpen()) {
      ctrl.open('0');
    } else {
      document.documentElement.classList.remove('ob-booting');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOnboardingWizard);
  } else {
    initOnboardingWizard();
  }
})();
