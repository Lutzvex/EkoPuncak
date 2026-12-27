// Calm, XSS-safe 3-tier monetization UI components & single-instance modal manager (Web & Desktop).
// All dynamic API text is written strictly via textContent and DOM element builders.
(function (root) {
  'use strict';

  const EK = (root.EkoPuncak = root.EkoPuncak || {});
  root.EK = EK;

  let activeModal = null;

  function createEl(tag, opts, children) {
    const node = document.createElement(tag);
    if (opts && typeof opts === 'object') {
      if (opts.className) node.className = opts.className;
      if (opts.text !== undefined && opts.text !== null) node.textContent = String(opts.text);
      if (opts.type) node.type = opts.type;
      if (opts.attrs) {
        Object.keys(opts.attrs).forEach((k) => {
          const v = opts.attrs[k];
          if (v !== undefined && v !== null) node.setAttribute(k, String(v));
        });
      }
      if (opts.dataset) {
        Object.keys(opts.dataset).forEach((k) => {
          const v = opts.dataset[k];
          if (v !== undefined && v !== null) node.dataset[k] = String(v);
        });
      }
      if (typeof opts.onClick === 'function') {
        node.addEventListener('click', opts.onClick);
      }
    }
    if (Array.isArray(children)) {
      children.forEach((child) => {
        if (!child) return;
        if (typeof child === 'string') {
          node.appendChild(document.createTextNode(child));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function getMonetization() {
    return EK.monetization || null;
  }

  function closeModals() {
    if (!activeModal) return;
    const prev = activeModal;
    activeModal = null;
    try {
      document.removeEventListener('keydown', prev.onKeyDown, true);
    } catch (e) {}
    try {
      if (prev.overlay && prev.overlay.parentNode) {
        prev.overlay.parentNode.removeChild(prev.overlay);
      }
    } catch (e) {}
    try {
      if (prev.openerEl && typeof prev.openerEl.focus === 'function' && document.contains(prev.openerEl)) {
        prev.openerEl.focus();
      }
    } catch (e) {}
  }

  function mountSingleModal({ titleId, dialogEl }) {
    closeModals();
    const openerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const overlay = createEl('div', {
      className: 'ekm-modal-overlay',
      attrs: {
        role: 'presentation',
        'data-ekm-modal-overlay': 'true',
      },
    });

    dialogEl.setAttribute('role', 'dialog');
    dialogEl.setAttribute('aria-modal', 'true');
    if (titleId) dialogEl.setAttribute('aria-labelledby', titleId);
    dialogEl.setAttribute('tabindex', '-1');

    overlay.appendChild(dialogEl);

    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeModals();
      }
    };

    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) {
        closeModals();
      }
    });

    document.addEventListener('keydown', onKeyDown, true);
    document.body.appendChild(overlay);
    activeModal = { overlay, onKeyDown, openerEl };

    try {
      const closeBtn = dialogEl.querySelector('[data-ekm-close="true"]');
      if (closeBtn instanceof HTMLElement) closeBtn.focus();
      else dialogEl.focus();
    } catch (e) {}
  }

  function buildModalHead({ titleId, titleText, subtitleText }) {
    const titleWrap = createEl('div', { className: 'ekm-plan-title-wrap' }, [
      createEl('h2', {
        className: 'ekm-modal-title',
        text: titleText,
        attrs: { id: titleId },
      }),
      subtitleText
        ? createEl('p', {
            className: 'ekm-modal-subtitle',
            text: subtitleText,
          })
        : null,
    ]);

    const closeBtn = createEl('button', {
      type: 'button',
      className: 'ekm-modal-close',
      text: '\u00D7',
      attrs: {
        'aria-label': 'Tutup dialog',
        'data-ekm-close': 'true',
      },
      onClick: () => closeModals(),
    });

    return createEl('div', { className: 'ekm-modal-head' }, [titleWrap, closeBtn]);
  }

  function openProInfoModal(passedStatus) {
    const svc = getMonetization();
    if (!svc) return false;
    if (typeof svc.isExamGuardActive === 'function' && svc.isExamGuardActive()) {
      return false;
    }
    if (typeof svc.refreshIfPastReset === 'function') {
      svc.refreshIfPastReset().catch(() => {});
    }

    const status = passedStatus || (typeof svc.getStatus === 'function' ? svc.getStatus() : null);
    const pricing = (status && status.pricing) || svc.DEFAULT_PRICING;
    if (pricing && pricing.proPaywallEnabled === false) {
      return false;
    }

    const fmtRp = typeof svc.formatRupiah === 'function' ? svc.formatRupiah : (n) => `Rp${n}`;
    const promoActive = Boolean(pricing && pricing.promoActive);
    const monthly = (pricing && pricing.monthly) || svc.DEFAULT_PRICING.monthly;
    const annual = (pricing && pricing.annual) || svc.DEFAULT_PRICING.annual;

    const titleId = 'ekmProModalTitle';
    const bodyChildren = [];

    if (promoActive) {
      const promoLabel = String(pricing.promoLabel || 'Promo Launch (-30%)').trim();
      bodyChildren.push(
        createEl('div', {
          className: 'ekm-promo-strip',
          text: promoLabel,
        })
      );
    }

    const buildPlanCard = (periodTitle, planObj, unitSuffix, isAnnual) => {
      const cardChildren = [
        createEl('div', { className: 'ekm-price-period', text: periodTitle }),
      ];
      if (promoActive && planObj.normalIdr > planObj.activeIdr) {
        cardChildren.push(
          createEl('div', {
            className: 'ekm-price-strike',
            text: `${fmtRp(planObj.normalIdr)}${unitSuffix}`,
          })
        );
      }
      const priceRow = createEl('div', { className: 'ekm-price-active' }, [
        createEl('span', { text: fmtRp(planObj.activeIdr) }),
        createEl('span', { className: 'ekm-price-unit', text: unitSuffix }),
      ]);
      cardChildren.push(priceRow);

      return createEl(
        'div',
        { className: `ekm-price-card${isAnnual ? ' is-annual' : ''}` },
        cardChildren
      );
    };

    const priceGrid = createEl('div', { className: 'ekm-price-grid' }, [
      buildPlanCard('Paket Bulanan', monthly, '/bln', false),
      buildPlanCard('Paket Tahunan', annual, '/thn', true),
    ]);
    bodyChildren.push(priceGrid);

    const benefitItems = [
      'EkoTutor AI teks dan suara tanpa batas harian.',
      'Soluna Tutor AI 3D tanpa batas sesi harian.',
      'Bebas iklan sepenuhnya saat belajar di aplikasi Android.',
      'Status Pro sinkron otomatis di Web, Desktop, dan Android pada akun yang sama.',
    ];
    const benefitList = createEl(
      'ul',
      { className: 'ekm-benefit-list' },
      benefitItems.map((item) => createEl('li', { text: item }))
    );
    bodyChildren.push(benefitList);

    bodyChildren.push(
      createEl('div', {
        className: 'ekm-honest-note',
        text: 'EkoPuncak Pro tidak menambah EXP dan tidak melompati peringkat Liga. Semua progres belajar tetap ditentukan oleh latihanmu sendiri.',
      })
    );

    bodyChildren.push(
      createEl('div', {
        className: 'ekm-honest-note',
        text: 'Aktivasi langganan dilakukan lewat aplikasi EkoPuncak Android (Google Play). Setelah aktif, status Pro otomatis berlaku di Web dan Desktop saat kamu login dengan akun yang sama.',
      })
    );

    const foot = createEl('div', { className: 'ekm-modal-foot' }, [
      createEl('button', {
        type: 'button',
        className: 'ekm-btn ekm-btn-primary',
        text: 'Tutup',
        onClick: () => closeModals(),
      }),
    ]);

    const dialogEl = createEl('div', { className: 'ekm-modal-dialog' }, [
      buildModalHead({
        titleId,
        titleText: 'EkoPuncak Pro',
        subtitleText: 'Akses EkoTutor AI dan Soluna 3D tanpa batas harian di seluruh perangkat.',
      }),
      createEl('div', { className: 'ekm-modal-body' }, bodyChildren),
      foot,
    ]);

    mountSingleModal({ titleId, dialogEl });
    return true;
  }

  function openQuotaExceededModal(normPayload, passedStatus) {
    const svc = getMonetization();
    if (!svc) return false;
    if (typeof svc.isExamGuardActive === 'function' && svc.isExamGuardActive()) {
      return false;
    }
    if (typeof svc.refreshIfPastReset === 'function') {
      svc.refreshIfPastReset().catch(() => {});
    }

    const status = passedStatus || (typeof svc.getStatus === 'function' ? svc.getStatus() : null);
    const info =
      normPayload && normPayload.title
        ? normPayload
        : svc.normalizeQuotaExceededPayload(normPayload || {}, status);

    const isPartner = info.effectiveTier === 'school_partner';
    const titleId = 'ekmQuotaModalTitle';
    const bodyChildren = [
      createEl('p', {
        className: 'ekm-modal-copy',
        text: info.message,
      }),
    ];

    const detailRows = [
      createEl('div', { className: 'ekm-detail-row' }, [
        createEl('span', { className: 'ekm-detail-key', text: 'Fitur' }),
        createEl('span', { className: 'ekm-detail-val', text: info.featureLabel }),
      ]),
      createEl('div', { className: 'ekm-detail-row' }, [
        createEl('span', { className: 'ekm-detail-key', text: 'Pemakaian Hari Ini' }),
        createEl('span', {
          className: 'ekm-detail-val',
          text:
            info.bonus > 0
              ? `${info.used}/${info.totalLimit} (termasuk bonus +${info.bonus})`
              : `${info.used}/${info.totalLimit}`,
        }),
      ]),
      createEl('div', { className: 'ekm-detail-row' }, [
        createEl('span', { className: 'ekm-detail-key', text: 'Reset Otomatis' }),
        createEl('span', { className: 'ekm-detail-val', text: '00:00 WIB' }),
      ]),
    ];

    bodyChildren.push(createEl('div', { className: 'ekm-detail-box' }, detailRows));

    if (isPartner) {
      const schoolLabel = info.partnerSchoolName
        ? `Kemitraan ${info.partnerSchoolName}`
        : 'Kemitraan Sekolah Aktif';
      bodyChildren.push(
        createEl('div', { className: 'ekm-partner-box' }, [
          createEl('div', { className: 'ekm-partner-box-title', text: schoolLabel }),
          createEl('div', {
            text: 'Akses fitur premium gratis tetap aktif untuk akunmu. Batas harian (FUP) akan terisi ulang otomatis pukul 00:00 WIB.',
          }),
        ])
      );
    }

    const footButtons = [];
    if (!isPartner && info.showProCta) {
      footButtons.push(
        createEl('button', {
          type: 'button',
          className: 'ekm-btn ekm-btn-secondary',
          text: 'Tutup',
          onClick: () => closeModals(),
        })
      );
      footButtons.push(
        createEl('button', {
          type: 'button',
          className: 'ekm-btn ekm-btn-primary',
          text: 'Lihat EkoPuncak Pro',
          attrs: { 'data-monetization-promo': 'true' },
          onClick: () => openProInfoModal(status),
        })
      );
    } else {
      footButtons.push(
        createEl('button', {
          type: 'button',
          className: 'ekm-btn ekm-btn-primary',
          text: 'Mengerti',
          onClick: () => closeModals(),
        })
      );
    }

    const dialogEl = createEl('div', { className: 'ekm-modal-dialog' }, [
      buildModalHead({
        titleId,
        titleText: info.title,
        subtitleText: isPartner
          ? 'Pemakaian wajar harian (FUP) mitra sekolah.'
          : 'Kuota harian akan terisi ulang otomatis pukul 00:00 WIB.',
      }),
      createEl('div', { className: 'ekm-modal-body' }, bodyChildren),
      createEl('div', { className: 'ekm-modal-foot' }, footButtons),
    ]);

    mountSingleModal({ titleId, dialogEl });
    return true;
  }

  function renderTierBadgeNode(status, opts = {}) {
    const svc = getMonetization();
    if (!svc || !status) return null;
    const meta = svc.getTierBadgeMeta(status);
    if (meta.tier === 'free' && !opts.includeFree) return null;
    const label = opts.compact ? meta.shortLabel : meta.label;
    return createEl('span', {
      className: `ekm-tier-badge is-${meta.tone}${opts.compact ? ' is-compact' : ''}`,
      text: label,
      attrs: {
        'data-no-translate': 'true',
        title: meta.summary,
      },
    });
  }

  function renderQuotaPillInto(containerEl, stateOrStatus, feature) {
    if (!containerEl) return;
    containerEl.textContent = '';

    const svc = getMonetization();
    if (!svc) return;

    const isSnapshot =
      stateOrStatus && typeof stateOrStatus === 'object' && 'authenticated' in stateOrStatus;
    const authenticated = isSnapshot ? Boolean(stateOrStatus.authenticated) : Boolean(stateOrStatus);
    const status = isSnapshot ? stateOrStatus.status : stateOrStatus;
    const examGuardActive = isSnapshot
      ? Boolean(stateOrStatus.examGuardActive)
      : typeof svc.isExamGuardActive === 'function' && svc.isExamGuardActive();

    if (!authenticated || !status) return;
    const pill = svc.formatQuotaPill(status, feature);
    if (!pill || !pill.visible) return;

    const tier = status.effectiveTier;
    const paywallEnabled = !(status.pricing && status.pricing.proPaywallEnabled === false);
    const canOpenFreePro = tier === 'free' && paywallEnabled && !examGuardActive;
    const canOpenPartnerFup = tier === 'school_partner' && pill.isExhausted && !examGuardActive;
    const isInteractive = canOpenFreePro || canOpenPartnerFup;

    const toneClass = pill.tone !== 'neutral' ? ` is-${pill.tone}` : '';

    if (isInteractive) {
      const btn = createEl('button', {
        type: 'button',
        className: `ekm-quota-pill${toneClass}`,
        text: pill.text,
        attrs: {
          'aria-label': pill.ariaLabel,
          title: canOpenFreePro
            ? 'Lihat informasi paket dan kuota harian'
            : 'Informasi batas pemakaian harian mitra sekolah',
          'data-no-translate': 'true',
        },
        onClick: () => {
          if (pill.isExhausted) {
            const payload = {
              code: 'AI_QUOTA_EXCEEDED',
              effectiveTier: tier,
              feature: pill.feature,
              used: pill.used,
              baseLimit: pill.baseLimit || 0,
              bonus: pill.bonus || 0,
              remaining: 0,
              resetAtWib: status.quotas.resetAtWib || '',
              rewardedAllowed: Boolean(status.adsPolicy && status.adsPolicy.rewardedEnabled),
              adsEnabledAndroid: Boolean(status.adsPolicy && status.adsPolicy.adsEnabledAndroid),
            };
            openQuotaExceededModal(svc.normalizeQuotaExceededPayload(payload, status), status);
          } else if (canOpenFreePro) {
            openProInfoModal(status);
          }
        },
      });
      containerEl.appendChild(btn);
      return;
    }

    const span = createEl('span', {
      className: `ekm-quota-pill${toneClass}`,
      text: pill.text,
      attrs: {
        role: 'status',
        'aria-label': pill.ariaLabel,
        title: pill.ariaLabel,
        'data-no-translate': 'true',
      },
    });
    containerEl.appendChild(span);
  }

  function renderProfilePlanCard(containerEl, state) {
    if (!containerEl) return;
    containerEl.textContent = '';

    const svc = getMonetization();
    if (!svc) return;

    const snap = state || svc.getState();

    // Loading state
    if (!snap.loaded && snap.loading) {
      const loadingCard = createEl('div', { className: 'ekm-plan-card' }, [
        createEl('div', { className: 'ekm-plan-title', text: 'Status Paket & Kuota AI' }),
        createEl('div', {
          className: 'ekm-plan-desc',
          text: 'Memuat informasi paket akun dan kuota AI harian...',
        }),
      ]);
      containerEl.appendChild(loadingCard);
      return;
    }

    // Error / unavailable state with explicit action
    if (!snap.status) {
      if (!snap.authenticated && !snap.error) return;
      const errCard = createEl('div', { className: 'ekm-plan-card' }, [
        createEl('div', { className: 'ekm-plan-head' }, [
          createEl('div', { className: 'ekm-plan-title-wrap' }, [
            createEl('div', { className: 'ekm-plan-title', text: 'Status Paket & Kuota AI' }),
            createEl('div', {
              className: 'ekm-plan-desc',
              text: 'Status paket belum dapat dimuat dari server. Kamu tetap bisa melanjutkan belajar seperti biasa.',
            }),
          ]),
          createEl('button', {
            type: 'button',
            className: 'ekm-btn ekm-btn-secondary',
            text: 'Muat Ulang',
            onClick: () => {
              svc.refresh({ force: true });
            },
          }),
        ]),
      ]);
      containerEl.appendChild(errCard);
      return;
    }

    const status = snap.status;
    const meta = svc.getTierBadgeMeta(status);
    const badgeNode = renderTierBadgeNode(status, { includeFree: true, compact: false });

    const children = [
      createEl('div', { className: 'ekm-plan-head' }, [
        createEl('div', { className: 'ekm-plan-title-wrap' }, [
          createEl('div', { className: 'ekm-plan-title', text: 'Status Paket & Kuota AI' }),
          createEl('div', { className: 'ekm-plan-desc', text: meta.summary }),
        ]),
        badgeNode,
      ]),
    ];

    if (status.effectiveTier === 'school_partner' && status.partnerSchool) {
      const partnerParts = [status.partnerSchool.name];
      if (status.partnerSchool.city) partnerParts.push(status.partnerSchool.city);
      const partnerLines = [
        createEl('div', {
          className: 'ekm-partner-box-title',
          text: `Mitra Terverifikasi: ${partnerParts.join(', ')}`,
        }),
      ];
      if (status.partnerSchool.className) {
        partnerLines.push(
          createEl('div', {
            text: `Aktif melalui kelas: ${status.partnerSchool.className}. Akses fitur premium gratis berlaku selama kamu terdaftar di kelas mitra.`,
          })
        );
      } else {
        partnerLines.push(
          createEl('div', {
            text: 'Akses fitur premium gratis aktif otomatis untuk akun mitra sekolah.',
          })
        );
      }
      children.push(createEl('div', { className: 'ekm-partner-box' }, partnerLines));
    }

    if (status.quotas && status.quotas.enforcementEnabled) {
      const ekoPill = svc.formatQuotaPill(status, 'ekotutor');
      const solPill = svc.formatQuotaPill(status, 'soluna');

      const buildMetric = (label, pillObj) => {
        const valText = pillObj.isUnlimited
          ? 'Tanpa batas harian'
          : pillObj.bonus > 0
            ? `${pillObj.remaining}/${pillObj.totalLimit} tersisa (+${pillObj.bonus} bonus)`
            : `${pillObj.remaining}/${pillObj.totalLimit} tersisa`;
        return createEl('div', { className: 'ekm-quota-metric' }, [
          createEl('div', { className: 'ekm-quota-metric-label', text: label }),
          createEl('div', {
            className: `ekm-quota-metric-val${pillObj.isExhausted ? ' is-exhausted' : ''}`,
            text: valText,
          }),
        ]);
      };

      children.push(
        createEl('div', { className: 'ekm-quota-grid' }, [
          buildMetric('EkoTutor AI (Harian)', ekoPill),
          buildMetric('Soluna 3D (Harian)', solPill),
        ])
      );
    }

    const footChildren = [];
    if (status.effectiveTier === 'free' || status.effectiveTier === 'school_partner') {
      footChildren.push(
        createEl('div', {
          className: 'ekm-reset-note',
          text: 'Kuota harian terisi ulang otomatis pukul 00:00 WIB.',
        })
      );
    }

    // Quiet secondary button ONLY for free users when paywall enabled & Exam Guard inactive
    if (meta.showUpgradeCta && !snap.examGuardActive) {
      footChildren.push(
        createEl('button', {
          type: 'button',
          className: 'ekm-btn ekm-btn-secondary',
          text: 'Lihat Info EkoPuncak Pro',
          attrs: { 'data-monetization-promo': 'true' },
          onClick: () => openProInfoModal(status),
        })
      );
    }

    if (footChildren.length > 0) {
      children.push(createEl('div', { className: 'ekm-plan-foot' }, footChildren));
    }

    containerEl.appendChild(createEl('div', { className: 'ekm-plan-card' }, children));
  }

  function renderMobileSheetTierInto(containerEl, onCloseSheet) {
    if (!containerEl) return;
    containerEl.textContent = '';

    const svc = getMonetization();
    if (!svc) return;
    const snap = svc.getState();
    if (!snap.authenticated || !snap.status) return;

    const status = snap.status;
    const meta = svc.getTierBadgeMeta(status);
    const badgeNode = renderTierBadgeNode(status, { includeFree: true, compact: false });

    const rowChildren = [badgeNode];

    if (meta.showUpgradeCta && !snap.examGuardActive) {
      rowChildren.push(
        createEl('button', {
          type: 'button',
          className: 'ekm-btn ekm-btn-secondary',
          text: 'Info EkoPuncak Pro',
          attrs: { 'data-monetization-promo': 'true' },
          onClick: () => {
            if (typeof onCloseSheet === 'function') onCloseSheet();
            openProInfoModal(status);
          },
        })
      );
    } else if (status.effectiveTier === 'school_partner') {
      rowChildren.push(
        createEl('span', {
          className: 'ekm-reset-note',
          text: 'Akses premium gratis aktif',
        })
      );
    }

    containerEl.appendChild(createEl('div', { className: 'ekm-mobile-sheet-tier' }, rowChildren));
  }

  const monetizationUi = {
    openProInfoModal,
    openQuotaExceededModal,
    closeModals,
    renderTierBadgeNode,
    renderQuotaPillInto,
    renderProfilePlanCard,
    renderMobileSheetTierInto,
  };

  EK.monetizationUi = monetizationUi;

  if (EK.monetization && typeof EK.monetization.registerUiHooks === 'function') {
    EK.monetization.registerUiHooks({
      openQuotaModal: openQuotaExceededModal,
      openProModal: openProInfoModal,
      closeModals,
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
