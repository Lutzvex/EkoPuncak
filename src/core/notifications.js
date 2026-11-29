/* ==========================================================================
   EkoPuncak — Web Notifications Engine & Pusat Notifikasi (Notification Inbox)
   File: src/core/notifications.js
   --------------------------------------------------------------------------
   - Integrasi penuh Browser Web Notification API (`Notification.requestPermission()`
     & `new Notification(...)`) dengan fallback In-App Notification Banner elegan.
   - Riwayat Pusat Notifikasi per akun (`ekopuncak_notif_inbox_<userId>`) yang
     dapat dibuka lewat ikon lonceng di Topbar.
   - Mendukung tes notifikasi langsung dari Pengaturan + pemicu otomatis:
     target harian tercapai, streak terjaga, timer Pomodoro selesai, pesan
     Study Room baru, dan pencapaian Challenge/Lencana.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const MAX_ITEMS = 40;

  function t(key, params) {
    return EK.t ? EK.t(key, params) : key;
  }

  function getUserId() {
    try {
      const S = EK.store && EK.store.get ? EK.store.get() : null;
      return String((S && S.user && S.user.id) || 'guest');
    } catch (e) {
      return 'guest';
    }
  }

  function storageKey() {
    return `ekopuncak_notif_inbox_${getUserId()}`;
  }

  function readInbox() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey()) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function writeInbox(items) {
    try {
      localStorage.setItem(storageKey(), JSON.stringify((items || []).slice(0, MAX_ITEMS)));
    } catch (e) {}
  }

  function isBrowserSupported() {
    return typeof window !== 'undefined' && typeof window.Notification !== 'undefined';
  }

  function getPermission() {
    if (!isBrowserSupported()) return 'unsupported';
    return window.Notification.permission || 'default';
  }

  async function requestPermission() {
    if (!isBrowserSupported()) return 'unsupported';
    try {
      if (window.Notification.permission === 'granted') return 'granted';
      if (typeof window.Notification.requestPermission === 'function') {
        const res = await window.Notification.requestPermission();
        return res || window.Notification.permission || 'default';
      }
    } catch (e) {}
    return getPermission();
  }

  function isCategoryEnabled(category) {
    try {
      const S = EK.store && EK.store.get ? EK.store.get() : null;
      const notifs = (S && S.prefs && S.prefs.notifications) || {};
      if (category === 'dailyStreak') return notifs.dailyStreak !== false;
      if (category === 'dailyQuests') return notifs.dailyQuests !== false;
      if (category === 'studyRoomInvites') return notifs.studyRoomInvites !== false;
      if (category === 'weeklyLeagueReport') return notifs.weeklyLeagueReport !== false;
      return true;
    } catch (e) {
      return true;
    }
  }

  function showInAppBanner(title, body, route) {
    if (typeof document === 'undefined' || !document.body) return;
    const prev = document.getElementById('ekoInAppNotifBanner');
    if (prev) prev.remove();

    const banner = document.createElement('div');
    banner.id = 'ekoInAppNotifBanner';
    banner.className = 'notif-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `
      <div class="notif-banner-ico"><i data-lucide="bell-ring" class="ic-sm"></i></div>
      <div class="min-w-0 flex-1">
        <div class="t-sm fw-9 c-ink truncate">${EK.u ? EK.u.esc(title) : title}</div>
        <div class="t-xs fw-6 c-muted">${EK.u ? EK.u.esc(body) : body}</div>
      </div>
      <button type="button" class="icon-btn" data-dismiss-banner style="width:28px;height:28px" aria-label="${EK.u ? EK.u.esc(t('common.close')) : 'Tutup'}">
        <i data-lucide="x" class="ic-xs"></i>
      </button>`;
    document.body.appendChild(banner);
    if (EK.u && EK.u.icons) EK.u.icons(banner);

    const dismiss = () => {
      banner.classList.add('out');
      setTimeout(() => banner.remove(), 220);
    };
    banner.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-dismiss-banner]')) {
        dismiss();
        return;
      }
      if (route) {
        if (typeof EK.navigateTo === 'function') EK.navigateTo(route);
        else location.hash = `#${String(route).replace(/^#/, '')}`;
      }
      dismiss();
    });
    setTimeout(dismiss, 4500);
  }

  function notifyListeners() {
    try {
      if (EK.topbar && typeof EK.topbar.updateNotifBadge === 'function') {
        EK.topbar.updateNotifBadge();
      }
      if (EK.store && typeof EK.store.emit === 'function') {
        EK.store.emit('notifications', readInbox());
      }
    } catch (e) {}
  }

  function send({ title = 'EkoPuncak', body = '', category = 'dailyQuests', route = 'dashboard', tag = '', force = false } = {}) {
    if (!force && !isCategoryEnabled(category)) {
      return { ok: false, skipped: true, reason: 'disabled_by_user' };
    }

    const item = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: String(title || 'EkoPuncak'),
      body: String(body || ''),
      category,
      route: String(route || 'dashboard').replace(/^#/, ''),
      read: false,
      createdAt: new Date().toISOString(),
    };

    const list = [item, ...readInbox()].slice(0, MAX_ITEMS);
    writeInbox(list);
    notifyListeners();

    let deliveredVia = 'in_app';
    if (isBrowserSupported() && getPermission() === 'granted') {
      try {
        const curLang = EK.i18n && typeof EK.i18n.getLanguage === 'function' ? EK.i18n.getLanguage() : 'id';
        const fireNativeNotif = (tTitle, tBody) => {
          try {
            const n = new window.Notification(tTitle, {
              body: tBody,
              tag: tag || item.id,
            });
            n.onclick = () => {
              try { window.focus(); } catch (e) {}
              if (item.route && typeof EK.navigateTo === 'function') EK.navigateTo(item.route);
            };
          } catch (e) {}
        };
        if (curLang !== 'id' && EK.liveTranslator && typeof EK.liveTranslator.fetchTranslationBatch === 'function') {
          const cachedT = EK.liveTranslator.getCached(item.title, curLang);
          const cachedB = EK.liveTranslator.getCached(item.body, curLang);
          if (cachedT && cachedB) {
            fireNativeNotif(cachedT, cachedB);
          } else {
            EK.liveTranslator.fetchTranslationBatch([item.title, item.body], curLang)
              .then(([trT, trB]) => fireNativeNotif(trT || item.title, trB || item.body))
              .catch(() => fireNativeNotif(item.title, item.body));
          }
        } else {
          fireNativeNotif(item.title, item.body);
        }
        deliveredVia = 'browser';
      } catch (e) {
        deliveredVia = 'in_app';
      }
    }

    /* Selalu tampilkan banner in-app halus jika browser belum mengizinkan atau saat force test */
    if (deliveredVia !== 'browser' || force) {
      showInAppBanner(item.title, item.body, item.route);
    }

    return { ok: true, deliveredVia, item };
  }

  async function sendTest() {
    let perm = getPermission();
    if (perm === 'default') {
      perm = await requestPermission();
    }
    const title = t('notif.testTitle');
    const body = perm === 'granted' ? t('notif.testBodyBrowser') : t('notif.testBodyFallback');
    const res = send({
      title,
      body,
      category: 'dailyQuests',
      route: 'dashboard',
      tag: 'ekopuncak-test-notif',
      force: true,
    });
    return { ...res, permission: perm };
  }

  function getInbox() {
    return readInbox();
  }

  function unreadCount() {
    return readInbox().filter((x) => !x.read).length;
  }

  function markAllRead() {
    const updated = readInbox().map((x) => ({ ...x, read: true }));
    writeInbox(updated);
    notifyListeners();
    return updated;
  }

  function clearInbox() {
    writeInbox([]);
    notifyListeners();
  }

  function formatRelTime(isoStr) {
    try {
      const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000));
      if (diffSec < 60) return t('notif.justNow');
      const mins = Math.floor(diffSec / 60);
      if (mins < 60) return `${mins}m`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}j`;
      return `${Math.floor(hrs / 24)}d`;
    } catch (e) {
      return '';
    }
  }

  function openInboxModal() {
    if (!EK.u || !EK.u.modal) return null;
    const u = EK.u;
    const items = readInbox();
    const perm = getPermission();

    const iconForCat = (cat) => {
      if (cat === 'dailyStreak') return 'flame';
      if (cat === 'studyRoomInvites') return 'users';
      if (cat === 'weeklyLeagueReport') return 'trophy';
      return 'bell';
    };

    const renderListHtml = (list) => {
      if (!list.length) {
        return `
          <div class="well p-5 text-center stack-2">
            <div class="ic-box mx-auto t-slate"><i data-lucide="bell-off"></i></div>
            <div class="t-sm fw-8 c-ink">${u.esc(t('notif.inboxEmptyTitle'))}</div>
            <div class="t-xs fw-6 c-muted">${u.esc(t('notif.inboxEmptySub'))}</div>
          </div>`;
      }
      return list.map((it) => `
        <button type="button" class="notif-inbox-item ${it.read ? '' : 'is-unread'}" data-notif-jump="${u.esc(it.route)}" data-notif-id="${u.esc(it.id)}">
          <span class="ic-box sm ${it.read ? 't-slate' : 't-green'}"><i data-lucide="${iconForCat(it.category)}" class="ic-sm"></i></span>
          <div class="min-w-0 flex-1 text-left">
            <div class="flex items-center justify-between gap-2">
              <span class="t-sm fw-8 c-ink truncate">${u.esc(it.title)}</span>
              <span class="t-xs fw-7 c-muted shrink-0">${u.esc(formatRelTime(it.createdAt))}</span>
            </div>
            <div class="t-xs fw-6 c-muted mt-1">${u.esc(it.body)}</div>
          </div>
        </button>`).join('');
    };

    const m = u.modal({
      id: 'notif-inbox-modal',
      size: 'md',
      dismissible: true,
      html: `
        <div class="modal-head">
          <div class="flex items-center gap-2 min-w-0">
            <span class="ic-box sm t-green"><i data-lucide="bell" class="ic-sm"></i></span>
            <div class="min-w-0">
              <h3 class="h-card c-ink truncate">${u.esc(t('notif.inboxTitle'))}</h3>
              <div class="t-xs fw-6 c-muted">${u.esc(t('notif.permStatus', { status: t(`notif.perm.${perm}`) }))}</div>
            </div>
          </div>
          <button type="button" data-close data-close-modal class="icon-btn" aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-3">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <button type="button" class="btn btn-white btn-xs" data-notif-test-now>
              <i data-lucide="send" class="ic-xs"></i><span>${u.esc(t('notif.sendTestBtn'))}</span>
            </button>
            <div class="flex items-center gap-2">
              <button type="button" class="btn btn-white btn-xs" data-notif-mark-all>
                <i data-lucide="check-check" class="ic-xs"></i><span>${u.esc(t('notif.markAllRead'))}</span>
              </button>
              <button type="button" class="btn btn-white btn-xs" data-notif-clear>
                <i data-lucide="trash-2" class="ic-xs"></i><span>${u.esc(t('notif.clearAll'))}</span>
              </button>
            </div>
          </div>
          <div class="stack-2" data-notif-list style="max-height:52vh;overflow-y:auto">${renderListHtml(items)}</div>
        </div>`,
    });

    const listEl = u.$('[data-notif-list]', m.el);
    const refresh = () => {
      if (listEl) {
        listEl.innerHTML = renderListHtml(readInbox());
        u.icons(listEl);
      }
    };

    m.el.addEventListener('click', async (e) => {
      const testBtn = e.target && e.target.closest ? e.target.closest('[data-notif-test-now]') : null;
      if (testBtn) {
        await sendTest();
        refresh();
        return;
      }
      const markBtn = e.target && e.target.closest ? e.target.closest('[data-notif-mark-all]') : null;
      if (markBtn) {
        markAllRead();
        refresh();
        return;
      }
      const clearBtn = e.target && e.target.closest ? e.target.closest('[data-notif-clear]') : null;
      if (clearBtn) {
        clearInbox();
        refresh();
        return;
      }
      const jumpBtn = e.target && e.target.closest ? e.target.closest('[data-notif-jump]') : null;
      if (jumpBtn) {
        const nid = jumpBtn.getAttribute('data-notif-id');
        const nextList = readInbox().map((x) => (x.id === nid ? { ...x, read: true } : x));
        writeInbox(nextList);
        notifyListeners();
        const route = jumpBtn.getAttribute('data-notif-jump') || 'dashboard';
        m.close();
        if (typeof EK.navigateTo === 'function') EK.navigateTo(route);
        else location.hash = `#${route}`;
      }
    });

    return m;
  }

  EK.notifications = {
    isSupported: isBrowserSupported,
    getPermission,
    requestPermission,
    send,
    sendTest,
    getInbox,
    unreadCount,
    markAllRead,
    clearInbox,
    openInboxModal,
  };
})();
