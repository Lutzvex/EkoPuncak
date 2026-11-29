/* ==========================================================================
   EkoPuncak Web — Komponen Global Resmi Maskot Pendaki "Raka"
   File: src/components/raka-mascot.js
   --------------------------------------------------------------------------
   Desain SVG 100% IDENTIK pixel-for-pixel dengan RakaMascot di Mobile
   (WelcomeOnboardingScreen & seluruh menu Naik Gunung):
   - Kupluk biru-ungu (#4F46E5 -> #312E81) + brim (#6366F1) + pom-pom kuning-oranye
     (#F59E0B) + emblem segitiga puncak putih di dahi
   - Rompi hijau emerald (#10B981 -> #047857) + syal emas (#F59E0B) +
     lencana kompas bulat putih-emerald di dada
   - Ransel & lengan bernuansa oranye (#EA580C / #F97316 / #FDBA74)
   Mendukung mood: 'happy' | 'wave' | 'think' | 'epic'
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  let idCounter = 0;

  function normalizeMood(raw) {
    const m = String(raw || 'wave').toLowerCase();
    if (m === 'waving' || m === 'pose_wave') return 'wave';
    if (m === 'celebrate' || m === 'excited' || m === 'pose_celebrate') return 'happy';
    if (m === 'coach' || m === 'pose_think') return 'think';
    if (m === 'pose_ready') return 'epic';
    if (m === 'happy' || m === 'wave' || m === 'think' || m === 'epic') return m;
    return 'wave';
  }

  function renderRakaMascot(size = 56, mood = 'wave', opts = {}) {
    idCounter += 1;
    const px = Math.max(24, Number(size) || 56);
    const normMood = normalizeMood(mood);
    const coatId = `rakaCoat_${idCounter}`;
    const beanieId = `rakaBeanie_${idCounter}`;
    const animated = opts.animated !== false;
    const extraClass = opts.className ? ` ${opts.className}` : '';

    let eyesSvg = `
      <circle cx="51" cy="46" r="3.4" fill="#0F172A" />
      <circle cx="69" cy="46" r="3.4" fill="#0F172A" />
      <circle cx="52.2" cy="44.8" r="1.1" fill="#FFFFFF" />
      <circle cx="70.2" cy="44.8" r="1.1" fill="#FFFFFF" />`;

    if (normMood === 'happy') {
      eyesSvg = `
        <path d="M47 46 Q51 41 55 46" stroke="#0F172A" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M65 46 Q69 41 73 46" stroke="#0F172A" stroke-width="3" stroke-linecap="round" fill="none" />`;
    } else if (normMood === 'epic') {
      eyesSvg = `
        <path d="M46 41 L55 43.5" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round" />
        <path d="M74 41 L65 43.5" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round" />
        <circle cx="51" cy="47.5" r="3.4" fill="#0F172A" />
        <circle cx="69" cy="47.5" r="3.4" fill="#0F172A" />
        <circle cx="52.2" cy="46.2" r="1.2" fill="#FDE047" />
        <circle cx="70.2" cy="46.2" r="1.2" fill="#FDE047" />`;
    } else if (normMood === 'think') {
      eyesSvg = `
        <path d="M47 41.5 Q51 40 55 41.5" stroke="#334155" stroke-width="2" stroke-linecap="round" fill="none" />
        <path d="M65 40 Q69 38.5 73 40.5" stroke="#334155" stroke-width="2" stroke-linecap="round" fill="none" />
        <circle cx="52" cy="46" r="3.2" fill="#0F172A" />
        <circle cx="70" cy="46" r="3.2" fill="#0F172A" />
        <circle cx="53.2" cy="44.8" r="1.1" fill="#FFFFFF" />
        <circle cx="71.2" cy="44.8" r="1.1" fill="#FFFFFF" />`;
    }

    let smileSvg = `<path d="M52 54 Q60 60 68 54" stroke="#9A3412" stroke-width="2.6" stroke-linecap="round" fill="none" />`;
    if (normMood === 'happy') {
      smileSvg = `<path d="M52 54 Q60 63 68 54 Z" fill="#E11D48" stroke="#9F1239" stroke-width="1.5" />`;
    } else if (normMood === 'think') {
      smileSvg = `<path d="M55 55.5 Q60 57.5 66 54.5" stroke="#9A3412" stroke-width="2.4" stroke-linecap="round" fill="none" />`;
    } else if (normMood === 'epic') {
      smileSvg = `<path d="M52 54.5 Q61 60.5 69 53" stroke="#9A3412" stroke-width="2.7" stroke-linecap="round" fill="none" />`;
    }

    const epicAura = normMood === 'epic'
      ? `<circle cx="60" cy="58" r="50" fill="rgba(245, 158, 11, 0.14)" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="5,5" />`
      : '';

    const sparkleBadge = (normMood === 'happy' || normMood === 'epic') && px >= 44
      ? `<span aria-hidden="true" style="position:absolute;top:-2px;right:-2px;font-size:${Math.max(10, Math.round(px * 0.22))}px;line-height:1;pointer-events:none;">✨</span>`
      : '';

    const rightHandY = normMood === 'wave' ? 74 : 84;
    const animStyle = animated ? 'animation:ekoAvBreathe 2.8s ease-in-out infinite;' : '';

    return `
      <span class="raka-mascot-wrap${extraClass}" data-raka-mascot="true" data-raka-mood="${normMood}" style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:${px}px;height:${px}px;flex-shrink:0;${animStyle}">
        <svg width="${px}" height="${px}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Maskot Raka EkoPuncak">
          <defs>
            <linearGradient id="${coatId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#10B981" />
              <stop offset="100%" stop-color="#047857" />
            </linearGradient>
            <linearGradient id="${beanieId}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#4F46E5" />
              <stop offset="100%" stop-color="#312E81" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="111" rx="34" ry="6" fill="rgba(15, 23, 42, 0.14)" />
          ${epicAura}
          <rect x="25" y="64" width="70" height="36" rx="14" fill="#EA580C" />
          <rect x="28" y="68" width="64" height="10" rx="5" fill="#F97316" />
          <path d="M32 76 C32 63 44 58 60 58 C76 58 88 63 88 76 L85 103 C85 107 80 109 60 109 C40 109 35 107 35 103 Z" fill="url(#${coatId})" />
          <path d="M42 62 C48 69 72 69 78 62 L76 70 C68 75 52 75 44 70 Z" fill="#F59E0B" />
          <circle cx="60" cy="87" r="9" fill="#FFFFFF" stroke="#065F46" stroke-width="2.5" />
          <path d="M60 81 L64 87 L60 93 L56 87 Z" fill="#10B981" />
          <circle cx="60" cy="87" r="2" fill="#0F172A" />
          <circle cx="28" cy="84" r="8" fill="#FDBA74" stroke="#C2410C" stroke-width="1.5" />
          <circle cx="92" cy="${rightHandY}" r="8" fill="#FDBA74" stroke="#C2410C" stroke-width="1.5" />
          <circle cx="60" cy="43" r="23" fill="#FED7AA" stroke="#F59E0B" stroke-width="1.5" />
          <path d="M36 39 C37 21 48 15 60 15 C72 15 83 21 84 39 Z" fill="url(#${beanieId})" />
          <rect x="34" y="34" width="52" height="9" rx="4.5" fill="#6366F1" />
          <path d="M55 28 L60 20 L65 28 Z" fill="#FFFFFF" />
          <circle cx="60" cy="13" r="5" fill="#F59E0B" />
          ${eyesSvg}
          <ellipse cx="44" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />
          <ellipse cx="76" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />
          ${smileSvg}
        </svg>
        ${sparkleBadge}
      </span>`;
  }

  window.EK.rakaMascot = Object.freeze({
    render: renderRakaMascot,
    normalizeMood,
  });
  window.renderRakaMascot = renderRakaMascot;
})();
