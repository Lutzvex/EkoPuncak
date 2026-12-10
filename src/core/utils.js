// Core utilities (DOM, format, modal, toast, quiz)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = {};

  // DOM
  u.$ = (s, r = document) => r.querySelector(s);
  u.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  u.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  u.escapeHtml = u.esc;
  /**
   * Sanitasi URL agar tidak pernah mengeksekusi skema berbahaya (javascript:, vbscript:, data:text/html, data:image/svg+xml).
   * Hanya mengizinkan https://, http://, path relatif aman, serta (opsional) data:image/(jpeg|jpg|png|webp) atau data:application/pdf.
   */
  u.safeUrl = (rawUrl, { allowDataImage = false, allowDataPdf = false } = {}) => {
    const cleaned = String(rawUrl ?? '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!cleaned) return '';
    if (/^(?:\.\.?\/|\/(?!\/)|assets\/)/i.test(cleaned)) {
      return cleaned;
    }
    if (allowDataImage && /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(cleaned)) {
      return cleaned;
    }
    if (allowDataPdf && /^data:application\/pdf;base64,[A-Za-z0-9+/=\s]+$/i.test(cleaned)) {
      return cleaned;
    }
    if (/^https?:\/\//i.test(cleaned)) {
      try {
        const parsed = new URL(cleaned);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
      } catch (e) {
        return '';
      }
    }
    return '';
  };
  u.icons = (root = document) => {
    try {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      } else {
        u.$$('i[data-lucide]', root).forEach((el) => el.classList.add('ic-fallback'));
      }
    } catch (e) {
      u.$$('i[data-lucide]', root).forEach((el) => el.classList.add('ic-fallback'));
    }
  };
  u.on = (root, evt, sel, fn) => root.addEventListener(evt, (e) => {
    const t = e.target.closest(sel);
    if (t && root.contains(t)) fn(e, t);
  });

  // Math / animation
  u.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  u.lerp = (a, b, t) => a + (b - a) * t;
  u.ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  u.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  u.back = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  u.lin = (t, a, b) => u.clamp((t - a) / (b - a), 0, 1);
  u.seg = (t, a, b) => u.ease(u.lin(t, a, b));
  u.shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  u.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  u.rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  u.hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

  // Format
  u.rupiah = (n) => (n < 0 ? '-Rp' : 'Rp') + Math.abs(Math.round(n)).toLocaleString('id-ID');
  u.num = (n, d = 2) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
  u.pad = (n, l = 2) => String(Math.floor(n)).padStart(l, '0');
  u.fmtStopwatch = (ms) => {
    ms = Math.max(0, ms);
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000), cs = Math.floor((ms % 1000) / 10);
    return `${u.pad(m)}:${u.pad(s)}.${u.pad(cs)}`;
  };
  u.fmtSec = (sec) => {
    if (sec == null || !isFinite(sec)) return '—';
    sec = Math.max(0, Math.round(sec));
    return `${u.pad(sec / 60)}:${u.pad(sec % 60)}`;
  };
  u.fmtCountdown = (ms) => {
    ms = Math.max(0, ms);
    const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
    return (d ? `${d}h ` : '') + `${u.pad(h)}:${u.pad(m)}:${u.pad(s)}`;
  };
  u.nextMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d; };
  u.nextMonday = () => { const d = new Date(); const add = ((8 - d.getDay()) % 7) || 7; d.setDate(d.getDate() + add); d.setHours(0, 0, 0, 0); return d; };
  u.today = () => {
    if (EK.progressEngine && typeof EK.progressEngine.getWibToday === 'function') {
      return EK.progressEngine.getWibToday();
    }
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Jakarta',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(new Date());
        const y = parts.find((p) => p.type === 'year')?.value;
        const m = parts.find((p) => p.type === 'month')?.value;
        const d = parts.find((p) => p.type === 'day')?.value;
        if (y && m && d) return `${y}-${m}-${d}`;
      }
    } catch (e) {}
    return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  };
  u.initials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  const PALETTES = ['#10B981', '#0EA5E9', '#6366F1', '#F59E0B', '#F97316', '#8B5CF6', '#EC4899', '#14B8A6'];
  u.AVATAR_CHARACTERS = ['🧗', '🦊', '🦅', '🦁', '🚀', '⛰️', '💎', '🎓', '📈', '🦉', '🐯', '⚡'];
  u.AVATAR_GRADIENTS = [
    { id: 'emerald', label: 'Zamrud', bg: 'linear-gradient(135deg, #10B981, #047857)' },
    { id: 'sky', label: 'Biru Langit', bg: 'linear-gradient(135deg, #0EA5E9, #0369A1)' },
    { id: 'indigo', label: 'Indigo', bg: 'linear-gradient(135deg, #6366F1, #4338CA)' },
    { id: 'amber', label: 'Emas Senja', bg: 'linear-gradient(135deg, #F59E0B, #B45309)' },
    { id: 'rose', label: 'Merah Mawar', bg: 'linear-gradient(135deg, #EC4899, #BE185D)' },
    { id: 'violet', label: 'Ungu Puncak', bg: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' },
    { id: 'teal', label: 'Toska', bg: 'linear-gradient(135deg, #14B8A6, #0F766E)' },
    { id: 'slate', label: 'Arang', bg: 'linear-gradient(135deg, #475569, #1E293B)' },
  ];

  u.avatarGrad = (name) => PALETTES[u.hash(name || 'EP') % PALETTES.length];
  u.grad = (name) => {
    const c = PALETTES[u.hash(name) % PALETTES.length];
    return `background:${c}`;
  };

  const AVATAR_SIZES = { xs: 28, sm: 34, md: 40, lg: 54, xl: 68 };

  /**
   * Render avatar pengguna secara konsisten di Sidebar, Pengaturan, Leaderboard, Room, & Tutor.
   * Mendukung: foto upload Base64 (`avatar_image`/`avatarImage`), karakter/emoji + gradien, dan inisial + warna kustom.
   */
  u.renderUserAvatar = (userOrName, sizeClass = 'md', extra = '') => {
    if (EK.avatarStudio && typeof EK.avatarStudio.renderUserAvatar === 'function') {
      return EK.avatarStudio.renderUserAvatar(userOrName, sizeClass, extra);
    }

    const activeUser = EK.store && EK.store.get ? EK.store.get().user : null;
    let userObj = null;
    if (userOrName && typeof userOrName === 'object') {
      userObj = userOrName;
    } else if (typeof userOrName === 'string') {
      userObj = (activeUser && activeUser.name && userOrName === activeUser.name)
        ? activeUser
        : { name: userOrName };
    } else {
      userObj = activeUser || { name: 'Pendaki Baru' };
    }

    const px = typeof sizeClass === 'number'
      ? sizeClass
      : (AVATAR_SIZES[sizeClass] || parseInt(sizeClass, 10) || 40);
    const sizeCls = typeof sizeClass === 'string' && AVATAR_SIZES[sizeClass] ? `avatar-${sizeClass}` : '';
    const displayName = userObj.name || 'Pendaki';
    const cfg = userObj.avatarConfig || {};
    const imgSrc = cfg.uploadDataUrl || userObj.avatarImage || userObj.avatar_image || '';
    const avatarType = cfg.type || userObj.avatarType || (imgSrc ? 'upload' : 'initial');
    const bgStyle = cfg.initialColor || userObj.avatarColor || u.avatarGrad(displayName);
    const extraCls = [sizeCls, extra].filter(Boolean).join(' ');

    const safeImgSrc = imgSrc ? u.safeUrl(imgSrc, { allowDataImage: true }) : '';
    if ((avatarType === 'upload' || avatarType === 'image') && safeImgSrc) {
      return `<div class="avatar avatar-photo ${extraCls}" style="width:${px}px;height:${px}px;padding:0;overflow:hidden;background:#F1F5F9"><img src="${u.esc(safeImgSrc)}" alt="${u.esc(displayName)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:999px" /></div>`;
    }

    if (avatarType === 'character' && userObj.avatarEmoji) {
      return `<div class="avatar avatar-char ${extraCls}" style="background:${u.esc(bgStyle)};width:${px}px;height:${px}px;font-size:${Math.round(px * 0.52)}px;line-height:1">${u.esc(userObj.avatarEmoji)}</div>`;
    }

    const ini = (cfg.initials || userObj.avatarInitials || u.initials(displayName) || 'PB').toUpperCase().slice(0, 2);
    return `<div class="avatar ${extraCls}" style="background:${u.esc(bgStyle)};width:${px}px;height:${px}px;font-size:${Math.round(px * 0.38)}px">${u.esc(ini)}</div>`;
  };

  window.renderUserAvatar = u.renderUserAvatar;

  u.avatar = (nameOrUser, size = 38, extra = '') => u.renderUserAvatar(nameOrUser, size, extra);
  u.greeting = () => {
    const h = new Date().getHours();
    const key = h < 11 ? 'greeting.morning' : h < 15 ? 'greeting.afternoon' : h < 18 ? 'greeting.evening' : 'greeting.night';
    const fb = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    if (EK.t) {
      const val = EK.t(key);
      if (val && val !== key) return val;
    }
    return fb;
  };
  u.gradeClass = (kelas) => (kelas === 10 ? 'g10' : kelas === 11 ? 'g11' : 'g12');
  u.gradeBadge = (kelas) => (Number(kelas) === 10 ? 'badge-sky' : Number(kelas) === 11 ? 'badge-indigo' : 'badge-emerald');
  u.gradeLabel = (kelas) => (kelas === 10 ? 'Kelas 10 · Mikro' : kelas === 11 ? 'Kelas 11 · Makro' : 'Kelas 12 · Akuntansi');

  // Global 1s ticker
  const tickers = new Set();
  setInterval(() => tickers.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }), 1000);
  u.onTick = (fn) => { tickers.add(fn); return () => tickers.delete(fn); };
  u.refreshCountdowns = () => {
    u.$$('[data-countdown]').forEach((el) => {
      const k = el.dataset.countdown;
      const target = k === 'daily' ? u.nextMidnight() : k === 'weekly' ? u.nextMonday() : new Date(+k);
      el.textContent = u.fmtCountdown(target - Date.now());
    });
  };
  u.onTick(u.refreshCountdowns);

  // Toasts (Vibrant Light)
  const TOAST = {
    success: ['circle-check', 't-green'],
    xp: ['zap', 't-gold'],
    error: ['circle-x', 't-red'],
    info: ['info', 't-sky'],
    badge: ['award', 't-violet'],
    level: ['crown', 't-gold'],
  };
  u.toast = (title, opts = {}) => {
    const [icon, tint] = TOAST[opts.type || 'success'] || TOAST.success;
    const root = u.$('#toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${tint}`;
    const safeIcon = /^[a-z0-9-]+$/i.test(String(opts.icon || '')) ? String(opts.icon) : icon;
    el.innerHTML = `
      <div class="ic-box solid"><i data-lucide="${safeIcon}"></i></div>
      <div class="min-w-0 flex-1">
        <div class="t-sm fw-8 c-ink">${u.esc(title)}</div>
        ${opts.sub ? `<div class="t-xs fw-6 c-muted mt-1">${u.esc(opts.sub)}</div>` : ''}
      </div>`;
    root.appendChild(el);
    u.icons(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, opts.duration || 3200);
  };

  u.floatXP = (anchor, text) => {
    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    if (anchor && anchor.getBoundingClientRect) {
      const r = anchor.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top;
    } else if (anchor && anchor.x != null) {
      x = anchor.x;
      y = anchor.y;
    }
    const el = document.createElement('div');
    el.className = 'float-xp';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  };

  // Modal (Event Delegation stabil untuk [data-close], [data-close-modal], Backdrop & Escape)
  function syncModalBodyScrollLock() {
    try {
      if (!document || !document.body) return;
      const openModals = u.$$('#modalRoot .modal-wrap').filter(
        (el) => !(el.classList && el.classList.contains('closing'))
      );
      if (openModals.length > 0) {
        if (!document.body.classList || !document.body.classList.contains('modal-open')) {
          if (document.body.dataset) {
            document.body.dataset.prevOverflow = (document.body.style && document.body.style.overflow) || '';
          }
          if (document.body.classList) document.body.classList.add('modal-open');
          if (document.body.style) document.body.style.overflow = 'hidden';
        }
      } else {
        if (document.body.classList) document.body.classList.remove('modal-open');
        if (document.body.style) {
          const prev = (document.body.dataset && document.body.dataset.prevOverflow) || '';
          document.body.style.overflow = prev;
        }
        if (document.body.dataset) delete document.body.dataset.prevOverflow;
      }
    } catch (e) {}
  }

  u.modal = ({ html, size = 'md', dismissible = true, onClose, id, wrapClass = '', modalClass = '' } = {}) => {
    const sizeMap = { 'max-w-md': 'sm', 'max-w-lg': 'md', 'max-w-xl': 'lg', 'max-w-2xl': 'xl' };
    const sz = sizeMap[size] || size || 'md';
    const wrap = document.createElement('div');
    wrap.className = ['modal-wrap', wrapClass].filter(Boolean).join(' ');
    if (id) wrap.id = id;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    const modalCls = ['modal', sz, modalClass].filter(Boolean).join(' ');
    wrap.innerHTML = `<div class="${modalCls}"></div>`;
    const el = wrap.firstElementChild;
    u.$('#modalRoot').appendChild(wrap);
    syncModalBodyScrollLock();
    let closed = false;
    const onKey = (e) => {
      if (e.key === 'Escape' && dismissible) {
        e.preventDefault();
        api.close();
      }
    };
    const api = {
      el, wrap,
      setHTML(h) {
        el.innerHTML = h;
        u.icons(el);
        if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
          EK.i18n.applyDom(el);
        }
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom(el);
        }
      },
      close() {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey);
        wrap.classList.add('closing');
        syncModalBodyScrollLock();
        try { onClose && onClose(); } catch (e) {}
        setTimeout(() => {
          wrap.remove();
          syncModalBodyScrollLock();
        }, 180);
      },
    };
    /* Event delegation stabil: bekerja bahkan jika isi modal dirender ulang via innerHTML */
    wrap.addEventListener('click', (e) => {
      const closeBtn = e.target && e.target.closest ? e.target.closest('[data-close], [data-close-modal]') : null;
      if (closeBtn) {
        e.preventDefault();
        e.stopPropagation();
        api.close();
        return;
      }
      if (dismissible && e.target === wrap) {
        api.close();
      }
    });
    wrap.addEventListener('mousedown', (e) => {
      if (dismissible && e.target === wrap) api.close();
    });
    document.addEventListener('keydown', onKey);
    api.setHTML(html || '');
    return api;
  };
  u.openModal = (html, opts = {}) => u.modal({ html, size: opts.wide ? 'lg' : opts.size || 'md', dismissible: opts.dismissible !== false, onClose: opts.onClose });

  // Confetti
  u.confetti = (count = 150) => {
    const cv = u.$('#confetti');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    const colors = ['#10B981', '#F59E0B', '#0EA5E9', '#6366F1', '#F97316', '#EC4899'];
    const ps = Array.from({ length: count }, () => ({
      x: cv.width / 2 + (Math.random() - 0.5) * 220,
      y: cv.height * 0.35,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 15 - 4,
      g: 0.38 + Math.random() * 0.2,
      s: 6 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: u.pick(colors),
    }));
    const start = performance.now();
    const frame = (now) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach((p) => {
        p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (now - start < 3400) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    };
    requestAnimationFrame(frame);
  };

  // Mini markdown (chat + reading — XSS-safe)
  const normalizeMdSpaces = (val) =>
    String(val ?? '')
      .replace(/\r\n?/g, '\n')
      // Normalisasi spasi Unicode sempit (NNBSP \u202F, NBSP \u00A0, dsb.) ke spasi ASCII biasa
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
      .replace(/\u2011/g, '-')
      .replace(/[\u200B-\u200D\uFEFF]/g, '');

  const SUB_DIGITS = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  const SUP_DIGITS = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

  const cleanLatexLine = (val) => {
    let out = String(val ?? '');
    if (!out.includes('\\') && !out.includes('&=') && !/[_^]/.test(out)) return out;
    out = out
      .replace(/\\begin\{(?:aligned|align\*?|equation\*?|gather\*?|cases)\}/gi, '')
      .replace(/\\end\{(?:aligned|align\*?|equation\*?|gather\*?|cases)\}/gi, '')
      .replace(/\\left\b/g, '')
      .replace(/\\right\b/g, '')
      .replace(/\\\[/g, '')
      .replace(/\\\]/g, '')
      .replace(/\\\(/g, '')
      .replace(/\\\)/g, '');
    for (let k = 0; k < 3; k++) {
      out = out
        .replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|boldsymbol|mathit)\{([^{}]*)\}/g, '$1')
        .replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }
    return out
      .replace(/&=/g, ' = ')
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '×')
      .replace(/\\div\b/g, '÷')
      .replace(/\\pm\b/g, '±')
      .replace(/\\(?:leq|le)\b/g, '≤')
      .replace(/\\(?:geq|ge)\b/g, '≥')
      .replace(/\\(?:neq|ne)\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\checkmark\b/g, '✓')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\%/g, '%')
      .replace(/\\\$/g, '$')
      .replace(/\\(?:q?quad|,|;|:|!)/g, ' ')
      .replace(/\\\\\s*$/g, '')
      .replace(/\s*\\\\\s*/g, ' — ')
      .replace(/([A-Za-z])_\{(\d+)\}/g, (_, base, d) => base + d.replace(/\d/g, (c) => SUB_DIGITS[c] || c))
      .replace(/([A-Za-z])_(\d)\b/g, (_, base, d) => base + (SUB_DIGITS[d] || d))
      .replace(/([A-Za-z])_\{([A-Za-z0-9]+)\}/g, '$1_$2')
      .replace(/\^\{(\d+)\}/g, (_, d) => d.replace(/\d/g, (c) => SUP_DIGITS[c] || c))
      .replace(/\^(\d)\b/g, (_, d) => SUP_DIGITS[d] || d);
  };

  // XSS-safe KaTeX math renderer (trust: false disables \href/\htmlClass/raw HTML injection)
  u.renderMath = (rawTex, displayMode = false) => {
    const expr = String(rawTex ?? '').trim();
    if (!expr) return '';
    const isDisplay = Boolean(displayMode);
    const katexApi = typeof window !== 'undefined' && window.katex && typeof window.katex.renderToString === 'function'
      ? window.katex
      : null;
    if (katexApi) {
      try {
        const rendered = katexApi.renderToString(expr, {
          displayMode: isDisplay,
          throwOnError: false,
          strict: false,
          trust: false,
          maxSize: 500,
          maxExpand: 300,
        });
        return isDisplay
          ? `<div class="md-math-block" data-no-translate="true">${rendered}</div>`
          : `<span class="md-math-inline" data-no-translate="true">${rendered}</span>`;
      } catch (e) { /* fallback to escaped unicode */ }
    }
    const safeText = u.esc(cleanLatexLine(expr));
    return isDisplay
      ? `<div class="md-math-block md-math-fallback" data-no-translate="true">${safeText}</div>`
      : `<span class="md-math-inline md-math-fallback" data-no-translate="true">${safeText}</span>`;
  };

  const looksLikeCurrencyInner = (inner) => {
    const t = String(inner || '').trim();
    if (!t) return true;
    // Contoh: "$100 hingga $200" atau "$50,000 dan $60,000" -> diawali angka + teks biasa tanpa operator LaTeX
    if (/^\d[\d.,]*\s+[A-Za-z]{2,}/.test(t) && !/[\\=^_{}]/.test(t)) return true;
    // Contoh: "$100" diikuti kata mata uang
    if (/^\d[\d.,]*(?:\s*(?:juta|ribu|miliar|triliun|USD|SGD|AUD|EUR|per\b|sampai\b|hingga\b|dan\b|atau\b))/i.test(t) && !/[\\=^_{}]/.test(t)) return true;
    return false;
  };

  const extractInlineMathAndCode = (src) => {
    const str = String(src ?? '');
    const slots = [];
    const pushSlot = (html) => {
      const idx = slots.length;
      slots.push(html);
      return `EKSLOT${idx}XTOKEN`;
    };

    let out = '';
    let i = 0;
    const len = str.length;
    while (i < len) {
      const ch = str[i];

      // 1. Inline code `...` — jangan sentuh delimiter LaTeX di dalamnya
      if (ch === '`') {
        const end = str.indexOf('`', i + 1);
        if (end > i + 1) {
          out += pushSlot(`<code>${u.esc(str.slice(i + 1, end))}</code>`);
          i = end + 1;
          continue;
        }
      }

      // 2. Escaped dollar \$ -> biarkan sebagai karakter $ biasa
      if (ch === '\\' && str[i + 1] === '$') {
        out += '$';
        i += 2;
        continue;
      }

      // 3. Inline LaTeX \( ... \)
      if (ch === '\\' && str[i + 1] === '(') {
        const end = str.indexOf('\\)', i + 2);
        if (end > i + 2) {
          const inner = str.slice(i + 2, end);
          if (inner.trim()) {
            out += pushSlot(u.renderMath(inner, false));
            i = end + 2;
            continue;
          }
        }
      }

      // 4. Display LaTeX \[ ... \] (inline occurrence)
      if (ch === '\\' && str[i + 1] === '[') {
        const end = str.indexOf('\\]', i + 2);
        if (end > i + 2) {
          const inner = str.slice(i + 2, end);
          if (inner.trim()) {
            out += pushSlot(u.renderMath(inner, true));
            i = end + 2;
            continue;
          }
        }
      }

      // 5. Display LaTeX $$ ... $$ (same-line)
      if (ch === '$' && str[i + 1] === '$') {
        const end = str.indexOf('$$', i + 2);
        if (end > i + 2) {
          const inner = str.slice(i + 2, end);
          if (inner.trim()) {
            out += pushSlot(u.renderMath(inner, true));
            i = end + 2;
            continue;
          }
        }
      }

      // 6. Inline LaTeX $ ... $ (ketat: lindungi mata uang seperti Rp10.000, $100, US$50, $50 hingga $100)
      if (ch === '$' && str[i + 1] !== '$') {
        const prevCh = i > 0 ? str[i - 1] : '';
        const nextCh = i + 1 < len ? str[i + 1] : '';
        const isCurrencyPrefix = /[A-Za-z0-9]/.test(prevCh);
        if (!isCurrencyPrefix && nextCh && !/\s/.test(nextCh)) {
          let j = i + 1;
          let found = -1;
          while (j < len) {
            if (str[j] === '\\' && j + 1 < len) {
              j += 2;
              continue;
            }
            if (str[j] === '$') {
              if (str[j + 1] === '$') break;
              const beforeClose = str[j - 1];
              const afterClose = j + 1 < len ? str[j + 1] : '';
              if (!/\s/.test(beforeClose) && !/\d/.test(afterClose)) {
                found = j;
              }
              break;
            }
            j += 1;
          }
          if (found > i + 1) {
            const inner = str.slice(i + 1, found);
            if (!looksLikeCurrencyInner(inner)) {
              out += pushSlot(u.renderMath(inner, false));
              i = found + 1;
              continue;
            }
          }
        }
      }

      out += ch;
      i += 1;
    }

    return { text: out, slots };
  };

  const inline = (s, { allowSafeBr = false } = {}) => {
    const normalized = normalizeMdSpaces(s);
    const { text: tokenized, slots } = extractInlineMathAndCode(normalized);
    const escaped = u.esc(tokenized);
    let html = escaped
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, rawHref) => {
        /* Unescape only &amp; inside query string before validating strict http/https scheme */
        const decodedHref = String(rawHref || '').replace(/&amp;/g, '&');
        const safeHref = u.safeUrl(decodedHref);
        if (!safeHref) return label;
        return `<a href="${u.esc(safeHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      })
      .replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^\w*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
    if (allowSafeBr) {
      // Hanya ubah tag <br> / <br/> murni tanpa atribut (tetap 100% kebal XSS)
      html = html.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    }
    if (slots.length) {
      html = html.replace(/EKSLOT(\d+)XTOKEN/g, (_, idx) => slots[Number(idx)] || '');
    }
    return html;
  };

  u.md = (src) => {
    const rawLines = normalizeMdSpaces(src).split('\n');
    const out = [];
    let i = 0;
    const isUnordered = (line) => /^\s*(?:[-•]|\*(?!\*))\s+/.test(line);
    const stripUnordered = (line) => line.replace(/^\s*(?:[-•]|\*(?!\*))\s+/, '');
    const matchOrdered = (line) => line.match(/^\s*(\d+)[.)]\s+(.*)$/);

    while (i < rawLines.length) {
      const l = rawLines[i];
      const trimmed = l.trim();
      if (trimmed.startsWith('```')) {
        const buf = []; i++;
        while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) buf.push(rawLines[i++]);
        i++; out.push(`<div class="formula-block">${u.esc(buf.join('\n'))}</div>`); continue;
      }
      // Block math: $$ ... $$ (single-line atau multi-line)
      if (trimmed.startsWith('$$')) {
        const restAfterOpen = trimmed.slice(2);
        const closeSameLine = restAfterOpen.lastIndexOf('$$');
        if (closeSameLine >= 0 && restAfterOpen.slice(closeSameLine + 2).trim() === '') {
          const expr = restAfterOpen.slice(0, closeSameLine).trim();
          if (expr) out.push(u.renderMath(expr, true));
          i++;
          continue;
        }
        if (restAfterOpen.trim() === '' || closeSameLine < 0) {
          const buf = [];
          if (restAfterOpen.trim()) buf.push(restAfterOpen);
          let j = i + 1;
          let closed = false;
          while (j < rawLines.length) {
            const cur = rawLines[j];
            const cIdx = cur.indexOf('$$');
            if (cIdx >= 0) {
              const beforeClose = cur.slice(0, cIdx);
              if (beforeClose.trim()) buf.push(beforeClose);
              closed = true;
              j++;
              break;
            }
            buf.push(cur);
            j++;
          }
          if (closed) {
            const expr = buf.join('\n').trim();
            if (expr) out.push(u.renderMath(expr, true));
            i = j;
            continue;
          }
        }
      }
      // Block math: \[ ... \] (single-line atau multi-line)
      if (trimmed.startsWith('\\[')) {
        const restAfterOpen = trimmed.slice(2);
        const closeSameLine = restAfterOpen.lastIndexOf('\\]');
        if (closeSameLine >= 0 && restAfterOpen.slice(closeSameLine + 2).trim() === '') {
          const expr = restAfterOpen.slice(0, closeSameLine).trim();
          if (expr) out.push(u.renderMath(expr, true));
          i++;
          continue;
        }
        const buf = [];
        if (restAfterOpen.trim()) buf.push(restAfterOpen);
        let j = i + 1;
        let closed = false;
        while (j < rawLines.length) {
          const cur = rawLines[j];
          const cIdx = cur.indexOf('\\]');
          if (cIdx >= 0) {
            const beforeClose = cur.slice(0, cIdx);
            if (beforeClose.trim()) buf.push(beforeClose);
            closed = true;
            j++;
            break;
          }
          buf.push(cur);
          j++;
        }
        if (closed) {
          const expr = buf.join('\n').trim();
          if (expr) out.push(u.renderMath(expr, true));
          i = j;
          continue;
        }
      }
      if (/^\s*\|/.test(l)) {
        const rows = []; while (i < rawLines.length && /^\s*\|/.test(rawLines[i])) rows.push(rawLines[i++]);
        const cells = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const body = rows.filter((r) => !/^[\s|:-]+$/.test(r));
        const [head, ...rest] = body;
        if (head) {
          out.push(
            `<div class="md-table-wrap"><table><thead><tr>${cells(head)
              .map((c) => `<th>${inline(c, { allowSafeBr: true })}</th>`)
              .join('')}</tr></thead><tbody>${rest
              .map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c, { allowSafeBr: true })}</td>`).join('')}</tr>`)
              .join('')}</tbody></table></div>`
          );
        }
        continue;
      }
      if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(l)) {
        out.push('<hr class="md-hr" />');
        i++;
        continue;
      }
      if (isUnordered(l)) {
        const items = [];
        while (i < rawLines.length && isUnordered(rawLines[i])) {
          items.push(stripUnordered(rawLines[i++]));
        }
        out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`);
        continue;
      }
      if (matchOrdered(l)) {
        const items = [];
        while (i < rawLines.length && matchOrdered(rawLines[i])) {
          const m = matchOrdered(rawLines[i++]);
          const num = Number(m[1]) || items.length + 1;
          const bodyParts = [m[2]];
          const subBullets = [];
          // Serap sub-bullet atau baris lanjutan terindentasi di bawah item bernomor yang sama
          while (i < rawLines.length) {
            const nxt = rawLines[i];
            if (!nxt.trim() || matchOrdered(nxt) || /^\s*\|/.test(nxt) || /^#{1,6}\s+/.test(nxt) || nxt.trim().startsWith('```')) {
              break;
            }
            if (/^\s{2,}(?:[-•]|\*(?!\*))\s+/.test(nxt)) {
              subBullets.push(stripUnordered(nxt));
              i++;
            } else if (/^\s{2,}\S/.test(nxt)) {
              bodyParts.push(nxt.trim());
              i++;
            } else {
              break;
            }
          }
          items.push({ num, text: bodyParts.join(' '), subBullets });
        }
        const firstNum = items[0] ? items[0].num : 1;
        const startAttr = firstNum > 1 ? ` start="${firstNum}"` : '';
        out.push(
          `<ol${startAttr}>${items
            .map((it) => {
              const subHtml = it.subBullets.length
                ? `<ul>${it.subBullets.map((sb) => `<li>${inline(sb)}</li>`).join('')}</ul>`
                : '';
              return `<li value="${it.num}">${inline(it.text)}${subHtml}</li>`;
            })
            .join('')}</ol>`
        );
        continue;
      }
      if (/^#{1,6}\s+/.test(l)) {
        out.push(`<h4>${inline(l.replace(/^#{1,6}\s+/, ''))}</h4>`);
        i++;
        continue;
      }
      if (!l.trim()) { i++; continue; }
      out.push(`<p>${inline(l)}</p>`);
      i++;
    }
    return `<div class="md">${out.join('')}</div>`;
  };

  // 5-Option Quiz Preparer (A-E)
  const EXTRA_DISTRACTORS = [
    'Tidak mengalami perubahan baik dalam jangka pendek maupun panjang',
    'Ditentukan sepenuhnya oleh mekanisme kuota impor luar negeri',
    'Hanya berlaku apabila tingkat inflasi berada tepat di titik nol persen',
    'Menyebabkan kurva bergeser sejajar tanpa mengubah titik keseimbangan',
    'Bergantung pada penetapan tarif pajak progresif rumah tangga',
  ];

  u.ensureFiveOpts = (q) => {
    const baseOpts = [...(q.opts || [])];
    let idx = u.hash(q.q || '');
    while (baseOpts.length < 5) {
      const cand = EXTRA_DISTRACTORS[idx % EXTRA_DISTRACTORS.length];
      if (!baseOpts.includes(cand)) baseOpts.push(cand);
      else baseOpts.push(`Semua pernyataan di atas belum tepat (${baseOpts.length + 1})`);
      idx++;
    }
    return { ...q, opts: baseOpts.slice(0, 5) };
  };

  u.prepQ = (rawQ) => {
    const q = u.ensureFiveOpts(rawQ);
    if (q.fixed) return { ...q };
    const order = u.shuffle(q.opts.map((_, i) => i));
    return { ...q, opts: order.map((i) => q.opts[i]), a: order.indexOf(q.a) };
  };

  u.expSteps = (exp, correctOpt) => {
    const parts = String(exp || '')
      .split(/(?<=[.!?])\s+|→/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length <= 1) {
      return [
        `Identifikasi konsep utama pada soal dan data yang diketahui.`,
        exp || `Evaluasi hubungan antarvariabel ekonomi sesuai teori.`,
        `Kesimpulan jawaban yang tepat adalah: <b>${u.esc(correctOpt)}</b>.`,
      ];
    }
    return parts;
  };

  // Sequential Quiz Runner (GO Expert x Duolingo 3D)
  u.quiz = (el, questions, opts = {}) => {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const lc = (txt, id) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, id || null) : txt);
    const showOrig = Boolean(opts.showOriginal);
    const ct = EK.contentTranslator;
    const trAttr = (txt, extra = {}) => (!showOrig && ct && typeof ct.trAttrs === 'function' ? ct.trAttrs(txt, extra) : '');
    const trText = (txt) => (!showOrig && ct && typeof ct.getCached === 'function' ? ct.getCached(null, txt) : txt);
    const qs = questions.map(u.prepQ);
    const xpPer = opts.xpPer ?? 25;
    const KEYS = ['A', 'B', 'C', 'D', 'E'];
    let idx = 0, score = 0;

    const render = () => {
      const q = qs[idx];
      const dispQ = trText(q.q);
      const dispOpts = q.opts.map((o) => trText(o));
      el.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2">
            <span class="badge t-indigo"><i data-lucide="list-checks"></i>${idx + 1} / ${qs.length}</span>
          </div>
          <span class="badge t-gold"><i data-lucide="zap"></i>+${xpPer} XP</span>
        </div>
        <div class="prog sm mb-5"><span style="width:${((idx + 0.15) / qs.length) * 100}%"></span></div>
        <div class="q-card mb-4">
          <p class="q-text"${trAttr(q.q)}>${u.esc(dispQ)}</p>
        </div>
        <div class="stack-3" data-opts>
          ${q.opts.map((o, i) => `
            <button class="opt" data-i="${i}">
              <span class="key">${KEYS[i]}</span>
              <span class="flex-1"${trAttr(o)}>${u.esc(dispOpts[i])}</span>
            </button>`).join('')}
        </div>
        <div class="fb mt-4"></div>`;
      u.icons(el);
      if (!showOrig && ct && typeof ct.bindExplicitElements === 'function') {
        ct.bindExplicitElements(el);
      }
      u.$$('.opt', el).forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i, b)));
    };

    const answer = (i, btn) => {
      const q = qs[idx];
      const ok = i === q.a;
      u.$$('.opt', el).forEach((b) => {
        b.disabled = true;
        const bi = +b.dataset.i;
        if (bi === q.a) b.classList.add('correct');
        else if (bi !== i) b.classList.add('dim');
      });
      if (!ok) btn.classList.add('wrong'); else score++;
      opts.onAnswer && opts.onAnswer(ok, q, btn);

      const last = idx === qs.length - 1;
      const rawSteps = Array.isArray(q.solution) && q.solution.length
        ? q.solution
        : (q.exp || q.explanation ? [q.exp || q.explanation] : [t('common.quizFallbackExp')]);
      const ansText = trText(q.opts[q.a]);
      u.$('.fb', el).innerHTML = `
        <div class="feedback ${ok ? 'ok' : 'bad'}">
          <div class="feedback-title">
            <span class="fb-ic"><i data-lucide="${ok ? 'circle-check' : 'circle-x'}"></i></span>
            <div>
              <div>${u.esc(ok ? t('qb.correct') : t('qb.wrong'))}</div>
              <div class="t-xs fw-7 c-muted">${u.esc(t('common.answerKeyLabel'))}: <b${trAttr(q.opts[q.a], { prefix: `${KEYS[q.a]}. ` })}>${KEYS[q.a]}. ${u.esc(ansText)}</b></div>
            </div>
          </div>
          <div class="card card-pad-sm mt-3" style="background:var(--bg-card)">
            <div class="eyebrow mb-2">${u.esc(t('common.solutionHeading'))}</div>
            <div class="steps">
              ${rawSteps.map((s) => `<div class="step"><div class="step-body"${trAttr(s)}>${u.esc(trText(s))}</div></div>`).join('')}
            </div>
          </div>
          <div class="flex justify-end mt-4">
            <button class="btn ${ok ? 'btn-primary' : 'btn-sky'} next">
              <span>${u.esc(last ? t('qb.finishAndView') : t('qb.nextQuestion'))}</span>
              <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>`;
      u.icons(el);
      if (!showOrig && ct && typeof ct.bindExplicitElements === 'function') {
        ct.bindExplicitElements(el);
      }
      u.$('.next', el).addEventListener('click', () => { if (last) finish(); else { idx++; render(); } });
    };

    const finish = () => {
      const pct = Math.round((score / qs.length) * 100);
      el.innerHTML = opts.finishHTML ? opts.finishHTML(score, qs.length) : `
        <div class="text-center p-4">
          <div class="ic-box lg mx-auto ${pct >= 67 ? 't-green' : 't-gold'} solid">
            <i data-lucide="${pct >= 67 ? 'trophy' : 'target'}"></i>
          </div>
          <div class="display t-3xl fw-9 c-ink mt-3">${score} / ${qs.length} <span class="t-lg c-muted">(${pct}%)</span></div>
          <p class="c-muted fw-6 mt-1">${u.esc(pct >= 80 ? t('qb.predMasterSub') : pct >= 67 ? t('qb.predGoodSub') : t('qb.predRetrySub'))}</p>
          <div class="flex justify-center flex-wrap gap-3 mt-5">
            <button class="btn btn-white retry"><i data-lucide="rotate-ccw"></i>${u.esc(t('common.retry'))}</button>
            ${opts.extraButton || ''}
          </div>
        </div>`;
      u.icons(el);
      const r = u.$('.retry', el);
      if (r) r.addEventListener('click', () => u.quiz(el, questions, opts));
      opts.onFinish && opts.onFinish(score, qs.length, el);
    };

    render();
  };

  // Speech (narasi video AI)
  u.speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(text);
      ut.lang = 'id-ID'; ut.rate = 1.05;
      const v = window.speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith('id'));
      if (v) ut.voice = v;
      window.speechSynthesis.speak(ut);
    } catch (e) { /* ignore speech error */ }
  };
  u.stopSpeak = () => { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {} };

  // Nama Panggilan Konsisten (Web & Mobile)
  const NAME_PREFIX_SKIP_RE = /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i;
  u.nickName = (fullName, fallback = 'Pendaki') => {
    const clean = String(fullName || '').split(',')[0].trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return fallback;
    if (parts.length > 1 && NAME_PREFIX_SKIP_RE.test(parts[0])) {
      return parts[1];
    }
    return parts[0];
  };

  EK.u = u;
  EK.utils = Object.assign(EK.utils || {}, {
    esc: u.esc,
    escapeHtml: u.esc,
    safeUrl: u.safeUrl,
  });
})();
