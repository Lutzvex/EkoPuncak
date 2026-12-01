/* ==========================================================================
   EkoPuncak — Komponen Komposit AvatarWithFrame (Web)
   File: src/components/avatar-with-frame.js
   - 3 Lapisan Presisi di segala ukuran (sm, md, lg, xl, atau angka px):
     * Lapisan 1 (Dalam): Avatar user (Inisial / Karakter / Upload Foto)
       72% x 72% dengan border-radius: 18% saat memakai Border; lingkaran penuh
       jika borderId === null.
     * Lapisan 2 (Bingkai): PNG Border Avatar menimpa penuh (inset: 0, 100%, contain)
     * Lapisan 3 (Emblem Badge): PNG Badge kecil di sudut kanan bawah + tooltip
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const SIZE_PRESETS = Object.freeze({
    xs: 28,
    sm: 36,
    md: 48,
    lg: 72,
    xl: 116,
  });

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  function resolveSizePx(size) {
    if (typeof size === 'string' && SIZE_PRESETS[size]) return SIZE_PRESETS[size];
    return Math.max(20, Number(size) || 40);
  }

  function render(userOrCfg, size = 'md', opts = {}) {
    const px = resolveSizePx(size);
    const cos = EK.avatarCosmetics;
    const eq = cos && typeof cos.extractEquippedCosmetics === 'function'
      ? cos.extractEquippedCosmetics(userOrCfg)
      : { equipped_border: null, equipped_badge: null };

    const isTeacher = Boolean(
      opts.isTeacher ||
      (userOrCfg && typeof userOrCfg === 'object' && userOrCfg.role === 'teacher')
    );

    const borderId = isTeacher
      ? null
      : opts.borderId !== undefined
        ? (cos ? cos.sanitizeCosmeticId(opts.borderId) : null)
        : eq.equipped_border;
    const badgeId = isTeacher
      ? null
      : opts.badgeId !== undefined
        ? (cos ? cos.sanitizeCosmeticId(opts.badgeId) : null)
        : eq.equipped_badge;

    const borderUrl = borderId && cos ? cos.getBorderAsset(borderId) : '';
    const borderMeta = borderId && cos ? cos.getCosmeticById(borderId) : null;
    const showBadge = !isTeacher && opts.showBadge !== false;
    const badgeUrl = showBadge && badgeId && cos ? cos.getBadgeAsset(badgeId) : '';
    const badgeMeta = showBadge && badgeId && cos ? cos.getCosmeticById(badgeId) : null;

    const hasBorder = Boolean(borderUrl);
    /* 78% inset + 14% rounded-square fills all 8 ornate border PNG openings edge-to-edge without corner gaps or outer leaks */
    const innerPx = hasBorder ? Math.max(16, Math.round(px * 0.78)) : px;

    let innerHtml = '';
    if (EK.avatarStudio && typeof EK.avatarStudio.renderUserAvatar === 'function') {
      innerHtml = EK.avatarStudio.renderUserAvatar(userOrCfg, innerPx, '', {
        ...opts,
        raw: true,
        roundedSquare: hasBorder,
      });
    } else {
      const ini = String((userOrCfg && userOrCfg.avatarInitials) || 'EP').slice(0, 2).toUpperCase();
      innerHtml = `<span class="avatar" style="width:${innerPx}px;height:${innerPx}px;border-radius:${hasBorder ? '14%' : '50%'};background:#059669;color:#fff;font-size:${Math.max(10, Math.round(innerPx * 0.37))}px">${esc(ini)}</span>`;
    }

    const extraCls = opts.extraClass ? ` ${esc(opts.extraClass)}` : '';
    const borderLayer = hasBorder
      ? `<img src="${esc(borderUrl)}" alt="${esc((borderMeta && borderMeta.name) || 'Border Avatar')}" class="avf-border-img" draggable="false" decoding="async" />`
      : '';

    const badgePx = Math.max(14, Math.min(44, Math.round(px * (px >= 72 ? 0.34 : 0.4))));
    const badgeLayer = badgeUrl
      ? `<span class="avf-badge-wrap" style="width:${badgePx}px;height:${badgePx}px" title="Pencapaian: ${esc((badgeMeta && badgeMeta.name) || 'Badge')}" data-badge-tooltip="${esc((badgeMeta && badgeMeta.name) || 'Badge')}" data-badge-id="${esc(badgeId)}">
           <img src="${esc(badgeUrl)}" alt="${esc((badgeMeta && badgeMeta.name) || 'Badge Pencapaian')}" class="avf-badge-img" draggable="false" decoding="async" />
         </span>`
      : '';

    return `
      <span class="avf-wrap ${hasBorder ? 'has-border' : 'no-border'}${badgeUrl ? ' has-badge' : ''}${extraCls}"
        data-avatar-with-frame="true"
        ${borderId ? `data-border-id="${esc(borderId)}"` : ''}
        ${badgeId ? `data-badge-id="${esc(badgeId)}"` : ''}
        style="width:${px}px;height:${px}px">
        <span class="avf-inner ${hasBorder ? 'is-framed' : 'is-round'}" style="width:${hasBorder ? '78%' : '100%'};height:${hasBorder ? '78%' : '100%'};border-radius:${hasBorder ? '14%' : '50%'}">
          ${innerHtml}
        </span>
        ${borderLayer}
        ${badgeLayer}
      </span>`;
  }

  function renderBadgeInline(userOrBadgeId, sizePx = 18) {
    const cos = EK.avatarCosmetics;
    if (!cos) return '';
    const badgeId = typeof userOrBadgeId === 'string'
      ? cos.sanitizeCosmeticId(userOrBadgeId)
      : cos.extractEquippedCosmetics(userOrBadgeId).equipped_badge;
    if (!badgeId) return '';
    const url = cos.getBadgeAsset(badgeId);
    const meta = cos.getCosmeticById(badgeId);
    if (!url) return '';
    const px = Math.max(14, Number(sizePx) || 18);
    return `<span class="avf-inline-badge" style="width:${px}px;height:${px}px" title="Pencapaian: ${esc((meta && meta.name) || 'Badge')}"><img src="${esc(url)}" alt="${esc((meta && meta.name) || 'Badge')}" class="avf-badge-img" draggable="false" decoding="async" /></span>`;
  }

  const api = Object.freeze({
    SIZE_PRESETS,
    resolveSizePx,
    render,
    renderBadgeInline,
  });

  EK.avatarWithFrame = api;
  window.AvatarWithFrame = api;
  if (EK.u) {
    EK.u.renderAvatarWithFrame = render;
    EK.u.renderBadgeInline = renderBadgeInline;
  }
})();
