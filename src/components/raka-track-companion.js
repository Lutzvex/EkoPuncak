// Komponen Pendamping Maskot Raka di Jalur Gunung S-Curve (Web v1.5.6c)
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.components = root.EK.components || {};
    root.EK.rakaTrackCompanion = api;
    root.EK.components.rakaTrackCompanion = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  const DEFAULT_TIPS_BY_POSE = Object.freeze({
    campfire: 'Mulai dari Pahami Konsep di Basecamp agar logika bab ini langsung lengket sebelum latihan!',
    map: 'Baca judul bab dan cek rumus kunci dulu seperti membaca peta kompas sebelum mendaki.',
    climb: 'Jaga ritme O2 tetap penuh. Baca stimulus kasus atau tabel dengan teliti sebelum memilih opsi.',
    snack: 'Setengah perjalanan lewat! Rehat sejenak, cek Review Kesalahan agar tidak terjebak pola soal yang sama.',
    summit: 'Luar biasa! Puncak sudah di depan mata. Fokus penuh di Uji Puncak Pos untuk meraih 3 bintang.',
    chest: 'Jangan lewatkan Peti Bekal untuk klaim bonus XP, cadangan O2, dan tips penting bab ini.',
    study: 'Pahami hubungan sebab akibat konsep ekonomi, bukan sekadar menghafal definisi.',
    chart: 'Pada soal kasus dan hitungan, tuliskan komponen yang diketahui sebelum menghitung.',
    speedrun: 'Mode cepat butuh akurasi minimal 80%. Utamakan ketepatan analisis di setiap soal!',
    thumbsUp: 'Pasangkan istilah dan rumus dengan tenang. Tidak ada pengurangan O2 di sesi ini.',
    restO2: 'Mengulas soal yang pernah keliru adalah cara tercepat menaikkan akurasi ujian.',
  });

  const POSE_LABELS_ID = Object.freeze({
    campfire: 'Raka di api unggun Basecamp',
    map: 'Raka membaca peta dan kompas jalur',
    climb: 'Raka meneropong jalur pendakian',
    snack: 'Raka beristirahat dengan camilan hangat',
    summit: 'Raka mengibarkan bendera puncak',
    chest: 'Raka membuka peti bekal ekspedisi',
    study: 'Raka mencatat materi konsep ekonomi',
    chart: 'Raka menganalisis papan grafik ekonomi',
    speedrun: 'Raka berlari cepat menuju pos berikutnya',
    thumbsUp: 'Raka mengacungkan jempol penyemangat',
    restO2: 'Raka mengisi ulang energi dan tabung O2',
  });

  const SECONDARY_POSE_CYCLE = Object.freeze(['chest', 'chart', 'thumbsUp', 'restO2', 'study', 'chest', 'thumbsUp']);

  function escHtml(val) {
    if (root && root.EK && root.EK.u && typeof root.EK.u.esc === 'function') {
      return root.EK.u.esc(val);
    }
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanTipText(raw) {
    return String(raw || '')
      .replace(/\u2014|\u2013/g, ', ')
      .replace(/([,;!?])([^\s0-9"'”)\]])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getAssetsApi() {
    if (root && root.EK && root.EK.rakaPathAssets) return root.EK.rakaPathAssets;
    if (root && root.EK && root.EK.data && root.EK.data.rakaPathAssets) return root.EK.data.rakaPathAssets;
    if (typeof require === 'function') {
      try {
        return require('../data/raka-path-assets.js');
      } catch (e) {}
    }
    return null;
  }

  function resolvePoseKey({
    posIndex = 1,
    totalPos = 3,
    isSummitDone = false,
    isMountainConquered = false,
    poseKey = null,
    stepType = null,
    variant = 'primary',
  } = {}) {
    const assetsApi = getAssetsApi();
    if (poseKey) {
      return assetsApi && typeof assetsApi.normalizeRakaAssetKey === 'function'
        ? assetsApi.normalizeRakaAssetKey(poseKey)
        : String(poseKey);
    }
    if (stepType && assetsApi && typeof assetsApi.getRakaAssetForStep === 'function') {
      return assetsApi.getRakaAssetForStep(stepType);
    }
    const pos = Math.max(1, Math.floor(Number(posIndex) || 1));
    if (variant === 'secondary') {
      return SECONDARY_POSE_CYCLE[(pos - 1) % SECONDARY_POSE_CYCLE.length];
    }
    const total = Math.max(1, Math.floor(Number(totalPos) || 3));
    if ((isMountainConquered || isSummitDone) && pos >= total) return 'summit';
    if (pos === 1) return 'campfire';
    if (pos === 2) return 'map';
    if (pos === 3 || pos === 4) return 'climb';
    return 'snack';
  }

  function resolveAssetSrc(poseKey) {
    const assetsApi = getAssetsApi();
    if (assetsApi && typeof assetsApi.getRakaPathAsset === 'function') {
      return assetsApi.getRakaPathAsset(poseKey);
    }
    return 'assets/mascot/path/raka-campfire.webp';
  }

  function buildContextualTip({ posIndex = 1, chapterTitle = '', customTip = '', poseKey = 'campfire' } = {}) {
    const cleanCustom = cleanTipText(customTip);
    if (cleanCustom) return cleanCustom;
    const baseTip = DEFAULT_TIPS_BY_POSE[poseKey] || DEFAULT_TIPS_BY_POSE.campfire;
    const cleanChapter = cleanTipText(chapterTitle);
    if (cleanChapter) {
      return cleanTipText(`Pos ${posIndex} (${cleanChapter}): ${baseTip}`);
    }
    return cleanTipText(baseTip);
  }

  function renderAmbientFx(poseKey) {
    if (poseKey === 'campfire') {
      return `
        <span class="mtn-raka-fx mtn-raka-fx-campfire" aria-hidden="true">
          <span class="mtn-raka-ember e1"></span>
          <span class="mtn-raka-ember e2"></span>
          <span class="mtn-raka-ember e3"></span>
        </span>`;
    }
    if (poseKey === 'summit' || poseKey === 'chest') {
      return `
        <span class="mtn-raka-fx mtn-raka-fx-glint" aria-hidden="true">
          <span class="mtn-raka-glint g1"></span>
          <span class="mtn-raka-glint g2"></span>
          <span class="mtn-raka-glint g3"></span>
        </span>`;
    }
    return '';
  }

  function render({
    id = '',
    posIndex = 1,
    totalPos = 3,
    side = 'left',
    variant = 'primary',
    chapterTitle = '',
    tip = '',
    poseKey = null,
    stepType = null,
    isSummitDone = false,
    isMountainConquered = false,
    compact = false,
  } = {}) {
    const safeVariant = variant === 'secondary' ? 'secondary' : 'primary';
    const resolvedPose = resolvePoseKey({
      posIndex,
      totalPos,
      isSummitDone,
      isMountainConquered,
      poseKey,
      stepType,
      variant: safeVariant,
    });
    const src = resolveAssetSrc(resolvedPose);
    const safeSide = side === 'right' ? 'right' : 'left';
    const uid = String(id || `raka-comp-${safeVariant}-pos-${posIndex}`).replace(/[^a-zA-Z0-9_-]/g, '');
    const bubbleId = `${uid}-tip`;
    const tipText = buildContextualTip({ posIndex, chapterTitle, customTip: tip, poseKey: resolvedPose });
    const altText = POSE_LABELS_ID[resolvedPose] || 'Maskot Raka EkoPuncak';
    const imgSize = compact ? 104 : 154;

    return `
      <div
        class="mtn-raka-companion side-${safeSide} pose-${escHtml(resolvedPose)} ${compact ? 'is-compact' : ''}"
        data-raka-companion
        data-raka-pose="${escHtml(resolvedPose)}"
        data-raka-pos="${Number(posIndex) || 1}"
      >
        <div
          id="${escHtml(bubbleId)}"
          class="mtn-raka-tip-bubble"
          role="status"
          aria-live="polite"
          hidden
        >
          <div class="mtn-raka-tip-head">
            <span class="mtn-raka-tip-name">Tips Raka</span>
            <span class="mtn-raka-tip-pos">Pos ${Number(posIndex) || 1}</span>
          </div>
          <p class="mtn-raka-tip-body">${escHtml(tipText)}</p>
        </div>
        <button
          type="button"
          class="mtn-raka-companion-btn"
          data-raka-companion-btn
          aria-expanded="false"
          aria-controls="${escHtml(bubbleId)}"
          aria-label="${escHtml(`${altText}. Ketuk untuk melihat tips belajar Pos ${posIndex}.`)}"
        >
          ${renderAmbientFx(resolvedPose)}
          <img
            src="${escHtml(src)}"
            alt="${escHtml(altText)}"
            width="${imgSize}"
            height="${imgSize}"
            loading="lazy"
            decoding="async"
            class="mtn-raka-companion-img"
          />
        </button>
      </div>`;
  }

  function bind(container, { autoCloseMs = 4200, onTap = null } = {}) {
    if (!container || typeof container.querySelectorAll !== 'function') {
      return () => {};
    }
    const timers = new Map();
    const companions = Array.from(container.querySelectorAll('[data-raka-companion]'));

    const toggleUnitElevation = (wrap, isOpen) => {
      if (!wrap || typeof wrap.closest !== 'function') return;
      const unit = wrap.closest('.mtn-pos-unit');
      if (unit && unit.classList) {
        if (isOpen) unit.classList.add('has-open-tip');
        else unit.classList.remove('has-open-tip');
      }
    };

    const closeCompanion = (wrap) => {
      if (!wrap) return;
      const btn = wrap.querySelector('[data-raka-companion-btn]');
      const bubble = wrap.querySelector('.mtn-raka-tip-bubble');
      const prevTimer = timers.get(wrap);
      if (prevTimer) {
        clearTimeout(prevTimer);
        timers.delete(wrap);
      }
      wrap.classList.remove('is-open');
      toggleUnitElevation(wrap, false);
      if (btn) btn.setAttribute('aria-expanded', 'false');
      if (bubble) bubble.hidden = true;
    };

    const closeAllExcept = (activeWrap) => {
      companions.forEach((w) => {
        if (w !== activeWrap) closeCompanion(w);
      });
    };

    const listeners = [];

    companions.forEach((wrap) => {
      const btn = wrap.querySelector('[data-raka-companion-btn]');
      const bubble = wrap.querySelector('.mtn-raka-tip-bubble');
      if (!btn || !bubble) return;

      const handleClick = (ev) => {
        ev.stopPropagation();
        const wasOpen = wrap.classList.contains('is-open');
        closeAllExcept(wrap);

        wrap.classList.remove('is-bouncing');
        void wrap.offsetWidth;
        wrap.classList.add('is-bouncing');
        setTimeout(() => {
          wrap.classList.remove('is-bouncing');
        }, 440);

        if (wasOpen) {
          closeCompanion(wrap);
          return;
        }

        wrap.classList.add('is-open');
        toggleUnitElevation(wrap, true);
        btn.setAttribute('aria-expanded', 'true');
        bubble.hidden = false;

        if (typeof onTap === 'function') {
          onTap({
            posIndex: Number(wrap.getAttribute('data-raka-pos')) || 1,
            pose: wrap.getAttribute('data-raka-pose') || 'campfire',
            variant: wrap.getAttribute('data-raka-variant') || 'primary',
          });
        }

        const tId = setTimeout(() => {
          closeCompanion(wrap);
        }, Math.max(2000, Number(autoCloseMs) || 4200));
        timers.set(wrap, tId);
      };

      const handleKeydown = (ev) => {
        if (ev.key === 'Escape' && wrap.classList.contains('is-open')) {
          ev.stopPropagation();
          closeCompanion(wrap);
          btn.focus();
        }
      };

      btn.addEventListener('click', handleClick);
      wrap.addEventListener('keydown', handleKeydown);
      listeners.push(() => {
        btn.removeEventListener('click', handleClick);
        wrap.removeEventListener('keydown', handleKeydown);
      });
    });

    const handleDocEscape = (ev) => {
      if (ev.key === 'Escape') closeAllExcept(null);
    };
    if (typeof document !== 'undefined' && document && document.addEventListener) {
      document.addEventListener('keydown', handleDocEscape);
      listeners.push(() => document.removeEventListener('keydown', handleDocEscape));
    }

    return function cleanup() {
      timers.forEach((tId) => clearTimeout(tId));
      timers.clear();
      listeners.forEach((fn) => {
        try { fn(); } catch (e) {}
      });
    };
  }

  return Object.freeze({
    DEFAULT_TIPS_BY_POSE,
    POSE_LABELS_ID,
    SECONDARY_POSE_CYCLE,
    cleanTipText,
    resolvePoseKey,
    resolveAssetSrc,
    buildContextualTip,
    render,
    bind,
  });
});
