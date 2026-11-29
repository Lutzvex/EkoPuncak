/* ==========================================================================
   EkoPuncak — Unified 3-Source HOTS Question Bank Merger (Web)
   File: src/core/hots-bank-merger.js
   Menggabungkan secara mulus:
     1. 'textbook'         — Soal asli 3 Buku Paket Kemendikbudristek
     2. 'internet_archive' — Soal terverifikasi Arsip Ujian & Portal Resmi
     3. 'ai_generated'     — Soal Curated/Parametric/AI Adaptif EkoTutor AI
   Dengan:
     - Aturan Anti-Pemalsuan Sumber (validasi ketat URL & label)
     - Prioritas soal Buku Paket & Arsip Internet bermedia visual di urutan awal
     - Filter sumber dinamis ('all' | 'textbook' | 'internet_archive' | 'ai_generated')
     - Evaluator lintas tipe soal ('mcq' | 'cause_effect' | 'true_false_table' | 'multi_select')
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.core = EK.core || {};

(function () {
  const EK = window.EK;
  const hb = EK.data && EK.data.hotsBank;
  if (!hb) return;

  const SOURCE_FILTERS = Object.freeze([
    { id: 'all', label: 'Semua Sumber', short: 'Semua Sumber', icon: 'layers' },
    { id: 'textbook', label: 'Buku Paket', short: 'Buku Paket', icon: 'book-open' },
    { id: 'internet_archive', label: 'Arsip Internet', short: 'Arsip Internet', icon: 'globe' },
    { id: 'ai_generated', label: 'Soal AI', short: 'Soal AI', icon: 'sparkles' },
  ]);

  const VALID_HTTPS_RE = /^https:\/\/[^\s]+$/i;

  function mediaRichnessScore(q) {
    let score = 0;
    const media = Array.isArray(q.stimulus_media) ? q.stimulus_media : [];
    for (const m of media) {
      if (!m || !m.type) continue;
      if (m.type === 'image') score = Math.max(score, 50);
      else if (m.type === 'chart') score = Math.max(score, 40);
      else if (m.type === 'diagram') score = Math.max(score, 35);
      else if (m.type === 'table') score = Math.max(score, 28);
    }
    if (q.question_type === 'true_false_table') score += 18;
    else if (q.question_type === 'multi_select') score += 10;
    else if (q.question_type === 'cause_effect') score += 6;
    return score;
  }

  function extractQuestionBadges(q) {
    const badges = [];
    const seen = new Set();
    const push = (id, label) => {
      if (seen.has(id)) return;
      seen.add(id);
      badges.push({ id, label });
    };
    const media = Array.isArray(q && q.stimulus_media) ? q.stimulus_media : [];
    for (const m of media) {
      if (!m) continue;
      if (m.type === 'image') push('image', 'Gambar');
      else if (m.type === 'chart') push('chart', 'Grafik');
      else if (m.type === 'diagram') push('diagram', 'Diagram');
      else if (m.type === 'table') push('table', 'Tabel');
    }
    if (q && q.question_type === 'true_false_table') push('tf', 'Benar/Salah');
    else if (q && q.question_type === 'multi_select') push('multi', 'Kompleks');
    else if (q && q.question_type === 'cause_effect') push('ce', 'Sebab-Akibat');
    return badges;
  }

  function sanitizeRichItem(raw, expectedSource) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.source_type !== expectedSource) return null;
    const sourceName = String(raw.source_name || '').trim();
    const sourceDetail = String(raw.source_detail || '').trim();
    if (expectedSource === 'textbook') {
      if (sourceName.length < 5 || sourceDetail.length < 3) return null;
    } else if (expectedSource === 'internet_archive') {
      if (sourceName.length < 3 || !VALID_HTTPS_RE.test(String(raw.source_url || '').trim())) {
        return null;
      }
    }
    const qType = ['mcq', 'true_false_table', 'multi_select', 'cause_effect'].includes(raw.question_type)
      ? raw.question_type
      : 'mcq';

    if (qType === 'true_false_table') {
      if (!Array.isArray(raw.statements) || raw.statements.length < 2) return null;
    } else if (qType === 'multi_select') {
      if (!Array.isArray(raw.opts) || raw.opts.length < 4 || !Array.isArray(raw.correctIndices) || !raw.correctIndices.length) return null;
    } else {
      if (!Array.isArray(raw.opts) || raw.opts.length < 4 || typeof raw.correctIndex !== 'number') return null;
    }

    return {
      ...raw,
      question_type: qType,
      type: raw.type || (qType === 'cause_effect' ? 'sebab_akibat' : qType === 'multi_select' ? 'kompleks' : 'kasus'),
      cognitive: raw.bloom_level || raw.cognitive || 'C4',
      bloom_level: raw.bloom_level || raw.cognitive || 'C4',
      difficulty: raw.difficulty || 'menengah',
      stimulus_media: Array.isArray(raw.stimulus_media) ? raw.stimulus_media : [],
      source_type: expectedSource,
      source_name: sourceName,
      source_detail: sourceDetail,
      source_url: expectedSource === 'internet_archive' ? String(raw.source_url).trim() : null,
    };
  }

  function stampAiQuestion(raw, subCode, mergedIdx, subMeta) {
    if (!raw || typeof raw !== 'object') return null;
    const qType = ['mcq', 'true_false_table', 'multi_select', 'cause_effect'].includes(raw.question_type)
      ? raw.question_type
      : raw.type === 'sebab_akibat'
        ? 'cause_effect'
        : 'mcq';
    return {
      ...raw,
      id: `${subCode}#${mergedIdx}`,
      subchapterCode: subCode,
      subchapterTitle: raw.subchapterTitle || (subMeta && subMeta.title) || '',
      questionIndex: mergedIdx,
      question_type: qType,
      bloom_level: raw.bloom_level || raw.cognitive || 'C4',
      cognitive: raw.cognitive || raw.bloom_level || 'C4',
      stimulus_media: Array.isArray(raw.stimulus_media) ? raw.stimulus_media : [],
      /* ATURAN ANTI-PEMALSUAN: Soal dari generator/AI tidak pernah boleh mengaku textbook/internet_archive */
      source_type: 'ai_generated',
      source_name: 'Soal Adaptif EkoTutor AI',
      source_detail: '',
      source_url: null,
    };
  }

  /* 1. Kumpulkan & validasi soal Buku Paket + Arsip Internet per sub-bab */
  const rawTextbook = Array.isArray(EK.data.hotsTextbookQuestions) ? EK.data.hotsTextbookQuestions : [];
  const rawInternet = Array.isArray(EK.data.hotsInternetQuestions) ? EK.data.hotsInternetQuestions : [];

  const validTextbook = rawTextbook.map((q) => sanitizeRichItem(q, 'textbook')).filter(Boolean);
  const validInternet = rawInternet.map((q) => sanitizeRichItem(q, 'internet_archive')).filter(Boolean);

  /* Map subCode -> array soal rich terurut (prioritas media visual, interleaving textbook & internet) */
  const RICH_BY_SUB = new Map();
  const tbBySub = new Map();
  const iaBySub = new Map();

  validTextbook.forEach((q) => {
    const sc = String(q.subchapter_code || '').trim();
    if (!sc) return;
    if (!tbBySub.has(sc)) tbBySub.set(sc, []);
    tbBySub.get(sc).push(q);
  });
  validInternet.forEach((q) => {
    const sc = String(q.subchapter_code || '').trim();
    if (!sc) return;
    if (!iaBySub.has(sc)) iaBySub.set(sc, []);
    iaBySub.get(sc).push(q);
  });

  const allRichSubCodes = new Set([...tbBySub.keys(), ...iaBySub.keys()]);
  allRichSubCodes.forEach((sc) => {
    const tList = (tbBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    const iList = (iaBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    const combined = [];
    const maxLen = Math.max(tList.length, iList.length);
    for (let k = 0; k < maxLen; k++) {
      if (tList[k]) combined.push(tList[k]);
      if (iList[k]) combined.push(iList[k]);
    }
    combined.sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    RICH_BY_SUB.set(sc, combined);
  });

  /* Simpan fungsi asli hotsBank sebelum di-wrap oleh 3-source merger */
  const origGetInstantQuestion = hb.getInstantQuestion.bind(hb);
  const origFetchOrGenerateQuestion = hb.fetchOrGenerateQuestion.bind(hb);
  const origEnsureSubchapterBatch = typeof hb.ensureSubchapterBatch === 'function' ? hb.ensureSubchapterBatch.bind(hb) : null;

  /* 2. Perbarui katalog PACKAGES, SUBCHAPTER_MAP, & totalQuestions secara terpadu */
  const SUB_META_EXTRA = new Map();

  hb.PACKAGES.forEach((pkg) => {
    let pkgTotal = 0;
    let pkgTb = 0;
    let pkgIa = 0;
    let pkgAi = 0;
    const pkgBadgeMap = new Map();

    pkg.chapters.forEach((ch) => {
      let chTotal = 0;
      const chBadgeMap = new Map();
      ch.subchapters.forEach((sc) => {
        const baseCount = Number(sc.baseQuestionCount || sc.questionCount) || 12;
        sc.baseQuestionCount = baseCount;
        const richList = RICH_BY_SUB.get(sc.code) || [];
        const tbCount = richList.filter((q) => q.source_type === 'textbook').length;
        const iaCount = richList.filter((q) => q.source_type === 'internet_archive').length;
        const mergedCount = richList.length + baseCount;

        sc.questionCount = mergedCount;
        sc.textbookCount = tbCount;
        sc.internetCount = iaCount;
        sc.aiCount = baseCount;

        const subBadgeMap = new Map();
        richList.forEach((q) => {
          extractQuestionBadges(q).forEach((b) => {
            subBadgeMap.set(b.id, b);
            chBadgeMap.set(b.id, b);
            pkgBadgeMap.set(b.id, b);
          });
        });
        sc.mediaBadges = Array.from(subBadgeMap.values());

        const mapped = hb.SUBCHAPTER_MAP.get(sc.code);
        if (mapped) {
          mapped.baseQuestionCount = baseCount;
          mapped.questionCount = mergedCount;
          mapped.textbookCount = tbCount;
          mapped.internetCount = iaCount;
          mapped.aiCount = baseCount;
          mapped.mediaBadges = sc.mediaBadges;
        }
        SUB_META_EXTRA.set(sc.code, {
          baseCount,
          richList,
          tbCount,
          iaCount,
          aiCount: baseCount,
          mergedCount,
          mediaBadges: sc.mediaBadges,
        });

        chTotal += mergedCount;
        pkgTotal += mergedCount;
        pkgTb += tbCount;
        pkgIa += iaCount;
        pkgAi += baseCount;
      });
      ch.computedTotal = chTotal;
      ch.mediaBadges = Array.from(chBadgeMap.values());
    });

    pkg.computedTotal = pkgTotal;
    pkg.totalQuestions = pkgTotal;
    pkg.sourceBreakdown = { textbook: pkgTb, internet_archive: pkgIa, ai_generated: pkgAi };
    pkg.mediaBadges = Array.from(pkgBadgeMap.values());
    if (pkg.subtitle && /\d+\+? Soal HOTS/i.test(pkg.subtitle)) {
      pkg.subtitle = pkg.subtitle.replace(/\d+\+? Soal HOTS/i, `${pkgTotal} Soal HOTS`);
    }
  });

  hb.TOTAL_ALL_QUESTIONS = hb.PACKAGES.reduce((sum, p) => sum + (Number(p.computedTotal) || 0), 0);

  /* 3. Resolver Terpadu (Index 1..K = Textbook & Internet, Index K+1..K+base = AI/Parametric) */
  function getRichEntryAt(subCode, questionIndex) {
    const extra = SUB_META_EXTRA.get(subCode);
    const richList = extra ? extra.richList : (RICH_BY_SUB.get(subCode) || []);
    const idx = Math.max(1, Number(questionIndex) || 1);
    if (idx <= richList.length) {
      const subMeta = hb.SUBCHAPTER_MAP.get(subCode);
      const q = richList[idx - 1];
      return {
        ...q,
        id: q.id || `${subCode}#${idx}`,
        subchapterCode: subCode,
        subchapterTitle: q.subchapter_title || (subMeta && subMeta.title) || '',
        questionIndex: idx,
      };
    }
    return null;
  }

  function getMergedInstantQuestion(subCode, questionIndex) {
    const idx = Math.max(1, Number(questionIndex) || 1);
    const rich = getRichEntryAt(subCode, idx);
    if (rich) return rich;
    const extra = SUB_META_EXTRA.get(subCode);
    const offset = extra ? extra.richList.length : 0;
    const baseIdx = Math.max(1, idx - offset);
    const subMeta = hb.SUBCHAPTER_MAP.get(subCode);
    const raw = origGetInstantQuestion(subCode, baseIdx);
    return stampAiQuestion(raw, subCode, idx, subMeta);
  }

  async function fetchMergedQuestion(subCode, questionIndex) {
    const idx = Math.max(1, Number(questionIndex) || 1);
    const rich = getRichEntryAt(subCode, idx);
    if (rich) {
      return {
        ok: true,
        source: rich.source_type,
        item: rich,
      };
    }
    const extra = SUB_META_EXTRA.get(subCode);
    const offset = extra ? extra.richList.length : 0;
    const baseIdx = Math.max(1, idx - offset);
    const subMeta = hb.SUBCHAPTER_MAP.get(subCode);
    const res = await origFetchOrGenerateQuestion(subCode, baseIdx);
    if (res && res.item) {
      return {
        ...res,
        item: stampAiQuestion(res.item, subCode, idx, subMeta),
      };
    }
    return res;
  }

  async function ensureMergedBatch(subCode, startIdx, count) {
    if (!origEnsureSubchapterBatch) return { ok: true, loaded: 0, generated: 0 };
    const extra = SUB_META_EXTRA.get(subCode);
    const offset = extra ? extra.richList.length : 0;
    const baseStart = Math.max(1, (Number(startIdx) || 1) - offset);
    return origEnsureSubchapterBatch(subCode, baseStart, count);
  }

  function getSubchapterQuestionIndices(subCode, sourceFilter = 'all') {
    const sf = String(sourceFilter || 'all');
    const extra = SUB_META_EXTRA.get(subCode);
    const sm = hb.SUBCHAPTER_MAP.get(subCode);
    const total = extra ? extra.mergedCount : (sm ? sm.questionCount : 12);
    const richList = extra ? extra.richList : [];
    const out = [];
    for (let i = 1; i <= total; i++) {
      if (sf === 'all') {
        out.push(i);
      } else if (i <= richList.length) {
        if (richList[i - 1].source_type === sf) out.push(i);
      } else if (sf === 'ai_generated') {
        out.push(i);
      }
    }
    return out;
  }

  function getSubchapterSourceCounts(subCode) {
    const extra = SUB_META_EXTRA.get(subCode);
    if (extra) {
      return {
        all: extra.mergedCount,
        textbook: extra.tbCount,
        internet_archive: extra.iaCount,
        ai_generated: extra.aiCount,
      };
    }
    const sm = hb.SUBCHAPTER_MAP.get(subCode);
    const n = sm ? sm.questionCount : 0;
    return { all: n, textbook: 0, internet_archive: 0, ai_generated: n };
  }

  function getFilteredSubchapterStats(subCode, attempts = {}, sourceFilter = 'all') {
    const indices = getSubchapterQuestionIndices(subCode, sourceFilter);
    const subAtt = (attempts && attempts[subCode]) || {};
    let attempted = 0;
    let correct = 0;
    let flagged = 0;
    indices.forEach((idx) => {
      const e = subAtt[String(idx)];
      if (!e) return;
      if (e.flagged) flagged += 1;
      if (e.selected !== null && e.selected !== undefined && Number(e.selected) >= 0) {
        attempted += 1;
        if (e.isCorrect) correct += 1;
      }
    });
    return {
      total: indices.length,
      attempted,
      correct,
      flagged,
      indices,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    };
  }

  function getFilteredPackageStats(pkg, attempts = {}, sourceFilter = 'all') {
    let total = 0;
    let attempted = 0;
    let correct = 0;
    let flagged = 0;
    (pkg.chapters || []).forEach((ch) => {
      (ch.subchapters || []).forEach((sc) => {
        const st = getFilteredSubchapterStats(sc.code, attempts, sourceFilter);
        total += st.total;
        attempted += st.attempted;
        correct += st.correct;
        flagged += st.flagged;
      });
    });
    return {
      total,
      attempted,
      correct,
      flagged,
      pct: total ? Math.round((attempted / total) * 100) : 0,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
    };
  }

  function getGradeSourceBreakdown(grade) {
    const g = Number(grade) || 10;
    const pkgs = hb.getPackagesByGrade(g);
    const res = { all: 0, textbook: 0, internet_archive: 0, ai_generated: 0 };
    pkgs.forEach((p) => {
      const br = p.sourceBreakdown || { textbook: 0, internet_archive: 0, ai_generated: p.computedTotal || 0 };
      res.textbook += br.textbook;
      res.internet_archive += br.internet_archive;
      res.ai_generated += br.ai_generated;
      res.all += Number(p.computedTotal) || 0;
    });
    return res;
  }

  /**
   * Menyusun pool Simulasi Ujian Waktu Nyata (Tryout) yang memadukan 3 sumber:
   * - Memprioritaskan soal Buku Paket & Arsip Internet yang memiliki grafik/tabel/gambar/Benar-Salah terlebih dahulu.
   * - Melengkapi sisa slot dengan soal AI secara merata lintas bab.
   */
  function buildMergedTryoutPool(grade, { count = 15, sourceFilter = 'all', difficultyFilter = 'all', packageCode = 'all' } = {}) {
    const g = Number(grade) || 10;
    const pkgs = hb.getPackagesByGrade(g).filter((p) => packageCode === 'all' || p.code === packageCode);
    const richCandidates = [];
    const aiCandidates = [];

    pkgs.forEach((p) => {
      p.chapters.forEach((ch) => {
        ch.subchapters.forEach((sc) => {
          const indices = getSubchapterQuestionIndices(sc.code, sourceFilter);
          const extra = SUB_META_EXTRA.get(sc.code);
          const richLen = extra ? extra.richList.length : 0;

          indices.forEach((qIdx) => {
            if (qIdx <= richLen) {
              const q = getMergedInstantQuestion(sc.code, qIdx);
              if (!q) return;
              if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return;
              richCandidates.push({
                ...q,
                _richScore: mediaRichnessScore(q),
                packageCode: p.code,
                chapterCode: ch.code,
                chapterTitle: ch.title,
              });
            }
          });

          if (sourceFilter === 'all' || sourceFilter === 'ai_generated') {
            if (difficultyFilter === 'all' || sc.difficulty === difficultyFilter) {
              const firstAiIdx = richLen + 1;
              if (firstAiIdx <= sc.questionCount) {
                const qAi = getMergedInstantQuestion(sc.code, firstAiIdx);
                if (qAi) {
                  aiCandidates.push({
                    ...qAi,
                    packageCode: p.code,
                    chapterCode: ch.code,
                    chapterTitle: ch.title,
                  });
                }
              }
            }
          }
        });
      });
    });

    /* Urutkan richCandidates: bermedia visual tertinggi lebih dulu, seimbang textbook & internet_archive */
    const tbRich = richCandidates.filter((q) => q.source_type === 'textbook').sort((a, b) => b._richScore - a._richScore);
    const iaRich = richCandidates.filter((q) => q.source_type === 'internet_archive').sort((a, b) => b._richScore - a._richScore);
    const interleavedRich = [];
    const maxR = Math.max(tbRich.length, iaRich.length);
    for (let i = 0; i < maxR; i++) {
      if (tbRich[i]) interleavedRich.push(tbRich[i]);
      if (iaRich[i]) interleavedRich.push(iaRich[i]);
    }

    const picked = [];
    const usedIds = new Set();
    const targetRichCount = sourceFilter === 'all' ? Math.min(interleavedRich.length, Math.ceil(count * 0.65)) : count;

    for (const q of interleavedRich) {
      if (picked.length >= targetRichCount) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      picked.push(q);
    }

    if (sourceFilter === 'all' || sourceFilter === 'ai_generated') {
      for (const q of aiCandidates) {
        if (picked.length >= count) break;
        if (usedIds.has(q.id)) continue;
        usedIds.add(q.id);
        picked.push(q);
      }
      /* Jika masih kurang (misal filter ekstrem), ambil nomor AI berikutnya */
      if (picked.length < count) {
        for (const p of pkgs) {
          for (const ch of p.chapters) {
            for (const sc of ch.subchapters) {
              if (picked.length >= count) break;
              const extra = SUB_META_EXTRA.get(sc.code);
              const richLen = extra ? extra.richList.length : 0;
              for (let idx = richLen + 2; idx <= sc.questionCount && picked.length < count; idx++) {
                const q = getMergedInstantQuestion(sc.code, idx);
                if (!q || usedIds.has(q.id)) continue;
                if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) continue;
                usedIds.add(q.id);
                picked.push({ ...q, packageCode: p.code, chapterCode: ch.code, chapterTitle: ch.title });
              }
            }
          }
        }
      }
    }

    return picked.slice(0, count);
  }

  /**
   * Evaluator jawaban universal untuk seluruh 4 tipe soal:
   *  - 'mcq' & 'cause_effect': answer = number (0..4)
   *  - 'true_false_table': answer = array of boolean ([true, false, ...])
   *  - 'multi_select': answer = array of selected indices ([0, 2, 3])
   */
  function evaluateQuestionAnswer(qItem, userAnswer) {
    if (!qItem || typeof qItem !== 'object') {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
    }
    const qType = qItem.question_type || 'mcq';

    if (qType === 'true_false_table') {
      const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
      const arr = Array.isArray(userAnswer) ? userAnswer : [];
      if (!stmts.length || arr.length !== stmts.length || arr.some((v) => typeof v !== 'boolean')) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: arr };
      }
      let correctRows = 0;
      const rowResults = stmts.map((st, idx) => {
        const picked = Boolean(arr[idx]);
        const expected = Boolean(st.isTrue);
        const ok = picked === expected;
        if (ok) correctRows += 1;
        return {
          idx,
          text: st.text,
          picked,
          expected,
          isCorrect: ok,
          explanation: st.explanation || '',
        };
      });
      const isCorrect = correctRows === stmts.length;
      const scoreRatio = stmts.length ? correctRows / stmts.length : 0;
      return {
        isValid: true,
        isCorrect,
        scoreRatio,
        correctRows,
        totalRows: stmts.length,
        rowResults,
        selectedOption: isCorrect ? 1 : 0,
        answerPayload: arr.slice(),
        summary: isCorrect
          ? `Sempurna! Semua ${correctRows}/${stmts.length} pernyataan Benar/Salah dijawab tepat.`
          : `${correctRows} dari ${stmts.length} pernyataan tepat (${Math.round(scoreRatio * 100)}%). Periksa tanda koreksi pada tiap baris tabel.`,
      };
    }

    if (qType === 'multi_select') {
      const expectedSet = new Set((Array.isArray(qItem.correctIndices) ? qItem.correctIndices : []).map(Number));
      const pickedArr = Array.from(new Set((Array.isArray(userAnswer) ? userAnswer : []).map(Number).filter((n) => n >= 0))).sort((a, b) => a - b);
      if (!pickedArr.length) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: [] };
      }
      let matched = 0;
      let wrongPicked = 0;
      pickedArr.forEach((idx) => {
        if (expectedSet.has(idx)) matched += 1;
        else wrongPicked += 1;
      });
      const missed = expectedSet.size - matched;
      const isCorrect = matched === expectedSet.size && wrongPicked === 0;
      const rawPartial = expectedSet.size ? Math.max(0, (matched - wrongPicked * 0.5) / expectedSet.size) : 0;
      const scoreRatio = isCorrect ? 1 : Math.round(rawPartial * 100) / 100;
      return {
        isValid: true,
        isCorrect,
        scoreRatio,
        matched,
        wrongPicked,
        missed,
        expectedCount: expectedSet.size,
        selectedOption: isCorrect ? 1 : 0,
        answerPayload: pickedArr,
        summary: isCorrect
          ? `Tepat sekali! Seluruh ${expectedSet.size} pernyataan benar berhasil kamu pilih.`
          : `Skor parsial ${Math.round(scoreRatio * 100)}% (${matched}/${expectedSet.size} benar tepat, ${wrongPicked} keliru, ${missed} terlewat).`,
      };
    }

    /* mcq & cause_effect */
    if (userAnswer === null || userAnswer === undefined || Number.isNaN(Number(userAnswer))) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
    }
    const sel = Number(userAnswer);
    const expected = Number(qItem.correctIndex);
    const isCorrect = sel === expected;
    return {
      isValid: true,
      isCorrect,
      scoreRatio: isCorrect ? 1 : 0,
      selectedOption: sel,
      answerPayload: sel,
      summary: isCorrect ? 'Jawaban Tepat! Analisis HOTS kamu akurat.' : 'Belum tepat. Pelajari pembahasan langkah demi langkah di bawah.',
    };
  }

  /* 4. Patch EK.data.hotsBank agar semua consumer (Bank Soal, Dashboard, ProgressEngine) otomatis pakai 3 sumber terpadu */
  hb.getInstantQuestion = getMergedInstantQuestion;
  hb.fetchOrGenerateQuestion = fetchMergedQuestion;
  hb.ensureSubchapterBatch = ensureMergedBatch;
  hb.getReadyIndices = function (subCode) {
    const ready = new Set();
    const sm = hb.SUBCHAPTER_MAP.get(subCode);
    const total = sm ? sm.questionCount : 20;
    for (let i = 1; i <= total; i++) ready.add(i);
    return ready;
  };
  hb.SOURCE_FILTERS = SOURCE_FILTERS;

  EK.core.hotsMerger = {
    SOURCE_FILTERS,
    TEXTBOOK_COUNT: validTextbook.length,
    INTERNET_COUNT: validInternet.length,
    getMergedInstantQuestion,
    fetchMergedQuestion,
    getSubchapterQuestionIndices,
    getSubchapterSourceCounts,
    getFilteredSubchapterStats,
    getFilteredPackageStats,
    getGradeSourceBreakdown,
    buildMergedTryoutPool,
    evaluateQuestionAnswer,
    extractQuestionBadges,
    mediaRichnessScore,
  };
})();
