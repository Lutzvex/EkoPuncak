/* =========================================================
   EkoPuncak — Shared UI Illustrations & Visual Components
   (Maskot Pendaki, Ring Gauge, Hero Art, Video Thumbnail SVG)
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const ui = {};

  /* Ring progress SVG (GO Expert style) */
  ui.ring = (pct, size = 84, stroke = 9, color = '#10B981', innerHTML = '') => {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - p / 100);
    return `
      <div class="ring" style="width:${size}px;height:${size}px">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#E9EDF2" stroke-width="${stroke}"/>
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
        </svg>
        <div class="ring-label">${innerHTML || `<span class="display fw-9 t-lg c-ink">${p}%</span>`}</div>
      </div>`;
  };

  /* Maskot Pendaki EkoPuncak (SVG karakter ramah ala Duolingo) */
  ui.climberSVG = (size = 58, accent = '#10B981') => `
    <svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" class="mascot">
      <ellipse cx="48" cy="88" rx="24" ry="5" fill="rgba(15,23,42,0.16)"/>
      <!-- Tas ransel -->
      <rect x="20" y="38" width="16" height="28" rx="7" fill="#D97706" stroke="#1E293B" stroke-width="3"/>
      <!-- Badan jaket -->
      <path d="M30 46C30 39 36 35 48 35C60 35 66 39 66 46V68C66 72 62 75 58 75H38C34 75 30 72 30 68V46Z" fill="${accent}" stroke="#1E293B" stroke-width="3.2"/>
      <!-- Syal kuning -->
      <path d="M33 42C38 46 58 46 63 42L60 50C52 53 44 53 36 50L33 42Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2.6"/>
      <!-- Kepala -->
      <circle cx="48" cy="26" r="15" fill="#FDE68A" stroke="#1E293B" stroke-width="3.2"/>
      <!-- Topi rimba / helm pendaki -->
      <path d="M32 23C33 13 40 9 48 9C56 9 63 13 64 23H32Z" fill="${accent}" stroke="#1E293B" stroke-width="3"/>
      <rect x="28" y="21" width="40" height="5" rx="2.5" fill="#059669" stroke="#1E293B" stroke-width="2.5"/>
      <!-- Mata & senyum -->
      <circle cx="43" cy="28" r="2.2" fill="#1E293B"/>
      <circle cx="53" cy="28" r="2.2" fill="#1E293B"/>
      <path d="M44 33C46 35.5 50 35.5 52 33" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Tongkat pendaki & bendera kecil -->
      <line x1="72" y1="22" x2="72" y2="82" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
      <path d="M72 22L88 28L72 34V22Z" fill="#EF4444" stroke="#1E293B" stroke-width="2.5"/>
      <!-- Sepatu -->
      <rect x="35" y="74" width="11" height="10" rx="4" fill="#475569" stroke="#1E293B" stroke-width="2.8"/>
      <rect x="50" y="74" width="11" height="10" rx="4" fill="#475569" stroke="#1E293B" stroke-width="2.8"/>
    </svg>`;

  /* Ilustrasi Hero Gunung Cerah (Ruangguru x Duolingo) */
  ui.heroMountainArt = () => `
    <svg class="hero-art" viewBox="0 0 420 260" fill="none" preserveAspectRatio="xMaxYMax slice">
      <circle cx="330" cy="58" r="32" fill="#FDE68A"/>
      <circle cx="330" cy="58" r="23" fill="#F59E0B"/>
      <!-- Awan -->
      <g fill="#FFFFFF" opacity="0.9">
        <rect x="190" y="42" width="74" height="22" rx="11"/>
        <circle cx="214" cy="42" r="14"/><circle cx="238" cy="38" r="16"/>
      </g>
      <!-- Gunung belakang -->
      <path d="M90 260L210 96L325 260H90Z" fill="#A7F3D0"/>
      <path d="M210 96L242 142L224 148L210 132L196 148L178 142L210 96Z" fill="#FFFFFF"/>
      <!-- Gunung utama -->
      <path d="M180 260L315 58L445 260H180Z" fill="#34D399"/>
      <path d="M315 58L445 260H322L298 140L315 58Z" fill="#10B981"/>
      <!-- Puncak salju -->
      <path d="M315 58L280 110L298 104L312 118L326 102L348 112L315 58Z" fill="#FFFFFF"/>
      <!-- Jalur putus-putus -->
      <path d="M245 248C260 212 315 200 296 168C280 140 322 122 315 88" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>
      <!-- Bendera puncak -->
      <line x1="315" y1="26" x2="315" y2="62" stroke="#1E293B" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M315 26L346 36L315 46V26Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2.5"/>
    </svg>`;

  /* Perisai Kasta Liga Ekonomi (Delegasi ke <LeagueRankEmblem /> PNG transparan) */
  ui.leagueShield = (tier = {}, size = 84) => {
    if (EK.rankEmblem && typeof EK.rankEmblem.render === 'function') {
      return EK.rankEmblem.render({ tier, size, showGlow: true });
    }
    const id = (tier && tier.id) || 'bronze';
    return `<span class="rank-emblem-wrap rank-tier-${id}" style="--re-size:${size}px"><img src="public/assets/ranks/rank_${id}.png" alt="Liga ${id}" class="rank-emblem-img" width="${size}" height="${size}" /></span>`;
  };

  /* Ilustrasi SVG untuk kartu Video AI (Ruangguru style) */
  ui.videoThumbSVG = (id, kelas = 10) => {
    const palette = kelas === 10
      ? { bg1: '#E0F2FE', bg2: '#BAE6FD', pri: '#0284C7', sec: '#10B981', acc: '#F59E0B' }
      : kelas === 11
      ? { bg1: '#E0E7FF', bg2: '#C7D2FE', pri: '#4F46E5', sec: '#0EA5E9', acc: '#F97316' }
      : { bg1: '#D1FAE5', bg2: '#A7F3D0', pri: '#059669', sec: '#6366F1', acc: '#F59E0B' };

    if (id === 'demand-supply') {
      return `<svg class="thumb-art" viewBox="0 0 400 225" fill="none">
        <rect width="400" height="225" fill="${palette.bg1}"/>
        <circle cx="340" cy="40" r="70" fill="${palette.bg2}"/>
        <g stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4 4">
          <line x1="60" y1="60" x2="340" y2="60"/><line x1="60" y1="110" x2="340" y2="110"/><line x1="60" y1="160" x2="340" y2="160"/>
        </g>
        <line x1="60" y1="35" x2="60" y2="185" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="60" y1="185" x2="345" y2="185" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M85 55Q200 115 315 170" stroke="${palette.pri}" stroke-width="5" stroke-linecap="round"/>
        <path d="M85 170Q200 115 315 55" stroke="${palette.sec}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="200" cy="113" r="9" fill="${palette.acc}" stroke="#fff" stroke-width="3"/>
        <rect x="214" y="88" width="56" height="24" rx="7" fill="#1E293B"/>
        <text x="242" y="104" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">E* (P,Q)</text>
      </svg>`;
    }
    if (id === 'circular-flow') {
      return `<svg class="thumb-art" viewBox="0 0 400 225" fill="none">
        <rect width="400" height="225" fill="${palette.bg1}"/>
        <ellipse cx="200" cy="112" rx="125" ry="66" stroke="${palette.pri}" stroke-width="4" stroke-dasharray="8 6"/>
        <rect x="34" y="88" width="76" height="48" rx="12" fill="#fff" stroke="${palette.pri}" stroke-width="3"/>
        <text x="72" y="116" text-anchor="middle" fill="#1E293B" font-size="13" font-weight="900">RTK</text>
        <rect x="290" y="88" width="76" height="48" rx="12" fill="#fff" stroke="${palette.sec}" stroke-width="3"/>
        <text x="328" y="116" text-anchor="middle" fill="#1E293B" font-size="13" font-weight="900">RTP</text>
        <rect x="155" y="24" width="90" height="40" rx="10" fill="${palette.acc}"/>
        <text x="200" y="49" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">PEMERINTAH</text>
        <rect x="155" y="162" width="90" height="40" rx="10" fill="#6366F1"/>
        <text x="200" y="187" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">LUAR NEGERI</text>
      </svg>`;
    }
    if (id === 'monetary-fiscal') {
      return `<svg class="thumb-art" viewBox="0 0 400 225" fill="none">
        <rect width="400" height="225" fill="${palette.bg1}"/>
        <path d="M110 165 A 90 90 0 0 1 290 165" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        <path d="M110 165 A 90 90 0 0 1 255 92" stroke="${palette.pri}" stroke-width="22" stroke-linecap="round"/>
        <line x1="200" y1="165" x2="245" y2="100" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>
        <circle cx="200" cy="165" r="11" fill="#1E293B"/>
        <rect x="135" y="178" width="130" height="28" rx="8" fill="#1E293B"/>
        <text x="200" y="196" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">BI-RATE &amp; PAJAK</text>
      </svg>`;
    }
    if (id === 'accounting-scale') {
      return `<svg class="thumb-art" viewBox="0 0 400 225" fill="none">
        <rect width="400" height="225" fill="${palette.bg1}"/>
        <rect x="160" y="182" width="80" height="14" rx="6" fill="#334155"/>
        <line x1="200" y1="62" x2="200" y2="182" stroke="#334155" stroke-width="6"/>
        <line x1="95" y1="82" x2="305" y2="82" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
        <rect x="65" y="105" width="70" height="44" rx="10" fill="${palette.pri}"/>
        <text x="100" y="132" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">ASET</text>
        <rect x="265" y="105" width="70" height="44" rx="10" fill="${palette.acc}"/>
        <text x="300" y="132" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">U + M</text>
      </svg>`;
    }
    return `<svg class="thumb-art" viewBox="0 0 400 225" fill="none">
      <rect width="400" height="225" fill="${palette.bg1}"/>
      <rect x="40" y="55" width="90" height="115" rx="12" fill="#fff" stroke="${palette.pri}" stroke-width="3"/>
      <rect x="155" y="55" width="90" height="115" rx="12" fill="#fff" stroke="#6366F1" stroke-width="3"/>
      <rect x="270" y="55" width="90" height="115" rx="12" fill="#fff" stroke="#F59E0B" stroke-width="3"/>
      <text x="85" y="85" text-anchor="middle" fill="#1E293B" font-size="11" font-weight="900">JURNAL</text>
      <text x="200" y="85" text-anchor="middle" fill="#1E293B" font-size="11" font-weight="900">BUKU BESAR</text>
      <text x="315" y="85" text-anchor="middle" fill="#1E293B" font-size="11" font-weight="900">NERACA</text>
    </svg>`;
  };

  EK.ui = ui;
})();
