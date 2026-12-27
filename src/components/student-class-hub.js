// Integrasi Koneksi Kelas Guru & Mode Ujian Aman (Exam Guard) di Sisi Siswa (Web)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  function getFullscreenElement() {
    if (typeof document === 'undefined') return null;
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null
    );
  }

  function requestFullscreenSafe(el) {
    try {
      const target = el || (typeof document !== 'undefined' ? document.documentElement : null);
      if (!target) return Promise.resolve(false);
      const fn =
        target.requestFullscreen ||
        target.webkitRequestFullscreen ||
        target.mozRequestFullScreen ||
        target.msRequestFullscreen;
      if (typeof fn !== 'function') return Promise.resolve(false);
      const res = fn.call(target);
      if (res && typeof res.then === 'function') {
        return res.then(() => true).catch(() => false);
      }
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function exitFullscreenSafe() {
    try {
      if (!getFullscreenElement()) return;
      const fn =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;
      if (typeof fn === 'function') {
        const res = fn.call(document);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (e) {}
  }

  function getDownloadLinks() {
    const cfg = (typeof window !== 'undefined' && window.EKOPUNCAK_DOWNLOADS) || {};
    return {
      android: cfg.androidApkUrl || 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak.apk',
      desktop: cfg.releasesPageUrl || 'https://github.com/Lutzvex/EkoPuncak/releases/latest',
    };
  }

  function renderStimulusMediaHtml(q, u) {
    const parts = [];
    const safeImg = u.safeUrl ? u.safeUrl(q.image_url, { allowDataImage: true }) : '';
    if (safeImg) {
      parts.push(
        `<img src="${u.esc(safeImg)}" alt="Gambar soal" width="560" height="220" style="max-width:100%;max-height:220px;width:auto;height:auto;border-radius:12px;border:1px solid var(--border,#E2E8F0)" />`
      );
    }
    const mediaList = Array.isArray(q.stimulus_media)
      ? q.stimulus_media
      : q.media
        ? (Array.isArray(q.media) ? q.media : [q.media])
        : [];
    if (mediaList.length && EK.components && EK.components.QuestionMediaRenderer && typeof EK.components.QuestionMediaRenderer.renderMediaList === 'function') {
      try {
        const rendered = EK.components.QuestionMediaRenderer.renderMediaList(mediaList);
        if (rendered) parts.push(rendered);
      } catch (e) {}
    }
    return parts.join('');
  }

  function renderQuestionBodyHtml({ planItem, canonicalAnswer, u, eg }) {
    const q = planItem.question;
    const type = planItem.canonicalType;
    const displayAns = eg.mapCanonicalAnswerToDisplay(planItem, canonicalAnswer);
    const mediaHtml = renderStimulusMediaHtml(q, u);

    let interactionHtml = '';
    if (type === 'true_false_table') {
      const dispObj = displayAns && typeof displayAns === 'object' ? displayAns : {};
      interactionHtml = `
        <div class="stack-2">
          <div class="t-xs fw-8 c-muted">Tabel Benar / Salah: tentukan status setiap pernyataan di bawah ini.</div>
          ${planItem.displayStatements
            .map((st, di) => {
              const picked = dispObj[String(di)];
              return `
                <div class="flex items-center justify-between gap-3 p-3 rounded-xl flex-wrap" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                  <span class="t-sm fw-6 c-ink flex-1" style="min-width:180px">${di + 1}. ${u.esc(st.text)}</span>
                  <div class="flex gap-2">
                    <button type="button" class="btn btn-xs ${picked === true ? 'btn-primary' : 'btn-secondary'}" style="min-height:40px;min-width:74px" data-tf-row="${di}" data-tf-val="true" aria-pressed="${picked === true ? 'true' : 'false'}">Benar</button>
                    <button type="button" class="btn btn-xs ${picked === false ? 'btn-primary' : 'btn-secondary'}" style="min-height:40px;min-width:74px" data-tf-row="${di}" data-tf-val="false" aria-pressed="${picked === false ? 'true' : 'false'}">Salah</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`;
    } else if (type === 'multi_select') {
      const pickedSet = new Set(Array.isArray(displayAns) ? displayAns : []);
      const expectedCnt = eg.getCanonicalMultiExpectedIndices(q).length;
      interactionHtml = `
        <div class="stack-2">
          <div class="t-xs fw-8 c-muted">Pilihan Ganda Kompleks${expectedCnt > 0 ? `: pilih ${expectedCnt} jawaban yang tepat` : ': pilih semua jawaban yang tepat'} (${pickedSet.size} dipilih).</div>
          ${planItem.displayOptions
            .map((optText, di) => {
              const active = pickedSet.has(di);
              return `
                <button type="button" class="eg-opt-btn ${active ? 'is-selected' : ''}" data-multi-opt="${di}" aria-pressed="${active ? 'true' : 'false'}">
                  <span class="eg-opt-key" aria-hidden="true">${active ? '✓' : String.fromCharCode(65 + di)}</span>
                  <span class="flex-1">${u.esc(optText)}</span>
                </button>`;
            })
            .join('')}
        </div>`;
    } else {
      const pickedIdx = displayAns !== null && displayAns !== undefined ? Number(displayAns) : null;
      interactionHtml = `
        <div class="stack-2">
          ${planItem.displayOptions
            .map((optText, di) => {
              const active = pickedIdx === di;
              return `
                <button type="button" class="eg-opt-btn ${active ? 'is-selected' : ''}" data-mcq-opt="${di}" aria-pressed="${active ? 'true' : 'false'}">
                  <span class="eg-opt-key" aria-hidden="true">${String.fromCharCode(65 + di)}</span>
                  <span class="flex-1">${u.esc(optText)}</span>
                </button>`;
            })
            .join('')}
        </div>`;
    }

    return `
      <div class="t-md fw-7 c-ink" style="line-height:1.6">${u.esc(q.question_text || q.prompt || q.q || '')}</div>
      ${mediaHtml}
      ${interactionHtml}`;
  }

  // ============================================================================
  // Jalur 1: Tugas Biasa (Backward-Compatible, exam_guard_enabled = false)
  // ============================================================================
  function openRegularAssignmentModal({ assignment, questions, user, onSubmitted }) {
    const u = EK.u;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    if (eg && typeof eg.ensureStyles === 'function') eg.ensureStyles();

    const plan = eg
      ? eg.buildExamQuestionPlan(questions, { seed: `${user.id}:${assignment.id}`, shuffleQuestions: false, shuffleOptions: false })
      : questions.map((q, i) => ({ id: q.id || `q-${i + 1}`, canonicalType: 'pg', question: q, displayOptions: q.options || q.opts || [], optionDisplayToCanonical: (q.options || q.opts || []).map((_, k) => k), optionCanonicalToDisplay: (q.options || q.opts || []).map((_, k) => k), displayStatements: q.statements || [], rowDisplayToCanonical: (q.statements || []).map((_, k) => k), rowCanonicalToDisplay: (q.statements || []).map((_, k) => k) }));

    const answers = {};
    let idx = 0;
    let remainingSec = Math.max(60, (Number(assignment.duration_minutes) || 45) * 60);
    let finished = false;
    let timerId = null;

    const m = u.modal({
      size: 'lg',
      dismissible: true,
      onClose: () => {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      },
      html: '<div id="stuAsgQuizHost"></div>',
    });
    const host = u.$('#stuAsgQuizHost', m.el);

    const fmtTime = (s) => (eg ? eg.formatTimer(s) : `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`);

    const gradeAndSubmit = async () => {
      if (finished) return;
      finished = true;
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      const graded = eg
        ? eg.gradeCanonicalAnswers(questions, answers)
        : { score: 0, correctCount: 0, totalQuestions: questions.length };
      const kktp = Number(assignment.kktp_score ?? 80);
      const passed = graded.score >= kktp;

      await ts.submitAssignmentResult({
        assignmentId: assignment.id,
        studentId: user.id,
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        answers,
      });

      if (host) {
        host.innerHTML = `
          <div class="modal-head">
            <h3 class="h-card c-ink">Hasil Tugas: ${u.esc(assignment.title)}</h3>
            <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body text-center p-6 stack-3">
            <div class="fw-9" style="font-size:44px;color:${passed ? '#059669' : '#DC2626'}">${graded.score}</div>
            <div class="t-md fw-8 c-ink">${passed ? 'Tuntas (Memenuhi KKTP)' : 'Belum Mencapai KKTP, ayo latihan lagi.'}</div>
            <div class="t-sm fw-6 c-muted">Benar ${graded.correctCount} dari ${graded.totalQuestions} soal · Batas KKTP: ${kktp}</div>
            <div class="pt-3">
              <button type="button" data-close class="btn btn-primary">Selesai &amp; Kembali ke Beranda</button>
            </div>
          </div>`;
        u.icons(host);
      }
      u.toast(`Nilai tugas tersimpan (${graded.score}).`, { type: passed ? 'success' : 'info' });
      if (typeof onSubmitted === 'function') onSubmitted();
    };

    const renderQuestion = () => {
      if (!host || finished) return;
      const planItem = plan[idx];
      const curAns = answers[planItem.id];

      host.innerHTML = `
        <div class="modal-head">
          <div class="min-w-0 flex-1">
            <div class="t-xs fw-8 c-emerald">TUGAS GURU · Soal ${idx + 1} dari ${plan.length}</div>
            <h3 class="h-card c-ink truncate">${u.esc(assignment.title)}</h3>
          </div>
          <span class="badge badge-emerald tabular" id="stuAsgClock">${fmtTime(remainingSec)}</span>
          <button type="button" id="stuAsgAbortBtn" class="icon-btn" aria-label="Tutup tugas"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-4">
          ${renderQuestionBodyHtml({ planItem, canonicalAnswer: curAns, u, eg })}
        </div>
        <div class="modal-foot flex items-center justify-between gap-2">
          <button type="button" id="stuAsgPrevBtn" class="btn btn-secondary btn-sm" ${idx === 0 ? 'disabled' : ''}>Sebelumnya</button>
          <div class="flex gap-2">
            ${
              idx < plan.length - 1
                ? '<button type="button" id="stuAsgNextBtn" class="btn btn-primary btn-sm">Selanjutnya</button>'
                : '<button type="button" id="stuAsgFinishBtn" class="btn btn-primary btn-sm">Kumpulkan Tugas</button>'
            }
          </div>
        </div>`;

      u.$('#stuAsgAbortBtn', host)?.addEventListener('click', () => {
        if (timerId) clearInterval(timerId);
        m.close();
      });
      u.$$('[data-mcq-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-mcq-opt'));
          answers[planItem.id] = eg.mapDisplayAnswerToCanonical(planItem, di);
          renderQuestion();
        });
      });
      u.$$('[data-multi-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-multi-opt'));
          const ci = planItem.optionDisplayToCanonical[di];
          const prev = new Set(Array.isArray(answers[planItem.id]) ? answers[planItem.id] : []);
          if (prev.has(ci)) prev.delete(ci);
          else prev.add(ci);
          answers[planItem.id] = Array.from(prev).sort((a, b) => a - b);
          renderQuestion();
        });
      });
      u.$$('[data-tf-row]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-tf-row'));
          const ci = planItem.rowDisplayToCanonical[di];
          const val = btn.getAttribute('data-tf-val') === 'true';
          answers[planItem.id] = { ...(answers[planItem.id] || {}), [String(ci)]: val };
          renderQuestion();
        });
      });
      u.$('#stuAsgPrevBtn', host)?.addEventListener('click', () => {
        if (idx > 0) {
          idx -= 1;
          renderQuestion();
        }
      });
      u.$('#stuAsgNextBtn', host)?.addEventListener('click', () => {
        if (idx < plan.length - 1) {
          idx += 1;
          renderQuestion();
        }
      });
      u.$('#stuAsgFinishBtn', host)?.addEventListener('click', () => gradeAndSubmit());
      u.icons(host);
    };

    timerId = setInterval(() => {
      remainingSec = Math.max(0, remainingSec - 1);
      const clock = u.$('#stuAsgClock', m.el);
      if (clock) clock.textContent = fmtTime(remainingSec);
      if (remainingSec <= 0) gradeAndSubmit();
    }, 1000);

    renderQuestion();
  }

  // ============================================================================
  // Jalur 2: Mode Ujian Aman (Exam Guard ala GO Expert + Bridge Siap Electron)
  // ============================================================================
  function openExamGuardModal({ assignment, questions, user, onSubmitted }) {
    const u = EK.u;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    eg.ensureStyles();

    const cfg = eg.normalizeConfig(assignment);
    const platform = eg.getPlatformTag();
    const runningInDesktop = eg.isDesktopApp();

    // 1. Gerbang Wajib Aplikasi (jika guru mengaktifkan Wajib Aplikasi dan siswa membuka dari Web biasa)
    if (cfg.requireApp && !runningInDesktop) {
      const links = getDownloadLinks();
      u.modal({
        size: 'md',
        dismissible: true,
        html: `
          <div class="modal-head">
            <div class="flex items-center gap-2 min-w-0">
              <span class="eg-badge is-app"><i data-lucide="smartphone" class="ic-xs"></i> Wajib Aplikasi</span>
              <h3 class="h-card c-ink truncate">${u.esc(assignment.title)}</h3>
            </div>
            <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
          </div>
          <div class="eg-alert-stage">
            <div class="eg-alert-icon is-info"><i data-lucide="shield-alert" class="ic-lg"></i></div>
            <h4 class="h-section c-ink">Ujian Ini Wajib Dikerjakan di Aplikasi EkoPuncak</h4>
            <p class="t-sm fw-6 c-muted" style="max-width:440px">
              Gurumu mengaktifkan proteksi tingkat perangkat agar tangkapan layar (screenshot) dan rekam layar diblokir penuh oleh sistem operasi. Silakan buka ujian ini melalui aplikasi EkoPuncak Android atau Desktop.
            </p>
            <div class="flex items-center justify-center gap-2 flex-wrap pt-2 w-full">
              <a href="${u.esc(links.android)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                <i data-lucide="download" class="ic-xs"></i> Unduh Aplikasi Android (.apk)
              </a>
              <a href="${u.esc(links.desktop)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
                <i data-lucide="monitor-down" class="ic-xs"></i> Unduh Aplikasi Desktop
              </a>
            </div>
          </div>
          <div class="modal-foot flex justify-end">
            <button type="button" data-close class="btn btn-secondary btn-sm">Kembali ke Beranda</button>
          </div>`,
      });
      return;
    }

    // 2. State Mesin Sesi Mode Ujian Aman
    const questionPlan = eg.buildExamQuestionPlan(questions, {
      seed: `${user.id}:${assignment.id}`,
      shuffleQuestions: cfg.shuffleQuestions,
      shuffleOptions: cfg.shuffleOptions,
    });

    let stage = 'confirm'; // 'confirm' | 'loading' | 'active' | 'confirm_submit' | 'kicked' | 'locked' | 'submitting' | 'result' | 'blocked_info' | 'error'
    let idx = 0;
    let canonicalAnswers = {};
    let sessionObj = null;
    let clockOffsetMs = 0;
    let expiresAtIso = null;
    let effectiveMaxViolations = cfg.maxViolations;
    let violationCount = 0;
    let remainingViolations = cfg.maxViolations;
    let lastViolationReason = '';
    let statusMessage = '';
    let infoTitle = '';
    let infoBody = '';
    let resultData = null;
    let hadEnteredFullscreen = false;
    let dirtyDraft = false;
    let cleanedUp = false;
    let submitting = false;

    let timerId = null;
    let draftDebounceId = null;
    let draftPeriodicId = null;
    let watermarkEl = null;

    const violationGuard = eg.createViolationGuard({
      cooldownMs: 1500,
      resumeGraceMs: runningInDesktop ? 500 : 800,
      onViolation: (reason) => {
        handleViolationDetected(reason);
      },
    });

    const desktopHandshake = runningInDesktop && typeof eg.createDesktopExamGuardHandshake === 'function'
      ? eg.createDesktopExamGuardHandshake({
          violationGuard,
          stabilizeMs: 400,
          onRawEvent: (payload) => {
            if (payload && payload.type === 'close_attempt' && stage === 'kicked') {
              u.toast('Selesaikan atau kumpulkan ujian terlebih dahulu sebelum menutup aplikasi.', { type: 'info' });
            }
          },
        })
      : null;

    const m = u.modal({
      size: 'lg',
      dismissible: false,
      wrapClass: 'eko-exam-modal-wrap',
      modalClass: 'eko-exam-modal',
      onClose: () => {
        cleanupAll();
      },
      html: '<div id="stuExamGuardHost"></div>',
    });
    const host = u.$('#stuExamGuardHost', m.el);

    // Pastikan jika pengguna berpindah rute SPA, seluruh listener & Desktop guard dibersihkan total
    const prevGlobalCleanup = EK._activeExamGuardCleanup;
    if (typeof prevGlobalCleanup === 'function') {
      try { prevGlobalCleanup(); } catch (e) {}
    }

    const mountWatermark = () => {
      if (watermarkEl || typeof document === 'undefined') return;
      const el = document.createElement('div');
      el.id = 'ekoExamWatermark';
      el.className = 'eko-exam-watermark';
      el.setAttribute('aria-hidden', 'true');
      const shortId = String(user.id || 'SISWA').slice(0, 8).toUpperCase();
      const label = `${user.name || 'Siswa EkoPuncak'} · ${shortId}`;
      el.innerHTML = Array.from({ length: 12 }, () => `<span>${u.esc(label)}</span>`).join('');
      document.body.appendChild(el);
      watermarkEl = el;
    };

    const unmountWatermark = () => {
      if (watermarkEl) {
        try { watermarkEl.remove(); } catch (e) {}
        watermarkEl = null;
      }
      const leftover = document.getElementById('ekoExamWatermark');
      if (leftover) {
        try { leftover.remove(); } catch (e) {}
      }
    };

    // Proteksi keyboard, klik kanan, dan salin teks selama ujian berlangsung
    const onContextMenu = (e) => {
      if (stage === 'active' || stage === 'confirm_submit') {
        e.preventDefault();
      }
    };
    const onCopyCut = (e) => {
      if (stage === 'active' || stage === 'confirm_submit') {
        e.preventDefault();
      }
    };
    const onSelectStart = (e) => {
      if (stage === 'active' || stage === 'confirm_submit') {
        e.preventDefault();
      }
    };
    const onKeyDown = (e) => {
      if (stage !== 'active' && stage !== 'confirm_submit') return;
      const key = String(e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      if (
        key === 'f12' ||
        key === 'printscreen' ||
        (ctrlOrMeta && ['c', 'x', 'p', 'u', 's'].includes(key)) ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.hidden) {
        violationGuard.handleSignal('tab_hidden');
      }
    };
    const onWindowBlur = () => {
      violationGuard.handleSignal('window_blur');
    };
    const onFullscreenChange = () => {
      if (getFullscreenElement()) {
        hadEnteredFullscreen = true;
        return;
      }
      if (hadEnteredFullscreen) {
        violationGuard.handleSignal('fullscreen_exit');
      }
    };
    const onBeforeUnload = (e) => {
      if (stage === 'active' || stage === 'confirm_submit' || stage === 'kicked') {
        eg.writeLocalDraft(user.id, assignment.id, canonicalAnswers);
        e.preventDefault();
        e.returnValue = '';
      }
    };

    let listenersAttached = false;
    const attachDomProtections = () => {
      if (listenersAttached || typeof document === 'undefined') return;
      listenersAttached = true;
      document.body.classList.add('eko-exam-guard-active');
      mountWatermark();
      document.addEventListener('contextmenu', onContextMenu, true);
      document.addEventListener('copy', onCopyCut, true);
      document.addEventListener('cut', onCopyCut, true);
      document.addEventListener('selectstart', onSelectStart, true);
      document.addEventListener('keydown', onKeyDown, true);
      document.addEventListener('visibilitychange', onVisibilityChange);
      window.addEventListener('blur', onWindowBlur);
      // Di Desktop Electron, kontrol fullscreen diserahkan penuh ke main.js agar tombol Esc tidak memicu desinkronisasi HTML5 fullscreen
      if (!runningInDesktop) {
        document.addEventListener('fullscreenchange', onFullscreenChange);
        document.addEventListener('webkitfullscreenchange', onFullscreenChange);
      }
      window.addEventListener('beforeunload', onBeforeUnload);
    };

    const detachProtections = () => {
      if (typeof document !== 'undefined') {
        document.body.classList.remove('eko-exam-guard-active');
        if (listenersAttached) {
          document.removeEventListener('contextmenu', onContextMenu, true);
          document.removeEventListener('copy', onCopyCut, true);
          document.removeEventListener('cut', onCopyCut, true);
          document.removeEventListener('selectstart', onSelectStart, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          window.removeEventListener('blur', onWindowBlur);
          if (!runningInDesktop) {
            document.removeEventListener('fullscreenchange', onFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
          }
          window.removeEventListener('beforeunload', onBeforeUnload);
        }
      }
      listenersAttached = false;
      hadEnteredFullscreen = false;
      unmountWatermark();
      if (runningInDesktop) {
        if (desktopHandshake) {
          desktopHandshake.deactivate().catch(() => {});
        } else {
          eg.setDesktopExamGuard(false).catch(() => {});
        }
      } else {
        exitFullscreenSafe();
      }
    };

    const stopTimers = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (draftDebounceId) {
        clearTimeout(draftDebounceId);
        draftDebounceId = null;
      }
      if (draftPeriodicId) {
        clearInterval(draftPeriodicId);
        draftPeriodicId = null;
      }
    };

    const onModalEscape = (e) => {
      if (e.key === 'Escape' && (stage === 'confirm' || stage === 'blocked_info' || stage === 'error' || stage === 'result')) {
        e.preventDefault();
        cleanupAll();
        m.close();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', onModalEscape);
    }

    const cleanupAll = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', onModalEscape);
      }
      violationGuard.disarm();
      stopTimers();
      detachProtections();
      if (EK.monetization && typeof EK.monetization.setExamGuardActive === 'function') {
        EK.monetization.setExamGuardActive(false);
      }
      if (EK._activeExamGuardCleanup === forceRouteCleanup) {
        EK._activeExamGuardCleanup = null;
      }
    };

    const forceRouteCleanup = () => {
      cleanupAll();
      m.close();
    };
    EK._activeExamGuardCleanup = forceRouteCleanup;
    if (EK.monetization && typeof EK.monetization.setExamGuardActive === 'function') {
      EK.monetization.setExamGuardActive(true);
    }

    const getRemainingSecNow = () => {
      if (!expiresAtIso) return Math.max(0, (Number(assignment.duration_minutes) || 45) * 60);
      return eg.getRemainingSeconds(expiresAtIso, clockOffsetMs, Date.now());
    };

    const syncClockDisplay = () => {
      const rem = getRemainingSecNow();
      const formatted = eg.formatTimer(rem);
      u.$$('[data-eg-clock]', m.el).forEach((el) => {
        el.textContent = formatted;
        el.classList.toggle('is-urgent', rem <= 120);
      });
      if (rem <= 0 && (stage === 'active' || stage === 'confirm_submit' || stage === 'kicked')) {
        finalizeAndSubmit({ isAuto: true, autoReason: 'Waktu pengerjaan ujian telah habis.' });
      }
    };

    const startServerTimer = () => {
      if (timerId) clearInterval(timerId);
      syncClockDisplay();
      timerId = setInterval(syncClockDisplay, 1000);
    };

    const scheduleDraftSync = (immediate = false) => {
      eg.writeLocalDraft(user.id, assignment.id, canonicalAnswers);
      dirtyDraft = true;
      if (draftDebounceId) {
        clearTimeout(draftDebounceId);
        draftDebounceId = null;
      }
      const runSync = async () => {
        if (!dirtyDraft || cleanedUp || submitting) return;
        if (stage !== 'active' && stage !== 'confirm_submit' && stage !== 'kicked') return;
        dirtyDraft = false;
        const res = await ts.saveExamGuardDraft(assignment.id, canonicalAnswers);
        if (res && res.server_now) {
          clockOffsetMs = eg.computeClockOffsetMs(res.server_now, Date.now());
        }
        if (res && res.expired) {
          finalizeAndSubmit({ isAuto: true, autoReason: 'Waktu pengerjaan ujian telah habis.' });
        }
      };
      if (immediate) {
        runSync();
      } else {
        draftDebounceId = setTimeout(runSync, 2200);
      }
    };

    const startPeriodicDraftSync = () => {
      if (draftPeriodicId) clearInterval(draftPeriodicId);
      draftPeriodicId = setInterval(() => {
        if (dirtyDraft && (stage === 'active' || stage === 'confirm_submit')) {
          scheduleDraftSync(true);
        }
      }, 25000);
    };

    const applyServerSessionPayload = (res) => {
      if (!res || typeof res !== 'object') return;
      if (res.server_now) {
        clockOffsetMs = eg.computeClockOffsetMs(res.server_now, Date.now());
      }
      if (res.session && typeof res.session === 'object') {
        sessionObj = res.session;
        if (res.session.expires_at) expiresAtIso = res.session.expires_at;
        violationCount = Math.max(0, Number(res.session.violation_count) || 0);
        const extraV = Math.max(0, Number(res.session.extra_violations_granted) || 0);
        effectiveMaxViolations = Number(res.effective_max_violations) || (cfg.maxViolations + extraV);
      }
      if (res.violation_count !== undefined) {
        violationCount = Math.max(0, Number(res.violation_count) || 0);
      }
      if (res.effective_max_violations !== undefined) {
        effectiveMaxViolations = Math.max(1, Number(res.effective_max_violations) || cfg.maxViolations);
      }
      if (res.remaining_violations !== undefined) {
        remainingViolations = Math.max(0, Number(res.remaining_violations) || 0);
      } else {
        remainingViolations = Math.max(0, effectiveMaxViolations - violationCount);
      }
    };

    const finalizeAndSubmit = async ({ isAuto = false, autoReason = '' } = {}) => {
      if (submitting || stage === 'result') return;
      submitting = true;
      // WAJIB disarm guard SEBELUM keluar fullscreen / submit agar tidak pernah memicu pelanggaran palsu
      violationGuard.disarm();
      stopTimers();
      detachProtections();

      stage = 'submitting';
      statusMessage = isAuto
        ? 'Mengumpulkan jawaban sementaramu secara otomatis ke server...'
        : 'Menilai dan menyimpan jawaban ujianmu...';
      render();

      const graded = eg.gradeCanonicalAnswers(questions, canonicalAnswers);
      const kktp = Number(assignment.kktp_score ?? 80);
      const passed = graded.score >= kktp;

      const subRes = await ts.submitAssignmentResult({
        assignmentId: assignment.id,
        studentId: user.id,
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        answers: canonicalAnswers,
      });

      if (subRes && subRes.blocked) {
        submitting = false;
        stage = 'locked';
        statusMessage = subRes.error || 'Sesi ujianmu sedang terkunci. Minta guru untuk membuka kunci.';
        render();
        return;
      }

      eg.clearLocalDraft(user.id, assignment.id);
      resultData = {
        ...graded,
        kktp,
        passed,
        isAuto,
        autoReason,
      };
      stage = 'result';
      render();
      u.toast(
        isAuto ? `Ujian dikumpulkan otomatis (Nilai: ${graded.score}).` : `Nilai ujian tersimpan (${graded.score}).`,
        { type: passed ? 'success' : 'info' }
      );
      if (typeof onSubmitted === 'function') onSubmitted();
    };

    const handleViolationDetected = async (reason) => {
      if (submitting || cleanedUp || stage === 'result' || stage === 'locked') return;
      lastViolationReason = reason;
      // Sembunyikan soal SEKETIKA sebelum panggilan jaringan selesai
      stage = 'kicked';
      statusMessage = 'Mencatat peristiwa keluar layar ke server...';
      eg.writeLocalDraft(user.id, assignment.id, canonicalAnswers);
      render();

      const res = await ts.recordExamViolation(assignment.id, reason, platform, canonicalAnswers);
      if (cleanedUp || submitting) return;

      if (!res || !res.ok) {
        if (res && res.code === 'ALREADY_SUBMITTED') {
          violationGuard.disarm();
          stopTimers();
          detachProtections();
          stage = 'blocked_info';
          infoTitle = 'Ujian Sudah Dikumpulkan';
          infoBody = 'Sesi ujian ini sudah tercatat terkumpul di server.';
          render();
          return;
        }
        statusMessage = (res && res.error) || 'Pelanggaran tercatat lokal; tekan Lanjutkan Ujian setelah koneksi stabil.';
        render();
        return;
      }

      applyServerSessionPayload(res);
      const nextStatus = String(res.status || (res.session && res.session.status) || 'kicked');

      if (res.expired || nextStatus === 'auto_submitted') {
        await finalizeAndSubmit({
          isAuto: true,
          autoReason: res.expired
            ? 'Waktu pengerjaan ujian telah habis.'
            : 'Batas toleransi keluar dari layar ujian tercapai sehingga jawabanmu dikumpulkan otomatis.',
        });
        return;
      }

      if (nextStatus === 'locked') {
        violationGuard.disarm();
        detachProtections();
        stage = 'locked';
        statusMessage = '';
        render();
        return;
      }

      stage = 'kicked';
      statusMessage = '';
      render();
    };

    const enterOrResumeExamFromGesture = async ({ isResume = false } = {}) => {
      // Di Web browser, minta HTML5 fullscreen langsung di dalam gesture klik.
      // Di Desktop Electron, lewati HTML5 fullscreen dan serahkan kontrol penuh ke Electron main.js.
      if (!runningInDesktop) {
        const fsEntered = await requestFullscreenSafe(document.documentElement);
        if (fsEntered && getFullscreenElement()) {
          hadEnteredFullscreen = true;
        }
      }

      stage = 'loading';
      statusMessage = isResume ? 'Menyambungkan kembali sesi ujian...' : 'Menyiapkan sesi Mode Ujian Aman...';
      render();

      const res = await ts.startOrResumeExamSession(assignment.id, platform);
      if (cleanedUp) return;

      if (!res || !res.ok) {
        applyServerSessionPayload(res);
        const code = String((res && res.code) || '');
        if (code === 'SESSION_LOCKED') {
          violationGuard.disarm();
          detachProtections();
          if (expiresAtIso) startServerTimer();
          stage = 'locked';
          statusMessage = isResume ? 'Status masih terkunci. Minta guru menekan Buka Kunci di menu Rekap Nilai lalu cek lagi.' : '';
          render();
          return;
        }
        if (code === 'TIME_EXPIRED') {
          const serverDraft = (res.session && res.session.draft_answers && typeof res.session.draft_answers === 'object')
            ? res.session.draft_answers
            : {};
          const localDraft = eg.readLocalDraft(user.id, assignment.id);
          canonicalAnswers = { ...localDraft, ...serverDraft };
          await finalizeAndSubmit({ isAuto: true, autoReason: 'Waktu pengerjaan ujian telah habis.' });
          return;
        }
        if (code === 'ALREADY_SUBMITTED' || code === 'DEADLINE_PASSED' || code === 'NOT_CLASS_MEMBER') {
          violationGuard.disarm();
          stopTimers();
          detachProtections();
          stage = 'blocked_info';
          infoTitle = code === 'ALREADY_SUBMITTED'
            ? 'Ujian Sudah Dikumpulkan'
            : code === 'DEADLINE_PASSED'
              ? 'Tenggat Waktu Berakhir'
              : 'Akses Ujian Tidak Tersedia';
          infoBody = (res && res.error) || 'Kamu tidak dapat membuka sesi ujian ini.';
          render();
          return;
        }
        detachProtections();
        stage = 'error';
        statusMessage = (res && res.error) || 'Gagal menghubungkan ke server Mode Ujian Aman. Periksa koneksi internetmu lalu coba lagi.';
        render();
        return;
      }

      applyServerSessionPayload(res);

      // Gabungkan draft server + draft lokal agar jawaban siswa tetap utuh setelah kicked/reload
      const serverDraft = (res.session && res.session.draft_answers && typeof res.session.draft_answers === 'object')
        ? res.session.draft_answers
        : {};
      const localDraft = eg.readLocalDraft(user.id, assignment.id);
      canonicalAnswers = { ...localDraft, ...serverDraft, ...canonicalAnswers };
      eg.writeLocalDraft(user.id, assignment.id, canonicalAnswers);

      attachDomProtections();

      if (runningInDesktop && desktopHandshake) {
        // Aktifkan proteksi OS Electron dan tunggu stabilisasi (~400ms) SEBELUM violationGuard.arm()
        await desktopHandshake.activate({ assignmentId: assignment.id });
        if (cleanedUp) return;
      }

      startServerTimer();
      startPeriodicDraftSync();

      stage = 'active';
      statusMessage = '';
      render();
      if (!runningInDesktop) {
        violationGuard.arm();
      }
    };

    const render = () => {
      if (!host) return;

      if (stage === 'confirm') {
        const dueLabel = assignment.due_at
          ? new Date(assignment.due_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
          : 'Tidak dibatasi tenggat khusus';
        host.innerHTML = `
          <div class="modal-head">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="eg-badge is-guard"><i data-lucide="shield-check" class="ic-xs"></i> Mode Ujian Aman</span>
                ${cfg.requireApp ? '<span class="eg-badge is-app">Aplikasi Resmi</span>' : ''}
              </div>
              <h3 class="h-card c-ink truncate">${u.esc(assignment.title)}</h3>
            </div>
            <button type="button" id="egCancelStartBtn" class="icon-btn" aria-label="Batal"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body stack-4">
            <div class="grid-3 gap-2">
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Durasi Ujian</div>
                <div class="fw-9 t-md c-ink mt-1">${Number(assignment.duration_minutes) || 45} Menit</div>
              </div>
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Jumlah Soal</div>
                <div class="fw-9 t-md c-ink mt-1">${questionPlan.length} Butir</div>
              </div>
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Batas Keluar Layar</div>
                <div class="fw-9 t-md c-red mt-1">Maks. ${cfg.maxViolations}x</div>
              </div>
            </div>

            <div class="eg-rule-list">
              <div class="fw-8 t-xs c-ink mb-1">Aturan Mode Ujian Aman</div>
              <div class="eg-rule-item">
                <i data-lucide="maximize-2" class="ic-sm c-emerald shrink-0"></i>
                <span>Ujian berjalan pada layar penuh (fullscreen). Dilarang pindah tab, minimize, atau membuka aplikasi lain.</span>
              </div>
              <div class="eg-rule-item">
                <i data-lucide="clock" class="ic-sm c-emerald shrink-0"></i>
                <span>Timer mengikuti jam server secara akurat dan tetap berjalan walaupun kamu keluar dari layar ujian.</span>
              </div>
              <div class="eg-rule-item">
                <i data-lucide="alert-triangle" class="ic-sm c-gold shrink-0"></i>
                <span>
                  Bila keluar mencapai batas (${cfg.maxViolations}x):
                  <strong>${cfg.lockAction === 'auto_submit' ? 'ujian dikumpulkan otomatis memakai jawaban tersimpan.' : 'ujian dikunci sampai guru membuka kunci.'}</strong>
                </span>
              </div>
              ${
                cfg.shuffleQuestions || cfg.shuffleOptions
                  ? `<div class="eg-rule-item">
                       <i data-lucide="shuffle" class="ic-sm c-sky shrink-0"></i>
                       <span>${cfg.shuffleQuestions && cfg.shuffleOptions ? 'Urutan soal dan opsi jawaban diacak khusus akunmu.' : cfg.shuffleQuestions ? 'Urutan soal diacak khusus akunmu.' : 'Urutan opsi jawaban diacak khusus akunmu.'}</span>
                     </div>`
                  : ''
              }
              <div class="t-xs fw-6 c-muted pt-1">Tenggat: ${u.esc(dueLabel)} · KKTP: ${assignment.kktp_score ?? 80}</div>
            </div>
          </div>
          <div class="modal-foot flex items-center justify-between gap-2 flex-wrap">
            <button type="button" id="egCancelStartFootBtn" class="btn btn-secondary btn-sm">Batal</button>
            <button type="button" id="egStartExamBtn" class="btn btn-primary">
              <i data-lucide="shield-check" class="ic-sm"></i> Mulai Ujian Aman
            </button>
          </div>`;

        u.$('#egCancelStartBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.$('#egCancelStartFootBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.$('#egStartExamBtn', host)?.addEventListener('click', () => enterOrResumeExamFromGesture({ isResume: false }));
        u.icons(host);
        return;
      }

      if (stage === 'loading' || stage === 'submitting') {
        host.innerHTML = `
          <div class="eg-alert-stage">
            <div class="eg-alert-icon is-info"><i data-lucide="loader-2" class="ic-lg"></i></div>
            <h4 class="h-card c-ink">${stage === 'submitting' ? 'Menyimpan Hasil Ujian' : 'Menyiapkan Sesi Ujian'}</h4>
            <p class="t-sm fw-6 c-muted">${u.esc(statusMessage || 'Mohon tunggu sebentar...')}</p>
          </div>`;
        u.icons(host);
        return;
      }

      if (stage === 'kicked') {
        const reasonLabel = eg.formatViolationReason(lastViolationReason);
        const remSec = getRemainingSecNow();
        host.innerHTML = `
          <div class="eg-cbt-bar">
            <span class="eg-badge is-warn"><i data-lucide="alert-triangle" class="ic-xs"></i> Peringatan Keluar Layar</span>
            <span class="eg-cbt-timer ${remSec <= 120 ? 'is-urgent' : ''}" data-eg-clock>${eg.formatTimer(remSec)}</span>
          </div>
          <div class="eg-alert-stage">
            <div class="eg-alert-icon is-warn"><i data-lucide="shield-alert" class="ic-xl"></i></div>
            <h3 class="h-section c-ink">Kamu dikeluarkan dari soal secara otomatis karena meninggalkan layar ujian.</h3>
            <p class="t-sm fw-6 c-muted" style="max-width:480px">
              Penyebab terdeteksi: <strong>${u.esc(reasonLabel)}</strong>. Timer server terus berjalan selama dialog peringatan ini terbuka.
            </p>
            <div class="grid-2 gap-3 w-full" style="max-width:440px">
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Pelanggaran Tercatat</div>
                <div class="fw-9 t-lg c-red tabular mt-1">${violationCount} / ${effectiveMaxViolations}</div>
              </div>
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Sisa Kesempatan Keluar</div>
                <div class="fw-9 t-lg c-ink tabular mt-1">${remainingViolations} kali</div>
              </div>
            </div>
            ${statusMessage ? `<div class="t-xs fw-7 c-muted">${u.esc(statusMessage)}</div>` : ''}
            <div class="t-xs fw-6 c-emerald">Jawaban sementaramu sudah tersimpan aman.</div>
            <div class="pt-2">
              <button type="button" id="egResumeAfterKickBtn" class="btn btn-primary">
                <i data-lucide="play" class="ic-sm"></i> Lanjutkan Ujian
              </button>
            </div>
          </div>`;

        u.$('#egResumeAfterKickBtn', host)?.addEventListener('click', () => enterOrResumeExamFromGesture({ isResume: true }));
        u.icons(host);
        return;
      }

      if (stage === 'locked') {
        const remSec = getRemainingSecNow();
        host.innerHTML = `
          <div class="eg-cbt-bar">
            <span class="eg-badge is-locked"><i data-lucide="lock" class="ic-xs"></i> Ujian Terkunci</span>
            ${expiresAtIso ? `<span class="eg-cbt-timer ${remSec <= 120 ? 'is-urgent' : ''}" data-eg-clock>${eg.formatTimer(remSec)}</span>` : ''}
          </div>
          <div class="eg-alert-stage">
            <div class="eg-alert-icon is-locked"><i data-lucide="lock" class="ic-xl"></i></div>
            <h3 class="h-section c-ink">Sesi Ujianmu Terkunci Sementara</h3>
            <p class="t-sm fw-6 c-muted" style="max-width:480px">
              Kamu telah mencapai batas keluar layar (${violationCount} / ${effectiveMaxViolations}). Soal disembunyikan sampai gurumu menekan tombol <strong>Buka Kunci</strong> di menu Rekap Nilai.
            </p>
            ${statusMessage ? `<div class="eg-note-box" style="max-width:460px;text-align:left"><i data-lucide="info" class="ic-sm shrink-0"></i><span>${u.esc(statusMessage)}</span></div>` : ''}
            <div class="flex items-center justify-center gap-2 flex-wrap pt-2">
              <button type="button" id="egCheckUnlockBtn" class="btn btn-primary">
                <i data-lucide="refresh-cw" class="ic-sm"></i> Cek Status Buka Kunci
              </button>
              <button type="button" id="egExitLockedBtn" class="btn btn-secondary btn-sm">Kembali ke Beranda</button>
            </div>
          </div>`;

        u.$('#egCheckUnlockBtn', host)?.addEventListener('click', () => enterOrResumeExamFromGesture({ isResume: true }));
        u.$('#egExitLockedBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.icons(host);
        return;
      }

      if (stage === 'blocked_info' || stage === 'error') {
        host.innerHTML = `
          <div class="modal-head">
            <h3 class="h-card c-ink truncate">${u.esc(assignment.title)}</h3>
            <button type="button" id="egCloseInfoBtn" class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
          </div>
          <div class="eg-alert-stage">
            <div class="eg-alert-icon ${stage === 'error' ? 'is-warn' : 'is-info'}">
              <i data-lucide="${stage === 'error' ? 'wifi-off' : 'info'}" class="ic-lg"></i>
            </div>
            <h4 class="h-section c-ink">${u.esc(stage === 'error' ? 'Kendala Koneksi Ujian' : infoTitle)}</h4>
            <p class="t-sm fw-6 c-muted" style="max-width:460px">${u.esc(stage === 'error' ? statusMessage : infoBody)}</p>
            <div class="flex items-center justify-center gap-2 flex-wrap pt-2">
              ${stage === 'error' ? '<button type="button" id="egRetryStartBtn" class="btn btn-primary btn-sm">Coba Lagi</button>' : ''}
              <button type="button" id="egCloseInfoFootBtn" class="btn btn-secondary btn-sm">Tutup</button>
            </div>
          </div>`;

        u.$('#egCloseInfoBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.$('#egCloseInfoFootBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.$('#egRetryStartBtn', host)?.addEventListener('click', () => enterOrResumeExamFromGesture({ isResume: Boolean(sessionObj) }));
        u.icons(host);
        return;
      }

      if (stage === 'result' && resultData) {
        host.innerHTML = `
          <div class="modal-head">
            <h3 class="h-card c-ink">Hasil Ujian: ${u.esc(assignment.title)}</h3>
            <button type="button" id="egCloseResultBtn" class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body text-center p-6 stack-3">
            ${resultData.isAuto ? '<span class="eg-badge is-auto mx-auto">Dikumpulkan Otomatis</span>' : '<span class="eg-badge is-guard mx-auto">Terkumpul di Server</span>'}
            <div class="fw-9" style="font-size:44px;color:${resultData.passed ? '#059669' : '#DC2626'}">${resultData.score}</div>
            <div class="t-md fw-8 c-ink">${resultData.passed ? 'Tuntas (Memenuhi KKTP)' : 'Belum Mencapai KKTP'}</div>
            <div class="t-sm fw-6 c-muted">Benar ${resultData.correctCount} dari ${resultData.totalQuestions} soal · Batas KKTP: ${resultData.kktp}</div>
            ${resultData.autoReason ? `<p class="t-xs fw-6 c-muted mx-auto" style="max-width:420px">${u.esc(resultData.autoReason)}</p>` : ''}
            <div class="pt-3">
              <button type="button" id="egFinishResultBtn" class="btn btn-primary">Selesai &amp; Kembali ke Beranda</button>
            </div>
          </div>`;

        u.$('#egCloseResultBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.$('#egFinishResultBtn', host)?.addEventListener('click', () => { cleanupAll(); m.close(); });
        u.icons(host);
        return;
      }

      if (stage === 'confirm_submit') {
        const answeredCount = questionPlan.filter((it) => eg.isQuestionAnsweredCanonical(it.question, canonicalAnswers[it.id])).length;
        const unansweredCount = questionPlan.length - answeredCount;
        const remSec = getRemainingSecNow();
        host.innerHTML = `
          <div class="eg-cbt-bar">
            <span class="eg-badge is-guard"><i data-lucide="shield-check" class="ic-xs"></i> Konfirmasi Pengumpulan</span>
            <span class="eg-cbt-timer ${remSec <= 120 ? 'is-urgent' : ''}" data-eg-clock>${eg.formatTimer(remSec)}</span>
          </div>
          <div class="eg-alert-stage">
            <div class="eg-alert-icon is-info"><i data-lucide="send" class="ic-lg"></i></div>
            <h3 class="h-section c-ink">Kumpulkan Jawaban Ujian Sekarang?</h3>
            <p class="t-sm fw-6 c-muted" style="max-width:460px">
              Kamu sudah menjawab <strong>${answeredCount} dari ${questionPlan.length} soal</strong>${unansweredCount > 0 ? ` (${unansweredCount} soal masih kosong)` : ''}. Setelah dikumpulkan, jawaban ujian aman tidak dapat diubah lagi.
            </p>
            <div class="flex items-center justify-center gap-2 flex-wrap pt-2">
              <button type="button" id="egBackToQuestionsBtn" class="btn btn-secondary">Kembali ke Soal</button>
              <button type="button" id="egConfirmSubmitNowBtn" class="btn btn-primary">Ya, Kumpulkan Ujian</button>
            </div>
          </div>`;

        u.$('#egBackToQuestionsBtn', host)?.addEventListener('click', () => {
          stage = 'active';
          render();
        });
        u.$('#egConfirmSubmitNowBtn', host)?.addEventListener('click', () => {
          finalizeAndSubmit({ isAuto: false });
        });
        u.icons(host);
        return;
      }

      // Stage: 'active' (Layar Pengerjaan Soal CBT Aman)
      const planItem = questionPlan[idx];
      const curAns = canonicalAnswers[planItem.id];
      const remSec = getRemainingSecNow();
      const answeredCount = questionPlan.filter((it) => eg.isQuestionAnsweredCanonical(it.question, canonicalAnswers[it.id])).length;

      host.innerHTML = `
        <div class="eg-cbt-bar">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="eg-badge is-guard"><i data-lucide="shield-check" class="ic-xs"></i> Ujian Aman</span>
              <span class="eg-badge ${violationCount > 0 ? 'is-warn' : 'is-muted'}">Sisa Keluar: ${remainingViolations}x</span>
              <span class="t-xs fw-7 c-muted">Soal ${idx + 1}/${questionPlan.length} · Terjawab ${answeredCount}/${questionPlan.length}</span>
            </div>
            <h3 class="h-card c-ink truncate mt-1">${u.esc(assignment.title)}</h3>
          </div>
          <span class="eg-cbt-timer ${remSec <= 120 ? 'is-urgent' : ''}" data-eg-clock>${eg.formatTimer(remSec)}</span>
        </div>

        <div class="modal-body stack-4">
          <div class="eg-q-pills" aria-label="Navigasi nomor soal">
            ${questionPlan
              .map((it, qi) => {
                const isAns = eg.isQuestionAnsweredCanonical(it.question, canonicalAnswers[it.id]);
                return `<button type="button" class="eg-q-pill ${qi === idx ? 'is-current' : isAns ? 'is-answered' : ''}" data-eg-jump="${qi}" aria-label="Soal ${qi + 1}">${qi + 1}</button>`;
              })
              .join('')}
          </div>

          ${renderQuestionBodyHtml({ planItem, canonicalAnswer: curAns, u, eg })}
        </div>

        <div class="modal-foot flex items-center justify-between gap-2 flex-wrap">
          <button type="button" id="egPrevBtn" class="btn btn-secondary btn-sm" ${idx === 0 ? 'disabled' : ''}>Sebelumnya</button>
          <div class="flex items-center gap-2 flex-wrap">
            ${
              idx < questionPlan.length - 1
                ? '<button type="button" id="egNextBtn" class="btn btn-primary btn-sm">Selanjutnya</button>'
                : ''
            }
            <button type="button" id="egFinishTriggerBtn" class="btn ${idx === questionPlan.length - 1 ? 'btn-primary' : 'btn-secondary'} btn-sm">
              Kumpulkan Ujian
            </button>
          </div>
        </div>`;

      u.$$('[data-eg-jump]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          idx = Number(btn.getAttribute('data-eg-jump')) || 0;
          render();
        });
      });

      u.$$('[data-mcq-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-mcq-opt'));
          canonicalAnswers[planItem.id] = eg.mapDisplayAnswerToCanonical(planItem, di);
          scheduleDraftSync(false);
          render();
        });
      });

      u.$$('[data-multi-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-multi-opt'));
          const ci = planItem.optionDisplayToCanonical[di];
          const prev = new Set(Array.isArray(canonicalAnswers[planItem.id]) ? canonicalAnswers[planItem.id] : []);
          if (prev.has(ci)) prev.delete(ci);
          else prev.add(ci);
          canonicalAnswers[planItem.id] = Array.from(prev).sort((a, b) => a - b);
          scheduleDraftSync(false);
          render();
        });
      });

      u.$$('[data-tf-row]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const di = Number(btn.getAttribute('data-tf-row'));
          const ci = planItem.rowDisplayToCanonical[di];
          const val = btn.getAttribute('data-tf-val') === 'true';
          canonicalAnswers[planItem.id] = { ...(canonicalAnswers[planItem.id] || {}), [String(ci)]: val };
          scheduleDraftSync(false);
          render();
        });
      });

      u.$('#egPrevBtn', host)?.addEventListener('click', () => {
        if (idx > 0) {
          idx -= 1;
          render();
        }
      });
      u.$('#egNextBtn', host)?.addEventListener('click', () => {
        if (idx < questionPlan.length - 1) {
          idx += 1;
          render();
        }
      });
      u.$('#egFinishTriggerBtn', host)?.addEventListener('click', () => {
        scheduleDraftSync(true);
        stage = 'confirm_submit';
        render();
      });

      u.icons(host);
    };

    render();
  }

  function openAssignmentQuizModal(assignment, onSubmitted) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    if (!u || !ts || !assignment) return;

    const questions = ts.resolveQuestionsForAssignment(assignment);
    if (!questions.length) {
      u.toast('Tugas ini belum memiliki butir soal yang dapat dibuka.', { type: 'warning' });
      return;
    }

    const user = store.get().user || {};
    const cfg = eg ? eg.normalizeConfig(assignment) : { enabled: Boolean(assignment.exam_guard_enabled) };

    if (cfg.enabled && eg) {
      openExamGuardModal({ assignment, questions, user, onSubmitted });
      return;
    }
    openRegularAssignmentModal({ assignment, questions, user, onSubmitted });
  }

  function renderJoinResultToast(res) {
    const u = EK.u;
    if (!res.ok) {
      u.toast(res.error || 'Kode kelas tidak ditemukan.', { type: 'error' });
      return;
    }
    const d = res.data || {};
    u.toast(`Berhasil bergabung ke ${d.class_name || 'Kelas'}.`, {
      type: 'success',
      sub: `Guru: ${d.teacher_name || 'Guru Ekonomi'} · Kelas ${d.grade || ''}`,
    });
  }

  // Slot ringkas di bagian atas Dashboard Siswa (`dashboard-view.js`):
  async function renderDashboardSlot(slotEl) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    if (!slotEl || !store || !ts) return;
    const user = store.get().user || {};
    if (!user.id || user.role === 'teacher') {
      slotEl.innerHTML = '';
      return;
    }
    if (eg && typeof eg.ensureStyles === 'function') eg.ensureStyles();

    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const feed = await ts.loadStudentClassFeed(user.id);
    if (!feed.classes.length) {
      slotEl.innerHTML = `
        <div class="card p-4 flex items-center justify-between gap-3 flex-wrap stu-join-strip">
          <div class="flex items-center gap-3 min-w-0">
            <span class="ico-box emerald"><i data-lucide="graduation-cap" class="ic-sm"></i></span>
            <div class="min-w-0">
              <div class="fw-8 t-sm c-ink">${u.esc(t('settings.myclassDashTitle'))}</div>
              <div class="t-xs fw-6 c-muted">${u.esc(t('settings.myclassDashSub'))}</div>
            </div>
          </div>
          <form id="stuDashJoinForm" class="flex items-center gap-2">
            <input id="stuDashJoinCode" class="input" maxlength="6" placeholder="${u.esc(t('settings.myclassPlaceholder'))}" style="width:170px;height:36px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" />
            <button type="submit" class="btn btn-primary btn-sm">${u.esc(t('common.join'))}</button>
          </form>
        </div>`;

      u.$('#stuDashJoinForm', slotEl)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = u.$('#stuDashJoinCode', slotEl)?.value || '';
        const res = await ts.joinClassByCode(code, user);
        renderJoinResultToast(res);
        if (res.ok) renderDashboardSlot(slotEl);
      });
      u.icons(slotEl);
      return;
    }

    const subByAsg = new Map(feed.submissions.map((s) => [s.assignment_id, s]));
    const sessByAsg = new Map((feed.examSessions || []).map((s) => [s.assignment_id, s]));
    const primaryCls = feed.classes[0];
    const pendingAsg = feed.assignments.filter((a) => !subByAsg.has(a.id));
    const latestAnn = feed.announcements.slice(0, 2);

    slotEl.innerHTML = `
      <div class="card p-4 stack-3 stu-teacher-card">
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3 min-w-0">
            ${
              EK.teacherAvatar
                ? EK.teacherAvatar.render(
                    {
                      role: 'teacher',
                      name: primaryCls.teacher_name,
                      teacherAvatarBg: primaryCls.teacher_avatar_bg,
                      avatarUrl: primaryCls.teacher_avatar_url,
                      avatarConfig: primaryCls.teacher_avatar_config,
                    },
                    40,
                    { showBadge: true }
                  )
                : ''
            }
            <div class="min-w-0">
              <div class="t-xs fw-8 c-emerald">${u.esc(t('settings.item.myclass').toUpperCase())} · ${u.esc(primaryCls.name)}</div>
              <div class="flex items-center gap-2 flex-wrap">
                <div class="fw-8 t-sm c-ink truncate" data-no-translate="true">${u.esc(primaryCls.teacher_name || t('common.teacher'))}</div>
                ${
                  ts && typeof ts.renderVerificationBadgeHtml === 'function'
                    ? ts.renderVerificationBadgeHtml(
                        {
                          verificationStatus: primaryCls.teacher_verification_status,
                          teacherAsnType: primaryCls.teacher_asn_type,
                        },
                        { compact: true }
                      )
                    : ''
                }
              </div>
            </div>
          </div>
          <span class="badge badge-emerald">${u.esc(t('settings.myclassPending', { count: pendingAsg.length }))}</span>
        </div>

        ${
          feed.assignments.length
            ? `<div class="stack-2">
                 ${feed.assignments
                   .slice(0, 3)
                   .map((a) => {
                     const sub = subByAsg.get(a.id);
                     const sess = sessByAsg.get(a.id);
                     const isGuard = Boolean(a.exam_guard_enabled);
                     const isLocked = isGuard && sess && sess.status === 'locked';
                     const isFinishedGuard = isGuard && Boolean(sub);
                     const btnLabel = isFinishedGuard
                       ? 'Selesai'
                       : isLocked
                         ? 'Cek Status Kunci'
                         : isGuard && sess && (sess.status === 'in_progress' || sess.status === 'kicked')
                           ? 'Lanjutkan Ujian'
                           : sub
                             ? t('settings.myclassRedoTask')
                             : isGuard
                               ? 'Mulai Ujian Aman'
                               : t('settings.myclassDoTask');
                     return `
                       <div class="flex items-center justify-between gap-3 p-3 rounded-xl flex-wrap" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                         <div class="min-w-0 flex-1">
                           <div class="flex items-center gap-2 flex-wrap">
                             <div class="fw-8 t-sm c-ink truncate">${u.esc(a.title)}</div>
                             ${isGuard ? '<span class="eg-badge is-guard">Mode Ujian Aman</span>' : ''}
                             ${isGuard && a.exam_guard_require_app ? '<span class="eg-badge is-app">Wajib Aplikasi</span>' : ''}
                             ${isLocked ? '<span class="eg-badge is-locked">Terkunci</span>' : ''}
                           </div>
                           <div class="t-xs fw-6 c-muted">
                             ${u.esc(a.class_name)} · KKTP ${a.kktp_score ?? 80} · ${a.duration_minutes || 45} ${u.esc(t('common.minutesShort'))}
                             ${sub ? ` · <strong class="c-emerald">${u.esc(t('qb.scoreLabel'))}: ${Math.round(Number(sub.score) || 0)}</strong>` : ''}
                           </div>
                         </div>
                         <button type="button" class="btn ${isFinishedGuard ? 'btn-secondary' : isLocked ? 'btn-danger' : sub ? 'btn-secondary' : 'btn-primary'} btn-xs" data-do-asg="${u.esc(a.id)}" ${isFinishedGuard ? 'disabled' : ''}>
                           ${u.esc(btnLabel)}
                         </button>
                       </div>`;
                   })
                   .join('')}
               </div>`
            : `<div class="t-xs fw-6 c-muted">${u.esc(t('settings.myclassNoTask'))}</div>`
        }

        ${
          latestAnn.length
            ? `<div class="stack-2 pt-1" style="border-top:1px solid var(--border,#E2E8F0)">
                 ${latestAnn
                   .map(
                     (an) => `
                       <div class="flex items-start justify-between gap-2">
                         <div class="min-w-0 flex-1">
                           <div class="t-xs fw-8 c-ink">${u.esc(an.title)}</div>
                           ${an.body ? `<div class="t-xs fw-6 c-muted">${u.esc(an.body)}</div>` : ''}
                         </div>
                         ${
                           (() => {
                             const safeAttach = u.safeUrl ? u.safeUrl(an.attachment_url, { allowDataImage: true, allowDataPdf: true }) : '';
                             return safeAttach
                               ? `<a href="${u.esc(safeAttach)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">${u.esc(t('settings.myclassDownloadAtt'))}</a>`
                               : '';
                           })()
                         }
                       </div>`
                   )
                   .join('')}
               </div>`
            : ''
        }
      </div>`;

    u.$$('[data-do-asg]', slotEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const asg = feed.assignments.find((a) => a.id === btn.getAttribute('data-do-asg'));
        if (asg) openAssignmentQuizModal(asg, () => renderDashboardSlot(slotEl));
      });
    });
    u.icons(slotEl);
  }

  /**
   * Kartu "Kelas & Guru Saya" di Pengaturan Siswa (`settings-view.js`).
   */
  async function renderSettingsCard(containerEl) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    if (!containerEl || !store || !ts) return;
    const user = store.get().user || {};
    if (!user.id || user.role === 'teacher') return;

    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const joined = await ts.listStudentJoinedClasses(user.id);
    containerEl.innerHTML = `
      <div class="card p-5 stack-4">
        <div>
          <h3 class="h-card c-ink flex items-center gap-2"><i data-lucide="graduation-cap" class="ic-sm c-emerald"></i> ${u.esc(t('settings.item.myclass'))}</h3>
          <p class="t-xs fw-6 c-muted mt-1">${u.esc(t('settings.myclassSub'))}</p>
        </div>

        <form id="stuSetJoinForm" class="flex items-center gap-2 flex-wrap">
          <input id="stuSetJoinCode" class="input" maxlength="6" placeholder="${u.esc(t('settings.myclassPlaceholder'))}" style="max-width:260px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" required />
          <button type="submit" class="btn btn-primary btn-sm">${u.esc(t('settings.myclassJoinBtn'))}</button>
        </form>

        ${
          joined.length
            ? `<div class="stack-2">
                 ${joined
                   .map(
                     (c) => `
                       <div class="flex items-center gap-3 p-3 rounded-xl" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                         ${
                           EK.teacherAvatar
                             ? EK.teacherAvatar.render(
                                 {
                                   role: 'teacher',
                                   name: c.teacher_name,
                                   teacherAvatarBg: c.teacher_avatar_bg,
                                   avatarUrl: c.teacher_avatar_url,
                                   avatarConfig: c.teacher_avatar_config,
                                 },
                                 42,
                                 { showBadge: true }
                               )
                             : ''
                         }
                         <div class="min-w-0 flex-1">
                           <div class="fw-8 t-sm c-ink">${u.esc(c.name)} <span class="tp-grade-chip">${u.esc(t('common.gradeLabel', { grade: c.grade }))}</span></div>
                           <div class="flex items-center gap-2 flex-wrap mt-1">
                             <span class="t-xs fw-6 c-muted" data-no-translate="true">${u.esc(c.teacher_name)} · ${u.esc(c.teacher_school || '')}</span>
                             ${
                               ts && typeof ts.renderVerificationBadgeHtml === 'function'
                                 ? ts.renderVerificationBadgeHtml(
                                     {
                                       verificationStatus: c.teacher_verification_status,
                                       teacherAsnType: c.teacher_asn_type,
                                     },
                                     { compact: true }
                                   )
                                 : ''
                             }
                           </div>
                         </div>
                         <div class="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                           <span class="badge badge-emerald" data-no-translate="true">${u.esc(c.join_code)}</span>
                           <button type="button" class="btn btn-white btn-xs" data-leave-class-id="${u.esc(c.id)}" data-leave-class-name="${u.esc(c.name)}">Keluar</button>
                         </div>
                       </div>`
                   )
                   .join('')}
               </div>`
            : `<div class="t-xs fw-6 c-muted">${u.esc(t('settings.myclassEmpty'))}</div>`
        }
      </div>`;

    u.$('#stuSetJoinForm', containerEl)?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = u.$('#stuSetJoinCode', containerEl)?.value || '';
      const res = await ts.joinClassByCode(code, user);
      renderJoinResultToast(res);
      if (res.ok) renderSettingsCard(containerEl);
    });
    u.$$('[data-leave-class-id]', containerEl).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cid = btn.getAttribute('data-leave-class-id') || '';
        const cname = btn.getAttribute('data-leave-class-name') || 'kelas ini';
        if (!cid) return;
        const confirmed =
          EK.toast && typeof EK.toast.confirm === 'function'
            ? await EK.toast.confirm({
                title: 'Keluar dari Kelas?',
                message: `Kamu akan keluar dari ${cname}. Jika kelas ini terhubung ke sekolah mitra, status kemitraanmu juga akan diperbarui otomatis.`,
                confirmText: 'Keluar Kelas',
                cancelText: 'Batal',
                danger: true,
              })
            : window.confirm(`Keluar dari ${cname}?`);
        if (!confirmed) return;
        btn.disabled = true;
        const leaveRes = await ts.removeClassMember(cid, user.id);
        if (leaveRes && leaveRes.ok) {
          u.toast?.(`Berhasil keluar dari ${cname}.`, { type: 'info' });
          renderSettingsCard(containerEl);
        } else {
          btn.disabled = false;
          u.toast?.('Gagal keluar dari kelas. Coba lagi.', { type: 'error' });
        }
      });
    });
    u.icons(containerEl);
  }

  EK.studentClassHub = {
    openAssignmentQuizModal,
    renderDashboardSlot,
    renderSettingsCard,
  };
})();
