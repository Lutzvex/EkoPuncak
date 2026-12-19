// Unified 3-Source HOTS Question Bank Merger (Web)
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
    const media = Array.isArray(q.stimulus_media)
      ? q.stimulus_media
      : q.media
        ? (Array.isArray(q.media) ? q.media : [q.media])
        : [];
    for (const m of media) {
      if (!m || !m.type) continue;
      if (m.type === 'image') score = Math.max(score, 50);
      else if (m.type === 'chart' || m.type === 'chart_line' || m.type === 'chart_bar' || m.type === 'curve_supply_demand') score = Math.max(score, 40);
      else if (m.type === 'diagram' || m.type === 'diagram_flow') score = Math.max(score, 35);
      else if (m.type === 'table') score = Math.max(score, 28);
    }
    if (q.question_type === 'true_false_table' || q.questionType === 'matrix_tf') score += 18;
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
    const media = Array.isArray(q && q.stimulus_media)
      ? q.stimulus_media
      : q && q.media
        ? (Array.isArray(q.media) ? q.media : [q.media])
        : [];
    for (const m of media) {
      if (!m) continue;
      if (m.type === 'image') push('image', 'Gambar');
      else if (m.type === 'chart' || m.type === 'chart_line' || m.type === 'chart_bar' || m.type === 'curve_supply_demand') push('chart', 'Grafik');
      else if (m.type === 'diagram' || m.type === 'diagram_flow') push('diagram', 'Diagram');
      else if (m.type === 'table') push('table', 'Tabel');
    }
    if (q && (q.question_type === 'true_false_table' || q.questionType === 'matrix_tf')) push('tf', 'Benar/Salah');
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
    const rawTypeStr = String(raw.question_type || raw.questionType || '').trim().toLowerCase();
    const qType =
      rawTypeStr === 'true_false_table' || rawTypeStr === 'matrix_tf'
        ? 'true_false_table'
        : rawTypeStr === 'multi_select' || rawTypeStr === 'pgk' || rawTypeStr === 'multiple_select' || Array.isArray(raw.correctIndices) || Array.isArray(raw.correctAnswers)
          ? 'multi_select'
          : rawTypeStr === 'cause_effect'
            ? 'cause_effect'
            : 'mcq';

    let normalizedCorrectIndices = null;
    if (qType === 'true_false_table') {
      if (!Array.isArray(raw.statements) || raw.statements.length < 2) return null;
    } else if (qType === 'multi_select') {
      const rawOpts = Array.isArray(raw.opts) ? raw.opts : (Array.isArray(raw.options) ? raw.options : []);
      const rawKeys = Array.isArray(raw.correctIndices)
        ? raw.correctIndices
        : Array.isArray(raw.correctAnswers)
          ? raw.correctAnswers
          : [];
      normalizedCorrectIndices = Array.from(
        new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < rawOpts.length))
      ).sort((a, b) => a - b);
      if (rawOpts.length < 4 || !normalizedCorrectIndices.length) return null;
    } else {
      if (!Array.isArray(raw.opts) || raw.opts.length < 4 || typeof raw.correctIndex !== 'number') return null;
    }

    return {
      ...raw,
      question_type: qType,
      questionType: qType === 'true_false_table' ? 'matrix_tf' : qType === 'multi_select' ? 'multi_select' : 'pg',
      ...(qType === 'multi_select'
        ? {
            opts: Array.isArray(raw.opts) ? raw.opts : raw.options,
            options: Array.isArray(raw.opts) ? raw.opts : raw.options,
            correctIndices: normalizedCorrectIndices,
            correctAnswers: normalizedCorrectIndices.slice(),
          }
        : {}),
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
      // AI-generated items must never claim textbook or internet_archive attribution
      source_type: 'ai_generated',
      source_name: 'Soal Adaptif EkoTutor AI',
      source_detail: '',
      source_url: null,
    };
  }

  // Collect the 840 curated static questions across grades 10–12
  const SEED_CHAPTER_TO_SUB = Object.freeze({
    'k10-kelangkaan': '10.01.01',
    'k10-pasar': '10.02.03',
    'k10-elastisitas': '10.02.02',
    'k10-struktur-pasar': '10.03.01',
    'k10-lembaga-keuangan': '10.04.01',
    'k10-produksi': '10.03.02',
    'k10-koperasi': '10.04.05',
    'k11-pdb': '11.01.01',
    'k11-ketenagakerjaan': '11.01.05',
    'k11-pertumbuhan': '11.01.03',
    'k11-apbn': '11.05.01',
    'k11-inflasi': '11.02.01',
    'k11-moneter': '11.03.02',
    'k11-perdagangan': '11.04.01',
    'k11-kurs': '11.04.02',
    'k12-pda': '12.01.01',
    'k12-jasa': '12.01.02',
    'k12-dagang': '12.02.02',
    'k12-penyesuaian': '12.01.05',
    'k12-hpp': '12.02.03',
  });

  const CURRICULUM_CH_TO_SUB = Object.freeze({
    'k10-1': '10.01.02', 'k10-2': '10.01.05', 'k10-3': '10.03.03', 'k10-4': '10.02.06',
    'k10-5': '10.02.05', 'k10-6': '10.03.04', 'k10-7': '10.04.02', 'k10-8': '10.05.01',
    'k10-9': '10.06.01', 'k10-10': '10.04.05', 'k10-11': '10.06.03', 'k10-12': '10.07.01',
    'k11-1': '11.01.01', 'k11-2': '11.01.03', 'k11-3': '11.01.05', 'k11-4': '11.02.02',
    'k11-5': '11.03.03', 'k11-6': '11.05.01', 'k11-7': '11.05.04', 'k11-8': '11.04.05',
    'k11-9': '11.04.03', 'k11-10': '11.06.01',
    'k12-1': '12.01.03', 'k12-2': '12.01.01', 'k12-3': '12.01.02', 'k12-4': '12.01.05',
    'k12-5': '12.01.07', 'k12-6': '12.02.02', 'k12-7': '12.02.03', 'k12-8': '12.02.07',
    'k12-9': '12.03.01', 'k12-10': '12.05.01',
  });

  function resolveValidSubCode(preferredCode, grade) {
    const code = String(preferredCode || '').trim();
    if (code && hb.SUBCHAPTER_MAP.has(code)) return code;
    const g = Number(grade) || 10;
    return g === 11 ? '11.01.01' : g === 12 ? '12.01.01' : '10.01.01';
  }

  function adaptCuratedUniversalItem(raw, forcedSource = null) {
    if (!raw || typeof raw !== 'object') return null;
    const grade = Number(raw.grade) || 10;
    const sc = resolveValidSubCode(raw.subchapter_code || raw.subchapterCode, grade);
    const st = String(forcedSource || raw.sourceType || raw.source_type || 'adaptif_ai').trim().toLowerCase();
    const mappedSource =
      st === 'buku_paket' || st === 'textbook'
        ? 'textbook'
        : st === 'arsip_internet' || st === 'internet_archive' || st === 'official_archive'
          ? 'internet_archive'
          : 'ai_generated';
    const isMatrix = raw.questionType === 'matrix_tf' || raw.question_type === 'true_false_table';
    const isMulti =
      !isMatrix &&
      (raw.questionType === 'multi_select' ||
        raw.question_type === 'multi_select' ||
        raw.question_type === 'pgk' ||
        raw.question_type === 'multiple_select' ||
        (Array.isArray(raw.correctIndices) && raw.correctIndices.length > 0) ||
        (Array.isArray(raw.correctAnswers) && raw.correctAnswers.length > 0));
    const mediaList = raw.media
      ? (Array.isArray(raw.media) ? raw.media : [raw.media])
      : Array.isArray(raw.stimulus_media)
        ? raw.stimulus_media
        : [];
    const diffNum =
      typeof raw.difficulty === 'number' && Number.isFinite(raw.difficulty)
        ? raw.difficulty
        : typeof raw.difficulty_level === 'number'
          ? Math.min(5, Math.max(1, Math.ceil(raw.difficulty_level / 2)))
          : raw.difficulty === 'standar'
            ? 2
            : raw.difficulty === 'ekstrem'
              ? 5
              : 3;
    const diffLabel = diffNum <= 2 ? 'standar' : diffNum === 3 ? 'menengah' : 'ekstrem';
    const solText = Array.isArray(raw.solution)
      ? raw.solution.join('\n')
      : String(raw.solution || raw.explanation || raw.exp || '');
    const stemText = String(raw.prompt || raw.stem || raw.question_text || raw.q || '').trim();
    if (!stemText) return null;

    const adapted = {
      ...raw,
      grade,
      subchapter_code: sc,
      stem: stemText,
      prompt: stemText,
      question_text: stemText,
      question_type: isMatrix ? 'true_false_table' : isMulti ? 'multi_select' : (raw.question_type || 'mcq'),
      questionType: isMatrix ? 'matrix_tf' : isMulti ? 'multi_select' : 'pg',
      difficulty: diffNum,
      difficulty_label: diffLabel,
      cognitive: raw.bloom_level || raw.cognitive || (diffNum <= 2 ? 'C2' : diffNum === 3 ? 'C3' : 'C4'),
      bloom_level: raw.bloom_level || raw.cognitive || (diffNum <= 2 ? 'C2' : diffNum === 3 ? 'C3' : 'C4'),
      explanation: solText,
      stimulus_media: mediaList,
      source_type: mappedSource,
      source_name:
        raw.sourceLabel ||
        raw.source_label ||
        raw.source_name ||
        (mappedSource === 'textbook'
          ? `Buku Ekonomi SMA Kelas ${grade} Kemendikbudristek`
          : mappedSource === 'internet_archive'
            ? 'Arsip TKA & Seleksi Mandiri PTN / OSN Ekonomi'
            : 'Adaptif AI — Bank Soal Terkurasi'),
      source_detail: raw.chapter || raw.source_detail || `Kurikulum Ekonomi SMA Kelas ${grade}`,
      source_url: mappedSource === 'internet_archive' ? String(raw.source_url || 'https://snpmb.bppp.kemdikbud.go.id') : null,
    };

    if (isMatrix) {
      adapted.statements = (Array.isArray(raw.statements) ? raw.statements : []).map((s) => ({
        ...s,
        isTrue: typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue),
        answer: typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue),
      }));
      if (adapted.statements.length < 2) return null;
    } else if (isMulti) {
      adapted.opts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []);
      adapted.options = adapted.opts;
      const rawKeys = Array.isArray(raw.correctIndices)
        ? raw.correctIndices
        : Array.isArray(raw.correctAnswers)
          ? raw.correctAnswers
          : [];
      const keys = Array.from(
        new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < adapted.opts.length))
      ).sort((a, b) => a - b);
      adapted.correctIndices = keys;
      adapted.correctAnswers = keys.slice();
      if (adapted.opts.length < 4 || !keys.length) return null;
    } else {
      adapted.opts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []);
      adapted.options = adapted.opts;
      const rawAns =
        raw.answerIndex !== undefined
          ? raw.answerIndex
          : raw.correctIndex !== undefined
            ? raw.correctIndex
            : raw.correct_index !== undefined
              ? raw.correct_index
              : raw.a;
      adapted.correctIndex = Number(rawAns);
      adapted.answerIndex = adapted.correctIndex;
      if (adapted.opts.length < 4 || Number.isNaN(adapted.correctIndex)) return null;
    }
    return adapted;
  }

  const rawTextbook = Array.isArray(EK.data.hotsTextbookQuestions) ? EK.data.hotsTextbookQuestions : [];
  const rawInternet = Array.isArray(EK.data.hotsInternetQuestions) ? EK.data.hotsInternetQuestions : [];
  const rawCuratedBanks = [
    ...(Array.isArray(EK.data.curatedBankKelas10) ? EK.data.curatedBankKelas10 : []),
    ...(Array.isArray(EK.data.curatedBankKelas11) ? EK.data.curatedBankKelas11 : []),
    ...(Array.isArray(EK.data.curatedBankKelas12) ? EK.data.curatedBankKelas12 : []),
  ];

  const validTextbook = rawTextbook.map((q) => sanitizeRichItem(q, 'textbook')).filter(Boolean);
  const validInternet = rawInternet.map((q) => sanitizeRichItem(q, 'internet_archive')).filter(Boolean);
  const validCuratedUniversal = rawCuratedBanks.map((q) => adaptCuratedUniversalItem(q)).filter(Boolean);

  /* Soal HOTS terkurasi asli dari hots-question-bank.js (Adaptif AI statis, nol parametrik) */
  const validHotsCuratedAi = [];
  if (typeof hb.getCuratedPoolByGrade === 'function') {
    [10, 11, 12].forEach((g) => {
      hb.getCuratedPoolByGrade(g).forEach((q, idx) => {
        const adapted = adaptCuratedUniversalItem(
          {
            ...q,
            id: q.id || `hb-cur-g${g}-${q.subchapterCode || 'x'}-${idx + 1}`,
            grade: g,
            subchapter_code: q.subchapterCode || q.subchapter_code,
          },
          'ai_generated'
        );
        if (adapted) validHotsCuratedAi.push(adapted);
      });
    });
  }

  /* 54 soal arsip resmi terkurasi dari hybrid-question-engine.js (OFFICIAL_ARCHIVE_SEED) */
  const validArchiveSeed = [];
  if (EK.hybridQuestions && Array.isArray(EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED)) {
    EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED.forEach((q) => {
      const sc = SEED_CHAPTER_TO_SUB[q.chapter_code] || resolveValidSubCode('', q.grade);
      const seedSource = /(?:kemendikbud|buku|modul)/i.test(String(q.source_label || '')) ? 'textbook' : 'internet_archive';
      const adapted = adaptCuratedUniversalItem({ ...q, subchapter_code: sc }, seedSource);
      if (adapted) validArchiveSeed.push(adapted);
    });
  }

  /* 96 soal kuis materi kurikulum Kelas 10–12 (Buku Paket / Kurikulum EkoPuncak) */
  const validCurriculumQuiz = [];
  (EK.data.chapters || []).forEach((ch) => {
    const g = Number(ch.kelas) || 10;
    const sc = CURRICULUM_CH_TO_SUB[ch.id] || resolveValidSubCode('', g);
    (ch.quiz || []).forEach((qz, idx) => {
      const adapted = adaptCuratedUniversalItem(
        {
          id: `curr-${ch.id}-q${idx + 1}`,
          grade: g,
          chapter: ch.title,
          subchapter_code: sc,
          source_name: `Buku & Materi Kurikulum EkoPuncak Kelas ${g}`,
          source_detail: ch.title,
          difficulty: idx === 0 ? 1 : idx === 1 ? 2 : 3,
          bloom_level: idx === 0 ? 'C1' : idx === 1 ? 'C2' : 'C3',
          prompt: qz.q,
          options: qz.opts,
          answerIndex: qz.a,
          solution: qz.exp || '',
        },
        'textbook'
      );
      if (adapted) validCurriculumQuiz.push(adapted);
    });
  });

  /* Map subCode -> array soal statis terkurasi unik (dedup ketat berdasarkan id) */
  const RICH_BY_SUB = new Map();
  const tbBySub = new Map();
  const iaBySub = new Map();
  const aiCurBySub = new Map();
  const seenStaticIds = new Set();

  const registerStaticItem = (q) => {
    if (!q) return;
    const uid = String(q.id || `${q.subchapter_code}:${(q.stem || '').slice(0, 48)}`).trim();
    if (seenStaticIds.has(uid)) return;
    seenStaticIds.add(uid);
    const sc = resolveValidSubCode(q.subchapter_code, q.grade);
    const bucket = q.source_type === 'textbook' ? tbBySub : q.source_type === 'internet_archive' ? iaBySub : aiCurBySub;
    if (!bucket.has(sc)) bucket.set(sc, []);
    bucket.get(sc).push({ ...q, id: uid, subchapter_code: sc });
  };

  validCuratedUniversal.forEach(registerStaticItem);
  validTextbook.forEach(registerStaticItem);
  validInternet.forEach(registerStaticItem);
  validHotsCuratedAi.forEach(registerStaticItem);
  validArchiveSeed.forEach(registerStaticItem);
  validCurriculumQuiz.forEach(registerStaticItem);

  const allRichSubCodes = new Set([...tbBySub.keys(), ...iaBySub.keys(), ...aiCurBySub.keys()]);
  allRichSubCodes.forEach((sc) => {
    const tList = (tbBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    const iList = (iaBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    const aList = (aiCurBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    const combined = [];
    const maxLen = Math.max(tList.length, iList.length, aList.length);
    for (let k = 0; k < maxLen; k++) {
      if (tList[k]) combined.push(tList[k]);
      if (iList[k]) combined.push(iList[k]);
      if (aList[k]) combined.push(aList[k]);
    }
    combined.sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
    RICH_BY_SUB.set(sc, combined);
  });

  // Rebuild PACKAGES, SUBCHAPTER_MAP, and totals strictly from curated questions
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
      const nonEmptySubs = [];
      ch.subchapters.forEach((sc) => {
        const baseCount = 0; /* MATIKAN slot kloningan parametrik — 100% soal statis terkurasi */
        sc.baseQuestionCount = 0;
        const richList = RICH_BY_SUB.get(sc.code) || [];
        const tbCount = richList.filter((q) => q.source_type === 'textbook').length;
        const iaCount = richList.filter((q) => q.source_type === 'internet_archive').length;
        const aiCount = richList.filter((q) => q.source_type === 'ai_generated').length;
        const mergedCount = richList.length;

        sc.questionCount = mergedCount;
        sc.textbookCount = tbCount;
        sc.internetCount = iaCount;
        sc.aiCount = aiCount;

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
          mapped.baseQuestionCount = 0;
          mapped.questionCount = mergedCount;
          mapped.textbookCount = tbCount;
          mapped.internetCount = iaCount;
          mapped.aiCount = aiCount;
          mapped.mediaBadges = sc.mediaBadges;
        }
        SUB_META_EXTRA.set(sc.code, {
          baseCount,
          richList,
          tbCount,
          iaCount,
          aiCount,
          mergedCount,
          mediaBadges: sc.mediaBadges,
        });

        if (mergedCount > 0) {
          nonEmptySubs.push(sc);
          chTotal += mergedCount;
          pkgTotal += mergedCount;
          pkgTb += tbCount;
          pkgIa += iaCount;
          pkgAi += aiCount;
        }
      });
      ch.subchapters = nonEmptySubs;
      ch.computedTotal = chTotal;
      ch.mediaBadges = Array.from(chBadgeMap.values());
    });

    pkg.chapters = pkg.chapters.filter((ch) => ch.subchapters.length > 0);
    pkg.computedTotal = pkgTotal;
    pkg.totalQuestions = pkgTotal;
    pkg.sourceBreakdown = { textbook: pkgTb, internet_archive: pkgIa, ai_generated: pkgAi };
    pkg.mediaBadges = Array.from(pkgBadgeMap.values());
    if (pkg.subtitle && /\d+\+? Soal HOTS/i.test(pkg.subtitle)) {
      pkg.subtitle = pkg.subtitle.replace(/\d+\+? Soal HOTS/i, `${pkgTotal} Soal Terkurasi`);
    }
  });

  hb.TOTAL_ALL_QUESTIONS = hb.PACKAGES.reduce((sum, p) => sum + (Number(p.computedTotal) || 0), 0);

  // Unified question resolver (curated static pool only)
  function getRichEntryAt(subCode, questionIndex) {
    const extra = SUB_META_EXTRA.get(subCode);
    const richList = extra ? extra.richList : (RICH_BY_SUB.get(subCode) || []);
    if (!richList.length) return null;
    const idx = Math.max(1, Math.min(richList.length, Number(questionIndex) || 1));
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

  function getMergedInstantQuestion(subCode, questionIndex) {
    return getRichEntryAt(subCode, questionIndex);
  }

  async function fetchMergedQuestion(subCode, questionIndex) {
    const rich = getRichEntryAt(subCode, questionIndex);
    if (rich) {
      return {
        ok: true,
        source: rich.source_type,
        item: rich,
      };
    }
    return { ok: false, source: 'empty', item: null };
  }

  async function ensureMergedBatch() {
    return { ok: true, loaded: 0, generated: 0 };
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

  // Menyusun pool Simulasi Ujian Waktu Nyata (Tryout) yang memadukan 3 sumber:
  function buildMergedTryoutPool(grade, { count = 15, sourceFilter = 'all', difficultyFilter = 'all', packageCode = 'all' } = {}) {
    const g = Number(grade) || 10;
    const pkgs = hb.getPackagesByGrade(g).filter((p) => packageCode === 'all' || p.code === packageCode);
    const richCandidates = [];

    pkgs.forEach((p) => {
      p.chapters.forEach((ch) => {
        ch.subchapters.forEach((sc) => {
          const indices = getSubchapterQuestionIndices(sc.code, sourceFilter);
          indices.forEach((qIdx) => {
            const q = getMergedInstantQuestion(sc.code, qIdx);
            if (!q) return;
            if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter && q.difficulty_label !== difficultyFilter) return;
            richCandidates.push({
              ...q,
              _richScore: mediaRichnessScore(q),
              packageCode: p.code,
              chapterCode: ch.code,
              chapterTitle: ch.title,
            });
          });
        });
      });
    });

    /* Urutkan richCandidates: bermedia visual tertinggi lebih dulu, seimbang 3 sumber terkurasi */
    const tbRich = richCandidates.filter((q) => q.source_type === 'textbook').sort((a, b) => b._richScore - a._richScore);
    const iaRich = richCandidates.filter((q) => q.source_type === 'internet_archive').sort((a, b) => b._richScore - a._richScore);
    const aiRich = richCandidates.filter((q) => q.source_type === 'ai_generated').sort((a, b) => b._richScore - a._richScore);
    const interleavedRich = [];
    const maxR = Math.max(tbRich.length, iaRich.length, aiRich.length);
    for (let i = 0; i < maxR; i++) {
      if (tbRich[i]) interleavedRich.push(tbRich[i]);
      if (iaRich[i]) interleavedRich.push(iaRich[i]);
      if (aiRich[i]) interleavedRich.push(aiRich[i]);
    }

    const picked = [];
    const usedIds = new Set();

    for (const q of interleavedRich) {
      if (picked.length >= count) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      picked.push(q);
    }

    return picked.slice(0, count);
  }

  // Evaluator jawaban universal untuk seluruh 4 tipe soal:
  function evaluateQuestionAnswer(qItem, userAnswer) {
    if (!qItem || typeof qItem !== 'object') {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
    }
    const rawQt = String(qItem.questionType || qItem.question_type || qItem.type || '').trim().toLowerCase();
    const isMulti =
      rawQt === 'multi_select' ||
      rawQt === 'pgk' ||
      rawQt === 'multiple_select' ||
      (Array.isArray(qItem.correctIndices) && qItem.correctIndices.length > 0) ||
      (Array.isArray(qItem.correctAnswers) && qItem.correctAnswers.length > 0);
    const qType =
      rawQt === 'matrix_tf' || rawQt === 'true_false_table'
        ? 'true_false_table'
        : isMulti
          ? 'multi_select'
          : (qItem.question_type || 'mcq');

    if (qType === 'true_false_table') {
      const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
      const arr = Array.isArray(userAnswer) ? userAnswer : [];
      if (!stmts.length || arr.length !== stmts.length || arr.some((v) => typeof v !== 'boolean')) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: arr };
      }
      let correctRows = 0;
      const rowResults = stmts.map((st, idx) => {
        const picked = Boolean(arr[idx]);
        const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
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
      const LETTERS = ['A', 'B', 'C', 'D', 'E'];
      const rawKeys = Array.isArray(qItem.correctIndices)
        ? qItem.correctIndices
        : Array.isArray(qItem.correctAnswers)
          ? qItem.correctAnswers
          : [];
      const expectedArr = Array.from(new Set(rawKeys.filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object').map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
      const expectedSet = new Set(expectedArr);
      const optsLen = (Array.isArray(qItem.options) ? qItem.options : (Array.isArray(qItem.opts) ? qItem.opts : [])).length || 5;
      const pickedArr = Array.from(new Set((Array.isArray(userAnswer) ? userAnswer : []).filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object').map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < optsLen))).sort((a, b) => a - b);
      const keyLabels = expectedArr.map((i) => LETTERS[i] || String.fromCharCode(65 + i));
      const keyText = keyLabels.join(', ');
      if (!pickedArr.length) {
        return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: [], expectedIndices: expectedArr, keyLabels, keyText };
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
        selectedIndices: pickedArr,
        expectedIndices: expectedArr,
        keyLabels,
        keyText,
        selectedOption: isCorrect ? 1 : 0,
        answerPayload: pickedArr,
        summary: isCorrect
          ? `Tepat sekali! Seluruh ${expectedSet.size} jawaban benar (${keyText}) berhasil kamu pilih.`
          : `Skor parsial ${Math.round(scoreRatio * 100)}% (${matched}/${expectedSet.size} tepat, ${wrongPicked} keliru, ${missed} terlewat). Kunci Jawaban: ${keyText}.`,
      };
    }

    /* mcq & cause_effect */
    if (
      userAnswer === null ||
      userAnswer === undefined ||
      userAnswer === '' ||
      Array.isArray(userAnswer) ||
      typeof userAnswer === 'object' ||
      typeof userAnswer === 'boolean'
    ) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
    }
    const sel = Number(userAnswer);
    if (!Number.isInteger(sel) || sel < 0) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
    }
    const rawExpected =
      qItem.correctIndex !== undefined
        ? qItem.correctIndex
        : qItem.answerIndex !== undefined
          ? qItem.answerIndex
          : qItem.correct_index;
    const expected = Number(rawExpected);
    const isCorrect = Number.isInteger(expected) && sel === expected;
    return {
      isValid: true,
      isCorrect,
      scoreRatio: isCorrect ? 1 : 0,
      selectedOption: sel,
      answerPayload: sel,
      summary: isCorrect ? 'Jawaban Tepat! Analisis HOTS kamu akurat.' : 'Belum tepat. Pelajari pembahasan langkah demi langkah di bawah.',
    };
  }

  // Patch EK.data.hotsBank so Bank Soal, Dashboard, and ProgressEngine share the merged catalog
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

  const totalBreakdown = hb.PACKAGES.reduce(
    (acc, p) => {
      const b = p.sourceBreakdown || {};
      acc.textbook += Number(b.textbook) || 0;
      acc.internet_archive += Number(b.internet_archive) || 0;
      acc.ai_generated += Number(b.ai_generated) || 0;
      return acc;
    },
    { textbook: 0, internet_archive: 0, ai_generated: 0 }
  );

  EK.core.hotsMerger = {
    SOURCE_FILTERS,
    TEXTBOOK_COUNT: totalBreakdown.textbook,
    INTERNET_COUNT: totalBreakdown.internet_archive,
    AI_COUNT: totalBreakdown.ai_generated,
    TOTAL_STATIC_COUNT: hb.TOTAL_ALL_QUESTIONS,
    PARAMETRIC_DISABLED: true,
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
