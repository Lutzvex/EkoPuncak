/* ==========================================================================
   EkoPuncak — Toast & Confirmation Modal Component (src/components/toast.js)
   Augments EK.u.toast and provides rich confirmation dialogs
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  function ensureContainers() {
    if (!document.getElementById('toastStack')) {
      const ts = document.createElement('div');
      ts.id = 'toastStack';
      ts.className = 'toast-stack';
      document.body.appendChild(ts);
    }
    if (!document.getElementById('modalRoot')) {
      const mr = document.createElement('div');
      mr.id = 'modalRoot';
      document.body.appendChild(mr);
    }
  }

  const toast = {
    show(title, opts = {}) {
      ensureContainers();
      if (u && typeof u.toast === 'function') {
        u.toast(title, opts);
      }
    },
    success(title, sub = '') {
      this.show(title, { type: 'success', sub });
    },
    error(title, sub = '') {
      this.show(title, { type: 'error', sub });
    },
    info(title, sub = '') {
      this.show(title, { type: 'info', sub });
    },

    /**
     * Opens a 3D tactile confirmation dialog and resolves true/false.
     */
    confirm({
      title = 'Konfirmasi Tindakan',
      message = 'Apakah kamu yakin ingin melanjutkan?',
      confirmText = 'Ya, Lanjutkan',
      cancelText = 'Batal',
      danger = false,
    } = {}) {
      ensureContainers();
      return new Promise((resolve) => {
        const handle = u.openModal(`
          <div class="p-6">
            <div class="flex items-center gap-3 mb-3">
              <span class="ico-box ${danger ? 'rose' : 'gold'}">
                <i data-lucide="${danger ? 'alert-triangle' : 'help-circle'}" class="ic-md"></i>
              </span>
              <h3 class="h-section c-ink">${u.esc(title)}</h3>
            </div>
            <p class="t-sm fw-6 c-sub leading-relaxed">${u.esc(message)}</p>
            <div class="flex justify-end gap-2 mt-6">
              <button id="cfmCancelBtn" class="btn btn-secondary btn-sm">${u.esc(cancelText)}</button>
              <button id="cfmOkBtn" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm">${u.esc(confirmText)}</button>
            </div>
          </div>
        `);
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          handle.close();
          resolve(val);
        };
        handle.el.querySelector('#cfmCancelBtn')?.addEventListener('click', () => done(false));
        handle.el.querySelector('#cfmOkBtn')?.addEventListener('click', () => done(true));
      });
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureContainers);
  } else {
    ensureContainers();
  }

  EK.toast = toast;
})();
