/* ==========================================================================
   EkoPuncak — Reusable Tryout 5-Option (A–E) Modal & Audio Hook (src/components/quiz-modal.js)
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const quizModal = {
    /**
     * Opens a standalone GO Expert Tryout 5-option (A-E) quiz modal
     */
    open({
      badge = 'Tryout EkoPuncak',
      title = 'Uji Pemahaman Ekonomi',
      question,
      onComplete,
    } = {}) {
      if (!question) return null;
      const opts = u.ensureFiveOpts(question.opts || question.options || [], question.a ?? question.answer ?? 0, question.topic || '');
      const ansIdx = question.a ?? question.answer ?? 0;
      const steps = Array.isArray(question.steps) && question.steps.length
        ? question.steps
        : [
            `Identifikasi konsep utama: ${question.topic || title}.`,
            question.exp || question.explanation || 'Evaluasi pilihan secara sistematis sesuai hukum ekonomi.',
            `Jawaban paling tepat adalah opsi ${LETTERS[ansIdx]} (${opts[ansIdx]}).`,
          ];

      let chosen = null;
      let locked = false;
      let sec = 0;

      const handle = u.openModal(`
        <div class="p-6">
          <div class="flex items-center justify-between gap-3 flex-wrap pb-4 mb-4" style="border-bottom:2px solid var(--border)">
            <div class="flex items-center gap-2">
              <span class="badge badge-emerald"><i data-lucide="award" class="ic-xs"></i> ${u.esc(badge)}</span>
              <span class="badge badge-slate">${u.esc(title)}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="timer-pill tabular" id="qmTimer"><i data-lucide="timer" class="ic-xs"></i> 00:00</span>
              <button class="icon-btn" id="qmClose" style="width:34px;height:34px"><i data-lucide="x" class="ic-sm"></i></button>
            </div>
          </div>

          <div class="q-stem mb-4">${u.esc(question.q)}</div>

          <div class="stack-2" id="qmOpts">
            ${opts.map((o, idx) => `
              <button class="quiz-opt" data-idx="${idx}">
                <span class="opt-key">${LETTERS[idx]}</span>
                <span class="flex-1">${u.esc(o)}</span>
              </button>
            `).join('')}
          </div>

          <div id="qmFeedback" class="hidden mt-4"></div>

          <div class="flex justify-end gap-2 mt-5">
            <button id="qmSubmit" class="btn btn-primary" disabled>
              <i data-lucide="check-circle-2" class="ic-sm"></i> Kunci Jawaban
            </button>
          </div>
        </div>
      `, { wide: true });

      const timerId = setInterval(() => {
        if (locked) return;
        sec += 1;
        const tEl = handle.el.querySelector('#qmTimer');
        if (tEl) tEl.innerHTML = `<i data-lucide="timer" class="ic-xs"></i> ${u.fmtSec(sec)}`;
        u.icons(handle.el);
      }, 1000);

      const closeAll = () => {
        clearInterval(timerId);
        handle.close();
      };

      handle.el.querySelector('#qmClose')?.addEventListener('click', closeAll);

      const optBtns = handle.el.querySelectorAll('.quiz-opt');
      const submitBtn = handle.el.querySelector('#qmSubmit');

      optBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          chosen = Number(btn.dataset.idx);
          optBtns.forEach((b) => b.classList.toggle('selected', Number(b.dataset.idx) === chosen));
          if (submitBtn) submitBtn.disabled = false;
        });
      });

      submitBtn?.addEventListener('click', () => {
        if (locked || chosen == null) return;
        locked = true;
        clearInterval(timerId);
        const isCorrect = chosen === ansIdx;
        if (EK.audio) {
          if (isCorrect) EK.audio.correct();
          else EK.audio.wrong();
        }
        optBtns.forEach((b) => {
          const i = Number(b.dataset.idx);
          b.classList.remove('selected');
          if (i === ansIdx) b.classList.add('correct');
          else if (i === chosen && !isCorrect) b.classList.add('wrong');
        });

        const fb = handle.el.querySelector('#qmFeedback');
        if (fb) {
          fb.classList.remove('hidden');
          fb.innerHTML = `
            <div class="step-explain ${isCorrect ? 'ok' : 'bad'}">
              <div class="fw-8 t-sm mb-2">${isCorrect ? '🎉 Jawaban Tepat! Konsep Ekonomi Dikuasai' : `❌ Kurang Tepat — Jawaban Benar: ${LETTERS[ansIdx]}`}</div>
              <div class="t-xs fw-7 mb-2">Pembahasan Langkah-demi-Langkah:</div>
              <ol class="step-list">
                ${steps.map((s) => `<li>${u.esc(s)}</li>`).join('')}
              </ol>
            </div>
          `;
        }

        submitBtn.innerHTML = `<i data-lucide="arrow-right" class="ic-sm"></i> Selesai`;
        u.icons(handle.el);
        submitBtn.onclick = () => {
          closeAll();
          if (typeof onComplete === 'function') onComplete({ correct: isCorrect, elapsedSec: sec, chosen });
        };
      });

      return handle;
    },
  };

  EK.quizModal = quizModal;
})();
