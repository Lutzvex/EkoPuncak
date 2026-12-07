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

  /* Single Focused Interactive HOTS Economics Demo (Hero Raka Card — No Login Required) */
  const HERO_HOTS_DEMO = Object.freeze({
    badge: 'Demo 1 Soal HOTS',
    topic: 'Kelas 10 · Elastisitas Permintaan',
    xp: 50,
    q: 'Saat harga kopi kemasan naik dari Rp10.000 menjadi Rp12.000 per botol, jumlah permintaan di kantin sekolah turun dari 200 menjadi 140 botol. Berdasarkan koefisien elastisitasnya (Ed), sifat permintaan kopi tersebut adalah…',
    opts: [
      'Inelastis (Ed = 0,67) — konsumen tidak peka terhadap kenaikan harga',
      'Elastis Uniter (Ed = 1,00) — perubahan permintaan sama dengan harga',
      'Elastis (Ed = 1,50) — penurunan permintaan lebih besar dari kenaikan harga',
      'Elastis Sempurna (Ed = ∞) — sedikit kenaikan harga membuat permintaan nol',
      'Inelastis Sempurna (Ed = 0) — permintaan tetap meski harga berubah',
    ],
    a: 2, // C
    rakaIdle: 'Halo! Uji nalarmu di 1 soal HOTS Ekonomi ini — langsung klik jawaban tanpa login!',
    rakaCorrect: 'Mantap! Jawabanmu benar — +50 XP berhasil diraih! Siap taklukkan Gunung 1?',
    rakaEncourage: 'Belum tepat, gak apa-apa! Yuk simak langkah hitungnya di bawah, lalu coba ulang!',
    steps: [
      'Hitung persentase perubahan: %ΔP = (12.000 − 10.000) / 10.000 = 20% dan %ΔQ = |140 − 200| / 200 = 30%.',
      'Gunakan rumus elastisitas permintaan: Ed = %ΔQ ÷ %ΔP = 30% ÷ 20% = 1,50.',
      'Karena Ed > 1 (1,50 > 1), permintaan bersifat Elastis — jawaban tepat adalah opsi C.',
    ],
  });

  const LEAGUE_TIERS = Object.freeze([
    { id: 'bronze',   slug: 'perunggu', name: 'Liga Perunggu', shortName: 'Perunggu', minXP: 0,     resetStartXp: 0,     icon: 'public/assets/ranks/rank_bronze.png',   pillCls: 'is-bronze' },
    { id: 'silver',   slug: 'perak',    name: 'Liga Perak',    shortName: 'Perak',    minXP: 1500,  resetStartXp: 0,     icon: 'public/assets/ranks/rank_silver.png',   pillCls: 'is-silver' },
    { id: 'gold',     slug: 'emas',     name: 'Liga Emas',     shortName: 'Emas',     minXP: 4000,  resetStartXp: 1500,  icon: 'public/assets/ranks/rank_gold.png',     pillCls: 'is-gold' },
    { id: 'sapphire', slug: 'safir',    name: 'Liga Safir',    shortName: 'Safir',    minXP: 8000,  resetStartXp: 1500,  icon: 'public/assets/ranks/rank_sapphire.png', pillCls: 'is-safir' },
    { id: 'emerald',  slug: 'zamrud',   name: 'Liga Zamrud',   shortName: 'Zamrud',   minXP: 15000, resetStartXp: 4000,  icon: 'public/assets/ranks/rank_emerald.png',  pillCls: 'is-zamrud' },
    { id: 'diamond',  slug: 'berlian',  name: 'Liga Berlian',  shortName: 'Berlian',  minXP: 25000, resetStartXp: 8000,  icon: 'public/assets/ranks/rank_diamond.png',  pillCls: 'is-berlian' },
    { id: 'zenith',   slug: 'zenit',    name: 'Liga Zenit',    shortName: 'Zenit',    minXP: 40000, resetStartXp: 15000, icon: 'public/assets/ranks/rank_zenith.png',   pillCls: 'is-zenit' },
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
        label: info.label || `Season ${info.number || 1}`,
      };
    }
    return { id: 'S1-2026-12', number: 1, label: 'Season 1 · Desember 2026' };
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
    const bg = (cfg && cfg.initialColor) || (u.avatarGrad ? u.avatarGrad(name) : 'linear-gradient(135deg, #10B981, #059669)');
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
        const bg = img.getAttribute('data-lb-fallback-bg') || 'linear-gradient(135deg, #10B981, #059669)';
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
    const medalCls = rankNum === 1 ? 'r1' : rankNum === 2 ? 'r2' : rankNum === 3 ? 'r3' : '';
    const avatarPx = opts.compact ? 36 : 40;
    const seasonXp = Math.max(0, Math.floor(Number(row.season_xp ?? row.xp_total) || 0));
    const streak = Math.max(0, Math.floor(Number(row.streak) || 0));
    const grade = Number(row.grade) || 11;

    return `
      <div class="lp-lb-row${rankNum === 1 ? ' is-top1' : ''}">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <span class="rank-medal ${medalCls}">${rankNum}</span>
          ${renderPublicAvatar(row, avatarPx)}
          <div class="min-w-0 flex-1">
            <div class="lp-lb-name-row">
              <span class="fw-8 t-sm c-ink truncate">${u.esc(row.name)}</span>
              <span class="lp-lb-tier-badge ${league.pillCls}" title="${u.esc(league.name)}">
                <img src="${u.esc(league.icon)}" alt="${u.esc(league.name)}" class="lp-lb-tier-ico" width="16" height="16" loading="lazy" decoding="async" />
                <span>${u.esc(league.shortName)}</span>
              </span>
            </div>
            <div class="t-xs fw-7 c-muted truncate">${u.esc(row.school)} · Kelas ${grade}</div>
          </div>
        </div>
        <div class="lp-lb-row-metrics">
          <span class="badge badge-amber" title="Streak harian aktif"><i data-lucide="flame" class="ic-xs"></i> ${streak}h</span>
          <span class="badge badge-emerald tabular">${u.num(seasonXp, 0)} XP</span>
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

  // Scroll-reveal IntersectionObserver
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

  // Hero stats count-up animation (900ms rAF)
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
      const duration = 800;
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

  // Navbar scroll elevation, scroll-spy, and hero parallax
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
      badgeEl.className = `lp-dl-pill ${cfg.badgeClass || 'is-emerald'}`;
      badgeEl.textContent = cfg.badge || 'Pratinjau Fitur';
      titleEl.textContent = cfg.title || 'Pratinjau EkoPuncak';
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
      const seasonLabel = (lbState && lbState.season && lbState.season.label) || getActiveSeasonMeta().label;
      return {
        badge: 'Live Klasemen · 7 Kasta Liga',
        badgeClass: 'is-emerald',
        title: 'Klasemen Live Top 10 & 7 Kasta Liga',
        html: `
          <div class="lp-lb-modal-status">
            <span class="lp-live-pill is-compact">
              <span class="lp-live-dot" aria-hidden="true"></span>
              <span>Live Klasemen Season</span>
            </span>
            <span class="t-xs fw-7 c-muted" id="lpModalSeasonLbl">${u.esc(seasonLabel)}</span>
          </div>
          <p class="lp-fp-intro">
            Data peringkat siswa diperbarui secara langsung berdasarkan <b>XP Musim</b> (khusus akun siswa, tanpa data pribadi).
          </p>
          <div class="lp-fp-tiers-grid" aria-label="7 Emblem Kasta Liga Resmi">
            ${LEAGUE_TIERS.map((t) => `
              <div class="lp-fp-tier${t.id === 'zenith' ? ' is-zenit' : ''}">
                <img src="${u.esc(t.icon)}" alt="${u.esc(t.name)}" width="34" height="34" loading="lazy" decoding="async" />
                <span>${u.esc(t.shortName)}</span>
                <small>${t.minXP === 0 ? '0 XP' : (t.minXP >= 40000 ? '40K+' : `${t.minXP / 1000}K`)}</small>
              </div>
            `).join('')}
          </div>
          <div class="stack-2 mt-3" id="lpModalLbList">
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
        seasonEl.textContent = lbState.season.label;
      }
      if (listEl) {
        listEl.innerHTML = renderLeagueModalListHtml(lbState);
        u.icons(listEl);
        attachAvatarPhotoFallbacks(listEl);
      }
    }

    const STATIC_PREVIEWS = {
      mountain: {
        badge: 'Pratinjau Read-Only · Naik Gunung',
        badgeClass: 'is-emerald',
        title: 'Peta Ekspedisi 27 Gunung & 109 Pos',
        html: `
          <p class="lp-fp-intro">
            Setiap gunung dibagi menjadi beberapa pos kuis Ekonomi 5 opsi (A–E) sesuai kelasmu. Selesaikan minimal skor <b>60%</b> untuk membuka pos berikutnya dan cetak rekor Speedrun!
          </p>
          <div class="lp-fp-mtn-list">
            <div class="lp-fp-mtn-item is-done">
              <img src="assets/mountain-pack/out/wycheproof.png" alt="Gunung Wycheproof" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 1 · Mount Wycheproof</div>
                <div class="t-xs fw-6 c-muted">Konsep Dasar Ekonomi &amp; Biaya Peluang · 3 Pos</div>
              </div>
              <span class="lp-dl-pill is-emerald">★★★ Tuntas</span>
            </div>
            <div class="lp-fp-mtn-item is-active">
              <img src="assets/mountain-pack/out/bromo.png" alt="Gunung Bromo" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 2 · Gunung Bromo</div>
                <div class="t-xs fw-6 c-muted">Permintaan, Penawaran &amp; Elastisitas · Pos 2/4</div>
              </div>
              <span class="lp-dl-pill is-indigo">Sedang Didaki</span>
            </div>
            <div class="lp-fp-mtn-item">
              <img src="assets/mountain-pack/out/everest.png" alt="Mount Everest" width="44" height="44" decoding="async" />
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">Level 10 · Mount Everest + Puncak Rahasia Mars</div>
                <div class="t-xs fw-6 c-muted">Kompilasi HOTS UTBK &amp; Siklus Akuntansi · 5 Pos</div>
              </div>
              <span class="lp-dl-pill is-soft">Tantangan Akhir</span>
            </div>
          </div>
          <div class="lp-fp-note">
            <i data-lucide="zap" class="ic-xs"></i>
            <span>Dilengkapi stopwatch Speedrun, hadiah XP Musim, dan pembukaan kosmetik avatar.</span>
          </div>
        `,
      },
      materials: {
        badge: 'Pratinjau Read-Only · Silabus & Materi',
        badgeClass: 'is-sky',
        title: 'Cuplikan Silabus, Buku Paket Resmi & Cheat Sheet',
        html: `
          <p class="lp-fp-intro">
            Materi disusun runtut mengikuti <b>Kurikulum Merdeka Kelas 10–12</b> lengkap dengan pembaca PDF buku paket Kemendikbudristek, video kurasi, dan ringkasan rumus cepat.
          </p>
          <div class="lp-fp-syllabus-list">
            <div class="lp-fp-syl-card">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="badge badge-sky">Kelas 10 · Mikro</span>
                <span class="t-xs fw-8 c-muted">PDF Resmi + Video</span>
              </div>
              <div class="fw-8 t-sm c-ink">Kelangkaan, Permintaan, Elastisitas &amp; Lembaga Keuangan</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk Cheat Sheet kurva keseimbangan pasar &amp; koefisien elastisitas.</div>
            </div>
            <div class="lp-fp-syl-card">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="badge badge-indigo">Kelas 11 · Makro</span>
                <span class="t-xs fw-8 c-muted">PDF Resmi + Video</span>
              </div>
              <div class="fw-8 t-sm c-ink">Pendapatan Nasional (PDB), Inflasi, APBN/APBD &amp; Kebijakan Moneter</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk rumus pendekatan pengeluaran, pendapatan, serta grafik inflasi BPS.</div>
            </div>
            <div class="lp-fp-syl-card">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span class="badge badge-emerald">Kelas 12 · Akuntansi</span>
                <span class="t-xs fw-8 c-muted">PDF Resmi + Video</span>
              </div>
              <div class="fw-8 t-sm c-ink">Persamaan Dasar, Jurnal Penyesuaian, Perusahaan Dagang &amp; Neraca Pembayaran</div>
              <div class="t-xs fw-6 c-sub mt-1">Termasuk panduan HPP, kertas kerja, dan lampiran review UTBK-SNBT.</div>
            </div>
          </div>
        `,
      },
      tutor: {
        badge: 'Pratinjau Read-Only · EkoTutor AI',
        badgeClass: 'is-indigo',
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
                <span class="lp-fp-who">EkoTutor AI · Mode Berpikir Mendalam</span>
              </div>
              <p><b>Langkah 1 — Hitung masa terpakai:</b> 1 Okt &rarr; 31 Des = <b>3 bulan</b>.</p>
              <p><b>Langkah 2 — Hitung nominal beban:</b> (3 / 12) &times; Rp12.000.000 = <b>Rp3.000.000</b>.</p>
              <div class="lp-fp-journal">
                <div><span>(D) Beban Sewa</span><b>Rp3.000.000</b></div>
                <div><span>(K) Sewa Dibayar di Muka</span><b>Rp3.000.000</b></div>
              </div>
            </div>
          </div>
          <div class="lp-fp-note">
            <i data-lucide="award" class="ic-xs"></i>
            <span>Tersedia pula Bank Soal HOTS dengan <b>Mode Latihan</b> (pembahasan langsung) dan <b>Mode Tryout</b> (timer + estimasi skor IRT).</span>
          </div>
        `,
      },
      accounting: {
        badge: 'Pratinjau Read-Only · Siklus Akuntansi',
        badgeClass: 'is-indigo',
        title: 'Latihan Jurnal Penyesuaian & Keseimbangan Debit–Kredit',
        html: `
          <p class="lp-fp-intro">
            Kuasai siklus akuntansi perusahaan jasa &amp; dagang Kelas 12 — mulai dari Persamaan Dasar Akuntansi, Jurnal Umum, Jurnal Penyesuaian, hingga Laporan Keuangan dan HPP.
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
            <i data-lucide="check-circle-2" class="ic-xs"></i>
            <span>Perlengkapan terpakai = Rp2.000.000 &minus; Rp500.000 = <b>Rp1.500.000</b>. Setiap soal akuntansi dilengkapi pemeriksaan keseimbangan Debit &amp; Kredit.</span>
          </div>
        `,
      },
      widget: {
        badge: 'Pratinjau Read-Only · Widget Android',
        badgeClass: 'is-emerald',
        title: 'Widget Layar Utama Android "Raka" (4 Ekspresi)',
        html: (() => {
          const dlCfg = window.EKOPUNCAK_DOWNLOADS || {};
          const androidVer = String(dlCfg.version || 'v1.5.0');
          const androidUrl = String(dlCfg.androidApkUrl || '');
          const androidFile = (androidUrl ? androidUrl.split('/').pop().split('?')[0] : '') || `EkoPuncak-${androidVer}.apk`;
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
            <i data-lucide="smartphone" class="ic-xs"></i>
            <span>Unduh <b>${u.esc(androidFile)}</b> di bagian Unduh App untuk mengaktifkan Soluna 3D, Widget Raka &amp; Live Voice EkoTutor AI di HP Android.</span>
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
      const summary = ch.subtitle || ch.summary || ch.sub || 'Materi inti Ekonomi SMA Kurikulum Merdeka beserta latihan HOTS dan PDF buku paket resmi.';
      const rawPoints = Array.isArray(ch.key_points)
        ? ch.key_points
        : (Array.isArray(ch.keypoints) ? ch.keypoints : (Array.isArray(ch.objectives) ? ch.objectives : []));
      const points = rawPoints.slice(0, 4);

      openWithContent({
        badge: `Pratinjau Silabus · Kelas ${ch.kelas}`,
        badgeClass: ch.kelas === 12 ? 'is-emerald' : (ch.kelas === 11 ? 'is-indigo' : 'is-sky'),
        title: ch.title || 'Detail Bab Ekonomi SMA',
        html: `
          <p class="lp-fp-intro">${u.esc(summary)}</p>
          <div class="lp-fp-meta-pills">
            <span class="lp-dl-pill is-emerald"><i data-lucide="play-circle" class="ic-xs"></i> ${vidCount} Video Kurasi</span>
            <span class="lp-dl-pill is-indigo"><i data-lucide="help-circle" class="ic-xs"></i> ${qCount} Soal HOTS (A–E)</span>
            <span class="lp-dl-pill is-slate"><i data-lucide="file-text" class="ic-xs"></i> PDF Buku Resmi &amp; Cheat Sheet</span>
          </div>
          ${points.length ? `
            <div class="lp-fp-points">
              <div class="fw-8 t-xs c-ink mb-2">Poin Penting dalam Bab Ini:</div>
              <ul>
                ${points.map((pt) => `<li>${u.esc(typeof pt === 'string' ? pt : (pt.title || pt.text || ''))}</li>`).join('')}
              </ul>
            </div>
          ` : `
            <div class="lp-fp-note">
              <i data-lucide="book-open" class="ic-xs"></i>
              <span>Daftar gratis untuk membaca PDF buku paket resmi bab ini, menonton video pembelajaran, dan berlatih soal HOTS bersama EkoTutor AI.</span>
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
    preloadMascotExpressions();

    const revealObserver = createScrollRevealObserver();
    initHeroCountUp();
    initScrollChoreography();
    let triggerLeaderboardFetch = () => {};
    const previewModal = initFeaturePreviewModal(
      () => liveLbState,
      (opts) => triggerLeaderboardFetch(opts)
    );

    /* Touch-friendly pause on Marquee */
    const marqueeEl = document.getElementById('lpMarqueeSection');
    if (marqueeEl) {
      marqueeEl.addEventListener('touchstart', () => marqueeEl.classList.add('is-paused'), { passive: true });
      marqueeEl.addEventListener('touchend', () => {
        setTimeout(() => marqueeEl.classList.remove('is-paused'), 1200);
      }, { passive: true });
    }

    // Hero Raka mascot & interactive 1-question HOTS demo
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
        let targetSrc = MASCOT_ASSETS.hero;
        if (state === 'correct') targetSrc = MASCOT_ASSETS.celebrate;
        else if (state === 'wrong') targetSrc = MASCOT_ASSETS.encourage;

        if (rakaImg.getAttribute('src') !== targetSrc && rakaImg.dataset.fallbackApplied !== '1') {
          rakaImg.setAttribute('src', targetSrc);
        }
        rakaImg.classList.remove('is-celebrate', 'is-shake');
        void rakaImg.offsetWidth;
        if (state === 'correct') {
          rakaImg.classList.add('is-celebrate');
        } else if (state === 'wrong') {
          rakaImg.classList.add('is-shake');
        }
      }
    }

    function spawnFloatingXp(anchorEl, text = '+50 XP') {
      if (!heroVisual || prefersReducedMotion()) return;
      const pill = document.createElement('span');
      pill.className = 'lp-xp-float-pill';
      pill.textContent = text;
      pill.setAttribute('aria-hidden', 'true');

      const hostRect = heroVisual.getBoundingClientRect();
      let leftPx = hostRect.width * 0.5;
      let topPx = 76;
      if (anchorEl && anchorEl.getBoundingClientRect) {
        const rect = anchorEl.getBoundingClientRect();
        leftPx = Math.max(54, Math.min(hostRect.width - 54, rect.left - hostRect.left + rect.width * 0.5));
        topPx = Math.max(24, rect.top - hostRect.top);
      }

      pill.style.left = `${Math.round(leftPx)}px`;
      pill.style.top = `${Math.round(topPx)}px`;
      heroVisual.appendChild(pill);

      setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 950);
    }

    function renderHeroHotsDemo(resetRaka = true) {
      if (!miniRoot) return;
      const item = HERO_HOTS_DEMO;
      const answered = demoAnswered;

      if (resetRaka) {
        updateRakaHeroState('idle', item.rakaIdle);
      }

      miniRoot.innerHTML = `
        <div class="lp-preview-head">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge badge-emerald"><i data-lucide="sparkles" class="ic-xs"></i> ${u.esc(item.badge)}</span>
            <span class="badge badge-sky">${u.esc(item.topic)}</span>
          </div>
          <span class="badge badge-gold lp-demo-xp-badge${answered && answered.ok ? ' is-earned' : ''}">
            <i data-lucide="zap" class="ic-xs"></i> +${item.xp} XP
          </span>
        </div>

        <div class="lp-mini-quiz">
          <p class="t-sm fw-8 c-ink leading-snug mb-3">${u.esc(item.q)}</p>
          <div id="lpMiniOpts" class="lp-demo-opts" role="group" aria-label="Pilihan jawaban soal HOTS">
            ${item.opts.map((opt, idx) => {
              let stateCls = '';
              let iconHtml = '';
              if (answered) {
                if (idx === item.a) {
                  stateCls = ' correct';
                  iconHtml = '<span class="lp-opt-check" aria-hidden="true"><i data-lucide="check-circle-2" class="ic-sm"></i></span>';
                } else if (idx === answered.pick && !answered.ok) {
                  stateCls = ' wrong';
                  iconHtml = '<span class="lp-opt-cross" aria-hidden="true"><i data-lucide="x-circle" class="ic-sm"></i></span>';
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
                  ${iconHtml}
                </button>
              `;
            }).join('')}
          </div>

          ${answered ? `
            <div class="lp-mini-feedback ${answered.ok ? 'is-ok' : 'is-hint'} mt-3" role="region" aria-label="Pembahasan soal HOTS">
              <div class="lp-demo-fb-head">
                <span class="fw-9 t-xs">
                  ${answered.ok
                    ? '✅ Jawaban Benar! Kamu meraih +50 XP'
                    : '💡 Belum Tepat — Jawaban yang benar adalah C (Elastis, Ed = 1,50)'}
                </span>
              </div>
              <div class="lp-demo-steps-title">Pembahasan Langkah demi Langkah:</div>
              <ol class="lp-demo-steps">
                ${item.steps.map((st) => `<li>${u.esc(st)}</li>`).join('')}
              </ol>
              <div class="lp-demo-actions">
                <button type="button" class="btn btn-secondary btn-xs" id="lpDemoRetryBtn">
                  <i data-lucide="rotate-ccw" class="ic-xs"></i> Coba Ulang
                </button>
                <a href="login.html?mode=register" class="btn btn-primary btn-xs lp-demo-save-cta">
                  <span>Simpan Progres &amp; Mulai Gunung 1</span>
                  <i data-lucide="arrow-right" class="ic-xs"></i>
                </a>
              </div>
            </div>
          ` : `
            <div class="lp-demo-hint-foot">
              <i data-lucide="mouse-pointer-click" class="ic-xs"></i>
              <span>Pilih opsi A–E untuk lihat reaksi Raka &amp; pembahasan instan</span>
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
            spawnFloatingXp(btn, `+${item.xp} XP`);
          } else {
            updateRakaHeroState('wrong', item.rakaEncourage);
          }

          renderHeroHotsDemo(false);
        });
      });

      const retryBtn = miniRoot.querySelector('#lpDemoRetryBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          demoAnswered = null;
          renderHeroHotsDemo(true);
        });
      }
    }

    // Curriculum explorer tabs (Kelas 10–12) & syllabus preview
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
                <button type="button" class="btn btn-secondary btn-sm w-full lp-curr-btn" data-chapter-preview="${idx}">
                  <i data-lucide="eye" class="ic-xs"></i><span>Pratinjau Silabus Bab</span>
                </button>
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

      currRoot.querySelectorAll('[data-chapter-preview]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-chapter-preview'));
          const ch = visibleChapters[idx];
          if (ch) previewModal.openChapter(ch, btn);
        });
      });

      currRoot.querySelector('#lpCurrExpandBtn')?.addEventListener('click', () => {
        const nextExpanded = !expandedGrades[activeGradeTab];
        expandedGrades[activeGradeTab] = nextExpanded;
        renderCurriculumExplorer({ fromExpand: nextExpanded, fromTabSwitch: !nextExpanded });
      });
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
            seasonXp = Math.min(xpTotal, 14999);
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

      const seasonLabel = (liveLbState.season && liveLbState.season.label) || getActiveSeasonMeta().label;
      const topRows = liveLbState.rows.slice(0, 3);

      const headerBar = `
        <div class="lp-lb-live-bar">
          <div class="flex items-center gap-2 min-w-0">
            <span class="lp-live-dot" aria-hidden="true"></span>
            <span class="fw-8 t-xs c-ink truncate">${u.esc(seasonLabel)}</span>
          </div>
          <button type="button" class="lp-lb-refresh-btn" id="lpLbRefreshBtn" title="Perbarui klasemen live">
            <i data-lucide="refresh-cw" class="ic-xs"></i>
            <span>Live</span>
          </button>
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
            setStatus('error', (data && data.error) || 'Gagal mengirim laporan. Kamu juga dapat mengirim langsung ke papertusin56@gmail.com.');
          }
        } catch (err) {
          setStatus('error', 'Koneksi terputus saat mengirim laporan. Silakan coba lagi atau kirim email ke papertusin56@gmail.com.');
        } finally {
          sending = false;
          if (submitBtn) submitBtn.disabled = false;
          if (submitTxt) submitTxt.textContent = 'Kirim Laporan';
        }
      });
    }

    initReportModal();
    renderHeroHotsDemo(true);
    renderCurriculumExplorer();
    fetchLiveLeaderboard({ force: true });
    u.icons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLandingPage);
  } else {
    initLandingPage();
  }
})();
