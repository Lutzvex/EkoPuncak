// Studio Avatar Pendaki v3 (Mesin Vektor Modern 2D Soft-Shaded)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const HISTORY_LS_PREFIX = 'ekopuncak_avatar_history_';

  const getVec = () => EK.avatarVector;
  const getManifest = () => EK.avatarManifest || {
    BASE_PATH: 'assets/avatar-pack/png/',
    ASSET_SET: new Set(['bg_01', 'bg_02', 'bg_03', 'bg_04', 'bg_05', 'bg_06', 'bg_07', 'frame_gold', 'frame_emerald', 'prop_06', 'prop_08', 'prop_09']),
    assetUrl: (id) => (id ? `assets/avatar-pack/png/${id}.png` : ''),
  };

  const tr = (key, fb, params) => {
    if (EK.t) {
      const val = EK.t(key, params);
      if (val && val !== key) return val;
    }
    return fb;
  };

  function historyKeyForUser(userId) {
    const clean = String(userId || '').trim();
    return clean ? `${HISTORY_LS_PREFIX}${clean}` : null;
  }

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  const TRAILING_DEGREE_RE = /^(?:s\.?pd\.?i?|m\.?pd\.?i?|s\.?e\.?|m\.?e\.?|m\.?si\.?|s\.?si\.?|s\.?sos\.?|m\.?sos\.?|s\.?h\.?|m\.?h\.?|s\.?kom\.?|m\.?kom\.?|s\.?ak\.?|m\.?ak\.?|s\.?ag\.?|m\.?ag\.?|s\.?psi\.?|m\.?psi\.?|s\.?t\.?|m\.?t\.?|s\.?ip\.?|m\.?ip\.?|m\.?m\.?|mba|ph\.?d\.?|gr\.?|b\.?ed\.?|m\.?ed\.?|akt\.?|ca|cpa|dr\.?|dra\.?|drs\.?|prof\.?|ir\.?|s\.?hum\.?|m\.?hum\.?)$/i;

  const autoInitials = (name, fallback = 'PB') => {
    let clean = String(name || '').trim();
    if (!clean) return fallback;
    // Hapus gelar belakang setelah koma (mis. ", M.Pd.", ", S.E., M.M.")
    clean = clean.split(',')[0].trim();
    // Abaikan gelar depan umum (Prof., Dr., Dra., Drs., Ir., H., Hj., dll.)
    const prefixRe = /^(prof|dr|dra|drs|ir|kh|ust|ustadz|ustadzah|h|hj|ibu|bapak|pak|bu)\.?\s+/i;
    while (prefixRe.test(clean)) {
      clean = clean.replace(prefixRe, '').trim();
    }
    const parts = clean.split(/\s+/).filter((p) => p && !/^[A-Za-z]\.$/.test(p));
    // Abaikan gelar belakang akademik tanpa koma (mis. "Lia Marliana S.pd" -> "LM")
    while (parts.length > 1 && TRAILING_DEGREE_RE.test(parts[parts.length - 1].replace(/[,;()]+/g, ''))) {
      parts.pop();
    }
    if (!parts.length) return fallback;
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  /* 4 Preset Cepat Karakter Bergaya Pendidik / Formal untuk Tab Karakter Guru */
  const EDUCATOR_PRESETS = [
    {
      id: 'edu_pak_blazer',
      label: 'Pak Guru Blazer',
      patch: {
        gender: 'male',
        hair: 'comma',
        hairColor: '#1F242D',
        headwear: '',
        outfit: 'blazer',
        outfitColor: '#1E40AF',
        accessory: 'glasses_square',
        costume: '',
        bg: 'grad_sky',
      },
    },
    {
      id: 'edu_bu_hijab',
      label: 'Bu Guru Hijab',
      patch: {
        gender: 'female',
        headwear: 'hijab_modern',
        headwearColor: '#059669',
        outfit: 'blazer',
        outfitColor: '#059669',
        accessory: 'glasses_round',
        costume: '',
        bg: 'grad_mint',
      },
    },
    {
      id: 'edu_batik',
      label: 'Guru Batik',
      patch: {
        gender: 'male',
        hair: 'pompadour',
        hairColor: '#1F242D',
        headwear: '',
        outfit: 'batik',
        outfitColor: '#0D9488',
        accessory: '',
        costume: '',
        bg: 'grad_mint',
      },
    },
    {
      id: 'edu_akademis',
      label: 'Pendidik Akademis',
      patch: {
        gender: 'female',
        hair: 'high_bun',
        hairColor: '#3B241A',
        headwear: '',
        outfit: 'acad_vest',
        outfitColor: '#334155',
        accessory: 'glasses_cateye',
        costume: '',
        bg: 'grad_sky',
      },
    },
  ];

  const isReduceMotionEnabled = () => {
    try {
      if (typeof document !== 'undefined' && document.documentElement?.getAttribute('data-reduce-motion') === 'true') {
        return true;
      }
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return true;
      }
    } catch (e) {}
    return false;
  };

  /* 12 Tema Warna Inisial (6 Warna Profesional Solid + 6 Gradien Modern) */
  const INITIAL_THEMES = [
    { id: 'solid-emerald', label: 'Hijau Zamrud', bg: '#059669' },
    { id: 'solid-navy', label: 'Navy', bg: '#1E293B' },
    { id: 'solid-cobalt', label: 'Biru Resmi', bg: '#2563EB' },
    { id: 'solid-maroon', label: 'Merah Marun', bg: '#B91C1C' },
    { id: 'solid-teal', label: 'Teal', bg: '#0F766E' },
    { id: 'solid-indigo', label: 'Indigo', bg: '#4F46E5' },
    { id: 'grad-emerald', label: 'Zamrud Grad', bg: 'linear-gradient(135deg, #10B981, #047857)' },
    { id: 'grad-sky', label: 'Langit Grad', bg: 'linear-gradient(135deg, #0EA5E9, #0369A1)' },
    { id: 'grad-indigo', label: 'Indigo Grad', bg: 'linear-gradient(135deg, #6366F1, #4338CA)' },
    { id: 'grad-amber', label: 'Senja Grad', bg: 'linear-gradient(135deg, #F59E0B, #B45309)' },
    { id: 'grad-rose', label: 'Mawar Grad', bg: 'linear-gradient(135deg, #EC4899, #BE185D)' },
    { id: 'grad-violet', label: 'Aurora Grad', bg: 'linear-gradient(135deg, #8B5CF6, #5B21B6)' },
  ];

  const INITIAL_FONTS = [
    { id: 'display', labelKey: 'avatar.fontModern', label: 'Tebal Modern', family: "'Nunito', 'Plus Jakarta Sans', sans-serif", weight: 900, spacing: '-0.02em' },
    { id: 'rounded', labelKey: 'avatar.fontRounded', label: 'Bulat Santai', family: "'Plus Jakarta Sans', system-ui, sans-serif", weight: 800, spacing: '0.02em' },
    { id: 'serif', labelKey: 'avatar.fontSerif', label: 'Klasik Akademik', family: "Georgia, 'Times New Roman', serif", weight: 700, spacing: '0.03em' },
    { id: 'mono', labelKey: 'avatar.fontMono', label: 'Teknis Tegas', family: "'JetBrains Mono', ui-monospace, monospace", weight: 800, spacing: '0.04em' },
  ];

  /* Default Karakter Vektor 2D Soft-Shaded v3 */
  const DEFAULT_CHARACTER = () => {
    const vec = getVec();
    return vec ? vec.defaultVectorConfig() : {
      engine: 'vector_v3',
      gender: 'male',
      skinTone: 'sawo_matang',
      eyes: 'friendly',
      eyeColor: '#4A2C1D',
      brows: 'natural',
      mouth: 'smile',
      hair: 'comma',
      hairColor: '#1F242D',
      headwear: '',
      headwearColor: '#059669',
      outfit: 'windbreaker',
      outfitColor: '#059669',
      accessory: '',
      costume: '',
      bg: 'bg_01',
      frame: '',
      pet: '',
    };
  };

  function normalizeCharacterConfig(rawBuilder) {
    const vec = getVec();
    if (vec && typeof vec.normalizeVectorConfig === 'function') {
      return vec.normalizeVectorConfig(rawBuilder);
    }
    return DEFAULT_CHARACTER();
  }

  function readHistoryFromLS(userId) {
    const key = historyKeyForUser(userId);
    if (!key) return [];
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function writeHistoryToLS(userId, list) {
    const key = historyKeyForUser(userId);
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify((list || []).slice(0, 12)));
    } catch (e) {}
  }

  function normalizeAvatarConfig(userOrCfg, fallbackName = 'Pendaki', opts = {}) {
    const userObj = userOrCfg && typeof userOrCfg === 'object' ? userOrCfg : {};
    const raw =
      (userObj.avatarConfig && typeof userObj.avatarConfig === 'object' ? userObj.avatarConfig : null) ||
      (userObj.avatar_config && typeof userObj.avatar_config === 'object' ? userObj.avatar_config : null) ||
      userObj;
    const isTeacher = userObj.role === 'teacher' || raw.type === 'teacher_pasfoto' || userObj.avatarType === 'teacher_pasfoto';
    const name = userObj.name || userObj.full_name || userObj.fullName || (isTeacher ? 'Guru' : fallbackName);
    const rawPhoto = raw.uploadDataUrl || userObj.avatarUrl || userObj.avatar_url || userObj.avatarImage || userObj.avatar_image || '';
    const rawType = raw.type || userObj.avatarType || (rawPhoto ? 'upload' : 'initial');
    const isReg = Boolean(opts && opts.isRegistration);
    const uid = isReg ? '' : String(opts.userId || userObj.id || '').trim();

    let type = 'initial';
    if (rawType === 'upload' || rawType === 'image') type = 'upload';
    else if (rawType === 'builder' || rawType === 'character' || rawType === 'icon') {
      type = 'builder';
    } else if (rawType === 'teacher_pasfoto') {
      type = rawPhoto ? 'upload' : 'initial';
    }

    // Kompatibilitas mundur: guru lama dengan teacher_avatar_bg ('blue'/'red') tanpa avatar_config -> Inisial Biru/Merah
    const legacyTeacherBg = userObj.teacherAvatarBg || userObj.teacher_avatar_bg || '';
    let defaultIniColor = isTeacher ? '#059669' : INITIAL_THEMES[6].bg;
    if (isTeacher && !raw.initialColor && !userObj.avatarColor) {
      if (legacyTeacherBg === 'red') defaultIniColor = '#B91C1C';
      else if (legacyTeacherBg === 'blue') defaultIniColor = '#2563EB';
    }

    const cosApi = EK.avatarCosmetics || null;
    const eqCos = isTeacher
      ? { equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] }
      : cosApi && typeof cosApi.extractEquippedCosmetics === 'function'
        ? cosApi.extractEquippedCosmetics(userObj)
        : { equipped_border: raw.equipped_border || null, equipped_badge: raw.equipped_badge || null, unlocked_cosmetics: Array.isArray(raw.unlocked_cosmetics) ? raw.unlocked_cosmetics : [] };

    const base = {
      version: 3,
      type,
      initials:
        (raw.initials || userObj.avatarInitials || autoInitials(name, isTeacher ? 'GR' : 'PB'))
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 2) || (isTeacher ? 'GR' : 'PB'),
      initialColor: raw.initialColor || userObj.avatarColor || defaultIniColor,
      initialFont: raw.initialFont || 'display',
      builder: normalizeCharacterConfig(raw.builder),
      uploadDataUrl: rawPhoto,
      uploadZoom: Number(raw.uploadZoom) || 1,
      uploadOffsetX: Number(raw.uploadOffsetX) || 0,
      uploadOffsetY: Number(raw.uploadOffsetY) || 0,
      equipped_border: eqCos.equipped_border || null,
      equipped_badge: eqCos.equipped_badge || null,
      unlocked_cosmetics: Array.isArray(eqCos.unlocked_cosmetics) ? eqCos.unlocked_cosmetics : [],
      history:
        isReg || !uid
          ? []
          : Array.isArray(raw.history) && raw.history.length
            ? raw.history
            : readHistoryFromLS(uid),
    };

    if (type === 'upload' && !base.uploadDataUrl) {
      base.type = 'initial';
    }
    return base;
  }

  // UNIVERSAL <EkoAvatarCanvas /> RENDERER (Web — Vector 2D Soft-Shaded v3
  function renderEkoAvatarCanvas(avatarConfigOrBuilder, sizePx = 80, opts = {}) {
    const vec = getVec();
    const manifest = getManifest();
    const rawB =
      avatarConfigOrBuilder && avatarConfigOrBuilder.builder
        ? avatarConfigOrBuilder.builder
        : avatarConfigOrBuilder;
    const b = normalizeCharacterConfig(rawB);
    const px = Math.max(16, Number(sizePx) || 80);
    const reduceMotion = isReduceMotionEnabled();
    const animated = opts.animated !== false && !reduceMotion && px >= 28;
    const celebrate = Boolean(opts.celebrate) && !reduceMotion;
    const animFxClass = opts.animFxClass ? ` ${esc(opts.animFxClass)}` : '';
    const extraClass = opts.extraClass ? ` ${esc(opts.extraClass)}` : '';

    // 1. Latar Belakang (PNG Gunung bg_01..07 ATAU Solid/Gradien)
    const isPngBg = Boolean(vec && vec.PNG_BG_SET.has(b.bg));
    const bgCss = isPngBg ? '#E2E8F0' : (vec ? vec.resolveBgCss(b.bg) : '#E2E8F0');
    const bgPngHtml = isPngBg
      ? `<img src="${esc(manifest.assetUrl(b.bg))}" alt="Latar Gunung" class="eko-av3-bg-img" draggable="false" decoding="async" />`
      : '';

    // 2. Karakter Vektor Modern 2D Soft-Shaded (viewBox="0 0 240 240")
    const charSvgHtml = vec
      ? vec.renderAvatarVectorSvgHtml(b, { animated })
      : '';

    // 3. Pendamping Mini PNG di sudut kanan bawah (prop_08, prop_09, prop_06)
    const hasPet = Boolean(b.pet && vec && vec.PNG_PET_SET.has(b.pet));
    const petMeta = hasPet ? vec.PNG_PETS.find((p) => p.id === b.pet) : null;
    const petHtml = hasPet
      ? `<div class="eko-av-pet-group ${petMeta && petMeta.isPet ? 'is-pet' : ''}">
           <img src="${esc(manifest.assetUrl(b.pet))}" alt="${esc((petMeta && petMeta.label) || 'Pendamping')}" class="eko-av3-pet-img" draggable="false" decoding="async" />
         </div>`
      : '';

    // 4. Bingkai Liga PNG (frame_gold / frame_emerald) — disembunyikan otomatis bila memakai Border Avatar persegi
    const hasFrame = Boolean(!opts.roundedSquare && b.frame && vec && vec.PNG_FRAME_SET.has(b.frame));
    const frameHtml = hasFrame
      ? `<img src="${esc(manifest.assetUrl(b.frame))}" alt="Bingkai Liga" class="eko-av3-frame-img" draggable="false" decoding="async" />`
      : '';

    // 5. Victory Sparkles (saat celebrate=true)
    const sparklesHtml = celebrate
      ? `<div class="eko-av-sparkles" aria-hidden="true">
           <span class="eko-av-sparkle sp1"></span>
           <span class="eko-av-sparkle sp2"></span>
           <span class="eko-av-sparkle sp3"></span>
           <span class="eko-av-sparkle sp4"></span>
           <span class="eko-av-sparkle sp5"></span>
         </div>`
      : '';

    const classes = [
      'avatar',
      'eko-avatar-canvas',
      animated ? 'is-animated' : 'no-anim',
      celebrate ? 'is-celebrate' : '',
      opts.roundedSquare ? 'is-rounded-sq' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const radiusStyle = opts.roundedSquare ? 'border-radius:14%;' : 'border-radius:50%;';

    return `
      <span class="${classes}${animFxClass}${extraClass}" data-eko-avatar="true" data-avatar-engine="vector_v3" style="width:${px}px;height:${px}px;${radiusStyle}">
        <span class="eko-av-clip" style="background:${esc(bgCss)};${radiusStyle}">
          ${bgPngHtml}
          ${charSvgHtml}
          ${petHtml}
        </span>
        ${frameHtml}
        ${sparklesHtml}
      </span>`;
  }

  // GLOBAL AVATAR RENDERER
  function renderUserAvatar(userOrCfg, sizePx = 40, extraClass = '', opts = {}) {
    const px = Math.max(16, Number(sizePx) || 40);
    const extra = extraClass ? ` ${esc(extraClass)}` : '';
    const radiusCss = opts.roundedSquare ? '14%' : '50%';
    if (typeof userOrCfg === 'string') {
      const ini = autoInitials(userOrCfg);
      const fs = Math.max(10, Math.round(px * 0.37));
      return `<span class="avatar${extra}" style="width:${px}px;height:${px}px;border-radius:${radiusCss};font-size:${fs}px;background:${INITIAL_THEMES[0].bg};color:#fff;flex-shrink:0">${esc(ini)}</span>`;
    }

    const cfg = normalizeAvatarConfig(userOrCfg || {});
    const isTeacher = Boolean(opts.isTeacher || (userOrCfg && userOrCfg.role === 'teacher'));

    if (!opts.raw && !isTeacher && EK.avatarWithFrame && typeof EK.avatarWithFrame.render === 'function' && (cfg.equipped_border || cfg.equipped_badge)) {
      return EK.avatarWithFrame.render(userOrCfg, px, { ...opts, extraClass });
    }

    const safeUploadSrc = cfg.uploadDataUrl
      ? (EK.u && typeof EK.u.safeUrl === 'function'
          ? EK.u.safeUrl(cfg.uploadDataUrl, { allowDataImage: true })
          : (/^(?:https?:\/\/|data:image\/(?:jpeg|jpg|png|webp);base64,)/i.test(cfg.uploadDataUrl) ? cfg.uploadDataUrl : ''))
      : '';
    if (cfg.type === 'upload' && safeUploadSrc) {
      const celebrateCls = opts.celebrate && !isReduceMotionEnabled() ? ' is-celebrate' : '';
      return `<span class="avatar${celebrateCls}${extra}" style="width:${px}px;height:${px}px;border-radius:${radiusCss};padding:0;overflow:hidden;background:#0F172A;flex-shrink:0"><img src="${esc(safeUploadSrc)}" alt="${esc((userOrCfg && userOrCfg.name) || 'Avatar')}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:${radiusCss}" /></span>`;
    }

    if (cfg.type === 'builder') {
      return renderEkoAvatarCanvas(cfg.builder, px, { ...opts, extraClass });
    }

    const fontObj = INITIAL_FONTS.find((f) => f.id === cfg.initialFont) || INITIAL_FONTS[0];
    const fs = Math.max(10, Math.round(px * 0.37));
    return `<span class="avatar${extra}" style="width:${px}px;height:${px}px;border-radius:${radiusCss};font-size:${fs}px;background:${esc(cfg.initialColor)};color:#fff;font-family:${fontObj.family};font-weight:${fontObj.weight};letter-spacing:${fontObj.spacing};flex-shrink:0">${esc(cfg.initials)}</span>`;
  }

  /** Trigger efek selebrasi loncat + kilau emas pada avatar di dalam elemen target */
  function triggerVictoryCelebration(containerOrEl) {
    if (isReduceMotionEnabled()) return;
    const root = typeof containerOrEl === 'string' ? document.querySelector(containerOrEl) : (containerOrEl || document);
    if (!root) return;
    root.querySelectorAll('.eko-avatar-canvas').forEach((el) => {
      el.classList.remove('is-celebrate');
      void el.offsetWidth;
      el.classList.add('is-celebrate');
      if (!el.querySelector('.eko-av-sparkles')) {
        const sp = document.createElement('div');
        sp.className = 'eko-av-sparkles';
        sp.innerHTML = '<span class="eko-av-sparkle sp1"></span><span class="eko-av-sparkle sp2"></span><span class="eko-av-sparkle sp3"></span><span class="eko-av-sparkle sp4"></span><span class="eko-av-sparkle sp5"></span>';
        el.appendChild(sp);
        setTimeout(() => sp.remove(), 2600);
      }
    });
  }

  // MODE 3: AUTO-CROP 256x256 + COMPRESS
  function cropAndCompressImage(fileOrImg, { zoom = 1, offsetX = 0, offsetY = 0, size = 256 } = {}) {
    return new Promise((resolve, reject) => {
      const runWithImg = (img) => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, size, size);

          const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
          const cropSide = minSide / Math.max(1, Math.min(2.6, Number(zoom) || 1));
          const maxShiftX = Math.max(0, ((img.naturalWidth || img.width) - cropSide) / 2);
          const maxShiftY = Math.max(0, ((img.naturalHeight || img.height) - cropSide) / 2);
          const cx = (img.naturalWidth || img.width) / 2 - (Number(offsetX) || 0) * maxShiftX;
          const cy = (img.naturalHeight || img.height) / 2 - (Number(offsetY) || 0) * maxShiftY;
          const sx = Math.max(0, Math.min((img.naturalWidth || img.width) - cropSide, cx - cropSide / 2));
          const sy = Math.max(0, Math.min((img.naturalHeight || img.height) - cropSide, cy - cropSide / 2));

          ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

          let q = 0.8;
          let dataUrl = canvas.toDataURL('image/jpeg', q);
          while (dataUrl.length > 52000 && q > 0.35) {
            q -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', q);
          }
          resolve({ dataUrl, img });
        } catch (err) {
          reject(err);
        }
      };

      if (fileOrImg instanceof HTMLImageElement) {
        runWithImg(fileOrImg);
        return;
      }

      const rawName = String((fileOrImg && fileOrImg.name) || '').trim().toLowerCase();
      if (/\.(svg|svgz|html?|xml|js|mjs|php)$/i.test(rawName)) {
        reject(new Error('Format SVG/HTML tidak diizinkan demi keamanan. Gunakan JPG, PNG, atau WEBP.'));
        return;
      }
      if (!fileOrImg || !fileOrImg.type || !/^image\/(jpeg|jpg|png|webp)$/i.test(fileOrImg.type)) {
        reject(new Error('Format gambar harus JPG, PNG, atau WEBP.'));
        return;
      }
      if (rawName && /\.[a-z0-9]+$/i.test(rawName) && !/\.(jpe?g|png|webp)$/i.test(rawName)) {
        reject(new Error('Ekstensi file harus .jpg, .jpeg, .png, atau .webp.'));
        return;
      }
      if (fileOrImg.size > 2 * 1024 * 1024) {
        reject(new Error('Ukuran file maksimal 2 MB.'));
        return;
      }

      const loadImageFromFile = () => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('File gambar tidak valid.'));
          img.onload = () => runWithImg(img);
          img.src = reader.result;
        };
        reader.readAsDataURL(fileOrImg);
      };

      /* Verifikasi magic bytes agar file SVG/HTML yang diganti ekstensi tetap ditolak */
      if (typeof fileOrImg.slice === 'function' && typeof Blob !== 'undefined') {
        const headerSlice = fileOrImg.slice(0, 12);
        const checkHeader = (buf) => {
          const b = new Uint8Array(buf || []);
          const isJpeg = b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
          const isPng = b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
          const isWebp = b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
          if (!isJpeg && !isPng && !isWebp) {
            reject(new Error('Isi file bukan gambar JPG, PNG, atau WEBP yang valid.'));
            return;
          }
          loadImageFromFile();
        };
        if (typeof headerSlice.arrayBuffer === 'function') {
          headerSlice.arrayBuffer().then(checkHeader).catch(() => reject(new Error('Gagal memverifikasi header file gambar.')));
          return;
        }
      }

      loadImageFromFile();
    });
  }

  function addToHistory(historyList, cfg, ownerUserId = '') {
    const clean = Array.isArray(historyList) ? [...historyList] : [];
    const label =
      cfg.type === 'upload'
        ? 'Foto Pribadi'
        : cfg.type === 'builder'
          ? 'Karakter Ekspedisi'
          : `Inisial ${cfg.initials}`;
    const snap = {
      version: 3,
      type: cfg.type,
      initials: cfg.initials,
      initialColor: cfg.initialColor,
      initialFont: cfg.initialFont,
      builder: normalizeCharacterConfig(cfg.builder),
      uploadDataUrl: cfg.uploadDataUrl,
    };
    const key =
      snap.type === 'upload'
        ? `up:${snap.uploadDataUrl.slice(-24)}`
        : snap.type === 'builder'
          ? `v3:${snap.builder.gender}-${snap.builder.skinTone}-${snap.builder.hair}-${snap.builder.outfit}-${snap.builder.costume}-${snap.builder.headwear}`
          : `ini:${snap.initials}-${snap.initialColor}-${snap.initialFont}`;
    const filtered = clean.filter((h) => h && h.id !== key);
    const next = [{ id: key, kind: cfg.type, label, snapshot: snap, at: Date.now() }, ...filtered].slice(0, 12);
    if (ownerUserId) writeHistoryToLS(ownerUserId, next);
    return next;
  }

  // STUDIO AVATAR MODAL & EMBEDDED MOUNT
  function mount(container, opts = {}) {
    if (!container) return;
    const vec = getVec();
    const manifest = getManifest();
    const store = EK.store;
    const isReg = Boolean(opts.isRegistration);
    const baseUser = opts.user || (store && store.get().user) || {};
    const isTeacherUser = Boolean(opts.isTeacher || baseUser.role === 'teacher');
    const ownerUserId = isReg ? '' : String(opts.userId || baseUser.id || '').trim();
    const allowHistory = !isReg && Boolean(ownerUserId);
    const userName = (opts.getName ? opts.getName() : baseUser.name) || 'Pendaki';

    let draft = normalizeAvatarConfig(baseUser, userName, { isRegistration: isReg, userId: ownerUserId });
    if (isTeacherUser) {
      draft = { ...draft, equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] };
    } else if (!isReg && EK.avatarCosmetics && typeof EK.avatarCosmetics.reconcileCosmetics === 'function') {
      const initEvalSource = store && typeof store.get === 'function'
        ? { ...store.get(), user: { ...(store.get().user || {}), ...baseUser, avatarConfig: draft } }
        : { user: { ...baseUser, avatarConfig: draft } };
      const initRec = EK.avatarCosmetics.reconcileCosmetics(initEvalSource);
      draft = {
        ...draft,
        equipped_border: initRec.equipped_border,
        equipped_badge: initRec.equipped_badge,
        unlocked_cosmetics: initRec.unlockedIds,
      };
    }
    let mainMode =
      opts.initialMode ||
      (draft.type === 'upload' ? 'upload' : draft.type === 'builder' ? 'studio' : 'initial');
    if (isTeacherUser && (mainMode === 'borders' || mainMode === 'badges')) {
      mainMode = draft.type === 'upload' ? 'upload' : draft.type === 'builder' ? 'studio' : 'initial';
    }
    let builderMainTab = 'avatar';
    let builderCat = 'body'; // 'body' | 'face' | 'hair' | 'headwear' | 'outfit' | 'accessory' | 'bg'
    let rawUploadImg = null;
    let manualInitialOverride = Boolean(opts.initialManualOverride);
    let lastAnimFx = '';

    const getUnlockedMountainRewards = () => {
      const unlocked = new Set();
      if (isTeacherUser) return unlocked;
      try {
        const prog =
          (store && typeof store.getExpeditionProgress === 'function' ? store.getExpeditionProgress() : null) ||
          (store && typeof store.get === 'function' ? store.get().mountainExpeditionProgress : null) ||
          baseUser.mountainExpeditionProgress ||
          {};
        if (Array.isArray(prog.unlockedRewards)) {
          prog.unlockedRewards.forEach((id) => { if (id) unlocked.add(String(id)); });
        }
        const expApi = EK.mountainsExpedition;
        if (expApi && typeof expApi.summarizeExpedition === 'function') {
          const sum = expApi.summarizeExpedition(prog);
          (sum.unlockedRewards || []).forEach((id) => { if (id) unlocked.add(String(id)); });
        }
        if (expApi && Array.isArray(expApi.MOUNTAINS) && prog.mountains && typeof prog.mountains === 'object') {
          expApi.MOUNTAINS.forEach((m) => {
            const entry = prog.mountains[m.id];
            if (entry && (Number(entry.stars) >= 1 || entry.conqueredAt || Number(entry.completedPos) >= (Number(m.postCount) || 3))) {
              if (m.unlockAvatarRewardId) unlocked.add(String(m.unlockAvatarRewardId));
            }
          });
        }
      } catch (e) {}
      return unlocked;
    };

    const AVATAR_CATS = [
      { id: 'body', labelKey: 'avatar.catBody', label: 'Tubuh' },
      { id: 'face', labelKey: 'avatar.catFace', label: 'Wajah' },
      { id: 'hair', labelKey: 'avatar.catHair', label: 'Rambut' },
      { id: 'headwear', labelKey: 'avatar.catHeadwear', label: 'Hijab & Topi' },
      { id: 'outfit', labelKey: 'avatar.catOutfit', label: 'Baju Atasan' },
      { id: 'accessory', labelKey: 'avatar.catAccessory', label: 'Aksesori' },
      { id: 'bg', labelKey: 'avatar.catBgPet', label: 'Latar & Pet' },
    ];

    const commitSave = async (closeAfter = false) => {
      if (draft.type === 'upload' && !draft.uploadDataUrl) {
        if (EK.u && EK.u.toast) EK.u.toast('Pilih foto terlebih dahulu', { type: 'warn' });
        return;
      }

      let nextHistory = allowHistory ? addToHistory(draft.history, draft, ownerUserId) : [];

      let finalPhotoUrl = draft.type === 'upload' ? (draft.uploadDataUrl || '') : '';
      if (
        draft.type === 'upload' &&
        finalPhotoUrl &&
        finalPhotoUrl.startsWith('data:image/') &&
        ownerUserId &&
        EK.db &&
        typeof EK.db.uploadAvatarPhoto === 'function'
      ) {
        try {
          const uploadedUrl = await EK.db.uploadAvatarPhoto(ownerUserId, finalPhotoUrl);
          if (uploadedUrl) {
            finalPhotoUrl = uploadedUrl;
            draft.uploadDataUrl = uploadedUrl;
            if (allowHistory) nextHistory = addToHistory(nextHistory, draft, ownerUserId);
          }
        } catch (e) {}
      }

      const cosApi = EK.avatarCosmetics || null;
      const evalSource = store && typeof store.get === 'function'
        ? { ...store.get(), user: { ...(store.get().user || {}), ...baseUser, avatarConfig: draft } }
        : { user: { ...baseUser, avatarConfig: draft } };
      const cosEval = !isTeacherUser && cosApi ? cosApi.evaluateCosmetics(evalSource) : { unlockedIds: [] };
      const mergedUnlocked = isTeacherUser ? [] : (cosEval.unlockedIds || []);
      const safeBorder = !isTeacherUser && draft.equipped_border && mergedUnlocked.includes(draft.equipped_border) ? draft.equipped_border : null;
      const safeBadge = !isTeacherUser && draft.equipped_badge && mergedUnlocked.includes(draft.equipped_badge) ? draft.equipped_badge : null;

      const savedCfg = {
        ...draft,
        version: 3,
        builder: normalizeCharacterConfig(draft.builder),
        uploadDataUrl: finalPhotoUrl,
        equipped_border: safeBorder,
        equipped_badge: safeBadge,
        unlocked_cosmetics: mergedUnlocked,
        history: nextHistory,
      };
      draft = savedCfg;

      const resolvedColor =
        savedCfg.type === 'builder'
          ? (vec.isValidHex(savedCfg.builder.bg) ? savedCfg.builder.bg : '#10B981')
          : savedCfg.initialColor;

      const payload = {
        avatarType: savedCfg.type,
        avatarInitials: savedCfg.initials,
        avatarColor: resolvedColor,
        avatarUrl: savedCfg.type === 'upload' ? finalPhotoUrl : '',
        avatar_url: savedCfg.type === 'upload' ? finalPhotoUrl : '',
        avatarImage: savedCfg.type === 'upload' ? finalPhotoUrl : '',
        avatar_image: savedCfg.type === 'upload' ? finalPhotoUrl : '',
        avatarConfig: savedCfg,
      };

      if (typeof opts.onSave === 'function') {
        opts.onSave(payload);
      } else if (store && typeof store.updateUser === 'function') {
        store.updateUser(payload);
        if (EK.db && typeof EK.db.syncProfile === 'function') {
          EK.db.syncProfile(store.get()).catch(() => {});
        }
        if (EK.u && EK.u.toast) {
          EK.u.toast(tr('avatar.savedToastTitle', 'Avatar berhasil diperbarui!'), {
            type: 'ok',
            sub: tr('avatar.savedToastSub', 'Avatar vektor barumu langsung sinkron ke seluruh halaman & HP.'),
          });
        }
      }
      if (closeAfter && typeof opts.onRequestClose === 'function') opts.onRequestClose();
    };

    const renderVectorTile = ({ category, id, label, attr, active, isNone = false, mountainName = '', unlocked = true }) => {
      if (isNone) {
        return `
          <button type="button" class="av-png-tile ${active ? 'active' : ''}" ${attr}="" title="${esc(label)}" aria-label="${esc(label)}">
            <span class="av-png-thumb-wrap"><span class="av-png-none-icon" aria-hidden="true">∅</span></span>
          </button>`;
      }
      const svgThumb = vec.renderItemPreviewSvgHtml(category, id, draft.builder);
      const isReward = Boolean(mountainName);
      const isLocked = isReward && !unlocked;
      const tip = isReward
        ? (isLocked ? `${label} — Taklukkan ${mountainName} untuk membuka` : `${label} — Hadiah ${mountainName}`)
        : label;
      const extraCls = isReward ? ` is-mtn-reward ${isLocked ? 'is-mtn-locked' : 'is-mtn-unlocked'}` : '';
      const lockAttrs = isLocked ? ` data-st-mtn-locked="1" data-st-mtn-name="${esc(mountainName)}" data-st-mtn-item="${esc(label)}"` : '';
      return `
        <button type="button" class="av-png-tile ${active ? 'active' : ''}${extraCls}" ${attr}="${esc(id)}"${lockAttrs} title="${esc(tip)}" aria-label="${esc(tip)}">
          ${isLocked ? `<span class="av-mtn-lock-ico" aria-hidden="true">🔒</span>` : ''}
          <span class="av-png-thumb-wrap">${svgThumb}</span>
        </button>`;
    };

    const renderPngAssetTile = ({ id, label, attr, active, isNone = false, mountainName = '', unlocked = true }) => {
      if (isNone) {
        return `
          <button type="button" class="av-png-tile ${active ? 'active' : ''}" ${attr}="" title="${esc(label)}" aria-label="${esc(label)}">
            <span class="av-png-thumb-wrap"><span class="av-png-none-icon" aria-hidden="true">∅</span></span>
          </button>`;
      }
      const isReward = Boolean(mountainName);
      const isLocked = isReward && !unlocked;
      const isBgThumb = String(id || '').startsWith('bg_');
      const tip = isReward
        ? (isLocked ? `${label} — Taklukkan ${mountainName} untuk membuka` : `${label} — Hadiah ${mountainName}`)
        : label;
      const extraCls = isReward ? ` is-mtn-reward ${isLocked ? 'is-mtn-locked' : 'is-mtn-unlocked'}` : '';
      const lockAttrs = isLocked ? ` data-st-mtn-locked="1" data-st-mtn-name="${esc(mountainName)}" data-st-mtn-item="${esc(label)}"` : '';
      return `
        <button type="button" class="av-png-tile ${active ? 'active' : ''}${extraCls}" ${attr}="${esc(id)}"${lockAttrs} title="${esc(tip)}" aria-label="${esc(tip)}">
          ${isLocked ? `<span class="av-mtn-lock-ico" aria-hidden="true">🔒</span>` : ''}
          <span class="av-png-thumb-wrap">
            <img src="${esc(manifest.assetUrl(id))}" alt="" class="av-png-thumb${isBgThumb ? ' is-bg-cover' : ''}" loading="lazy" decoding="async" />
          </span>
        </button>`;
    };

    const renderColorRow = (colors, currentHex, attr) => `
      <div class="av-color-row">
        ${colors
          .map(
            (c) => `
              <button type="button" class="av-color-dot ${String(currentHex).toLowerCase() === String(c.id).toLowerCase() ? 'active' : ''}"
                ${attr}="${esc(c.id)}" title="${esc(c.name)}" aria-label="${esc(c.name)}" style="background:${esc(c.id)}"></button>`
          )
          .join('')}
      </div>`;

    const renderAvatarCategoryControls = () => {
      const b = draft.builder;

      if (builderCat === 'body') {
        return `
          <div class="av-ctrl-title">${esc(tr('avatar.lblGender', 'GENDER'))}</div>
          <div class="av-gender-row">
            <button type="button" class="av-gender-btn ${b.gender === 'male' ? 'active' : ''}" data-st-gender="male">
              <span>♂</span><span>${esc(tr('avatar.genderMale', 'Laki-laki'))}</span>
            </button>
            <button type="button" class="av-gender-btn ${b.gender === 'female' ? 'active' : ''}" data-st-gender="female">
              <span>♀</span><span>${esc(tr('avatar.genderFemale', 'Perempuan'))}</span>
            </button>
          </div>
          <div class="av-ctrl-title">${esc(tr('avatar.lblSkinTone', 'WARNA KULIT'))}</div>
          <div class="av-skin-grid">
            ${vec.SKIN_TONES.map(
              (s) => `
                <button type="button" class="av-skin-card ${b.skinTone === s.id ? 'active' : ''}" data-st-skin="${esc(s.id)}" title="${esc(s.name)}" aria-label="${esc(s.name)}">
                  <span class="av-skin-circle" style="background:${esc(s.base)}"></span>
                </button>`
            ).join('')}
          </div>`;
      }

      if (builderCat === 'face') {
        return `
          <div class="av-ctrl-title">${esc(tr('avatar.lblEyeColor', 'WARNA MATA'))}</div>
          ${renderColorRow(vec.EYE_COLORS, b.eyeColor, 'data-st-eye-color')}
          <div class="av-ctrl-title">${esc(tr('avatar.lblEyes', 'MATA'))}</div>
          <div class="av-png-grid" style="max-height:170px">
            ${vec.EYES_STYLES.map((item) =>
              renderVectorTile({ category: 'eyes', id: item.id, label: item.label, attr: 'data-st-eyes', active: b.eyes === item.id })
            ).join('')}
          </div>
          <div class="av-ctrl-title" style="margin-top:12px">${esc(tr('avatar.lblBrows', 'ALIS'))}</div>
          <div class="av-png-grid" style="max-height:130px">
            ${vec.BROW_STYLES.map((item) =>
              renderVectorTile({ category: 'brows', id: item.id, label: item.label, attr: 'data-st-brows', active: b.brows === item.id })
            ).join('')}
          </div>
          <div class="av-ctrl-title" style="margin-top:12px">${esc(tr('avatar.lblMouth', 'MULUT'))}</div>
          <div class="av-png-grid" style="max-height:170px">
            ${vec.MOUTH_STYLES.map((item) =>
              renderVectorTile({ category: 'mouth', id: item.id, label: item.label, attr: 'data-st-mouth', active: b.mouth === item.id })
            ).join('')}
          </div>`;
      }

      if (builderCat === 'hair') {
        const isHidden = (b.headwear && vec.HIJAB_SET.has(b.headwear)) || (b.costume && vec.COSTUME_HIDE_HAIR.has(b.costume));
        return `
          ${isHidden ? `<div class="av-info-note">${esc(tr('avatar.hairHiddenNote', 'Rambut disembunyikan otomatis saat Hijab atau Kostum bertudung aktif.'))}</div>` : ''}
          <div class="av-ctrl-title">${esc(tr('avatar.lblHairColor', 'WARNA RAMBUT'))}</div>
          ${renderColorRow(vec.HAIR_COLORS, b.hairColor, 'data-st-hair-color')}
          <div class="av-ctrl-title">${esc(tr('avatar.lblHairStyle', 'MODEL RAMBUT'))}</div>
          <div class="av-png-grid">
            ${renderVectorTile({ category: 'hair', id: '', label: 'Tanpa Rambut', attr: 'data-st-hair', active: !b.hair, isNone: true })}
            ${vec.HAIR_STYLES.map((item) =>
              renderVectorTile({ category: 'hair', id: item.id, label: item.label, attr: 'data-st-hair', active: b.hair === item.id })
            ).join('')}
          </div>`;
      }

      if (builderCat === 'headwear') {
        const mtnUnlocked = getUnlockedMountainRewards();
        const items = isTeacherUser ? vec.HEADWEAR_STYLES.filter((x) => !x.mountainId) : vec.HEADWEAR_STYLES;
        return `
          <div class="av-ctrl-title">${esc(tr('avatar.lblHeadwearColor', 'WARNA HIJAB & TOPI'))}</div>
          ${renderColorRow(vec.ACCENT_COLORS, b.headwearColor, 'data-st-hw-color')}
          <div class="av-ctrl-title">${esc(tr('avatar.lblHeadwear', 'HIJAB & TOPI'))}</div>
          <div class="av-png-grid">
            ${renderVectorTile({ category: 'headwear', id: '', label: 'Tanpa Topi', attr: 'data-st-headwear', active: !b.headwear, isNone: true })}
            ${items.map((item) =>
              renderVectorTile({
                category: 'headwear',
                id: item.id,
                label: item.label,
                attr: 'data-st-headwear',
                active: b.headwear === item.id,
                mountainName: item.mountainName || '',
                unlocked: !item.mountainId || mtnUnlocked.has(item.id),
              })
            ).join('')}
          </div>`;
      }

      if (builderCat === 'outfit') {
        const mtnUnlocked = getUnlockedMountainRewards();
        const items = isTeacherUser ? vec.OUTFIT_STYLES.filter((x) => !x.mountainId) : vec.OUTFIT_STYLES;
        return `
          ${b.costume ? `<div class="av-info-note">${esc(tr('avatar.outfitCostumeNote', 'Memilih pakaian harian akan melepas Kostum Spesial yang sedang aktif.'))}</div>` : ''}
          <div class="av-ctrl-title">${esc(tr('avatar.lblOutfitColor', 'WARNA BAJU'))}</div>
          ${renderColorRow(vec.ACCENT_COLORS, b.outfitColor, 'data-st-outfit-color')}
          <div class="av-ctrl-title">${esc(tr('avatar.lblOutfit', 'MODEL BAJU'))}</div>
          <div class="av-png-grid">
            ${items.map((item) =>
              renderVectorTile({
                category: 'outfit',
                id: item.id,
                label: item.label,
                attr: 'data-st-outfit',
                active: !b.costume && b.outfit === item.id,
                mountainName: item.mountainName || '',
                unlocked: !item.mountainId || mtnUnlocked.has(item.id),
              })
            ).join('')}
          </div>`;
      }

      if (builderCat === 'accessory') {
        const mtnUnlocked = getUnlockedMountainRewards();
        const items = isTeacherUser ? vec.ACCESSORY_STYLES.filter((x) => !x.mountainId) : vec.ACCESSORY_STYLES;
        return `
          <div class="av-ctrl-title">${esc(tr('avatar.lblAccessory', 'AKSESORI'))}</div>
          <div class="av-png-grid">
            ${renderVectorTile({ category: 'accessory', id: '', label: 'Tanpa Aksesori', attr: 'data-st-acc', active: !b.accessory, isNone: true })}
            ${items.map((item) =>
              renderVectorTile({
                category: 'accessory',
                id: item.id,
                label: item.label,
                attr: 'data-st-acc',
                active: b.accessory === item.id,
                mountainName: item.mountainName || '',
                unlocked: !item.mountainId || mtnUnlocked.has(item.id),
              })
            ).join('')}
          </div>`;
      }

      // Latar & Pet
      const mtnUnlocked = getUnlockedMountainRewards();
      const pngBgs = isTeacherUser ? vec.PNG_BACKGROUNDS.filter((x) => !x.mountainId) : vec.PNG_BACKGROUNDS;
      const pngPets = isTeacherUser ? vec.PNG_PETS.filter((x) => !x.mountainId) : vec.PNG_PETS;
      const pngFrames = isTeacherUser ? [] : vec.PNG_FRAMES;
      return `
        <div class="av-ctrl-title">${esc(tr('avatar.lblMountainBg', 'LATAR GUNUNG'))}</div>
        <div class="av-png-grid" style="max-height:190px">
          ${pngBgs.map((item) =>
            renderPngAssetTile({
              id: item.id,
              label: item.label,
              attr: 'data-st-bg',
              active: b.bg === item.id,
              mountainName: item.mountainName || '',
              unlocked: !item.mountainId || mtnUnlocked.has(item.id) || (item.id === 'bg_01' && b.bg === 'bg_01'),
            })
          ).join('')}
        </div>
        <div class="av-ctrl-title" style="margin-top:12px">${esc(tr('avatar.lblBgColor', 'WARNA LATAR'))}</div>
        <div class="av-color-row">
          ${vec.BG_SOLID_GRADIENTS.map(
            (g) => `
              <button type="button" class="av-color-dot ${b.bg === g.id ? 'active' : ''}" data-st-bg="${esc(g.id)}" title="${esc(g.label)}" aria-label="${esc(g.label)}" style="background:${esc(g.css)}"></button>`
          ).join('')}
        </div>
        <div class="av-ctrl-title" style="margin-top:10px">${esc(tr('avatar.lblPet', 'PENDAMPING MINI'))}</div>
        <div class="av-png-grid" style="max-height:170px">
          ${renderPngAssetTile({ id: '', label: 'Tanpa Pet', attr: 'data-st-pet', active: !b.pet, isNone: true })}
          ${pngPets.map((item) =>
            renderPngAssetTile({
              id: item.id,
              label: item.label,
              attr: 'data-st-pet',
              active: b.pet === item.id,
              mountainName: item.mountainName || '',
              unlocked: !item.mountainId || mtnUnlocked.has(item.id),
            })
          ).join('')}
        </div>
        ${
          pngFrames.length
            ? `<div class="av-ctrl-title" style="margin-top:10px">${esc(tr('avatar.lblLeagueFrame', 'BINGKAI LIGA (HADIAH EKSPEDISI)'))}</div>
               <div class="av-png-grid" style="max-height:170px">
                 ${renderPngAssetTile({ id: '', label: 'Tanpa Bingkai', attr: 'data-st-frame', active: !b.frame, isNone: true })}
                 ${pngFrames.map((item) =>
                   renderPngAssetTile({
                     id: item.id,
                     label: item.label,
                     attr: 'data-st-frame',
                     active: b.frame === item.id,
                     mountainName: item.mountainName || '',
                     unlocked: !item.mountainId || mtnUnlocked.has(item.id),
                   })
                 ).join('')}
               </div>`
            : ''
        }`;
    };

    const draw = () => {
      if (!manualInitialOverride && draft.type === 'initial' && opts.getName) {
        draft.initials = autoInitials(opts.getName());
      }
      const pUser = { ...baseUser, name: userName, avatarConfig: draft };
      const fx = lastAnimFx;
      lastAnimFx = '';

      const cosApi = EK.avatarCosmetics || null;
      const allowCosmetics = !isReg && !isTeacherUser && Boolean(cosApi);
      const evalState = store && typeof store.get === 'function'
        ? { ...store.get(), user: { ...(store.get().user || {}), ...baseUser, avatarConfig: draft } }
        : { user: { ...baseUser, avatarConfig: draft } };
      const cosEval = allowCosmetics
        ? cosApi.evaluateCosmetics(evalState)
        : { unlockedIds: [], progressById: {} };
      const unlockedSet = new Set(cosEval.unlockedIds || []);
      const unlockedCount = unlockedSet.size;
      const totalCosCount = cosApi ? cosApi.COSMETIC_ITEMS.length : 18;
      const locCos = (item) =>
        item && cosApi && typeof cosApi.localizeCosmetic === 'function'
          ? cosApi.localizeCosmetic(item, EK.t)
          : { name: item ? item.name : '', shortName: item ? item.shortName : '', requirement: item ? item.requirement : '' };
      const activeBorderMeta = allowCosmetics && draft.equipped_border ? cosApi.getCosmeticById(draft.equipped_border) : null;
      const activeBadgeMeta = allowCosmetics && draft.equipped_badge ? cosApi.getCosmeticById(draft.equipped_badge) : null;
      const activeBorderName = activeBorderMeta ? locCos(activeBorderMeta).name : tr('cosmetic.noneBorder', 'Tanpa Border');
      const activeBadgeName = activeBadgeMeta ? locCos(activeBadgeMeta).name : tr('cosmetic.noneBadge', 'Tanpa Badge');
      const mtnUnlockedForCostumes = getUnlockedMountainRewards();
      const visibleCostumes = isTeacherUser ? vec.COSTUME_STYLES.filter((x) => !x.mountainId) : vec.COSTUME_STYLES;

      const renderCosmeticsTabBody = (kind) => {
        if (!cosApi) return '';
        const isBorderTab = kind === 'borders';
        const equippedId = isBorderTab ? draft.equipped_border : draft.equipped_badge;
        const noneLabel = isBorderTab ? tr('cosmetic.noneBorder', 'Tanpa Border') : tr('cosmetic.noneBadge', 'Tanpa Badge');
        const attrName = isBorderTab ? 'data-st-equip-border' : 'data-st-equip-badge';
        const equippedLabel = tr('cosmetic.equipped', 'Terpasang');
        const defaultLabel = tr('cosmetic.default', 'Default');
        const unlockedEquipLabel = tr('cosmetic.unlockedEquip', 'Terbuka · Pasang');

        return `
          <div class="av-studio-card p-4 stack-4">
            <!-- Live Preview langsung menimpa Avatar aktif (Inisial / Karakter / Upload Foto) -->
            <div class="avf-preview-stage">
              <div class="avf-preview-ring">
                ${
                  EK.avatarWithFrame
                    ? EK.avatarWithFrame.render(pUser, 118, {
                        borderId: draft.equipped_border,
                        badgeId: draft.equipped_badge,
                        animated: true,
                      })
                    : renderUserAvatar(pUser, 118)
                }
              </div>
              <div class="min-w-0 flex-1 stack-1">
                <div class="t-xs fw-8 c-emerald">${esc(tr('cosmetic.livePreviewCount', `LIVE PREVIEW · ${unlockedCount}/${totalCosCount} TERBUKA`, { unlocked: unlockedCount, total: totalCosCount }))}</div>
                <div class="h-card c-ink">${esc(isBorderTab ? tr('cosmetic.borderHeading', 'Border Avatar (Bingkai Profil)') : tr('cosmetic.badgeHeading', 'Badge Pencapaian Khusus'))}</div>
                <div class="t-xs fw-6 c-muted">
                  ${esc(tr('cosmetic.activeSummary', `Border aktif: ${activeBorderName} · Badge aktif: ${activeBadgeName}`, { border: activeBorderName, badge: activeBadgeName }))}
                </div>
                <div class="t-xs fw-6 c-muted">
                  ${esc(tr('cosmetic.allModesHint', 'Cocok dipakai pada semua mode avatar (Inisial, Karakter, maupun Upload Foto).'))}
                </div>
              </div>
            </div>

            <div class="avf-cosmetic-grid">
              <!-- Opsi Default: Tanpa Border / Tanpa Badge -->
              <button type="button" class="avf-cosmetic-card is-none ${!equippedId ? 'active' : ''}" ${attrName}="">
                <div class="avf-cosmetic-thumb is-none-thumb">
                  <span class="avf-none-glyph" aria-hidden="true">∅</span>
                </div>
                <div class="avf-cosmetic-name">${esc(noneLabel)}</div>
                <div class="avf-cosmetic-status is-open">${!equippedId ? `✓ ${esc(equippedLabel)}` : esc(defaultLabel)}</div>
              </button>

              ${cosApi.COSMETIC_ITEMS.map((item) => {
                const prog = cosEval.progressById[item.id] || { unlocked: false, pct: 0, progressText: '' };
                const unlocked = Boolean(prog.unlocked);
                const isEquipped = equippedId === item.id;
                const imgUrl = isBorderTab ? cosApi.getBorderAsset(item.id) : cosApi.getBadgeAsset(item.id);
                const loc = locCos(item);
                const dispName = loc.name || item.name;
                const dispReq = loc.requirement || item.requirement;
                return `
                  <button type="button"
                    class="avf-cosmetic-card ${unlocked ? 'unlocked' : 'locked'} ${isEquipped ? 'active' : ''}"
                    ${attrName}="${esc(item.id)}"
                    data-st-cos-locked="${unlocked ? '0' : '1'}"
                    data-st-cos-name="${esc(dispName)}"
                    data-st-cos-req="${esc(dispReq)}"
                    title="${esc(dispName)} — ${esc(dispReq)}">
                    <div class="avf-cosmetic-thumb">
                      <img src="${esc(imgUrl)}" alt="${esc(dispName)}" class="avf-cosmetic-img" loading="lazy" decoding="async" />
                      ${!unlocked ? `<span class="avf-lock-pill" aria-label="${esc(tr('cosmetic.lockedTitle', `${dispName} Terkunci`, { name: dispName }))}"><i data-lucide="lock" class="ic-xs"></i></span>` : ''}
                      ${isEquipped ? `<span class="avf-check-pill" aria-label="${esc(equippedLabel)}">✓</span>` : ''}
                    </div>
                    <div class="avf-cosmetic-name">${esc(dispName)}</div>
                    ${
                      unlocked
                        ? `<div class="avf-cosmetic-status is-open">${isEquipped ? `✓ ${esc(equippedLabel)}` : esc(unlockedEquipLabel)}</div>`
                        : `<div class="avf-cosmetic-req">${esc(prog.progressText || dispReq)}</div>
                           <div class="avf-cosmetic-prog-track"><div class="avf-cosmetic-prog-fill" style="width:${Math.max(4, Math.min(100, Number(prog.pct) || 0))}%"></div></div>`
                    }
                  </button>`;
              }).join('')}
            </div>
          </div>`;
      };

      container.innerHTML = `
        <div class="av-studio-wrap ${opts.isModal ? 'av-is-modal' : ''} stack-4">
          <!-- Pratinjau Avatar Sticky (Mobile Web) -->
          <div class="av-sticky-preview-bar">
            <div class="av-sticky-preview-ring">${renderUserAvatar(pUser, 72)}</div>
            <div class="min-w-0 flex-1">
              <div class="t-xs fw-8 c-muted">${esc(tr('avatar.livePreview', 'PRATINJAU AVATAR'))}</div>
              <div class="fw-9 c-ink truncate">${
                draft.type === 'upload'
                  ? esc(tr('avatar.ownPhoto', 'Foto Pribadi'))
                  : draft.type === 'builder'
                    ? esc(tr('avatar.studioChar', 'Karakter Ekspedisi'))
                    : `${esc(tr('avatar.initialsShort', 'Inisial'))} ${esc(draft.initials)}`
              }</div>
              ${
                activeBorderMeta || activeBadgeMeta
                  ? `<div class="t-xs fw-7 c-emerald truncate">${esc([activeBorderMeta ? activeBorderName : '', activeBadgeMeta ? activeBadgeName : ''].filter(Boolean).join(' · '))}</div>`
                  : ''
              }
            </div>
          </div>

          <!-- Mode Utama Studio Avatar (+ Tab Border Avatar & Badge Pencapaian khusus Siswa) -->
          <div class="av-mode-tabs ${allowCosmetics ? 'has-cosmetics' : ''}" role="tablist">
            <button type="button" class="av-mode-tab ${mainMode === 'initial' ? 'active' : ''}" data-st-mode="initial">
              <span class="av-mode-ico">Aa</span><span>${esc(tr('avatar.modeInitial', 'Inisial'))}</span>
            </button>
            <button type="button" class="av-mode-tab ${mainMode === 'studio' ? 'active' : ''}" data-st-mode="studio">
              <i data-lucide="sparkles" class="ic-sm"></i><span>${esc(tr('avatar.modeStudio', 'Karakter'))}</span>
            </button>
            <button type="button" class="av-mode-tab ${mainMode === 'upload' ? 'active' : ''}" data-st-mode="upload">
              <i data-lucide="image-plus" class="ic-sm"></i><span>${esc(tr('avatar.modeUpload', 'Upload Foto'))}</span>
            </button>
            ${
              allowCosmetics
                ? `
                  <button type="button" class="av-mode-tab ${mainMode === 'borders' ? 'active' : ''}" data-st-mode="borders">
                    <i data-lucide="frame" class="ic-sm"></i><span>${esc(tr('cosmetic.tabBorders', 'Border Avatar'))}</span>
                    <span class="avf-tab-cnt">${unlockedCount}/${totalCosCount}</span>
                  </button>
                  <button type="button" class="av-mode-tab ${mainMode === 'badges' ? 'active' : ''}" data-st-mode="badges">
                    <i data-lucide="award" class="ic-sm"></i><span>${esc(tr('cosmetic.tabBadges', 'Badge Pencapaian'))}</span>
                    <span class="avf-tab-cnt">${unlockedCount}/${totalCosCount}</span>
                  </button>`
                : ''
            }
          </div>

          <!-- Konten per Mode -->
          <div class="av-studio-body">
            ${
              allowCosmetics && mainMode === 'borders'
                ? renderCosmeticsTabBody('borders')
                : allowCosmetics && mainMode === 'badges'
                  ? renderCosmeticsTabBody('badges')
                  : mainMode === 'initial'
                ? `
                  <div class="av-studio-card p-4">
                    <div class="flex items-center gap-4 flex-wrap">
                      <div class="av-big-ring">${renderUserAvatar({ ...pUser, avatarType: 'initial' }, 96)}</div>
                      <div class="flex-1 min-w-0">
                        <label class="t-xs fw-8 c-muted">${esc(tr('avatar.customInitial', 'INISIAL KUSTOM (1–2 HURUF)'))}</label>
                        <div class="flex items-center gap-2 mt-1">
                          <input type="text" id="stIniInput" class="input" maxlength="2" value="${esc(draft.initials)}" placeholder="EP" style="max-width:96px;text-align:center;font-weight:900;text-transform:uppercase;font-size:18px" />
                          <button type="button" class="btn btn-white btn-sm" data-st-auto-ini>${esc(tr('avatar.autoFromName', 'Otomatis dari Nama'))}</button>
                        </div>
                      </div>
                    </div>

                    <div class="mt-4">
                      <div class="t-xs fw-8 c-muted mb-2">${esc(tr('avatar.colorThemes', '12 TEMA WARNA (GRADIEN & SOLID)'))}</div>
                      <div class="av-theme-grid">
                        ${INITIAL_THEMES.map(
                          (t) => `
                            <button type="button" class="av-swatch ${draft.initialColor === t.bg ? 'active' : ''}" data-st-ini-bg="${esc(t.bg)}" title="${esc(t.label)}" style="background:${t.bg}"></button>`
                        ).join('')}
                      </div>
                    </div>

                    <div class="mt-4">
                      <div class="t-xs fw-8 c-muted mb-2">${esc(tr('avatar.fontStyles', '4 GAYA FONT INISIAL'))}</div>
                      <div class="cols-4 gap-2">
                        ${INITIAL_FONTS.map(
                          (f) => `
                            <button type="button" class="btn ${draft.initialFont === f.id ? 'btn-primary' : 'btn-white'} btn-sm" data-st-ini-font="${f.id}" style="justify-content:center;font-family:${f.family};font-weight:${f.weight}">
                              ${esc(draft.initials || 'EP')} · ${esc(tr(f.labelKey, f.label))}
                            </button>`
                        ).join('')}
                      </div>
                    </div>
                  </div>
                `
                : mainMode === 'studio'
                  ? `
                    <!-- MODE 2: STUDIO KARAKTER -->
                    <div class="av-dark-studio">
                      <div class="av-studio-top">
                        <button type="button" class="av-dark-pill" data-st-rand>
                          <i data-lucide="shuffle" class="ic-xs" style="margin-right:4px"></i>${esc(tr('avatar.random', 'Acak'))}
                        </button>
                      </div>

                      <!-- Stage Pratinjau Karakter Beranimasi (Auto Blink + Breathing + Head Sway + Pet Float) -->
                      <div class="av-builder-stage">
                        ${
                          allowCosmetics && EK.avatarWithFrame && (draft.equipped_border || draft.equipped_badge)
                            ? EK.avatarWithFrame.render(
                                { ...pUser, avatarType: 'builder', avatarConfig: { ...draft, type: 'builder' } },
                                156,
                                { borderId: draft.equipped_border, badgeId: draft.equipped_badge, animated: true, animFxClass: fx }
                              )
                            : renderEkoAvatarCanvas(draft.builder, 156, { animated: true, animFxClass: fx })
                        }
                      </div>

                      ${
                        isTeacherUser
                          ? `
                            <div class="flex items-center justify-center gap-2 flex-wrap mb-3" style="padding:0 12px">
                              ${EDUCATOR_PRESETS.map(
                                (p) => `
                                  <button type="button" class="av-dark-pill" data-st-edu-preset="${esc(p.id)}" style="font-size:11.5px;padding:6px 11px">
                                    ✨ ${esc(p.label)}
                                  </button>`
                              ).join('')}
                            </div>`
                          : ''
                      }

                      <!-- Switcher 2 Tab Utama: AVATAR vs KOSTUM -->
                      <div class="av-duo-switcher">
                        <button type="button" class="av-duo-tab ${builderMainTab === 'avatar' ? 'active' : ''}" data-st-duo="avatar">${esc(tr('avatar.tabAvatar', 'AVATAR'))}</button>
                        <button type="button" class="av-duo-tab ${builderMainTab === 'costumes' ? 'active' : ''}" data-st-duo="costumes">${esc(tr('avatar.tabCostumes', 'KOSTUM'))}</button>
                      </div>

                      ${
                        builderMainTab === 'avatar'
                          ? `
                            <div class="av-cat-bar" role="tablist">
                              ${AVATAR_CATS.map(
                                (c) => `
                                  <button type="button" class="av-cat-btn ${builderCat === c.id ? 'active' : ''}" data-st-cat="${c.id}">
                                    <span>${esc(tr(c.labelKey, c.label))}</span>
                                  </button>`
                              ).join('')}
                            </div>
                            <div class="av-builder-controls">${renderAvatarCategoryControls()}</div>
                          `
                          : `
                            <div class="av-builder-controls">
                              <div class="av-ctrl-title">${esc(tr('avatar.lblSpecialCostumes', 'KOSTUM SPESIAL'))}</div>
                              <div class="av-costume-grid">
                                ${renderVectorTile({ category: 'costume', id: '', label: 'Tanpa Kostum', attr: 'data-st-costume', active: !draft.builder.costume, isNone: true })}
                                ${visibleCostumes.map((c) =>
                                  renderVectorTile({
                                    category: 'costume',
                                    id: c.id,
                                    label: c.label,
                                    attr: 'data-st-costume',
                                    active: draft.builder.costume === c.id,
                                    mountainName: c.mountainName || '',
                                    unlocked: !c.mountainId || mtnUnlockedForCostumes.has(c.id),
                                  })
                                ).join('')}
                              </div>
                            </div>
                          `
                      }
                    </div>
                  `
                  : `
                    <!-- MODE 3: UPLOAD FOTO PERANGKAT -->
                    <div class="av-studio-card p-4">
                      <div class="av-dropzone" id="stDropZone">
                        <input type="file" id="stPhotoInput" accept="image/jpeg,image/png,image/webp" hidden />
                        <div class="flex items-center gap-4 flex-wrap justify-center">
                          <div class="av-big-ring">${renderUserAvatar({ ...pUser, avatarType: draft.uploadDataUrl ? 'upload' : 'initial' }, 96)}</div>
                          <div class="flex-col gap-2" style="max-width:340px">
                            <div class="h-card c-ink">${esc(tr('avatar.uploadTitle', 'Unggah Foto Perangkat'))}</div>
                            <div class="t-xs fw-6 c-muted">${esc(tr('avatar.uploadDesc', 'Tarik & lepas gambar (JPG/PNG/WEBP, maks. 2 MB). Otomatis di-crop persegi 256x256px & disinkronkan ke HP.'))}</div>
                            <div class="flex items-center gap-2 flex-wrap mt-1">
                              <button type="button" class="btn btn-primary btn-sm" id="stPickPhotoBtn">
                                <i data-lucide="upload"></i><span>${esc(tr('avatar.choosePhoto', 'Pilih Foto dari Galeri'))}</span>
                              </button>
                              ${
                                draft.uploadDataUrl
                                  ? `<button type="button" class="btn btn-secondary btn-sm" id="stRemovePhotoBtn" style="color:#DC2626;border-color:#FECACA">
                                       <i data-lucide="trash-2" class="ic-xs"></i><span>${esc(tr('avatar.removePhoto', 'Hapus Foto'))}</span>
                                     </button>`
                                  : ''
                              }
                            </div>
                          </div>
                        </div>
                      </div>

                      ${
                        draft.uploadDataUrl && rawUploadImg
                          ? `
                            <div class="well p-3 mt-3">
                              <div class="t-xs fw-8 c-muted mb-2">${esc(tr('avatar.cropAdjust', 'SESUAIKAN POSISI & ZOOM CROP PERSEGI'))}</div>
                              <div class="cols-3 gap-3">
                                <label class="t-xs fw-7 c-ink2">${esc(tr('avatar.zoomLabel', 'Zoom'))} (${draft.uploadZoom.toFixed(1)}x)
                                  <input type="range" id="stUploadZoom" min="1" max="2.4" step="0.1" value="${draft.uploadZoom}" class="w-full" />
                                </label>
                                <label class="t-xs fw-7 c-ink2">${esc(tr('avatar.shiftXLabel', 'Geser Kiri/Kanan'))}
                                  <input type="range" id="stUploadX" min="-1" max="1" step="0.1" value="${draft.uploadOffsetX}" class="w-full" />
                                </label>
                                <label class="t-xs fw-7 c-ink2">${esc(tr('avatar.shiftYLabel', 'Geser Atas/Bawah'))}
                                  <input type="range" id="stUploadY" min="-1" max="1" step="0.1" value="${draft.uploadOffsetY}" class="w-full" />
                                </label>
                              </div>
                            </div>
                          `
                          : ''
                      }
                    </div>
                  `
            }
          </div>

          <!-- Footer Aksi Simpan -->
          <div class="flex items-center justify-between gap-3 flex-wrap pt-2 av-studio-footer-bar">
            <div class="flex items-center gap-2 av-preview-footer">
              ${renderUserAvatar(pUser, 40)}
              <div class="t-xs fw-7 c-muted">
                ${esc(tr('avatar.activeAvatar', 'Avatar Aktif:'))}
                <b class="c-ink" id="stActiveLabel">${
                  draft.type === 'upload'
                    ? esc(tr('avatar.ownPhoto', 'Foto Pribadi'))
                    : draft.type === 'builder'
                      ? esc(tr('avatar.studioChar', 'Karakter Ekspedisi'))
                      : `${esc(tr('avatar.initialsShort', 'Inisial'))} ${esc(draft.initials)}`
                }</b>
              </div>
            </div>
            <div class="flex items-center gap-2">
              ${opts.showCancelButton ? `<button type="button" data-close class="btn btn-white btn-sm">${esc(tr('common.cancel', 'Batal'))}</button>` : ''}
              <button type="button" data-st-save class="btn btn-primary">
                <i data-lucide="check"></i><span>${esc(tr('avatar.saveBtn', 'Simpan Avatar'))}</span>
              </button>
            </div>
          </div>
        </div>`;

      if (EK.u && EK.u.icons) EK.u.icons(container);
      bindEvents();
    };

    const reprocessUpload = async () => {
      if (!rawUploadImg) return;
      try {
        const res = await cropAndCompressImage(rawUploadImg, {
          zoom: draft.uploadZoom,
          offsetX: draft.uploadOffsetX,
          offsetY: draft.uploadOffsetY,
          size: 256,
        });
        draft.type = 'upload';
        draft.uploadDataUrl = res.dataUrl;
        draw();
      } catch (e) {}
    };

    const handleImageFile = async (file) => {
      if (!file) return;
      try {
        draft.uploadZoom = 1;
        draft.uploadOffsetX = 0;
        draft.uploadOffsetY = 0;
        const res = await cropAndCompressImage(file, { size: 256 });
        rawUploadImg = res.img;
        draft.type = 'upload';
        draft.uploadDataUrl = res.dataUrl;
        if (allowHistory) {
          draft.history = addToHistory(draft.history, draft, ownerUserId);
        }
        draw();
        if (EK.u && EK.u.toast) {
          EK.u.toast('Foto siap disimpan!', { type: 'info', sub: 'Atur zoom/posisi lalu klik Simpan Avatar.' });
        }
      } catch (err) {
        if (EK.u && EK.u.toast) EK.u.toast('Gagal memproses foto', { type: 'error', sub: err.message });
      }
    };

    const applyBuilderChange = (patch, fx = 'eko-av-pop') => {
      draft.type = 'builder';
      draft.builder = normalizeCharacterConfig({ ...draft.builder, ...patch });
      lastAnimFx = fx;
      draw();
    };

    const bindEvents = () => {
      container.querySelectorAll('[data-st-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          mainMode = b.dataset.stMode;
          if (mainMode === 'initial') draft.type = 'initial';
          else if (mainMode === 'studio') draft.type = 'builder';
          else if (mainMode === 'upload' && draft.uploadDataUrl) draft.type = 'upload';
          draw();
        });
      });

      /* Mode 4 & 5: Equip Border Avatar & Badge Pencapaian */
      container.querySelectorAll('[data-st-equip-border]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = b.getAttribute('data-st-equip-border') || '';
          const isLocked = b.getAttribute('data-st-cos-locked') === '1';
          if (val && isLocked) {
            const cname = b.getAttribute('data-st-cos-name') || tr('cosmetic.tabBorders', 'Border Avatar');
            const req = b.getAttribute('data-st-cos-req') || 'Selesaikan pencapaian terkait untuk membuka border ini.';
            if (EK.u && EK.u.toast) EK.u.toast(tr('cosmetic.lockedTitle', `${cname} Terkunci`, { name: cname }), { type: 'info', sub: req });
            return;
          }
          draft.equipped_border = val || null;
          draw();
        });
      });
      container.querySelectorAll('[data-st-equip-badge]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = b.getAttribute('data-st-equip-badge') || '';
          const isLocked = b.getAttribute('data-st-cos-locked') === '1';
          if (val && isLocked) {
            const cname = b.getAttribute('data-st-cos-name') || tr('cosmetic.tabBadges', 'Badge Pencapaian');
            const req = b.getAttribute('data-st-cos-req') || 'Selesaikan pencapaian terkait untuk membuka badge ini.';
            if (EK.u && EK.u.toast) EK.u.toast(tr('cosmetic.lockedTitle', `${cname} Terkunci`, { name: cname }), { type: 'info', sub: req });
            return;
          }
          draft.equipped_badge = val || null;
          draw();
        });
      });

      /* Mode 1: Inisial */
      const iniInp = container.querySelector('#stIniInput');
      iniInp?.addEventListener('input', () => {
        manualInitialOverride = true;
        draft.type = 'initial';
        draft.initials = iniInp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2);
        iniInp.value = draft.initials;
        const nextText = draft.initials || autoInitials(opts.getName ? opts.getName() : userName);
        container.querySelectorAll('.av-big-ring .avatar, .av-preview-footer .avatar').forEach((el) => {
          el.textContent = nextText;
        });
        const lbl = container.querySelector('#stActiveLabel');
        if (lbl) lbl.textContent = `Inisial ${nextText}`;
      });
      container.querySelector('[data-st-auto-ini]')?.addEventListener('click', () => {
        manualInitialOverride = false;
        draft.type = 'initial';
        draft.initials = autoInitials(opts.getName ? opts.getName() : userName);
        draw();
      });
      container.querySelectorAll('[data-st-ini-bg]').forEach((b) => {
        b.addEventListener('click', () => {
          draft.type = 'initial';
          draft.initialColor = b.dataset.stIniBg;
          draw();
        });
      });
      container.querySelectorAll('[data-st-ini-font]').forEach((b) => {
        b.addEventListener('click', () => {
          draft.type = 'initial';
          draft.initialFont = b.dataset.stIniFont;
          draw();
        });
      });

      /* Mode 2: Karakter Vektor 2D Soft-Shaded */
      container.querySelectorAll('[data-st-duo]').forEach((b) => {
        b.addEventListener('click', () => {
          builderMainTab = b.dataset.stDuo;
          draft.type = 'builder';
          draw();
        });
      });
      container.querySelectorAll('[data-st-cat]').forEach((b) => {
        b.addEventListener('click', () => {
          builderCat = b.dataset.stCat;
          draw();
        });
      });
      const guardMountainUnlock = (btn) => {
        if (btn.getAttribute('data-st-mtn-locked') === '1') {
          const mtnName = btn.getAttribute('data-st-mtn-name') || 'gunung ekspedisi terkait';
          const itemLabel = btn.getAttribute('data-st-mtn-item') || 'Item ini';
          if (EK.u && EK.u.toast) {
            EK.u.toast(`${itemLabel} Masih Terkunci 🔒`, {
              type: 'info',
              sub: `Taklukkan ${mtnName} di Ekspedisi Naik Gunung untuk membuka hadiah ini!`,
            });
          }
          return true;
        }
        return false;
      };

      container.querySelectorAll('[data-st-rand]').forEach((b) => {
        b.addEventListener('click', () => {
          applyBuilderChange(vec.randomizeVectorConfig(draft.builder, getUnlockedMountainRewards()), 'eko-av-shuffle');
        });
      });
      container.querySelectorAll('[data-st-edu-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          const preset = EDUCATOR_PRESETS.find((p) => p.id === b.dataset.stEduPreset);
          if (preset) applyBuilderChange(preset.patch, 'eko-av-pop');
        });
      });

      container.querySelectorAll('[data-st-gender]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ gender: b.dataset.stGender }));
      });
      container.querySelectorAll('[data-st-skin]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ skinTone: b.dataset.stSkin }));
      });
      container.querySelectorAll('[data-st-eye-color]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ eyeColor: b.dataset.stEyeColor }));
      });
      container.querySelectorAll('[data-st-eyes]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ eyes: b.dataset.stEyes }));
      });
      container.querySelectorAll('[data-st-brows]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ brows: b.dataset.stBrows }));
      });
      container.querySelectorAll('[data-st-mouth]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ mouth: b.dataset.stMouth }));
      });
      container.querySelectorAll('[data-st-hair-color]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ hairColor: b.dataset.stHairColor }));
      });
      container.querySelectorAll('[data-st-hair]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ hair: b.dataset.stHair }));
      });
      container.querySelectorAll('[data-st-hw-color]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ headwearColor: b.dataset.stHwColor }));
      });
      container.querySelectorAll('[data-st-headwear]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ headwear: b.dataset.stHeadwear });
        });
      });
      container.querySelectorAll('[data-st-outfit-color]').forEach((b) => {
        b.addEventListener('click', () => applyBuilderChange({ outfitColor: b.dataset.stOutfitColor, costume: '' }));
      });
      container.querySelectorAll('[data-st-outfit]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ outfit: b.dataset.stOutfit, costume: '' });
        });
      });
      container.querySelectorAll('[data-st-costume]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ costume: b.dataset.stCostume });
        });
      });
      container.querySelectorAll('[data-st-acc]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ accessory: b.dataset.stAcc });
        });
      });
      container.querySelectorAll('[data-st-bg]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ bg: b.dataset.stBg });
        });
      });
      container.querySelectorAll('[data-st-pet]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ pet: b.dataset.stPet });
        });
      });
      container.querySelectorAll('[data-st-frame]').forEach((b) => {
        b.addEventListener('click', () => {
          if (guardMountainUnlock(b)) return;
          applyBuilderChange({ frame: b.dataset.stFrame });
        });
      });

      /* Mode 3: Upload Foto */
      const fileInput = container.querySelector('#stPhotoInput');
      const dropZone = container.querySelector('#stDropZone');
      container.querySelector('#stPickPhotoBtn')?.addEventListener('click', () => fileInput?.click());
      container.querySelector('#stRemovePhotoBtn')?.addEventListener('click', () => {
        rawUploadImg = null;
        draft.uploadDataUrl = '';
        draft.type = 'initial';
        mainMode = 'initial';
        draw();
        if (EK.u && EK.u.toast) {
          EK.u.toast('Foto dihapus', { type: 'info', sub: 'Kembali ke Avatar Inisial — klik Simpan Avatar untuk menerapkan.' });
        }
      });
      fileInput?.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) handleImageFile(fileInput.files[0]);
      });
      if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
          e.preventDefault();
          dropZone.classList.add('is-drag');
        });
        dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-drag'));
        dropZone.addEventListener('drop', (e) => {
          e.preventDefault();
          dropZone.classList.remove('is-drag');
          const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (f) handleImageFile(f);
        });
      }
      container.querySelector('#stUploadZoom')?.addEventListener('change', (e) => {
        draft.uploadZoom = +e.target.value;
        reprocessUpload();
      });
      container.querySelector('#stUploadX')?.addEventListener('change', (e) => {
        draft.uploadOffsetX = +e.target.value;
        reprocessUpload();
      });
      container.querySelector('#stUploadY')?.addEventListener('change', (e) => {
        draft.uploadOffsetY = +e.target.value;
        reprocessUpload();
      });

      container.querySelector('[data-st-save]')?.addEventListener('click', () => commitSave(!!opts.isModal));
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(container);
      }
    };

    draw();
  }

  function openModal(opts = {}) {
    if (!EK.u || !EK.u.modal) return null;
    const modalTitle = opts.title || tr('avatar.studioTitle', 'Studio Avatar Pendaki');
    const modalSub = opts.subtitle || tr('avatar.studioSub', 'Inisial Kustom, Rakit Karakter, atau Upload Foto');
    const m = EK.u.modal({
      size: 'xl',
      html: `
        <div class="modal-head av-modal-head">
          <button type="button" data-close class="icon-btn av-head-close-left" aria-label="${esc(tr('common.close', 'Tutup'))}"><i data-lucide="x"></i></button>
          <div class="ic-box sm solid t-indigo av-head-desk-ico"><i data-lucide="palette"></i></div>
          <div class="min-w-0 flex-1 av-head-title-block">
            <h3 class="h-card c-ink truncate">${esc(modalTitle)}</h3>
            <div class="t-xs fw-7 c-muted av-head-desk-sub">${esc(modalSub)}</div>
          </div>
          <button type="button" data-st-header-save class="btn btn-primary btn-sm av-head-save-mob">${esc(tr('common.save', 'SIMPAN').toUpperCase())}</button>
          <button type="button" data-close class="icon-btn ml-auto av-head-close-right" aria-label="${esc(tr('common.close', 'Tutup'))}"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body av-modal-body" data-studio-modal-body></div>`,
    });
    if (m.wrap) m.wrap.classList.add('modal-wrap-fullscreen');
    if (m.el) m.el.classList.add('modal-avatar-studio');

    const hostEl = EK.u.$('[data-studio-modal-body]', m.el);
    mount(hostEl, {
      ...opts,
      isModal: true,
      showCancelButton: true,
      onRequestClose: () => m.close(),
    });

    EK.u.$('[data-st-header-save]', m.el)?.addEventListener('click', () => {
      hostEl.querySelector('[data-st-save]')?.click();
    });
    if (EK.i18n && typeof EK.i18n.applyDom === 'function' && m.el) {
      EK.i18n.applyDom(m.el);
    }

    return m;
  }

  EK.avatarStudio = {
    INITIAL_THEMES,
    INITIAL_FONTS,
    DEFAULT_CHARACTER,
    normalizeCharacterConfig,
    historyKeyForUser,
    readHistoryFromLS,
    autoInitials,
    normalizeAvatarConfig,
    renderEkoAvatarCanvas,
    renderUserAvatar,
    triggerVictoryCelebration,
    cropAndCompressImage,
    mount,
    openModal,
  };

  window.renderUserAvatar = renderUserAvatar;
  window.renderEkoAvatarCanvas = renderEkoAvatarCanvas;
  if (EK.u) {
    EK.u.renderUserAvatar = renderUserAvatar;
    EK.u.renderEkoAvatarCanvas = renderEkoAvatarCanvas;
  }
})();
