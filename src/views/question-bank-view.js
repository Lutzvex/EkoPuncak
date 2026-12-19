// HOTS question bank & TKA Ekonomi practice view (#question-bank)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const store = EK.store;

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const GRADE_PACKAGE_CODES = {
    10: ['EKO-X01'],
    11: ['EKO-XI02'],
    12: ['EKO-XII03', 'UTBK-HOTS'],
  };

  function formatDisplayCode(code) {
    const s = String(code || '').trim();
    if (!s) return '';
    if (s.toUpperCase() === 'UTBK-HOTS') return 'TKA & MANDIRI';
    if (/^UTBK\./i.test(s)) return `TKA.${s.slice(5)}`;
    return s;
  }

  function countPackagesQuestions(pkgs) {
    return (pkgs || []).reduce((acc, pkg) => {
      if (!pkg) return acc;
      const explicit = Number(pkg.computedTotal || pkg.totalQuestions);
      if (explicit > 0) return acc + explicit;
      const fromChapters = (pkg.chapters || []).reduce((cs, ch) => {
        return cs + (ch.subchapters || []).reduce((ss, sc) => ss + (Number(sc.questionCount) || 0), 0);
      }, 0);
      return acc + fromChapters;
    }, 0);
  }

  function countQuantQuestions(pkgs) {
    return (pkgs || []).reduce((acc, pkg) => {
      return acc + ((pkg && pkg.chapters) || []).reduce((cs, ch) => {
        return cs + (ch.subchapters || []).reduce((ss, sc) => {
          return ss + ((sc && (sc.accounting || sc.quant)) ? (Number(sc.questionCount) || 0) : 0);
        }, 0);
      }, 0);
    }, 0);
  }

  function getGradeFilterOptions(myGrade, allowedPkgs = [], merger = null) {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const brAll = merger && typeof merger.getGradeSourceBreakdown === 'function'
      ? Number(merger.getGradeSourceBreakdown(myGrade).all)
      : 0;
    const totalAll = brAll > 0 ? brAll : countPackagesQuestions(allowedPkgs);
    const totalCur = countPackagesQuestions(allowedPkgs.filter((p) => p.category === 'curriculum'));
    const totalUtbk = countPackagesQuestions(allowedPkgs.filter((p) => p.category === 'utbk'));
    const totalQuant = countQuantQuestions(allowedPkgs);

    const fmtCountOpt = (key, count, fallback) => {
      const raw = t(key, { count });
      if (!raw || raw === key) return fallback;
      if (raw.includes('{count}')) return raw.replace(/\{count\}/g, String(count));
      if (/\d+\s*(?:Soal|Questions|Soalan)/i.test(raw)) {
        return raw.replace(/\d+(\s*(?:Soal|Questions|Soalan))/i, `${count}$1`);
      }
      return raw;
    };

    const qUnit = t('qb.questionsUnit') === 'qb.questionsUnit' ? 'Soal' : t('qb.questionsUnit');
    const withQuantCount = (key, fallbackBase) => {
      const base = t(key);
      const lbl = (!base || base === key) ? fallbackBase : base;
      return totalQuant > 0 ? `${lbl} (${totalQuant} ${qUnit})` : lbl;
    };

    if (myGrade === 10) {
      return [
        { id: 'all', label: fmtCountOpt('qb.filterAll10', totalAll, `Semua Paket Kelas 10 (EKO-X01 · ${totalAll} Soal)`) },
        { id: 'accounting_quant', label: withQuantCount('qb.filterQuant10', 'Kasus Hitungan & Kurva Mikro') },
      ];
    }
    if (myGrade === 11) {
      return [
        { id: 'all', label: fmtCountOpt('qb.filterAll11', totalAll, `Semua Paket Kelas 11 (EKO-XI02 · ${totalAll} Soal)`) },
        { id: 'accounting_quant', label: withQuantCount('qb.filterQuant11', 'Kasus Hitungan Makro & Fiskal') },
      ];
    }
    return [
      { id: 'all', label: fmtCountOpt('qb.filterAll12', totalAll, `Semua Paket Kelas 12 & TKA (${totalAll} Soal)`) },
      { id: 'curriculum', label: fmtCountOpt('qb.filterCur12', totalCur, `Latihan Kurikulum Kelas 12 (EKO-XII03 · ${totalCur} Soal)`) },
      { id: 'utbk', label: fmtCountOpt('qb.filterUtbk12', totalUtbk, `Intensif TKA & Mandiri PTN (TKA & MANDIRI · ${totalUtbk} Soal)`) },
      { id: 'accounting_quant', label: withQuantCount('qb.filterQuant12', 'Kasus Akuntansi & Hitungan') },
    ];
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function formatRichText(text) {
    return u.esc(String(text || '')).replace(/\n/g, '<br/>');
  }

  EK.views.questionBank = function (root) {
    const bank = EK.data && EK.data.hotsBank;
    const merger = EK.core && EK.core.hotsMerger;
    const mediaRenderer = EK.components && EK.components.QuestionMediaRenderer;
    const interactionPanel = EK.components && EK.components.QuestionInteractionPanel;
    const qSchema = EK.questionSchema || (EK.utils && EK.utils.questionSchema) || null;
    const qRenderer = EK.questionRenderer || (EK.utils && EK.utils.questionRenderer) || null;
    if (!bank) {
      root.innerHTML = `<div class="card"><h3 class="h-section">Data Bank Soal HOTS Belum Siap</h3></div>`;
      return;
    }

    if (mediaRenderer && typeof mediaRenderer.bindMediaEvents === 'function') {
      mediaRenderer.bindMediaEvents(root);
    }

    const getMyGrade = () => (typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11));
    const getAllowedCodes = (g = getMyGrade()) => GRADE_PACKAGE_CODES[g] || GRADE_PACKAGE_CODES[11];
    const getAllowedPackages = (g = getMyGrade()) => {
      const codes = getAllowedCodes(g);
      return bank.PACKAGES.filter((pkg) => codes.includes(pkg.code));
    };

    const uiState = {
      screen: 'list', // 'list' | 'recap' | 'workspace' | 'osn_workspace'
      filter: 'all', // 'all' | 'curriculum' | 'utbk' | 'accounting_quant'
      difficultyFilter: 'all', // 'all' | 'standar' | 'menengah' | 'ekstrem'
      sourceFilter: 'all', // 'all' | 'textbook' | 'internet_archive' | 'ai_generated'
      recapPackageCode: null, // null = grade-scoped weakness & stats, or specific package code
      openPackages: new Set([getAllowedCodes()[0]]),
      openChapters: new Set(),
      ws: null, // Active workspace session state
      tryoutPickerOpen: false,
      osnCardOpen: false,
      osnBrowseTab: 'level', // 'level' | 'topic'
      osnSession: null, // { level, year, topic, label, questions, index, showTranslation, finished }
    };

    const escHtml = (val) => (typeof u.escapeHtml === 'function' ? u.escapeHtml(val) : u.esc(val));
    const getOsnData = () => (EK.data && EK.data.osnEkonomi) || (typeof window !== 'undefined' && window.OSN_EKONOMI_DATA) || null;
    const isOsnEligible = (g = getMyGrade()) => {
      const osn = getOsnData();
      if (!osn || !Array.isArray(osn.eligibleGrades)) return false;
      return osn.eligibleGrades.map(Number).includes(Number(g));
    };
    const getOsnProgressKey = () => {
      const uObj = (store.get && store.get().user) || {};
      const uid = String(uObj.id || '').trim() || 'anon';
      return `${uid}:ekopuncak_osn_progress_v1`;
    };
    const readOsnProgress = () => {
      try {
        const raw = localStorage.getItem(getOsnProgressKey());
        if (!raw) return { v: 1, attempts: {}, updatedAt: 0 };
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.attempts && typeof parsed.attempts === 'object') {
          return parsed;
        }
      } catch (e) {}
      return { v: 1, attempts: {}, updatedAt: 0 };
    };
    const writeOsnProgress = (prog) => {
      try {
        localStorage.setItem(getOsnProgressKey(), JSON.stringify({
          v: 1,
          attempts: (prog && prog.attempts) || {},
          updatedAt: Date.now(),
        }));
      } catch (e) {}
    };
    const recordOsnAttempt = (q, selectedIndex) => {
      if (!q || !q.id) return null;
      const idx = Number(selectedIndex);
      if (!Number.isInteger(idx) || idx < 0) return null;
      const prog = readOsnProgress();
      const entry = {
        selectedIndex: idx,
        isCorrect: idx === Number(q.answerIndex),
        level: q.level || '',
        year: Number(q.year) || 0,
        ts: Date.now(),
      };
      prog.attempts[q.id] = entry;
      writeOsnProgress(prog);
      return entry;
    };
    const clearOsnProgress = (onlyIds = null) => {
      if (!Array.isArray(onlyIds)) {
        try {
          localStorage.removeItem(getOsnProgressKey());
        } catch (e) {}
        return;
      }
      const prog = readOsnProgress();
      onlyIds.forEach((id) => {
        if (prog.attempts && Object.prototype.hasOwnProperty.call(prog.attempts, id)) {
          delete prog.attempts[id];
        }
      });
      writeOsnProgress(prog);
    };
    const OSN_TOPIC_ORDER = [
      'Mikroekonomi Menengah',
      'Makroekonomi & Kebijakan Moneter-Fiskal',
      'Ekonomi Internasional & Kurs',
      'Akuntansi & Analisis Keuangan',
      'Literasi Keuangan, Pasar Modal & Risiko',
      'Strategi & Peta Jalan OSN',
    ];
    const getOsnFilteredQuestions = ({ level = 'all', year = 'all', topic = 'all' } = {}) => {
      const osn = getOsnData();
      const all = osn && Array.isArray(osn.questions) ? osn.questions : [];
      return all.filter((q) => {
        if (level !== 'all' && q.level !== level) return false;
        if (year !== 'all' && String(q.year) !== String(year)) return false;
        if (topic !== 'all' && String(q.topic || '') !== String(topic)) return false;
        return true;
      });
    };
    const startOsnSession = ({ level = 'all', year = 'all', topic = 'all', label = '' } = {}) => {
      if (!isOsnEligible(getMyGrade())) return;
      const list = getOsnFilteredQuestions({ level, year, topic });
      if (!list.length) return;
      stopTimer();
      uiState.ws = null;
      uiState.tryoutPickerOpen = false;
      const resolvedLabel = label || (
        topic !== 'all'
          ? topic
          : level === 'all'
            ? 'Semua Jenjang OSN'
            : (year !== 'all' ? `${level} ${year}` : `Semua ${level}`)
      );
      uiState.osnSession = {
        level,
        year: String(year || 'all'),
        topic: String(topic || 'all'),
        label: resolvedLabel,
        questions: list,
        index: 0,
        showTranslation: false,
        finished: false,
      };
      uiState.screen = 'osn_workspace';
      render();
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    const osnLevelPillClass = (lv) => {
      if (lv === 'OSN-N') return 'osn-pill-gold';
      if (lv === 'OSN-P') return 'osn-pill-sky';
      return 'osn-pill-pine';
    };
    const formatOsnYearLabel = (levelCode, yearVal, qs) => {
      const allFinal = Array.isArray(qs) && qs.length > 0 && qs.every((q) => /final/i.test(String(q.sourceName || '')));
      return allFinal ? `${levelCode} Final ${yearVal}` : `${levelCode} ${yearVal}`;
    };
    const renderOsnMediaTable = (media) => {
      if (!media || media.type !== 'table') return '';
      const headers = Array.isArray(media.headers) ? media.headers : [];
      const rows = Array.isArray(media.rows) ? media.rows : [];
      return `
        <div class="stack-2" data-osn-media-table="true">
          ${media.title ? `<div class="t-xs fw-9 c-ink">${escHtml(media.title)}</div>` : ''}
          <div class="osn-table-wrap">
            <table class="osn-table">
              ${headers.length ? `<thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>` : ''}
              <tbody>
                ${rows.map((r) => `<tr>${(Array.isArray(r) ? r : []).map((cell) => `<td>${escHtml(cell)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
          ${media.caption ? `<div class="t-xs fw-6 c-muted">${escHtml(media.caption)}</div>` : ''}
        </div>`;
    };
    const renderOsnBankCard = (myGrade) => {
      if (!isOsnEligible(myGrade)) return '';
      const osn = getOsnData();
      if (!osn || !Array.isArray(osn.questions) || !osn.questions.length) return '';
      const allQs = osn.questions;
      const prog = readOsnProgress();
      const attempts = prog.attempts || {};
      const totalAll = allQs.length;
      const doneAll = allQs.filter((q) => attempts[q.id]).length;
      const correctAll = allQs.filter((q) => attempts[q.id] && attempts[q.id].isCorrect).length;
      const pctAll = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;
      const isOpen = Boolean(uiState.osnCardOpen);
      const activeBrowseTab = uiState.osnBrowseTab === 'topic' ? 'topic' : 'level';

      const levelsMeta = [
        { code: 'OSN-K', label: 'OSN-K · Kabupaten/Kota', pillClass: 'osn-pill-pine' },
        { code: 'OSN-P', label: 'OSN-P · Provinsi', pillClass: 'osn-pill-sky' },
        { code: 'OSN-N', label: 'OSN-N · Nasional', pillClass: 'osn-pill-gold' },
      ];

      // Bangun daftar topik dinamis (HANYA topik dengan count > 0)
      const topicBucket = new Map();
      allQs.forEach((q) => {
        const tp = String(q.topic || '').trim();
        if (!tp) return;
        if (!topicBucket.has(tp)) topicBucket.set(tp, []);
        topicBucket.get(tp).push(q);
      });
      const topicGroups = Array.from(topicBucket.entries())
        .filter(([, qs]) => qs.length > 0)
        .sort((a, b) => {
          const ia = OSN_TOPIC_ORDER.indexOf(a[0]);
          const ib = OSN_TOPIC_ORDER.indexOf(b[0]);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return b[1].length - a[1].length;
        });

      let bodyHtml = '';
      if (isOpen) {
        if (activeBrowseTab === 'level') {
          bodyHtml = `
            <div class="osn-level-grid" role="tabpanel" aria-label="Pilih latihan per jenjang dan tahun">
              ${levelsMeta.map((lv) => {
                const lvQs = allQs.filter((q) => q.level === lv.code);
                if (!lvQs.length) return '';
                const lvDone = lvQs.filter((q) => attempts[q.id]).length;
                const lvCorrect = lvQs.filter((q) => attempts[q.id] && attempts[q.id].isCorrect).length;
                const lvPct = Math.round((lvDone / lvQs.length) * 100);
                const yearsInLevel = Array.from(new Set(lvQs.map((q) => Number(q.year)).filter(Boolean))).sort((a, b) => b - a);
                return `
                  <article class="osn-level-card" data-osn-level-card="${escHtml(lv.code)}">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <span class="osn-pill ${lv.pillClass}">${escHtml(lv.code)}</span>
                      <span class="t-xs fw-8 c-muted tabular">${lvQs.length} Soal</span>
                    </div>
                    <div>
                      <h3 class="h-card c-ink" style="font-size:15.5px">${escHtml(lv.label)}</h3>
                      <p class="t-xs fw-6 c-muted mt-1">Progres: ${lvDone}/${lvQs.length} selesai${lvDone > 0 ? ` · ${lvCorrect} benar` : ''}</p>
                    </div>
                    <div class="osn-prog-track"><span class="osn-prog-fill" style="width:${lvPct}%"></span></div>
                    <div class="osn-subpkg-list">
                      ${yearsInLevel.map((yr) => {
                        const subQs = lvQs.filter((q) => Number(q.year) === yr);
                        if (!subQs.length) return '';
                        const subDone = subQs.filter((q) => attempts[q.id]).length;
                        const subLabel = formatOsnYearLabel(lv.code, yr, subQs);
                        return `
                          <button type="button" class="osn-subpkg-btn" data-osn-start-level="${escHtml(lv.code)}" data-osn-start-year="${yr}" data-osn-start-label="${escHtml(subLabel)}">
                            <span>${escHtml(subLabel)} (${subQs.length} Soal)</span>
                            <span class="osn-subpkg-meta tabular">${subDone}/${subQs.length}</span>
                          </button>`;
                      }).join('')}
                      <button type="button" class="osn-btn osn-btn-primary osn-btn-sm mt-1" data-osn-start-level="${escHtml(lv.code)}" data-osn-start-year="all" data-osn-start-label="Semua ${escHtml(lv.code)}">
                        <i data-lucide="play-circle"></i><span>Semua ${escHtml(lv.code)} (${lvQs.length} Soal)</span>
                      </button>
                    </div>
                  </article>`;
              }).join('')}
            </div>
            <div class="flex items-center justify-between flex-wrap gap-3 mt-4">
              <button type="button" class="osn-btn osn-btn-primary" data-osn-start-level="all" data-osn-start-year="all" data-osn-start-label="Latihan Campuran Semua Jenjang">
                <i data-lucide="layers"></i><span>Latihan Campuran Semua Jenjang (${totalAll} Soal)</span>
              </button>
              ${doneAll > 0 ? `
                <button type="button" class="osn-btn osn-btn-sm" data-osn-reset-all>
                  <i data-lucide="rotate-ccw"></i><span>Reset Progres OSN</span>
                </button>` : ''}
            </div>`;
        } else {
          bodyHtml = `
            <div class="osn-topic-grid" role="tabpanel" aria-label="Pilih latihan per topik silabus">
              ${topicGroups.map(([topicName, tQs]) => {
                const tDone = tQs.filter((q) => attempts[q.id]).length;
                const tCorrect = tQs.filter((q) => attempts[q.id] && attempts[q.id].isCorrect).length;
                const tPct = Math.round((tDone / tQs.length) * 100);
                return `
                  <article class="osn-topic-card" data-osn-topic-card="${escHtml(topicName)}">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <span class="osn-pill osn-pill-sky">Topik Silabus</span>
                      <span class="t-xs fw-8 c-muted tabular">${tQs.length} Soal</span>
                    </div>
                    <h3 class="h-card c-ink" style="font-size:15px">${escHtml(topicName)}</h3>
                    <p class="t-xs fw-6 c-muted">Progres: ${tDone}/${tQs.length} selesai${tDone > 0 ? ` · ${tCorrect} benar` : ''}</p>
                    <div class="osn-prog-track"><span class="osn-prog-fill" style="width:${tPct}%"></span></div>
                    <button type="button" class="osn-btn osn-btn-primary osn-btn-sm mt-auto" data-osn-start-topic="${escHtml(topicName)}">
                      <i data-lucide="play-circle"></i><span>Latihan Topik (${tQs.length} Soal)</span>
                    </button>
                  </article>`;
              }).join('')}
            </div>`;
        }
      }

      return `
        <section id="osnBankCard" data-osn-bank-card="true" class="osn-shell mt-4" aria-labelledby="osnBankHeading">
          <button type="button" class="osn-pkg-toggle-head" data-osn-toggle-card aria-expanded="${isOpen ? 'true' : 'false'}">
            <div class="flex items-start justify-between gap-3 flex-wrap w-full">
              <div class="osn-head-copy">
                <div class="osn-pill-row">
                  <span class="osn-pill osn-pill-gold">OSN-HOTS</span>
                  <span class="osn-pill osn-pill-pine">${totalAll} SOAL ASLI</span>
                  <span class="osn-pill osn-pill-sky tabular" data-osn-overall-progress>Pengerjaan Soal: ${doneAll}/${totalAll}</span>
                  <span class="osn-pill osn-pill-slate">Khusus Kelas 10 &amp; 11</span>
                </div>
                <h2 id="osnBankHeading" class="osn-title">PAKET OLIMPIADE: OSN EKONOMI (OSN-K · OSN-P · OSN-N)</h2>
                <p class="osn-sub">${totalAll} soal asli naskah resmi Puspresnas (OSN-K, OSN-P, dan OSN-N) lengkap dengan terjemahan Indonesia dan pembahasan matematis.</p>
              </div>
              <span class="osn-btn osn-btn-sm ${isOpen ? '' : 'osn-btn-primary'}" aria-hidden="true">
                <span>${isOpen ? 'Tutup' : 'Buka Paket OSN'}</span>
                <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}"></i>
              </span>
            </div>
            <div class="w-full">
              <div class="osn-prog-track"><span class="osn-prog-fill" style="width:${pctAll}%"></span></div>
              <div class="flex items-center justify-between flex-wrap gap-2 mt-1 t-xs fw-7 c-muted">
                <span>Progres keseluruhan: ${pctAll}% (${doneAll}/${totalAll} soal)</span>
                <span>Benar: ${correctAll}${doneAll > 0 ? ` (${Math.round((correctAll / doneAll) * 100)}%)` : ''}</span>
              </div>
            </div>
          </button>

          ${isOpen ? `
            <div class="pt-3 mt-3" style="border-top:1px solid var(--line, #E2E8F0)" data-osn-card-body="true">
              <div class="osn-subtabs" role="tablist" aria-label="Mode pilih latihan OSN">
                <button type="button" role="tab" aria-selected="${activeBrowseTab === 'level' ? 'true' : 'false'}" class="osn-subtab-btn ${activeBrowseTab === 'level' ? 'is-active' : ''}" data-osn-browse-tab="level">
                  <i data-lucide="award"></i><span>Per Jenjang &amp; Tahun</span>
                </button>
                <button type="button" role="tab" aria-selected="${activeBrowseTab === 'topic' ? 'true' : 'false'}" class="osn-subtab-btn ${activeBrowseTab === 'topic' ? 'is-active' : ''}" data-osn-browse-tab="topic">
                  <i data-lucide="book-marked"></i><span>Per Topik Silabus (${topicGroups.length})</span>
                </button>
              </div>
              ${bodyHtml}
            </div>` : ''}
        </section>`;
    };
    const renderOsnWorkspace = (myGrade) => {
      if (!isOsnEligible(myGrade) || !uiState.osnSession || !Array.isArray(uiState.osnSession.questions) || !uiState.osnSession.questions.length) {
        uiState.osnSession = null;
        uiState.screen = 'list';
        return '';
      }
      const sess = uiState.osnSession;
      const total = sess.questions.length;
      const safeIdx = Math.max(0, Math.min(Number(sess.index) || 0, total - 1));
      sess.index = safeIdx;
      const q = sess.questions[safeIdx];
      const prog = readOsnProgress();
      const attempts = prog.attempts || {};
      const attempt = attempts[q.id] || null;
      const sessionAnswered = sess.questions.filter((item) => attempts[item.id]).length;
      const sessionCorrect = sess.questions.filter((item) => attempts[item.id] && attempts[item.id].isCorrect).length;
      const sessionWrong = sessionAnswered - sessionCorrect;
      const sessionPct = total > 0 ? Math.round((sessionCorrect / total) * 100) : 0;
      const sessionBadge = sess.label || (sess.level === 'all' ? 'Semua Jenjang OSN' : sess.level);

      if (sess.finished) {
        return `
          <div class="osn-ws-wrap view-enter" data-osn-workspace="true" data-osn-summary="true">
            <div class="osn-shell">
              <div class="flex items-center justify-between flex-wrap gap-3">
                <button type="button" class="osn-btn osn-btn-sm" data-osn-exit>
                  <i data-lucide="arrow-left"></i><span>Kembali ke Bank Soal</span>
                </button>
                <span class="osn-pill ${osnLevelPillClass(sess.level)}">${escHtml(sessionBadge)}</span>
              </div>
              <div class="mt-4">
                <h2 class="osn-title">Ringkasan Latihan OSN Ekonomi</h2>
                <p class="osn-sub">Hasil latihan tersimpan otomatis di akunmu.</p>
              </div>
              <div class="osn-summary-grid mt-4">
                <div class="osn-summary-tile">
                  <div class="t-xs fw-8 c-muted uppercase">Skor Sesi</div>
                  <div class="mt-1 tabular osn-score-val">${sessionPct}%</div>
                </div>
                <div class="osn-summary-tile">
                  <div class="t-xs fw-8 c-muted uppercase">Benar / Terjawab</div>
                  <div class="mt-1 tabular" style="font-size:24px;font-weight:900">${sessionCorrect} / ${sessionAnswered}</div>
                </div>
                <div class="osn-summary-tile">
                  <div class="t-xs fw-8 c-muted uppercase">Salah / Belum</div>
                  <div class="mt-1 tabular" style="font-size:24px;font-weight:900">${sessionWrong} / ${total - sessionAnswered}</div>
                </div>
              </div>
              <div class="flex items-center flex-wrap gap-2 mt-4">
                <button type="button" class="osn-btn osn-btn-primary" data-osn-review>
                  <i data-lucide="eye"></i><span>Tinjau Soal & Pembahasan</span>
                </button>
                <button type="button" class="osn-btn osn-btn-gold" data-osn-restart>
                  <i data-lucide="rotate-ccw"></i><span>Ulangi Sesi Ini</span>
                </button>
                <button type="button" class="osn-btn" data-osn-exit>
                  <span>Kembali ke Bank Soal</span>
                </button>
              </div>
            </div>
          </div>`;
      }

      const keyLabel = q.keySource === 'official_key' ? 'Kunci Resmi' : 'Terverifikasi Matematis';
      const hasTranslation = Boolean(q.translationId && String(q.translationId).trim());
      const solutionSteps = Array.isArray(q.solution) && q.solution.length ? q.solution : (q.explanation ? [q.explanation] : []);

      return `
        <div class="osn-ws-wrap view-enter" data-osn-workspace="true" data-osn-qid="${escHtml(q.id)}">
          <div class="osn-shell" style="padding:14px 16px">
            <div class="flex items-center justify-between flex-wrap gap-3">
              <button type="button" class="osn-btn osn-btn-sm" data-osn-exit>
                <i data-lucide="arrow-left"></i><span>Kembali ke Bank Soal</span>
              </button>
              <div class="osn-pill-row">
                <span class="osn-pill ${osnLevelPillClass(sess.level)}">${escHtml(sessionBadge)}</span>
                <span class="osn-pill osn-pill-slate tabular">Soal ${safeIdx + 1} / ${total}</span>
                <span class="osn-pill osn-pill-pine tabular">Benar ${sessionCorrect}/${sessionAnswered}</span>
              </div>
              <button type="button" class="osn-btn osn-btn-gold osn-btn-sm" data-osn-finish>
                <i data-lucide="bar-chart-3"></i><span>Ringkasan Skor</span>
              </button>
            </div>
          </div>

          <article class="osn-q-card">
            <div class="osn-pill-row" data-osn-attribution="true">
              <span class="osn-pill ${osnLevelPillClass(q.level)}">${escHtml(q.level)} ${escHtml(String(q.year))} · Soal #${escHtml(String(q.questionNumber))}</span>
              <span class="osn-pill osn-pill-pine">${escHtml(keyLabel)}</span>
              <span class="osn-pill osn-pill-slate">${escHtml(q.sourceName || 'Puspresnas')}</span>
              ${q.topic ? `<span class="osn-pill osn-pill-sky">${escHtml(q.topic)}</span>` : ''}
            </div>

            <div class="osn-q-prompt" data-osn-prompt="true">${escHtml(q.prompt).replace(/\n/g, '<br/>')}</div>

            ${q.media ? renderOsnMediaTable(q.media) : ''}

            ${hasTranslation ? `
              <div>
                <button type="button" class="osn-btn osn-btn-sky osn-btn-sm" data-osn-toggle-tr aria-expanded="${sess.showTranslation ? 'true' : 'false'}">
                  <i data-lucide="languages"></i><span>${sess.showTranslation ? 'Sembunyikan Terjemahan ID' : 'Lihat Terjemahan ID'}</span>
                </button>
                ${sess.showTranslation ? `
                  <div class="osn-translation-box mt-3" data-osn-translation-box="true">
                    <div class="t-xs fw-9 uppercase">Terjemahan Bahasa Indonesia</div>
                    <div class="mt-1">${escHtml(q.translationId).replace(/\n/g, '<br/>')}</div>
                  </div>` : ''}
              </div>` : ''}

            <div class="osn-opts-list" role="group" aria-label="Pilihan jawaban soal OSN">
              ${(Array.isArray(q.options) ? q.options : []).map((opt, idx) => {
                const isAnswer = idx === Number(q.answerIndex);
                const isPicked = attempt && Number(attempt.selectedIndex) === idx;
                let cls = 'osn-opt-btn';
                if (attempt) {
                  if (isAnswer) cls += ' is-correct';
                  else if (isPicked) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-osn-pick="${idx}" ${attempt ? 'disabled' : ''}>
                    <span class="osn-opt-letter">${LETTERS[idx] || String(idx + 1)}</span>
                    <span class="min-w-0 flex-1">${escHtml(opt)}</span>
                  </button>`;
              }).join('')}
            </div>

            ${attempt ? `
              <div class="osn-solution-box" data-osn-solution-box="true">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <strong class="t-sm">${attempt.isCorrect ? 'Jawaban Benar' : 'Jawaban Belum Tepat'}</strong>
                  <span class="osn-pill osn-pill-pine">Kunci: ${LETTERS[Number(q.answerIndex)] || '-'}</span>
                </div>
                ${q.formulaHint ? `
                  <div class="osn-detail-block">
                    <div class="t-xs fw-9 uppercase">Rumus & Prinsip Inti</div>
                    <div class="t-xs fw-7 mt-1" style="line-height:1.55">${escHtml(q.formulaHint)}</div>
                  </div>` : ''}
                <div>
                  <div class="t-xs fw-9 uppercase">Pembahasan Bahasa Indonesia</div>
                  <ol class="osn-list-clean">
                    ${solutionSteps.map((st) => `<li>${escHtml(st)}</li>`).join('')}
                  </ol>
                </div>
              </div>` : ''}

            <div class="flex items-center justify-between flex-wrap gap-2 pt-2">
              <button type="button" class="osn-btn" data-osn-prev ${safeIdx <= 0 ? 'disabled' : ''}>
                <i data-lucide="chevron-left"></i><span>Sebelumnya</span>
              </button>
              ${safeIdx < total - 1 ? `
                <button type="button" class="osn-btn osn-btn-primary" data-osn-next>
                  <span>Berikutnya</span><i data-lucide="chevron-right"></i>
                </button>` : `
                <button type="button" class="osn-btn osn-btn-primary" data-osn-finish>
                  <span>Lihat Ringkasan Skor</span><i data-lucide="check-circle-2"></i>
                </button>`}
            </div>
          </article>

          <div class="osn-shell" style="padding:14px 16px">
            <div class="t-xs fw-9 c-muted uppercase mb-2">Navigasi Nomor Soal (${total})</div>
            <div class="osn-nav-strip">
              ${sess.questions.map((item, i) => {
                const att = attempts[item.id];
                let dotCls = 'osn-nav-dot';
                if (i === safeIdx) dotCls += ' is-current';
                else if (att) dotCls += att.isCorrect ? ' is-right' : ' is-wrong';
                return `<button type="button" class="${dotCls}" data-osn-jump="${i}" aria-label="Soal ${i + 1}">${i + 1}</button>`;
              }).join('')}
            </div>
          </div>
        </div>`;
    };
    const bindOsnWorkspaceEvents = () => {
      u.$$('[data-osn-exit]', root).forEach((b) =>
        b.addEventListener('click', () => {
          uiState.osnSession = null;
          uiState.screen = 'list';
          render();
        })
      );
      u.$('[data-osn-toggle-tr]', root)?.addEventListener('click', () => {
        if (!uiState.osnSession) return;
        uiState.osnSession.showTranslation = !uiState.osnSession.showTranslation;
        render();
      });
      u.$$('[data-osn-pick]', root).forEach((b) =>
        b.addEventListener('click', () => {
          const sess = uiState.osnSession;
          if (!sess) return;
          const q = sess.questions[sess.index];
          if (!q) return;
          const prog = readOsnProgress();
          if (prog.attempts && prog.attempts[q.id]) return;
          const idx = Number(b.getAttribute('data-osn-pick'));
          recordOsnAttempt(q, idx);
          render();
        })
      );
      u.$('[data-osn-prev]', root)?.addEventListener('click', () => {
        const sess = uiState.osnSession;
        if (!sess || sess.index <= 0) return;
        sess.index -= 1;
        sess.showTranslation = false;
        render();
      });
      u.$('[data-osn-next]', root)?.addEventListener('click', () => {
        const sess = uiState.osnSession;
        if (!sess || sess.index >= sess.questions.length - 1) return;
        sess.index += 1;
        sess.showTranslation = false;
        render();
      });
      u.$$('[data-osn-jump]', root).forEach((b) =>
        b.addEventListener('click', () => {
          const sess = uiState.osnSession;
          if (!sess) return;
          const target = Number(b.getAttribute('data-osn-jump'));
          if (!Number.isInteger(target) || target < 0 || target >= sess.questions.length) return;
          sess.index = target;
          sess.showTranslation = false;
          render();
        })
      );
      u.$$('[data-osn-finish]', root).forEach((b) =>
        b.addEventListener('click', () => {
          if (!uiState.osnSession) return;
          uiState.osnSession.finished = true;
          uiState.osnSession.showTranslation = false;
          render();
        })
      );
      u.$('[data-osn-review]', root)?.addEventListener('click', () => {
        if (!uiState.osnSession) return;
        uiState.osnSession.finished = false;
        uiState.osnSession.index = 0;
        uiState.osnSession.showTranslation = false;
        render();
      });
      u.$('[data-osn-restart]', root)?.addEventListener('click', () => {
        const sess = uiState.osnSession;
        if (!sess) return;
        clearOsnProgress(sess.questions.map((item) => item.id));
        sess.index = 0;
        sess.showTranslation = false;
        sess.finished = false;
        render();
      });
    };

    let timerHandle = null;
    let destroyed = false;

    function getUserStorageSlug() {
      const uObj = (store.get && store.get().user) || {};
      return String(uObj.id || uObj.email || 'anon').replace(/[^a-zA-Z0-9_-]/g, '_');
    }

    function getTryoutStorageKey() {
      return `ekopuncak_hots_tryout_v1_${getUserStorageSlug()}`;
    }

    function getProgressStorageKey() {
      return `ekopuncak_hots_progress_v1_${getUserStorageSlug()}`;
    }

    function readAllSubchapterDrafts() {
      try {
        const raw = localStorage.getItem(getProgressStorageKey());
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function writeAllSubchapterDrafts(map) {
      try {
        localStorage.setItem(getProgressStorageKey(), JSON.stringify(map || {}));
      } catch (e) {}
    }

    function getSubchapterDraft(subCode) {
      if (!subCode) return null;
      const all = readAllSubchapterDrafts();
      const entry = all[subCode];
      return entry && typeof entry === 'object' ? entry : null;
    }

    function clearSubchapterDraft(subCode) {
      if (!subCode) return;
      const all = readAllSubchapterDrafts();
      if (all[subCode]) {
        delete all[subCode];
        writeAllSubchapterDrafts(all);
      }
    }

    function saveSubchapterDraft(wsOverride = null) {
      const ws = wsOverride || uiState.ws;
      if (!ws || !ws.subMeta || ws.isMixedTryout) return;
      const subCode = ws.subMeta.code;
      if (!subCode) return;
      try {
        const attempts = store.getQuestionAttempts()[subCode] || {};
        const answeredMap = {};
        Object.entries(attempts).forEach(([k, v]) => {
          if (v && v.selected !== null && v.selected !== undefined && Number(v.selected) >= 0) {
            answeredMap[k] = {
              selected: Number(v.selected),
              answerPayload: v.answerPayload !== undefined && v.answerPayload !== null ? v.answerPayload : Number(v.selected),
              isCorrect: Boolean(v.isCorrect),
              flagged: Boolean(v.flagged),
              mode: v.mode || ws.mode || 'latihan',
              ts: Number(v.ts) || Date.now(),
            };
          }
        });
        const all = readAllSubchapterDrafts();
        all[subCode] = {
          subCode,
          mode: ws.mode || 'latihan',
          lastIndex: Number(ws.qIndex) || 1,
          tfShuffleSeed: ws.tfShuffleSeed || null,
          pendingOptions: ws.pendingOptions && typeof ws.pendingOptions === 'object' ? ws.pendingOptions : {},
          examAnswers: ws.examAnswers && typeof ws.examAnswers === 'object' ? ws.examAnswers : {},
          answeredMap,
          secondsLeft: Number(ws.secondsLeft) || 0,
          secondsTotal: Number(ws.secondsTotal) || 0,
          startedAt: Number(ws.startedAt) || Date.now(),
          updatedAt: Date.now(),
        };
        writeAllSubchapterDrafts(all);
      } catch (e) {}
    }

    function clearSavedTryout() {
      try {
        localStorage.removeItem(getTryoutStorageKey());
      } catch (e) {}
    }

    function saveActiveTryout() {
      const ws = uiState.ws;
      if (!ws || ws.mode !== 'tryout' || ws.sessionFinished || !ws.subMeta) return;
      try {
        const mixedRefs = ws.isMixedTryout
          ? (ws.questionIndices || []).map((slot) => {
              const it = ws.loadedItems && ws.loadedItems[slot];
              return it && it._origSubCode ? { slot, sub: it._origSubCode, idx: Number(it._origQIdx) || 1 } : null;
            }).filter(Boolean)
          : null;
        const payload = {
          v: 1,
          isMixedTryout: Boolean(ws.isMixedTryout),
          subCode: ws.subMeta.code,
          grade: Number(ws.subMeta.grade) || getMyGrade(),
          sourceFilter: ws.sourceFilter || 'all',
          tfShuffleSeed: ws.tfShuffleSeed || null,
          questionIndices: Array.isArray(ws.questionIndices) ? ws.questionIndices : [],
          mixedRefs,
          qIndex: Number(ws.qIndex) || 1,
          examAnswers: ws.examAnswers || {},
          startedAt: Number(ws.startedAt) || Date.now(),
          endsAt: Number(ws.endsAt) || (Date.now() + (Number(ws.secondsLeft) || 60) * 1000),
          secondsTotal: Number(ws.secondsTotal) || 900,
          savedAt: Date.now(),
        };
        localStorage.setItem(getTryoutStorageKey(), JSON.stringify(payload));
      } catch (e) {}
    }

    function tryRestoreActiveTryout() {
      try {
        const raw = localStorage.getItem(getTryoutStorageKey());
        if (!raw) return false;
        const saved = JSON.parse(raw);
        if (!saved || saved.v !== 1 || !saved.endsAt || !saved.subCode) {
          clearSavedTryout();
          return false;
        }
        const myGrade = getMyGrade();
        if (Number(saved.grade) && Number(saved.grade) !== myGrade) {
          return false;
        }
        const now = Date.now();
        // Abaikan sesi basi (> 6 jam lewat batas akhir)
        if (now - Number(saved.endsAt) > 6 * 3600 * 1000) {
          clearSavedTryout();
          return false;
        }
        const remainingSec = Math.max(0, Math.ceil((Number(saved.endsAt) - now) / 1000));

        let subMeta = null;
        const loadedItems = {};
        const restoredSeed = saved.tfShuffleSeed || null;
        if (saved.isMixedTryout) {
          const refs = Array.isArray(saved.mixedRefs) ? saved.mixedRefs : [];
          if (!refs.length) {
            clearSavedTryout();
            return false;
          }
          refs.forEach((ref) => {
            const rawItem = typeof bank.getInstantQuestion === 'function'
              ? bank.getInstantQuestion(ref.sub, ref.idx)
              : bank.generateParametricHotsQuestion(ref.sub, ref.idx);
            if (rawItem) {
              const baseItem = { ...rawItem, _origSubCode: ref.sub, _origQIdx: ref.idx };
              loadedItems[ref.slot] = restoredSeed
                ? shuffleMatrixItemOnce(baseItem, `${restoredSeed}|slot:${ref.slot}|${rawItem.id || `${ref.sub}#${ref.idx}`}`)
                : baseItem;
            }
          });
          subMeta = {
            code: saved.subCode,
            packageCode: getAllowedCodes(myGrade)[0],
            grade: myGrade,
            title: `Simulasi Ujian Campuran 3 Sumber · Kelas ${myGrade}`,
            questionCount: saved.questionIndices.length || refs.length,
            difficulty: 'menengah',
          };
        } else {
          subMeta = bank.SUBCHAPTER_MAP.get(saved.subCode);
          if (!subMeta) {
            clearSavedTryout();
            return false;
          }
        }

        const activeIndices = Array.isArray(saved.questionIndices) && saved.questionIndices.length
          ? saved.questionIndices
          : Array.from({ length: subMeta.questionCount }, (_, i) => i + 1);
        const restoredQIndex = activeIndices.includes(Number(saved.qIndex))
          ? Number(saved.qIndex)
          : activeIndices[0];

        uiState.screen = 'workspace';
        uiState.ws = {
          isMixedTryout: Boolean(saved.isMixedTryout),
          subMeta,
          mode: 'tryout',
          sourceFilter: saved.sourceFilter || 'all',
          tfShuffleSeed: restoredSeed,
          questionIndices: activeIndices,
          qIndex: restoredQIndex,
          startedAt: Number(saved.startedAt) || now,
          endsAt: Number(saved.endsAt),
          sessionXpEarned: 0,
          loading: false,
          errorMsg: '',
          loadedItems,
          pendingOption: null,
          pendingOptions: {},
          checked: {},
          evaluations: {},
          examAnswers: saved.examAnswers && typeof saved.examAnswers === 'object' ? { ...saved.examAnswers } : {},
          examSubmitted: false,
          sessionFinished: false,
          resultSummary: null,
          irtScore: null,
          reviewFilter: 'all',
          expandedExps: new Set(),
          showOriginalIds: new Set(),
          retryWrongQueue: null,
          secondsLeft: remainingSec,
          secondsTotal: Number(saved.secondsTotal) || activeIndices.length * 90,
        };
        return true;
      } catch (e) {
        clearSavedTryout();
        return false;
      }
    }

    function stopTimer() {
      if (timerHandle) {
        clearInterval(timerHandle);
        timerHandle = null;
      }
    }

    function getSubIndices(subCode, srcFilter = uiState.sourceFilter) {
      if (merger && typeof merger.getSubchapterQuestionIndices === 'function') {
        return merger.getSubchapterQuestionIndices(subCode, srcFilter);
      }
      const sm = bank.SUBCHAPTER_MAP.get(subCode);
      const n = sm ? sm.questionCount : 12;
      return Array.from({ length: n }, (_, i) => i + 1);
    }

    function getFilteredPackages() {
      const allowed = getAllowedPackages();
      return allowed.filter((pkg) => {
        if (uiState.filter === 'curriculum') return pkg.category === 'curriculum';
        if (uiState.filter === 'utbk') return pkg.category === 'utbk';
        return true;
      }).map((pkg) => {
        const needSubFilter = uiState.filter === 'accounting_quant' || uiState.difficultyFilter !== 'all' || uiState.sourceFilter !== 'all';
        if (!needSubFilter) return pkg;
        const filteredChapters = pkg.chapters
          .map((ch) => {
            const subs = ch.subchapters.filter((sc) => {
              if (uiState.filter === 'accounting_quant' && !(sc.accounting || sc.quant)) return false;
              if (uiState.difficultyFilter !== 'all' && (sc.difficulty || 'menengah') !== uiState.difficultyFilter) return false;
              if (uiState.sourceFilter !== 'all' && getSubIndices(sc.code, uiState.sourceFilter).length === 0) return false;
              return true;
            });
            if (!subs.length) return null;
            return { ...ch, subchapters: subs };
          })
          .filter(Boolean);
        return { ...pkg, chapters: filteredChapters };
      }).filter((pkg) => pkg.chapters.length > 0);
    }

    function computeSubProgress(subCode, totalCount, srcFilter = uiState.sourceFilter) {
      if (merger && typeof merger.getFilteredSubchapterStats === 'function' && srcFilter !== 'all') {
        const st = merger.getFilteredSubchapterStats(subCode, store.getQuestionAttempts(), srcFilter);
        return { attempted: st.attempted, correct: st.correct, wrong: Math.max(0, st.attempted - st.correct), flagged: st.flagged, total: st.total };
      }
      const stats = store.getSubchapterStats(subCode);
      return { ...stats, total: totalCount };
    }

    function computeChapterProgress(ch, srcFilter = uiState.sourceFilter) {
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      let total = 0;
      ch.subchapters.forEach((sc) => {
        const s = computeSubProgress(sc.code, sc.questionCount, srcFilter);
        attempted += s.attempted;
        correct += s.correct;
        wrong += s.wrong;
        total += s.total;
      });
      return { attempted, correct, wrong, total };
    }

    function computePackageProgress(pkg, srcFilter = uiState.sourceFilter) {
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      let total = 0;
      pkg.chapters.forEach((ch) => {
        const c = computeChapterProgress(ch, srcFilter);
        attempted += c.attempted;
        correct += c.correct;
        wrong += c.wrong;
        total += c.total;
      });
      return { attempted, correct, wrong, total };
    }

    function getPackageScopedList(g = getMyGrade()) {
      const allowed = getAllowedPackages(g);
      return allowed.filter((pkg) => {
        if (uiState.filter === 'curriculum') return pkg.category === 'curriculum';
        if (uiState.filter === 'utbk') return pkg.category === 'utbk';
        return true;
      }).map((pkg) => {
        if (uiState.filter !== 'accounting_quant') return pkg;
        const filteredChapters = pkg.chapters
          .map((ch) => {
            const subs = ch.subchapters.filter((sc) => Boolean(sc.accounting || sc.quant));
            if (!subs.length) return null;
            return { ...ch, subchapters: subs };
          })
          .filter(Boolean);
        return { ...pkg, chapters: filteredChapters };
      }).filter((pkg) => pkg.chapters.length > 0);
    }

    function computeScopedSourceBreakdown(g = getMyGrade()) {
      if (uiState.filter === 'all' && merger && typeof merger.getGradeSourceBreakdown === 'function') {
        return merger.getGradeSourceBreakdown(g);
      }
      const res = { all: 0, textbook: 0, internet_archive: 0, ai_generated: 0 };
      getPackageScopedList(g).forEach((pkg) => {
        (pkg.chapters || []).forEach((ch) => {
          (ch.subchapters || []).forEach((sc) => {
            if (merger && typeof merger.getSubchapterSourceCounts === 'function') {
              const c = merger.getSubchapterSourceCounts(sc.code);
              res.all += c.all;
              res.textbook += c.textbook;
              res.internet_archive += c.internet_archive;
              res.ai_generated += c.ai_generated;
            } else {
              const n = Number(sc.questionCount) || 0;
              res.all += n;
              res.ai_generated += n;
            }
          });
        });
      });
      return res;
    }

    function computeGlobalStats(srcFilter = uiState.sourceFilter) {
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      let total = 0;
      const scopedPkgs = getPackageScopedList();
      const isSubScoped = uiState.filter === 'accounting_quant';
      scopedPkgs.forEach((p) => {
        const st = computePackageProgress(p, srcFilter);
        attempted += st.attempted;
        correct += st.correct;
        wrong += st.wrong;
        total += (srcFilter === 'all' && !isSubScoped) ? (p.computedTotal || p.totalQuestions || st.total) : st.total;
      });
      const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      const masteryPct = total > 0 && correct > 0
        ? Math.max(1, Math.min(100, Math.round((correct / total) * 100)))
        : 0;
      return { attempted, correct, wrong, total, acc, masteryPct, xpEarned: correct * 15 };
    }

    function getOrderedGradeSubchapters() {
      const out = [];
      getAllowedPackages().forEach((pkg) => {
        (pkg.chapters || []).forEach((ch) => {
          (ch.subchapters || []).forEach((sc) => out.push(sc));
        });
      });
      return out;
    }

    function getNextSubchapter(subCode) {
      const list = getOrderedGradeSubchapters();
      const idx = list.findIndex((s) => s.code === subCode);
      if (idx < 0 || idx >= list.length - 1) return null;
      return list[idx + 1];
    }

    function getScorePredicate(scorePct) {
      const s = Number(scorePct) || 0;
      const tr = (k, p) => (EK.t ? EK.t(k, p) : k);
      if (s >= 80) {
        return {
          label: tr('qb.predMaster'),
          tone: 'emerald',
          ringColor: '#10B981',
          sub: tr('qb.predMasterSub'),
        };
      }
      if (s >= 60) {
        return {
          label: tr('qb.predGood'),
          tone: 'amber',
          ringColor: '#F59E0B',
          sub: tr('qb.predGoodSub'),
        };
      }
      return {
        label: tr('qb.predRetry'),
        tone: 'rose',
        ringColor: '#EF4444',
        sub: tr('qb.predRetrySub'),
      };
    }

    function evaluateAns(qItem, ans) {
      if (merger && typeof merger.evaluateQuestionAnswer === 'function') {
        return merger.evaluateQuestionAnswer(qItem, ans);
      }
      if (
        ans === null ||
        ans === undefined ||
        ans === '' ||
        Array.isArray(ans) ||
        typeof ans === 'object' ||
        typeof ans === 'boolean'
      ) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
      }
      const sel = Number(ans);
      if (!Number.isInteger(sel) || sel < 0) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
      }
      const expected = qItem ? Number(qItem.correctIndex ?? qItem.answerIndex ?? qItem.correct_index) : NaN;
      const ok = Number.isInteger(expected) && sel === expected;
      return { isValid: true, isCorrect: ok, scoreRatio: ok ? 1 : 0, selectedOption: sel, answerPayload: sel, summary: '' };
    }

    function resolveBankQType(qItem) {
      if (!qItem || typeof qItem !== 'object') return 'mcq';
      const rawQt = String(qItem.questionType || qItem.question_type || qItem.type || '').trim().toLowerCase();
      if (rawQt === 'matrix_tf' || rawQt === 'true_false_table') return 'true_false_table';
      if (
        rawQt === 'multi_select' ||
        rawQt === 'pgk' ||
        rawQt === 'multiple_select' ||
        (Array.isArray(qItem.correctIndices) && qItem.correctIndices.length > 0) ||
        (Array.isArray(qItem.correctAnswers) && qItem.correctAnswers.length > 0)
      ) {
        return 'multi_select';
      }
      return qItem.question_type || 'mcq';
    }

    function isAnswerReady(qItem, ans) {
      if (!qItem || ans === null || ans === undefined || ans === '') return false;
      const qType = resolveBankQType(qItem);
      if (qType === 'true_false_table') {
        const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
        return stmts.length > 0 && Array.isArray(ans) && ans.length === stmts.length && ans.every((v) => typeof v === 'boolean');
      }
      if (qType === 'multi_select') {
        return (
          Array.isArray(ans) &&
          ans.length > 0 &&
          ans.every((n) => n !== null && n !== undefined && n !== '' && typeof n !== 'boolean' && typeof n !== 'object' && Number.isInteger(Number(n)) && Number(n) >= 0)
        );
      }
      if (Array.isArray(ans) || typeof ans === 'object' || typeof ans === 'boolean') return false;
      const num = Number(ans);
      return Number.isInteger(num) && num >= 0;
    }

    function makeSessionShuffleSeed() {
      return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    }

    function createLocalSeededRng(seedStr) {
      let h = 2166136261 >>> 0;
      const s = String(seedStr || '');
      for (let i = 0; i < s.length; i += 1) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      let a = (h || 0x9e3779b9) >>> 0;
      return function nextRand() {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function shuffleMatrixItemOnce(rawItem, seedKey = null) {
      if (!rawItem || typeof rawItem !== 'object') return rawItem;
      if (resolveBankQType(rawItem) !== 'true_false_table') return rawItem;
      if (!Array.isArray(rawItem.statements) || rawItem.statements.length < 2) return rawItem;
      const cleanSeed = seedKey !== null && seedKey !== undefined && String(seedKey).trim() ? String(seedKey).trim() : null;
      if (rawItem._tfShuffled && (!cleanSeed || rawItem._tfSeed === cleanSeed)) return rawItem;
      const mtnEng = EK.mountainQuestionEngine || (EK.utils && EK.utils.mountainQuestionEngine);
      if (mtnEng && typeof mtnEng.shuffleMatrixStatements === 'function') {
        return mtnEng.shuffleMatrixStatements(rawItem, cleanSeed);
      }
      const rng = cleanSeed ? createLocalSeededRng(cleanSeed) : Math.random;
      const arr = rawItem.statements.map((st) => ({ ...st }));
      const origTexts = arr.map((s) => s.text);
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      if (arr.length >= 3 && arr.every((s, i) => s.text === origTexts[i])) {
        arr.push(arr.shift());
      }
      const rebuiltSteps = arr.map((st, idx) => {
        const ans = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
        const rawExp = String(st.explanation || st.text || '').trim().replace(/^(?:Benar|Salah|Tepat)[!.:—\-\s]+/i, '');
        return `(${idx + 1}) ${ans ? 'Benar' : 'Salah'} — ${rawExp}`;
      });
      const rebuiltText = rebuiltSteps.join('\n');
      return {
        ...rawItem,
        statements: arr,
        solution: rebuiltSteps,
        explanation: rebuiltText,
        exp: rebuiltText,
        _tfShuffled: true,
        ...(cleanSeed ? { _tfSeed: cleanSeed } : {}),
      };
    }

    function openMixedTryoutWorkspace(opts = {}) {
      const myGrade = getMyGrade();
      const count = Number(opts.count) || 15;
      const srcFilter = opts.sourceFilter || uiState.sourceFilter || 'all';
      const diffFilter = opts.difficultyFilter || uiState.difficultyFilter || 'all';
      const pool = merger && typeof merger.buildMergedTryoutPool === 'function'
        ? merger.buildMergedTryoutPool(myGrade, { count, sourceFilter: srcFilter, difficultyFilter: diffFilter })
        : [];
      if (!pool.length) {
        if (EK.toast) EK.toast('Belum ada soal tersedia pada kombinasi filter ini.', 'warn');
        return;
      }
      stopTimer();
      uiState.screen = 'workspace';
      const sessionSeed = makeSessionShuffleSeed();
      const loadedItems = {};
      const indices = [];
      pool.forEach((item, idx) => {
        const slot = idx + 1;
        loadedItems[slot] = shuffleMatrixItemOnce(
          {
            ...item,
            _origSubCode: item.subchapterCode || item.subchapter_code,
            _origQIdx: item.questionIndex,
          },
          `${sessionSeed}|slot:${slot}|${item.id || slot}`
        );
        indices.push(slot);
      });
      const pseudoSub = {
        code: `TRYOUT-K${myGrade}`,
        packageCode: getAllowedCodes(myGrade)[0],
        grade: myGrade,
        title: `Simulasi Ujian Campuran 3 Sumber · Kelas ${myGrade}`,
        questionCount: pool.length,
        difficulty: diffFilter === 'all' ? 'menengah' : diffFilter,
      };
      const nowMs = Date.now();
      const totalSec = pool.length * 90;
      uiState.ws = {
        isMixedTryout: true,
        subMeta: pseudoSub,
        mode: 'tryout',
        sourceFilter: srcFilter,
        tfShuffleSeed: sessionSeed,
        questionIndices: indices,
        qIndex: 1,
        startedAt: nowMs,
        endsAt: nowMs + totalSec * 1000,
        sessionXpEarned: 0,
        loading: false,
        errorMsg: '',
        loadedItems,
        pendingOption: null,
        pendingOptions: {},
        checked: {},
        evaluations: {},
        examAnswers: {},
        examSubmitted: false,
        sessionFinished: false,
        resultSummary: null,
        irtScore: null,
        reviewFilter: 'all',
        expandedExps: new Set(),
        showOriginalIds: new Set(),
        retryWrongQueue: null,
        secondsLeft: totalSec,
        secondsTotal: totalSec,
      };
      saveActiveTryout();
      startTryoutCountdown();
      syncPendingOptionFromAttempt();
      render();
    }

    function openSubchapterWorkspace(subCode, opts = {}) {
      const subMeta = bank.SUBCHAPTER_MAP.get(subCode);
      if (!subMeta) return;
      stopTimer();
      uiState.screen = 'workspace';
      const srcFilter = opts.sourceFilter !== undefined ? opts.sourceFilter : uiState.sourceFilter;
      const filteredIndices = getSubIndices(subCode, srcFilter);
      const total = subMeta.questionCount;
      const mode = opts.mode === 'tryout' ? 'tryout' : 'latihan';
      const retryWrongQueue = Array.isArray(opts.retryWrongQueue) && opts.retryWrongQueue.length
        ? opts.retryWrongQueue
        : null;
      const activeIndices = retryWrongQueue || (filteredIndices.length ? filteredIndices : Array.from({ length: total }, (_, i) => i + 1));
      const freshReset = Boolean(opts.freshReset);
      const savedDraft = freshReset ? null : getSubchapterDraft(subCode);

      /* Pulihkan seluruh attempt dari store (+ mirror localStorage bila belum ter-hydrate) */
      const storeAttempts = store.getQuestionAttempts()[subCode] || {};
      const restoredChecked = {};
      const restoredEvaluations = {};
      const restoredPendingOptions = (savedDraft && savedDraft.pendingOptions && typeof savedDraft.pendingOptions === 'object')
        ? { ...savedDraft.pendingOptions }
        : {};
      const restoredExamAnswers = (savedDraft && savedDraft.examAnswers && typeof savedDraft.examAnswers === 'object')
        ? { ...savedDraft.examAnswers }
        : {};

      if (!freshReset && savedDraft && savedDraft.answeredMap && typeof savedDraft.answeredMap === 'object') {
        Object.entries(savedDraft.answeredMap).forEach(([k, ent]) => {
          if (!ent || ent.selected === null || ent.selected === undefined || Number(ent.selected) < 0) return;
          if (!storeAttempts[k] || storeAttempts[k].selected === null || storeAttempts[k].selected === undefined) {
            store.recordQuestionAttempt({
              subchapterCode: subCode,
              questionIndex: Number(k),
              selectedOption: Number(ent.selected),
              answerPayload: ent.answerPayload !== undefined ? ent.answerPayload : Number(ent.selected),
              isCorrect: Boolean(ent.isCorrect),
              mode: ent.mode || 'latihan',
              silentXp: true,
            });
          }
        });
      }

      const mergedAttempts = freshReset ? {} : (store.getQuestionAttempts()[subCode] || {});
      const hasLegacyAttemptsWithoutSeed =
        !freshReset &&
        !(savedDraft && savedDraft.tfShuffleSeed) &&
        Object.values(mergedAttempts).some(
          (att) => att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0
        );
      const sessionSeed = freshReset
        ? makeSessionShuffleSeed()
        : (savedDraft && savedDraft.tfShuffleSeed)
          ? savedDraft.tfShuffleSeed
          : hasLegacyAttemptsWithoutSeed
            ? null
            : makeSessionShuffleSeed();

      if (!freshReset && !retryWrongQueue) {
        activeIndices.forEach((idx) => {
          const att = mergedAttempts[String(idx)];
          if (att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) {
            restoredChecked[idx] = true;
            const payload = att.answerPayload !== undefined && att.answerPayload !== null
              ? att.answerPayload
              : Number(att.selected);
            const rawQObj = typeof bank.getInstantQuestion === 'function'
              ? bank.getInstantQuestion(subCode, idx)
              : bank.generateParametricHotsQuestion(subCode, idx);
            const qObj = rawQObj && sessionSeed
              ? shuffleMatrixItemOnce(rawQObj, `${sessionSeed}|${subCode}#${idx}`)
              : rawQObj;
            if (qObj) {
              const ev = evaluateAns(qObj, payload);
              if (ev && ev.isValid) restoredEvaluations[idx] = ev;
            }
          }
        });
      }

      const requestedStart = Number(opts.startIndex) || 0;
      let startIdx = activeIndices[0];
      if (retryWrongQueue) {
        startIdx = retryWrongQueue[0];
      } else if (requestedStart && activeIndices.includes(requestedStart)) {
        startIdx = requestedStart;
      } else if (!opts.openResult && !freshReset) {
        /* Arahkan otomatis ke soal pertama yang belum dijawab (mis. No. 6 setelah 1–5 terjawab) */
        const firstUnanswered = activeIndices.find((idx) => {
          if (mode === 'tryout') {
            const qObj = typeof bank.getInstantQuestion === 'function'
              ? bank.getInstantQuestion(subCode, idx)
              : bank.generateParametricHotsQuestion(subCode, idx);
            return !isAnswerReady(qObj, restoredExamAnswers[idx]);
          }
          const att = mergedAttempts[String(idx)];
          return !(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0);
        });
        if (firstUnanswered !== undefined) {
          startIdx = firstUnanswered;
        } else if (savedDraft && Number(savedDraft.lastIndex) && activeIndices.includes(Number(savedDraft.lastIndex))) {
          startIdx = Number(savedDraft.lastIndex);
        } else {
          startIdx = activeIndices[0];
        }
      }

      let savedResult = opts.savedResult || null;
      if (opts.openResult && !savedResult) {
        const stored = typeof store.getSubchapterResult === 'function' ? store.getSubchapterResult(subCode) : null;
        const st = store.getSubchapterStats(subCode);
        const scorePct = Math.round((st.correct / Math.max(1, total)) * 100);
        savedResult = stored ? { ...stored, totalQuestions: total } : {
          subchapterCode: subCode,
          packageCode: subMeta.packageCode,
          grade: subMeta.grade,
          mode,
          totalQuestions: total,
          answeredCount: st.attempted,
          correctCount: st.correct,
          wrongCount: st.wrong,
          unansweredCount: Math.max(0, total - st.attempted),
          flaggedCount: st.flagged,
          scorePercent: scorePct,
          bestScorePercent: scorePct,
          xpEarned: st.correct * 15,
          newXpAwardedNow: 0,
          totalUniqueXpFromSub: st.correct * 15,
          durationSec: 0,
          completedAt: new Date().toISOString(),
        };
      }

      const nowMs = Date.now();
      const totalSec = activeIndices.length * 90;
      const resumedLeftSec =
        mode === 'tryout' && savedDraft && savedDraft.mode === 'tryout' && Number(savedDraft.secondsLeft) > 5
          ? Math.min(totalSec, Number(savedDraft.secondsLeft))
          : totalSec;
      if (opts.openResult || freshReset) clearSavedTryout();
      uiState.ws = {
        isMixedTryout: false,
        subMeta,
        mode: savedResult && opts.openResult ? (savedResult.mode || mode) : mode,
        sourceFilter: srcFilter,
        tfShuffleSeed: sessionSeed,
        questionIndices: activeIndices,
        qIndex: startIdx,
        startedAt: nowMs,
        endsAt: nowMs + resumedLeftSec * 1000,
        sessionXpEarned: 0,
        loading: false,
        errorMsg: '',
        loadedItems: {}, // [qIndex] -> question object
        pendingOption: null, // scalar (mcq/ce) | boolean[] (true_false_table) | number[] (multi_select)
        pendingOptions: restoredPendingOptions, // [qIndex] -> ungraded draft selection
        checked: restoredChecked, // [qIndex] -> boolean revealed in latihan
        evaluations: restoredEvaluations, // [qIndex] -> evaluateQuestionAnswer result
        examAnswers: restoredExamAnswers, // [qIndex] -> answer payload in tryout
        examSubmitted: Boolean(opts.openResult),
        sessionFinished: Boolean(opts.openResult),
        resultSummary: savedResult,
        irtScore: savedResult && savedResult.irtScore ? savedResult.irtScore : null,
        reviewFilter: 'all', // 'all' | 'wrong' | 'correct'
        expandedExps: new Set(),
        showOriginalIds: new Set(),
        retryWrongQueue,
        secondsLeft: resumedLeftSec,
        secondsTotal: totalSec,
      };
      if (mode === 'tryout' && !opts.openResult) {
        saveActiveTryout();
        startTryoutCountdown();
      }
      if (!opts.openResult) {
        getQuestionSync(subCode, startIdx);
        syncPendingOptionFromAttempt();
        saveSubchapterDraft(uiState.ws);
      }
      render();
      if (!opts.openResult) {
        if (typeof bank.ensureSubchapterBatch === 'function') {
          bank.ensureSubchapterBatch(subCode, 1, 10).catch(() => {});
        }
      }
    }

    function startTryoutCountdown() {
      stopTimer();
      timerHandle = setInterval(() => {
        if (destroyed || !uiState.ws || uiState.ws.mode !== 'tryout' || uiState.ws.sessionFinished) {
          stopTimer();
          return;
        }
        const endsAt = Number(uiState.ws.endsAt) || (Date.now() + uiState.ws.secondsLeft * 1000);
        uiState.ws.secondsLeft = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
        const timerEl = u.$('#qbTimerValue', root);
        if (timerEl) timerEl.textContent = formatTimer(uiState.ws.secondsLeft);
        if (uiState.ws.secondsLeft <= 0) {
          stopTimer();
          finalizeSubchapterSession(true);
        }
      }, 1000);
    }

    const getCurLang = () => (EK.i18n && EK.i18n.getLanguage ? EK.i18n.getLanguage() : ((store.get().prefs && store.get().prefs.language_code) || 'id'));
    const ctText = (id, txt, autoQueue = false) => {
      const lang = getCurLang();
      if (lang === 'id' || !txt) return txt || '';
      if (EK.contentTranslator && typeof EK.contentTranslator.getText === 'function') {
        return EK.contentTranslator.getText(id, txt, { lang, autoQueue });
      }
      return EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, id, { lang, autoQueue }) : txt;
    };
    const lc = (txt, id) => ctText(id || '', txt, false);
    const getTranslatedQuestion = (rawQ, showOrig = false) => {
      if (!rawQ) return rawQ;
      const lang = getCurLang();
      if (lang === 'id' || showOrig) return rawQ;
      if (EK.contentTranslator && typeof EK.contentTranslator.translateQuestion === 'function') {
        return EK.contentTranslator.translateQuestion(rawQ, { lang, showOriginal: false, autoQueue: false });
      }
      return rawQ;
    };
    const trAttr = (origTxt, extra = {}) => {
      const lang = getCurLang();
      if (lang === 'id' || extra.showOriginal || !EK.contentTranslator || typeof EK.contentTranslator.trAttrs !== 'function') return '';
      return EK.contentTranslator.trAttrs(origTxt, { lang, ...extra });
    };

    function getQuestionSync(subCode, idx) {
      const ws = uiState.ws;
      let rawItem = null;
      if (ws && ws.subMeta.code === subCode && ws.loadedItems[idx]) {
        rawItem = ws.loadedItems[idx];
      } else {
        rawItem = typeof bank.getInstantQuestion === 'function'
          ? bank.getInstantQuestion(subCode, idx)
          : bank.generateParametricHotsQuestion(subCode, idx);
        if (ws && ws.subMeta.code === subCode && rawItem) {
          const seedKey = ws.tfShuffleSeed ? `${ws.tfShuffleSeed}|${subCode}#${idx}` : null;
          const prepared = seedKey ? shuffleMatrixItemOnce(rawItem, seedKey) : rawItem;
          ws.loadedItems[idx] = prepared;
          rawItem = prepared;
        }
      }
      return rawItem || null;
    }

    function loadCurrentQuestion() {
      const ws = uiState.ws;
      if (!ws) return;
      const targetIdx = ws.qIndex;
      if (!ws.loadedItems[targetIdx]) {
        getQuestionSync(ws.subMeta.code, targetIdx);
      }
      ws.loading = false;
      ws.errorMsg = '';
      syncPendingOptionFromAttempt();
      renderWorkspaceBody();
    }

    function syncPendingOptionFromAttempt() {
      const ws = uiState.ws;
      if (!ws) return;
      if (ws.isMixedTryout) {
        if (ws.mode === 'latihan' && ws.pendingOptions && ws.pendingOptions[ws.qIndex] !== undefined) {
          ws.pendingOption = ws.pendingOptions[ws.qIndex];
        } else {
          ws.pendingOption = ws.examAnswers[ws.qIndex] !== undefined ? ws.examAnswers[ws.qIndex] : null;
        }
        return;
      }
      const attempts = store.getQuestionAttempts()[ws.subMeta.code] || {};
      const prev = attempts[String(ws.qIndex)];
      const qItem = getQuestionSync(ws.subMeta.code, ws.qIndex);
      if (ws.mode === 'latihan') {
        if (ws.retryWrongQueue && !ws.checked[ws.qIndex]) {
          ws.pendingOption =
            ws.pendingOptions && ws.pendingOptions[ws.qIndex] !== undefined
              ? ws.pendingOptions[ws.qIndex]
              : null;
          return;
        }
        if (prev && prev.selected !== null && prev.selected !== undefined && Number(prev.selected) >= 0) {
          const restored = prev.answerPayload !== undefined && prev.answerPayload !== null
            ? prev.answerPayload
            : Number(prev.selected);
          ws.pendingOption = restored;
          ws.checked[ws.qIndex] = true;
          if (qItem && !ws.evaluations[ws.qIndex]) {
            const ev = evaluateAns(qItem, restored);
            if (ev && ev.isValid) ws.evaluations[ws.qIndex] = ev;
          }
        } else if (ws.pendingOptions && ws.pendingOptions[ws.qIndex] !== undefined) {
          ws.pendingOption = ws.pendingOptions[ws.qIndex];
        } else {
          ws.pendingOption = null;
        }
      } else {
        ws.pendingOption = ws.examAnswers[ws.qIndex] !== undefined ? ws.examAnswers[ws.qIndex] : null;
      }
    }

    function requestResetPackageProgress() {
      const ws = uiState.ws;
      if (!ws || !ws.subMeta || ws.isMixedTryout) return;
      const subCode = ws.subMeta.code;
      const subTitle = lc(ws.subMeta.title, `qb:sub:${subCode}`);
      const doReset = () => {
        stopTimer();
        clearSubchapterDraft(subCode);
        clearSavedTryout();
        if (typeof store.resetSubchapterProgress === 'function') {
          store.resetSubchapterProgress(subCode);
        }
        if (u && typeof u.toast === 'function') {
          u.toast(`Progres paket (${subCode}) direset. Mulai ulang dari Soal No. 1.`, 'info');
        }
        openSubchapterWorkspace(subCode, {
          mode: 'latihan',
          startIndex: 1,
          freshReset: true,
        });
      };

      if (u && typeof u.modal === 'function') {
        const m = u.modal({
          size: 'sm',
          dismissible: true,
          html: `
            <div class="modal-head">
              <div class="ic-box sm solid t-rose"><i data-lucide="rotate-ccw"></i></div>
              <div class="min-w-0 flex-1">
                <div class="eyebrow">Reset Progres Paket</div>
                <h3 class="h-card c-ink">Ulangi Paket dari Awal?</h3>
              </div>
              <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
            </div>
            <div class="modal-body stack-3">
              <p class="t-sm fw-7 c-ink2" style="line-height:1.55">
                Seluruh jawaban tersimpan pada paket <b>(${u.esc(subCode)}) ${u.esc(subTitle)}</b> akan dihapus agar kamu bisa mengerjakan ulang dari <b>Soal No. 1</b>.
              </p>
              <div class="well p-3 t-xs fw-7 c-muted inline-flex items-center gap-2">
                <i data-lucide="shield-check" class="ic-xs shrink-0"></i>
                <span>XP yang sudah pernah kamu peroleh tetap aman dan tidak akan berkurang.</span>
              </div>
            </div>
            <div class="modal-foot justify-end gap-2 flex-wrap">
              <button type="button" class="btn btn-white btn-sm" data-close>Batal</button>
              <button type="button" class="btn btn-rose btn-sm" data-qb-confirm-reset-pkg>
                <i data-lucide="rotate-ccw" class="ic-xs"></i><span>Ya, Ulangi dari Awal</span>
              </button>
            </div>
          `,
        });
        u.icons(m.el);
        u.$('[data-qb-confirm-reset-pkg]', m.el)?.addEventListener('click', () => {
          m.close();
          doReset();
        });
        return;
      }
      if (typeof window !== 'undefined' && typeof window.confirm === 'function' && !window.confirm(`Ulangi paket (${subCode}) dari awal?`)) {
        return;
      }
      doReset();
    }

    function autoGradePendingLatihan(anchorBtn = null, includeAllPending = false) {
      const ws = uiState.ws;
      if (!ws || ws.mode !== 'latihan') return null;

      const candidateIndices = [];
      if (includeAllPending && ws.pendingOptions && typeof ws.pendingOptions === 'object') {
        Object.keys(ws.pendingOptions).forEach((k) => {
          const num = Number(k);
          if (Number.isInteger(num) && num > 0 && !candidateIndices.includes(num)) candidateIndices.push(num);
        });
      }
      if (!candidateIndices.includes(ws.qIndex)) candidateIndices.push(ws.qIndex);

      let lastResult = null;
      candidateIndices.forEach((idxNum) => {
        if (ws.checked[idxNum]) return;
        const ansVal = idxNum === ws.qIndex
          ? ws.pendingOption
          : (ws.pendingOptions ? ws.pendingOptions[idxNum] : undefined);
        const qItem = getQuestionSync(ws.subMeta.code, idxNum);
        if (!qItem || !isAnswerReady(qItem, ansVal)) return;
        const ev = evaluateAns(qItem, ansVal);
        if (!ev.isValid) return;
        ws.checked[idxNum] = true;
        ws.evaluations[idxNum] = ev;
        if (ws.pendingOptions) delete ws.pendingOptions[idxNum];
        if (ws.isMixedTryout) {
          ws.examAnswers[idxNum] = ev.answerPayload;
          if (qItem._origSubCode && qItem._origQIdx) {
            const rec = store.recordQuestionAttempt({
              subchapterCode: qItem._origSubCode,
              questionIndex: qItem._origQIdx,
              selectedOption: ev.selectedOption,
              answerPayload: ev.answerPayload,
              isCorrect: ev.isCorrect,
              mode: 'latihan',
              anchor: anchorBtn || false,
              silentXp: true,
            });
            if (rec && rec.xpGain > 0) {
              ws.sessionXpEarned = (Number(ws.sessionXpEarned) || 0) + rec.xpGain;
            }
          }
          lastResult = { isCorrect: ev.isCorrect, xpGain: 0 };
          return;
        }
        const rec = store.recordQuestionAttempt({
          subchapterCode: ws.subMeta.code,
          questionIndex: idxNum,
          selectedOption: ev.selectedOption,
          answerPayload: ev.answerPayload,
          isCorrect: ev.isCorrect,
          mode: 'latihan',
          anchor: anchorBtn || false,
          silentXp: true,
        });
        if (rec && rec.xpGain > 0) {
          ws.sessionXpEarned = (Number(ws.sessionXpEarned) || 0) + rec.xpGain;
        }
        if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
          EK.onboarding.completeMission('hots');
        }
        lastResult = { isCorrect: ev.isCorrect, xpGain: (rec && rec.xpGain) || 0 };
      });

      if (lastResult) saveSubchapterDraft();
      return lastResult;
    }

    function countSessionPendingStatus() {
      const ws = uiState.ws;
      if (!ws) return { unanswered: 0, flagged: 0 };
      const indices = Array.isArray(ws.questionIndices) && ws.questionIndices.length
        ? ws.questionIndices
        : Array.from({ length: ws.subMeta.questionCount }, (_, i) => i + 1);
      const attempts = ws.isMixedTryout ? {} : (store.getQuestionAttempts()[ws.subMeta.code] || {});
      let unanswered = 0;
      let flagged = 0;
      indices.forEach((i) => {
        const att = attempts[String(i)];
        if (att && att.flagged) flagged += 1;
        const qItem = getQuestionSync(ws.subMeta.code, i);
        if (ws.mode === 'tryout' || ws.isMixedTryout) {
          const val = ws.examAnswers[i] !== undefined
            ? ws.examAnswers[i]
            : (ws.pendingOptions ? ws.pendingOptions[i] : undefined);
          if (!isAnswerReady(qItem, val)) unanswered += 1;
        } else {
          const hasStored = att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0;
          const draftVal = ws.pendingOptions && ws.pendingOptions[i] !== undefined
            ? ws.pendingOptions[i]
            : (i === ws.qIndex ? ws.pendingOption : undefined);
          if (!hasStored && !isAnswerReady(qItem, draftVal)) unanswered += 1;
        }
      });
      return { unanswered, flagged };
    }

    function requestFinishSession(anchorBtn = null) {
      const ws = uiState.ws;
      if (!ws || ws.sessionFinished) return;

      /* Otomatis nilai seluruh soal Latihan yang sudah dipilih jawabannya tapi belum diklik "Periksa Jawaban" */
      const autoGraded = autoGradePendingLatihan(anchorBtn, true);
      if (autoGraded) renderWorkspaceBody();

      const { unanswered, flagged } = countSessionPendingStatus();
      if (unanswered > 0 || flagged > 0) {
        const msgParts = [];
        if (unanswered > 0) msgParts.push(`<b>${unanswered} soal</b> yang belum dijawab`);
        if (flagged > 0) msgParts.push(`<b>${flagged} soal</b> yang ditandai ragu-ragu`);
        const modalMsg = `Masih ada ${msgParts.join(' dan ')}. Yakin ingin mengakhiri sesi dan melihat hasil akhirmu?`;

        if (u && typeof u.modal === 'function') {
          const m = u.modal({
            size: 'sm',
            dismissible: true,
            html: `
              <div class="modal-head">
                <div class="ic-box sm solid t-amber"><i data-lucide="flag"></i></div>
                <div class="min-w-0 flex-1">
                  <div class="eyebrow">Konfirmasi Akhiri Sesi</div>
                  <h3 class="h-card c-ink">Selesaikan (${u.esc(formatDisplayCode(ws.subMeta.code))})?</h3>
                </div>
                <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
              </div>
              <div class="modal-body stack-3">
                <p class="t-sm fw-7 c-ink2" style="line-height:1.55">${modalMsg}</p>
                <div class="well p-3 t-xs fw-7 c-muted inline-flex items-center gap-2">
                  <i data-lucide="info" class="ic-xs shrink-0"></i>
                  <span>Jawaban yang sudah kamu pilih tetap tersimpan permanen ke akunmu dan dapat ditinjau kembali kapan saja.</span>
                </div>
              </div>
              <div class="modal-foot justify-end gap-2 flex-wrap">
                <button type="button" class="btn btn-white btn-sm" data-qb-cancel-finish data-close>Kembali Mengerjakan</button>
                <button type="button" class="btn btn-primary btn-sm" data-qb-confirm-finish><i data-lucide="flag" class="ic-xs"></i><span>Ya, Selesaikan &amp; Simpan</span></button>
              </div>
            `,
          });
          u.icons(m.el);
          u.$('[data-qb-confirm-finish]', m.el)?.addEventListener('click', () => {
            m.close();
            finalizeSubchapterSession(false, anchorBtn);
          });
          return;
        }
      }
      finalizeSubchapterSession(false, anchorBtn);
    }

    function finalizeSubchapterSession(timedOut = false, anchorBtn = null) {
      const ws = uiState.ws;
      if (!ws || ws.sessionFinished) return;
      stopTimer();

      autoGradePendingLatihan(anchorBtn, true);

      const indices = Array.isArray(ws.questionIndices) && ws.questionIndices.length
        ? ws.questionIndices
        : Array.from({ length: ws.subMeta.questionCount }, (_, i) => i + 1);
      const total = ws.isMixedTryout ? indices.length : ws.subMeta.questionCount;
      const commitItems = [];
      const mixedBatch = [];
      const attempts = ws.isMixedTryout ? {} : (store.getQuestionAttempts()[ws.subMeta.code] || {});
      let mixedCorrect = 0;
      let mixedAnswered = 0;

      if (ws.mode === 'tryout' || ws.isMixedTryout) {
        indices.forEach((i) => {
          const chosen = ws.examAnswers[i] !== undefined
            ? ws.examAnswers[i]
            : (ws.pendingOptions ? ws.pendingOptions[i] : undefined);
          const qItem = getQuestionSync(ws.subMeta.code, i);
          if (!qItem || !isAnswerReady(qItem, chosen)) return;
          const ev = evaluateAns(qItem, chosen);
          if (!ev.isValid) return;
          ws.evaluations[i] = ev;
          ws.examAnswers[i] = ev.answerPayload;
          mixedAnswered += 1;
          if (ev.isCorrect) mixedCorrect += 1;
          const prevFlag = Boolean(attempts[String(i)] && attempts[String(i)].flagged);
          if (ws.isMixedTryout) {
            if (qItem._origSubCode && qItem._origQIdx) {
              mixedBatch.push({
                subchapterCode: qItem._origSubCode,
                questionIndex: qItem._origQIdx,
                selectedOption: ev.selectedOption,
                answerPayload: ev.answerPayload,
                isCorrect: ev.isCorrect,
                flagged: prevFlag,
              });
            }
          } else {
            commitItems.push({
              questionIndex: i,
              selectedOption: ev.selectedOption,
              answerPayload: ev.answerPayload,
              isCorrect: ev.isCorrect,
              flagged: prevFlag,
            });
          }
        });
      }

      const elapsedSec = ws.mode === 'tryout'
        ? Math.max(1, ws.secondsTotal - ws.secondsLeft)
        : Math.max(1, Math.round((Date.now() - (ws.startedAt || Date.now())) / 1000));

      let finalSummary = null;
      if (ws.isMixedTryout) {
        const batchRes = mixedBatch.length && typeof store.recordExamBatch === 'function'
          ? store.recordExamBatch(mixedBatch, anchorBtn || false)
          : { xpGain: 0 };
        const scorePct = Math.round((mixedCorrect / Math.max(1, indices.length)) * 100);
        finalSummary = {
          subchapterCode: ws.subMeta.code,
          packageCode: ws.subMeta.packageCode,
          mode: 'tryout',
          totalQuestions: indices.length,
          answeredCount: mixedAnswered,
          correctCount: mixedCorrect,
          wrongCount: Math.max(0, mixedAnswered - mixedCorrect),
          unansweredCount: Math.max(0, indices.length - mixedAnswered),
          scorePercent: scorePct,
          bestScorePercent: scorePct,
          xpEarned: (batchRes && batchRes.xpGain) || 0,
          newXpAwardedNow: (batchRes && batchRes.xpGain) || 0,
          totalUniqueXpFromSub: mixedCorrect * 15,
          durationSec: elapsedSec,
          completedAt: new Date().toISOString(),
        };
      } else {
        const summary = typeof store.completeSubchapterSession === 'function'
          ? store.completeSubchapterSession({
              subchapterCode: ws.subMeta.code,
              packageCode: ws.subMeta.packageCode,
              grade: ws.subMeta.grade,
              mode: ws.mode,
              totalQuestions: total,
              items: commitItems,
              durationSec: elapsedSec,
              sessionXpAlreadyAwarded: ws.sessionXpEarned || 0,
              anchor: anchorBtn || false,
            })
          : null;
        finalSummary = summary || {
          subchapterCode: ws.subMeta.code,
          packageCode: ws.subMeta.packageCode,
          mode: ws.mode,
          totalQuestions: total,
          answeredCount: 0,
          correctCount: 0,
          wrongCount: 0,
          unansweredCount: total,
          scorePercent: 0,
          bestScorePercent: 0,
          xpEarned: ws.sessionXpEarned || 0,
          newXpAwardedNow: 0,
          totalUniqueXpFromSub: 0,
          durationSec: elapsedSec,
          completedAt: new Date().toISOString(),
        };
      }

      let irtScore = null;
      if (ws.mode === 'tryout') {
        const denom = Math.max(1, finalSummary.totalQuestions || total);
        const speedBonus = finalSummary.answeredCount > 0
          ? Math.round((ws.secondsLeft / Math.max(1, ws.secondsTotal)) * 120)
          : 0;
        irtScore = finalSummary.answeredCount === 0
          ? 0
          : Math.min(1000, Math.round(250 + (finalSummary.correctCount / denom) * 630 + (finalSummary.correctCount > 0 ? speedBonus : 0)));
      }

      ws.sessionFinished = true;
      ws.examSubmitted = true;
      ws.timedOut = timedOut;
      clearSavedTryout();
      ws.resultSummary = finalSummary;
      ws.irtScore = irtScore;
      ws.reviewFilter = 'all';
      ws.expandedExps = new Set();

      if (finalSummary.scorePercent >= 80 && typeof u.confetti === 'function') {
        u.confetti(140);
      }
      if (EK.audio) {
        if (finalSummary.scorePercent >= 60) EK.audio.summit();
        else EK.audio.click();
      }
      render();
    }

    function sendQuestionToTutor(qItem, chosenOption) {
      const ws = uiState.ws;
      const sc = ws ? ws.subMeta : bank.SUBCHAPTER_MAP.get(qItem.subchapterCode);
      const qType = resolveBankQType(qItem);
      let bodyLines = '';
      if (qType === 'true_false_table') {
        bodyLines = (qItem.statements || []).map((st, i) => `${i + 1}. ${st.text} (Kunci: ${st.isTrue ? 'Benar' : 'Salah'})`).join('\n');
      } else if (qType === 'multi_select') {
        const rawKeys = Array.isArray(qItem.correctIndices) ? qItem.correctIndices : (Array.isArray(qItem.correctAnswers) ? qItem.correctAnswers : []);
        const keys = rawKeys.map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ');
        bodyLines = (qItem.opts || []).map((o, i) => `${LETTERS[i] || i + 1}. ${o}`).join('\n') + `\nKunci Jawaban: ${keys}.`;
      } else {
        const optsLines = (qItem.opts || []).map((o, i) => `${LETTERS[i]}. ${o}`).join('\n');
        const userLine = chosenOption !== null && chosenOption !== undefined && !Array.isArray(chosenOption)
          ? `\nJawaban yang kupilih: ${LETTERS[chosenOption]}. Kunci yang tertera: ${LETTERS[qItem.correctIndex]}.`
          : '';
        bodyLines = `${optsLines}${userLine}`;
      }
      EK.pendingPrompt = `Tolong bantu bedah soal HOTS Ekonomi (${sc ? `${formatDisplayCode(sc.code)} - ${sc.title}` : formatDisplayCode(qItem.subchapterCode)}) nomor #${qItem.questionIndex} ini langkah demi langkah:\n\n${qItem.stem}\n\n${bodyLines}\n\nJelaskan alur logika/hitungannya serta kenapa opsi/pernyataan lainnya salah.`;
      location.hash = '#tutor';
    }

    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    function renderQuickHub() {
      const g = computeGlobalStats();
      return `
        <div class="qb-hub-grid">
          <button type="button" class="qb-hub-card is-drill" data-qb-hub="drill">
            <span class="qb-hub-ico t-emerald"><i data-lucide="book-open-check"></i></span>
            <span class="qb-hub-copy">
              <strong>${u.esc(t('qb.hubDrillTitle'))}</strong>
              <small>${u.esc(t('qb.hubDrillDesc'))}</small>
            </span>
          </button>

          <button type="button" class="qb-hub-card is-tryout" data-qb-hub="tryout">
            <span class="qb-hub-ico t-indigo"><i data-lucide="timer"></i></span>
            <span class="qb-hub-copy">
              <strong>${u.esc(t('qb.hubTryoutTitle'))}</strong>
              <small>${u.esc(t('qb.hubTryoutDesc'))}</small>
            </span>
          </button>

          <button type="button" class="qb-hub-card is-recap ${uiState.screen === 'recap' ? 'is-active' : ''}" data-qb-hub="recap">
            <span class="qb-hub-ico t-amber"><i data-lucide="bar-chart-3"></i></span>
            <span class="qb-hub-copy">
              <strong>${u.esc(t('qb.hubRecapTitle'))}</strong>
              <small>${g.wrong > 0 ? `${g.wrong} · ${g.acc}%` : `${g.attempted}/${g.total} · ${u.esc(t('qb.viewRecap'))}`}</small>
            </span>
          </button>
        </div>
      `;
    }

    function renderPackageAccordion() {
      const pkgs = getFilteredPackages();
      if (!pkgs.length) {
        return `
          <div class="card p-5 text-center">
            <h3 class="h-card c-ink">${u.esc(t('qb.noFilterMatchTitle'))}</h3>
            <p class="t-sm fw-6 c-muted mt-1">${u.esc(t('qb.noFilterMatchSub'))}</p>
            <button type="button" class="btn btn-primary btn-sm mt-3" data-qb-reset-filters>${u.esc(t('qb.resetFiltersBtn'))}</button>
          </div>
        `;
      }
      return `
        <div class="qb-accordion-stack" id="qbAccordionRoot">
          ${pkgs.map((pkg) => {
            const pStat = computePackageProgress(pkg);
            const isSubFiltered = uiState.filter === 'accounting_quant' || uiState.difficultyFilter !== 'all' || uiState.sourceFilter !== 'all';
            const pTotal = isSubFiltered ? pStat.total : pkg.totalQuestions;
            const pPct = pTotal > 0 ? Math.min(100, Math.round((pStat.attempted / pTotal) * 100)) : 0;
            const isOpen = uiState.openPackages.has(pkg.code);
            const pkgMediaHtml = interactionPanel && Array.isArray(pkg.mediaBadges) && pkg.mediaBadges.length
              ? interactionPanel.renderMediaBadges(pkg.mediaBadges, 5)
              : '';
            return `
              <section class="qb-pkg-card tone-${pkg.tone} ${isOpen ? 'is-open' : ''}">
                <div class="qb-pkg-head" data-qb-toggle-pkg="${pkg.code}" role="button" tabindex="0" aria-expanded="${isOpen}">
                  <div class="qb-pkg-main">
                    <div class="qb-pkg-badges">
                      <span class="qb-code-pill tone-${pkg.tone}" data-no-translate="true" dir="ltr">${u.esc(pkg.displayCode || formatDisplayCode(pkg.code))}</span>
                      <span class="qb-total-pill">${pTotal} ${u.esc(t('qb.questionsUnit'))} HOTS</span>
                      <span class="qb-prog-pill ${pStat.attempted >= pTotal && pTotal > 0 ? 'is-done' : ''}">
                        ${u.esc(t('qb.progressWork'))} : <b class="tabular" data-no-translate="true" dir="ltr">${pStat.attempted}/${pTotal}</b>
                      </span>
                      ${pkgMediaHtml}
                    </div>
                    <h2 class="qb-pkg-title">${u.esc(lc(pkg.title, `qb:pkg:${pkg.code}:t`))}</h2>
                    <p class="qb-pkg-sub">${u.esc(lc(pkg.subtitle, `qb:pkg:${pkg.code}:s`))}</p>
                    <div class="qb-pkg-bar-wrap">
                      <div class="prog xs ${pkg.tone}"><span style="width:${pPct}%"></span></div>
                      <span class="t-xs fw-8 c-muted tabular">${u.esc(t('qb.completedPct', { pct: pPct }))}</span>
                    </div>
                  </div>
                  <div class="qb-pkg-actions">
                    <button type="button" class="btn btn-secondary btn-sm" data-qb-pkg-recap="${pkg.code}">
                      <i data-lucide="pie-chart" class="ic-xs"></i> ${u.esc(t('qb.viewRecap'))}
                    </button>
                    <span class="qb-chevron"><i data-lucide="chevron-down" class="ic-md"></i></span>
                  </div>
                </div>

                ${isOpen ? `
                  <div class="qb-pkg-body">
                    ${pkg.chapters.map((ch) => {
                      const cStat = computeChapterProgress(ch);
                      const chOpen = uiState.openChapters.has(ch.code);
                      return `
                        <div class="qb-chap-card ${chOpen ? 'is-open' : ''}">
                          <button type="button" class="qb-chap-head" data-qb-toggle-ch="${ch.code}" aria-expanded="${chOpen}">
                            <div class="qb-chap-info">
                              <span class="qb-chap-code">${u.esc(t('common.chapterWord'))} ${u.esc(ch.displayCode || formatDisplayCode(ch.code))}</span>
                              <strong class="qb-chap-title">${u.esc(lc(ch.title, `qb:ch:${ch.code}`))}</strong>
                              <span class="qb-chap-meta">${u.esc(t('qb.subchaptersCount'))} ${ch.subchapters.length} &nbsp;|&nbsp; ${u.esc(t('qb.progressWork'))}: <b class="${cStat.attempted >= cStat.total ? 'c-green' : 'c-amber'}">${cStat.attempted}</b>/${cStat.total}</span>
                            </div>
                            <span class="qb-chap-chevron"><i data-lucide="chevron-down" class="ic-sm"></i></span>
                          </button>

                          ${chOpen ? `
                            <div class="qb-sub-list">
                              ${ch.subchapters.map((sc) => {
                                const sStat = computeSubProgress(sc.code, sc.questionCount);
                                const scVisibleTotal = sStat.total;
                                const isDone = sStat.attempted >= scVisibleTotal && scVisibleTotal > 0;
                                const subRes = typeof store.getSubchapterResult === 'function' ? store.getSubchapterResult(sc.code) : null;
                                const hasSavedProgress = Boolean(subRes) || sStat.attempted > 0;
                                const scoreLabel = subRes ? `${subRes.scorePercent}%` : (sStat.attempted > 0 ? `${Math.round((sStat.correct / Math.max(1, scVisibleTotal)) * 100)}%` : '');
                                const diffMeta = (bank.DIFFICULTY_LEVELS && bank.DIFFICULTY_LEVELS[sc.difficulty]) || { label: 'HOTS Menengah', i18nKey: 'qb.diffMedium', dotCls: 'is-amber', badgeCls: 'badge-amber' };
                                const diffLabel = diffMeta.i18nKey ? t(diffMeta.i18nKey) : (diffMeta.short || diffMeta.label);
                                const subMediaHtml = interactionPanel && Array.isArray(sc.mediaBadges) && sc.mediaBadges.length
                                  ? interactionPanel.renderMediaBadges(sc.mediaBadges, 4)
                                  : '';
                                return `
                                  <div class="qb-sub-row" role="button" tabindex="0" data-qb-open-sub="${sc.code}">
                                    <div class="qb-sub-left">
                                      <div class="qb-sub-title">
                                        <span class="qb-sub-code" data-no-translate="true" dir="ltr">(${u.esc(formatDisplayCode(sc.code))})</span> - <span>${u.esc(lc(sc.title, `qb:sub:${sc.code}`))}</span>
                                      </div>
                                      <div class="qb-sub-progress flex items-center gap-2 flex-wrap">
                                        <span class="badge ${diffMeta.badgeCls}" style="font-size:10.5px;padding:2px 8px"><i class="diff-dot ${diffMeta.dotCls || 'is-amber'}"></i><span>${u.esc(diffLabel)}</span></span>
                                        ${subMediaHtml}
                                        <span>${u.esc(t('qb.progressWork'))} : <span class="qb-cnt-num ${isDone ? 'is-done' : 'is-pending'}">${sStat.attempted}</span>/${scVisibleTotal}</span>
                                        ${hasSavedProgress ? `<span class="qb-score-mini ${Number(subRes?.scorePercent ?? 0) >= 80 ? 'is-high' : Number(subRes?.scorePercent ?? 0) >= 60 ? 'is-mid' : 'is-low'}">${u.esc(t('qb.scoreLabel'))} ${scoreLabel}</span>` : ''}
                                        ${sStat.flagged ? `<span class="qb-flag-mini inline-flex items-center gap-1"><i data-lucide="flag" class="ic-xs"></i>${sStat.flagged}</span>` : ''}
                                      </div>
                                    </div>
                                    <div class="qb-sub-right-wrap">
                                      ${hasSavedProgress ? `
                                        <button type="button" class="btn btn-xs btn-white qb-sub-res-btn" data-qb-view-sub-result="${sc.code}" title="${u.esc(t('qb.viewResultBtn'))}">
                                          <i data-lucide="bar-chart-3" class="ic-xs"></i><span>${u.esc(t('qb.viewResultBtn'))}</span>
                                        </button>
                                      ` : ''}
                                      <div class="qb-sub-right">
                                        <span class="qb-count-big">${scVisibleTotal}</span>
                                        <span class="qb-count-lbl">${u.esc(t('qb.questionsUnit'))}</span>
                                      </div>
                                    </div>
                                  </div>
                                `;
                              }).join('')}
                            </div>
                          ` : ''}
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </section>
            `;
          }).join('')}
        </div>
      `;
    }

    function renderRecapView() {
      const myGrade = getMyGrade();
      const allowedPkgs = getAllowedPackages(myGrade);
      const allowedCodeSet = new Set(allowedPkgs.map((p) => p.code));
      const targetPkg = (uiState.recapPackageCode && allowedCodeSet.has(uiState.recapPackageCode))
        ? bank.PACKAGE_MAP.get(uiState.recapPackageCode)
        : null;
      const g = computeGlobalStats();
      const pkgsToShow = targetPkg ? [targetPkg] : allowedPkgs;
      const wrongList = store.getWrongAttempts().filter((w) => {
        const sc = bank.SUBCHAPTER_MAP.get(w.subchapterCode);
        if (!sc || !allowedCodeSet.has(sc.packageCode)) return false;
        if (!targetPkg) return true;
        return sc.packageCode === targetPkg.code;
      });

      const weakSubchapters = [];
      pkgsToShow.forEach((p) =>
        p.chapters.forEach((c) =>
          c.subchapters.forEach((sc) => {
            const st = store.getSubchapterStats(sc.code);
            if (st.attempted > 0) {
              const acc = Math.round((st.correct / st.attempted) * 100);
              weakSubchapters.push({ sc, ...st, acc });
            }
          })
        )
      );
      weakSubchapters.sort((a, b) => a.acc - b.acc || b.wrong - a.wrong);

      return `
        <div class="qb-recap-panel">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div>
              <h2 class="h-section c-ink">${targetPkg ? `${u.esc(t('qb.hubRecapTitle'))} · ${u.esc(targetPkg.displayCode || formatDisplayCode(targetPkg.code))}` : u.esc(t('qb.recapWeaknessTitle', { grade: myGrade }))}</h2>
              <p class="t-sm fw-7 c-muted mt-1">${targetPkg ? u.esc(lc(targetPkg.title, `qb:pkg:${targetPkg.code}:t`)) : u.esc(t('qb.recapWeaknessSub', { grade: myGrade }))}</p>
            </div>
            <div class="flex gap-2">
              ${targetPkg && allowedPkgs.length > 1 ? `<button type="button" class="btn btn-secondary btn-sm" data-qb-recap-all>${u.esc(t('qb.allPackages'))}</button>` : ''}
              <button type="button" class="btn btn-primary btn-sm" data-qb-back-list>${u.esc(t('qb.backToPackages'))}</button>
            </div>
          </div>

          <div class="grid-3 mb-5" style="gap:12px">
            <div class="card card-sm">
              <div class="t-xs fw-8 uppercase c-muted">Total Soal Dikerjakan</div>
              <div class="h-title mt-1 c-ink tabular">${g.attempted} / ${g.total}</div>
              <div class="t-xs fw-7 c-muted mt-1">Dimulai murni dari 0</div>
            </div>
            <div class="card card-sm">
              <div class="t-xs fw-8 uppercase c-muted">Ketepatan Jawaban (Akurasi)</div>
              <div class="h-title mt-1 ${g.acc >= 75 ? 'c-green' : 'c-amber'} tabular">${g.acc}%</div>
              <div class="t-xs fw-7 c-muted mt-1">${g.correct} benar · ${g.wrong} salah</div>
            </div>
            <div class="card card-sm">
              <div class="t-xs fw-8 uppercase c-muted">XP Dari Bank Soal</div>
              <div class="h-title mt-1 c-indigo tabular">+${g.xpEarned} XP</div>
              <div class="t-xs fw-7 c-muted mt-1">+15 XP per soal HOTS benar</div>
            </div>
          </div>

          <div class="cols-2" style="gap:16px;align-items:start">
            <div class="card">
              <h3 class="h-card c-ink mb-3">Penguasaan per Sub-Bab yang Sudah Dicoba</h3>
              ${weakSubchapters.length ? `
                <div class="flex-col gap-3">
                  ${weakSubchapters.slice(0, 12).map((w) => `
                    <div class="qb-weak-item">
                      <div class="flex justify-between gap-2 t-sm fw-8">
                        <span class="truncate">(${u.esc(formatDisplayCode(w.sc.code))}) ${u.esc(lc(w.sc.title, `qb:sub:${w.sc.code}`))}</span>
                        <span class="${w.acc >= 75 ? 'c-green' : 'c-amber'} shrink-0 tabular">${w.acc}%</span>
                      </div>
                      <div class="prog xs ${w.acc >= 75 ? 'green' : 'amber'} mt-2"><span style="width:${w.acc}%"></span></div>
                      <div class="flex justify-between items-center mt-2 t-xs fw-7 c-muted gap-2 flex-wrap">
                        <span>${w.attempted}/${w.sc.questionCount} dikerjakan (${w.correct} benar, ${w.wrong} salah)</span>
                        <div class="flex gap-2">
                          <button type="button" class="btn btn-xs btn-white" data-qb-view-sub-result="${w.sc.code}"><i data-lucide="bar-chart-3" class="ic-xs"></i><span>${u.esc(t('qb.viewResultBtn'))}</span></button>
                          <button type="button" class="btn btn-xs btn-secondary" data-qb-open-sub="${w.sc.code}">${u.esc(t('qb.practiceAgainBtn'))}</button>
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <div class="p-4 text-center c-muted fw-7 t-sm">Belum ada soal yang dikerjakan. Pilih salah satu Sub-Bab untuk mulai berlatih!</div>
              `}
            </div>

            <div class="card">
              <h3 class="h-card c-ink mb-3">Daftar Soal Dijawab Salah (${wrongList.length})</h3>
              ${wrongList.length ? `
                <div class="flex-col gap-2">
                  ${wrongList.slice(0, 15).map((item) => {
                    const sm = bank.SUBCHAPTER_MAP.get(item.subchapterCode);
                    const qRef = typeof bank.getInstantQuestion === 'function'
                      ? bank.getInstantQuestion(item.subchapterCode, item.questionIndex)
                      : null;
                    const qRefType = resolveBankQType(qRef);
                    const payload = item.answerPayload !== undefined && item.answerPayload !== null ? item.answerPayload : item.selected;
                    let pickedDisp = '-';
                    if (qRefType === 'multi_select') {
                      pickedDisp = Array.isArray(payload) && payload.length
                        ? payload.map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ')
                        : 'PGK';
                    } else if (qRefType === 'true_false_table') {
                      pickedDisp = Array.isArray(payload) && payload.length
                        ? payload.map((b) => (b ? 'B' : 'S')).join('-')
                        : 'Tabel B/S';
                    } else {
                      pickedDisp = LETTERS[Number(payload)] || '-';
                    }
                    return `
                      <div class="qb-wrong-row">
                        <div class="min-w-0 flex-1">
                          <div class="t-sm fw-9 c-ink">(${u.esc(item.subchapterCode)}) Soal #${item.questionIndex}</div>
                          <div class="t-xs fw-7 c-muted truncate">${u.esc(sm ? sm.title : '')} · Pilihanmu: ${u.esc(pickedDisp)}</div>
                        </div>
                        <button type="button" class="btn btn-xs btn-indigo shrink-0" data-qb-retry-sub="${u.esc(item.subchapterCode)}" data-qb-retry-idx="${item.questionIndex}">
                          Ulangi
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : `
                <div class="p-4 text-center c-muted fw-7 t-sm">
                  Belum ada catatan kesalahan jawaban. Pertahankan ketelitianmu saat mengerjakan soal HOTS!
                </div>
              `}
            </div>
          </div>
        </div>
      `;
    }

    function renderResultReviewScreen(ws) {
      const r = ws.resultSummary || {};
      const total = Number(r.totalQuestions) || ws.subMeta.questionCount;
      const attempts = store.getQuestionAttempts()[ws.subMeta.code] || {};
      const scorePct = Math.max(0, Math.min(100, Number(r.scorePercent) || 0));
      const bestPct = Math.max(scorePct, Number(r.bestScorePercent) || 0);
      const pred = getScorePredicate(scorePct);
      const nextSub = getNextSubchapter(ws.subMeta.code);

      const radius = 52;
      const circumference = Math.round(2 * Math.PI * radius);
      const dashOffset = Math.round(circumference * (1 - scorePct / 100));

      const allItems = [];
      const wrongNums = [];
      let calcCorrect = 0;
      let calcWrong = 0;
      let calcBlank = 0;

      const reviewNums = ws.isMixedTryout
        ? (ws.questionIndices || Array.from({ length: total }, (_, i) => i + 1))
        : Array.from({ length: total }, (_, i) => i + 1);

      for (const num of reviewNums) {
        const qItem = getQuestionSync(ws.subMeta.code, num);
        const att = ws.isMixedTryout ? null : attempts[String(num)];
        const mixedAns = ws.isMixedTryout ? ws.examAnswers[num] : null;
        const hasChosen = ws.isMixedTryout
          ? isAnswerReady(qItem, mixedAns)
          : Boolean(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0);
        const payload = ws.isMixedTryout
          ? mixedAns
          : (att && att.answerPayload !== undefined && att.answerPayload !== null ? att.answerPayload : (hasChosen ? Number(att.selected) : null));
        const isBlank = !hasChosen;
        const ev = !isBlank && qItem ? evaluateAns(qItem, payload) : null;
        const isOk = !isBlank && Boolean(ev && ev.isValid ? ev.isCorrect : (att && att.isCorrect));
        if (isBlank) calcBlank += 1;
        else if (isOk) calcCorrect += 1;
        else {
          calcWrong += 1;
          wrongNums.push(num);
        }
        allItems.push({ num, qItem, chosen: payload, isBlank, isOk, evalRes: ev, flagged: Boolean(att && att.flagged) });
      }

      const correctCount = r.correctCount !== undefined ? Number(r.correctCount) : calcCorrect;
      const wrongCount = r.wrongCount !== undefined ? Number(r.wrongCount) : calcWrong;
      const blankCount = r.unansweredCount !== undefined ? Number(r.unansweredCount) : calcBlank;
      const xpShown = Number(r.xpEarned ?? 0);
      const totalSubXp = Number(r.totalUniqueXpFromSub ?? (correctCount * 15));
      const activeFilter = ws.reviewFilter || 'all';

      const visibleItems = allItems.filter((it) => {
        if (activeFilter === 'wrong') return !it.isBlank && !it.isOk;
        if (activeFilter === 'correct') return !it.isBlank && it.isOk;
        return true;
      });

      const formatAnsSummary = (qItem, payload, isBlank) => {
        if (isBlank || !qItem) return 'Belum Dijawab';
        const qType = resolveBankQType(qItem);
        if (qType === 'true_false_table') {
          return Array.isArray(payload) ? payload.map((b) => (b ? 'B' : 'S')).join('-') : 'Dijawab';
        }
        if (qType === 'multi_select') {
          return Array.isArray(payload) ? payload.map((i) => LETTERS[Number(i)] || String(Number(i) + 1)).join(', ') : 'Dijawab';
        }
        return LETTERS[Number(payload)] || '-';
      };

      const formatKeySummary = (qItem) => {
        if (!qItem) return '-';
        const qType = resolveBankQType(qItem);
        if (qType === 'true_false_table') {
          return (qItem.statements || []).map((st) => ((typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue)) ? 'B' : 'S')).join('-');
        }
        if (qType === 'multi_select') {
          const keys = Array.isArray(qItem.correctIndices)
            ? qItem.correctIndices
            : Array.isArray(qItem.correctAnswers)
              ? qItem.correctAnswers
              : [];
          return keys.map((i) => LETTERS[Number(i)] || String(Number(i) + 1)).join(', ');
        }
        return LETTERS[Number(qItem.correctIndex)] || '-';
      };

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const answeredVisibleItems = visibleItems.filter((it) => !it.isBlank);
      const allExpanded = answeredVisibleItems.length > 0 && answeredVisibleItems.every((it) => ws.expandedExps && ws.expandedExps.has(it.num));

      const revNavStripHtml = `
        <div class="qb-rev-nav-strip" aria-label="Navigasi Nomor Hasil Soal">
          ${allItems.map((it) => {
            const cls = it.isBlank ? 'is-blank' : it.isOk ? 'is-ok' : 'is-err';
            return `
              <button type="button" class="qb-rev-nav-pill ${cls}" data-qb-rev-jump="${it.num}" title="Lompat ke Soal No ${it.num} (${it.isBlank ? 'Belum Dijawab' : it.isOk ? 'Benar' : 'Salah'})">
                <span>${it.num}</span>
              </button>`;
          }).join('')}
        </div>`;

      const curLang = getCurLang();
      if (!ws.showOriginalIds) ws.showOriginalIds = new Set();

      const rowsHtml = visibleItems.length
        ? visibleItems.map((it) => {
            const { num, qItem, chosen, isBlank, isOk, evalRes } = it;
            const isExpanded = Boolean(ws.expandedExps && ws.expandedExps.has(num));
            const origKey = `${ws.subMeta.code}:${num}`;
            const isOrig = ws.showOriginalIds.has(origKey);
            const dispQ = getTranslatedQuestion(qItem, isOrig);
            const normQ = dispQ && qSchema
              ? qSchema.normalizeQuestion(dispQ, { grade: ws.subMeta.grade || getMyGrade() })
              : dispQ;
            const origToggleHtml = curLang !== 'id'
              ? `${dispQ && dispQ._translating && !isOrig ? `<span class="badge badge-slate" style="font-size:10.5px">${u.esc(t('common.translating'))}</span>` : ''}<button type="button" class="btn btn-xs ${isOrig ? 'btn-amber' : 'btn-white'}" data-qb-toggle-orig="${u.esc(origKey)}"><i data-lucide="languages" class="ic-xs"></i><span>${u.esc(isOrig ? t('common.translatedView') : t('common.originalId'))}</span></button>`
              : '';

            if (normQ && qRenderer && typeof qRenderer.renderGoExpertQuestionCard === 'function') {
              const askTutorBtn = isBlank
                ? ''
                : `${origToggleHtml}
                <button type="button" class="btn btn-xs btn-indigo" data-qb-tutor-idx="${num}">
                  <i data-lucide="bot" class="ic-xs"></i><span>${u.esc(t('qb.askTutor'))}</span>
                </button>`;
              return qRenderer.renderGoExpertQuestionCard(normQ, {
                mode: isBlank ? 'locked_unanswered' : 'review',
                number: num,
                total,
                selectedAnswer: isBlank ? null : chosen,
                evaluation: isBlank ? null : evalRes,
                isBlank,
                isOk,
                flagged: it.flagged,
                solutionExpanded: isBlank ? false : isExpanded,
                toggleAttr: 'data-qb-toggle-exp',
                toggleValue: String(num),
                extraActionsHtml: askTutorBtn,
                cardId: `qbRevCard-${num}`,
                workQuestionAttr: 'data-qb-work-question',
                workQuestionValue: String(num),
                workQuestionLabel: 'Kerjakan Soal Ini',
              });
            }

            /* Fallback aman untuk multi_select kompleks (anti-bocor untuk Belum Dijawab) */
            const chosenLetter = formatAnsSummary(qItem, chosen, isBlank);
            const keyLetter = formatKeySummary(qItem);
            const stemText = dispQ ? (dispQ.stem || dispQ.prompt || '') : '';
            const sourceBarHtml = dispQ && interactionPanel ? interactionPanel.renderSourceAttribution(dispQ) : '';
            const lockedOptsHtml = isBlank && dispQ && Array.isArray(dispQ.opts) && dispQ.opts.length
              ? `<div class="qr-pg-list is-readonly is-locked-blank mt-2" aria-label="Opsi terkunci karena soal belum dijawab">
                  ${dispQ.opts.map((optText, oi) => `
                    <div class="qr-pg-card is-static is-locked-blank">
                      <span class="qr-pg-letter">${oi + 1}</span>
                      <span class="qr-pg-text">${formatRichText(optText)}</span>
                    </div>`).join('')}
                </div>`
              : '';
            const lockedNoticeHtml = qRenderer && typeof qRenderer.renderLockedUnansweredBlock === 'function'
              ? qRenderer.renderLockedUnansweredBlock({
                  workQuestionAttr: 'data-qb-work-question',
                  workQuestionValue: String(num),
                  workQuestionLabel: 'Kerjakan Soal Ini',
                })
              : `<div class="qr-locked-solution-box" data-qr-locked-unanswered="true">
                  <div class="qr-locked-solution-msg">
                    <i data-lucide="lock" class="ic-sm shrink-0"></i>
                    <span>Soal ini belum dikerjakan. Jawab terlebih dahulu untuk membuka kunci jawaban &amp; pembahasan.</span>
                  </div>
                  <button type="button" class="btn btn-primary btn-xs qr-locked-work-btn" data-qb-work-question="${num}">
                    <i data-lucide="pencil-line" class="ic-xs"></i><span>Kerjakan Soal Ini</span>
                  </button>
                </div>`;
            return `
              <div class="qb-rev-item ${isBlank ? 'is-blank' : isOk ? 'is-ok' : 'is-err'}" id="qbRevCard-${num}" data-qb-rev-row="${num}">
                <div class="qb-rev-head">
                  <div class="flex items-center gap-2 flex-wrap">
                    ${normQ && qRenderer ? qRenderer.renderDifficultyStars(normQ.difficulty) : ''}
                    <span class="qb-rev-num">No ${num}/${total}</span>
                    <span class="badge ${isBlank ? 'badge-slate' : isOk ? 'badge-emerald' : 'badge-rose'}">
                      ${isBlank ? u.esc(t('qb.unanswered')) : isOk ? '✓ ' + u.esc(t('qb.correct')) : '✕ ' + u.esc(t('qb.wrong'))}
                    </span>
                    ${it.flagged ? `<span class="badge badge-amber"><i data-lucide="flag" class="ic-xs"></i><span>${u.esc(t('common.flagUnsure'))}</span></span>` : ''}
                  </div>
                  <div class="qb-rev-ans-pair">
                    ${isBlank ? '' : origToggleHtml}
                    <span class="qb-ans-chip ${isBlank ? 'is-blank' : isOk ? 'is-ok' : 'is-err'}">${u.esc(t('common.yourAnswer'))}: <b>${u.esc(chosenLetter)}</b></span>
                    ${isBlank ? '' : `<span class="qb-ans-chip is-key">${u.esc(t('common.answerKeyLabel'))}: <b>${u.esc(keyLetter)}</b></span>`}
                  </div>
                </div>
                ${dispQ ? `
                  <p class="qb-rev-snippet">${formatRichText(stemText)}</p>
                  ${normQ && qRenderer ? qRenderer.renderQuestionMedia(normQ.media || dispQ.stimulus_media) : ''}
                  ${sourceBarHtml}
                  ${isBlank ? `${lockedOptsHtml}<div class="mt-2">${lockedNoticeHtml}</div>` : (qRenderer ? qRenderer.renderSolutionToggleBlock(normQ || dispQ, {
                    expanded: isExpanded,
                    toggleAttr: 'data-qb-toggle-exp',
                    toggleValue: String(num),
                    extraActionsHtml: `<button type="button" class="btn btn-xs btn-indigo" data-qb-tutor-idx="${num}"><i data-lucide="bot" class="ic-xs"></i><span>${u.esc(t('qb.askTutor'))}</span></button>`,
                  }) : '')}
                ` : ''}
              </div>`;
          }).join('')
        : `
          <div class="p-5 text-center well fw-7 t-sm c-muted">
            ${activeFilter === 'wrong'
              ? '🎉 Tidak ada jawaban salah pada sub-bab ini! Pertahankan ketelitianmu.'
              : activeFilter === 'correct'
                ? 'Belum ada soal yang terjawab benar di sub-bab ini. Yuk pelajari pembahasannya dan coba lagi!'
                : 'Belum ada data tinjauan soal untuk ditampilkan.'}
          </div>
        `;

      const modeBadgeText = ws.mode === 'tryout' ? t('qb.tryoutMode') : t('qb.practiceMode');

      return `
        <div class="qb-result-shell" data-qb-result-screen>
          <!-- Header Skor & Predikat -->
          <div class="qb-result-hero card tone-${pred.tone}">
            <div class="qb-result-hero-left">
              <div class="qb-score-ring-wrap" aria-label="Skor akhir ${scorePct} persen">
                <svg class="qb-score-ring-svg" viewBox="0 0 128 128" width="128" height="128">
                  <circle class="qb-ring-track" cx="64" cy="64" r="${radius}" />
                  <circle
                    class="qb-ring-fill"
                    cx="64"
                    cy="64"
                    r="${radius}"
                    style="stroke:${pred.ringColor};stroke-dasharray:${circumference};stroke-dashoffset:${dashOffset}"
                  />
                </svg>
                <div class="qb-ring-center">
                  <strong class="qb-ring-pct tabular">${scorePct}%</strong>
                  <span class="qb-ring-lbl">${u.esc(t('qb.finalScore'))}</span>
                </div>
              </div>
            </div>

            <div class="qb-result-hero-mid">
              <div class="flex items-center gap-3 flex-wrap">
                ${scorePct >= 80 && typeof u.renderUserAvatar === 'function' ? u.renderUserAvatar(store.get().user, 64, '', { animated: true, celebrate: true }) : ''}
                <div class="flex items-center gap-2 flex-wrap flex-1">
                  <span class="badge badge-${pred.tone === 'rose' ? 'rose' : pred.tone === 'amber' ? 'amber' : 'emerald'} qb-pred-badge">${pred.label}</span>
                  <span class="badge badge-indigo">${modeBadgeText}</span>
                  ${r.durationSec ? `<span class="badge badge-slate">⏱️ Durasi ${formatTimer(r.durationSec)}</span>` : ''}
                  ${bestPct > scorePct ? `<span class="badge badge-slate">Rekor Terbaik: ${bestPct}%</span>` : ''}
                </div>
              </div>
              <h2 class="h-section c-ink mt-2">
                ${ws.timedOut ? 'Waktu Ujian Habis, Hasil Tersimpan!' : `Hasil Pengerjaan (${u.esc(formatDisplayCode(ws.subMeta.code))})`}
              </h2>
              <div class="t-sm fw-8 c-ink2 mt-1">${u.esc(lc(ws.subMeta.title, `qb:sub:${ws.subMeta.code}`))}</div>
              <p class="t-xs fw-6 c-muted mt-1">${pred.sub}</p>
            </div>

            ${ws.irtScore !== null && ws.irtScore !== undefined ? `
              <div class="qb-irt-badge shrink-0">
                <span>${u.esc(t('qb.irtEstimate'))}</span>
                <strong>${ws.irtScore}</strong>
              </div>
            ` : ''}
          </div>

          <!-- 4 Kartu Statistik Hasil -->
          <div class="qb-stat-grid-4">
            <div class="qb-stat-card is-green">
              <span class="qb-stat-k">✅ ${u.esc(t('qb.correct'))}</span>
              <strong class="qb-stat-v tabular">${correctCount} Soal</strong>
              <small class="qb-stat-sub">dari ${total} soal HOTS</small>
            </div>
            <div class="qb-stat-card is-red">
              <span class="qb-stat-k">❌ ${u.esc(t('qb.wrong'))}</span>
              <strong class="qb-stat-v tabular">${wrongCount} Soal</strong>
              <small class="qb-stat-sub">${wrongCount > 0 ? 'Siap dilatih ulang' : 'Nihil kesalahan'}</small>
            </div>
            <div class="qb-stat-card is-gray">
              <span class="qb-stat-k">⚪ ${u.esc(t('qb.unanswered'))}</span>
              <strong class="qb-stat-v tabular">${blankCount} Soal</strong>
              <small class="qb-stat-sub">${blankCount > 0 ? 'Bisa dilanjutkan kapan saja' : 'Semua nomor terjawab'}</small>
            </div>
            <div class="qb-stat-card is-amber">
              <span class="qb-stat-k">⚡ ${u.esc(t('qb.xpEarned'))}</span>
              <strong class="qb-stat-v tabular">+${xpShown} XP</strong>
              <small class="qb-stat-sub">Total unik sub-bab: +${totalSubXp} XP</small>
            </div>
          </div>

          <!-- Daftar Tinjauan Soal Lengkap ala GO Expert (Nomor 1–N) -->
          <div class="card qb-review-card">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
              <div>
                <h3 class="h-card c-ink">Review Hasil &amp; Solusi Lengkap (No 1–${total})</h3>
                <p class="t-xs fw-7 c-muted mt-1">Klik nomor di bawah untuk melompat ke soal tertentu, atau klik <b>Tampilkan Solusi</b> di bawah tiap kartu.</p>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                ${answeredVisibleItems.length > 0 ? `
                  <button type="button" class="btn btn-xs btn-secondary" data-qb-rev-toggle-all-sol="${allExpanded ? 'close' : 'open'}">
                    <i data-lucide="${allExpanded ? 'eye-off' : 'eye'}" class="ic-xs"></i>
                    <span>${u.esc(allExpanded ? t('qb.closeAllSol') : t('qb.openAllSol'))}</span>
                  </button>
                ` : ''}
                <div class="qb-rev-tabs" role="tablist" aria-label="Filter Tinjauan Soal">
                  <button type="button" class="qb-rev-tab ${activeFilter === 'all' ? 'is-active' : ''}" data-qb-rev-filter="all">
                    ${u.esc(t('qb.all'))} (${total})
                  </button>
                  <button type="button" class="qb-rev-tab is-err ${activeFilter === 'wrong' ? 'is-active' : ''}" data-qb-rev-filter="wrong">
                    ❌ ${u.esc(t('qb.wrongOnly'))} (${wrongCount})
                  </button>
                  <button type="button" class="qb-rev-tab is-ok ${activeFilter === 'correct' ? 'is-active' : ''}" data-qb-rev-filter="correct">
                    ✅ ${u.esc(t('qb.correctOnly'))} (${correctCount})
                  </button>
                </div>
              </div>
            </div>

            ${revNavStripHtml}

            <div class="flex-col gap-4 mt-3">${rowsHtml}</div>
          </div>

          <!-- 3 Tombol Aksi Utama Bagian Bawah -->
          <div class="qb-result-footer card card-sm">
            <div class="qb-result-footer-actions">
              ${wrongNums.length > 0 ? `
                <button type="button" class="btn btn-amber btn-md" data-qb-retry-wrong>
                  ${u.esc(t('qb.retryWrong'))} (${wrongNums.length})
                </button>
              ` : ''}
              ${!ws.isMixedTryout ? `
                <button type="button" class="btn btn-secondary btn-md" data-qb-reset-package>
                  <i data-lucide="rotate-ccw" class="ic-sm"></i><span>Ulangi Paket dari Awal</span>
                </button>
              ` : ''}
              <button type="button" class="btn btn-white btn-md" data-qb-back-list>
                ${u.esc(t('qb.backPackages'))}
              </button>
              ${nextSub ? `
                <button type="button" class="btn btn-primary btn-md qb-btn-finish-3d" data-qb-next-sub="${u.esc(nextSub.code)}">
                  ${u.esc(t('qb.nextSub'))} (${u.esc(formatDisplayCode(nextSub.code))})
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }

    function renderWorkspaceBody() {
      const ws = uiState.ws;
      const bodyEl = u.$('#qbWorkspaceMount', root);
      if (!ws || !bodyEl) return;

      if (ws.sessionFinished && ws.resultSummary) {
        bodyEl.innerHTML = renderResultReviewScreen(ws);
        bindWorkspaceReportEvents(bodyEl);
        u.icons(bodyEl);
        if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
          EK.i18n.applyDom(bodyEl);
        }
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom(bodyEl);
        }
        return;
      }

      const attempts = ws.isMixedTryout ? {} : (store.getQuestionAttempts()[ws.subMeta.code] || {});
      const curAttempt = attempts[String(ws.qIndex)] || null;
      const activeIndices = Array.isArray(ws.questionIndices) && ws.questionIndices.length
        ? ws.questionIndices
        : Array.from({ length: ws.subMeta.questionCount }, (_, i) => i + 1);
      const total = activeIndices.length;
      const posInList = Math.max(0, activeIndices.indexOf(ws.qIndex));
      const displayPos = posInList + 1;
      const qItem = getQuestionSync(ws.subMeta.code, ws.qIndex);
      if (!qItem) {
        bodyEl.innerHTML = `
          <div class="card card-pad stack-3" style="text-align:center;padding:32px 20px">
            <h3 class="h-section c-ink">Soal tidak tersedia pada nomor ini</h3>
            <p class="t-sm c-muted fw-6">Nomor soal #${u.esc(String(displayPos))} belum berhasil dimuat. Coba muat ulang atau pindah ke nomor soal lain.</p>
            <div class="flex items-center justify-center gap-2 flex-wrap">
              <button type="button" class="btn btn-primary btn-sm" data-qb-retry-load>Muat Ulang Soal</button>
              <button type="button" class="btn btn-secondary btn-sm" data-qb-back-list>${u.esc(t('qb.backToPackages'))}</button>
            </div>
          </div>`;
        bindWorkspaceEvents(bodyEl);
        return;
      }
      const revealed = ws.mode === 'latihan' && Boolean(ws.checked[ws.qIndex]) && Boolean(qItem);
      const isFlagged = Boolean(curAttempt && curAttempt.flagged);

      const retryQueue = Array.isArray(ws.retryWrongQueue) && ws.retryWrongQueue.length ? ws.retryWrongQueue : null;
      const retryPos = retryQueue ? retryQueue.indexOf(ws.qIndex) : -1;
      const isLastInRetry = retryQueue && retryPos >= 0 && retryPos >= retryQueue.length - 1;
      const isLastQuestion = posInList >= total - 1 || Boolean(isLastInRetry);

      const gridHtml = activeIndices.map((n, slotIdx) => {
        const att = attempts[String(n)];
        const itemAtN = getQuestionSync(ws.subMeta.code, n);
        const isGraded =
          ws.mode === 'latihan' &&
          !ws.isMixedTryout &&
          Boolean(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) &&
          !(retryQueue && !ws.checked[n]);
        const isMixedGraded = ws.isMixedTryout && Boolean(ws.checked[n] && ws.evaluations[n]);
        const draftVal = ws.mode === 'tryout'
          ? (ws.examAnswers[n] !== undefined ? ws.examAnswers[n] : (ws.pendingOptions ? ws.pendingOptions[n] : undefined))
          : (ws.pendingOptions && ws.pendingOptions[n] !== undefined
              ? ws.pendingOptions[n]
              : (ws.isMixedTryout && ws.examAnswers[n] !== undefined
                  ? ws.examAnswers[n]
                  : (n === ws.qIndex ? ws.pendingOption : undefined)));
        const hasDraftAnswer = isAnswerReady(itemAtN, draftVal);
        const flagged = Boolean(att && att.flagged);

        // Prioritas warna GO Expert: 1. Sudah dikoreksi (Hijau/Merah) -> 2. Ragu (Amber) -> 3. Sudah dijawab (Hijau Solid) -> 4. Belum (Abu-abu)
        let cls = 'is-unanswered';
        if (isMixedGraded) {
          cls = ws.evaluations[n].isCorrect ? 'is-correct' : 'is-wrong';
        } else if (isGraded) {
          cls = att.isCorrect ? 'is-correct' : 'is-wrong';
        } else if (flagged) {
          cls = 'is-flagged';
        } else if (hasDraftAnswer) {
          cls = 'is-answered-solid';
        }
        const flaggedMark = flagged ? '•' : '';
        return `
          <button type="button" class="qb-num-btn ${cls} ${n === ws.qIndex ? 'is-current' : ''}" data-qb-jump="${n}" title="Soal #${slotIdx + 1}">
            <span>${slotIdx + 1}</span>${flaggedMark ? `<em class="qb-num-flag">${flaggedMark}</em>` : ''}
          </button>
        `;
      }).join('');

      const typeMeta = bank.QUESTION_TYPES[qItem.type] || bank.QUESTION_TYPES.kasus;
      const diffMeta = (bank.DIFFICULTY_LEVELS && bank.DIFFICULTY_LEVELS[qItem.difficulty || ws.subMeta.difficulty]) || { label: 'HOTS Menengah', i18nKey: 'qb.diffMedium', dotCls: 'is-amber', badgeCls: 'badge-amber' };
      const resolvedQType = resolveBankQType(qItem);
      const typeLabel = resolvedQType === 'true_false_table'
        ? `${t('common.trueLabel')} / ${t('common.falseLabel')}`
        : resolvedQType === 'multi_select'
          ? (t('qb.typeKompleks') !== 'qb.typeKompleks' ? t('qb.typeKompleks') : 'Pilihan Ganda Kompleks')
          : (typeMeta.i18nKey ? t(typeMeta.i18nKey) : typeMeta.label);
      const diffLabel = diffMeta.i18nKey ? t(diffMeta.i18nKey) : diffMeta.label;
      const pendingAns = ws.pendingOption;
      const canCheck = isAnswerReady(qItem, pendingAns);
      const evalObj = ws.evaluations[ws.qIndex] || (revealed ? evaluateAns(qItem, pendingAns) : null);
      const isOkNow = Boolean(evalObj ? evalObj.isCorrect : (Number(pendingAns) === Number(qItem.correctIndex)));
      const answeredCountNow = ws.mode === 'tryout'
        ? activeIndices.filter((n) => isAnswerReady(getQuestionSync(ws.subMeta.code, n), ws.examAnswers[n])).length
        : activeIndices.filter((n) => {
            const a = attempts[String(n)];
            if (a && a.selected !== null && a.selected !== undefined && Number(a.selected) >= 0) return true;
            const draftVal = ws.pendingOptions && ws.pendingOptions[n] !== undefined
              ? ws.pendingOptions[n]
              : (n === ws.qIndex ? ws.pendingOption : undefined);
            return isAnswerReady(getQuestionSync(ws.subMeta.code, n), draftVal);
          }).length;

      if (!ws.showOriginalIds) ws.showOriginalIds = new Set();
      const curLang = getCurLang();
      const wsOrigKey = `${ws.subMeta.code}:${ws.qIndex}`;
      const wsIsOrig = ws.showOriginalIds.has(wsOrigKey);
      const dispQ = getTranslatedQuestion(qItem, wsIsOrig) || qItem;
      const normQ = qSchema
        ? qSchema.normalizeQuestion(dispQ, { grade: ws.subMeta.grade || getMyGrade() })
        : dispQ;
      const isMatrixQ = resolvedQType === 'true_false_table' || (normQ && normQ.questionType === 'matrix_tf');
      const isMultiQ = !isMatrixQ && (resolvedQType === 'multi_select' || (normQ && normQ.questionType === 'multi_select'));

      const mediaHtml = qRenderer && typeof qRenderer.renderQuestionMedia === 'function'
        ? qRenderer.renderQuestionMedia((normQ && normQ.media) || dispQ.stimulus_media)
        : (mediaRenderer ? mediaRenderer.renderMediaList(dispQ.stimulus_media) : '');
      const starsHtml = qRenderer && typeof qRenderer.renderDifficultyStars === 'function'
        ? qRenderer.renderDifficultyStars((normQ && normQ.difficulty) || 3)
        : `<span class="badge ${diffMeta.badgeCls}"><i class="diff-dot ${diffMeta.dotCls || 'is-amber'}"></i><span>${u.esc(diffLabel)}</span></span>`;
      const srcBadgeHtml = qRenderer && typeof qRenderer.renderSourceBadge === 'function'
        ? qRenderer.renderSourceBadge(normQ || dispQ)
        : '';
      const mediaBadgesHtml = interactionPanel ? interactionPanel.renderMediaBadges(dispQ, 4) : '';
      const sourceBarHtml = interactionPanel ? interactionPanel.renderSourceAttribution(dispQ) : '';

      let interactionHtml = '';
      if (isMultiQ && interactionPanel) {
        interactionHtml = interactionPanel.renderInteractionPanel({
          qItem: dispQ,
          answer: pendingAns,
          checked: revealed,
          evaluation: evalObj,
          mode: ws.mode,
        });
      } else if (isMatrixQ && qRenderer && typeof qRenderer.renderMatrixTrueFalse === 'function') {
        interactionHtml = qRenderer.renderMatrixTrueFalse(normQ || dispQ, {
          mode: revealed ? 'review' : 'attempt',
          selections: Array.isArray(pendingAns) ? pendingAns : [],
          evaluation: evalObj,
          pickAttrPrefix: 'qb',
          showConfirm: false,
        });
      } else if (qRenderer && typeof qRenderer.renderPgOptions === 'function') {
        interactionHtml = qRenderer.renderPgOptions(normQ || dispQ, {
          mode: revealed ? 'review' : 'attempt',
          selectedIndex: pendingAns,
          pickAttr: 'data-qb-pick',
        });
      } else if (interactionPanel) {
        interactionHtml = interactionPanel.renderInteractionPanel({
          qItem: dispQ,
          answer: pendingAns,
          checked: revealed,
          evaluation: evalObj,
          mode: ws.mode,
        });
      }

      if (!ws.latihanSolExpanded) ws.latihanSolExpanded = new Set();
      const wsSolOpen = revealed && !ws.latihanSolExpanded.has(`hide:${ws.qIndex}`);

      const questionHtml = `
          <div class="qb-question-card card"${wsIsOrig ? ' data-no-translate="true"' : ''}>
            ${retryQueue ? `
              <div class="qb-retry-banner mb-3 inline-flex items-center gap-2">
                <i data-lucide="repeat" class="ic-xs"></i>
                <span><b>${u.esc(t('qb.retryWrong'))}</b> · ${Math.max(1, retryPos + 1)} / ${retryQueue.length}</span>
              </div>
            ` : ''}

            <!-- Header GO Expert: Bintang Kesulitan + Badge Sumber + No X/Y + Checkbox Ragu -->
            <div class="qr-go-head mb-3">
              <div class="qr-go-head-left">
                ${starsHtml}
                ${srcBadgeHtml}
                <span class="qr-num-pill">No ${displayPos}/${total}</span>
                <span class="badge ${typeMeta.badgeCls}"><i data-lucide="${typeMeta.icon || 'bar-chart-2'}" class="ic-xs"></i><span>${u.esc(typeLabel)}</span></span>
                ${mediaBadgesHtml}
              </div>
              <div class="qr-go-head-right">
                ${curLang !== 'id' ? `<span class="badge badge-slate learn-tr-pill" data-qb-tr-pill data-no-translate="true" ${dispQ._translating && !wsIsOrig ? '' : 'hidden'}><i data-lucide="loader-2" class="ic-xs learn-tr-spin"></i><span>${u.esc(t('common.translating'))}</span></span><button type="button" class="btn btn-xs ${wsIsOrig ? 'btn-amber' : 'btn-white'}" data-qb-toggle-orig="${u.esc(wsOrigKey)}"><i data-lucide="languages" class="ic-xs"></i><span>${u.esc(wsIsOrig ? t('common.translatedView') : t('common.originalId'))}</span></button>` : ''}
                <button type="button" class="qr-ragu-check ${isFlagged ? 'is-checked' : ''}" data-qb-flag role="checkbox" aria-checked="${isFlagged ? 'true' : 'false'}">
                  <span class="qr-ragu-box" aria-hidden="true">${isFlagged ? '✓' : ''}</span>
                  <span>${u.esc(t('common.flagUnsure'))}</span>
                </button>
              </div>
            </div>

            <!-- Teks Soal + Media Visual Tepat di Bawah Teks Soal -->
            <div class="qb-stem"${trAttr(qItem.prompt || qItem.stem || qItem.question_text || qItem.q || '', { mode: 'lines', showOriginal: wsIsOrig })}>${formatRichText((normQ && normQ.prompt) || dispQ.stem || qItem.stem)}</div>

            ${mediaHtml}

            <!-- BARIS ATRIBUSI SUMBER -->
            ${sourceBarHtml}

            ${interactionHtml}

            ${revealed && qRenderer && typeof qRenderer.renderSolutionToggleBlock === 'function' ? `
              <div class="mt-3">
                <div class="qb-ws-verdict ${isOkNow ? 'is-ok' : 'is-err'} mb-2">
                  <strong>${u.esc(isOkNow
                    ? `✓ ${t('qb.correct')} (+15 XP)`
                    : (isMatrixQ && evalObj && evalObj.summary
                        ? `✕ ${lc(evalObj.summary)}`
                        : isMultiQ
                          ? `✕ ${t('qb.wrong')} — ${t('common.answerKeyLabel')}: ${((qItem.correctIndices || qItem.correctAnswers || []).map((i) => LETTERS[Number(i)] || String(Number(i) + 1)).join(', ')) || '-'}`
                          : `✕ ${t('qb.wrong')} — ${t('common.answerKeyLabel')}: ${LETTERS[qItem.correctIndex] || '-'}`))}</strong>
                </div>
                ${qRenderer.renderSolutionToggleBlock(normQ || dispQ, {
                  expanded: wsSolOpen,
                  toggleAttr: 'data-qb-toggle-ws-sol',
                  toggleValue: String(ws.qIndex),
                  extraActionsHtml: `<button type="button" class="btn btn-indigo btn-xs" data-qb-ask-tutor><i data-lucide="bot" class="ic-xs"></i><span>${u.esc(t('qb.askTutor'))}</span></button>`,
                })}
              </div>
            ` : ''}

            <div class="qb-nav-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-qb-prev ${posInList <= 0 && (!retryQueue || retryPos <= 0) ? 'disabled' : ''}>${u.esc(t('qb.prevQuestion'))}</button>
              <div class="flex gap-2 flex-wrap">
                ${ws.mode === 'latihan' ? `
                  <button type="button" class="btn btn-indigo btn-sm" data-qb-check ${!canCheck || revealed ? 'disabled' : ''}>
                    <i data-lucide="check-circle-2" class="ic-xs"></i><span>${u.esc(t('qb.checkAnswer'))}</span>
                  </button>
                ` : !isLastQuestion ? `
                  <button type="button" class="btn btn-indigo btn-sm" data-qb-submit-exam>
                    <i data-lucide="flag" class="ic-xs"></i><span>${u.esc(t('common.submitExam'))}</span>
                  </button>
                ` : ''}

                ${isLastQuestion ? `
                  <button type="button" class="btn btn-primary btn-sm qb-btn-finish-3d" data-qb-finish-session>
                    <i data-lucide="flag" class="ic-xs"></i><span>${u.esc(t('qb.finishAndView'))}</span>
                  </button>
                ` : `
                  <button type="button" class="btn btn-secondary btn-sm" data-qb-next>${u.esc(t('qb.nextQuestion'))}</button>
                `}
              </div>
            </div>
          </div>
        `;

      bodyEl.innerHTML = `
        <div class="qb-ws-layout">
          <div class="qb-ws-main">${questionHtml}</div>
          <aside class="qb-ws-grid-card card">
            <div class="flex items-center justify-between mb-2">
              <strong class="t-sm c-ink">${u.esc(t('common.numberNav'))} (1–${total})</strong>
              <span class="t-xs fw-8 c-muted tabular">${u.esc(t('qb.doneCount', { done: answeredCountNow, total }))}</span>
            </div>
            <div class="qb-num-grid">${gridHtml}</div>
            <div class="qb-legend">
              <span><i class="dot ok"></i>Sudah Dijawab / ${u.esc(t('qb.correct'))}</span>
              <span><i class="dot err"></i>${u.esc(t('qb.wrong'))}</span>
              <span><i class="dot flag"></i>${u.esc(t('common.flagUnsure'))}</span>
              <span><i class="dot idle"></i>${u.esc(t('qb.unanswered'))}</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm qb-finish-sidebar-btn qb-btn-finish-3d" data-qb-finish-sidebar>
              <i data-lucide="flag" class="ic-xs"></i><span>${u.esc(t('qb.endAndView'))}</span>
            </button>
            ${!ws.isMixedTryout && (answeredCountNow > 0 || (ws.pendingOptions && Object.keys(ws.pendingOptions).length > 0)) ? `
              <button type="button" class="btn btn-white btn-xs qb-reset-pkg-btn" data-qb-reset-package>
                <i data-lucide="rotate-ccw" class="ic-xs"></i><span>Ulangi Paket dari Awal</span>
              </button>
            ` : ''}
          </aside>
        </div>
      `;

      bindWorkspaceEvents(bodyEl);
      u.icons(bodyEl);
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(bodyEl);
      }

      // Prioritaskan terjemahan soal aktif (N) secara in-place + prefetch diam-diam soal berikutnya (N+1)
      if (curLang !== 'id' && !wsIsOrig && EK.contentTranslator && typeof EK.contentTranslator.translateQuestionOnDemand === 'function') {
        const trPill = u.$('[data-qb-tr-pill]', bodyEl);
        const curQIdx = ws.qIndex;
        const curSubCode = ws.subMeta.code;
        const nextIdx = retryQueue
          ? (retryPos >= 0 && retryPos < retryQueue.length - 1 ? retryQueue[retryPos + 1] : null)
          : (posInList >= 0 && posInList < activeIndices.length - 1 ? activeIndices[posInList + 1] : null);
        const nextRawQ = nextIdx !== null ? getQuestionSync(curSubCode, nextIdx) : null;

        EK.contentTranslator.translateQuestionOnDemand(qItem, bodyEl, {
          lang: curLang,
          scopeId: 'qb-active',
          onStatus: (stObj) => {
            if (destroyed || !trPill || !trPill.isConnected) return;
            trPill.hidden = !(stObj && stObj.translating);
          },
        }).then((res) => {
          if (destroyed || !uiState.ws || uiState.ws.qIndex !== curQIdx || uiState.ws.subMeta.code !== curSubCode) return;
          if (res && res.aborted) return;
          // Prefetch diam-diam 1 soal berikutnya (N+1) dengan pembatalan & deduplikasi otomatis
          if (nextRawQ && getCurLang() === curLang && typeof EK.contentTranslator.prefetchQuestion === 'function') {
            EK.contentTranslator.prefetchQuestion(nextRawQ, { lang: curLang, scopeId: 'qb-next' }).catch(() => {});
          }
        }).catch(() => {
          if (trPill && trPill.isConnected) trPill.hidden = true;
        });
      }
    }

    function renderWorkspaceShell() {
      const ws = uiState.ws;
      const isTryout = ws.mode === 'tryout';
      return `
        <div class="qb-workspace">
          <div class="qb-ws-topbar card card-pad-sm">
            <button type="button" class="btn btn-secondary btn-sm" data-qb-back-list>${u.esc(t('qb.backToPackages'))}</button>
            <div class="min-w-0 flex-1">
              <div class="t-xs fw-9 c-indigo" data-no-translate="true" dir="ltr">(${u.esc(formatDisplayCode(ws.subMeta.code))}) · ${u.esc(formatDisplayCode(ws.subMeta.packageCode))}</div>
              <h2 class="t-md fw-9 c-ink truncate">${u.esc(lc(ws.subMeta.title, `qb:sub:${ws.subMeta.code}`))}</h2>
            </div>
            <div class="qb-mode-switch" role="group" aria-label="Mode Pengerjaan">
              <button type="button" class="${!isTryout ? 'active' : ''}" data-qb-switch-mode="latihan">${u.esc(t('qb.practiceMode'))}</button>
              <button type="button" class="${isTryout ? 'active' : ''}" data-qb-switch-mode="tryout">${u.esc(t('qb.tryoutMode'))}</button>
            </div>
            ${isTryout && !ws.sessionFinished ? `
              <div class="qb-timer-pill inline-flex items-center gap-1" id="qbTimerPill" data-no-translate="true" dir="ltr"><i data-lucide="timer" class="ic-xs"></i><b id="qbTimerValue" data-no-translate="true">${formatTimer(ws.secondsLeft)}</b></div>
            ` : ''}
          </div>
          <div id="qbWorkspaceMount" class="mt-3"></div>
        </div>
      `;
    }

    function bindWorkspaceEvents(mount) {
      u.$$('[data-qb-jump]', mount).forEach((b) =>
        b.addEventListener('click', () => {
          const ws = uiState.ws;
          if (!ws) return;
          const target = Number(b.getAttribute('data-qb-jump'));
          if (!Number.isInteger(target) || target < 1) return;
          const allowed = Array.isArray(ws.questionIndices) && ws.questionIndices.length ? ws.questionIndices : null;
          if (allowed && !allowed.includes(target)) return;
          ws.qIndex = target;
          saveSubchapterDraft();
          saveActiveTryout();
          syncPendingOptionFromAttempt();
          loadCurrentQuestion();
        })
      );
      u.$('[data-qb-reset-package]', mount)?.addEventListener('click', requestResetPackageProgress);
      u.$('[data-qb-retry-load]', mount)?.addEventListener('click', loadCurrentQuestion);
      bindOrigToggles(mount);
      u.$('[data-qb-flag]', mount)?.addEventListener('click', () => {
        if (!uiState.ws || !uiState.ws.subMeta) return;
        store.toggleQuestionFlag(uiState.ws.subMeta.code, uiState.ws.qIndex);
        renderWorkspaceBody();
      });
      u.$$('[data-qb-zoom-src]', mount).forEach((b) =>
        b.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          if (mediaRenderer && typeof mediaRenderer.openImageLightbox === 'function') {
            mediaRenderer.openImageLightbox(
              b.getAttribute('data-qb-zoom-src') || '',
              b.getAttribute('data-qb-zoom-caption') || ''
            );
          }
        })
      );
      u.$$('[data-qb-pick]', mount).forEach((b) =>
        b.addEventListener('click', () => {
          const ws = uiState.ws;
          if (!ws || ws.sessionFinished) return;
          if (ws.mode === 'latihan' && ws.checked[ws.qIndex]) return;
          const picked = Number(b.getAttribute('data-qb-pick'));
          if (!Number.isInteger(picked) || picked < 0) return;
          const cur = ws.pendingOption;
          const isSame =
            cur !== null &&
            cur !== undefined &&
            cur !== '' &&
            !Array.isArray(cur) &&
            typeof cur !== 'object' &&
            typeof cur !== 'boolean' &&
            Number(cur) === picked;
          if (!ws.pendingOptions) ws.pendingOptions = {};
          if (isSame) {
            ws.pendingOption = null;
            delete ws.pendingOptions[ws.qIndex];
            if (ws.mode === 'tryout' || ws.isMixedTryout) {
              delete ws.examAnswers[ws.qIndex];
              saveActiveTryout();
            }
          } else {
            ws.pendingOption = picked;
            ws.pendingOptions[ws.qIndex] = picked;
            if (ws.mode === 'tryout' || ws.isMixedTryout) {
              ws.examAnswers[ws.qIndex] = picked;
              saveActiveTryout();
            }
          }
          saveSubchapterDraft();
          renderWorkspaceBody();
        })
      );
      u.$$('[data-qb-tf-row]', mount).forEach((b) =>
        b.addEventListener('click', () => {
          const ws = uiState.ws;
          if (!ws || ws.sessionFinished) return;
          if (ws.mode === 'latihan' && ws.checked[ws.qIndex]) return;
          const qItem = getQuestionSync(ws.subMeta.code, ws.qIndex);
          if (!qItem || !Array.isArray(qItem.statements)) return;
          const rowIdx = Number(b.getAttribute('data-qb-tf-row'));
          if (!Number.isInteger(rowIdx) || rowIdx < 0 || rowIdx >= qItem.statements.length) return;
          const val = b.getAttribute('data-qb-tf-val') === 'true';
          const prevArr = Array.isArray(ws.pendingOption) ? ws.pendingOption.slice() : new Array(qItem.statements.length).fill(null);
          while (prevArr.length < qItem.statements.length) prevArr.push(null);
          prevArr[rowIdx] = prevArr[rowIdx] === val ? null : val;
          const hasAnyRow = prevArr.some((v) => typeof v === 'boolean');
          if (!ws.pendingOptions) ws.pendingOptions = {};
          if (!hasAnyRow) {
            ws.pendingOption = null;
            delete ws.pendingOptions[ws.qIndex];
            if (ws.mode === 'tryout' || ws.isMixedTryout) {
              delete ws.examAnswers[ws.qIndex];
              saveActiveTryout();
            }
          } else {
            ws.pendingOption = prevArr;
            ws.pendingOptions[ws.qIndex] = prevArr.slice();
            if (ws.mode === 'tryout' || ws.isMixedTryout) {
              ws.examAnswers[ws.qIndex] = prevArr.slice();
              saveActiveTryout();
            }
          }
          saveSubchapterDraft();
          renderWorkspaceBody();
        })
      );
      u.$$('[data-qb-multi]', mount).forEach((b) =>
        b.addEventListener('click', () => {
          const ws = uiState.ws;
          if (!ws || ws.sessionFinished) return;
          if (ws.mode === 'latihan' && ws.checked[ws.qIndex]) return;
          const oi = Number(b.getAttribute('data-qb-multi'));
          if (!Number.isInteger(oi) || oi < 0) return;
          const set = new Set(
            (Array.isArray(ws.pendingOption) ? ws.pendingOption : [])
              .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
              .map(Number)
              .filter((n) => Number.isInteger(n) && n >= 0)
          );
          if (set.has(oi)) set.delete(oi);
          else set.add(oi);
          const nextArr = Array.from(set).sort((a, b2) => a - b2);
          ws.pendingOption = nextArr.length > 0 ? nextArr : null;
          if (!ws.pendingOptions) ws.pendingOptions = {};
          if (nextArr.length > 0) {
            ws.pendingOptions[ws.qIndex] = nextArr.slice();
          } else {
            delete ws.pendingOptions[ws.qIndex];
          }
          if (ws.mode === 'tryout' || ws.isMixedTryout) {
            if (nextArr.length > 0) ws.examAnswers[ws.qIndex] = nextArr.slice();
            else delete ws.examAnswers[ws.qIndex];
            saveActiveTryout();
          }
          saveSubchapterDraft();
          renderWorkspaceBody();
        })
      );
      u.$('[data-qb-check]', mount)?.addEventListener('click', () => {
        const ws = uiState.ws;
        if (!ws || !ws.subMeta) return;
        const qItem = getQuestionSync(ws.subMeta.code, ws.qIndex);
        if (!qItem || !isAnswerReady(qItem, ws.pendingOption)) return;
        const ev = evaluateAns(qItem, ws.pendingOption);
        if (!ev.isValid) return;
        ws.checked[ws.qIndex] = true;
        ws.evaluations[ws.qIndex] = ev;
        if (ws.pendingOptions) delete ws.pendingOptions[ws.qIndex];
        let rec = null;
        if (ws.isMixedTryout) {
          ws.examAnswers[ws.qIndex] = ev.answerPayload;
          if (qItem._origSubCode && qItem._origQIdx) {
            rec = store.recordQuestionAttempt({
              subchapterCode: qItem._origSubCode,
              questionIndex: qItem._origQIdx,
              selectedOption: ev.selectedOption,
              answerPayload: ev.answerPayload,
              isCorrect: ev.isCorrect,
              mode: 'latihan',
              anchor: u.$('[data-qb-check]', mount),
            });
          }
        } else {
          rec = store.recordQuestionAttempt({
            subchapterCode: ws.subMeta.code,
            questionIndex: ws.qIndex,
            selectedOption: ev.selectedOption,
            answerPayload: ev.answerPayload,
            isCorrect: ev.isCorrect,
            mode: 'latihan',
            anchor: u.$('[data-qb-check]', mount),
          });
        }
        saveSubchapterDraft();
        if (rec && rec.xpGain > 0) {
          ws.sessionXpEarned = (Number(ws.sessionXpEarned) || 0) + rec.xpGain;
        }
        if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
          EK.onboarding.completeMission('hots');
        }
        if (EK.audio) {
          if (ev.isCorrect) EK.audio.correct();
          else EK.audio.wrong();
        }
        renderWorkspaceBody();
      });
      u.$('[data-qb-submit-exam]', mount)?.addEventListener('click', (e) => requestFinishSession(e.currentTarget));
      u.$('[data-qb-finish-session]', mount)?.addEventListener('click', (e) => requestFinishSession(e.currentTarget));
      u.$('[data-qb-finish-sidebar]', mount)?.addEventListener('click', (e) => requestFinishSession(e.currentTarget));
      u.$('[data-qb-ask-tutor]', mount)?.addEventListener('click', () => {
        if (!uiState.ws || !uiState.ws.subMeta) return;
        const qItem = getQuestionSync(uiState.ws.subMeta.code, uiState.ws.qIndex);
        if (qItem) sendQuestionToTutor(qItem, uiState.ws.pendingOption);
      });
      u.$('[data-qb-toggle-ws-sol]', mount)?.addEventListener('click', () => {
        if (!uiState.ws) return;
        if (!uiState.ws.latihanSolExpanded) uiState.ws.latihanSolExpanded = new Set();
        const hideKey = `hide:${uiState.ws.qIndex}`;
        if (uiState.ws.latihanSolExpanded.has(hideKey)) uiState.ws.latihanSolExpanded.delete(hideKey);
        else uiState.ws.latihanSolExpanded.add(hideKey);
        renderWorkspaceBody();
      });
      u.$('[data-qb-prev]', mount)?.addEventListener('click', () => {
        const ws = uiState.ws;
        if (!ws || !ws.subMeta) return;
        const list = Array.isArray(ws.retryWrongQueue) && ws.retryWrongQueue.length
          ? ws.retryWrongQueue
          : (Array.isArray(ws.questionIndices) && ws.questionIndices.length ? ws.questionIndices : null);
        if (list) {
          const pos = list.indexOf(ws.qIndex);
          if (pos > 0) {
            ws.qIndex = list[pos - 1];
            saveSubchapterDraft();
            saveActiveTryout();
            syncPendingOptionFromAttempt();
            loadCurrentQuestion();
          } else if (pos < 0 && list.length > 0) {
            ws.qIndex = list[0];
            saveSubchapterDraft();
            saveActiveTryout();
            syncPendingOptionFromAttempt();
            loadCurrentQuestion();
          }
          return;
        }
        if (ws.qIndex > 1) {
          ws.qIndex -= 1;
          saveSubchapterDraft();
          saveActiveTryout();
          syncPendingOptionFromAttempt();
          loadCurrentQuestion();
        }
      });
      u.$('[data-qb-next]', mount)?.addEventListener('click', () => {
        const ws = uiState.ws;
        if (!ws || !ws.subMeta) return;
        const list = Array.isArray(ws.retryWrongQueue) && ws.retryWrongQueue.length
          ? ws.retryWrongQueue
          : (Array.isArray(ws.questionIndices) && ws.questionIndices.length ? ws.questionIndices : null);
        if (list) {
          const pos = list.indexOf(ws.qIndex);
          if (pos >= 0 && pos < list.length - 1) {
            ws.qIndex = list[pos + 1];
            saveSubchapterDraft();
            saveActiveTryout();
            syncPendingOptionFromAttempt();
            loadCurrentQuestion();
          } else if (pos < 0 && list.length > 0) {
            ws.qIndex = list[0];
            saveSubchapterDraft();
            saveActiveTryout();
            syncPendingOptionFromAttempt();
            loadCurrentQuestion();
          }
          return;
        }
        if (ws.qIndex < ws.subMeta.questionCount) {
          ws.qIndex += 1;
          saveSubchapterDraft();
          saveActiveTryout();
          syncPendingOptionFromAttempt();
          loadCurrentQuestion();
        }
      });
    }

    function bindOrigToggles(mount) {
      u.$$('[data-qb-toggle-orig]', mount).forEach((btn) =>
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const ws = uiState.ws;
          if (!ws) return;
          if (!ws.showOriginalIds) ws.showOriginalIds = new Set();
          const key = btn.getAttribute('data-qb-toggle-orig');
          if (ws.showOriginalIds.has(key)) ws.showOriginalIds.delete(key);
          else ws.showOriginalIds.add(key);
          renderWorkspaceBody();
        })
      );
    }

    function bindWorkspaceReportEvents(mount) {
      bindOrigToggles(mount);
      u.$$('[data-qb-rev-filter]', mount).forEach((btn) =>
        btn.addEventListener('click', () => {
          uiState.ws.reviewFilter = btn.getAttribute('data-qb-rev-filter') || 'all';
          renderWorkspaceBody();
        })
      );
      u.$$('[data-qb-rev-jump]', mount).forEach((btn) =>
        btn.addEventListener('click', () => {
          const num = Number(btn.getAttribute('data-qb-rev-jump'));
          if (!num) return;
          let targetEl = u.$(`#qbRevCard-${num}`, mount);
          if (!targetEl && uiState.ws.reviewFilter !== 'all') {
            uiState.ws.reviewFilter = 'all';
            renderWorkspaceBody();
            targetEl = u.$(`#qbRevCard-${num}`, root);
          }
          if (targetEl && typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        })
      );
      u.$('[data-qb-rev-toggle-all-sol]', mount)?.addEventListener('click', (e) => {
        const action = e.currentTarget.getAttribute('data-qb-rev-toggle-all-sol');
        if (!uiState.ws.expandedExps) uiState.ws.expandedExps = new Set();
        if (action === 'close') {
          uiState.ws.expandedExps.clear();
        } else {
          const ws = uiState.ws;
          const attempts = ws.isMixedTryout ? {} : (store.getQuestionAttempts()[ws.subMeta.code] || {});
          const indices = ws.isMixedTryout
            ? (ws.questionIndices || [])
            : Array.from({ length: Number(ws.resultSummary?.totalQuestions || ws.subMeta.questionCount) || 0 }, (_, i) => i + 1);
          indices.forEach((n) => {
            const att = attempts[String(n)];
            const hasAns = ws.isMixedTryout
              ? isAnswerReady(getQuestionSync(ws.subMeta.code, n), ws.examAnswers[n])
              : Boolean((att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) || (ws.mode === 'tryout' && isAnswerReady(getQuestionSync(ws.subMeta.code, n), ws.examAnswers[n])));
            if (hasAns) ws.expandedExps.add(n);
          });
        }
        renderWorkspaceBody();
      });
      u.$$('[data-qb-work-question]', mount).forEach((btn) =>
        btn.addEventListener('click', () => {
          const ws = uiState.ws;
          if (!ws) return;
          const num = Number(btn.getAttribute('data-qb-work-question')) || 1;
          if (ws.isMixedTryout) {
            ws.sessionFinished = false;
            ws.examSubmitted = false;
            ws.mode = 'latihan';
            ws.qIndex = num;
            syncPendingOptionFromAttempt();
            render();
            return;
          }
          openSubchapterWorkspace(ws.subMeta.code, {
            mode: 'latihan',
            startIndex: num,
          });
        })
      );
      u.$('[data-qb-reset-package]', mount)?.addEventListener('click', requestResetPackageProgress);
      u.$$('[data-qb-toggle-exp]', mount).forEach((btn) =>
        btn.addEventListener('click', () => {
          const num = Number(btn.getAttribute('data-qb-toggle-exp'));
          if (!uiState.ws.expandedExps) uiState.ws.expandedExps = new Set();
          if (uiState.ws.expandedExps.has(num)) uiState.ws.expandedExps.delete(num);
          else uiState.ws.expandedExps.add(num);
          renderWorkspaceBody();
        })
      );
      u.$('[data-qb-retry-wrong]', mount)?.addEventListener('click', () => {
        const ws = uiState.ws;
        if (!ws) return;
        const attempts = store.getQuestionAttempts()[ws.subMeta.code] || {};
        const total = ws.subMeta.questionCount;
        const wrongNums = [];
        for (let i = 1; i <= total; i += 1) {
          const att = attempts[String(i)];
          if (att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0 && !att.isCorrect) {
            wrongNums.push(i);
          }
        }
        openSubchapterWorkspace(ws.subMeta.code, {
          mode: 'latihan',
          retryWrongQueue: wrongNums.length ? wrongNums : null,
          startIndex: wrongNums[0] || 1,
        });
      });
      u.$('[data-qb-restart-sub]', mount)?.addEventListener('click', () => {
        if (!uiState.ws) return;
        openSubchapterWorkspace(uiState.ws.subMeta.code, { mode: uiState.ws.mode || 'latihan', startIndex: 1 });
      });
      u.$('[data-qb-next-sub]', mount)?.addEventListener('click', (e) => {
        const nextCode = e.currentTarget.getAttribute('data-qb-next-sub');
        if (nextCode) openSubchapterWorkspace(nextCode, { mode: 'latihan', startIndex: 1 });
      });
      u.$('[data-qb-back-list]', mount)?.addEventListener('click', () => {
        stopTimer();
        uiState.screen = 'list';
        uiState.ws = null;
        render();
      });
      u.$$('[data-qb-tutor-idx]', mount).forEach((btn) =>
        btn.addEventListener('click', () => {
          const num = Number(btn.getAttribute('data-qb-tutor-idx'));
          const qItem = getQuestionSync(uiState.ws.subMeta.code, num);
          const attempts = store.getQuestionAttempts()[uiState.ws.subMeta.code] || {};
          const att = attempts[String(num)];
          const chosen = uiState.ws.isMixedTryout
            ? uiState.ws.examAnswers[num]
            : (att && att.answerPayload !== undefined && att.answerPayload !== null
                ? att.answerPayload
                : (att && att.selected !== null && att.selected !== undefined ? Number(att.selected) : uiState.ws.examAnswers[num]));
          if (qItem) sendQuestionToTutor(qItem, chosen);
        })
      );
    }

    function renderTryoutModal() {
      if (!uiState.tryoutPickerOpen) return '';
      const myGrade = getMyGrade();
      const allSubs = [];
      getAllowedPackages(myGrade).forEach((p) => p.chapters.forEach((c) => c.subchapters.forEach((sc) => allSubs.push(sc))));
      return `
        <div class="qb-modal-inline card mb-4">
          <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div>
              <strong class="t-md c-ink">${u.esc(t('qb.mixedTryoutTitle', { grade: myGrade }))}</strong>
              <p class="t-xs fw-7 c-muted">${u.esc(t('qb.hubTryoutDesc'))}</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-primary btn-sm" data-qb-start-mixed-tryout="15">
                <i data-lucide="timer" class="ic-xs"></i><span>${u.esc(t('qb.mixedTryoutBtn'))}</span>
              </button>
              <button type="button" class="btn btn-xs btn-secondary" data-qb-close-tryout>${u.esc(t('common.close'))}</button>
            </div>
          </div>
          <div class="qb-tryout-grid">
            ${allSubs.slice(0, 12).map((sc) => `
              <button type="button" class="qb-try-pick" data-qb-start-tryout="${u.esc(sc.code)}">
                <b>(${u.esc(formatDisplayCode(sc.code))}) · ${sc.questionCount} Soal</b>
                <span>${u.esc(lc(sc.title, `qb:sub:${sc.code}`))}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    function render() {
      if (destroyed) return;
      const myGrade = getMyGrade();
      const allowedPkgs = getAllowedPackages(myGrade);
      const filterOptions = getGradeFilterOptions(myGrade, allowedPkgs, merger);
      if (!filterOptions.some((o) => o.id === uiState.filter)) {
        uiState.filter = 'all';
      }

      if (uiState.screen === 'osn_workspace') {
        if (!isOsnEligible(myGrade) || !uiState.osnSession) {
          uiState.osnSession = null;
          uiState.screen = 'list';
        } else {
          root.innerHTML = renderOsnWorkspace(myGrade);
          bindOsnWorkspaceEvents();
          u.icons(root);
          return;
        }
      }

      if (uiState.screen === 'workspace' && uiState.ws) {
        root.innerHTML = renderWorkspaceShell();
        u.$('[data-qb-back-list]', root)?.addEventListener('click', () => {
          saveSubchapterDraft();
          if (uiState.ws && uiState.ws.mode === 'tryout' && !uiState.ws.sessionFinished) {
            saveActiveTryout();
          }
          stopTimer();
          uiState.screen = 'list';
          uiState.ws = null;
          render();
        });
        u.$$('[data-qb-switch-mode]', root).forEach((b) =>
          b.addEventListener('click', () => {
            const nextMode = b.getAttribute('data-qb-switch-mode');
            if (!uiState.ws || (uiState.ws.mode === nextMode && !uiState.ws.sessionFinished)) return;
            if (uiState.ws.isMixedTryout) {
              uiState.ws.sessionFinished = false;
              uiState.ws.mode = nextMode;
              if (nextMode === 'latihan') {
                stopTimer();
              } else {
                startTryoutCountdown();
              }
              syncPendingOptionFromAttempt();
              render();
              return;
            }
            saveSubchapterDraft();
            openSubchapterWorkspace(uiState.ws.subMeta.code, {
              mode: nextMode,
              startIndex: uiState.ws.sessionFinished ? 1 : uiState.ws.qIndex,
            });
          })
        );
        u.icons(root);
        renderWorkspaceBody();
        return;
      }

      const g = computeGlobalStats();
      const gradeBadgeLabel = t(`qb.gradeBadge${myGrade}`);
      const dynamicPageTitle = Number(myGrade) === 12
        ? 'Bank Soal HOTS & TKA Ekonomi'
        : 'Bank Soal HOTS & OSN Ekonomi';
      const topbarTitleEl = typeof document !== 'undefined' && document.getElementById ? document.getElementById('pageTitle') : null;
      if (topbarTitleEl) topbarTitleEl.textContent = dynamicPageTitle;
      root.innerHTML = `
        <div class="qb-page view-enter">
          <!-- Header & Dropdown Filter Paket Khusus Kelas Aktif -->
          <div class="qb-topbar-card card card-pad-sm">
            <div class="min-w-0 flex-1">
              <div class="qb-hero-badges flex items-center gap-2 flex-wrap">
                <span class="badge badge-emerald">${u.esc(gradeBadgeLabel)}</span>
                <span class="badge badge-slate tabular" data-qb-attempted-pill>${u.esc(t('qb.attemptedStat', { done: g.attempted, total: g.total }))}</span>
                <span class="badge t-indigo tabular" data-qb-unified-mastery>${u.esc(t('qb.masteryStat', { pct: g.masteryPct }))} · ${g.attempted > 0 ? u.esc(t('qb.accuracyStat', { acc: g.acc })) : u.esc(t('qb.correctStat', { done: g.correct, total: g.total }))}</span>
              </div>
              <h1 class="qb-page-title mt-2" data-qb-dynamic-title="true">${u.esc(dynamicPageTitle)}</h1>
              <p class="t-sm fw-6 c-muted">${u.esc(t('qb.heroSubtitle', { grade: myGrade }))}</p>
            </div>
            <div class="qb-filter-box">
              <label for="qbFilterSelect" class="t-xs fw-9 c-muted uppercase">${u.esc(t('qb.filterPackageLabel', { grade: myGrade }))}</label>
              <select id="qbFilterSelect" class="input qb-select">
                ${filterOptions.map((opt) => `<option value="${opt.id}" ${uiState.filter === opt.id ? 'selected' : ''}>${u.esc(opt.label)}</option>`).join('')}
              </select>
            </div>
          </div>

          <!-- Filter Tingkat Kesulitan HOTS (3 Level) -->
          <div class="card card-pad-sm flex items-center justify-between flex-wrap gap-2">
            <span class="t-xs fw-9 c-muted uppercase">${u.esc(t('qb.diffAll'))}:</span>
            <div class="flex items-center flex-wrap gap-2">
              <button type="button" data-qb-diff="all" class="btn ${uiState.difficultyFilter === 'all' ? 'btn-primary' : 'btn-white'} btn-sm">${u.esc(t('qb.diffAll'))}</button>
              <button type="button" data-qb-diff="standar" class="btn ${uiState.difficultyFilter === 'standar' ? 'btn-primary' : 'btn-white'} btn-sm"><i class="diff-dot is-green"></i><span>${u.esc(t('qb.diffStandard'))}</span></button>
              <button type="button" data-qb-diff="menengah" class="btn ${uiState.difficultyFilter === 'menengah' ? 'btn-primary' : 'btn-white'} btn-sm"><i class="diff-dot is-amber"></i><span>${u.esc(t('qb.diffMedium'))}</span></button>
              <button type="button" data-qb-diff="ekstrem" class="btn ${uiState.difficultyFilter === 'ekstrem' ? 'btn-primary' : 'btn-white'} btn-sm"><i class="diff-dot is-rose"></i><span>${u.esc(t('qb.diffExtreme'))}</span></button>
            </div>
          </div>

          <!-- Filter Sumber Soal (3 Sumber Terverifikasi) -->
          ${(() => {
            const br = computeScopedSourceBreakdown(myGrade);
            return `
              <div class="card card-pad-sm qb-source-filter-bar flex items-center justify-between flex-wrap gap-2">
                <span class="t-xs fw-9 c-muted uppercase">${u.esc(t('common.source'))}:</span>
                <div class="flex items-center flex-wrap gap-2">
                  <button type="button" data-qb-source="all" class="btn ${uiState.sourceFilter === 'all' ? 'btn-primary' : 'btn-white'} btn-sm">
                    <i data-lucide="layers" class="ic-xs"></i><span>${u.esc(t('qb.sourceAll'))}</span><span class="qb-src-cnt tabular">${br.all}</span>
                  </button>
                  <button type="button" data-qb-source="textbook" class="btn ${uiState.sourceFilter === 'textbook' ? 'btn-primary' : 'btn-white'} btn-sm">
                    <i data-lucide="book-open" class="ic-xs"></i><span>${u.esc(t('qb.sourceTextbook'))}</span><span class="qb-src-cnt tabular">${br.textbook}</span>
                  </button>
                  <button type="button" data-qb-source="internet_archive" class="btn ${uiState.sourceFilter === 'internet_archive' ? 'btn-primary' : 'btn-white'} btn-sm">
                    <i data-lucide="globe" class="ic-xs"></i><span>${u.esc(t('qb.sourceArchive'))}</span><span class="qb-src-cnt tabular">${br.internet_archive}</span>
                  </button>
                  <button type="button" data-qb-source="ai_generated" class="btn ${uiState.sourceFilter === 'ai_generated' ? 'btn-primary' : 'btn-white'} btn-sm">
                    <i data-lucide="sparkles" class="ic-xs"></i><span>${u.esc(t('qb.sourceAi'))}</span><span class="qb-src-cnt tabular">${br.ai_generated}</span>
                  </button>
                </div>
              </div>
            `;
          })()}

          ${renderQuickHub()}
          ${renderTryoutModal()}
          ${uiState.screen === 'recap' ? renderRecapView() : renderPackageAccordion()}
          ${uiState.screen === 'list' ? renderOsnBankCard(myGrade) : ''}
        </div>
      `;

      u.$('#qbFilterSelect', root)?.addEventListener('change', (e) => {
        uiState.filter = e.target.value || 'all';
        if (uiState.screen === 'recap') uiState.screen = 'list';
        render();
      });

      u.$$('[data-qb-diff]', root).forEach((b) =>
        b.addEventListener('click', () => {
          uiState.difficultyFilter = b.getAttribute('data-qb-diff') || 'all';
          if (uiState.screen === 'recap') uiState.screen = 'list';
          render();
        })
      );

      u.$$('[data-qb-source]', root).forEach((b) =>
        b.addEventListener('click', () => {
          uiState.sourceFilter = b.getAttribute('data-qb-source') || 'all';
          if (uiState.screen === 'recap') uiState.screen = 'list';
          render();
        })
      );

      u.$('[data-qb-reset-filters]', root)?.addEventListener('click', () => {
        uiState.filter = 'all';
        uiState.difficultyFilter = 'all';
        uiState.sourceFilter = 'all';
        render();
      });

      u.$$('[data-qb-start-mixed-tryout]', root).forEach((b) =>
        b.addEventListener('click', () => {
          uiState.tryoutPickerOpen = false;
          openMixedTryoutWorkspace({ count: Number(b.getAttribute('data-qb-start-mixed-tryout')) || 15 });
        })
      );

      u.$('[data-qb-hub="drill"]', root)?.addEventListener('click', () => {
        uiState.screen = 'list';
        const gradePkg = getAllowedCodes(myGrade)[0];
        uiState.openPackages.add(gradePkg);
        const pkg = bank.PACKAGE_MAP.get(gradePkg);
        if (pkg && pkg.chapters[0]) uiState.openChapters.add(pkg.chapters[0].code);
        render();
      });

      u.$('[data-qb-hub="tryout"]', root)?.addEventListener('click', () => {
        uiState.screen = 'list';
        uiState.tryoutPickerOpen = !uiState.tryoutPickerOpen;
        render();
      });

      u.$('[data-qb-hub="recap"]', root)?.addEventListener('click', () => {
        uiState.recapPackageCode = null;
        uiState.screen = uiState.screen === 'recap' ? 'list' : 'recap';
        render();
      });

      u.$('[data-qb-close-tryout]', root)?.addEventListener('click', () => {
        uiState.tryoutPickerOpen = false;
        render();
      });

      u.$$('[data-qb-start-tryout]', root).forEach((b) =>
        b.addEventListener('click', () => {
          uiState.tryoutPickerOpen = false;
          openSubchapterWorkspace(b.getAttribute('data-qb-start-tryout'), { mode: 'tryout' });
        })
      );

      u.$$('[data-qb-pkg-recap]', root).forEach((b) =>
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          uiState.recapPackageCode = b.getAttribute('data-qb-pkg-recap');
          uiState.screen = 'recap';
          render();
        })
      );

      u.$$('[data-qb-toggle-pkg]', root).forEach((head) => {
        const toggle = () => {
          const code = head.getAttribute('data-qb-toggle-pkg');
          if (uiState.openPackages.has(code)) uiState.openPackages.delete(code);
          else uiState.openPackages.add(code);
          render();
        };
        head.addEventListener('click', toggle);
        head.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      });

      u.$$('[data-qb-toggle-ch]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-qb-toggle-ch');
          if (uiState.openChapters.has(code)) uiState.openChapters.delete(code);
          else uiState.openChapters.add(code);
          render();
        })
      );

      u.$$('[data-qb-view-sub-result]', root).forEach((btn) =>
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const code = btn.getAttribute('data-qb-view-sub-result');
          if (code) openSubchapterWorkspace(code, { openResult: true });
        })
      );

      u.$$('[data-qb-open-sub]', root).forEach((row) => {
        const openSub = () => {
          openSubchapterWorkspace(row.getAttribute('data-qb-open-sub'), { mode: 'latihan' });
        };
        row.addEventListener('click', (e) => {
          if (e.target && e.target.closest && e.target.closest('[data-qb-view-sub-result]')) return;
          openSub();
        });
        row.addEventListener('keydown', (e) => {
          if (e.target !== row) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSub();
          }
        });
      });

      u.$$('[data-qb-retry-sub]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          openSubchapterWorkspace(btn.getAttribute('data-qb-retry-sub'), {
            mode: 'latihan',
            startIndex: Number(btn.getAttribute('data-qb-retry-idx')) || 1,
          });
        })
      );

      u.$('[data-qb-back-list]', root)?.addEventListener('click', () => {
        uiState.screen = 'list';
        render();
      });

      u.$('[data-qb-recap-all]', root)?.addEventListener('click', () => {
        uiState.recapPackageCode = null;
        render();
      });

      u.$('[data-osn-toggle-card]', root)?.addEventListener('click', () => {
        uiState.osnCardOpen = !uiState.osnCardOpen;
        render();
      });

      u.$$('[data-osn-browse-tab]', root).forEach((b) =>
        b.addEventListener('click', () => {
          const nextTab = b.getAttribute('data-osn-browse-tab') || 'level';
          uiState.osnBrowseTab = nextTab === 'topic' ? 'topic' : 'level';
          render();
        })
      );

      u.$$('[data-osn-start-level]', root).forEach((b) =>
        b.addEventListener('click', () => {
          const lv = b.getAttribute('data-osn-start-level') || 'all';
          const yr = b.getAttribute('data-osn-start-year') || 'all';
          const lbl = b.getAttribute('data-osn-start-label') || '';
          startOsnSession({ level: lv, year: yr, topic: 'all', label: lbl });
        })
      );

      u.$$('[data-osn-start-topic]', root).forEach((b) =>
        b.addEventListener('click', () => {
          const tp = b.getAttribute('data-osn-start-topic') || 'all';
          startOsnSession({ level: 'all', year: 'all', topic: tp, label: tp });
        })
      );

      u.$('[data-osn-reset-all]', root)?.addEventListener('click', () => {
        clearOsnProgress();
        if (u.toast) u.toast('Progres latihan OSN berhasil direset.', { type: 'info' });
        render();
      });

      u.icons(root);
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
      }
      if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
        EK.contentTranslator.translateActiveViewDom(root);
      }
    }

    const unsubSync = EK.crossSync && EK.crossSync.onSyncEvent
      ? EK.crossSync.onSyncEvent((ev) => {
          if (destroyed) return;
          if (ev && (ev.type === 'question_attempts_updated' || ev.type === 'subchapter_results_updated') && uiState.screen !== 'workspace' && uiState.screen !== 'osn_workspace') {
            render();
          }
        })
      : () => {};

    const unsubRes = store.on('subchapterResults', () => {
      if (destroyed) return;
      if (uiState.screen !== 'workspace' && uiState.screen !== 'osn_workspace') render();
    });

    const unsubGrade = store.on('grade', () => {
      if (destroyed) return;
      stopTimer();
      clearSavedTryout();
      uiState.screen = 'list';
      uiState.ws = null;
      uiState.osnSession = null;
      uiState.osnCardOpen = false;
      uiState.osnBrowseTab = 'level';
      uiState.filter = 'all';
      uiState.sourceFilter = 'all';
      uiState.recapPackageCode = null;
      uiState.openPackages = new Set([getAllowedCodes()[0]]);
      uiState.openChapters = new Set();
      render();
    });

    const unsubLang = store.on('language', () => {
      if (!destroyed) render();
    });

    // Async translations patch the active question in-place; skip full workspace re-render

    let _inProgressRender = false;
    const onProgressUpdated = () => {
      if (destroyed || _inProgressRender || uiState.screen === 'workspace' || uiState.screen === 'osn_workspace') return;
      _inProgressRender = true;
      try {
        render();
      } finally {
        _inProgressRender = false;
      }
    };
    window.addEventListener('eko:progress-updated', onProgressUpdated);

    if (EK.openOsnBankRequested) {
      EK.openOsnBankRequested = false;
      uiState.osnCardOpen = true;
      render();
      const osnEl = u.$('#osnBankCard', root);
      if (osnEl && typeof osnEl.scrollIntoView === 'function') {
        osnEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (EK.onboardingOpenHotsPractice) {
      EK.onboardingOpenHotsPractice = false;
      const pkgs = getAllowedPackages(getMyGrade());
      const firstSub = pkgs
        .flatMap((p) => (p && Array.isArray(p.chapters) ? p.chapters : []))
        .flatMap((ch) => (ch && Array.isArray(ch.subchapters) ? ch.subchapters : []))
        .find((sc) => sc && sc.code);
      if (firstSub && firstSub.code) {
        openSubchapterWorkspace(firstSub.code, { mode: 'latihan', startIndex: 1 });
      } else {
        render();
      }
    } else if (tryRestoreActiveTryout()) {
      render();
      loadCurrentQuestion();
      if (uiState.ws && uiState.ws.secondsLeft <= 0) {
        finalizeSubchapterSession(true);
      } else {
        startTryoutCountdown();
      }
    } else {
      render();
    }

    return function cleanup() {
      destroyed = true;
      stopTimer();
      if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
        EK.contentTranslator.cancelScope('qb-active');
        EK.contentTranslator.cancelScope('qb-next');
      }
      window.removeEventListener('eko:progress-updated', onProgressUpdated);
      try { unsubSync(); } catch (e) {}
      try { unsubRes(); } catch (e) {}
      try { unsubGrade(); } catch (e) {}
      try { unsubLang(); } catch (e) {}
    };
  };
})();
