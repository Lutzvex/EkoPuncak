/* ==========================================================================
   EkoPuncak — Komponen Avatar Guru Terpadu (3 Opsi Seragam dengan Siswa)
   File: src/components/teacher-avatar.js
   - Menggunakan ulang Studio Avatar EkoPuncak (Inisial, Karakter Vektor 2D,
     dan Upload Foto) agar 100% seragam dengan Siswa & sinkron Web <-> Mobile.
   - Kompatibilitas mundur: akun guru lama dengan `teacher_avatar_bg`
     ('blue'/'red') tanpa `avatar_config`/`avatar_url` otomatis tampil sebagai
     Avatar Inisial berwarna Biru (#2563EB) / Merah (#B91C1C).
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const TEACHER_INITIAL_PALETTES = [
    { id: 'emerald', label: 'Hijau Zamrud', hex: '#059669' },
    { id: 'navy', label: 'Navy', hex: '#1E293B' },
    { id: 'blue', label: 'Biru Resmi', hex: '#2563EB' },
    { id: 'maroon', label: 'Merah Marun', hex: '#B91C1C' },
    { id: 'teal', label: 'Teal', hex: '#0F766E' },
    { id: 'indigo', label: 'Indigo', hex: '#4F46E5' },
  ];

  function escHtml(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const TRAILING_DEGREE_RE = /^(?:s\.?pd\.?i?|m\.?pd\.?i?|s\.?e\.?|m\.?e\.?|m\.?si\.?|s\.?si\.?|s\.?sos\.?|m\.?sos\.?|s\.?h\.?|m\.?h\.?|s\.?kom\.?|m\.?kom\.?|s\.?ak\.?|m\.?ak\.?|s\.?ag\.?|m\.?ag\.?|s\.?psi\.?|m\.?psi\.?|s\.?t\.?|m\.?t\.?|s\.?ip\.?|m\.?ip\.?|m\.?m\.?|mba|ph\.?d\.?|gr\.?|b\.?ed\.?|m\.?ed\.?|akt\.?|ca|cpa|dr\.?|dra\.?|drs\.?|prof\.?|ir\.?|s\.?hum\.?|m\.?hum\.?)$/i;

  /**
   * Ekstrak 2 huruf inisial elegan dari nama guru (mengabaikan gelar depan & gelar
   * belakang baik dengan maupun tanpa tanda koma: Dr., Dra., Prof., S.Pd, M.Pd, S.E, M.Si, Gr, dll.).
   */
  function extractTeacherInitials(name, fallback = 'GR') {
    let clean = String(name || '').trim();
    if (!clean) return fallback;
    clean = clean.split(',')[0].trim();
    const prefixRe = /^(prof|dr|dra|drs|ir|kh|ust|ustadz|ustadzah|h|hj|ibu|bapak|pak|bu)\.?\s+/i;
    while (prefixRe.test(clean)) {
      clean = clean.replace(prefixRe, '').trim();
    }
    const parts = clean.split(/\s+/).filter((p) => p && !/^[A-Za-z]\.$/.test(p));
    while (parts.length > 1 && TRAILING_DEGREE_RE.test(parts[parts.length - 1].replace(/[,;()]+/g, ''))) {
      parts.pop();
    }
    if (!parts.length) return fallback;
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function resolveLegacyColor(user) {
    const raw =
      (user && (user.teacherAvatarBg || user.teacher_avatar_bg)) ||
      (user && user.prefs && user.prefs.teacher_avatar_bg) ||
      '';
    if (raw === 'red') return '#B91C1C';
    if (raw === 'blue') return '#2563EB';
    return '#059669';
  }

  function resolvePhotoUrl(user) {
    if (!user || typeof user !== 'object') return '';
    return String(user.avatarUrl || user.avatar_url || user.avatarImage || user.avatar_image || '').trim();
  }

  function buildNormalizedTeacherUser(user = {}) {
    const uObj = user && typeof user === 'object' ? user : {};
    const name = uObj.name || uObj.full_name || uObj.fullName || 'Guru Ekonomi';
    const rawCfg =
      (uObj.avatarConfig && typeof uObj.avatarConfig === 'object' ? uObj.avatarConfig : null) ||
      (uObj.avatar_config && typeof uObj.avatar_config === 'object' ? uObj.avatar_config : null) ||
      null;
    const photoUrl = resolvePhotoUrl(uObj) || (rawCfg && rawCfg.uploadDataUrl) || '';
    const initials = uObj.initials || extractTeacherInitials(name, 'GR');
    const legacyColor = uObj.initialColor || resolveLegacyColor(uObj);
    const hasExplicitCfg = Boolean(rawCfg && rawCfg.type && rawCfg.type !== 'teacher_pasfoto');

    return {
      ...uObj,
      role: 'teacher',
      name,
      avatarInitials: (rawCfg && rawCfg.initials) || uObj.avatarInitials || initials,
      avatarColor: (rawCfg && rawCfg.initialColor) || uObj.avatarColor || legacyColor,
      avatarUrl: photoUrl,
      avatar_url: photoUrl,
      avatarImage: photoUrl,
      avatar_image: photoUrl,
      avatarType: hasExplicitCfg
        ? rawCfg.type
        : photoUrl
          ? 'upload'
          : uObj.avatarType === 'builder'
            ? 'builder'
            : 'initial',
      avatarConfig: hasExplicitCfg
        ? {
            ...rawCfg,
            initials: rawCfg.initials || initials,
            initialColor: rawCfg.initialColor || legacyColor,
          }
        : {
            version: 3,
            type: photoUrl ? 'upload' : uObj.avatarType === 'builder' ? 'builder' : 'initial',
            initials,
            initialColor: uObj.avatarColor || legacyColor,
            initialFont: 'display',
            uploadDataUrl: photoUrl,
            equipped_border: (rawCfg && rawCfg.equipped_border) || uObj.equipped_border || null,
            equipped_badge: (rawCfg && rawCfg.equipped_badge) || uObj.equipped_badge || null,
            unlocked_cosmetics: Array.isArray(rawCfg && rawCfg.unlocked_cosmetics)
              ? rawCfg.unlocked_cosmetics
              : Array.isArray(uObj.unlocked_cosmetics)
                ? uObj.unlocked_cosmetics
                : [],
          },
    };
  }

  /**
   * Render HTML Avatar Guru (Inisial / Karakter Vektor 2D / Upload Foto + Border & Badge)
   * menggunakan renderer universal Studio Avatar EkoPuncak.
   */
  function render(user = {}, size = 44, opts = {}) {
    const px = Math.max(24, Number(size) || 44);
    const normalized = buildNormalizedTeacherUser(user);
    const hasCosmeticBadge = Boolean(
      EK.avatarCosmetics && EK.avatarCosmetics.extractEquippedCosmetics(normalized).equipped_badge
    );
    const showBadge = opts.showBadge !== false && px >= 36 && !hasCosmeticBadge;
    const badgeSize = Math.max(14, Math.round(px * 0.3));

    let innerHtml = '';
    if (EK.avatarStudio && typeof EK.avatarStudio.renderUserAvatar === 'function') {
      innerHtml = EK.avatarStudio.renderUserAvatar(normalized, px, opts.className || '', {
        animated: opts.animated !== false,
      });
    } else {
      const ini = escHtml(normalized.avatarInitials || 'GR');
      const bg = escHtml(normalized.avatarColor || '#059669');
      const fs = Math.max(10, Math.round(px * 0.37));
      innerHtml = normalized.avatarUrl
        ? `<span class="avatar" style="width:${px}px;height:${px}px;padding:0;overflow:hidden;border-radius:999px;display:inline-flex"><img src="${escHtml(normalized.avatarUrl)}" alt="${escHtml(normalized.name)}" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:999px" /></span>`
        : `<span class="avatar" style="width:${px}px;height:${px}px;font-size:${fs}px;background:${bg};color:#FFFFFF;font-weight:800;border-radius:999px;display:inline-flex;align-items:center;justify-content:center">${ini}</span>`;
    }

    if (!showBadge) return innerHtml;

    return `
      <span class="teacher-av-wrap ${opts.className || ''}" style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:${px}px;height:${px}px;border-radius:999px;flex-shrink:0;overflow:visible" data-no-translate="true">
        ${innerHtml}
        <span style="position:absolute;right:-2px;bottom:-2px;width:${badgeSize}px;height:${badgeSize}px;border-radius:999px;background:#059669;border:2px solid #FFFFFF;display:inline-flex;align-items:center;justify-content:center;color:#FFFFFF;box-shadow:0 2px 4px rgba(15,23,42,.22);z-index:3" title="Pendidik EkoPuncak">
          <svg viewBox="0 0 24 24" width="${Math.round(badgeSize * 0.62)}" height="${Math.round(badgeSize * 0.62)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        </span>
      </span>`;
  }

  /**
   * Buka Studio Avatar Guru (3 Tab Seragam dengan Siswa: Inisial, Karakter, Upload Foto).
   */
  function openModal({ user, onUpdated } = {}) {
    const store = EK.store;
    const u = EK.u;
    const currentUser = buildNormalizedTeacherUser(user || (store ? store.get().user : {}) || {});

    if (!EK.avatarStudio || typeof EK.avatarStudio.openModal !== 'function') {
      return null;
    }

    return EK.avatarStudio.openModal({
      user: currentUser,
      isTeacher: true,
      title: 'Studio Avatar Guru',
      subtitle: 'Pilih Inisial, Rakit Karakter Vektor 2D, atau Upload Foto',
      onSave: async (payload) => {
        const fullPatch = {
          ...payload,
          avatarUrl: payload.avatarType === 'upload' ? (payload.avatarUrl || payload.avatarImage || '') : '',
          avatar_url: payload.avatarType === 'upload' ? (payload.avatarUrl || payload.avatarImage || '') : '',
          avatarImage: payload.avatarType === 'upload' ? (payload.avatarImage || payload.avatarUrl || '') : '',
          avatar_image: payload.avatarType === 'upload' ? (payload.avatarImage || payload.avatarUrl || '') : '',
        };

        if (store && typeof store.updateProfile === 'function') {
          store.updateProfile(fullPatch);
        } else if (store && typeof store.updateUser === 'function') {
          store.updateUser(fullPatch);
        }

        const uid = currentUser.id || (store && store.get().user && store.get().user.id);
        if (uid && EK.teacherService && typeof EK.teacherService.updateTeacherProfile === 'function') {
          const avCfgToSave = {
            ...(fullPatch.avatarConfig && typeof fullPatch.avatarConfig === 'object' ? fullPatch.avatarConfig : {}),
            type: fullPatch.avatarType || 'initial',
            initials: fullPatch.avatarInitials || '',
            initialColor: fullPatch.avatarColor || '#059669',
            equipped_border: (fullPatch.avatarConfig && fullPatch.avatarConfig.equipped_border) || null,
            equipped_badge: (fullPatch.avatarConfig && fullPatch.avatarConfig.equipped_badge) || null,
            unlocked_cosmetics: Array.isArray(fullPatch.avatarConfig && fullPatch.avatarConfig.unlocked_cosmetics)
              ? fullPatch.avatarConfig.unlocked_cosmetics
              : [],
          };
          await EK.teacherService.updateTeacherProfile(uid, {
            avatar_url: fullPatch.avatarUrl,
            avatar_config: avCfgToSave,
          }).catch((err) => {
            console.error('[EkoPuncak TeacherAvatar] Gagal menyimpan avatar guru ke public.profiles:', err);
          });
        }
        if (EK.db && typeof EK.db.syncProfile === 'function' && store) {
          EK.db.syncProfile(store.get()).catch(() => {});
        }

        if (u && u.toast) {
          u.toast('Avatar guru berhasil diperbarui!', {
            type: 'success',
            sub: 'Perubahan langsung sinkron ke Portal Guru Web & Mobile.',
          });
        }
        if (typeof onUpdated === 'function') onUpdated(fullPatch);
      },
    });
  }

  EK.teacherAvatar = {
    PALETTES: TEACHER_INITIAL_PALETTES,
    extractTeacherInitials,
    resolveLegacyColor,
    resolvePhotoUrl,
    buildNormalizedTeacherUser,
    render,
    openModal,
  };
})();
