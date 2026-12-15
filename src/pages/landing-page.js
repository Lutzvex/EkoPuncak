// EkoPuncak v1.5.7: Public Landing Page Controller (src/pages/landing-page.js)
// Lean, zero-dependency controller for index.html: Theme, Drawer, Hero Quiz State Machine,
// Scroll-Scrubbed Trail, Lazy Lottie Runtime, Download Config, FAQ Accordion & Supabase Live Leaderboard.

(function () {
  'use strict';

  const MASCOT = Object.freeze({
    think: {
      src: 'assets/mascot/landing/hero-think.webp',
      w: 151,
      h: 358,
      alt: 'Maskot Raka berpikir sambil memegang buku catatan di tepi kartu kuis HOTS',
    },
    thumbsup: {
      src: 'assets/mascot/landing/hero-thumbsup.webp',
      w: 165,
      h: 347,
      alt: 'Maskot Raka mengacungkan dua jempol merayakan jawaban benar',
    },
    headThink: {
      src: 'assets/mascot/landing/hero-head-think.webp',
      w: 97,
      h: 135,
      alt: 'Ekspresi kepala Maskot Raka berpikir mengajak mencoba opsi lain',
    },
  });

  const LEAGUE_TIERS = Object.freeze([
    { id: 'bronze',   slug: 'perunggu', shortName: 'Perunggu', minXP: 0,     resetStartXp: 0 },
    { id: 'silver',   slug: 'perak',    shortName: 'Perak',    minXP: 2000,  resetStartXp: 0 },
    { id: 'gold',     slug: 'emas',     shortName: 'Emas',     minXP: 6000,  resetStartXp: 2000 },
    { id: 'sapphire', slug: 'safir',    shortName: 'Safir',    minXP: 12000, resetStartXp: 2000 },
    { id: 'emerald',  slug: 'zamrud',   shortName: 'Zamrud',   minXP: 22000, resetStartXp: 6000 },
    { id: 'diamond',  slug: 'berlian',  shortName: 'Berlian',  minXP: 35000, resetStartXp: 12000 },
    { id: 'zenith',   slug: 'zenit',    shortName: 'Zenit',    minXP: 50000, resetStartXp: 22000 },
  ]);

  const AVATAR_PALETTE = ['#0C7A59', '#0369A1', '#B45309', '#1D4ED8', '#047857', '#6D28D9'];
  const MONTH_NAMES_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const ICON_CHECK =
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6Z"></path></svg>';
  const ICON_WRONG =
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="9.5"></circle><path d="m15 9-6 6M9 9l6 6"></path></svg>';

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatIdNumber(val) {
    const n = Math.max(0, Math.floor(Number(val) || 0));
    try {
      return n.toLocaleString('id-ID');
    } catch (e) {
      return String(n);
    }
  }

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

  function stripMiddleDot(str) {
    return String(str == null ? '' : str).replace(/\s*\u00B7\s*/g, ', ');
  }

  function getActiveSeasonMeta() {
    const offsetMs = 7 * 3600 * 1000; // WIB (UTC+7)
    const shifted = new Date(Date.now() + offsetMs);
    const year = shifted.getUTCFullYear();
    const month = shifted.getUTCMonth() + 1;
    const seasonNum = Math.max(1, (year - 2026) * 12 + (month - 12) + 1);
    const mm = String(month).padStart(2, '0');
    return {
      id: 'S' + seasonNum + '-' + year + '-' + mm,
      number: seasonNum,
      label: 'Season ' + seasonNum + ' (' + (MONTH_NAMES_ID[month - 1] || 'Desember') + ' ' + year + ')',
    };
  }

  function resolveLeague(leagueInput, seasonXp) {
    if (leagueInput && typeof leagueInput === 'object') {
      const hit = LEAGUE_TIERS.find((t) => t.id === leagueInput.id || t.slug === leagueInput.slug);
      if (hit) return hit;
    }
    const xp = Math.max(0, Math.floor(Number(seasonXp) || 0));
    let matched = LEAGUE_TIERS[0];
    for (let i = 0; i < LEAGUE_TIERS.length; i += 1) {
      if (xp >= LEAGUE_TIERS[i].minXP) matched = LEAGUE_TIERS[i];
    }
    return matched;
  }

  function computeInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'EP';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function hashColor(name) {
    const s = String(name || 'EP');
    let h = 0;
    for (let i = 0; i < s.length; i += 1) {
      h = (h * 31 + s.charCodeAt(i)) | 0;
    }
    return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
  }

  function safeHttps(raw) {
    const s = String(raw || '').trim();
    return /^https:\/\/[^\s]+$/i.test(s) ? s : '';
  }

  function safeAvatarUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s) || /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(s)) {
      return s;
    }
    return '';
  }

  // --------------------------------------------------------------------------
  // 1. Theme Toggle Controller (ekopuncak_theme + cross-tab sync)
  // --------------------------------------------------------------------------
  function initThemeToggle() {
    const root = document.documentElement;
    const navBtn = document.getElementById('lpThemeToggle');
    const drawerBtn = document.getElementById('lpDrawerThemeToggle');
    const drawerLabel = document.getElementById('lpDrawerThemeLabel');
    const THEME_KEY = 'ekopuncak_theme';

    function currentTheme() {
      return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function applyTheme(theme, persist) {
      const resolved = theme === 'dark' ? 'dark' : 'light';
      const isDark = resolved === 'dark';
      root.setAttribute('data-theme', resolved);
      root.setAttribute('data-theme-mode', resolved);
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = resolved;

      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', isDark ? '#0B1310' : '#FFFFFF');

      if (navBtn) {
        navBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        navBtn.setAttribute('aria-label', isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap');
        navBtn.setAttribute('title', isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap');
      }
      if (drawerBtn) {
        drawerBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      }
      if (drawerLabel) {
        drawerLabel.textContent = isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap';
      }

      if (persist) {
        try {
          localStorage.setItem(THEME_KEY, resolved);
        } catch (e) {}
      }
    }

    let init = currentTheme();
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') init = saved;
    } catch (e) {}
    applyTheme(init, false);

    function toggle() {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    }

    if (navBtn) navBtn.addEventListener('click', toggle);
    if (drawerBtn) drawerBtn.addEventListener('click', toggle);

    window.addEventListener('storage', (ev) => {
      if (ev && ev.key === THEME_KEY) {
        applyTheme(ev.newValue === 'dark' ? 'dark' : 'light', false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer (<= 768px) + Escape & Focus Return
  // --------------------------------------------------------------------------
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('lpMenuToggle');
    const drawer = document.getElementById('lpMobileDrawer');
    const backdrop = document.getElementById('lpDrawerBackdrop');
    const closeBtn = document.getElementById('lpDrawerClose');
    if (!toggleBtn || !drawer || !backdrop) return;

    let isOpen = false;
    let hideTimer = null;

    function openDrawer() {
      if (isOpen) return;
      isOpen = true;
      if (hideTimer) clearTimeout(hideTimer);
      drawer.hidden = false;
      backdrop.hidden = false;
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        if (!isOpen) return;
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        if (closeBtn) closeBtn.focus();
      });
    }

    function closeDrawer(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';

      hideTimer = setTimeout(() => {
        if (!isOpen) {
          drawer.hidden = true;
          backdrop.hidden = true;
        }
      }, 220);

      if (restoreFocus) toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', () => {
      if (isOpen) closeDrawer(true);
      else openDrawer();
    });
    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer(true));
    backdrop.addEventListener('click', () => closeDrawer(true));

    drawer.querySelectorAll('[data-lp-drawer-close]').forEach((el) => {
      el.addEventListener('click', () => closeDrawer(false));
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && isOpen) {
        ev.preventDefault();
        closeDrawer(true);
      }
    });

    window.addEventListener('resize', () => {
      if (isOpen && window.innerWidth > 768) closeDrawer(false);
    }, { passive: true });
  }

  // --------------------------------------------------------------------------
  // 3. Sticky Navbar Scroll Shadow & Section Spy
  // --------------------------------------------------------------------------
  function initNavSpy() {
    const nav = document.getElementById('lpNav');
    const links = Array.from(document.querySelectorAll('.lp-nav-link[data-spy-link]'));

    if (nav) {
      let ticking = false;
      function updateScroll() {
        ticking = false;
        nav.classList.toggle('is-scrolled', (window.scrollY || 0) > 8);
      }
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScroll);
        }
      }, { passive: true });
      updateScroll();
    }

    if (!links.length || typeof window.IntersectionObserver !== 'function') return;

    const sectionIds = links.map((a) => a.getAttribute('data-spy-link')).filter(Boolean);
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          links.forEach((a) => {
            a.classList.toggle('is-active', a.getAttribute('data-spy-link') === activeId);
          });
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => io.observe(sec));
  }

  // --------------------------------------------------------------------------
  // 4. Lazy Lottie Runtime Manager (idle / interaction load + viewport pause)
  // --------------------------------------------------------------------------
  function createLottieManager() {
    const CDN_URLS = [
      'https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie_light.min.js',
      'https://unpkg.com/lottie-web@5.12.2/build/player/lottie_light.min.js',
    ];

    let libPromise = null;
    const dataCache = new Map();
    const instances = new Map(); // id -> { anim, el, mode, userPaused, inView, playedOnce }
    let viewportObserver = null;

    const debugState = {
      libLoaded: false,
      mountedIds: [],
      burstPlayedCount: 0,
    };
    window.__EK_LP_LOTTIE__ = debugState;

    function loadLottieRuntime() {
      if (window.lottie && typeof window.lottie.loadAnimation === 'function') {
        debugState.libLoaded = true;
        return Promise.resolve(window.lottie);
      }
      if (libPromise) return libPromise;

      libPromise = new Promise((resolve) => {
        let idx = 0;
        function tryNext() {
          if (idx >= CDN_URLS.length) {
            resolve(null);
            return;
          }
          const s = document.createElement('script');
          s.src = CDN_URLS[idx];
          s.async = true;
          s.crossOrigin = 'anonymous';
          s.onload = () => {
            const ok = Boolean(window.lottie && typeof window.lottie.loadAnimation === 'function');
            debugState.libLoaded = ok;
            resolve(ok ? window.lottie : null);
          };
          s.onerror = () => {
            idx += 1;
            tryNext();
          };
          document.head.appendChild(s);
        }
        tryNext();
      });
      return libPromise;
    }

    function fetchAnimationData(src) {
      if (dataCache.has(src)) return dataCache.get(src);
      const p = fetch(src, { cache: 'force-cache' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null);
      dataCache.set(src, p);
      return p;
    }

    function ensureObserver() {
      if (viewportObserver || typeof window.IntersectionObserver !== 'function') return viewportObserver;
      viewportObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const id = entry.target.id;
            const rec = instances.get(id);
            if (!rec || !rec.anim) return;
            rec.inView = entry.isIntersecting;

            if (prefersReducedMotion()) {
              rec.anim.pause();
              return;
            }

            if (rec.inView && !document.hidden && !rec.userPaused) {
              if (rec.mode === 'loop') {
                rec.anim.play();
              } else if (rec.mode === 'oneshot-view' && !rec.playedOnce) {
                rec.playedOnce = true;
                rec.anim.goToAndPlay(0, true);
              }
            } else {
              rec.anim.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      return viewportObserver;
    }

    async function mountElement(el) {
      if (!el || !el.id) return null;
      if (instances.has(el.id)) return instances.get(el.id);

      const src = el.getAttribute('data-lottie-src');
      if (!src) return null;

      const mode = el.getAttribute('data-lottie-mode') || 'oneshot';
      const [lottieLib, animData] = await Promise.all([loadLottieRuntime(), fetchAnimationData(src)]);
      if (!lottieLib || !animData) return null;
      if (instances.has(el.id)) return instances.get(el.id);

      const anim = lottieLib.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: mode === 'loop',
        autoplay: false,
        animationData: animData,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
          progressiveLoad: true,
        },
      });

      el.setAttribute('data-lottie-ready', '1');
      if (debugState.mountedIds.indexOf(el.id) === -1) {
        debugState.mountedIds.push(el.id);
      }

      const rec = {
        anim,
        el,
        mode,
        userPaused: false,
        inView: false,
        playedOnce: false,
      };
      instances.set(el.id, rec);

      if (prefersReducedMotion()) {
        // Hold clean resting frame when reduced motion is preferred
        const restFrame = mode === 'oneshot' ? 0 : Math.floor((anim.totalFrames || 0) * 0.25);
        anim.goToAndStop(restFrame, true);
      } else {
        const obs = ensureObserver();
        if (obs) obs.observe(el);
      }

      return rec;
    }

    async function playOneshot(id) {
      const el = document.getElementById(id);
      if (!el) return;
      const rec = (await mountElement(el)) || instances.get(id);
      if (!rec || !rec.anim) return;
      if (prefersReducedMotion()) return;
      rec.anim.goToAndPlay(0, true);
      if (id === 'lpHeroXpBurst') {
        debugState.burstPlayedCount += 1;
      }
    }

    function setUserPaused(id, paused) {
      const rec = instances.get(id);
      if (!rec || !rec.anim) return;
      rec.userPaused = Boolean(paused);
      if (rec.userPaused || prefersReducedMotion()) {
        rec.anim.pause();
      } else if (rec.inView && !document.hidden) {
        rec.anim.play();
      }
    }

    function mountAmbientOnIdle() {
      const ambientEls = Array.from(
        document.querySelectorAll('[data-lottie-src][data-lottie-mode="loop"], [data-lottie-src][data-lottie-mode="oneshot-view"]')
      );
      if (!ambientEls.length) return;

      const startMount = () => {
        ambientEls.forEach((el) => {
          mountElement(el);
        });
      };

      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(startMount, { timeout: 1400 });
      } else {
        setTimeout(startMount, 650);
      }
    }

    // Pause all running animations when browser tab is hidden
    document.addEventListener('visibilitychange', () => {
      instances.forEach((rec) => {
        if (!rec.anim) return;
        if (document.hidden) {
          rec.anim.pause();
        } else if (rec.mode === 'loop' && rec.inView && !rec.userPaused && !prefersReducedMotion()) {
          rec.anim.play();
        }
      });
    });

    // React to live prefers-reduced-motion changes
    try {
      const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mql && typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', () => {
          const reduced = prefersReducedMotion();
          instances.forEach((rec) => {
            if (!rec.anim) return;
            if (reduced) rec.anim.pause();
            else if (rec.mode === 'loop' && rec.inView && !rec.userPaused) rec.anim.play();
          });
        });
      }
    } catch (e) {}

    return {
      warmRuntime: () => loadLottieRuntime(),
      mountElement,
      playOneshot,
      setUserPaused,
      mountAmbientOnIdle,
    };
  }

  // --------------------------------------------------------------------------
  // 5. Hero HOTS Quiz State Machine + Peek-Over Mascot Choreography
  // --------------------------------------------------------------------------
  function initHeroQuiz(lottieMgr) {
    const card = document.getElementById('lpHeroQuizCard');
    const stage = document.getElementById('lpHeroMascotStage');
    const img = document.getElementById('lpHeroMascotImg');
    const optsRoot = document.getElementById('hero-quiz-options');
    const feedback = document.getElementById('lpHeroQuizFeedback');
    const resetBtn = document.getElementById('lpHeroQuizReset');
    const xpToast = document.getElementById('lpHeroXpToast');
    const xpToastText = document.getElementById('lpHeroXpToastText');
    const xpPop = document.getElementById('lpHeroXpPop');
    if (!card || !stage || !img || !optsRoot) return;

    const buttons = Array.from(optsRoot.querySelectorAll('.lp-quiz-opt'));
    let state = 'idle'; // 'idle' | 'wrong' | 'correct'
    let preloaded = false;

    function preloadExpressions() {
      if (preloaded) return;
      preloaded = true;
      [MASCOT.thumbsup.src, MASCOT.headThink.src].forEach((src) => {
        const im = new Image();
        im.src = src;
      });
      // Pre-warm Lottie runtime & xp-burst JSON on first user interaction
      const burstEl = document.getElementById('lpHeroXpBurst');
      if (burstEl) lottieMgr.mountElement(burstEl);
    }

    function setMascotAsset(asset) {
      if (img.getAttribute('src') !== asset.src) {
        img.setAttribute('src', asset.src);
      }
      img.setAttribute('width', String(asset.w));
      img.setAttribute('height', String(asset.h));
      img.setAttribute('alt', asset.alt);
    }

    function clearButtonStates() {
      buttons.forEach((btn) => {
        btn.classList.remove('is-correct', 'is-wrong');
        btn.setAttribute('aria-pressed', 'false');
        const mark = btn.querySelector('.lp-quiz-mark');
        if (mark) mark.innerHTML = '';
      });
    }

    function resetQuiz() {
      state = 'idle';
      clearButtonStates();
      card.setAttribute('data-quiz-state', 'idle');
      stage.setAttribute('data-state', 'idle');
      setMascotAsset(MASCOT.think);
      if (feedback) {
        feedback.textContent = 'Pilih opsi A sampai D untuk uji jawaban secara instan.';
        feedback.className = 'lp-quiz-feedback';
      }
      if (resetBtn) resetBtn.hidden = true;
      if (xpToast) xpToast.hidden = true;
      if (xpToastText) xpToastText.textContent = '+150 XP ditambahkan';
      if (xpPop) xpPop.classList.remove('is-popping');
    }

    function triggerCorrect(btn) {
      state = 'correct';
      clearButtonStates();
      btn.classList.add('is-correct');
      btn.setAttribute('aria-pressed', 'true');
      const mark = btn.querySelector('.lp-quiz-mark');
      if (mark) mark.innerHTML = ICON_CHECK;

      card.setAttribute('data-quiz-state', 'correct');
      stage.setAttribute('data-state', 'idle');
      void stage.offsetWidth; // restart spring cleanly
      setMascotAsset(MASCOT.thumbsup);
      stage.setAttribute('data-state', 'correct');

      if (feedback) {
        feedback.textContent = 'Tepat! +150 XP. 120 − 2P = −30 + 3P menghasilkan 5P = 150, sehingga P* = 30 dan Q* = 60.';
        feedback.className = 'lp-quiz-feedback is-correct';
      }
      if (resetBtn) resetBtn.hidden = false;

      if (xpToastText) xpToastText.textContent = '+150 XP ditambahkan';
      if (xpToast) xpToast.hidden = false;
      if (xpPop && !prefersReducedMotion()) {
        xpPop.classList.remove('is-popping');
        void xpPop.offsetWidth;
        xpPop.classList.add('is-popping');
      }

      lottieMgr.playOneshot('lpHeroXpBurst');
    }

    function triggerWrong(btn) {
      state = 'wrong';
      clearButtonStates();
      btn.classList.add('is-wrong');
      btn.setAttribute('aria-pressed', 'true');
      const mark = btn.querySelector('.lp-quiz-mark');
      if (mark) mark.innerHTML = ICON_WRONG;

      card.setAttribute('data-quiz-state', 'idle');
      stage.setAttribute('data-state', 'idle');
      void card.offsetWidth;
      card.setAttribute('data-quiz-state', 'wrong');
      setMascotAsset(MASCOT.headThink);
      stage.setAttribute('data-state', 'wrong');

      if (xpToast) xpToast.hidden = true;
      if (xpPop) xpPop.classList.remove('is-popping');

      if (feedback) {
        feedback.textContent = 'Coba opsi lain! Petunjuk: samakan Qd = Qs (120 − 2P = −30 + 3P).';
        feedback.className = 'lp-quiz-feedback is-wrong';
      }
      if (resetBtn) resetBtn.hidden = false;
    }

    buttons.forEach((btn) => {
      btn.addEventListener('pointerenter', () => {
        preloadExpressions();
        if (state !== 'correct') {
          stage.setAttribute('data-state', 'hover');
        }
      });

      btn.addEventListener('pointerleave', () => {
        if (state !== 'correct') {
          stage.setAttribute('data-state', state === 'wrong' ? 'wrong' : 'idle');
        }
      });

      btn.addEventListener('focus', () => {
        preloadExpressions();
        if (state !== 'correct') {
          stage.setAttribute('data-state', 'hover');
        }
      });

      btn.addEventListener('blur', () => {
        if (state !== 'correct') {
          stage.setAttribute('data-state', state === 'wrong' ? 'wrong' : 'idle');
        }
      });

      btn.addEventListener('click', () => {
        preloadExpressions();
        const isCorrect = btn.getAttribute('data-correct') === 'true';
        if (isCorrect) triggerCorrect(btn);
        else triggerWrong(btn);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', resetQuiz);
    }

    // Idle preload of mascot swap assets for instant first click
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(preloadExpressions, { timeout: 1800 });
    } else {
      setTimeout(preloadExpressions, 900);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Scroll-Scrubbed 27 Gunung S-Curve Trail (60fps GPU translate3d + dashoffset)
  // --------------------------------------------------------------------------
  function initScrollTrail() {
    const section = document.getElementById('lpTrailSpotlight');
    const canvas = document.getElementById('lpTrailCanvas');
    const svg = document.getElementById('lpTrailSvg');
    const activePath = document.getElementById('lpTrailPathActive');
    const mascotStage = document.getElementById('lpTrailMascotStage');
    if (!section || !canvas || !svg || !activePath || !mascotStage) return;

    const nodes = Array.from(svg.querySelectorAll('.lp-trail-node[data-node-pct]'));
    const totalLen = activePath.getTotalLength();
    if (!totalLen) return;

    activePath.style.strokeDasharray = String(totalLen);
    let inView = true;
    let rafPending = false;
    let currentProgress = 0.54;

    function applyProgress(p) {
      const clamped = Math.max(0.14, Math.min(0.95, p));
      currentProgress = clamped;

      // Draw SVG path stroke smoothly
      activePath.style.strokeDashoffset = String(totalLen * (1 - clamped));

      // Position trail-walk.webp exactly on the S-curve point inside canvas
      const pt = activePath.getPointAtLength(totalLen * clamped);
      const canvasRect = canvas.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      if (svgRect.width > 0 && svgRect.height > 0) {
        const scaleX = svgRect.width / 440;
        const scaleY = svgRect.height / 156;
        const offsetX = svgRect.left - canvasRect.left;
        const offsetY = svgRect.top - canvasRect.top;

        const mascotW = mascotStage.offsetWidth || 64;
        const mascotH = mascotStage.offsetHeight || 104;
        const rawX = offsetX + pt.x * scaleX - mascotW * 0.45;
        const rawY = offsetY + pt.y * scaleY - mascotH * 0.84;

        const safeX = Math.max(4, Math.min(canvasRect.width - mascotW - 4, rawX));
        const safeY = Math.max(2, Math.min(canvasRect.height - mascotH - 2, rawY));
        mascotStage.style.setProperty('--trail-x', safeX.toFixed(1) + 'px');
        mascotStage.style.setProperty('--trail-y', safeY.toFixed(1) + 'px');
      }

      // Highlight reached milestone nodes
      nodes.forEach((g) => {
        const threshold = Number(g.getAttribute('data-node-pct')) || 0;
        g.classList.toggle('is-reached', clamped + 0.04 >= threshold);
      });
    }

    function updateFromScroll() {
      rafPending = false;
      if (prefersReducedMotion()) {
        applyProgress(0.62);
        return;
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress moves smoothly from 0.16 (entering bottom) to 0.92 (passing upper third)
      const ratio = (vh * 0.88 - rect.top) / (vh * 0.72 + rect.height * 0.5);
      const mapped = 0.16 + Math.max(0, Math.min(1, ratio)) * 0.78;
      applyProgress(mapped);
    }

    function scheduleUpdate() {
      if (!inView || rafPending) return;
      rafPending = true;
      requestAnimationFrame(updateFromScroll);
    }

    if (typeof window.IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          inView = Boolean(entry && entry.isIntersecting);
          if (inView) scheduleUpdate();
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(section);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    if (typeof window.ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => applyProgress(currentProgress));
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', () => applyProgress(currentProgress), { passive: true });
    }

    updateFromScroll();
  }

  // --------------------------------------------------------------------------
  // 7. Soluna Voice Wave Toggle + Summit CTA Sparkle Replay
  // --------------------------------------------------------------------------
  function initMicroControls(lottieMgr) {
    const waveToggle = document.getElementById('lpVoiceWaveToggle');
    const waveEl = document.getElementById('lpVoiceWaveLottie');
    if (waveToggle && waveEl) {
      let paused = prefersReducedMotion();
      waveToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      waveToggle.setAttribute('aria-label', paused ? 'Putar animasi gelombang suara Soluna' : 'Jeda animasi gelombang suara Soluna');

      waveToggle.addEventListener('click', async () => {
        await lottieMgr.mountElement(waveEl);
        paused = !paused;
        waveToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
        waveToggle.setAttribute('aria-label', paused ? 'Putar animasi gelombang suara Soluna' : 'Jeda animasi gelombang suara Soluna');
        lottieMgr.setUserPaused('lpVoiceWaveLottie', paused);
      });
    }

    const finalCta = document.getElementById('lpFinalCtaBtn');
    if (finalCta) {
      finalCta.addEventListener('pointerenter', () => {
        lottieMgr.playOneshot('lpSummitSparkleLottie');
      });
      finalCta.addEventListener('focus', () => {
        lottieMgr.playOneshot('lpSummitSparkleLottie');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 8. FAQ Smooth Accordion (CSS grid-template-rows + keyboard support)
  // --------------------------------------------------------------------------
  function initFaqAccordion() {
    const list = document.getElementById('lpFaqList');
    if (!list) return;
    const triggers = Array.from(list.querySelectorAll('.lp-faq-trigger'));

    triggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.lp-faq-item');
        if (!item) return;
        const willOpen = !item.classList.contains('is-open');

        // Exclusive accordion: keep one open at a time for airy rhythm
        triggers.forEach((otherBtn) => {
          const otherItem = otherBtn.closest('.lp-faq-item');
          if (!otherItem) return;
          const open = otherItem === item ? willOpen : false;
          otherItem.classList.toggle('is-open', open);
          otherBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      });

      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          triggers[(idx + 1) % triggers.length].focus();
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          triggers[(idx - 1 + triggers.length) % triggers.length].focus();
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8b. Spotlight 3 Apple-Style Hardware Accordion Showcase
  // --------------------------------------------------------------------------
  function initSyncShowcaseAccordion() {
    const stage = document.getElementById('lpSyncShowcase');
    const accordion = document.getElementById('lpSyncAccordion');
    if (!stage || !accordion) return;
    const triggers = Array.from(accordion.querySelectorAll('.lp-sync-trigger[data-sync-target]'));
    if (!triggers.length) return;

    const laptopImg = document.getElementById('lpSyncLaptopImg');
    const SCREENS = Object.freeze({
      desktop: {
        src: (laptopImg && laptopImg.getAttribute('data-desktop-src')) || 'assets/mascot/landing/preview-desktop.webp?v=1.5.7-1',
        alt:
          (laptopImg && laptopImg.getAttribute('data-desktop-alt')) ||
          'Tampilan nyata dasbor EkoPuncak di laptop menampilkan progres Kelas 12, target harian, dan kode rombel Mode Guru',
        w: '1024',
        h: '575',
      },
      teacher: {
        src: (laptopImg && laptopImg.getAttribute('data-teacher-src')) || 'assets/mascot/landing/preview-teacher.webp?v=1.5.7-1',
        alt:
          (laptopImg && laptopImg.getAttribute('data-teacher-alt')) ||
          'Tampilan asli Dasbor dan Analitik Kelas Portal Guru EkoPuncak',
        w: '1024',
        h: '503',
      },
    });

    let teacherPreloaded = false;
    let currentScreenMode = 'desktop';
    let swapTimer = null;
    let swapToken = 0;

    function preloadTeacherPreview() {
      if (teacherPreloaded) return;
      teacherPreloaded = true;
      const im = new Image();
      im.src = SCREENS.teacher.src;
    }

    function applyScreenAsset(mode) {
      if (!laptopImg) return;
      const next = SCREENS[mode] || SCREENS.desktop;
      laptopImg.setAttribute('src', next.src);
      laptopImg.setAttribute('alt', next.alt);
      laptopImg.setAttribute('width', next.w);
      laptopImg.setAttribute('height', next.h);
      laptopImg.classList.toggle('is-teacher-preview', mode === 'teacher');
    }

    function syncLaptopScreen(targetKey) {
      if (!laptopImg) return;
      const nextMode = targetKey === 'teacher' ? 'teacher' : 'desktop';
      if (nextMode === 'teacher') preloadTeacherPreview();
      if (nextMode === currentScreenMode) return;

      currentScreenMode = nextMode;
      swapToken += 1;
      const token = swapToken;
      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = null;
      }

      if (prefersReducedMotion()) {
        laptopImg.classList.remove('is-swapping');
        applyScreenAsset(nextMode);
        return;
      }

      laptopImg.classList.add('is-swapping');
      swapTimer = setTimeout(() => {
        swapTimer = null;
        if (token !== swapToken) return;

        const reveal = () => {
          if (token !== swapToken) return;
          requestAnimationFrame(() => {
            if (token === swapToken) laptopImg.classList.remove('is-swapping');
          });
        };

        applyScreenAsset(nextMode);
        if (laptopImg.complete && laptopImg.naturalWidth > 0) {
          reveal();
        } else {
          laptopImg.addEventListener('load', reveal, { once: true });
          laptopImg.addEventListener('error', reveal, { once: true });
        }
      }, 140);
    }

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(preloadTeacherPreview, { timeout: 2200 });
    } else {
      setTimeout(preloadTeacherPreview, 1200);
    }

    function activateView(targetKey, focusTrigger) {
      stage.setAttribute('data-sync-view', targetKey);
      syncLaptopScreen(targetKey);
      triggers.forEach((btn) => {
        const item = btn.closest('.lp-sync-item');
        const isMatch = btn.getAttribute('data-sync-target') === targetKey;
        if (item) item.classList.toggle('is-open', isMatch);
        btn.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
        if (isMatch && focusTrigger) btn.focus();
      });
    }

    triggers.forEach((btn, idx) => {
      btn.addEventListener('pointerenter', preloadTeacherPreview, { once: true });
      btn.addEventListener('focus', preloadTeacherPreview, { once: true });

      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-sync-target') || 'sync';
        activateView(key, false);
      });

      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          const nextBtn = triggers[(idx + 1) % triggers.length];
          nextBtn.focus();
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          const prevBtn = triggers[(idx - 1 + triggers.length) % triggers.length];
          prevBtn.focus();
        } else if (ev.key === 'Home') {
          ev.preventDefault();
          triggers[0].focus();
        } else if (ev.key === 'End') {
          ev.preventDefault();
          triggers[triggers.length - 1].focus();
        }
      });
    });

    syncLaptopScreen(stage.getAttribute('data-sync-view') || 'sync');
  }

  // --------------------------------------------------------------------------
  // 9. Multi-Platform Download Hub Links & Interactive Platform Tabs
  // --------------------------------------------------------------------------
  function initDownloadLinks() {
    const cfg = window.EKOPUNCAK_DOWNLOADS;
    if (!cfg || typeof cfg !== 'object') return;

    const map = [
      ['lpDownloadAndroidBtn', cfg.androidApkUrl],
      ['lpDownloadWindowsBtn', cfg.windowsUrl],
      ['lpDownloadMacLink', cfg.macArm64Url],
      ['lpDownloadMacX64Link', cfg.macX64Url],
      ['lpDownloadLinuxLink', cfg.linuxUrl],
      ['lpDownloadReleasesLink', cfg.releasesPageUrl],
    ];

    map.forEach(([id, rawUrl]) => {
      const el = document.getElementById(id);
      const url = safeHttps(rawUrl);
      if (el && url) {
        el.setAttribute('href', url);
      }
    });

    const androidMeta = document.getElementById('lpAndroidMeta');
    if (androidMeta && cfg.androidFileSize) {
      androidMeta.textContent = stripMiddleDot(cfg.androidFileSize);
    }
  }

  function initDownloadTabs() {
    const layout = document.getElementById('lpDownloadLayout');
    if (!layout) return;
    const tabs = Array.from(layout.querySelectorAll('[data-dl-tab]'));
    const panels = Array.from(layout.querySelectorAll('[data-dl-panel]'));
    const captionEl = document.getElementById('lpDownloadCaption');
    if (!tabs.length || !panels.length) return;

    const CAPTIONS = {
      android: 'Tampilan asli beranda EkoPuncak di ponsel Android dengan kartu ekspedisi dan Check-in 7 Hari.',
      desktop: 'Tampilan asli dasbor EkoPuncak di layar laptop untuk membaca grafik, bank soal, dan Mode Guru.',
      web: 'Buka langsung lewat browser di HP maupun laptop. Progres akun selalu tersinkron otomatis.',
    };

    function activateTab(key, focusTab) {
      layout.setAttribute('data-active-platform', key);
      tabs.forEach((tab) => {
        const isSelected = tab.getAttribute('data-dl-tab') === key;
        tab.classList.toggle('is-active', isSelected);
        tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        if (isSelected && focusTab) tab.focus();
      });
      panels.forEach((panel) => {
        const match = panel.getAttribute('data-dl-panel') === key;
        panel.hidden = !match;
      });
      if (captionEl && CAPTIONS[key]) {
        captionEl.textContent = CAPTIONS[key];
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-dl-tab') || 'android';
        activateTab(key, false);
      });

      tab.addEventListener('keydown', (ev) => {
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          const key = tabs[nextIdx].getAttribute('data-dl-tab') || 'android';
          activateTab(key, true);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 10. Real-Time Supabase Live Leaderboard (get_leaderboard_public)
  //     Implements Loading (Skeleton), Live Data, Empty, and Error states (R-27)
  // --------------------------------------------------------------------------
  function initLiveLeaderboard() {
    const root = document.getElementById('lpLeaderboardPreview');
    const seasonEl = document.getElementById('lpLbSeasonBadge');
    const refreshBtn = document.getElementById('lpLbRefreshBtn');
    if (!root) return;

    const state = {
      loading: true,
      error: false,
      inFlight: false,
      updatedAt: 0,
      season: getActiveSeasonMeta(),
      rows: [],
    };

    function renderSkeleton() {
      root.setAttribute('aria-busy', 'true');
      root.innerHTML =
        '<div class="lp-lb-skeleton" role="status">' +
          '<span class="lp-sr-only">Memuat klasemen live nasional...</span>' +
          '<div class="lp-skel-row"><span class="lp-skel-rank"></span><span class="lp-skel-av"></span><div class="lp-skel-lines"><i></i><i></i></div><span class="lp-skel-xp"></span></div>' +
          '<div class="lp-skel-row"><span class="lp-skel-rank"></span><span class="lp-skel-av"></span><div class="lp-skel-lines"><i></i><i></i></div><span class="lp-skel-xp"></span></div>' +
          '<div class="lp-skel-row"><span class="lp-skel-rank"></span><span class="lp-skel-av"></span><div class="lp-skel-lines"><i></i><i></i></div><span class="lp-skel-xp"></span></div>' +
        '</div>';
    }

    function normalizeRpcRows(rawRows, activeSeason) {
      const activeId = (activeSeason && activeSeason.id) || 'S1-2026-12';
      return (Array.isArray(rawRows) ? rawRows : [])
        .filter((r) => {
          if (!r) return false;
          const nm = String(r.full_name || '').trim().toLowerCase();
          return nm !== 'demo pendaki' && nm !== 'akun demo';
        })
        .map((r) => {
          const cfg = r.avatar_config && typeof r.avatar_config === 'object' ? r.avatar_config : null;
          const xpTotal = Math.max(0, Math.floor(Number(r.xp_total) || 0));
          const rowSeasonId = String(r.current_season_id || '').trim();
          const hasSeason = r.season_xp !== undefined && r.season_xp !== null;
          let seasonXp;
          if (hasSeason && (!rowSeasonId || rowSeasonId === activeId)) {
            seasonXp = Math.max(0, Math.floor(Number(r.season_xp) || 0));
          } else if (hasSeason && rowSeasonId && rowSeasonId !== activeId) {
            seasonXp = resolveLeague(null, r.season_xp).resetStartXp;
          } else {
            seasonXp = Math.min(xpTotal, 21999);
          }
          const league = resolveLeague(null, seasonXp);
          const gradeNum = Number(r.grade);
          return {
            name: String(r.full_name || 'Pendaki EkoPuncak').trim() || 'Pendaki EkoPuncak',
            school: String(r.school || 'SMA Indonesia').trim() || 'SMA Indonesia',
            grade: [10, 11, 12].includes(gradeNum) ? gradeNum : 11,
            streak: Math.max(0, Math.floor(Number(r.streak_days) || 0)),
            season_xp: seasonXp,
            xp_total: xpTotal,
            league,
            avatar_url: safeAvatarUrl((cfg && cfg.uploadDataUrl) || r.avatar_url || ''),
          };
        })
        .sort((a, b) => (b.season_xp - a.season_xp) || (b.xp_total - a.xp_total) || (b.streak - a.streak) || a.name.localeCompare(b.name))
        .slice(0, 5)
        .map((row, idx) => Object.assign({ rank: idx + 1 }, row));
    }

    function renderRow(row, idx) {
      const rank = Number(row.rank) || idx + 1;
      const league = resolveLeague(row.league, row.season_xp);
      const xp = Math.max(0, Math.floor(Number(row.season_xp != null ? row.season_xp : row.xp_total) || 0));
      const streak = Math.max(0, Math.floor(Number(row.streak) || 0));
      const name = String(row.name || 'Pendaki EkoPuncak');
      const school = String(row.school || 'SMA Indonesia');
      const ini = computeInitials(name);
      const bg = hashColor(name);
      const photo = safeAvatarUrl(row.avatar_url || (row.avatar_config && row.avatar_config.uploadDataUrl) || '');

      const avatarHtml = photo
        ? '<span class="lp-lb-avatar" style="background:' + escHtml(bg) + '">' +
            '<img src="' + escHtml(photo) + '" alt="Avatar ' + escHtml(name) + '" width="40" height="40" decoding="async" referrerpolicy="no-referrer" data-lb-ini="' + escHtml(ini) + '" />' +
          '</span>'
        : '<span class="lp-lb-avatar" style="background:' + escHtml(bg) + '" aria-hidden="true">' + escHtml(ini) + '</span>';

      return (
        '<div class="lp-lb-row' + (rank === 1 ? ' is-top1' : '') + '">' +
          '<div class="lp-lb-left">' +
            '<span class="lp-lb-rank">' + rank + '</span>' +
            avatarHtml +
            '<div class="lp-lb-info">' +
              '<p class="lp-lb-name">' + escHtml(name) + '</p>' +
              '<p class="lp-lb-meta">' + escHtml(school) + ', ' + escHtml(league.shortName) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="lp-lb-right">' +
            '<span class="lp-lb-xp">' + formatIdNumber(xp) + ' XP</span>' +
            '<span class="lp-lb-streak">' + streak + ' hari streak</span>' +
          '</div>' +
        '</div>'
      );
    }

    function bindAvatarFallbacks() {
      root.querySelectorAll('img[data-lb-ini]').forEach((im) => {
        const swap = () => {
          const wrap = im.closest('.lp-lb-avatar');
          if (wrap) wrap.textContent = im.getAttribute('data-lb-ini') || 'EP';
        };
        im.addEventListener('error', swap, { once: true });
        if (im.complete && im.naturalWidth === 0) swap();
      });
    }

    function render() {
      if (seasonEl && state.season && state.season.label) {
        seasonEl.textContent = stripMiddleDot(state.season.label);
      }

      if (state.loading) {
        renderSkeleton();
        return;
      }

      root.setAttribute('aria-busy', 'false');
      const topRows = state.rows.slice(0, 3);

      if (!topRows.length) {
        if (state.error) {
          root.innerHTML =
            '<div class="lp-lb-state" role="status">' +
              '<p class="lp-lb-state-title">Klasemen Live belum dapat dimuat</p>' +
              '<p class="lp-lb-state-desc">Koneksi ke server Supabase sedang terganggu. Coba muat ulang beberapa saat lagi.</p>' +
              '<button type="button" class="lp-lb-refresh" id="lpLbRetryBtn">Coba Muat Ulang</button>' +
            '</div>';
          const retry = document.getElementById('lpLbRetryBtn');
          if (retry) retry.addEventListener('click', () => loadLeaderboard(true));
        } else {
          root.innerHTML =
            '<div class="lp-lb-state" role="status">' +
              '<p class="lp-lb-state-title">Jadilah Pendaki #1 Musim Ini</p>' +
              '<p class="lp-lb-state-desc">Belum ada siswa tercatat pada musim berjalan. Daftar gratis dan selesaikan Pos 1 untuk memimpin klasemen nasional.</p>' +
              '<a href="login.html?mode=register" class="lp-btn-primary lp-btn-xs">Mulai Mendaki Gratis</a>' +
            '</div>';
        }
        return;
      }

      root.innerHTML = topRows.map(renderRow).join('');
      bindAvatarFallbacks();
    }

    async function fetchViaApi() {
      const res = await fetch('/api/public-leaderboard?limit=10', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('API ' + res.status);
      const ct = String(res.headers.get('content-type') || '').toLowerCase();
      if (ct.indexOf('application/json') === -1) throw new Error('Non-JSON');
      const data = await res.json();
      if (!data || data.ok !== true || !Array.isArray(data.leaderboard)) {
        throw new Error('Bad payload');
      }
      return {
        season: data.season || getActiveSeasonMeta(),
        rows: data.leaderboard,
      };
    }

    async function fetchViaSupabaseRpc() {
      const ek = window.EK || window.EkoPuncak || {};
      const sbCfg = ek.SUPABASE_CONFIG || {};
      const sbUrl = String(sbCfg.SUPABASE_URL || '').replace(/\/+$/, '');
      const sbKey = String(sbCfg.SUPABASE_ANON_KEY || '').trim();
      if (!sbUrl || !sbKey) throw new Error('Supabase config missing');

      const res = await fetch(sbUrl + '/rest/v1/rpc/get_leaderboard_public', {
        method: 'POST',
        headers: {
          apikey: sbKey,
          Authorization: 'Bearer ' + sbKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ p_grade: null, p_limit: 10 }),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('RPC ' + res.status);
      const rawRows = await res.json();
      const season = getActiveSeasonMeta();
      return {
        season,
        rows: normalizeRpcRows(rawRows, season),
      };
    }

    async function loadLeaderboard(force) {
      if (state.inFlight) return;
      if (!force && state.updatedAt > 0 && Date.now() - state.updatedAt < 15000) return;

      state.inFlight = true;
      if (state.updatedAt === 0 || force) {
        state.loading = true;
        render();
      }
      if (refreshBtn) refreshBtn.disabled = true;

      try {
        let result;
        // Prefer direct Supabase RPC when running locally without /api/public-leaderboard route
        const isLocalDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        if (isLocalDev) {
          result = await fetchViaSupabaseRpc();
        } else {
          try {
            result = await fetchViaApi();
          } catch (e) {
            result = await fetchViaSupabaseRpc();
          }
        }
        state.rows = Array.isArray(result.rows) ? result.rows : [];
        state.season = result.season || getActiveSeasonMeta();
        state.error = false;
        state.updatedAt = Date.now();
      } catch (err) {
        if (state.updatedAt === 0) {
          state.rows = [];
          state.error = true;
        }
      } finally {
        state.loading = false;
        state.inFlight = false;
        if (refreshBtn) refreshBtn.disabled = false;
        render();
      }
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => loadLeaderboard(true));
    }

    // Trigger initial fetch right after first paint
    requestAnimationFrame(() => loadLeaderboard(true));

    // Gentle 60s refresh only while tab is visible
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadLeaderboard(false);
      }
    }, 60000);
  }

  // --------------------------------------------------------------------------
  // 11. Installation Troubleshooting Accordion ("Kendala instalasi?")
  // --------------------------------------------------------------------------
  function initInstallHelpAccordion() {
    const wrap = document.getElementById('lpInstallHelp');
    const toggle = document.getElementById('lpInstallHelpToggle');
    if (!wrap || !toggle) return;

    toggle.addEventListener('click', () => {
      const willOpen = !wrap.classList.contains('is-open');
      wrap.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  }

  // --------------------------------------------------------------------------
  // 12. Accessible Public Report Modal ("Lapor Soal / Bug" -> POST /api/feedback)
  // --------------------------------------------------------------------------
  function initReportModal() {
    const openBtn = document.getElementById('lpBtnOpenReport');
    const modal = document.getElementById('lpReportModal');
    const closeBtn = document.getElementById('lpReportModalClose');
    const cancelBtn = document.getElementById('lpReportCancelBtn');
    const form = document.getElementById('lpReportForm');
    const nameInput = document.getElementById('lpReportName');
    const catInput = document.getElementById('lpReportCategory');
    const msgInput = document.getElementById('lpReportMessage');
    const hpInput = document.getElementById('lpReportWebsite');
    const statusEl = document.getElementById('lpReportStatus');
    const submitBtn = document.getElementById('lpReportSubmitBtn');
    if (!openBtn || !modal || !form) return;

    function setStatus(text, kind) {
      if (!statusEl) return;
      if (!text) {
        statusEl.hidden = true;
        statusEl.textContent = '';
        statusEl.className = 'lp-report-status';
        return;
      }
      statusEl.hidden = false;
      statusEl.textContent = text;
      statusEl.className = 'lp-report-status' + (kind ? ' is-' + kind : '');
    }

    function openModal() {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      setStatus('', '');
      requestAnimationFrame(() => {
        if (msgInput) msgInput.focus();
      });
    }

    function closeModal() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = '';
      openBtn.focus();
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) closeModal();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !modal.hidden) {
        ev.preventDefault();
        closeModal();
      }
    });

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const message = String((msgInput && msgInput.value) || '').trim();
      if (message.length < 10) {
        setStatus('Tuliskan detail laporan minimal 10 karakter agar tim mudah menelusuri kendalanya.', 'error');
        if (msgInput) msgInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mengirim...';
      }
      setStatus('Mengirim laporan ke tim EkoPuncak...', '');

      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            type: 'public_report',
            name: String((nameInput && nameInput.value) || '').trim(),
            category: String((catInput && catInput.value) || 'hots_key'),
            message,
            pageUrl: window.location.href,
            website: String((hpInput && hpInput.value) || ''),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error((data && data.error) || 'Layanan laporan sedang sibuk.');
        }
        form.reset();
        setStatus(data.message || 'Terima kasih! Laporanmu sudah kami terima.', 'success');
      } catch (err) {
        setStatus('Laporan belum terkirim otomatis. Kamu dapat mengirim langsung ke ekopuncak64@gmail.com atau GitHub Issues.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Kirim Laporan';
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // Boot
  // --------------------------------------------------------------------------
  function boot() {
    initThemeToggle();
    initMobileDrawer();
    initNavSpy();
    initSyncShowcaseAccordion();
    initFaqAccordion();
    initInstallHelpAccordion();
    initReportModal();
    initDownloadLinks();
    initDownloadTabs();

    const lottieMgr = createLottieManager();
    initHeroQuiz(lottieMgr);
    initScrollTrail();
    initMicroControls(lottieMgr);

    // Hydrate below-the-fold live leaderboard & lazy Lottie assets without blocking FCP
    initLiveLeaderboard();
    lottieMgr.mountAmbientOnIdle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
