// Public landing page controller (index.html)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const MASCOT_ASSETS = {
    hero: 'assets/mascot/01_Raka_Hero_Menyapa.png',
    celebrate: 'assets/mascot/02_Raka_Selebrasi_Benar.png',
    encourage: 'assets/mascot/03_Raka_Belajar_Buku.png',
    summit: 'assets/mascot/04_Raka_Menaklukkan_Puncak.png',
  };

  function cleanLandingCopy(val) {
    return String(val || '')
      .replace(/\s*\u00B7\s*/g, ', ')
      .replace(/\s*\u2014\s*/g, ', ');
  }

  /* Graceful inline SVG fallback if a mascot PNG ever fails to load */
  const RAKA_FALLBACK_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
        '<circle cx="60" cy="64" r="46" fill="#E5F2EC" stroke="#0C7A59" stroke-width="4"/>' +
        '<circle cx="60" cy="18" r="9" fill="#9A5B13" stroke="#243830" stroke-width="3"/>' +
        '<path d="M26 52 C26 28 94 28 94 52 Z" fill="#085E44" stroke="#243830" stroke-width="3.5"/>' +
        '<rect x="23" y="47" width="74" height="12" rx="6" fill="#0C7A59" stroke="#243830" stroke-width="3"/>' +
        '<polygon points="60,34 50,47 70,47" fill="#FFFFFF"/>' +
        '<circle cx="60" cy="72" r="24" fill="#FDE6D2" stroke="#243830" stroke-width="3"/>' +
        '<circle cx="51" cy="69" r="3.5" fill="#111E19"/>' +
        '<circle cx="69" cy="69" r="3.5" fill="#111E19"/>' +
        '<path d="M51 80 Q60 88 69 80" fill="none" stroke="#111E19" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );

  /* Single Focused Interactive HOTS Economics Demo (Hero Raka Card, No Login Required) */
  const HERO_HOTS_DEMO = Object.freeze({
    badge: 'Demo 1 Soal HOTS',
    topic: 'Kelas 10, Elastisitas Permintaan',
    xp: 50,
    q: 'Saat harga kopi kemasan naik dari Rp10.000 menjadi Rp12.000 per botol, jumlah permintaan di kantin sekolah turun dari 200 menjadi 140 botol. Berdasarkan koefisien elastisitasnya (Ed), sifat permintaan kopi tersebut adalah…',
    opts: [
      'Inelastis (Ed = 0,67): konsumen tidak peka terhadap kenaikan harga',
      'Elastis Uniter (Ed = 1,00): perubahan permintaan sama dengan harga',
      'Elastis (Ed = 1,50): penurunan permintaan lebih besar dari kenaikan harga',
      'Elastis Sempurna (Ed = ∞): sedikit kenaikan harga membuat permintaan nol',
      'Inelastis Sempurna (Ed = 0): permintaan tetap meski harga berubah',
    ],
    a: 2, // C
    rakaIdle: 'Halo! Uji nalarmu di 1 soal HOTS Ekonomi ini, langsung klik jawaban tanpa login!',
    rakaCorrect: 'Mantap! Jawabanmu benar, +50 XP berhasil diraih! Siap taklukkan Gunung 1?',
    rakaEncourage: 'Belum tepat, gak apa-apa! Yuk simak langkah hitungnya di bawah, lalu coba ulang!',
    steps: [
      'Persentase perubahan: %ΔP = (12.000 − 10.000) / 10.000 = 20% dan %ΔQ = |140 − 200| / 200 = 30%.',
      'Rumus elastisitas permintaan: Ed = %ΔQ ÷ %ΔP = 30% ÷ 20% = 1,50.',
      'Kesimpulan: karena Ed > 1 (1,50 > 1), permintaan bersifat Elastis, sehingga jawaban tepat adalah opsi C.',
    ],
  });

  const LEAGUE_TIERS = Object.freeze([
    { id: 'bronze',   slug: 'perunggu', name: 'Liga Perunggu', shortName: 'Perunggu', minXP: 0,     resetStartXp: 0,     icon: 'public/assets/ranks/rank_bronze.png',   pillCls: 'is-bronze' },
    { id: 'silver',   slug: 'perak',    name: 'Liga Perak',    shortName: 'Perak',    minXP: 2000,  resetStartXp: 0,     icon: 'public/assets/ranks/rank_silver.png',   pillCls: 'is-silver' },
    { id: 'gold',     slug: 'emas',     name: 'Liga Emas',     shortName: 'Emas',     minXP: 6000,  resetStartXp: 2000,  icon: 'public/assets/ranks/rank_gold.png',     pillCls: 'is-gold' },
    { id: 'sapphire', slug: 'safir',    name: 'Liga Safir',    shortName: 'Safir',    minXP: 12000, resetStartXp: 2000,  icon: 'public/assets/ranks/rank_sapphire.png', pillCls: 'is-safir' },
    { id: 'emerald',  slug: 'zamrud',   name: 'Liga Zamrud',   shortName: 'Zamrud',   minXP: 22000, resetStartXp: 6000,  icon: 'public/assets/ranks/rank_emerald.png',  pillCls: 'is-zamrud' },
    { id: 'diamond',  slug: 'berlian',  name: 'Liga Berlian',  shortName: 'Berlian',  minXP: 35000, resetStartXp: 12000, icon: 'public/assets/ranks/rank_diamond.png',  pillCls: 'is-berlian' },
    { id: 'zenith',   slug: 'zenit',    name: 'Liga Zenit',    shortName: 'Zenit',    minXP: 50000, resetStartXp: 22000, icon: 'public/assets/ranks/rank_zenith.png',   pillCls: 'is-zenit' },
  ]);

  function resolveLeagueMeta(leagueInput, seasonXp = 0) {
    if (leagueInput && typeof leagueInput === 'object' && leagueInput.id) {
      const hit = LEAGUE_TIERS.find((t) => t.id === leagueInput.id || t.slug === leagueInput.slug);
      if (hit) return hit;
    }
    const safeXp = Math.max(0, Math.floor(Number(seasonXp) || 0));
    let matched = LEAGUE_TIERS[0];
    for (let i = 0; i < LEAGUE_TIERS.length; i += 1) {
      if (safeXp >= LEAGUE_TIERS[i].minXP) matched = LEAGUE_TIERS[i];
    }
    return matched;
  }

  function getActiveSeasonMeta() {
    if (EK.seasonEngine && typeof EK.seasonEngine.getCurrentSeasonInfo === 'function') {
      const info = EK.seasonEngine.getCurrentSeasonInfo();
      return {
        id: info.id || 'S1-2026-12',
        number: info.number || 1,
        label: cleanLandingCopy(info.label || `Season ${info.number || 1}`),
      };
    }
    return { id: 'S1-2026-12', number: 1, label: 'Season 1, Desember 2026' };
  }

  function computeDisplayInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'EP';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function safePublicPhotoUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s) || /^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(s)) {
      return s;
    }
    return '';
  }

  function renderPublicAvatar(row, px = 40) {
    const name = (row && row.name) || 'Pendaki EkoPuncak';
    const cfg = (row && row.avatar_config && typeof row.avatar_config === 'object') ? row.avatar_config : null;
    const ini = ((cfg && cfg.initials) || computeDisplayInitials(name)).slice(0, 2).toUpperCase();
    const bg = (cfg && cfg.initialColor) || (u.avatarGrad ? u.avatarGrad(name) : '#0C7A59');
    const photoUrl = safePublicPhotoUrl((row && row.avatar_url) || (cfg && cfg.uploadDataUrl) || '');

    if (photoUrl) {
      return `
        <span class="lp-lb-avatar-wrap" style="width:${px}px;height:${px}px">
          <img
            src="${u.esc(photoUrl)}"
            alt="Avatar ${u.esc(name)}"
            class="lp-lb-avatar-img"
            width="${px}"
            height="${px}"
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            data-lb-fallback-ini="${u.esc(ini)}"
            data-lb-fallback-bg="${u.esc(bg)}"
          />
        </span>
      `;
    }

    if (cfg && cfg.type === 'builder' && cfg.builder) {
      if (EK.avatarWithFrame && typeof EK.avatarWithFrame.render === 'function' && (cfg.equipped_border || cfg.equipped_badge)) {
        return EK.avatarWithFrame.render(
          {
            name,
            role: 'student',
            avatarConfig: cfg,
            equipped_border: cfg.equipped_border,
            equipped_badge: cfg.equipped_badge,
          },
          px + 6,
          { animated: false, showBadge: true }
        );
      }
      if (EK.avatarStudio && typeof EK.avatarStudio.renderEkoAvatarCanvas === 'function') {
        return `<span class="lp-lb-avatar-builder" style="width:${px}px;height:${px}px">${EK.avatarStudio.renderEkoAvatarCanvas(cfg.builder, px, { animated: false })}</span>`;
      }
    }

    return `<span class="avatar lp-lb-avatar-ini" style="width:${px}px;height:${px}px;font-size:${Math.round(px * 0.37)}px;background:${u.esc(bg)}">${u.esc(ini)}</span>`;
  }

  function attachAvatarPhotoFallbacks(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('img[data-lb-fallback-ini]').forEach((img) => {
      if (img.dataset.lbFallbackBound === '1') return;
      img.dataset.lbFallbackBound = '1';
      function applyInitialsFallback() {
        const wrap = img.closest('.lp-lb-avatar-wrap');
        if (!wrap) return;
        const ini = img.getAttribute('data-lb-fallback-ini') || 'EP';
        const bg = img.getAttribute('data-lb-fallback-bg') || '#0C7A59';
        const w = Number(img.getAttribute('width')) || 40;
        wrap.innerHTML = `<span class="avatar lp-lb-avatar-ini" style="width:${w}px;height:${w}px;font-size:${Math.round(w * 0.37)}px;background:${u.esc(bg)}">${u.esc(ini)}</span>`;
      }
      img.addEventListener('error', applyInitialsFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        applyInitialsFallback();
      }
    });
  }

  function renderLeaderboardRowHtml(row, idx, opts = {}) {
    const rankNum = Number(row.rank) || idx + 1;
    const league = resolveLeagueMeta(row.league, row.season_xp);
    const avatarPx = opts.compact ? 34 : 36;
    const seasonXp = Math.max(0, Math.floor(Number(row.season_xp ?? row.xp_total) || 0));
    const streak = Math.max(0, Math.floor(Number(row.streak) || 0));
    const grade = Number(row.grade) || 11;

    return `
      <div class="lp-lb-row${rankNum === 1 ? ' is-top1' : ''}">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <span class="lp-lb-rank">${rankNum}</span>
          ${renderPublicAvatar(row, avatarPx)}
          <div class="min-w-0 flex-1">
            <div class="lp-lb-name-row">
              <span class="fw-8 t-sm c-ink truncate">${u.esc(cleanLandingCopy(row.name))}</span>
              <span class="lp-lb-tier-txt" title="${u.esc(league.name)}">${u.esc(league.shortName)}</span>
            </div>
            <div class="t-xs fw-6 c-muted truncate">${u.esc(cleanLandingCopy(row.school))}, Kelas ${grade}</div>
          </div>
        </div>
        <div class="lp-lb-row-metrics">
          <span class="lp-lb-streak-txt" title="Streak harian aktif">${streak} hari</span>
          <span class="lp-lb-xp-txt">${u.num(seasonXp, 0)} XP</span>
        </div>
      </div>
    `;
  }

  function renderLeaderboardSkeletonHtml(count = 3) {
    return `
      <div class="lp-lb-skeleton" aria-label="Memuat klasemen live...">
        ${Array.from({ length: count }).map(() => `
          <div class="lp-lb-skel-row"><span></span><div><i></i><i></i></div></div>
        `).join('')}
      </div>
    `;
  }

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

  function preloadMascotExpressions() {
    try {
      [MASCOT_ASSETS.celebrate, MASCOT_ASSETS.encourage].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    } catch (e) {}
  }

  // Theme controller (ekopuncak_theme + cross-tab sync)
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
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0B1310' : '#0C7A59');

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

    if (btn) btn.addEventListener('click', handleToggle);
    if (drawerBtn) drawerBtn.addEventListener('click', handleToggle);

    window.addEventListener('storage', (ev) => {
      if (!ev || ev.key !== THEME_KEY) return;
      applyTheme(ev.newValue === 'dark' ? 'dark' : 'light', false);
    });
  }

  // Mobile navigation drawer (<= 1120px)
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

    if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer());
    backdrop.addEventListener('click', () => closeDrawer());
    drawer.querySelectorAll('[data-lp-drawer-close]').forEach((el) => {
      el.addEventListener('click', () => closeDrawer());
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && isOpen) closeDrawer();
    });

    document.addEventListener('click', (ev) => {
      if (!isOpen) return;
      if (drawer.contains(ev.target) || toggleBtn.contains(ev.target)) return;
      closeDrawer();
    });

    window.addEventListener('resize', () => {
      if (isOpen && window.innerWidth > 1120) closeDrawer(true);
    }, { passive: true });
  }

  // One-shot scroll-reveal observer for sections below the Hero
  function createScrollRevealObserver() {
    function revealImmediately(root = document) {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('.lp-reveal').forEach((el) => {
        el.classList.add('is-reveal-instant', 'is-visible');
      });
    }

    if (prefersReducedMotion() || typeof window.IntersectionObserver !== 'function') {
      revealImmediately(document);
      return {
        observe(root = document) {
          revealImmediately(root);
        },
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: '80px 0px 80px 0px',
      }
    );

    function sweepVisibleNow(root = document, instant = false) {
      if (!root || !root.querySelectorAll) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      root.querySelectorAll('.lp-reveal:not(.is-visible)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 80) {
          if (instant) el.classList.add('is-reveal-instant');
          el.classList.add('is-visible');
          io.unobserve(el);
        }
      });
    }

    function observe(root = document) {
      if (!root || !root.querySelectorAll) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      root.querySelectorAll('.lp-reveal:not(.is-visible)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (el.closest('#beranda, .lp-hero') || rect.top <= vh + 80) {
          el.classList.add('is-reveal-instant', 'is-visible');
          return;
        }
        io.observe(el);
      });
    }

    window.addEventListener('scroll', () => sweepVisibleNow(document, false), { passive: true });
    setTimeout(() => sweepVisibleNow(document, true), 450);

    try {
      const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mql && typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', (ev) => {
          if (ev.matches) {
            io.disconnect();
            revealImmediately(document);
          }
        });
      }
    } catch (e) {}

    observe(document);
    return { observe };
  }

  // Hero stats count-up animation (800ms rAF, formats thousands with Indonesian dot e.g. 1.004)
  function formatCountUpVal(n) {
    const num = Math.max(0, Math.round(Number(n) || 0));
    return num >= 1000 ? String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(num);
  }

  function initHeroCountUp() {
    const els = Array.from(document.querySelectorAll('.lp-countup[data-target]'));
    if (!els.length) return;

    if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') {
      els.forEach((el) => { el.textContent = formatCountUpVal(el.dataset.target); });
      return;
    }

    let started = false;
    function runAll() {
      if (started) return;
      started = true;
      const duration = 800;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        els.forEach((el) => {
          const target = Number(el.dataset.target) || 0;
          const val = progress >= 1 ? target : Math.max(0, Math.round(target * eased));
          el.textContent = formatCountUpVal(val);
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

  // Navbar scroll elevation and scroll-spy
  function initScrollChoreography() {
    const nav = document.getElementById('lpNav');
    const spyLinks = Array.from(document.querySelectorAll('[data-spy-link]'));
    const sections = spyLinks
      .map((link) => ({ id: link.dataset.spyLink, link, el: document.getElementById(link.dataset.spyLink) }))
      .filter((item) => item.el);

    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;

      if (nav) {
        nav.classList.toggle('is-scrolled', y > 24);
      }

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

  // Read-only feature preview modal
  function initFeaturePreviewModal(getLiveLeaderboardState, triggerLiveRefresh) {
    const modal = document.getElementById('lpFeatureModal');
    const badgeEl = document.getElementById('lpFeatureModalBadge');
    const titleEl = document.getElementById('lpFeatureModalTitle');
    const bodyEl = document.getElementById('lpFeatureModalBody');
    const closeBtn = document.getElementById('lpFeatureModalClose');
    const dismissBtn = document.getElementById('lpFeatureModalDismiss');
    if (!modal || !badgeEl || !titleEl || !bodyEl) {
      return { openFeature() {}, openChapter() {}, syncLiveLeagueModal() {} };
    }

    let lastTriggerEl = null;
    let activeFeatureKey = '';

    function closeFeatureModal() {
      if (modal.hidden) return;
      activeFeatureKey = '';
      modal.classList.remove('is-open');
      modal.hidden = true;
      const anyOpen = document.querySelector('.lp-dl-modal-backdrop:not([hidden])');
      if (!anyOpen) document.body.style.overflow = '';
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    }

    function openWithContent(cfg, triggerEl, featureKey = '') {
      activeFeatureKey = featureKey;
      lastTriggerEl = triggerEl || document.activeElement;
      badgeEl.className = 'lp-modal-kicker';
      badgeEl.textContent = cleanLandingCopy(cfg.badge || 'Pratinjau Fitur');
      titleEl.textContent = cleanLandingCopy(cfg.title || 'Pratinjau EkoPuncak');
      bodyEl.innerHTML = cfg.html || '';

      modal.hidden = false;
      requestAnimationFrame(() => {
        modal.classList.add('is-open');
      });
      document.body.style.overflow = 'hidden';

      u.icons(modal);
      attachMascotFallbacks(modal);
      attachAvatarPhotoFallbacks(modal);
    }

    function renderLeagueModalListHtml(lbState) {
      if (!lbState || lbState.loading) {
        return renderLeaderboardSkeletonHtml(4);
      }
      const rows = Array.isArray(lbState.rows) ? lbState.rows.slice(0, 10) : [];
      if (!rows.length) {
        return `
          <div class="lp-lb-empty">
            <div class="fw-8 t-sm c-ink">${lbState.error ? 'Klasemen Live Sedang Disinkronkan' : 'Belum Ada Pendaki pada Musim Ini'}</div>
            <p class="t-xs fw-6 c-sub mt-1">
              ${lbState.error
                ? 'Koneksi server sedang padat. Coba muat ulang beberapa saat lagi.'
                : 'Daftar gratis sekarang dan selesaikan kuis pertamamu untuk menempati peringkat #1 nasional!'}
            </p>
          </div>
        `;
      }

      const nextSlotRank = rows.length + 1;
      const openSlotHtml = rows.length < 10
        ? `
          <div class="lp-lb-open-slot">
            <span class="lp-lb-open-rank">#${nextSlotRank}</span>
            <div class="min-w-0 flex-1">
              <div class="fw-8 t-xs c-ink">Posisi Berikutnya Masih Terbuka</div>
              <div class="t-xs fw-6 c-muted">Mulai mendaki sekarang &amp; raih XP Musim untuk tampil di Top 10 Nasional.</div>
            </div>
          </div>
        `
        : '';

      return rows.map((r, i) => renderLeaderboardRowHtml(r, i, { compact: true })).join('') + openSlotHtml;
    }

    function buildLeagueModalConfig() {
      const lbState = typeof getLiveLeaderboardState === 'function' ? getLiveLeaderboardState() : null;
      const seasonLabel = cleanLandingCopy((lbState && lbState.season && lbState.season.label) || getActiveSeasonMeta().label);
      return {
        badge: 'Live Klasemen, 7 Kasta Liga',
        title: 'Klasemen Live Top 10 & 7 Kasta Liga',
        html: `
          <div class="lp-lb-modal-status">
            <span>Live Klasemen Season</span>
            <span id="lpModalSeasonLbl">${u.esc(seasonLabel)}</span>
          </div>
          <p class="lp-fp-intro">
            Data peringkat siswa diperbarui secara langsung berdasarkan <b>XP Musim</b> (khusus akun siswa, tanpa data pribadi).
          </p>
          <p class="lp-league-range-line">
            <b>Rentang kasta:</b> Perunggu 0 XP, Perak 2.000 XP, Emas 6.000 XP, Safir 12.000 XP, Zamrud 22.000 XP, Berlian 35.000 XP, Zenit 50.000+ XP.
          </p>
          <div class="lp-lb-list" id="lpModalLbList">
            ${renderLeagueModalListHtml(lbState)}
          </div>
        `,
      };
    }

    function syncLiveLeagueModal() {
      if (modal.hidden || activeFeatureKey !== 'league') return;
      const listEl = document.getElementById('lpModalLbList');
      const seasonEl = document.getElementById('lpModalSeasonLbl');
      const lbState = typeof getLiveLeaderboardState === 'function' ? getLiveLeaderboardState() : null;
      if (seasonEl && lbState && lbState.season && lbState.season.label) {
        seasonEl.textContent = cleanLandingCopy(lbState.season.label);
      }
      if (listEl) {
        listEl.innerHTML = renderLeagueModalListHtml(lbState);
        u.icons(listEl);
        attachAvatarPhotoFallbacks(listEl);
      }
    }

    const STATIC_PREVIEWS = {
      mountain: {
        badge: 'Pratinjau Read-Only, Naik Gunung',
        title: 'Peta Ekspedisi 27 Gunung & 109 Pos',
        html: `
          <p class="lp-fp-intro">
            Setiap gunung dibagi menjadi beberapa pos kuis Ekonomi 5 opsi (A–E) sesuai kelasmu. Selesaikan minimal skor <b>60%</b> untuk membuka pos berikutnya dan cetak rekor Speedrun!
          </p>
          <div class="lp-fp-mtn-list">
            <div class="lp-fp-mtn-item is-done">
              <img src="assets/mountain-pack/out/wycheproof.png" alt="Gunung Wycheproof" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 1, Mount Wycheproof</div>
                <div class="t-xs fw-6 c-muted">Konsep Dasar Ekonomi &amp; Biaya Peluang, 3 Pos</div>
              </div>
              <span class="lp-fp-status-txt">3 Bintang, Tuntas</span>
            </div>
            <div class="lp-fp-mtn-item is-active">
              <img src="assets/mountain-pack/out/bromo.png" alt="Gunung Bromo" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 2, Gunung Bromo</div>
                <div class="t-xs fw-6 c-muted">Permintaan, Penawaran &amp; Elastisitas, Pos 2/4</div>
              </div>
              <span class="lp-fp-status-txt">Sedang Didaki</span>
            </div>
            <div class="lp-fp-mtn-item">
              <img src="assets/mountain-pack/out/everest.png" alt="Mount Everest" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 10, Mount Everest + Puncak Rahasia Mars</div>
                <div class="t-xs fw-6 c-muted">Kompilasi HOTS UTBK &amp; Siklus Akuntansi, 5 Pos</div>
              </div>
              <span class="lp-fp-status-txt">Tantangan Akhir</span>
            </div>
          </div>
          <div class="lp-fp-note">
            Dilengkapi stopwatch Speedrun, hadiah XP Musim, dan pembukaan kosmetik avatar.
          </div>
        `,
      },
      materials: {
        badge: 'Pratinjau Read-Only, Silabus & Materi',
        title: 'Cuplikan Silabus, Buku Paket Resmi & Cheat Sheet',
        html: `
          <p class="lp-fp-intro">
            Materi disusun runtut mengikuti <b>Kurikulum Merdeka Kelas 10–12</b> lengkap dengan pembaca PDF buku paket Kemendikbudristek, video kurasi, dan ringkasan rumus cepat.
          </p>
          <div class="lp-fp-syllabus-list">
            <div class="lp-fp-syl-card">
              <div class="lp-fp-meta-line mb-1">Kelas 10, Ekonomi Mikro, PDF Resmi + Video</div>
              <div class="fw-8 t-sm c-ink">Kelangkaan, Permintaan, Elastisitas &amp; Lembaga Keuangan</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk Cheat Sheet kurva keseimbangan pasar &amp; koefisien elastisitas.</div>
            </div>
            <div class="lp-fp-syl-card">
              <div class="lp-fp-meta-line mb-1">Kelas 11, Ekonomi Makro, PDF Resmi + Video</div>
              <div class="fw-8 t-sm c-ink">Pendapatan Nasional (PDB), Inflasi, APBN/APBD &amp; Kebijakan Moneter</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk rumus pendekatan pengeluaran, pendapatan, serta grafik inflasi BPS.</div>
            </div>
            <div class="lp-fp-syl-card">
              <div class="lp-fp-meta-line mb-1">Kelas 12, Akuntansi &amp; Global, PDF Resmi + Video</div>
              <div class="fw-8 t-sm c-ink">Persamaan Dasar, Jurnal Penyesuaian, Perusahaan Dagang &amp; Neraca Pembayaran</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk panduan HPP, kertas kerja, dan lampiran review UTBK-SNBT.</div>
            </div>
          </div>
        `,
      },
      tutor: {
        badge: 'Pratinjau Read-Only, EkoTutor AI',
        title: 'Contoh Percakapan EkoTutor AI & Bank Soal HOTS',
        html: `
          <p class="lp-fp-intro">
            Tanya lewat teks, foto soal, atau suara (<b>Live Voice</b>). EkoTutor AI membedah konsep dan hitungan langkah demi langkah menggunakan <b>Mode Berpikir Mendalam</b>.
          </p>
          <div class="lp-fp-chat-box">
            <div class="lp-fp-msg is-user">
              <span class="lp-fp-who">Siswa (Kelas 12)</span>
              <p>Kak Raka, per 1 Oktober 2026 dibayar sewa ruko Rp12.000.000 untuk 1 tahun (dicatat sebagai harta). Gimana jurnal penyesuaiannya per 31 Desember 2026?</p>
            </div>
            <div class="lp-fp-msg is-ai">
              <div class="flex items-center gap-2 mb-1">
                <img src="assets/img/raka-ekotutor-avatar.jpg" alt="Raka EkoTutor AI" width="24" height="24" class="lp-fp-ai-ava" />
                <span class="lp-fp-who">EkoTutor AI, Mode Berpikir Mendalam</span>
              </div>
              <p><b>Masa terpakai:</b> 1 Okt &rarr; 31 Des = <b>3 bulan</b>.</p>
              <p><b>Nominal beban:</b> (3 / 12) &times; Rp12.000.000 = <b>Rp3.000.000</b>.</p>
              <div class="lp-fp-journal">
                <div><span>(D) Beban Sewa</span><b>Rp3.000.000</b></div>
                <div><span>(K) Sewa Dibayar di Muka</span><b>Rp3.000.000</b></div>
              </div>
            </div>
          </div>
          <div class="lp-fp-note">
            Tersedia pula Bank Soal HOTS dengan <b>Mode Latihan</b> (pembahasan langsung) dan <b>Mode Tryout</b> (timer + estimasi skor IRT).
          </div>
        `,
      },
      accounting: {
        badge: 'Pratinjau Read-Only, Siklus Akuntansi',
        title: 'Latihan Jurnal Penyesuaian & Keseimbangan Debit–Kredit',
        html: `
          <p class="lp-fp-intro">
            Kuasai siklus akuntansi perusahaan jasa &amp; dagang Kelas 12, mulai dari Persamaan Dasar Akuntansi, Jurnal Umum, Jurnal Penyesuaian, hingga Laporan Keuangan dan HPP.
          </p>
          <div class="lp-fp-syl-card">
            <div class="fw-8 t-xs c-ink mb-2">Contoh Soal Penyesuaian Perlengkapan (31 Desember)</div>
            <p class="t-xs fw-6 c-sub mb-2">Saldo awal akun Perlengkapan sebesar <b>Rp2.000.000</b>. Hasil pemeriksaan akhir periode menunjukkan perlengkapan yang masih tersisa sebesar <b>Rp500.000</b>.</p>
            <div class="lp-fp-journal">
              <div><span><b>(D)</b> Beban Perlengkapan</span><b>Rp1.500.000</b></div>
              <div><span><b>(K)</b> Perlengkapan</span><b>Rp1.500.000</b></div>
            </div>
          </div>
          <div class="lp-fp-note">
            Perlengkapan terpakai = Rp2.000.000 &minus; Rp500.000 = <b>Rp1.500.000</b>. Setiap soal akuntansi dilengkapi pemeriksaan keseimbangan Debit &amp; Kredit.
          </div>
        `,
      },
      widget: {
        badge: 'Pratinjau Read-Only, Widget Android',
        title: 'Widget Layar Utama Android "Raka" (4 Ekspresi)',
        html: (() => {
          const dlCfg = window.EKOPUNCAK_DOWNLOADS || {};
          const androidVer = String(dlCfg.version || 'v1.5.6');
          const androidUrl = String(dlCfg.androidApkUrl || '');
          const androidFile = (androidUrl ? androidUrl.split('/').pop().split('?')[0] : '') || 'EkoPuncak.apk';
          return `
          <p class="lp-fp-intro">
            Khusus aplikasi Android <b>EkoPuncak ${u.esc(androidVer)}</b>, pasang Widget Raka ukuran <b>Small, Medium, atau Large</b> di Home Screen dalam 1 ketuk untuk memantau streak dan target XP harianmu.
          </p>
          <div class="lp-fp-widget-grid">
            <div class="lp-fp-widget-tile">
              <img src="assets/mascot/01_Raka_Hero_Menyapa.png" alt="Raka menyapa" width="52" height="52" loading="lazy" data-raka-fallback="1" />
              <span>Siap Mulai</span>
            </div>
            <div class="lp-fp-widget-tile">
              <img src="assets/mascot/02_Raka_Selebrasi_Benar.png" alt="Raka selebrasi" width="52" height="52" loading="lazy" data-raka-fallback="1" />
              <span>Target Tercapai</span>
            </div>
            <div class="lp-fp-widget-tile">
              <img src="assets/mascot/03_Raka_Belajar_Buku.png" alt="Raka belajar" width="52" height="52" loading="lazy" data-raka-fallback="1" />
              <span>Pengingat Belajar</span>
            </div>
            <div class="lp-fp-widget-tile">
              <img src="assets/mascot/04_Raka_Menaklukkan_Puncak.png" alt="Raka puncak" width="52" height="52" loading="lazy" data-raka-fallback="1" />
              <span>Streak Membara</span>
            </div>
          </div>
          <div class="lp-fp-note">
            Unduh <b>${u.esc(androidFile)}</b> di bagian Unduh App untuk mengaktifkan Soluna 3D, Widget Raka &amp; Live Voice EkoTutor AI di HP Android.
          </div>
        `;
        })(),
      },
    };

    function openFeature(key, triggerEl) {
      if (key === 'league') {
        openWithContent(buildLeagueModalConfig(), triggerEl, 'league');
        if (typeof triggerLiveRefresh === 'function') {
          triggerLiveRefresh({ force: false });
        }
        return;
      }
      const cfg = STATIC_PREVIEWS[key];
      if (!cfg) return;
      openWithContent(cfg, triggerEl, key);
    }

    function openChapter(ch, triggerEl) {
      if (!ch) return;
      const vidCount = Array.isArray(ch.videos) && ch.videos.length ? ch.videos.length : 3;
      const qCount = (ch.quiz && ch.quiz.length) || 3;
      const summary = cleanLandingCopy(ch.subtitle || ch.summary || ch.sub || 'Materi inti Ekonomi SMA Kurikulum Merdeka beserta latihan HOTS dan PDF buku paket resmi.');
      const rawPoints = Array.isArray(ch.key_points)
        ? ch.key_points
        : (Array.isArray(ch.keypoints) ? ch.keypoints : (Array.isArray(ch.objectives) ? ch.objectives : []));
      const points = rawPoints.slice(0, 4);

      openWithContent({
        badge: `Pratinjau Silabus, Kelas ${ch.kelas}`,
        title: cleanLandingCopy(ch.title || 'Detail Bab Ekonomi SMA'),
        html: `
          <p class="lp-fp-intro">${u.esc(summary)}</p>
          <p class="lp-fp-meta-line">
            ${vidCount} video kurasi, ${qCount} soal HOTS (A–E), PDF buku paket resmi &amp; Cheat Sheet.
          </p>
          ${points.length ? `
            <div class="lp-fp-points">
              <div class="fw-8 t-xs c-ink mb-2">Poin Penting dalam Bab Ini:</div>
              <ul>
                ${points.map((pt) => `<li>${u.esc(cleanLandingCopy(typeof pt === 'string' ? pt : (pt.title || pt.text || '')))}</li>`).join('')}
              </ul>
            </div>
          ` : `
            <div class="lp-fp-note">
              Daftar gratis untuk membaca PDF buku paket resmi bab ini, menonton video pembelajaran, dan berlatih soal HOTS bersama EkoTutor AI.
            </div>
          `}
        `,
      }, triggerEl);
    }

    if (closeBtn) closeBtn.addEventListener('click', closeFeatureModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeFeatureModal);
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) closeFeatureModal();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !modal.hidden) closeFeatureModal();
    });

    document.querySelectorAll('[data-preview-modal]').forEach((el) => {
      const key = el.getAttribute('data-preview-modal');
      el.addEventListener('click', () => openFeature(key, el));
      if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            openFeature(key, el);
          }
        });
      }
    });

    return { openFeature, openChapter, syncLiveLeagueModal };
  }

  // Page initialization
  function initLandingPage() {
    let activeGradeTab = 10;
    let demoAnswered = null; // null | { pick: number, ok: boolean }
    const expandedGrades = { 10: false, 11: false, 12: false };

    const liveLbState = {
      loading: true,
      error: false,
      rows: [],
      season: getActiveSeasonMeta(),
      updatedAt: 0,
      inFlight: false,
    };

    initThemeToggle();
    initMobileDrawer();
    attachMascotFallbacks(document);

    const revealObserver = createScrollRevealObserver();
    initHeroCountUp();
    initScrollChoreography();
    let triggerLeaderboardFetch = () => {};
    const previewModal = initFeaturePreviewModal(
      () => liveLbState,
      (opts) => triggerLeaderboardFetch(opts)
    );

    /* Real Product Screenshot Fallback (Shows Clean Path Notice Until PNG Is Placed) */
    function initRealScreenshots() {
      document.querySelectorAll('img[data-real-shot="1"]').forEach((img) => {
        const frame = img.closest('.lp-shot-frame');
        const fallback = frame ? frame.querySelector('.lp-shot-fallback') : null;
        if (!fallback) return;

        function showFallback() {
          img.hidden = true;
          fallback.hidden = false;
        }
        function showImage() {
          img.hidden = false;
          fallback.hidden = true;
        }

        img.addEventListener('error', showFallback);
        img.addEventListener('load', () => {
          if (img.naturalWidth > 0) showImage();
          else showFallback();
        });

        if (img.complete) {
          if (img.naturalWidth > 0) showImage();
          else showFallback();
        }
      });
    }
    initRealScreenshots();

    /* Shared Sliding Pill Indicator for Accessible Tablists */
    function attachSlidingTabPill(tablistEl) {
      if (!tablistEl) return { update() {} };
      const pill = tablistEl.querySelector('.lp-tab-pill');
      if (!pill) return { update() {} };

      tablistEl.classList.add('has-pill');
      let initialized = false;

      function update(instant = false) {
        const activeBtn = tablistEl.querySelector('[role="tab"].is-active') || tablistEl.querySelector('[aria-selected="true"]');
        if (!activeBtn) return;
        const w = activeBtn.offsetWidth;
        const h = activeBtn.offsetHeight;
        if (!w || !h) return;
        const x = activeBtn.offsetLeft;
        const y = activeBtn.offsetTop;

        const useInstant = Boolean(instant || !initialized || prefersReducedMotion());
        if (useInstant) {
          pill.classList.add('is-instant');
        } else {
          pill.classList.remove('is-instant');
        }

        pill.style.width = `${w}px`;
        pill.style.height = `${h}px`;
        pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        pill.classList.add('is-ready');

        if (useInstant) {
          void pill.offsetWidth;
          initialized = true;
          if (!prefersReducedMotion()) {
            requestAnimationFrame(() => pill.classList.remove('is-instant'));
          }
        }
      }

      if (typeof window.ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => update(true));
        ro.observe(tablistEl);
      } else {
        window.addEventListener('resize', () => update(true), { passive: true });
      }

      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(() => update(true)).catch(() => {});
      }

      update(true);
      return { update };
    }

    /* Unified App Download Platform Selector Tabs (Android / Desktop / iPhone & iPad) */
    function initDownloadTabs() {
      const tabsRoot = document.getElementById('lpDownloadTabs');
      if (!tabsRoot) return;
      const tablist = tabsRoot.querySelector('.lp-dl-tablist');
      const tabBtns = Array.from(tabsRoot.querySelectorAll('[data-dl-tab]'));
      const panels = Array.from(tabsRoot.querySelectorAll('[data-dl-panel]'));
      const deviceStage = document.getElementById('lpDeviceStage');
      if (!tabBtns.length || !panels.length) return;

      const dlPill = attachSlidingTabPill(tablist);

      function selectPlatform(key, instant = false) {
        tabBtns.forEach((btn) => {
          const active = btn.getAttribute('data-dl-tab') === key;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute('data-dl-panel') !== key;
        });
        if (deviceStage) {
          deviceStage.setAttribute('data-focus-device', key === 'desktop' ? 'desktop' : 'mobile');
        }
        dlPill.update(instant);
      }

      tabBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          selectPlatform(btn.getAttribute('data-dl-tab'), false);
        });
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
            ev.preventDefault();
            const next = tabBtns[(idx + 1) % tabBtns.length];
            selectPlatform(next.getAttribute('data-dl-tab'), false);
            next.focus();
          } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
            selectPlatform(prev.getAttribute('data-dl-tab'), false);
            prev.focus();
          }
        });
      });
    }
    initDownloadTabs();

    // Hero Raka mascot & interactive 1-question HOTS demo
    const miniRoot = document.getElementById('lpMiniMountain');
    const heroVisual = document.querySelector('.lp-hero-visual');
    const rakaImg = document.getElementById('lpRakaHeroImg');
    const rakaBubble = document.getElementById('lpRakaBubble');
    const rakaSpeech = document.getElementById('lpRakaSpeech');
    let heroConfettiRafId = 0;

    if (rakaImg) {
      rakaImg.addEventListener('animationend', () => {
        rakaImg.classList.remove('is-celebrate', 'is-shake');
      });
    }

    function cancelHeroConfetti() {
      if (heroConfettiRafId) {
        cancelAnimationFrame(heroConfettiRafId);
        heroConfettiRafId = 0;
      }
      const canvas = miniRoot ? miniRoot.querySelector('#lpDemoConfetti') : null;
      if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.dataset.confettiState = 'idle';
      }
    }

    function launchHeroConfetti() {
      if (prefersReducedMotion() || !miniRoot) return;
      const canvas = miniRoot.querySelector('#lpDemoConfetti');
      if (!canvas || !canvas.getContext) return;

      cancelHeroConfetti();

      const rect = miniRoot.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = ['#0C7A59', '#48C79B', '#E5BD62'];
      const count = 32;
      const particles = Array.from({ length: count }, (_, idx) => {
        const spread = (Math.random() - 0.5) * 7.2;
        return {
          x: width * (0.28 + Math.random() * 0.44),
          y: height * (0.18 + Math.random() * 0.16),
          vx: spread,
          vy: -(3.4 + Math.random() * 4.4),
          size: 5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: palette[idx % palette.length],
          shape: idx % 3 === 0 ? 'diamond' : 'rect',
        };
      });

      const DURATION = 1100;
      const startTime = performance.now();
      canvas.dataset.confettiState = 'active';

      function step(now) {
        const elapsed = now - startTime;
        ctx.clearRect(0, 0, width, height);

        if (elapsed >= DURATION) {
          heroConfettiRafId = 0;
          canvas.dataset.confettiState = 'done';
          return;
        }

        const fade = elapsed > DURATION - 300 ? Math.max(0, (DURATION - elapsed) / 300) : 1;
        let visibleCount = 0;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.vy += 0.24;
          p.vx *= 0.99;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;

          if (p.y > height + 18) continue;
          visibleCount += 1;

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === 'diamond') {
            const half = p.size * 0.6;
            ctx.beginPath();
            ctx.moveTo(0, -half);
            ctx.lineTo(half, 0);
            ctx.lineTo(0, half);
            ctx.lineTo(-half, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
          }
          ctx.restore();
        }

        if (visibleCount === 0) {
          ctx.clearRect(0, 0, width, height);
          heroConfettiRafId = 0;
          canvas.dataset.confettiState = 'done';
          return;
        }

        heroConfettiRafId = requestAnimationFrame(step);
      }

      heroConfettiRafId = requestAnimationFrame(step);
    }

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
        let targetSrc = MASCOT_ASSETS.hero;
        if (state === 'correct') targetSrc = MASCOT_ASSETS.celebrate;
        else if (state === 'wrong') targetSrc = MASCOT_ASSETS.encourage;

        if (rakaImg.getAttribute('src') !== targetSrc && rakaImg.dataset.fallbackApplied !== '1') {
          rakaImg.setAttribute('src', targetSrc);
        }
        rakaImg.classList.remove('is-celebrate', 'is-shake');
        void rakaImg.offsetWidth;
        if (state === 'correct' && !prefersReducedMotion()) {
          rakaImg.classList.add('is-celebrate');
        } else if (state === 'wrong' && !prefersReducedMotion()) {
          rakaImg.classList.add('is-shake');
        }
      }
    }

    function spawnFloatingXp(anchorOrRect, text = '+50 XP') {
      if (!heroVisual || prefersReducedMotion()) return;
      const pill = document.createElement('span');
      pill.className = 'lp-xp-float-pill';
      pill.textContent = text;
      pill.setAttribute('aria-hidden', 'true');

      const hostRect = heroVisual.getBoundingClientRect();
      let leftPx = hostRect.width * 0.5;
      let topPx = 76;
      const rect = anchorOrRect && typeof anchorOrRect.getBoundingClientRect === 'function'
        ? anchorOrRect.getBoundingClientRect()
        : anchorOrRect;

      if (rect && typeof rect.left === 'number' && typeof rect.top === 'number') {
        leftPx = Math.max(54, Math.min(hostRect.width - 54, rect.left - hostRect.left + (rect.width || 0) * 0.5));
        topPx = Math.max(24, rect.top - hostRect.top);
      }

      pill.style.left = `${Math.round(leftPx)}px`;
      pill.style.top = `${Math.round(topPx)}px`;
      heroVisual.appendChild(pill);

      setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 800);
    }

    function renderHeroHotsDemo(resetRaka = true) {
      if (!miniRoot) return;
      const item = HERO_HOTS_DEMO;
      const answered = demoAnswered;

      if (resetRaka) {
        updateRakaHeroState('idle', item.rakaIdle);
      }

      miniRoot.innerHTML = `
        <canvas class="lp-demo-confetti" id="lpDemoConfetti" aria-hidden="true" data-confetti-state="idle"></canvas>
        <div class="lp-demo-meta-bar">
          <span>${u.esc(item.badge)}, ${u.esc(item.topic)}</span>
          <span class="lp-demo-meta-xp${answered && answered.ok ? ' is-earned' : ''}">+${item.xp} XP</span>
        </div>

        <div class="lp-mini-quiz">
          <p class="lp-demo-q">${u.esc(item.q)}</p>
          <div id="lpMiniOpts" class="lp-demo-opts" role="group" aria-label="Pilihan jawaban soal HOTS">
            ${item.opts.map((opt, idx) => {
              let stateCls = '';
              let markHtml = '';
              if (answered) {
                if (idx === item.a) {
                  stateCls = ' correct';
                  markHtml = '<span class="fw-8 shrink-0" aria-hidden="true">✓</span>';
                } else if (idx === answered.pick && !answered.ok) {
                  stateCls = ' wrong';
                  markHtml = '<span class="fw-8 shrink-0" aria-hidden="true">×</span>';
                } else {
                  stateCls = ' is-dim';
                }
              }
              return `
                <button
                  type="button"
                  class="lp-mini-opt${stateCls}"
                  data-mini-ans="${idx}"
                  ${answered ? 'disabled' : ''}
                >
                  <span class="lp-mini-key">${KEYS[idx]}</span>
                  <span class="flex-1">${u.esc(opt)}</span>
                  ${markHtml}
                </button>
              `;
            }).join('')}
          </div>

          ${answered ? `
            <div class="lp-mini-feedback ${answered.ok ? 'is-ok' : 'is-hint'} mt-3" role="region" aria-label="Pembahasan soal HOTS">
              <div class="lp-demo-fb-head">
                ${answered.ok
                  ? 'Jawaban Benar! Kamu meraih +50 XP'
                  : 'Belum Tepat. Jawaban yang benar adalah C (Elastis, Ed = 1,50)'}
              </div>
              ${answered.ok ? `
                <div class="lp-demo-xp-progress" aria-label="Progres XP soal demo">
                  <div class="lp-demo-xp-progress-meta">
                    <span>Progres Gunung 1</span>
                    <span>+50 / 50 XP</span>
                  </div>
                  <div class="lp-demo-xp-track">
                    <span class="lp-demo-xp-fill${prefersReducedMotion() ? ' is-filled' : ''}" id="lpDemoXpFill"></span>
                  </div>
                </div>
              ` : ''}
              <div class="lp-demo-steps-title">Pembahasan Langkah demi Langkah:</div>
              <ul class="lp-demo-steps">
                ${item.steps.map((st) => `<li>${u.esc(st)}</li>`).join('')}
              </ul>
              <div class="lp-demo-actions">
                <button type="button" class="btn btn-secondary btn-xs" id="lpDemoRetryBtn">Coba Ulang</button>
                <a href="login.html?mode=register" class="btn btn-primary btn-xs lp-demo-save-cta">Simpan Progres &amp; Mulai Gunung 1</a>
              </div>
            </div>
          ` : `
            <div class="lp-demo-hint-foot">
              Pilih opsi A–E untuk lihat reaksi Raka dan pembahasan instan.
            </div>
          `}
        </div>
      `;

      u.icons(miniRoot);

      miniRoot.querySelectorAll('[data-mini-ans]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (demoAnswered) return;
          const pick = Number(btn.dataset.miniAns);
          const ok = pick === item.a;
          const anchorRect = btn.getBoundingClientRect();
          demoAnswered = { pick, ok };

          try {
            localStorage.setItem(
              'ekopuncak_lp_hots_demo',
              JSON.stringify({ completedAt: Date.now(), correct: Boolean(ok) })
            );
          } catch (e) {}

          if (EK.audio) {
            try {
              if (ok) EK.audio.correct();
              else EK.audio.wrong();
            } catch (e) {}
          }

          if (ok) {
            updateRakaHeroState('correct', item.rakaCorrect);
          } else {
            updateRakaHeroState('wrong', item.rakaEncourage);
          }

          renderHeroHotsDemo(false);

          if (ok) {
            launchHeroConfetti();
            spawnFloatingXp(anchorRect, `+${item.xp} XP`);
            const xpFill = miniRoot.querySelector('#lpDemoXpFill');
            if (xpFill && !prefersReducedMotion()) {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  xpFill.classList.add('is-filled');
                });
              });
            }
          }
        });
      });

      const retryBtn = miniRoot.querySelector('#lpDemoRetryBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          cancelHeroConfetti();
          if (heroVisual) {
            heroVisual.querySelectorAll('.lp-xp-float-pill').forEach((p) => p.remove());
          }
          demoAnswered = null;
          renderHeroHotsDemo(true);
        });
      }
    }

    // Curriculum explorer tabs (Kelas 10–12) with persistent sliding pill & clean book-index list
    const currRoot = document.getElementById('lpCurriculumRoot');
    let currPillController = null;
    let currListContainer = null;
    let currTabBtns = [];

    function renderCurriculumListOnly() {
      if (!currListContainer) return;
      const allChapters = (EK.data && EK.data.chapters) || [];
      const chapters = allChapters.filter((c) => c.kelas === activeGradeTab);
      const isExpanded = Boolean(expandedGrades[activeGradeTab]);
      const hasOverflow = chapters.length > COLLAPSED_CHAPTER_LIMIT;
      const visibleChapters = hasOverflow && !isExpanded ? chapters.slice(0, COLLAPSED_CHAPTER_LIMIT) : chapters;

      currListContainer.innerHTML = `
        <div class="lp-curr-index" data-grade="${activeGradeTab}" data-count="${chapters.length}" data-visible-count="${visibleChapters.length}">
          ${visibleChapters.map((ch, idx) => {
            const vidCount = Array.isArray(ch.videos) && ch.videos.length ? ch.videos.length : 3;
            const qCount = (ch.quiz && ch.quiz.length) || 3;
            const summary = cleanLandingCopy(ch.subtitle || ch.summary || ch.sub || '');

            return `
            <article class="lp-curr-row">
              <div class="lp-curr-row-main">
                <h3 class="lp-curr-row-title">${u.esc(cleanLandingCopy(ch.title))}</h3>
                ${summary ? `<p class="lp-curr-row-desc">${u.esc(summary)}</p>` : ''}
              </div>
              <div class="lp-curr-row-right">
                <span class="lp-curr-row-meta">${vidCount} video, ${qCount} soal HOTS</span>
                <button type="button" class="lp-curr-preview-link" data-chapter-preview="${idx}">Pratinjau</button>
              </div>
            </article>
          `;
          }).join('')}
        </div>

        ${hasOverflow ? `
          <div class="lp-curr-expand-wrap">
            <button type="button" class="lp-curr-expand-btn" id="lpCurrExpandBtn" aria-expanded="${isExpanded ? 'true' : 'false'}">
              ${isExpanded ? 'Tampilkan Lebih Ringkas ↑' : `Lihat Semua Bab (${chapters.length} Bab) ↓`}
            </button>
          </div>
        ` : ''}
      `;

      currListContainer.querySelectorAll('[data-chapter-preview]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-chapter-preview'));
          const ch = visibleChapters[idx];
          if (ch) previewModal.openChapter(ch, btn);
        });
      });

      currListContainer.querySelector('#lpCurrExpandBtn')?.addEventListener('click', () => {
        expandedGrades[activeGradeTab] = !expandedGrades[activeGradeTab];
        renderCurriculumListOnly();
      });
    }

    function renderCurriculumExplorer() {
      if (!currRoot) return;
      const allChapters = (EK.data && EK.data.chapters) || [];
      const count10 = allChapters.filter((c) => c.kelas === 10).length;
      const count11 = allChapters.filter((c) => c.kelas === 11).length;
      const count12 = allChapters.filter((c) => c.kelas === 12).length;

      currRoot.innerHTML = `
        <div class="lp-grade-tabs" id="lpGradeTabs" role="tablist" aria-label="Pilih Jenjang Kurikulum Ekonomi SMA">
          <span class="lp-tab-pill" aria-hidden="true"></span>
          <button type="button" role="tab" aria-selected="${activeGradeTab === 10 ? 'true' : 'false'}" class="lp-grade-tab${activeGradeTab === 10 ? ' is-active' : ''}" data-curr-tab="10">
            Kelas 10, Ekonomi Mikro (${count10} Bab)
          </button>
          <button type="button" role="tab" aria-selected="${activeGradeTab === 11 ? 'true' : 'false'}" class="lp-grade-tab${activeGradeTab === 11 ? ' is-active' : ''}" data-curr-tab="11">
            Kelas 11, Ekonomi Makro (${count11} Bab)
          </button>
          <button type="button" role="tab" aria-selected="${activeGradeTab === 12 ? 'true' : 'false'}" class="lp-grade-tab${activeGradeTab === 12 ? ' is-active' : ''}" data-curr-tab="12">
            Kelas 12, Akuntansi &amp; Global (${count12} Bab)
          </button>
        </div>
        <div id="lpCurriculumList"></div>
      `;

      const tablistEl = currRoot.querySelector('#lpGradeTabs');
      currListContainer = currRoot.querySelector('#lpCurriculumList');
      currTabBtns = Array.from(currRoot.querySelectorAll('[data-curr-tab]'));
      currPillController = attachSlidingTabPill(tablistEl);

      function selectGrade(nextGrade) {
        if (nextGrade === activeGradeTab) return;
        activeGradeTab = nextGrade;
        currTabBtns.forEach((b) => {
          const isAct = Number(b.dataset.currTab) === activeGradeTab;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        if (currPillController) currPillController.update(false);
        renderCurriculumListOnly();
      }

      currTabBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          selectGrade(Number(btn.dataset.currTab) || 10);
        });
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
            ev.preventDefault();
            const next = currTabBtns[(idx + 1) % currTabBtns.length];
            selectGrade(Number(next.dataset.currTab) || 10);
            next.focus();
          } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            const prev = currTabBtns[(idx - 1 + currTabBtns.length) % currTabBtns.length];
            selectGrade(Number(prev.dataset.currTab) || 10);
            prev.focus();
          }
        });
      });

      renderCurriculumListOnly();
      revealObserver.observe(currRoot);
    }

    // Live public leaderboard (students only)
    const lbRoot = document.getElementById('lpLeaderboardPreview');

    function normalizeRpcRowsClient(rawRows, activeSeason) {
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
            seasonXp = resolveLeagueMeta(null, r.season_xp).resetStartXp;
          } else {
            seasonXp = Math.min(xpTotal, 21999);
          }
          const league = resolveLeagueMeta(null, seasonXp);
          const gradeNum = Number(r.grade);
          return {
            name: String(r.full_name || 'Pendaki EkoPuncak').trim() || 'Pendaki EkoPuncak',
            school: String(r.school || 'SMA Indonesia').trim() || 'SMA Indonesia',
            grade: [10, 11, 12].includes(gradeNum) ? gradeNum : 11,
            streak: Math.max(0, Math.floor(Number(r.streak_days) || 0)),
            season_xp: seasonXp,
            xp_total: xpTotal,
            league: {
              id: league.id,
              slug: league.slug,
              name: league.name,
              shortName: league.shortName,
              icon: league.icon,
            },
            avatar_url: safePublicPhotoUrl((cfg && cfg.uploadDataUrl) || r.avatar_url || ''),
            avatar_config: cfg,
          };
        })
        .sort((a, b) => (b.season_xp - a.season_xp) || (b.xp_total - a.xp_total) || (b.streak - a.streak) || a.name.localeCompare(b.name))
        .slice(0, 10)
        .map((item, idx) => ({ rank: idx + 1, ...item }));
    }

    function renderLiveLeaderboardCard() {
      if (!lbRoot) return;
      if (liveLbState.loading) {
        lbRoot.innerHTML = renderLeaderboardSkeletonHtml(3);
        return;
      }

      const seasonLabel = cleanLandingCopy((liveLbState.season && liveLbState.season.label) || getActiveSeasonMeta().label);
      const topRows = liveLbState.rows.slice(0, 3);

      const headerBar = `
        <div class="lp-lb-live-bar">
          <span class="truncate">Live ${u.esc(seasonLabel)}</span>
          <button type="button" class="lp-lb-refresh-btn" id="lpLbRefreshBtn" title="Perbarui klasemen live">Segarkan</button>
        </div>
      `;

      if (!topRows.length) {
        lbRoot.innerHTML = `
          ${headerBar}
          <div class="lp-lb-empty">
            <div class="fw-8 t-sm c-ink">${liveLbState.error ? 'Klasemen Live Sedang Disinkronkan' : 'Jadilah Pendaki #1 Season Ini!'}</div>
            <p class="t-xs fw-6 c-sub mt-1">
              ${liveLbState.error
                ? 'Gagal memuat papan peringkat sementara. Klik tombol segarkan di kanan atas untuk mencoba lagi.'
                : 'Belum ada siswa di klasemen musim ini. Daftar sekarang dan selesaikan pos pertamamu untuk memimpin papan peringkat.'}
            </p>
          </div>
        `;
        u.icons(lbRoot);
        lbRoot.querySelector('#lpLbRefreshBtn')?.addEventListener('click', () => fetchLiveLeaderboard({ force: true }));
        return;
      }

      const openPodiumHtml = topRows.length < 3
        ? `
          <div class="lp-lb-open-slot">
            <span class="lp-lb-open-rank">#${topRows.length + 1}</span>
            <div class="min-w-0 flex-1">
              <div class="fw-8 t-xs c-ink">Posisi Podium ${topRows.length === 1 ? '#2 &amp; #3' : '#3'} Masih Terbuka!</div>
              <div class="t-xs fw-6 c-muted">Kumpulkan XP Musim dari jalur Naik Gunung &amp; soal HOTS untuk tampil di klasemen nasional.</div>
            </div>
          </div>
        `
        : '';

      lbRoot.innerHTML = `
        ${headerBar}
        ${topRows.map((r, i) => renderLeaderboardRowHtml(r, i)).join('')}
        ${openPodiumHtml}
      `;

      u.icons(lbRoot);
      attachAvatarPhotoFallbacks(lbRoot);
      lbRoot.querySelector('#lpLbRefreshBtn')?.addEventListener('click', () => fetchLiveLeaderboard({ force: true }));
    }

    async function fetchFromPublicApi() {
      const res = await fetch('/api/public-leaderboard?limit=10', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`API HTTP ${res.status}`);
      const ct = String(res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) throw new Error('Non-JSON API response');
      const data = await res.json();
      if (!data || data.ok !== true || !Array.isArray(data.leaderboard)) {
        throw new Error('Invalid leaderboard payload');
      }
      return {
        season: data.season || getActiveSeasonMeta(),
        rows: data.leaderboard,
      };
    }

    async function fetchFromSupabasePublicRpcFallback() {
      const sbCfg = (EK && EK.SUPABASE_CONFIG) || window.EKOPUNCAK_SUPABASE || {};
      const sbUrl = String(sbCfg.SUPABASE_URL || sbCfg.url || '').replace(/\/+$/, '');
      const sbKey = String(sbCfg.SUPABASE_ANON_KEY || sbCfg.anonKey || '').trim();
      if (!sbUrl || !sbKey) throw new Error('Supabase config unavailable');

      const res = await fetch(`${sbUrl}/rest/v1/rpc/get_leaderboard_public`, {
        method: 'POST',
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ p_grade: null, p_limit: 15 }),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
      const rawRows = await res.json();
      const season = getActiveSeasonMeta();
      return {
        season,
        rows: normalizeRpcRowsClient(rawRows, season),
      };
    }

    async function fetchLiveLeaderboard(opts = {}) {
      const force = Boolean(opts && opts.force);
      const now = Date.now();
      if (liveLbState.inFlight) return;
      if (!force && liveLbState.updatedAt > 0 && now - liveLbState.updatedAt < 15000) {
        return;
      }

      liveLbState.inFlight = true;
      if (liveLbState.updatedAt === 0) {
        liveLbState.loading = true;
        renderLiveLeaderboardCard();
      }

      try {
        let result = null;
        try {
          result = await fetchFromPublicApi();
        } catch (apiErr) {
          result = await fetchFromSupabasePublicRpcFallback();
        }
        liveLbState.rows = Array.isArray(result.rows) ? result.rows : [];
        liveLbState.season = result.season || getActiveSeasonMeta();
        liveLbState.error = false;
        liveLbState.updatedAt = Date.now();
      } catch (err) {
        if (liveLbState.updatedAt === 0) {
          liveLbState.rows = [];
          liveLbState.error = true;
        }
      } finally {
        liveLbState.loading = false;
        liveLbState.inFlight = false;
        renderLiveLeaderboardCard();
        previewModal.syncLiveLeagueModal();
      }
    }

    triggerLeaderboardFetch = fetchLiveLeaderboard;

    // Auto-refresh every 60s when visible & when user returns to tab
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchLiveLeaderboard({ force: false });
      }
    }, 60000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        fetchLiveLeaderboard({ force: false });
      }
    });

    // FAQ accordion (aria-expanded + CSS grid rows)
    document.querySelectorAll('.lp-faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.lp-faq-item');
        if (!item) return;
        const nextOpen = !item.classList.contains('open');
        item.classList.toggle('open', nextOpen);
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
    });

    // Public bug/question report modal (POST /api/feedback)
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
      const submitTxt = document.getElementById('lpReportSubmitTxt');
      if (!openBtn || !modal || !form) return;

      let lastFocus = null;
      let sending = false;

      function setStatus(kind, text) {
        if (!statusEl) return;
        statusEl.hidden = !text;
        statusEl.className = `lp-report-status${kind ? ` is-${kind}` : ''}`;
        statusEl.textContent = text || '';
      }

      function openReportModal() {
        lastFocus = document.activeElement;
        setStatus('', '');
        modal.hidden = false;
        requestAnimationFrame(() => modal.classList.add('is-open'));
        document.body.style.overflow = 'hidden';
        u.icons(modal);
        if (catInput && typeof catInput.focus === 'function') {
          setTimeout(() => catInput.focus(), 40);
        }
      }

      function closeReportModal() {
        if (modal.hidden) return;
        modal.classList.remove('is-open');
        modal.hidden = true;
        const anyOpen = document.querySelector('.lp-dl-modal-backdrop:not([hidden])');
        if (!anyOpen) document.body.style.overflow = '';
        if (lastFocus && typeof lastFocus.focus === 'function') {
          lastFocus.focus();
        }
        lastFocus = null;
      }

      openBtn.addEventListener('click', openReportModal);
      if (closeBtn) closeBtn.addEventListener('click', closeReportModal);
      if (cancelBtn) cancelBtn.addEventListener('click', closeReportModal);
      modal.addEventListener('click', (ev) => {
        if (ev.target === modal) closeReportModal();
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && !modal.hidden) closeReportModal();
      });

      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (sending) return;

        const name = String((nameInput && nameInput.value) || '').trim();
        const category = String((catInput && catInput.value) || 'typo').trim();
        const message = String((msgInput && msgInput.value) || '').trim();
        const website = String((hpInput && hpInput.value) || '').trim();

        if (message.length < 10) {
          setStatus('error', 'Tuliskan detail laporan minimal 10 karakter agar mudah kami periksa.');
          if (msgInput) msgInput.focus();
          return;
        }

        sending = true;
        if (submitBtn) submitBtn.disabled = true;
        if (submitTxt) submitTxt.textContent = 'Mengirim laporan...';
        setStatus('', '');

        try {
          const res = await fetch('/api/feedback', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              type: 'public_report',
              name,
              category,
              message,
              pageUrl: window.location.href,
              website,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data && data.ok) {
            setStatus('ok', data.message || 'Terima kasih! Laporanmu berhasil dikirim ke tim EkoPuncak.');
            form.reset();
          } else {
            setStatus('error', (data && data.error) || 'Gagal mengirim laporan. Kamu juga dapat mengirim langsung ke ekopuncak64@gmail.com.');
          }
        } catch (err) {
          setStatus('error', 'Koneksi terputus saat mengirim laporan. Silakan coba lagi atau kirim email ke ekopuncak64@gmail.com.');
        } finally {
          sending = false;
          if (submitBtn) submitBtn.disabled = false;
          if (submitTxt) submitTxt.textContent = 'Kirim Laporan';
        }
      });
    }

    // Interactive 6-digit class code OTP simulation (Portal Guru card)
    function initTeacherOtpDemo() {
      const group = document.getElementById('lpOtpGroup');
      const statusEl = document.getElementById('lpOtpStatus');
      const fillBtn = document.getElementById('lpOtpFillBtn');
      const resetBtn = document.getElementById('lpOtpResetBtn');
      if (!group || !statusEl) return;

      const boxes = Array.from(group.querySelectorAll('.lp-otp-box'));
      if (boxes.length !== 6) return;

      const TARGET_CODE = 'EKO24B';
      const IDLE_MSG = 'Masukkan 6 karakter kode kelas untuk mencoba validasi langsung.';

      function setIdleState() {
        group.classList.remove('is-valid', 'is-error', 'is-shaking');
        statusEl.classList.remove('is-valid', 'is-error');
        statusEl.textContent = IDLE_MSG;
        if (fillBtn) fillBtn.hidden = false;
        if (resetBtn) resetBtn.hidden = true;
      }

      function readCode() {
        return boxes.map((box) => box.value).join('');
      }

      function triggerShakeOnce() {
        if (prefersReducedMotion()) return;
        group.classList.remove('is-shaking');
        void group.offsetWidth;
        group.classList.add('is-shaking');
      }

      group.addEventListener('animationend', (ev) => {
        if (ev.animationName === 'lpOtpShake') {
          group.classList.remove('is-shaking');
        }
      });

      function validateCode(code) {
        if (code.length < boxes.length) {
          setIdleState();
          return;
        }
        if (code === TARGET_CODE) {
          group.classList.remove('is-error', 'is-shaking');
          group.classList.add('is-valid');
          statusEl.classList.remove('is-error');
          statusEl.classList.add('is-valid');
          statusEl.textContent = 'Kode valid: Kelas XII IPS 2 (Simulasi Portal Guru)';
          if (fillBtn) fillBtn.hidden = true;
          if (resetBtn) resetBtn.hidden = false;
        } else {
          group.classList.remove('is-valid');
          group.classList.add('is-error');
          statusEl.classList.remove('is-valid');
          statusEl.classList.add('is-error');
          statusEl.textContent = 'Kode demo belum cocok. Coba masukkan EKO24B.';
          if (fillBtn) fillBtn.hidden = false;
          if (resetBtn) resetBtn.hidden = false;
          triggerShakeOnce();
        }
      }

      function fillFromString(raw, startIndex = 0) {
        const cleaned = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!cleaned) return false;
        let cursor = startIndex;
        for (let i = 0; i < cleaned.length && cursor < boxes.length; i += 1) {
          boxes[cursor].value = cleaned[i];
          cursor += 1;
        }
        const nextFocus = Math.min(cursor, boxes.length - 1);
        boxes[nextFocus].focus();
        const code = readCode();
        if (code.length === boxes.length) {
          validateCode(code);
        } else {
          setIdleState();
        }
        return true;
      }

      boxes.forEach((box, idx) => {
        box.addEventListener('focus', () => {
          box.select();
        });

        box.addEventListener('input', () => {
          const cleaned = String(box.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (!cleaned) {
            box.value = '';
            setIdleState();
            return;
          }
          if (cleaned.length > 1) {
            fillFromString(cleaned, idx);
            return;
          }
          box.value = cleaned;
          const code = readCode();
          if (code.length === boxes.length) {
            validateCode(code);
          } else {
            setIdleState();
            if (idx < boxes.length - 1) {
              boxes[idx + 1].focus();
            }
          }
        });

        box.addEventListener('keydown', (ev) => {
          if (ev.key === 'Backspace') {
            ev.preventDefault();
            if (box.value) {
              box.value = '';
            } else if (idx > 0) {
              boxes[idx - 1].value = '';
              boxes[idx - 1].focus();
            }
            setIdleState();
          } else if (ev.key === 'Delete') {
            ev.preventDefault();
            box.value = '';
            setIdleState();
          } else if (ev.key === 'ArrowLeft') {
            if (idx > 0) {
              ev.preventDefault();
              boxes[idx - 1].focus();
            }
          } else if (ev.key === 'ArrowRight') {
            if (idx < boxes.length - 1) {
              ev.preventDefault();
              boxes[idx + 1].focus();
            }
          }
        });

        box.addEventListener('paste', (ev) => {
          const pasted = (ev.clipboardData || window.clipboardData)?.getData('text') || '';
          if (!pasted) return;
          ev.preventDefault();
          const cleaned = pasted.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, boxes.length);
          boxes.forEach((b, i) => {
            b.value = cleaned[i] || '';
          });
          const focusIdx = Math.min(cleaned.length, boxes.length - 1);
          boxes[focusIdx].focus();
          if (cleaned.length === boxes.length) {
            validateCode(cleaned);
          } else {
            setIdleState();
          }
        });
      });

      if (fillBtn) {
        fillBtn.addEventListener('click', () => {
          boxes.forEach((b, i) => {
            b.value = TARGET_CODE[i] || '';
          });
          boxes[boxes.length - 1].focus();
          validateCode(TARGET_CODE);
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          boxes.forEach((b) => {
            b.value = '';
          });
          setIdleState();
          boxes[0].focus();
        });
      }
    }

    // Interactive 3D tilt and specular foil sheen for the single Liga Zenit collector card
    function initZenitHoloCard() {
      const stage = document.getElementById('lpZenitCardStage');
      const card = document.getElementById('lpZenitCard');
      if (!stage || !card) return;

      const MAX_RX = 6.5;
      const MAX_RY = 8;
      let rafId = 0;
      let pendingPoint = null;

      function resetCard() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        pendingPoint = null;
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
        card.style.setProperty('--foil-o', '0');
      }

      function canTilt() {
        if (prefersReducedMotion()) return false;
        try {
          return Boolean(
            window.matchMedia &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches
          );
        } catch (e) {
          return false;
        }
      }

      function applyPendingTilt() {
        rafId = 0;
        if (!pendingPoint || !canTilt()) {
          resetCard();
          return;
        }
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const nx = Math.max(0, Math.min(1, (pendingPoint.x - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (pendingPoint.y - rect.top) / rect.height));
        const rx = ((0.5 - ny) * 2 * MAX_RX).toFixed(2);
        const ry = ((nx - 0.5) * 2 * MAX_RY).toFixed(2);
        const mx = (nx * 100).toFixed(1);
        const my = (ny * 100).toFixed(1);

        card.classList.add('is-tilting');
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
        card.style.setProperty('--mx', `${mx}%`);
        card.style.setProperty('--my', `${my}%`);
        card.style.setProperty('--foil-o', '0.22');
      }

      stage.addEventListener('pointermove', (ev) => {
        if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
        if (!canTilt()) return;
        pendingPoint = { x: ev.clientX, y: ev.clientY };
        if (!rafId && typeof window.requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(applyPendingTilt);
        } else if (!rafId) {
          applyPendingTilt();
        }
      });

      stage.addEventListener('pointerleave', resetCard);
      stage.addEventListener('pointercancel', resetCard);

      try {
        const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mql && typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', (ev) => {
            if (ev.matches) resetCard();
          });
        }
      } catch (e) {}

      resetCard();
    }

    // Scroll-linked 27 Gunung expedition track (#alur)
    function initMountainExpeditionTrack() {
      const stage = document.getElementById('lpExpeditionStage');
      const section = document.getElementById('alur');
      const trailActive = document.getElementById('lpExpTrailActive');
      const progressBadge = document.getElementById('lpExpProgressBadge');
      const detailTitle = document.getElementById('lpExpDetailTitle');
      const detailDesc = document.getElementById('lpExpDetailDesc');
      if (!stage || !section || !trailActive) return;

      const dots = Array.from(stage.querySelectorAll('[data-exp-dot]'));
      const nodes = Array.from(stage.querySelectorAll('[data-exp-step]'));
      if (!nodes.length) return;

      const EXPEDITION_STEPS = [
        {
          threshold: 0.05,
          targetT: 0.02,
          title: 'Pos 1: Dasar Konsep',
          desc: 'Pahami inti Kurikulum Merdeka Kelas 10–12 lewat ringkasan rumus terstruktur, buku paket Kemendikbudristek, dan video pilihan.',
        },
        {
          threshold: 0.335,
          targetT: 0.335,
          title: 'Pos 2: Latihan HOTS',
          desc: 'Asah ketajaman analisis dengan 1.004 soal 5 opsi (A–E), latihan jurnal penyesuaian akuntansi, serta Tryout IRT ber-timer.',
        },
        {
          threshold: 0.685,
          targetT: 0.685,
          title: 'Pos 3: Bedah EkoTutor',
          desc: 'Kirim foto soal kurva atau tanya lewat suara ke EkoTutor AI untuk membedah langkah hitung secara runtut sampai paham.',
        },
        {
          threshold: 0.94,
          targetT: 1,
          title: 'Puncak: 27 Gunung',
          desc: 'Tuntaskan 109 pos lintas kelas, kumpulkan 3 bintang per pos, catat rekor Speedrun, dan naik menuju kasta Liga Zenit.',
        },
      ];

      let pathLen = 840;
      try {
        const measured = trailActive.getTotalLength();
        if (Number.isFinite(measured) && measured > 0) {
          pathLen = Math.ceil(measured);
        }
      } catch (e) {}

      trailActive.style.strokeDasharray = `${pathLen}`;

      let activeStep = 0;
      let manualStep = null;
      let manualScrollAnchor = 0;
      let lastScrollT = 0;
      let rafId = 0;

      function computeScrollProgress() {
        const rect = section.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.86;
        const span = vh * 0.64 + Math.min(rect.height * 0.42, 340);
        const raw = (start - rect.top) / Math.max(240, span);
        return Math.max(0, Math.min(1, raw));
      }

      function stepFromProgress(t) {
        let matched = 0;
        for (let i = 0; i < EXPEDITION_STEPS.length; i += 1) {
          if (t >= EXPEDITION_STEPS[i].threshold) matched = i;
        }
        return matched;
      }

      function applyTrackState(trailT, selectedIdx) {
        const clampedT = Math.max(0, Math.min(1, trailT));
        const reduced = prefersReducedMotion();
        activeStep = Math.max(0, Math.min(EXPEDITION_STEPS.length - 1, selectedIdx));

        if (reduced) {
          trailActive.style.strokeDashoffset = '0';
          stage.style.setProperty('--exp-shift-far', '0px');
          stage.style.setProperty('--exp-shift-mid', '0px');
        } else {
          const offset = (pathLen * (1 - clampedT)).toFixed(2);
          trailActive.style.strokeDashoffset = offset;
          const shiftFar = ((clampedT - 0.5) * -12).toFixed(2);
          const shiftMid = ((clampedT - 0.5) * 10).toFixed(2);
          stage.style.setProperty('--exp-shift-far', `${shiftFar}px`);
          stage.style.setProperty('--exp-shift-mid', `${shiftMid}px`);
        }

        dots.forEach((dot, idx) => {
          const reached = reduced || idx === 0 || clampedT >= EXPEDITION_STEPS[idx].threshold || idx <= activeStep;
          dot.classList.toggle('is-reached', reached);
        });

        nodes.forEach((btn, idx) => {
          const isAct = idx === activeStep;
          const reached = reduced || idx === 0 || clampedT >= EXPEDITION_STEPS[idx].threshold || idx <= activeStep;
          btn.classList.toggle('is-active', isAct);
          btn.classList.toggle('is-reached', reached);
          btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });

        const stepMeta = EXPEDITION_STEPS[activeStep];
        if (detailTitle) detailTitle.textContent = stepMeta.title;
        if (detailDesc) detailDesc.textContent = stepMeta.desc;
        if (progressBadge) progressBadge.textContent = `Tahap ${activeStep + 1} dari 4`;
      }

      function syncFromScroll() {
        rafId = 0;
        const scrollT = computeScrollProgress();
        lastScrollT = scrollT;

        if (manualStep !== null && Math.abs(scrollT - manualScrollAnchor) > 0.16) {
          manualStep = null;
        }

        if (manualStep !== null) {
          applyTrackState(EXPEDITION_STEPS[manualStep].targetT, manualStep);
        } else {
          applyTrackState(scrollT, stepFromProgress(scrollT));
        }
      }

      function scheduleSync() {
        if (rafId) return;
        if (typeof window.requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(syncFromScroll);
        } else {
          syncFromScroll();
        }
      }

      function selectManualStep(idx) {
        const safeIdx = Math.max(0, Math.min(EXPEDITION_STEPS.length - 1, idx));
        manualStep = safeIdx;
        manualScrollAnchor = lastScrollT;
        applyTrackState(EXPEDITION_STEPS[safeIdx].targetT, safeIdx);
      }

      nodes.forEach((btn, idx) => {
        btn.addEventListener('click', () => selectManualStep(idx));
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
            ev.preventDefault();
            const nextIdx = (idx + 1) % nodes.length;
            selectManualStep(nextIdx);
            nodes[nextIdx].focus();
          } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            const prevIdx = (idx - 1 + nodes.length) % nodes.length;
            selectManualStep(prevIdx);
            nodes[prevIdx].focus();
          }
        });
      });

      window.addEventListener('scroll', scheduleSync, { passive: true });
      window.addEventListener('resize', scheduleSync, { passive: true });

      try {
        const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mql && typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', () => syncFromScroll());
        }
      } catch (e) {}

      syncFromScroll();
    }

    // Interactive microeconomics demand & price elasticity lab (#kurikulum)
    function initEconCurveLab() {
      const slider = document.getElementById('lpEconPriceSlider');
      const priceLabel = document.getElementById('lpEconPriceLabel');
      const qtyVal = document.getElementById('lpEconQtyVal');
      const trVal = document.getElementById('lpEconTrVal');
      const edVal = document.getElementById('lpEconEdVal');
      const badgeEl = document.getElementById('lpEconBadge');
      const insightEl = document.getElementById('lpEconInsight');
      const trRect = document.getElementById('lpEconTrRect');
      const trLabel = document.getElementById('lpEconTrLabel');
      const guideH = document.getElementById('lpEconGuideH');
      const guideV = document.getElementById('lpEconGuideV');
      const pointEl = document.getElementById('lpEconPoint');
      const tickP = document.getElementById('lpEconTickP');
      const tickQ = document.getElementById('lpEconTickQ');
      if (!slider) return;

      const presets = Array.from(document.querySelectorAll('[data-econ-preset]'));
      const fmtId = new Intl.NumberFormat('id-ID');

      function updateEconLab(rawPrice) {
        const p = Math.max(10, Math.min(50, Math.round(Number(rawPrice) || 30)));
        const q = 60 - p;
        const tr = p * q * 1000;
        const ed = p / q;

        const priceText = `Rp ${fmtId.format(p * 1000)}`;
        const trText = `Rp ${fmtId.format(tr)}`;
        const edText = ed.toFixed(2).replace('.', ',');

        slider.value = String(p);
        slider.setAttribute('aria-valuenow', String(p));
        slider.setAttribute('aria-valuetext', priceText);

        if (priceLabel) priceLabel.textContent = priceText;
        if (qtyVal) qtyVal.textContent = `${q} unit`;
        if (trVal) trVal.textContent = trText;
        if (edVal) edVal.textContent = edText;

        let statusText = 'Inelastis';
        let statusCls = 'is-inelastic';
        let insightText = 'Inelastis: kenaikan harga menaikkan total pendapatan karena penurunan kuantitas lebih kecil dari kenaikan harga.';

        if (ed > 1.05) {
          statusText = 'Elastis';
          statusCls = 'is-elastic';
          insightText = 'Elastis: kenaikan harga menurunkan total pendapatan karena konsumen peka terhadap perubahan harga.';
        } else if (ed >= 0.95) {
          statusText = 'Uniter';
          statusCls = 'is-unitary';
          insightText = 'Titik elastisitas uniter menghasilkan total pendapatan maksimum Rp 900.000.';
        }

        if (badgeEl) {
          badgeEl.textContent = statusText;
          badgeEl.classList.remove('is-inelastic', 'is-unitary', 'is-elastic');
          badgeEl.classList.add(statusCls);
        }
        if (insightEl) insightEl.textContent = insightText;

        presets.forEach((btn) => {
          const matched = Number(btn.dataset.econPreset) === p;
          btn.classList.toggle('is-active', matched);
          btn.setAttribute('aria-pressed', matched ? 'true' : 'false');
        });

        const x = +(46 + (q / 60) * 290).toFixed(2);
        const y = +(196 - (p / 60) * 174).toFixed(2);
        const rectW = +(x - 46).toFixed(2);
        const rectH = +(196 - y).toFixed(2);

        if (trRect) {
          trRect.setAttribute('y', String(y));
          trRect.setAttribute('width', String(rectW));
          trRect.setAttribute('height', String(rectH));
        }
        if (trLabel) {
          trLabel.setAttribute('x', String(+(46 + rectW * 0.5).toFixed(2)));
          trLabel.setAttribute('y', String(+(y + rectH * 0.5 + 4).toFixed(2)));
        }
        if (guideH) {
          guideH.setAttribute('y1', String(y));
          guideH.setAttribute('y2', String(y));
          guideH.setAttribute('x2', String(x));
        }
        if (guideV) {
          guideV.setAttribute('x1', String(x));
          guideV.setAttribute('x2', String(x));
          guideV.setAttribute('y1', String(y));
        }
        if (pointEl) {
          pointEl.setAttribute('cx', String(x));
          pointEl.setAttribute('cy', String(y));
        }
        if (tickP) {
          tickP.setAttribute('y', String(+(y + 4).toFixed(2)));
          tickP.textContent = String(p);
        }
        if (tickQ) {
          tickQ.setAttribute('x', String(x));
          tickQ.textContent = String(q);
        }
      }

      slider.addEventListener('input', () => {
        updateEconLab(slider.value);
      });
      slider.addEventListener('change', () => {
        updateEconLab(slider.value);
      });

      presets.forEach((btn) => {
        btn.addEventListener('click', () => {
          updateEconLab(btn.dataset.econPreset);
        });
      });

      updateEconLab(slider.value || 30);
    }

    // EkoTutor AI live word-by-word streaming preview (#liga right column)
    function initAiLiveStreaming() {
      const demoRoot = document.getElementById('lpAiDemo');
      const subEl = document.getElementById('lpAiDemoSub');
      const qEl = document.getElementById('lpAiQuestion');
      const textEl = document.getElementById('lpAiStreamText');
      const resEl = document.getElementById('lpAiStreamResult');
      if (!demoRoot || !textEl || !resEl) return;

      const promptBtns = Array.from(demoRoot.querySelectorAll('[data-ai-prompt]'));
      if (!promptBtns.length) return;

      const AI_PROMPTS = {
        elastisitas: {
          sub: 'Mode Berpikir Mendalam, Kelas 10 (Elastisitas)',
          question: 'Harga naik 20% dan jumlah diminta turun 30%. Bagaimana koefisien dan sifat elastisitasnya?',
          text: 'Gunakan rumus Ed = %ΔQ dibagi %ΔP, yaitu 30% dibagi 20% sehingga diperoleh Ed = 1,50. Karena Ed lebih besar dari 1, permintaan bersifat elastis dan kenaikan harga justru menurunkan total pendapatan.',
          result: 'Kesimpulan: Ed = 1,50 (Elastis, konsumen peka terhadap harga)',
        },
        inflasi: {
          sub: 'Mode Berpikir Mendalam, Kelas 11 (Inflasi dan Moneter)',
          question: 'Apa perbedaan utama inflasi dan deflasi, serta kebijakan Bank Indonesia untuk menanganinya?',
          text: 'Inflasi adalah kenaikan harga umum secara terus-menerus yang menurunkan daya beli, sedangkan deflasi adalah penurunan harga umum yang menahan produksi. Bank Indonesia menahan inflasi dengan menaikkan BI-Rate dan operasi pasar terbuka.',
          result: 'Kesimpulan: Inflasi ditahan moneter ketat, deflasi didorong moneter longgar',
        },
        jurnal: {
          sub: 'Mode Berpikir Mendalam, Kelas 12 (Akuntansi Jasa)',
          question: 'Saldo Perlengkapan Rp2.000.000 dan sisa akhir periode Rp500.000. Bagaimana jurnal penyesuaiannya?',
          text: 'Hitung perlengkapan yang benar-benar terpakai selama periode berjalan: Rp2.000.000 dikurangi Rp500.000 sama dengan Rp1.500.000. Catat Beban Perlengkapan di sisi Debit Rp1.500.000 dan Perlengkapan di sisi Kredit Rp1.500.000.',
          result: 'Kesimpulan: (D) Beban Perlengkapan Rp1.500.000, (K) Perlengkapan Rp1.500.000',
        },
      };

      let streamTimer = 0;
      let streamRunId = 0;

      function cancelStream() {
        if (streamTimer) {
          window.clearTimeout(streamTimer);
          streamTimer = 0;
        }
        streamRunId += 1;
      }

      function selectPrompt(key) {
        const item = AI_PROMPTS[key];
        if (!item) return;

        cancelStream();
        const myRun = streamRunId;

        promptBtns.forEach((btn) => {
          const isAct = btn.getAttribute('data-ai-prompt') === key;
          btn.classList.toggle('is-active', isAct);
          btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });

        if (subEl) subEl.textContent = item.sub;
        if (qEl) qEl.textContent = item.question;

        if (prefersReducedMotion()) {
          textEl.textContent = item.text;
          resEl.textContent = item.result;
          resEl.style.opacity = '1';
          demoRoot.dataset.streamState = 'done';
          return;
        }

        const words = item.text.split(' ');
        let idx = 0;
        textEl.textContent = '';
        resEl.textContent = item.result;
        resEl.style.opacity = '0';
        demoRoot.dataset.streamState = 'streaming';

        function tick() {
          if (myRun !== streamRunId) return;
          idx += 1;
          textEl.textContent = words.slice(0, idx).join(' ');
          if (idx < words.length) {
            streamTimer = window.setTimeout(tick, 32);
          } else {
            resEl.style.opacity = '1';
            demoRoot.dataset.streamState = 'done';
            streamTimer = 0;
          }
        }

        tick();
      }

      demoRoot.dataset.streamState = 'idle';
      promptBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          selectPrompt(btn.getAttribute('data-ai-prompt'));
        });
      });
    }

    // Subtle pointer spotlight for interactive desktop cards
    function initPointerSpotlights() {
      const cards = Array.from(document.querySelectorAll('.lp-spotlight-card'));
      if (!cards.length) return;

      function canSpotlight() {
        if (prefersReducedMotion()) return false;
        try {
          return Boolean(
            window.matchMedia &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches
          );
        } catch (e) {
          return false;
        }
      }

      cards.forEach((card) => {
        let rafId = 0;
        let pending = null;

        function clearSpotlight() {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          pending = null;
          card.style.setProperty('--spot-o', '0');
        }

        function applySpotlight() {
          rafId = 0;
          if (!pending || !canSpotlight()) {
            clearSpotlight();
            return;
          }
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = Math.round(pending.x - rect.left);
          const y = Math.round(pending.y - rect.top);
          card.style.setProperty('--spot-x', `${x}px`);
          card.style.setProperty('--spot-y', `${y}px`);
          card.style.setProperty('--spot-o', '1');
        }

        card.addEventListener('pointermove', (ev) => {
          if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
          if (!canSpotlight()) return;
          pending = { x: ev.clientX, y: ev.clientY };
          if (!rafId && typeof window.requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(applySpotlight);
          } else if (!rafId) {
            applySpotlight();
          }
        });

        card.addEventListener('pointerleave', clearSpotlight);
        card.addEventListener('pointercancel', clearSpotlight);
      });

      try {
        const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mql && typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', (ev) => {
            if (ev.matches) {
              cards.forEach((c) => c.style.setProperty('--spot-o', '0'));
            }
          });
        }
      } catch (e) {}
    }

    // Apple-style interactive 3-item accordion & Laptop hardware showcase (#alur)
    function initFlowAccordionShowcase() {
      const showcase = document.getElementById('lpFlowShowcase');
      if (!showcase) return;

      const items = Array.from(showcase.querySelectorAll('[data-flow-acc]'));
      const triggers = Array.from(showcase.querySelectorAll('[data-flow-trigger]'));
      const slides = Array.from(showcase.querySelectorAll('[data-flow-slide]'));
      const captionEl = document.getElementById('lpFlowCaption');
      if (!items.length || !triggers.length || !slides.length) return;

      const CAPTIONS = [
        'Dasbor utama EkoPuncak yang menampilkan target harian, peta misi, dan catatan capaian kelas.',
        'Latihan Bank Soal HOTS dan verifikasi otomatis keseimbangan Debit dan Kredit pada Jurnal Penyesuaian.',
        'Bedah soal foto & suara bersama EkoTutor AI plus 4 ekspresi Widget Raka di layar utama Android.',
      ];

      function activateItem(idx) {
        const safeIdx = Math.max(0, Math.min(items.length - 1, idx));
        items.forEach((item, i) => {
          item.classList.toggle('is-open', i === safeIdx);
        });
        triggers.forEach((btn, i) => {
          btn.setAttribute('aria-expanded', i === safeIdx ? 'true' : 'false');
        });
        slides.forEach((slide, i) => {
          const active = i === safeIdx;
          slide.classList.toggle('is-active', active);
          slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        });
        if (captionEl && CAPTIONS[safeIdx]) {
          captionEl.textContent = CAPTIONS[safeIdx];
        }
      }

      triggers.forEach((btn, idx) => {
        btn.addEventListener('click', () => activateItem(idx));
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowDown') {
            ev.preventDefault();
            const next = (idx + 1) % triggers.length;
            activateItem(next);
            triggers[next].focus();
          } else if (ev.key === 'ArrowUp') {
            ev.preventDefault();
            const prev = (idx - 1 + triggers.length) % triggers.length;
            activateItem(prev);
            triggers[prev].focus();
          }
        });
      });

      activateItem(0);
    }

    // Scroll-reactive minimalist market ticker ("Bursa Ekonomi", JS rAF + translate3d)
    function initMarketTicker() {
      const viewport = document.getElementById('lpMarketTicker');
      const rail = document.getElementById('lpMarketTickerRail');
      if (!viewport || !rail) return;

      const primaryTrack = rail.querySelector('[data-ticker-primary="1"]');
      if (!primaryTrack) return;

      const BASE_SPEED = -30; // calm leftward idle drift (px/s)
      const MAX_SPEED = 190;  // capped scroll impulse (px/s)

      let trackWidth = 0;
      let offset = 0;
      let currentVel = BASE_SPEED;
      let scrollBoost = 0;
      let lastScrollY = window.scrollY || 0;
      let lastFrameTime = 0;
      let rafId = 0;
      let isPaused = false;
      let isVisible = true;
      let isReduced = prefersReducedMotion();

      function clearClones() {
        rail.querySelectorAll('[data-ticker-clone="1"]').forEach((node) => node.remove());
      }

      function stopLoop(reason) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastFrameTime = 0;
        viewport.dataset.tickerState = reason;
      }

      function syncTrackGeometry() {
        if (isReduced) {
          clearClones();
          viewport.classList.add('is-reduced');
          rail.style.transform = '';
          viewport.dataset.tickerVel = '0';
          stopLoop('reduced');
          return;
        }

        viewport.classList.remove('is-reduced');
        const measured = primaryTrack.getBoundingClientRect().width || primaryTrack.scrollWidth;
        if (!measured || measured < 10) return;
        trackWidth = measured;

        const vpWidth = viewport.getBoundingClientRect().width || window.innerWidth || 1280;
        const neededClones = Math.max(2, Math.ceil((vpWidth * 2) / trackWidth));
        const existingClones = rail.querySelectorAll('[data-ticker-clone="1"]');

        if (existingClones.length !== neededClones) {
          clearClones();
          const frag = document.createDocumentFragment();
          for (let i = 0; i < neededClones; i += 1) {
            const clone = primaryTrack.cloneNode(true);
            clone.removeAttribute('data-ticker-primary');
            clone.setAttribute('data-ticker-clone', '1');
            clone.setAttribute('aria-hidden', 'true');
            frag.appendChild(clone);
          }
          rail.appendChild(frag);
        }

        offset = ((offset % trackWidth) - trackWidth) % trackWidth;
        rail.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
        maybeStartLoop();
      }

      function step(now) {
        rafId = 0;
        if (isReduced || !isVisible || document.hidden) {
          stopLoop(isReduced ? 'reduced' : 'paused-hidden');
          return;
        }

        if (!lastFrameTime) lastFrameTime = now;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        // Exponential damping brings scroll boost back to calm idle speed smoothly
        scrollBoost *= Math.exp(-5.5 * dt);
        if (Math.abs(scrollBoost) < 0.25) scrollBoost = 0;

        const targetVel = isPaused
          ? 0
          : Math.max(-MAX_SPEED, Math.min(MAX_SPEED, BASE_SPEED + scrollBoost));

        const dampingRate = isPaused ? 9.5 : 7.0;
        currentVel += (targetVel - currentVel) * (1 - Math.exp(-dampingRate * dt));
        if (isPaused && Math.abs(currentVel) < 0.2) currentVel = 0;

        if (trackWidth > 0 && currentVel !== 0) {
          offset += currentVel * dt;
          offset = ((offset % trackWidth) - trackWidth) % trackWidth;
          rail.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
        }

        viewport.dataset.tickerVel = currentVel.toFixed(1);
        viewport.dataset.tickerState = isPaused && currentVel === 0 ? 'paused-hover' : 'running';

        rafId = requestAnimationFrame(step);
      }

      function maybeStartLoop() {
        if (isReduced) {
          stopLoop('reduced');
          return;
        }
        if (!isVisible || document.hidden || !trackWidth) {
          stopLoop('paused-hidden');
          return;
        }
        if (!rafId && typeof window.requestAnimationFrame === 'function') {
          lastFrameTime = 0;
          viewport.dataset.tickerState = 'running';
          rafId = requestAnimationFrame(step);
        }
      }

      window.addEventListener('scroll', () => {
        const y = window.scrollY || 0;
        const dy = y - lastScrollY;
        lastScrollY = y;
        if (isReduced || !isVisible || document.hidden || isPaused || !dy) return;

        // Scroll down (dy > 0) boosts left drift; scroll up (dy < 0) reverses rightward
        scrollBoost = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, scrollBoost - dy * 3.2));
      }, { passive: true });

      viewport.addEventListener('pointerenter', () => {
        isPaused = true;
      });
      viewport.addEventListener('pointerleave', () => {
        isPaused = false;
      });
      viewport.addEventListener('focusin', () => {
        isPaused = true;
      });
      viewport.addEventListener('focusout', () => {
        isPaused = false;
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopLoop('paused-hidden');
        } else {
          lastScrollY = window.scrollY || 0;
          scrollBoost = 0;
          maybeStartLoop();
        }
      });

      if (typeof window.IntersectionObserver === 'function') {
        const io = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            isVisible = entry.isIntersecting;
            if (isVisible) {
              lastScrollY = window.scrollY || 0;
              maybeStartLoop();
            } else {
              scrollBoost = 0;
              stopLoop('paused-offscreen');
            }
          },
          { threshold: 0, rootMargin: '60px 0px' }
        );
        io.observe(viewport);
      }

      if (typeof window.ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => syncTrackGeometry());
        ro.observe(viewport);
        ro.observe(primaryTrack);
      } else {
        window.addEventListener('resize', () => syncTrackGeometry(), { passive: true });
      }

      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(() => syncTrackGeometry()).catch(() => {});
      }

      try {
        const mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mql && typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', () => {
            isReduced = prefersReducedMotion();
            scrollBoost = 0;
            currentVel = BASE_SPEED;
            syncTrackGeometry();
          });
        }
      } catch (e) {}

      syncTrackGeometry();
    }

    // Prioritize above-the-fold Hero HOTS demo & icons first so first interaction is instant
    renderHeroHotsDemo(true);
    initMarketTicker();
    initFlowAccordionShowcase();
    u.icons();

    // Hydrate below-the-fold interactive sections on next frame so main thread never blocks paint
    const scheduleSecondary = (fn) => {
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => fn());
      } else {
        setTimeout(fn, 0);
      }
    };
    scheduleSecondary(() => {
      initMountainExpeditionTrack();
      initEconCurveLab();
      initAiLiveStreaming();
      initPointerSpotlights();
      initZenitHoloCard();
      initTeacherOtpDemo();
      initReportModal();
      renderCurriculumExplorer();
      fetchLiveLeaderboard({ force: true });
      u.icons();
      setTimeout(preloadMascotExpressions, 600);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLandingPage);
  } else {
    initLandingPage();
  }
})();
