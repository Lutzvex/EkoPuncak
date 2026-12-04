// Public Landing Page Controller (src/pages/landing-page.js)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const MASCOT_ASSETS = {
    hero: 'assets/mascot/01_Raka_Hero_Menyapa.png',
    celebrate: 'assets/mascot/02_Raka_Selebrasi_Benar.png',
    book: 'assets/mascot/03_Raka_Belajar_Buku.png',
    summit: 'assets/mascot/04_Raka_Menaklukkan_Puncak.png',
  };

  /* Graceful inline SVG fallback if a mascot PNG ever fails to load */
  const RAKA_FALLBACK_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
        '<circle cx="60" cy="64" r="46" fill="#ECFDF5" stroke="#10B981" stroke-width="4"/>' +
        '<circle cx="60" cy="18" r="9" fill="#F97316" stroke="#334155" stroke-width="3"/>' +
        '<path d="M26 52 C26 28 94 28 94 52 Z" fill="#6366F1" stroke="#334155" stroke-width="3.5"/>' +
        '<rect x="23" y="47" width="74" height="12" rx="6" fill="#818CF8" stroke="#334155" stroke-width="3"/>' +
        '<polygon points="60,34 50,47 70,47" fill="#FFFFFF"/>' +
        '<circle cx="60" cy="72" r="24" fill="#FDE6D2" stroke="#334155" stroke-width="3"/>' +
        '<circle cx="51" cy="69" r="3.5" fill="#1E293B"/>' +
        '<circle cx="69" cy="69" r="3.5" fill="#1E293B"/>' +
        '<path d="M51 80 Q60 88 69 80" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );

  const MINI_CHECKPOINTS = [
    {
      pos: 1,
      shortLabel: 'P1',
      name: 'Pos 1 · Lembah Kelangkaan',
      grade: 10,
      alt: '1.250 mdpl',
      q: 'Seorang lulusan SMA memilih kuliah Ekonomi daripada bekerja di bank dengan gaji Rp4.500.000/bulan. Biaya peluang (opportunity cost) per bulan yang ditanggung adalah…',
      opts: [
        'Biaya uang kuliah tunggal (UKT) dibagi 6 bulan',
        'Pendapatan Rp4.500.000/bulan yang dikorbankan karena tidak bekerja di bank',
        'Selisih antara gaji bank dan uang saku kuliah',
        'Total biaya buku dan kos selama kuliah',
        'Tidak ada biaya peluang karena kuliah adalah investasi',
      ],
      a: 1,
      rakaPrompt: 'Yuk mulai dari Pos 1! Pahami konsep biaya peluang biar langkah awalmu mantap!',
      rakaHint: 'Hampir tepat! Ingat, biaya peluang adalah nilai alternatif terbaik yang dikorbankan.',
      rakaCorrect: 'Keren! +10 XP masuk, lanjut taklukkan pos berikutnya!',
      exp: 'Biaya peluang (Opportunity Cost) adalah nilai alternatif terbaik yang dikorbankan saat mengambil keputusan ekonomi, yaitu gaji Rp4.500.000/bulan.',
    },
    {
      pos: 2,
      shortLabel: 'P2',
      name: 'Pos 2 · Tebing Ekuilibrium',
      grade: 10,
      alt: '1.980 mdpl',
      q: 'Diketahui fungsi permintaan Qd = 120 − 2P dan fungsi penawaran Qs = −30 + 3P. Berapakah harga keseimbangan (P*) dan jumlah keseimbangan (Q*) pasar?',
      opts: [
        'P* = 25 dan Q* = 70',
        'P* = 30 dan Q* = 60',
        'P* = 35 dan Q* = 50',
        'P* = 40 dan Q* = 40',
        'P* = 20 dan Q* = 80',
      ],
      a: 1,
      rakaPrompt: 'Halo! Aku Raka. Coba jawab soal Pos 2 ini, yuk!',
      rakaHint: 'Hampir tepat! Ingat syarat keseimbangan pasar: Qd = Qs.',
      rakaCorrect: 'Keren! +10 XP masuk, lanjut taklukkan pos berikutnya!',
      exp: 'Syarat keseimbangan Qd = Qs → 120 − 2P = −30 + 3P → 150 = 5P → P* = 30. Substitusi ke Qd = 120 − 2(30) = 60.',
    },
    {
      pos: 3,
      shortLabel: 'P3',
      name: 'Pos 3 · Punggung Makro & PDB',
      grade: 11,
      alt: '2.640 mdpl',
      q: 'Dalam pendekatan pengeluaran, jika Konsumsi (C) = Rp1.200 T, Investasi (I) = Rp500 T, Pengeluaran Pemerintah (G) = Rp400 T, Ekspor (X) = Rp350 T, dan Impor (M) = Rp250 T, maka nilai PDB adalah…',
      opts: [
        'Rp2.100 Triliun',
        'Rp2.200 Triliun',
        'Rp2.450 Triliun',
        'Rp2.700 Triliun',
        'Rp1.950 Triliun',
      ],
      a: 1,
      rakaPrompt: 'Keren, kita di Pos 3 (Kelas 11)! Hitung PDB pendekatan pengeluaran dengan teliti, ya!',
      rakaHint: 'Hampir tepat! Ingat rumus PDB pengeluaran: Y = C + I + G + (X − M).',
      rakaCorrect: 'Keren! +10 XP masuk, lanjut taklukkan pos berikutnya!',
      exp: 'Rumus PDB Pengeluaran: Y = C + I + G + (X − M) = 1.200 + 500 + 400 + (350 − 250) = Rp2.200 Triliun.',
    },
    {
      pos: 4,
      shortLabel: 'P4',
      name: 'Puncak · Mahkota Akuntansi',
      grade: 12,
      alt: '3.676 mdpl',
      q: 'Bengkel Maju membeli peralatan servis seharga Rp15.000.000, dibayar tunai Rp5.000.000 dan sisanya kredit. Dampak terhadap persamaan dasar akuntansi (H = U + M) adalah…',
      opts: [
        'Peralatan (+Rp15 jt), Kas (−Rp5 jt), dan Utang Usaha (+Rp10 jt)',
        'Peralatan (+Rp15 jt), Kas (−Rp15 jt), dan Modal tetap',
        'Peralatan (+Rp10 jt), Kas (−Rp5 jt), dan Modal (+Rp5 jt)',
        'Kas (+Rp5 jt), Utang (+Rp10 jt), dan Modal (+Rp15 jt)',
        'Peralatan (+Rp15 jt), Utang (−Rp10 jt), dan Kas (−Rp5 jt)',
      ],
      a: 0,
      rakaPrompt: 'Pos Puncak (Kelas 12)! Pastikan sisi Harta = Utang + Modal tetap seimbang, yuk!',
      rakaHint: 'Hampir tepat! Ingat persamaan dasar akuntansi: Harta = Utang + Modal.',
      rakaCorrect: 'Luar biasa! +10 XP masuk, kamu berhasil menaklukkan Puncak EkoPuncak!',
      exp: 'Harta Peralatan bertambah Rp15 jt, Kas berkurang Rp5 jt, dan Utang Usaha bertambah Rp10 jt sehingga Harta (+10 jt) = Utang (+10 jt).',
    },
  ];

  const PREVIEW_LEADERBOARD = [
    { name: 'Nadia Putri', school: 'SMAN 8 Jakarta', grade: 12, xp: 5420, streak: 14, initials: 'NP', color: '#10B981' },
    { name: 'Bagas Prakoso', school: 'SMAN 3 Bandung', grade: 11, xp: 4890, streak: 11, initials: 'BP', color: '#0EA5E9' },
    { name: 'Citra Lestari', school: 'SMAN 5 Surabaya', grade: 10, xp: 4310, streak: 9, initials: 'CL', color: '#6366F1' },
  ];

  const KEYS = ['A', 'B', 'C', 'D', 'E'];
  const COLLAPSED_CHAPTER_LIMIT = 6;

  function prefersReducedMotion() {
    try {
      const root = document.documentElement;
      if (root && (root.getAttribute('data-reduce-motion') === '1' || root.getAttribute('data-reduce-motion') === 'true')) {
        return true;
      }
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function attachMascotFallbacks(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('img[data-raka-fallback]').forEach((img) => {
      if (img.dataset.fallbackBound === '1') return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', function onErr() {
        if (img.dataset.fallbackApplied === '1') return;
        img.dataset.fallbackApplied = '1';
        img.src = RAKA_FALLBACK_SVG;
      });
      if (img.complete && img.naturalWidth === 0) {
        img.dataset.fallbackApplied = '1';
        img.src = RAKA_FALLBACK_SVG;
      }
    });
  }

  function preloadCelebrateMascot() {
    try {
      const img = new Image();
      img.src = MASCOT_ASSETS.celebrate;
    } catch (e) {}
  }

  // A. Public Landing Page Theme Controller (canonical ekopuncak_theme + cross-tab sync)
  function initThemeToggle() {
    const root = document.documentElement;
    const btn = document.getElementById('lpThemeToggle');
    const drawerBtn = document.getElementById('lpDrawerThemeToggle');
    const drawerLbl = document.getElementById('lpDrawerThemeLabel');
    const THEME_KEY = 'ekopuncak_theme';

    function getCurrentTheme() {
      return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function syncThemeToCloudIfLoggedIn(theme) {
      try {
        if (!EK.db || typeof EK.db.getSession !== 'function') return;
        const sess = EK.db.getSession();
        const uid = sess && sess.user && sess.user.id ? String(sess.user.id) : '';
        if (!uid) return;
        if (EK.store && typeof EK.store.setThemeMode === 'function') {
          EK.store.setThemeMode(theme);
        } else if (EK.db.feedback && typeof EK.db.feedback.updateProfilePreferences === 'function') {
          EK.db.feedback.updateProfilePreferences(uid, { theme_mode: theme }).catch(() => {});
        }
      } catch (e) {}
    }

    function applyTheme(theme, persist = true) {
      const resolved = theme === 'dark' ? 'dark' : 'light';
      const isDark = resolved === 'dark';
      root.setAttribute('data-theme', resolved);
      root.setAttribute('data-theme-mode', resolved);
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = resolved;
      if (document.body && document.body.classList) {
        document.body.classList.toggle('dark-mode', isDark);
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0B1120' : '#10B981');

      if (btn) {
        btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        btn.setAttribute('title', isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap');
      }
      if (drawerBtn) {
        drawerBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
      if (drawerLbl) {
        drawerLbl.textContent = isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap';
      }

      if (persist) {
        try {
          localStorage.setItem(THEME_KEY, resolved);
          ['ekopuncak_theme_mode', 'ep_theme', 'theme'].forEach((k) => localStorage.removeItem(k));
        } catch (e) {}
        syncThemeToCloudIfLoggedIn(resolved);
      }
    }

    let initial = 'light';
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') initial = saved;
      else initial = getCurrentTheme();
    } catch (e) {
      initial = getCurrentTheme();
    }
    applyTheme(initial, false);

    function handleToggle() {
      const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    }

    if (btn) {
      btn.addEventListener('click', handleToggle);
    }
    if (drawerBtn) {
      drawerBtn.addEventListener('click', handleToggle);
    }

    window.addEventListener('storage', (ev) => {
      if (!ev || ev.key !== THEME_KEY) return;
      applyTheme(ev.newValue === 'dark' ? 'dark' : 'light', false);
    });
  }

  // A2. Responsive Hamburger Menu Drawer (<= 1120px)
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('lpMenuToggle');
    const drawer = document.getElementById('lpMobileDrawer');
    const backdrop = document.getElementById('lpDrawerBackdrop');
    const closeBtn = document.getElementById('lpDrawerClose');
    if (!toggleBtn || !drawer || !backdrop) return;

    let isOpen = false;
    let closeTimer = null;

    function openDrawer() {
      if (isOpen) return;
      isOpen = true;
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      drawer.hidden = false;
      backdrop.hidden = false;
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.classList.add('is-open');
      document.body.classList.add('lp-drawer-open');
      requestAnimationFrame(() => {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
      });
    }

    function closeDrawer(immediate = false) {
      if (!isOpen && drawer.hidden) return;
      isOpen = false;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.classList.remove('is-open');
      document.body.classList.remove('lp-drawer-open');
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (immediate) {
        drawer.hidden = true;
        backdrop.hidden = true;
      } else {
        closeTimer = setTimeout(() => {
          if (!isOpen) {
            drawer.hidden = true;
            backdrop.hidden = true;
          }
        }, 240);
      }
    }

    toggleBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (isOpen) closeDrawer();
      else openDrawer();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeDrawer());
    }

    backdrop.addEventListener('click', () => closeDrawer());

    drawer.querySelectorAll('[data-lp-drawer-close]').forEach((el) => {
      el.addEventListener('click', () => closeDrawer());
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && isOpen) {
        closeDrawer();
      }
    });

    document.addEventListener('click', (ev) => {
      if (!isOpen) return;
      if (drawer.contains(ev.target) || toggleBtn.contains(ev.target)) return;
      closeDrawer();
    });

    window.addEventListener('resize', () => {
      if (isOpen && window.innerWidth > 1120) {
        closeDrawer(true);
      }
    }, { passive: true });
  }

  // B. Single Global Scroll-Reveal Observer (IntersectionObserver)
  function createScrollRevealObserver() {
    const reduced = prefersReducedMotion();
    if (reduced || typeof window.IntersectionObserver !== 'function') {
      document.querySelectorAll('.lp-reveal, .lp-reveal-raka').forEach((el) => el.classList.add('is-revealed'));
      return {
        observe(root = document) {
          root.querySelectorAll('.lp-reveal, .lp-reveal-raka').forEach((el) => el.classList.add('is-revealed'));
        },
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    function observe(root = document) {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('.lp-reveal:not(.is-revealed), .lp-reveal-raka:not(.is-revealed)').forEach((el) => {
        io.observe(el);
      });
    }

    observe(document);
    return { observe };
  }

  // C. Hero Stats Number Count-Up (0 -> target over 900ms via rAF)
  function initHeroCountUp() {
    const els = Array.from(document.querySelectorAll('.lp-countup[data-target]'));
    if (!els.length) return;

    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') {
      els.forEach((el) => { el.textContent = el.dataset.target; });
      return;
    }

    let started = false;
    function runAll() {
      if (started) return;
      started = true;
      const duration = 900;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        els.forEach((el) => {
          const target = Number(el.dataset.target) || 0;
          const val = progress >= 1 ? target : Math.max(0, Math.round(target * eased));
          el.textContent = String(val);
        });
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    }

    if (typeof window.IntersectionObserver === 'function') {
      const strip = document.querySelector('.lp-trust-strip');
      if (strip) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              runAll();
              io.disconnect();
            }
          },
          { threshold: 0.2 }
        );
        io.observe(strip);
        return;
      }
    }
    runAll();
  }

  // D. Navbar Scroll Elevation (> 24px), Scroll-Spy & Subtle Hero Parallax
  function initScrollChoreography() {
    const nav = document.getElementById('lpNav');
    const hero = document.getElementById('beranda');
    const heroAmbient = document.getElementById('lpHeroAmbient');
    const spyLinks = Array.from(document.querySelectorAll('[data-spy-link]'));
    const sections = spyLinks
      .map((link) => ({ id: link.dataset.spyLink, link, el: document.getElementById(link.dataset.spyLink) }))
      .filter((item) => item.el);

    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;

      /* 1. Navbar Elevation */
      if (nav) {
        nav.classList.toggle('is-scrolled', y > 24);
      }

      /* 2. Scroll-Spy Active Nav Link */
      if (sections.length) {
        const probeY = y + 140;
        let currentId = '';
        for (let i = 0; i < sections.length; i++) {
          const sec = sections[i];
          const top = sec.el.offsetTop;
          const bottom = top + sec.el.offsetHeight;
          if (probeY >= top && probeY < bottom) {
            currentId = sec.id;
            break;
          }
        }
        sections.forEach((sec) => {
          sec.link.classList.toggle('is-active', sec.id === currentId);
        });
      }

      /* 3. Subtle Parallax (±18px max) ONLY on decorative Hero background */
      if (heroAmbient && hero && !prefersReducedMotion()) {
        const heroH = hero.offsetHeight || 680;
        if (y <= heroH + 160) {
          const ratio = Math.max(-1, Math.min(1, (y / heroH) * 2 - 0.35));
          const px = Math.max(-18, Math.min(18, ratio * 18));
          heroAmbient.style.setProperty('--scroll-y', `${px.toFixed(1)}px`);
        }
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      if (typeof window.requestAnimationFrame === 'function') {
        requestAnimationFrame(update);
      } else {
        update();
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  // E. Main Landing Page Initialization
  function initLandingPage() {
    let activePosIdx = 1; // Default Pos 2 · Tebing Ekuilibrium
    let activeGradeTab = 10;
    let demoXp = 0;
    const solvedPos = new Set();
    const expandedGrades = { 10: false, 11: false, 12: false };

    initThemeToggle();
    initMobileDrawer();
    attachMascotFallbacks(document);
    preloadCelebrateMascot();

    const revealObserver = createScrollRevealObserver();
    initHeroCountUp();
    initScrollChoreography();

    /* Touch-friendly pause on Marquee */
    const marqueeEl = document.getElementById('lpMarqueeSection');
    if (marqueeEl) {
      marqueeEl.addEventListener('touchstart', () => marqueeEl.classList.add('is-paused'), { passive: true });
      marqueeEl.addEventListener('touchend', () => {
        setTimeout(() => marqueeEl.classList.remove('is-paused'), 1200);
      }, { passive: true });
    }

    // 1. Raka Mascot State Machine + Interactive Mini Mountain Quiz (P1–P4)
    const miniRoot = document.getElementById('lpMiniMountain');
    const heroVisual = document.querySelector('.lp-hero-visual');
    const rakaImg = document.getElementById('lpRakaHeroImg');
    const rakaBubble = document.getElementById('lpRakaBubble');
    const rakaSpeech = document.getElementById('lpRakaSpeech');

    function updateRakaHeroState(state, message) {
      if (rakaSpeech && message) {
        rakaSpeech.textContent = message;
      }
      if (rakaBubble) {
        rakaBubble.classList.remove('is-ok', 'is-hint');
        if (state === 'correct') rakaBubble.classList.add('is-ok');
        else if (state === 'wrong') rakaBubble.classList.add('is-hint');
      }
      if (rakaImg) {
        const targetSrc = state === 'correct' ? MASCOT_ASSETS.celebrate : MASCOT_ASSETS.hero;
        if (rakaImg.getAttribute('src') !== targetSrc && rakaImg.dataset.fallbackApplied !== '1') {
          rakaImg.setAttribute('src', targetSrc);
        }
        rakaImg.classList.remove('is-celebrate', 'is-shake');
        void rakaImg.offsetWidth; // Reflow to retrigger keyframe cleanly
        if (state === 'correct') {
          rakaImg.classList.add('is-celebrate');
        } else if (state === 'wrong') {
          rakaImg.classList.add('is-shake');
        }
      }
    }

    function spawnFloatingXp(anchorEl, text = '+10 XP') {
      if (!heroVisual || prefersReducedMotion()) return;
      const pill = document.createElement('span');
      pill.className = 'lp-xp-float-pill';
      pill.textContent = text;
      pill.setAttribute('aria-hidden', 'true');

      const hostRect = heroVisual.getBoundingClientRect();
      let leftPx = hostRect.width * 0.5;
      let topPx = 72;
      if (anchorEl && anchorEl.getBoundingClientRect) {
        const rect = anchorEl.getBoundingClientRect();
        leftPx = Math.max(48, Math.min(hostRect.width - 48, rect.left - hostRect.left + rect.width * 0.5));
        topPx = Math.max(24, rect.top - hostRect.top);
      }

      pill.style.left = `${Math.round(leftPx)}px`;
      pill.style.top = `${Math.round(topPx)}px`;
      heroVisual.appendChild(pill);

      setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 1200);
    }

    function getTrailFillPercent() {
      const highestSolved = solvedPos.size ? Math.max(...Array.from(solvedPos)) : -1;
      const progressStep = Math.max(activePosIdx, highestSolved + (highestSolved >= 0 ? 0.35 : 0));
      const pct = Math.min(100, Math.max(0, (progressStep / (MINI_CHECKPOINTS.length - 1)) * 100));
      return Math.round(pct);
    }

    function renderMiniMountain(resetRaka = true) {
      if (!miniRoot) return;
      const item = MINI_CHECKPOINTS[activePosIdx] || MINI_CHECKPOINTS[0];
      const alreadySolved = solvedPos.has(activePosIdx);

      if (resetRaka) {
        updateRakaHeroState('idle', item.rakaPrompt);
      }

      miniRoot.innerHTML = `
        <div class="lp-preview-head">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge badge-emerald"><i data-lucide="mountain" class="ic-xs"></i> Simulasi Interaktif</span>
            <span class="badge ${u.gradeBadge(item.grade)}">Kelas ${item.grade} · ${u.esc(item.alt)}</span>
          </div>
          <span class="t-xs fw-8 c-muted">${demoXp > 0 ? `Skor Sesi: +${demoXp} XP` : 'Klik Pos P1–P4 atau Opsi A–E'}</span>
        </div>

        <div class="lp-mini-trail">
          <div class="lp-mini-trail-head t-xs fw-8 c-sub mb-3">
            <span class="lp-mini-trail-pill">Jalur Pendakian Ekonomi SMA</span>
            <span class="lp-mini-trail-pos c-emerald">${u.esc(item.name)}</span>
          </div>
          <div class="lp-mini-nodes-wrap">
            <div class="lp-mini-track" aria-hidden="true">
              <div class="lp-mini-track-fill" id="lpMiniTrackFill" style="width:${getTrailFillPercent()}%"></div>
            </div>
            <div class="lp-mini-nodes" role="tablist" aria-label="Pilih Pos Simulasi">
              ${MINI_CHECKPOINTS.map((cp, i) => {
                const isDone = solvedPos.has(i);
                const isCurrent = i === activePosIdx;
                const cls = [
                  isDone ? 'done' : (isCurrent ? 'current' : 'locked'),
                  isCurrent ? 'current' : '',
                ].filter(Boolean).join(' ');
                return `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${isCurrent ? 'true' : 'false'}"
                    class="lp-mini-node ${cls}"
                    data-mini-pos="${i}"
                    title="${u.esc(cp.name)} (Kelas ${cp.grade})"
                  >
                    <span>${isDone ? '✓' : cp.shortLabel}</span>
                    <span style="font-size:10px;opacity:0.9">Kls ${cp.grade}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="lp-mini-quiz">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="t-xs fw-8 c-indigo uppercase">${u.esc(item.name)}</span>
            <span class="badge badge-gold"><i data-lucide="zap" class="ic-xs"></i> +10 XP</span>
          </div>
          <p class="t-sm fw-8 c-ink leading-snug mb-2">${u.esc(item.q)}</p>
          <div id="lpMiniOpts">
            ${item.opts.map((opt, idx) => `
              <button type="button" class="lp-mini-opt${alreadySolved && idx === item.a ? ' correct' : ''}" data-mini-ans="${idx}">
                <span class="lp-mini-key">${KEYS[idx]}</span>
                <span class="flex-1">${u.esc(opt)}</span>
                <span class="lp-opt-check${alreadySolved && idx === item.a ? '' : ' hidden'}" aria-hidden="true">
                  <i data-lucide="check-circle-2" class="ic-sm"></i>
                </span>
              </button>
            `).join('')}
          </div>
          <div id="lpMiniExplain" class="hidden mt-3"></div>
        </div>
      `;

      u.icons(miniRoot);

      /* Switch Pos P1 / P2 / P3 / P4 */
      miniRoot.querySelectorAll('[data-mini-pos]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activePosIdx = Number(btn.dataset.miniPos) || 0;
          renderMiniMountain(true);
        });
      });

      /* Handle Answer Option A–E */
      miniRoot.querySelectorAll('[data-mini-ans]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pick = Number(btn.dataset.miniAns);
          const ok = pick === item.a;
          if (EK.audio) {
            try {
              if (ok) EK.audio.correct();
              else EK.audio.wrong();
            } catch (e) {}
          }

          const expEl = miniRoot.querySelector('#lpMiniExplain');

          if (ok) {
            const firstSolve = !solvedPos.has(activePosIdx);
            solvedPos.add(activePosIdx);
            if (firstSolve) demoXp += 10;

            miniRoot.querySelectorAll('[data-mini-ans]').forEach((b) => {
              const bi = Number(b.dataset.miniAns);
              b.classList.remove('wrong', 'correct');
              const chk = b.querySelector('.lp-opt-check');
              if (bi === item.a) {
                b.classList.add('correct');
                if (chk) chk.classList.remove('hidden');
              } else if (chk) {
                chk.classList.add('hidden');
              }
            });

            /* Update active node visually to solved green checkmark + advance progress fill */
            const activeNode = miniRoot.querySelector(`[data-mini-pos="${activePosIdx}"]`);
            if (activeNode) {
              activeNode.classList.remove('locked');
              activeNode.classList.add('done', 'current');
              const firstSpan = activeNode.querySelector('span');
              if (firstSpan) firstSpan.textContent = '✓';
            }
            const trackFill = miniRoot.querySelector('#lpMiniTrackFill');
            if (trackFill) {
              trackFill.style.width = `${getTrailFillPercent()}%`;
            }

            /* Update Raka Pose -> Celebrate + Spawn Floating +10 XP */
            updateRakaHeroState('correct', item.rakaCorrect);
            spawnFloatingXp(btn, '+10 XP');

            if (expEl) {
              expEl.classList.remove('hidden');
              expEl.innerHTML = `
                <div class="lp-mini-feedback is-ok">
                  <div class="fw-8 t-xs mb-1">✅ Tepat Sekali! +10 XP masuk &amp; ${u.esc(item.name)} berhasil ditaklukkan!</div>
                  <div class="t-xs fw-6">${u.esc(item.exp)}</div>
                  <div class="flex justify-end mt-2">
                    <button type="button" id="lpNextPosBtn" class="btn btn-primary btn-xs">
                      ${activePosIdx < MINI_CHECKPOINTS.length - 1 ? 'Lanjut ke Pos Berikutnya →' : 'Buka Peta Gunung Penuh →'}
                    </button>
                  </div>
                </div>
              `;
              expEl.querySelector('#lpNextPosBtn')?.addEventListener('click', () => {
                if (activePosIdx < MINI_CHECKPOINTS.length - 1) {
                  activePosIdx += 1;
                  renderMiniMountain(true);
                } else {
                  window.location.href = 'app.html#mountain';
                }
              });
            }
          } else {
            /* Wrong answer: gentle shake ONLY clicked button, keep other options retryable, show 1-line hint */
            btn.classList.remove('wrong');
            void btn.offsetWidth;
            btn.classList.add('wrong');

            updateRakaHeroState('wrong', item.rakaHint);

            if (expEl) {
              expEl.classList.remove('hidden');
              expEl.innerHTML = `
                <div class="lp-mini-feedback is-hint">
                  <div class="fw-8 t-xs">💡 ${u.esc(item.rakaHint)} Coba pilih opsi lain!</div>
                </div>
              `;
            }
          }
        });
      });
    }

    // 2. Curriculum Explorer Tabs (Kelas 10–12) with 6-Card Collapse/Expand
    const currRoot = document.getElementById('lpCurriculumRoot');

    function formatLandingPosBadge(ch, idx) {
      const rawPos = String(ch.pos_label || `Pos ${ch.chapter_order || idx + 1}`).trim();
      if (/puncak/i.test(rawPos)) {
        const numMatch = rawPos.match(/\d+/);
        const posNum = numMatch ? numMatch[0] : (ch.pos_number || ch.chapter_order || idx + 1);
        return `Puncak ${posNum} · Kelas ${ch.kelas}`;
      }
      return `${rawPos} · Kelas ${ch.kelas}`;
    }

    function renderCurriculumExplorer(opts = {}) {
      if (!currRoot) return;
      const allChapters = (EK.data && EK.data.chapters) || [];
      const chapters = allChapters.filter((c) => c.kelas === activeGradeTab);
      const isExpanded = Boolean(expandedGrades[activeGradeTab]);
      const hasOverflow = chapters.length > COLLAPSED_CHAPTER_LIMIT;
      const visibleChapters = hasOverflow && !isExpanded ? chapters.slice(0, COLLAPSED_CHAPTER_LIMIT) : chapters;
      const fromTabSwitch = Boolean(opts.fromTabSwitch);
      const fromExpand = Boolean(opts.fromExpand);

      const count10 = allChapters.filter((c) => c.kelas === 10).length;
      const count11 = allChapters.filter((c) => c.kelas === 11).length;
      const count12 = allChapters.filter((c) => c.kelas === 12).length;

      currRoot.innerHTML = `
        <div class="lp-grade-tabs" role="tablist" aria-label="Pilih Jenjang Kurikulum Ekonomi SMA">
          <button type="button" role="tab" aria-selected="${activeGradeTab === 10 ? 'true' : 'false'}" class="lp-grade-tab ${activeGradeTab === 10 ? 'active-10' : ''}" data-curr-tab="10">
            <i data-lucide="compass" class="ic-sm"></i>
            <span>Kelas 10 · Ekonomi Mikro &amp; Bank (${count10} Bab)</span>
          </button>
          <button type="button" role="tab" aria-selected="${activeGradeTab === 11 ? 'true' : 'false'}" class="lp-grade-tab ${activeGradeTab === 11 ? 'active-11' : ''}" data-curr-tab="11">
            <i data-lucide="bar-chart-3" class="ic-sm"></i>
            <span>Kelas 11 · Ekonomi Makro &amp; APBN (${count11} Bab)</span>
          </button>
          <button type="button" role="tab" aria-selected="${activeGradeTab === 12 ? 'true' : 'false'}" class="lp-grade-tab ${activeGradeTab === 12 ? 'active-12' : ''}" data-curr-tab="12">
            <i data-lucide="scale" class="ic-sm"></i>
            <span>Kelas 12 · Akuntansi &amp; Global (${count12} Bab)</span>
          </button>
        </div>

        <div class="lp-curr-grid${fromTabSwitch ? ' is-tab-entering' : ''}" data-grade="${activeGradeTab}" data-count="${chapters.length}" data-visible-count="${visibleChapters.length}">
          ${visibleChapters.map((ch, idx) => {
            const posBadgeText = formatLandingPosBadge(ch, idx);
            const vidCount = Array.isArray(ch.videos) && ch.videos.length ? ch.videos.length : 3;
            const qCount = (ch.quiz && ch.quiz.length) || 3;
            const channelName = ch.primary_video_channel || 'EkoPuncak';
            const newlyExpanded = fromExpand && idx >= COLLAPSED_CHAPTER_LIMIT;
            const revealCls = (!fromTabSwitch && !fromExpand) ? ' lp-reveal' : (newlyExpanded ? ' is-newly-expanded' : '');
            const delayMs = fromTabSwitch ? Math.min(idx, 5) * 35 : (newlyExpanded ? (idx - COLLAPSED_CHAPTER_LIMIT) * 45 : Math.min(idx, 5) * 65);
            const animStyle = fromTabSwitch || newlyExpanded
              ? `style="animation-delay:${delayMs}ms"`
              : `style="--reveal-delay:${delayMs}ms"`;

            return `
            <article class="card lp-curr-card${revealCls}" ${animStyle}>
              <div class="lp-curr-body">
                <div class="lp-curr-card-head">
                  <span class="badge ${u.gradeBadge(ch.kelas)} lp-curr-pos-badge">${u.esc(posBadgeText)}</span>
                  <span class="badge t-green lp-curr-vid-badge"><i data-lucide="play-circle" class="ic-xs"></i><span>${vidCount} Video &amp; PDF</span></span>
                </div>
                <h3 class="h-card c-ink lp-curr-title">${u.esc(ch.title)}</h3>
                <p class="t-xs fw-6 c-sub mt-1 leading-relaxed lp-curr-desc">${u.esc(ch.subtitle || ch.summary || ch.sub || '')}</p>
              </div>
              <div class="lp-curr-foot">
                <div class="lp-curr-meta-row">
                  <span class="lp-curr-meta-left"><i data-lucide="help-circle" class="ic-xs"></i><span>${qCount} Soal HOTS (A–E)</span></span>
                  <span class="lp-curr-meta-right" title="${u.esc(channelName)}">${u.esc(channelName)}</span>
                </div>
                <a href="login.html?tab=register" class="btn btn-secondary btn-sm w-full lp-curr-btn">
                  <i data-lucide="book-open" class="ic-xs"></i><span>Pelajari Bab &amp; Tonton Video</span>
                </a>
              </div>
            </article>
          `;
          }).join('')}
        </div>

        ${hasOverflow ? `
          <div class="lp-curr-expand-wrap">
            <button type="button" class="lp-curr-expand-btn" id="lpCurrExpandBtn" aria-expanded="${isExpanded ? 'true' : 'false'}">
              <span>${isExpanded ? 'Tampilkan Lebih Ringkas ↑' : `Lihat Semua Bab (${chapters.length} Bab) ↓`}</span>
            </button>
          </div>
        ` : ''}
      `;

      u.icons(currRoot);
      revealObserver.observe(currRoot);

      currRoot.querySelectorAll('[data-curr-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextGrade = Number(btn.dataset.currTab) || 10;
          if (nextGrade === activeGradeTab) return;
          activeGradeTab = nextGrade;
          renderCurriculumExplorer({ fromTabSwitch: true });
        });
      });

      currRoot.querySelector('#lpCurrExpandBtn')?.addEventListener('click', () => {
        const nextExpanded = !expandedGrades[activeGradeTab];
        expandedGrades[activeGradeTab] = nextExpanded;
        renderCurriculumExplorer({ fromExpand: nextExpanded, fromTabSwitch: !nextExpanded });
      });
    }

    // 3. Live Global Leaderboard Preview + Smart Liga Zenit Fallback
    const lbRoot = document.getElementById('lpLeaderboardPreview');

    function renderLeaderboardFallback() {
      if (!lbRoot) return;
      lbRoot.innerHTML = `
        <div class="lp-lb-preview-banner">
          <img
            src="${MASCOT_ASSETS.celebrate}"
            alt="Raka EkoPuncak merayakan prestasi 7 Kasta Liga"
            width="68"
            height="68"
            loading="lazy"
            decoding="async"
            class="lp-lb-raka-mini"
            data-raka-fallback="1"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="fw-9 t-sm c-ink">Jadilah Pendaki #1 Season Ini hingga Liga Zenit!</span>
              <span class="lp-lb-sample-tag">Contoh Klasemen Season</span>
            </div>
            <p class="t-xs fw-6 c-sub mt-1 leading-snug">
              Kumpulkan XP Musim dari 27 Gunung Ekspedisi, latihan bab, &amp; Quiz Battle untuk menembus 7 Kasta Liga Nasional.
            </p>
          </div>
        </div>

        ${PREVIEW_LEADERBOARD.map((r, i) => `
          <div class="lp-lb-row${i === 0 ? ' is-top1' : ''}">
            <div class="flex items-center gap-3 min-w-0">
              <span class="rank-medal ${i === 0 ? 'r1' : i === 1 ? 'r2' : 'r3'}">${i + 1}</span>
              <span class="avatar" style="width:36px;height:36px;font-size:13px;background:${r.color}">${u.esc(r.initials)}</span>
              <div class="min-w-0">
                <div class="fw-8 t-sm c-ink truncate">${u.esc(r.name)}</div>
                <div class="t-xs fw-7 c-muted truncate">${u.esc(r.school)} · Kelas ${r.grade}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="badge badge-amber"><i data-lucide="flame" class="ic-xs"></i> ${r.streak}h</span>
              <span class="badge badge-emerald tabular">${u.num(r.xp, 0)} XP</span>
            </div>
          </div>
        `).join('')}
      `;

      u.icons(lbRoot);
      attachMascotFallbacks(lbRoot);
    }

    async function renderLeaderboardPreview() {
      if (!lbRoot) return;
      let rows = [];

      try {
        if (EK.db && EK.db.community && typeof EK.db.community.fetchLeaderboard === 'function') {
          const rowsData = await EK.db.community.fetchLeaderboard();
          if (Array.isArray(rowsData) && rowsData.length > 0) {
            rows = rowsData.slice(0, 5).map((r) => ({
              name: r.name || r.full_name || 'Pendaki',
              school: r.school || 'SMA Indonesia',
              grade: r.grade || r.kelas || 11,
              xp: Number(r.xp_total ?? r.xp) || 0,
              streak: Number(r.streak) || 0,
              avatarType: r.avatarType,
              avatarImage: r.avatarImage,
              avatarEmoji: r.avatarEmoji,
              avatarColor: r.avatarColor,
              avatarInitials: r.avatarInitials,
            }));
          }
        }
      } catch (e) {
        rows = [];
      }

      if (!rows.length) {
        renderLeaderboardFallback();
        return;
      }

      lbRoot.innerHTML = rows.map((r, i) => `
        <div class="lp-lb-row${i === 0 ? ' is-top1' : ''}">
          <div class="flex items-center gap-3 min-w-0">
            <span class="rank-medal ${i === 0 ? 'r1' : i === 1 ? 'r2' : i === 2 ? 'r3' : ''}">${i + 1}</span>
            ${u.renderUserAvatar(r, 38)}
            <div class="min-w-0">
              <div class="fw-8 t-sm c-ink truncate">${u.esc(r.name)}</div>
              <div class="t-xs fw-7 c-muted truncate">${u.esc(r.school)} · Kelas ${r.grade}</div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="badge badge-amber"><i data-lucide="flame" class="ic-xs"></i> ${r.streak}h</span>
            <span class="badge badge-emerald tabular">${u.num(r.xp, 0)} XP</span>
          </div>
        </div>
      `).join('');

      u.icons(lbRoot);
    }

    // 4. Smooth FAQ Accordion (syncs aria-expanded + CSS grid-template-rows)
    document.querySelectorAll('.lp-faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.lp-faq-item');
        if (!item) return;
        const nextOpen = !item.classList.contains('open');
        item.classList.toggle('open', nextOpen);
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
    });

    renderMiniMountain(true);
    renderCurriculumExplorer();
    renderLeaderboardPreview();
    u.icons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLandingPage);
  } else {
    initLandingPage();
  }
})();
