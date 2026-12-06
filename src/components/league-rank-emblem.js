// Global <LeagueRankEmblem /> Component (Web)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.components = EK.components || {};

(function () {
  const EK = window.EK;

  const TIER_META = Object.freeze({
    bronze: {
      id: 'bronze',
      name: 'Liga Perunggu',
      shortName: 'Perunggu',
      src: 'public/assets/ranks/rank_bronze.png',
      glow: '#CD7F32',
      glow2: '#F59E0B',
      glowRgba: 'rgba(205, 127, 50, 0.45)',
      bannerLight: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 46%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(180, 83, 9, 0.28) 0%, rgba(205, 127, 50, 0.14) 50%, var(--bg-card, #111827) 100%)',
      border: '#F59E0B',
      accent: '#C26D24',
    },
    silver: {
      id: 'silver',
      name: 'Liga Perak',
      shortName: 'Perak',
      src: 'public/assets/ranks/rank_silver.png',
      glow: '#38BDF8',
      glow2: '#94A3B8',
      glowRgba: 'rgba(56, 189, 248, 0.42)',
      bannerLight: 'linear-gradient(135deg, #F1F5F9 0%, #E0F2FE 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(148, 163, 184, 0.24) 0%, rgba(56, 189, 248, 0.14) 50%, var(--bg-card, #111827) 100%)',
      border: '#94A3B8',
      accent: '#475569',
    },
    gold: {
      id: 'gold',
      name: 'Liga Emas',
      shortName: 'Emas',
      src: 'public/assets/ranks/rank_gold.png',
      glow: '#F59E0B',
      glow2: '#FBBF24',
      glowRgba: 'rgba(245, 158, 11, 0.48)',
      bannerLight: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(245, 158, 11, 0.26) 0%, rgba(251, 191, 36, 0.12) 50%, var(--bg-card, #111827) 100%)',
      border: '#F59E0B',
      accent: '#D97706',
    },
    sapphire: {
      id: 'sapphire',
      name: 'Liga Safir',
      shortName: 'Safir',
      src: 'public/assets/ranks/rank_sapphire.png',
      glow: '#2563EB',
      glow2: '#38BDF8',
      glowRgba: 'rgba(37, 99, 235, 0.48)',
      bannerLight: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(37, 99, 235, 0.30) 0%, rgba(56, 189, 248, 0.14) 50%, var(--bg-card, #111827) 100%)',
      border: '#3B82F6',
      accent: '#2563EB',
    },
    emerald: {
      id: 'emerald',
      name: 'Liga Zamrud',
      shortName: 'Zamrud',
      src: 'public/assets/ranks/rank_emerald.png',
      glow: '#10B981',
      glow2: '#FBBF24',
      glowRgba: 'rgba(16, 185, 129, 0.50)',
      bannerLight: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(16, 185, 129, 0.28) 0%, rgba(251, 191, 36, 0.12) 50%, var(--bg-card, #111827) 100%)',
      border: '#10B981',
      accent: '#059669',
    },
    diamond: {
      id: 'diamond',
      name: 'Liga Berlian',
      shortName: 'Berlian',
      src: 'public/assets/ranks/rank_diamond.png',
      glow: '#38BDF8',
      glow2: '#F59E0B',
      glowRgba: 'rgba(56, 189, 248, 0.54)',
      bannerLight: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(14, 165, 233, 0.30) 0%, rgba(245, 158, 11, 0.14) 50%, var(--bg-card, #111827) 100%)',
      border: '#38BDF8',
      accent: '#0284C7',
    },
    zenith: {
      id: 'zenith',
      name: 'Liga Zenit',
      shortName: 'Zenit',
      src: 'public/assets/ranks/rank_zenith.png',
      glow: '#A855F7',
      glow2: '#F59E0B',
      glowRgba: 'rgba(168, 85, 247, 0.56)',
      bannerLight: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 48%, var(--bg-card, #FFFFFF) 100%)',
      bannerDark: 'linear-gradient(135deg, rgba(147, 51, 234, 0.34) 0%, rgba(245, 158, 11, 0.16) 50%, var(--bg-card, #111827) 100%)',
      border: '#A855F7',
      accent: '#7E22CE',
    },
  });

  function normalizeTier(tier) {
    if (tier && typeof tier === 'object') {
      tier = tier.id || tier.slug || tier.leagueTier || tier.name || tier.label || 'bronze';
    }
    const s = String(tier || 'bronze').toLowerCase().trim();
    if (s.includes('zenit') || s.includes('zenith')) return 'zenith';
    if (s.includes('berlian') || s.includes('diamond')) return 'diamond';
    if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
    if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
    if (s.includes('emas') || s.includes('gold')) return 'gold';
    if (s.includes('perak') || s.includes('silver')) return 'silver';
    return 'bronze';
  }

  function getTierMeta(tier) {
    return TIER_META[normalizeTier(tier)] || TIER_META.bronze;
  }

  function esc(str) {
    return EK.u && EK.u.esc
      ? EK.u.esc(str)
      : String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Render HTML `<LeagueRankEmblem />`
  function render(tierOrProps, sizeArg, optsArg) {
    let props;
    if (tierOrProps && typeof tierOrProps === 'object' && ('tier' in tierOrProps || 'size' in tierOrProps || 'showGlow' in tierOrProps)) {
      props = tierOrProps;
    } else {
      props = { ...(optsArg || {}), tier: tierOrProps, size: sizeArg };
    }

    const meta = getTierMeta(props.tier);
    const size = Math.max(16, Number(props.size) || 48);
    const showGlow = props.showGlow !== undefined ? Boolean(props.showGlow) : size >= 40;
    const locked = Boolean(props.locked);
    const animate = props.animate !== undefined && props.animate !== null
      ? Boolean(props.animate)
      : (size >= 64 && !locked);
    const locLeagueName = (id, fb) =>
      EK.i18n && typeof EK.i18n.localizeLeague === 'function' ? EK.i18n.localizeLeague(id, fb) : fb;
    const alt = props.alt || locLeagueName(meta.id, meta.name);
    const extraCls = props.className ? ` ${props.className}` : '';

    const cls = [
      'rank-emblem-wrap',
      `rank-tier-${meta.id}`,
      showGlow && !locked ? 'is-glow' : '',
      animate && !locked ? 'is-animated' : '',
      locked ? 'is-locked' : '',
    ].filter(Boolean).join(' ') + extraCls;

    const style = `--re-size:${size}px;--re-glow:${meta.glow};--re-glow2:${meta.glow2};--re-glow-rgba:${meta.glowRgba}`;
    return `<span class="${cls}" style="${style}" data-rank-emblem="${meta.id}" title="${esc(alt)}">` +
      `<img src="${esc(meta.src)}" alt="${esc(alt)}" class="rank-emblem-img" width="${size}" height="${size}" decoding="async" />` +
      `</span>`;
  }

  function openRankUpModal(newLeague, prevLeague) {
    const u = EK.u;
    if (!u || typeof u.modal !== 'function') return null;
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const locLeagueName = (lg, fb) => {
      const id = (lg && (lg.id || lg.slug || lg.name)) || fb;
      return EK.i18n && typeof EK.i18n.localizeLeague === 'function' ? EK.i18n.localizeLeague(id, (lg && lg.name) || fb) : ((lg && lg.name) || fb);
    };
    const meta = getTierMeta(newLeague);
    const titleName = locLeagueName(newLeague, meta.name);
    const prevName = prevLeague ? locLeagueName(prevLeague, prevLeague.name || '') : '';
    const xpRange = newLeague && Number.isFinite(newLeague.minXP)
      ? `${u.num ? u.num(newLeague.minXP, 0) : newLeague.minXP}+ XP`
      : '';

    const m = u.modal({
      size: 'sm',
      dismissible: true,
      modalClass: `modal-rank-up rank-tier-${meta.id}`,
      html: `
        <div class="rank-up-body" data-i18n-static="true" style="--re-glow:${meta.glow};--re-glow2:${meta.glow2};--re-glow-rgba:${meta.glowRgba}">
          <button type="button" data-close class="icon-btn rank-up-close" aria-label="${esc(t('common.close'))}"><i data-lucide="x"></i></button>
          <div class="rank-up-kicker">${esc(t('rankUp.kicker'))}</div>
          <div class="rank-up-emblem-stage">
            <div class="rank-up-aura" aria-hidden="true"></div>
            ${render({ tier: meta.id, size: 120, showGlow: true, animate: true })}
          </div>
          <h2 class="h-page c-ink mt-3">${esc(t('rankUp.title', { league: titleName }))}</h2>
          <p class="t-sm fw-7 c-muted mt-2">
            ${esc(prevName ? t('rankUp.descWithPrev', { prev: prevName, league: titleName, xp: xpRange ? ` (${xpRange})` : '' }) : t('rankUp.descNoPrev', { league: titleName, xp: xpRange ? ` (${xpRange})` : '' }))}
          </p>
          <div class="rank-up-actions mt-5">
            <button type="button" data-close class="btn btn-primary w-full">
              <i data-lucide="sparkles"></i><span>${esc(t('rankUp.ctaBtn'))}</span>
            </button>
          </div>
        </div>`,
    });
    if (typeof u.confetti === 'function') u.confetti(160);
    return m;
  }

  const api = {
    TIER_META,
    normalizeTier,
    getTierMeta,
    render,
    openRankUpModal,
  };

  EK.components.LeagueRankEmblem = api;
  EK.rankEmblem = api;
  window.LeagueRankEmblem = api;
})();
