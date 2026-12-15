// Interactive Question Panel & Source Attribution (Web)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.components = EK.components || {};

(function () {
  const EK = window.EK;

  function esc(str) {
    if (EK.utils && typeof EK.utils.escapeHtml === 'function') {
      return EK.utils.escapeHtml(String(str ?? ''));
    }
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const MEDIA_BADGE_KEY = {
    image: 'qb.chipImage',
    chart: 'qb.chipChart',
    diagram: 'qb.chipDiagram',
    table: 'qb.chipTable',
    tf: 'qb.chipTf',
    multi: 'qb.chipMulti',
    ce: 'qb.chipCe',
  };

  function tr(key, fallback, params) {
    if (EK && typeof EK.t === 'function') {
      const v = EK.t(key, params);
      if (v && v !== key) return v;
    }
    return fallback;
  }

  function renderMediaBadges(qOrBadges, maxCount = 4) {
    let badges = Array.isArray(qOrBadges) ? qOrBadges : [];
    if (!Array.isArray(qOrBadges) && qOrBadges && EK.core && EK.core.hotsMerger) {
      badges = EK.core.hotsMerger.extractQuestionBadges(qOrBadges);
    }
    if (!badges.length) return '';
    return badges
      .slice(0, maxCount)
      .map((b) => {
        const key = MEDIA_BADGE_KEY[b.id];
        const lbl = key ? tr(key, b.label) : b.label;
        return `<span class="qb-media-pill is-${esc(b.id)}">${esc(lbl)}</span>`;
      })
      .join('');
  }

  // Baris Atribusi Sumber WAJIB tepat di bawah teks soal (sebelum opsi / tabel Benar-Salah):
  function renderSourceAttribution(qItem) {
    if (!qItem || typeof qItem !== 'object') return '';
    const srcType = qItem.source_type || 'ai_generated';
    const srcWord = esc(tr('common.source', 'Sumber'));

    if (srcType === 'internet_archive') {
      const name = esc(qItem.source_name || tr('qb.sourceArchive', 'Arsip Ujian Ekonomi'));
      const detail = esc(qItem.source_detail || '');
      const url = String(qItem.source_url || '').trim();
      const validUrl = /^https:\/\/[^\s]+$/i.test(url) ? url : '';
      return `
        <div class="qb-source-bar is-internet" data-qb-source-type="internet_archive">
          <div class="qb-source-bar-left">
            <i data-lucide="globe"></i>
            <span class="qb-source-bar-text">
              <strong>${srcWord}:</strong> ${name}${detail ? ` — ${detail}` : ''}
            </span>
          </div>
          ${validUrl ? `
            <a class="qb-source-ext-link" href="${esc(validUrl)}" target="_blank" rel="noopener noreferrer" data-qb-source-link>
              <span>${esc(tr('common.openSource', 'Buka Sumber'))}</span>
              <i data-lucide="external-link"></i>
            </a>
          ` : ''}
        </div>
      `;
    }

    if (srcType === 'textbook') {
      const name = esc(qItem.source_name || tr('qb.sourceTextbook', 'Buku Paket Ekonomi Kemendikbudristek'));
      const detail = esc(qItem.source_detail || '');
      return `
        <div class="qb-source-bar is-textbook" data-qb-source-type="textbook">
          <div class="qb-source-bar-left">
            <i data-lucide="book-open"></i>
            <span class="qb-source-bar-text">
              <strong>${srcWord}:</strong> ${name}${detail ? ` (${detail})` : ''}
            </span>
          </div>
        </div>
      `;
    }

    return `
      <div class="qb-source-bar is-ai" data-qb-source-type="ai_generated">
        <div class="qb-source-bar-left">
          <i data-lucide="sparkles"></i>
          <span class="qb-source-bar-text">${srcWord}: ${esc(tr('qb.sourceAi', 'Soal Adaptif EkoTutor AI'))}</span>
        </div>
      </div>
    `;
  }

  function renderTrueFalseTable({ qItem, answer, checked, evaluation, mode = 'latihan' }) {
    const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
    const arr = Array.isArray(answer) ? answer : [];
    const isEvalVisible = Boolean(checked && (mode === 'latihan' || mode === 'review'));
    const rowResults = evaluation && Array.isArray(evaluation.rowResults) ? evaluation.rowResults : [];
    const filledCount = arr.filter((v) => typeof v === 'boolean').length;

    const trueLbl = esc(tr('common.trueLabel', 'Benar'));
    const falseLbl = esc(tr('common.falseLabel', 'Salah'));
    return `
      <div class="qb-tf-wrap" data-qb-qtype="true_false_table">
        <div class="qb-tf-guide">
          <span><strong>${esc(tr('qb.tfTableHeading', 'Tabel Benar / Salah'))}</strong> · ${esc(tr('qb.tfTableGuide', `Tentukan status setiap pernyataan (${filledCount}/${stmts.length} dipilih)`, { filled: filledCount, total: stmts.length }))}</span>
        </div>
        <div class="qb-table-scroll">
          <table class="qb-tf-table">
            <thead>
              <tr>
                <th class="col-no">No</th>
                <th class="col-stmt">${esc(tr('common.statement', 'Pernyataan'))}</th>
                <th class="col-choice">${trueLbl}</th>
                <th class="col-choice">${falseLbl}</th>
              </tr>
            </thead>
            <tbody>
              ${stmts.map((st, idx) => {
                const val = typeof arr[idx] === 'boolean' ? arr[idx] : null;
                const rr = rowResults[idx];
                const expected = Boolean(st.isTrue);
                let rowCls = '';
                let statusBadge = '';
                if (isEvalVisible) {
                  const rowOk = rr ? rr.isCorrect : val === expected;
                  rowCls = rowOk ? 'is-row-correct' : 'is-row-wrong';
                  statusBadge = rowOk
                    ? `<span class="qb-tf-row-badge is-ok">✓ ${esc(tr('qb.correctRowMark', 'Tepat'))}</span>`
                    : `<span class="qb-tf-row-badge is-err">✕ ${esc(tr('qb.wrongRowMark', 'Keliru'))} · ${esc(tr('common.answerKeyLabel', 'Kunci'))}: ${expected ? trueLbl : falseLbl}</span>`;
                }
                return `
                  <tr class="${rowCls}" data-qb-tf-tr="${idx}">
                    <td class="col-no">${idx + 1}</td>
                    <td class="col-stmt">
                      <div class="qb-tf-stmt-text">${esc(st.text)}</div>
                      ${isEvalVisible ? `
                        <div class="qb-tf-row-feedback">
                          ${statusBadge}
                          ${st.explanation ? `<span class="qb-tf-row-exp">${esc(st.explanation)}</span>` : ''}
                        </div>
                      ` : ''}
                    </td>
                    <td class="col-choice">
                      <button
                        type="button"
                        class="qb-tf-radio ${val === true ? 'is-selected' : ''} ${isEvalVisible && expected === true ? 'is-key' : ''}"
                        data-qb-tf-row="${idx}"
                        data-qb-tf-val="true"
                        aria-pressed="${val === true ? 'true' : 'false'}"
                        aria-label="${esc(tr('common.statement', 'Pernyataan'))} ${idx + 1}: ${trueLbl}"
                        ${isEvalVisible ? 'disabled' : ''}
                      >
                        <span class="qb-tf-dot"></span>
                        <span>${trueLbl}</span>
                      </button>
                    </td>
                    <td class="col-choice">
                      <button
                        type="button"
                        class="qb-tf-radio ${val === false ? 'is-selected' : ''} ${isEvalVisible && expected === false ? 'is-key' : ''}"
                        data-qb-tf-row="${idx}"
                        data-qb-tf-val="false"
                        aria-pressed="${val === false ? 'true' : 'false'}"
                        aria-label="${esc(tr('common.statement', 'Pernyataan'))} ${idx + 1}: ${falseLbl}"
                        ${isEvalVisible ? 'disabled' : ''}
                      >
                        <span class="qb-tf-dot"></span>
                        <span>${falseLbl}</span>
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${isEvalVisible && evaluation ? `
          <div class="qb-partial-summary ${evaluation.isCorrect ? 'is-ok' : 'is-warn'}">
            ${esc(evaluation.summary)}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderMultiSelect({ qItem, answer, checked, evaluation, mode = 'latihan' }) {
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const opts = Array.isArray(qItem.opts) ? qItem.opts : (Array.isArray(qItem.options) ? qItem.options : []);
    const pickedSet = new Set(
      (Array.isArray(answer) ? answer : [])
        .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 0 && n < opts.length)
    );
    const rawKeys = Array.isArray(qItem.correctIndices)
      ? qItem.correctIndices
      : Array.isArray(qItem.correctAnswers)
        ? qItem.correctAnswers
        : [];
    const expectedSet = new Set(rawKeys.map(Number));
    const isEvalVisible = Boolean(checked && (mode === 'latihan' || mode === 'review'));
    const targetCount = expectedSet.size;
    const guideText = targetCount > 0
      ? `Pilih ${targetCount} jawaban (${pickedSet.size}/${targetCount} dipilih)`
      : tr('qb.multiSelectGuide', `Pilih semua pernyataan yang benar (${pickedSet.size} dipilih)`, { count: pickedSet.size });

    return `
      <div class="qb-multi-wrap" data-qb-qtype="multi_select">
        <div class="qb-multi-guide">
          <span><strong>${esc(tr('qb.multiSelectHeading', 'Pilihan Ganda Kompleks'))}</strong> · ${esc(guideText)}</span>
        </div>
        <div class="qb-options">
          ${opts.map((optText, oi) => {
            const isPicked = pickedSet.has(oi);
            const isKey = expectedSet.has(oi);
            let cls = 'qb-opt qb-multi-opt';
            let tag = '';
            if (isEvalVisible) {
              if (isPicked && isKey) {
                cls += ' is-correct';
                tag = `<span class="qb-multi-tag is-ok">✓ ${esc(tr('qb.correctRowMark', 'Tepat'))}</span>`;
              } else if (isPicked && !isKey) {
                cls += ' is-wrong';
                tag = `<span class="qb-multi-tag is-err">✕ ${esc(tr('qb.wrongRowMark', 'Keliru'))}</span>`;
              } else if (!isPicked && isKey) {
                cls += ' is-missed';
                tag = `<span class="qb-multi-tag is-miss">${esc(tr('common.answerKeyLabel', 'Kunci Benar'))}</span>`;
              }
            } else if (isPicked) {
              cls += ' is-selected';
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-qb-multi="${oi}"
                aria-pressed="${isPicked ? 'true' : 'false'}"
                ${isEvalVisible ? 'disabled' : ''}
              >
                <span class="qb-check-box ${isPicked ? 'is-checked' : ''}">${isPicked ? '✓' : ''}</span>
                <span class="qb-opt-letter" data-no-translate="true">${letters[oi] || String.fromCharCode(65 + oi)}</span>
                <span class="qb-opt-text">${esc(optText)}</span>
                ${tag}
              </button>
            `;
          }).join('')}
        </div>
        ${isEvalVisible && evaluation ? `
          <div class="qb-partial-summary ${evaluation.isCorrect ? 'is-ok' : 'is-warn'}">
            ${esc(evaluation.summary)}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderMcqOrCauseEffect({ qItem, answer, checked, mode = 'latihan' }) {
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const opts = Array.isArray(qItem.opts) ? qItem.opts : [];
    const sel =
      answer !== null &&
      answer !== undefined &&
      answer !== '' &&
      !Array.isArray(answer) &&
      typeof answer !== 'object' &&
      typeof answer !== 'boolean' &&
      !Number.isNaN(Number(answer)) &&
      Number(answer) >= 0
        ? Number(answer)
        : null;
    const isEvalVisible = Boolean(checked && mode === 'latihan');
    const isCE = qItem.question_type === 'cause_effect' || qItem.type === 'sebab_akibat';

    return `
      ${isCE ? `<div class="qb-ce-guide"><strong>${esc(tr('qb.causeEffectHeading', 'Analisis Sebab–Akibat'))}</strong></div>` : ''}
      <div class="qb-options" data-qb-qtype="${isCE ? 'cause_effect' : 'mcq'}">
        ${opts.map((optText, oi) => {
          let cls = 'qb-opt';
          if (isEvalVisible) {
            if (oi === Number(qItem.correctIndex)) cls += ' is-correct';
            else if (sel === oi) cls += ' is-wrong';
          } else if (sel === oi) {
            cls += ' is-selected';
          }
          return `
            <button type="button" class="${cls}" data-qb-pick="${oi}" ${isEvalVisible ? 'disabled' : ''}>
              <span class="qb-opt-letter" data-no-translate="true">${letters[oi] || String.fromCharCode(65 + oi)}</span>
              <span class="qb-opt-text">${esc(optText)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function resolvePanelQuestionType(qItem) {
    if (!qItem || typeof qItem !== 'object') return 'mcq';
    const qt = String(qItem.questionType || qItem.question_type || qItem.type || '').trim().toLowerCase();
    if (qt === 'matrix_tf' || qt === 'true_false_table') return 'true_false_table';
    if (
      qt === 'multi_select' ||
      qt === 'pgk' ||
      qt === 'multiple_select' ||
      (Array.isArray(qItem.correctIndices) && qItem.correctIndices.length > 0) ||
      (Array.isArray(qItem.correctAnswers) && qItem.correctAnswers.length > 0)
    ) {
      return 'multi_select';
    }
    return qItem.question_type || 'mcq';
  }

  function renderInteractionPanel({ qItem, answer, checked = false, evaluation = null, mode = 'latihan' }) {
    if (!qItem) return '';
    const qType = resolvePanelQuestionType(qItem);
    if (qType === 'true_false_table') {
      return renderTrueFalseTable({ qItem, answer, checked, evaluation, mode });
    }
    if (qType === 'multi_select') {
      return renderMultiSelect({ qItem, answer, checked, evaluation, mode });
    }
    return renderMcqOrCauseEffect({ qItem, answer, checked, mode });
  }

  EK.components.QuestionInteractionPanel = {
    renderSourceAttribution,
    renderMediaBadges,
    renderInteractionPanel,
  };
})();
