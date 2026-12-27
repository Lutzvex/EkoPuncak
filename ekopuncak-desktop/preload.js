// Preload bridge: exposes desktop metadata, safe Google OAuth deep-link IPC,
// recovery IPC, Exam Guard OS lockdown IPC, ensures no stale Service Worker remains active,
// and mounts the isolated Shadow DOM What's New modal inside the sandboxed preload world.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const OAUTH_CALLBACK_CHANNEL = 'ekopuncak:auth-callback';
const OAUTH_REDIRECT_URL = 'ekopuncak://auth-callback';
const EXAM_GUARD_EVENT_CHANNEL = 'exam-guard:event';
const WHATS_NEW_SHOW_CHANNEL = 'ekopuncak:whats-new-show';
const WHATS_NEW_HIDE_CHANNEL = 'ekopuncak:whats-new-hide';
const WHATS_NEW_HOST_ID = 'ekopuncak-whats-new-host';
const WHATS_NEW_SCROLL_LOCK_CLASS = 'ekopuncak-whats-new-open';
const WHATS_NEW_CSS_URL = 'app://ekopuncak/__desktop/whats-new.css';
const WHATS_NEW_ICON_URL = 'app://ekopuncak/__desktop/icon.png';
const SVG_NS = 'http://www.w3.org/2000/svg';

let appVersion = '1.6.0';
try {
  const pkg = require('./package.json');
  if (pkg && pkg.version) appVersion = String(pkg.version);
} catch (e) {}

// Pastikan tidak ada Service Worker / CacheStorage stale yang tersisa di origin app://ekopuncak
try {
  if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => {
        if (!Array.isArray(regs)) return;
        regs.forEach((reg) => {
          try { reg.unregister().catch(() => {}); } catch (e) {}
        });
      })
      .catch(() => {});
  }
  if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
    caches
      .keys()
      .then((keys) => {
        if (!Array.isArray(keys)) return;
        keys.forEach((k) => {
          if (/^ekopuncak-/i.test(String(k || ''))) {
            caches.delete(k).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
} catch (e) {}

const desktopBridge = Object.freeze({
  isDesktop: true,
  platform: process.platform,
  version: appVersion,
  oauthRedirectUrl: OAUTH_REDIRECT_URL,
  openExternalOAuth(url) {
    return ipcRenderer.invoke('ekopuncak:open-external-oauth', String(url || ''));
  },
  openMeetingUrl(url) {
    return ipcRenderer.invoke('ekopuncak:open-meeting-url', String(url || ''));
  },
  consumePendingAuthCallback() {
    return ipcRenderer.invoke('ekopuncak:consume-pending-auth-callback');
  },
  recoverApp(opts) {
    return ipcRenderer.invoke('ekopuncak:recover-app', opts && typeof opts === 'object' ? opts : {});
  },
  onAuthCallback(listener) {
    if (typeof listener !== 'function') return () => {};
    const wrapped = (_event, callbackUrl) => {
      try {
        listener(String(callbackUrl || ''));
      } catch (e) {}
    };
    ipcRenderer.on(OAUTH_CALLBACK_CHANNEL, wrapped);
    return () => {
      ipcRenderer.removeListener(OAUTH_CALLBACK_CHANNEL, wrapped);
    };
  },
  setExamGuard(enabled, options) {
    const payload = {
      enabled: Boolean(enabled),
      ...(options && typeof options === 'object' ? options : {}),
    };
    return ipcRenderer.invoke('exam-guard:set', payload);
  },
  getExamGuardStatus() {
    return ipcRenderer.invoke('exam-guard:status');
  },
  onExamGuardEvent(callback) {
    if (typeof callback !== 'function') return () => {};
    const wrapped = (_event, payload) => {
      try {
        callback(payload && typeof payload === 'object' ? payload : { type: String(payload || 'window_blur') });
      } catch (e) {}
    };
    ipcRenderer.on(EXAM_GUARD_EVENT_CHANNEL, wrapped);
    return () => {
      ipcRenderer.removeListener(EXAM_GUARD_EVENT_CHANNEL, wrapped);
    };
  },
});

// Ekspos kedua namespace agar deteksi Web Exam Guard (`window.ekopuncakDesktop`)
// dan seluruh caller Desktop eksisting (`window.EKOPUNCAK_DESKTOP`) 100% sinkron.
contextBridge.exposeInMainWorld('EKOPUNCAK_DESKTOP', desktopBridge);
contextBridge.exposeInMainWorld('ekopuncakDesktop', desktopBridge);

// =============================================================================
// Desktop-only Post-Update "Yang Baru di EkoPuncak" Modal (Shadow DOM Isolated)
// =============================================================================
(function initDesktopWhatsNewModal() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  let activeModal = null;
  let isMounting = false;

  function isAppHtmlPage() {
    try {
      if (!window.location || window.location.protocol !== 'app:') return false;
      const host = String(window.location.hostname || '').toLowerCase();
      if (host !== 'ekopuncak') return false;
      const pathname = String(window.location.pathname || '/').toLowerCase();
      return (
        pathname === '/' ||
        pathname === '/app' ||
        pathname === '/app/' ||
        pathname === '/app.html' ||
        pathname === '/index.html'
      );
    } catch (e) {
      return false;
    }
  }

  function isAppDomReadyAndAuthenticated() {
    if (!isAppHtmlPage()) return false;
    const root = document.documentElement;
    if (!root || !document.body) return false;
    // app.html menetapkan visibility: hidden sesaat sebelum redirect ke login.html bila belum login
    if (root.style && root.style.visibility === 'hidden') return false;
    return Boolean(document.getElementById('app'));
  }

  function detectTheme() {
    try {
      const root = document.documentElement;
      if (!root) return 'light';
      const attr = String(root.getAttribute('data-theme') || '').toLowerCase();
      if (attr === 'dark' || root.classList.contains('dark')) return 'dark';
      return 'light';
    } catch (e) {
      return 'light';
    }
  }

  function detectReduceMotion() {
    try {
      const root = document.documentElement;
      const attr = root ? String(root.getAttribute('data-reduce-motion') || '').toLowerCase() : '';
      if (attr === 'true' || attr === '1') return true;
      if (document.body && document.body.classList.contains('no-map-anim')) return true;
      if (typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function createWarningIconSvg() {
    const svg = createSvgEl('svg', {
      class: 'wn-action-icon',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    });
    svg.appendChild(
      createSvgEl('path', {
        d: 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
      })
    );
    svg.appendChild(createSvgEl('line', { x1: '12', y1: '9', x2: '12', y2: '13' }));
    svg.appendChild(createSvgEl('line', { x1: '12', y1: '17', x2: '12.01', y2: '17' }));
    return svg;
  }

  function createFallbackLogoSvg() {
    const svg = createSvgEl('svg', {
      class: 'wn-logo-fallback',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    });
    svg.appendChild(createSvgEl('path', { d: 'm8 3 4 8 5-5 5 15H2L8 3z' }));
    return svg;
  }

  function buildSubtitleText(payload) {
    const prev = String((payload && payload.prevVersion) || '').trim();
    const curr = String((payload && payload.currentVersion) || appVersion).trim();
    const dateStr = String((payload && payload.dateFormatted) || '').trim();

    const base = prev
      ? `Diperbarui dari v${prev} ke v${curr}`
      : `Versi v${curr}`;
    return dateStr ? `${base} \u00B7 ${dateStr}` : base;
  }

  function buildActionRequiredBox(items) {
    if (!Array.isArray(items) || items.length === 0) return null;

    const box = document.createElement('section');
    box.className = 'wn-action-box';
    box.setAttribute('aria-label', 'Lakukan setelah pembaruan');

    const head = document.createElement('div');
    head.className = 'wn-action-head';
    head.appendChild(createWarningIconSvg());
    const headText = document.createElement('span');
    headText.textContent = 'Lakukan setelah pembaruan';
    head.appendChild(headText);
    box.appendChild(head);

    const list = document.createElement('ul');
    list.className = 'wn-action-list';

    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const titleText = String(item.title || '').trim();
      const descText = String(item.description || '').trim();
      if (!titleText && !descText) continue;

      const li = document.createElement('li');
      li.className = 'wn-action-item';

      const dash = document.createElement('span');
      dash.className = 'wn-action-dash';
      dash.setAttribute('aria-hidden', 'true');
      dash.textContent = '-';

      const body = document.createElement('div');
      body.className = 'wn-action-item-body';

      const title = document.createElement('div');
      title.className = 'wn-action-item-title';
      title.textContent = titleText || descText;
      body.appendChild(title);

      if (titleText && descText) {
        const desc = document.createElement('div');
        desc.className = 'wn-action-item-desc';
        desc.textContent = descText;
        body.appendChild(desc);
      }

      li.appendChild(dash);
      li.appendChild(body);
      list.appendChild(li);
    }

    if (list.childElementCount === 0) return null;
    box.appendChild(list);
    return box;
  }

  function buildCategorySection(modifier, label, items) {
    if (!Array.isArray(items) || items.length === 0) return null;

    const validItems = items.filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        (String(item.title || '').trim() || String(item.description || '').trim())
    );
    if (validItems.length === 0) return null;

    const section = document.createElement('section');
    section.className = `wn-section wn-section--${modifier}`;

    const head = document.createElement('div');
    head.className = 'wn-section-head';

    const dot = document.createElement('span');
    dot.className = 'wn-dot';
    dot.setAttribute('aria-hidden', 'true');

    const heading = document.createElement('h3');
    heading.className = 'wn-section-label';
    heading.textContent = label;

    const pill = document.createElement('span');
    pill.className = 'wn-count-pill';
    pill.textContent = String(validItems.length);

    head.appendChild(dot);
    head.appendChild(heading);
    head.appendChild(pill);
    section.appendChild(head);

    const list = document.createElement('ul');
    list.className = 'wn-list';

    for (const item of validItems) {
      const titleText = String(item.title || '').trim();
      const descText = String(item.description || '').trim();

      const li = document.createElement('li');
      li.className = 'wn-item';

      const dash = document.createElement('span');
      dash.className = 'wn-dash';
      dash.setAttribute('aria-hidden', 'true');
      dash.textContent = '-';

      const body = document.createElement('div');
      body.className = 'wn-item-body';

      const title = document.createElement('div');
      title.className = 'wn-item-title';
      title.textContent = titleText || descText;
      body.appendChild(title);

      if (titleText && descText) {
        const desc = document.createElement('div');
        desc.className = 'wn-item-desc';
        desc.textContent = descText;
        body.appendChild(desc);
      }

      li.appendChild(dash);
      li.appendChild(body);
      list.appendChild(li);
    }

    section.appendChild(list);
    return section;
  }

  function closeActiveModal(reason, { notifyMain = true } = {}) {
    if (!activeModal) return;
    const modalRef = activeModal;
    activeModal = null;

    try {
      if (modalRef.themeObserver) modalRef.themeObserver.disconnect();
    } catch (e) {}
    try {
      if (modalRef.resizeObserver) modalRef.resizeObserver.disconnect();
    } catch (e) {}
    try {
      if (modalRef.motionMedia && modalRef.onMotionMediaChange) {
        if (typeof modalRef.motionMedia.removeEventListener === 'function') {
          modalRef.motionMedia.removeEventListener('change', modalRef.onMotionMediaChange);
        } else if (typeof modalRef.motionMedia.removeListener === 'function') {
          modalRef.motionMedia.removeListener(modalRef.onMotionMediaChange);
        }
      }
    } catch (e) {}
    try {
      document.documentElement.classList.remove(WHATS_NEW_SCROLL_LOCK_CLASS);
    } catch (e) {}

    const finishRemoval = () => {
      try {
        if (modalRef.host && modalRef.host.parentNode) {
          modalRef.host.parentNode.removeChild(modalRef.host);
        }
      } catch (e) {}
      try {
        if (
          modalRef.previousFocus &&
          typeof modalRef.previousFocus.focus === 'function' &&
          modalRef.previousFocus.isConnected
        ) {
          modalRef.previousFocus.focus({ preventScroll: true });
        }
      } catch (e) {}
    };

    const reduceMotion = detectReduceMotion();
    if (reduceMotion || !notifyMain) {
      finishRemoval();
    } else {
      try {
        modalRef.host.removeAttribute('id');
      } catch (e) {}
      modalRef.root.classList.remove('is-open');
      modalRef.root.classList.add('is-closing');
      setTimeout(finishRemoval, 145);
    }

    if (notifyMain) {
      ipcRenderer
        .invoke('ekopuncak:whats-new-dismiss', { reason: String(reason || 'dismiss') })
        .catch(() => {});
    }
  }

  function handleGlobalKeyDown(event) {
    if (!activeModal) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      closeActiveModal('escape', { notifyMain: true });
      return;
    }

    if (event.key === 'Tab') {
      const focusables = activeModal.focusables.filter(
        (el) => el && el.isConnected && !el.disabled
      );
      if (focusables.length === 0) return;

      const activeInShadow = activeModal.shadow.activeElement;
      const idx = focusables.indexOf(activeInShadow);
      event.preventDefault();
      event.stopPropagation();

      if (event.shiftKey) {
        const prevIdx = idx <= 0 ? focusables.length - 1 : idx - 1;
        focusables[prevIdx].focus({ preventScroll: true });
      } else {
        const nextIdx = idx === -1 || idx >= focusables.length - 1 ? 0 : idx + 1;
        focusables[nextIdx].focus({ preventScroll: true });
      }
    }
  }

  // Daftarkan di fase capture sedini mungkin agar Escape selalu tertangkap sebelum handler app.html
  window.addEventListener('keydown', handleGlobalKeyDown, true);

  function mountWhatsNewModal(payload) {
    if (!payload || typeof payload !== 'object') return;
    if (!isAppDomReadyAndAuthenticated()) return;

    // Cegah double-mount
    if (activeModal || isMounting || document.getElementById(WHATS_NEW_HOST_ID)) {
      if (activeModal && activeModal.primaryBtn) {
        try {
          activeModal.primaryBtn.focus({ preventScroll: true });
        } catch (e) {}
      }
      return;
    }

    const totalItems =
      (Array.isArray(payload.actionRequired) ? payload.actionRequired.length : 0) +
      (Array.isArray(payload.new) ? payload.new.length : 0) +
      (Array.isArray(payload.improved) ? payload.improved.length : 0) +
      (Array.isArray(payload.fixed) ? payload.fixed.length : 0);
    if (totalItems === 0) return;

    isMounting = true;

    const previousFocus = document.activeElement;
    const host = document.createElement('div');
    host.id = WHATS_NEW_HOST_ID;
    host.setAttribute('data-desktop-modal', 'whats-new');

    const shadow = host.attachShadow({ mode: 'open' });

    const stylesheetLink = document.createElement('link');
    stylesheetLink.rel = 'stylesheet';
    stylesheetLink.href = WHATS_NEW_CSS_URL;
    shadow.appendChild(stylesheetLink);

    const root = document.createElement('div');
    root.className = 'wn-root';
    root.setAttribute('data-theme', detectTheme());
    root.setAttribute('data-reduce-motion', detectReduceMotion() ? 'true' : 'false');

    const backdrop = document.createElement('div');
    backdrop.className = 'wn-backdrop';

    const card = document.createElement('div');
    card.className = 'wn-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'wn-modal-title');
    card.setAttribute('aria-describedby', 'wn-modal-subtitle');

    // Close button (top-right)
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wn-close-btn';
    closeBtn.setAttribute('aria-label', 'Tutup jendela pembaruan');
    closeBtn.title = 'Tutup (Esc)';
    closeBtn.textContent = '\u00D7';
    closeBtn.addEventListener('click', () => {
      closeActiveModal('close_button', { notifyMain: true });
    });
    card.appendChild(closeBtn);

    // Header: squircle logo + title + subtitle
    const header = document.createElement('header');
    header.className = 'wn-header';

    const squircle = document.createElement('div');
    squircle.className = 'wn-squircle';

    const logoImg = document.createElement('img');
    logoImg.className = 'wn-logo-img';
    logoImg.alt = 'Logo EkoPuncak';
    logoImg.width = 56;
    logoImg.height = 56;
    logoImg.decoding = 'async';
    logoImg.src = WHATS_NEW_ICON_URL;
    logoImg.addEventListener('error', () => {
      if (logoImg.parentNode === squircle) {
        squircle.removeChild(logoImg);
        squircle.appendChild(createFallbackLogoSvg());
      }
    });
    squircle.appendChild(logoImg);
    header.appendChild(squircle);

    const titleEl = document.createElement('h2');
    titleEl.id = 'wn-modal-title';
    titleEl.className = 'wn-title';
    titleEl.textContent = 'Yang Baru di EkoPuncak';
    header.appendChild(titleEl);

    const subtitleEl = document.createElement('p');
    subtitleEl.id = 'wn-modal-subtitle';
    subtitleEl.className = 'wn-subtitle';
    subtitleEl.textContent = buildSubtitleText(payload);
    header.appendChild(subtitleEl);

    card.appendChild(header);

    // Scrollable body with dynamic bottom fade
    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'wn-body-wrap';

    const scrollArea = document.createElement('div');
    scrollArea.className = 'wn-scroll';
    scrollArea.tabIndex = -1;

    const actionBox = buildActionRequiredBox(payload.actionRequired);
    if (actionBox) {
      scrollArea.appendChild(actionBox);
    }

    const sectionsWrap = document.createElement('div');
    sectionsWrap.className = 'wn-sections';

    const secNew = buildCategorySection('new', 'BARU', payload.new);
    if (secNew) sectionsWrap.appendChild(secNew);

    const secImproved = buildCategorySection('improved', 'DITINGKATKAN', payload.improved);
    if (secImproved) sectionsWrap.appendChild(secImproved);

    const secFixed = buildCategorySection('fixed', 'DIPERBAIKI', payload.fixed);
    if (secFixed) sectionsWrap.appendChild(secFixed);

    if (sectionsWrap.childElementCount > 0) {
      scrollArea.appendChild(sectionsWrap);
    }

    const scrollFade = document.createElement('div');
    scrollFade.className = 'wn-scroll-fade';
    scrollFade.setAttribute('aria-hidden', 'true');

    bodyWrap.appendChild(scrollArea);
    bodyWrap.appendChild(scrollFade);
    card.appendChild(bodyWrap);

    // Sticky Footer
    const footer = document.createElement('footer');
    footer.className = 'wn-footer';

    const releaseLinkBtn = document.createElement('button');
    releaseLinkBtn.type = 'button';
    releaseLinkBtn.className = 'wn-link-btn';
    releaseLinkBtn.textContent = 'Catatan lengkap \u2197';
    releaseLinkBtn.addEventListener('click', () => {
      const targetUrl = String(payload.releaseUrl || '').trim();
      if (!targetUrl) return;
      ipcRenderer.invoke('ekopuncak:whats-new-open-release', targetUrl).catch(() => {});
    });

    const primaryBtn = document.createElement('button');
    primaryBtn.type = 'button';
    primaryBtn.className = 'wn-primary-btn';
    primaryBtn.textContent = 'Mengerti';
    primaryBtn.addEventListener('click', () => {
      closeActiveModal('confirm_button', { notifyMain: true });
    });

    footer.appendChild(releaseLinkBtn);
    footer.appendChild(primaryBtn);
    card.appendChild(footer);

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeActiveModal('backdrop', { notifyMain: true });
      }
    });

    backdrop.appendChild(card);
    root.appendChild(backdrop);
    shadow.appendChild(root);

    const updateOverflowFade = () => {
      const remaining = scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight;
      bodyWrap.classList.toggle('has-overflow-bottom', remaining > 6);
    };

    scrollArea.addEventListener('scroll', updateOverflowFade, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(updateOverflowFade);
      resizeObserver.observe(scrollArea);
    }

    const syncThemeAndMotion = () => {
      root.setAttribute('data-theme', detectTheme());
      root.setAttribute('data-reduce-motion', detectReduceMotion() ? 'true' : 'false');
    };

    let themeObserver = null;
    if (typeof MutationObserver === 'function' && document.documentElement) {
      themeObserver = new MutationObserver(syncThemeAndMotion);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'data-reduce-motion'],
      });
    }

    let motionMedia = null;
    const onMotionMediaChange = () => syncThemeAndMotion();
    if (typeof window.matchMedia === 'function') {
      try {
        motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (typeof motionMedia.addEventListener === 'function') {
          motionMedia.addEventListener('change', onMotionMediaChange);
        } else if (typeof motionMedia.addListener === 'function') {
          motionMedia.addListener(onMotionMediaChange);
        }
      } catch (e) {}
    }

    document.documentElement.classList.add(WHATS_NEW_SCROLL_LOCK_CLASS);
    document.body.appendChild(host);

    activeModal = {
      host,
      shadow,
      root,
      primaryBtn,
      focusables: [closeBtn, releaseLinkBtn, primaryBtn],
      previousFocus,
      themeObserver,
      resizeObserver,
      motionMedia,
      onMotionMediaChange,
    };
    isMounting = false;

    let revealed = false;
    const revealNow = () => {
      if (revealed || !activeModal || activeModal.host !== host) return;
      revealed = true;
      requestAnimationFrame(() => {
        if (!activeModal || activeModal.host !== host) return;
        root.classList.add('is-open');
        updateOverflowFade();
        try {
          primaryBtn.focus({ preventScroll: true });
        } catch (e) {}
      });
    };

    stylesheetLink.addEventListener('load', revealNow, { once: true });
    stylesheetLink.addEventListener('error', revealNow, { once: true });
    setTimeout(revealNow, 250);
  }

  ipcRenderer.on(WHATS_NEW_SHOW_CHANNEL, (_event, payload) => {
    if (!payload || typeof payload !== 'object') return;
    if (document.readyState === 'loading') {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          setTimeout(() => mountWhatsNewModal(payload), 120);
        },
        { once: true }
      );
      return;
    }
    mountWhatsNewModal(payload);
  });

  // Exam Guard aktif: tutup paksa modal TANPA menandai lastSeenVersion sudah dibaca
  ipcRenderer.on(WHATS_NEW_HIDE_CHANNEL, (_event, info) => {
    const reason = (info && info.reason) || 'exam_guard';
    closeActiveModal(reason, { notifyMain: false });
  });

  // Fallback tarik pending payload saat app.html selesai dimuat (cegah miss race saat navigasi)
  window.addEventListener('load', () => {
    if (!isAppDomReadyAndAuthenticated()) return;
    setTimeout(() => {
      if (activeModal || isMounting || !isAppDomReadyAndAuthenticated()) return;
      ipcRenderer
        .invoke('ekopuncak:whats-new-get-pending')
        .then((res) => {
          if (res && res.ok && res.payload) {
            mountWhatsNewModal(res.payload);
          }
        })
        .catch(() => {});
    }, 320);
  });
})();
