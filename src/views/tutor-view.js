// Interactive AI Tutor view (#tutor and #teacher-tutor)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const store = EK.store;

  const SESSIONS_STORAGE_KEY = 'ekopuncak_chat_sessions';
  const SESSIONS_OWNER_KEY = 'ekopuncak_chat_sessions_owner';
  const MAX_DOC_CHARS = 12000;
  const MAX_RECORD_SEC = 45;
  const CLIENT_CHAT_TIMEOUT_MS = 28000;

  const TEACHER_QUICK_CHIP_KEYS = [
    'tutor.teacherChip.1',
    'tutor.teacherChip.2',
    'tutor.teacherChip.3',
    'tutor.teacherChip.4',
    'tutor.teacherChip.5',
    'tutor.teacherChip.6',
  ];

  const TEACHER_QUICK_CHIP_FALLBACKS = [
    'Susun 5 soal HOTS C4–C5 beserta kisi-kisi & kunci untuk bab Permintaan, Penawaran & Elastisitas',
    'Buat rubrik penilaian studi kasus akuntansi perusahaan jasa & dagang',
    'Rancang modul ajar 2 JP Kurikulum Merdeka (Fase E/F) lengkap dengan LKPD',
    'Strategi remedial untuk siswa yang lemah di bab neraca saldo & jurnal penyesuaian',
    'Analisis kesalahan umum siswa pada soal hitungan Pendapatan Nasional & Inflasi beserta latihan pengayaan',
    'Buat kisi-kisi ulangan harian Ekonomi SMA (C4–C6) beserta pedoman penskoran',
  ];

  const QUICK_CHIPS_BY_GRADE = {
    10: [
      'Apa itu kelangkaan dan biaya peluang?',
      'Hitung keseimbangan pasar Qd=60-2P dan Qs=-12+4P setelah pajak t=3',
      'Hitung BEP dan laba usaha jika FC=4000000 P=50000 VC=30000 Q=250',
      'Bedanya tugas Bank Indonesia dan OJK apa?',
    ],
    11: [
      'Apa itu inflasi dan bagaimana cara menghitungnya?',
      'Cek hitungan Pendapatan Nasionalku: C=850 I=320 G=280 X=210 M=160',
      'Bedanya Kebijakan Moneter dan Kebijakan Fiskal',
      'Hitung PPh Pasal 21 untuk PKP=80 juta sesuai UU HPP',
    ],
    12: [
      'Cara cepat hafal Debit dan Kredit Jurnal Umum',
      'Cek Persamaan Dasar Akuntansi (H=U+M): Harta=150 juta, Utang=45 juta, Laba=25 juta, Prive=5 juta',
      'Cek hitungan HPP perusahaan dagang: Persediaan Awal 30 juta, Pembelian Bersih 85 juta, Persediaan Akhir 25 juta',
      'Kasih 1 soal latihan HOTS Persamaan Dasar Akuntansi',
    ],
  };

  const CALC_OPTIONS_BY_GRADE = {
    10: [
      { id: 'ekuilibrium', label: 'Kelas 10 · Keseimbangan Pasar & Pajak (Qd = Qs)' },
      { id: 'elastis', label: 'Kelas 10 · Elastisitas Harga (P₁, P₂, Q₁, Q₂)' },
      { id: 'bep_laba', label: 'Kelas 10 · Titik Impas (BEP) & Laba Usaha' },
    ],
    11: [
      { id: 'pdb', label: 'Kelas 11 · Pendapatan Nasional / PDB (Y = C + I + G + X − M)' },
      { id: 'inflasi', label: 'Kelas 11 · Indeks Harga & Laju Inflasi (IHK)' },
      { id: 'kurs', label: 'Kelas 11 · Konversi Kurs Valas (Kurs Jual & Beli)' },
      { id: 'pajak', label: 'Kelas 11 · Pajak Penghasilan (PPh Pasal 21 · UU HPP)' },
    ],
    12: [
      { id: 'pda', label: 'Kelas 12 · Persamaan Dasar Akuntansi (H = U + M)' },
      { id: 'hpp', label: 'Kelas 12 · Harga Pokok Penjualan (HPP Dagang)' },
      { id: 'labarugi', label: 'Kelas 12 · Laporan Laba Rugi Perusahaan Dagang' },
    ],
  };

  function calcPPh21Juta(pkpJuta) {
    let sisa = Math.max(0, Number(pkpJuta) || 0);
    const brackets = [
      { cap: 60, rate: 0.05 },
      { cap: 190, rate: 0.15 },
      { cap: 250, rate: 0.25 },
      { cap: 4500, rate: 0.30 },
      { cap: Infinity, rate: 0.35 },
    ];
    let total = 0;
    for (const b of brackets) {
      if (sisa <= 0) break;
      const portion = Math.min(sisa, b.cap);
      total += portion * b.rate;
      sisa -= portion;
    }
    return { total };
  }

  function cleanChapterTitle(rawTitle) {
    return String(rawTitle || '')
      .replace(/^\s*(?:Bab|Chapter|Kapitel|Chapitre|Capítulo)\s*\d+\s*[:.\-–—]\s*/i, '')
      .trim();
  }

  function getTutorFocusLabel({ grade = 11, isTeacher = false } = {}) {
    if (isTeacher) return 'penyusunan materi ajar & evaluasi Ekonomi SMA';
    if (Number(grade) === 12) return 'persiapan TKA Ekonomi & Seleksi Mandiri PTN';
    return 'persiapan OSN Ekonomi';
  }

  function buildTutorWelcomeMessage({ firstName = 'Pendaki', grade = 11, isTeacher = false } = {}) {
    const cleanName = String(firstName || 'Pendaki').trim() || 'Pendaki';
    const focus = getTutorFocusLabel({ grade, isTeacher });
    if (isTeacher) {
      return `Halo Bapak/Ibu **${cleanName}**, saya EkoTutor AI. Siap membantu ${focus} (modul ajar Kurikulum Merdeka, soal HOTS C4-C6, kisi-kisi, maupun rubrik penilaian) hari ini?`;
    }
    return `Halo **${cleanName}**! Saya EkoTutor AI, siap mendampingi ${focus}, bedah konsep, atau pembahasan soal hitungan Ekonomi hari ini.`;
  }

  function buildTutorSubtitle({ grade = 11, isTeacher = false } = {}) {
    const focus = getTutorFocusLabel({ grade, isTeacher });
    if (isTeacher) {
      return `Asisten AI Pendidik Ekonomi SMA (Fase E & F) · ${focus}`;
    }
    return `Asisten Belajar Ekonomi Kelas ${Number(grade) || 11} SMA · ${focus}`;
  }

  function isLegacyTutorWelcomeMessage(m, idx = 0) {
    if (!m || typeof m !== 'object') return false;
    if (m.role !== 'bot' && m.role !== 'assistant') return false;
    if (m.isWelcome) return true;
    if (idx !== 0) return false;
    const txt = String(m.text || '');
    return /Ada materi Ekonomi|EkoTutor|ingin kita bahas|pendidik Ekonomi|UTBK|SNBT|siap mendampingi|siap membantu/i.test(txt);
  }

  function migrateLegacyTutorSessions(sessions, { firstName = 'Pendaki', grade = 11, isTeacher = false } = {}) {
    const list = Array.isArray(sessions) ? sessions : [];
    let changed = false;
    const freshWelcome = buildTutorWelcomeMessage({ firstName, grade, isTeacher });
    const nextList = list.map((sess) => {
      if (!sess || !Array.isArray(sess.messages) || sess.messages.length === 0) return sess;
      const first = sess.messages[0];
      if (!isLegacyTutorWelcomeMessage(first, 0)) return sess;
      const textStr = String(first.text || '');
      const hasStaleUtbk = /UTBK|SNBT/i.test(textStr);
      const hasUserMsg = sess.messages.some((m) => m && m.role === 'user');
      const shouldReplace = hasStaleUtbk || (!hasUserMsg && textStr !== freshWelcome);
      if (!shouldReplace) return sess;
      changed = true;
      const nextMsgs = [
        { ...first, isWelcome: !hasUserMsg || Boolean(first.isWelcome), text: freshWelcome },
        ...sess.messages.slice(1),
      ];
      return { ...sess, messages: nextMsgs };
    });
    return { sessions: nextList, changed };
  }

  EK.tutorHelpers = Object.freeze({
    getTutorFocusLabel,
    buildTutorWelcomeMessage,
    buildTutorSubtitle,
    isLegacyTutorWelcomeMessage,
    migrateLegacyTutorSessions,
  });

  function getActiveTutorProfileMeta() {
    const cur = store && typeof store.get === 'function' ? store.get() : null;
    const isTeacher = Boolean(cur && cur.user && cur.user.role === 'teacher');
    const grade = Number((cur && cur.user && cur.user.kelas) || (cur && cur.grade)) || 11;
    const rawName = String((cur && cur.user && cur.user.name) || '').trim();
    const firstName = rawName ? rawName.split(/\s+/)[0] : (isTeacher ? 'Pendidik' : 'Pendaki');
    return { firstName, grade, isTeacher };
  }

  function isLegacyWelcomeMsg(m, idx, hasUserMsg) {
    if (!m || (m.role !== 'bot' && m.role !== 'assistant')) return false;
    if (m.isWelcome) return true;
    return idx === 0 && !hasUserMsg && isLegacyTutorWelcomeMessage(m, idx);
  }

  function isEmptyChatSession(sess) {
    if (!sess || !Array.isArray(sess.messages) || sess.messages.length === 0) return true;
    const hasUserMsg = sess.messages.some((m) => m && m.role === 'user');
    if (hasUserMsg) return false;
    return sess.messages.every((m, idx) => isLegacyWelcomeMsg(m, idx, false));
  }

  function dedupeEmptySessions(list, preferredActiveId = null) {
    const arr = Array.isArray(list) ? list.filter(Boolean) : [];
    const unpinnedEmpties = arr.filter((s) => !s.pinned && isEmptyChatSession(s));
    if (unpinnedEmpties.length <= 1) return arr;
    const keepEmpty =
      unpinnedEmpties.find((s) => s.id === preferredActiveId) ||
      unpinnedEmpties.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
    return arr.filter((s) => {
      if (!s.pinned && isEmptyChatSession(s)) return s.id === keepEmpty.id;
      return true;
    });
  }

  async function copyToClipboardWeb(text) {
    const str = String(text || '');
    if (!str) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(str);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  function getActiveChatUid() {
    const cur = store && typeof store.get === 'function' ? store.get() : null;
    return String((cur && cur.user && cur.user.id) || '').trim();
  }

  function getScopedSessionsKey(uid = getActiveChatUid()) {
    return uid ? `${SESSIONS_STORAGE_KEY}_${uid}` : SESSIONS_STORAGE_KEY;
  }

  function loadAllSessions(uid = getActiveChatUid()) {
    const scopedKey = getScopedSessionsKey(uid);
    const profileMeta = getActiveTutorProfileMeta();
    try {
      const scopedRaw = localStorage.getItem(scopedKey);
      if (scopedRaw !== null) {
        const parsed = JSON.parse(scopedRaw || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mig = migrateLegacyTutorSessions(parsed, profileMeta);
          if (mig.changed) {
            try { localStorage.setItem(scopedKey, JSON.stringify(mig.sessions)); } catch (e) {}
          }
          return mig.sessions;
        }
      } else if (!uid || localStorage.getItem(SESSIONS_OWNER_KEY) === uid) {
        const legacy = JSON.parse(localStorage.getItem(SESSIONS_STORAGE_KEY) || '[]');
        if (Array.isArray(legacy) && legacy.length > 0) {
          const mig = migrateLegacyTutorSessions(legacy, profileMeta);
          try { localStorage.setItem(scopedKey, JSON.stringify(mig.sessions)); } catch (e) {}
          return mig.sessions;
        }
      }
    } catch (e) {}
    const initial = [
      {
        id: `sess-${Date.now()}`,
        title: 'Percakapan Baru',
        pinned: false,
        updatedAt: Date.now(),
        messages: [],
      },
    ];
    saveAllSessions(initial, { uid });
    return initial;
  }

  let chatCloudSyncTimer = null;
  async function syncLocalChatsToCloud() {
    if (EK.crossSync && typeof EK.crossSync.syncLocalChatsToCloud === 'function') {
      try {
        return await EK.crossSync.syncLocalChatsToCloud();
      } catch (err) {
        console.warn('[EkoTutor Web] syncLocalChatsToCloud gagal:', err && (err.message || err));
      }
    } else if (EK.crossSync && typeof EK.crossSync.migrateLocalChatsToCloud === 'function') {
      try {
        return await EK.crossSync.migrateLocalChatsToCloud();
      } catch (err) {
        console.warn('[EkoTutor Web] migrateLocalChatsToCloud gagal:', err && (err.message || err));
      }
    }
    return null;
  }

  function saveAllSessions(sessions, { immediateSession = null, uid = getActiveChatUid() } = {}) {
    const scopedKey = getScopedSessionsKey(uid);
    try {
      localStorage.setItem(scopedKey, JSON.stringify(sessions));
      if (uid) localStorage.setItem(SESSIONS_OWNER_KEY, uid);
    } catch (e) {}
    if (immediateSession && EK.crossSync && typeof EK.crossSync.upsertSingleChatSession === 'function') {
      EK.crossSync.upsertSingleChatSession(immediateSession).catch((err) => {
        console.warn('[EkoTutor Web] Gagal upsert sesi aktif:', err && (err.message || err));
      });
    }
    if (EK.crossSync && typeof EK.crossSync.syncChatSessionsToCloud === 'function') {
      clearTimeout(chatCloudSyncTimer);
      chatCloudSyncTimer = setTimeout(() => {
        EK.crossSync.syncChatSessionsToCloud(sessions).catch((err) => {
          console.warn('[EkoTutor Web] Gagal syncChatSessionsToCloud:', err && (err.message || err));
        });
      }, immediateSession ? 1200 : 300);
    }
  }

  async function loadTeacherClassContext(S) {
    const user = (S && S.user) || {};
    const baseCtx = {
      role: 'teacher',
      name: String(user.name || '').trim(),
      school: String(user.schoolName || user.school || '').trim(),
      classCount: 0,
      activeClasses: [],
      totalStudents: null,
      averageScore: null,
      weakestChapters: [],
      recentTopics: [],
    };
    const ts = EK.teacherService;
    if (!user.id || !ts || typeof ts.listTeacherClasses !== 'function') return baseCtx;

    try {
      const classes = await ts.listTeacherClasses(user.id);
      const classList = Array.isArray(classes) ? classes.filter((c) => c && !c.archived) : [];
      baseCtx.classCount = classList.length;
      baseCtx.activeClasses = classList
        .slice(0, 8)
        .map((c) => `${c.name || 'Kelas'}${c.grade ? ` (Kelas ${c.grade})` : ''}`);

      if (typeof ts.listClassAssignments === 'function' && classList.length) {
        const asgLists = await Promise.all(
          classList.slice(0, 4).map((c) => ts.listClassAssignments(c.id).catch(() => []))
        );
        const flatAsgs = asgLists.flat().filter(Boolean);
        baseCtx.recentTopics = Array.from(
          new Set(flatAsgs.map((a) => String(a.title || a.chapter_title || '').trim()).filter(Boolean))
        ).slice(0, 5);
      }

      if (typeof ts.getSchoolStudentsOverview === 'function') {
        const overview = await ts.getSchoolStudentsOverview(null).catch(() => null);
        const rows = Array.isArray(overview && overview.students)
          ? overview.students
          : Array.isArray(overview)
            ? overview
            : [];
        if (rows.length) {
          baseCtx.totalStudents = rows.length;
          const scores = rows
            .map((r) => Number(r.avg_score ?? r.mastery_pct ?? r.masteryPct))
            .filter((n) => Number.isFinite(n) && n > 0);
          if (scores.length) {
            baseCtx.averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
          }
        }
      }
    } catch (err) {
      console.warn('[EkoTutor Web] Gagal memuat ringkasan konteks kelas guru:', err && (err.message || err));
    }
    return baseCtx;
  }

  function makeAutoTitle(firstUserPrompt) {
    const clean = String(firstUserPrompt || '').replace(/\s+/g, ' ').trim();
    if (!clean) return 'Percakapan Baru';
    return clean.length > 34 ? `${clean.slice(0, 34)}…` : clean;
  }

  const RAKA_AVATAR_SRC = 'assets/img/raka-ekotutor-avatar.jpg';
  const RAKA_AVATAR_FALLBACK = 'assets/mascot/01_Raka_Hero_Menyapa.png';

  function renderRakaAvatarImg(className, alt = 'Raka EkoTutor AI') {
    return `<img src="${RAKA_AVATAR_SRC}" alt="${u.esc(alt)}" class="${className}" onerror="this.onerror=null;this.src='${RAKA_AVATAR_FALLBACK}';" />`;
  }

  function renderSafeMarkdown(text) {
    const html = u.md ? u.md(text) : u.esc(text);
    const str = String(html || '');
    if (str.includes('class="md-table-wrap"')) return str;
    // Bungkus tabel Markdown bila belum dibungkus container scroll horizontal
    return str.replace(/<table(\b[^>]*)>([\s\S]*?)<\/table>/gi, '<div class="md-table-wrap"><table$1>$2</table></div>');
  }

  // Render Utama View `#tutor` dan `#teacher-tutor`
  EK.views.tutor = function (root, viewOpts = {}) {
    document.documentElement.classList.add('tutor-immersive-active');
    const getMyGrade = () =>
      typeof store.userGrade === 'function'
        ? store.userGrade()
        : Number(store.get().user.kelas || store.get().grade) || 11;
    const S = store.get();
    const isTeacher = Boolean(
      (viewOpts && viewOpts.portalRole === 'teacher') || (S && S.user && S.user.role === 'teacher')
    );
    const activeUid = getActiveChatUid();
    let teacherContext = isTeacher
      ? {
          role: 'teacher',
          name: String((S && S.user && S.user.name) || '').trim(),
          school: String((S && S.user && (S.user.schoolName || S.user.school)) || '').trim(),
          classCount: 0,
          activeClasses: [],
          totalStudents: null,
          averageScore: null,
          weakestChapters: [],
          recentTopics: [],
        }
      : null;

    const getCtx = () => {
      const myGrade = getMyGrade();
      const rawCtx = store.getTutorContext ? store.getTutorContext() : null;
      if (rawCtx && Number(rawCtx.grade_level) === myGrade) return rawCtx;
      const firstCh = ((EK.data && EK.data.chapters) || []).find((c) => c.kelas === myGrade);
      if (firstCh) {
        return {
          id: firstCh.id,
          pos_label: firstCh.pos_label || `Pos ${firstCh.chapter_order || firstCh.no}`,
          grade_level: myGrade,
          title: firstCh.title,
          summary: (firstCh.sections || [])
            .map((s) => `${s.h}: ${String(s.p || '').replace(/<[^>]+>/g, '')}`)
            .join(' ')
            .slice(0, 1200),
          subtopics: firstCh.subtopics || firstCh.tags || [],
        };
      }
      return {
        id: 'k10-1',
        pos_label: 'Pos 1',
        grade_level: myGrade,
        title: 'Konsep Dasar Ilmu Ekonomi',
        subtopics: ['Kelangkaan', 'Biaya Peluang'],
      };
    };

    let sessions = dedupeEmptySessions(loadAllSessions(activeUid));
    if (!sessions.length) {
      sessions = [
        {
          id: `sess-${Date.now()}`,
          title: 'Percakapan Baru',
          pinned: false,
          updatedAt: Date.now(),
          messages: [],
        },
      ];
    }
    let activeSessionId = sessions[0].id;
    let drawerOpen = false;
    let workbenchOpen = false;
    let hasMountedOnce = false;
    let destroyed = false;

    let activeRequestId = 0;
    let activeRequestThreadId = null;
    let activeRequestAbortCtrl = null;
    let activeRequestTimeoutId = null;
    let activeRequestThinkingMode = false;
    let activeStreamTimerId = null;
    let activeStreamingFlag = false;
    let isSendingPrompt = false;
    let lastSentPromptAt = 0;
    let editingRawIdx = -1;
    let editingDraftText = '';
    const msgAttachmentCache = new Map();
    let renderStreamRef = () => {};
    let renderHistoryRef = () => {};

    if (isTeacher) {
      loadTeacherClassContext(S).then((ctxData) => {
        if (destroyed || !ctxData) return;
        teacherContext = ctxData;
        const badgeEl = u.$('[data-teacher-ctx-pill]', root);
        if (badgeEl && ctxData.classCount > 0) {
          const tFn = (k, p) => (EK.t ? EK.t(k, p) : k);
          badgeEl.textContent = tFn('tutor.teacherContextChip', { count: ctxData.classCount });
          badgeEl.hidden = false;
        }
      });
    }

    /* State Composer Modern EkoTutor (Lampiran, Mode Berpikir, Draft Teks) */
    let draftInputText = '';
    let attachedImage = null; // { name, dataUrl, thumbUrl, sizeKb }
    let attachedDoc = null;   // { filename, text, charCount }
    let attachedChapter = null; // { id, grade, chapterTitle, summary }
    let thinkingMode = false;
    let plusMenuOpen = false;

    // Dictation state (timer, mic meter, and cancellation guards)
    const dictateState = {
      isDictating: false,
      isTranscribing: false,
      sec: 0,
      timerId: null,
      speechRec: null,
      mediaRec: null,
      stream: null,
      audioCtx: null,
      meterRaf: null,
      peakRms: 0,
      audioMeasured: false,
      cancelled: false,
    };

    /* State Mode Suara 2 Arah & Pilihan Perangkat Mikrofon */
    const MIC_SILENCE_RMS_THRESHOLD = 0.006;
    const MIN_VOICE_RECORD_MS = 400;
    const POST_TTS_COOLDOWN_MS = 400;
    const WHISPER_HALLUCINATION_RE =
      /^(?:terima kasih(?:\s+banyak|\s+(?:sudah|telah)\s+(?:menonton|menyaksikan))?|thank you(?:\s+(?:very|so)\s+much|\s+for\s+watching)?|thanks(?:\s+for\s+watching)?|subtitles?\s+by.*|amara(?:\.org)?|jangan lupa (?:like|subscribe|komen).*|subscribe(?: ya)?|sampai jumpa(?: di video (?:selanjutnya|berikutnya))?)$/i;
    const isWhisperHallucinationText = (rawText) => {
      const probe = String(rawText || '')
        .toLowerCase()
        .replace(/[\u00A0\u2000-\u200B\u202F\u3000]/g, ' ')
        .replace(/[.,!?;:'"…\-–—()\[\]{}/\\*_~`]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!probe || probe.length < 2) return true;
      return WHISPER_HALLUCINATION_RE.test(probe);
    };

    let selectedMicId = '';
    let audioInputDevices = [];
    let voiceOverlayOpen = false;
    let voicePhase = 'idle'; // 'idle' | 'recording' | 'transcribing' | 'thinking' | 'speaking'
    let voiceAuthMissing = false;
    let voiceNoticeMsg = '';
    let voiceTranscript = '';
    let voiceReplyText = '';
    let voiceMediaRec = null;
    let voiceStream = null;
    let voiceRecTimer = null;
    let voiceRecSec = 0;
    let voiceRecStartedAt = 0;
    let voiceAudioCtx = null;
    let voiceSilenceRaf = null;
    let voicePeakRms = 0;
    let voiceAudioMeasured = false;
    let voiceCancelFlag = false;
    let voiceRequestSeq = 0;
    let voiceAbortCtrl = null;
    let voiceCooldownTimer = null;
    let voiceCooldownUntil = 0;

    let syncComposerUi = () => {};
    let triggerRegenerateMsg = null;
    let triggerSaveEditMsg = null;
    let speakingMsgIdx = -1;

    const getT = (k, p) => {
      const val = EK.t ? EK.t(k, p) : k;
      return val || k;
    };

    const isGeneratingForActiveThread = () =>
      Boolean(isSendingPrompt && activeRequestThreadId && activeRequestThreadId === activeSessionId);

    const cancelActiveChatRequest = ({ showStoppedNotice = false, targetSessionId = null } = {}) => {
      const wasRunning = Boolean(isSendingPrompt || activeRequestAbortCtrl || activeStreamTimerId);
      const prevThreadId = activeRequestThreadId;
      activeRequestId += 1;
      if (activeRequestTimeoutId) {
        clearTimeout(activeRequestTimeoutId);
        activeRequestTimeoutId = null;
      }
      if (activeStreamTimerId) {
        clearTimeout(activeStreamTimerId);
        activeStreamTimerId = null;
      }
      if (activeRequestAbortCtrl) {
        const ctrl = activeRequestAbortCtrl;
        activeRequestAbortCtrl = null;
        try { ctrl.abort(); } catch (e) {}
      }
      activeRequestThreadId = null;
      activeRequestThinkingMode = false;
      activeStreamingFlag = false;
      isSendingPrompt = false;

      if (showStoppedNotice && wasRunning) {
        const targetId = targetSessionId || prevThreadId || activeSessionId;
        const targetSess = sessions.find((s) => s.id === targetId);
        if (targetSess) {
          targetSess.messages = Array.isArray(targetSess.messages) ? targetSess.messages : [];
          targetSess.messages.push({
            role: 'bot',
            isStopped: true,
            text: getT('tutor.responseStopped'),
          });
          targetSess.updatedAt = Date.now();
          saveAllSessions(sessions, { immediateSession: targetSess });
        }
        if (!destroyed) {
          renderStreamRef();
          syncComposerUi();
          const inp = u.$('[data-chat-input]', root);
          if (inp) {
            inp.disabled = false;
            inp.focus();
          }
        }
      } else if (!destroyed) {
        syncComposerUi();
      }
    };

    const computeAnalyserRms = (analyser, floatArr, byteArr) => {
      let sumSq = 0;
      let peakAbs = 0;
      if (typeof analyser.getFloatTimeDomainData === 'function' && floatArr) {
        analyser.getFloatTimeDomainData(floatArr);
        for (let i = 0; i < floatArr.length; i++) {
          const s = floatArr[i];
          sumSq += s * s;
          const a = Math.abs(s);
          if (a > peakAbs) peakAbs = a;
        }
        return { rms: Math.sqrt(sumSq / floatArr.length), peakAbs };
      }
      analyser.getByteTimeDomainData(byteArr);
      for (let i = 0; i < byteArr.length; i++) {
        const s = (byteArr[i] - 128) / 128;
        sumSq += s * s;
        const a = Math.abs(s);
        if (a > peakAbs) peakAbs = a;
      }
      return { rms: Math.sqrt(sumSq / byteArr.length), peakAbs };
    };

    const syncSpeakButtonsUi = () => {
      u.$$('[data-speak-msg]', root).forEach((btn) => {
        const idx = Number(btn.dataset.speakMsg);
        const active = idx === speakingMsgIdx;
        btn.classList.toggle('is-speaking', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.title = active ? 'Hentikan suara' : 'Dengarkan jawaban';
        btn.innerHTML = active
          ? '<i data-lucide="square" class="ic-xs"></i><span>Stop</span>'
          : '<i data-lucide="volume-2" class="ic-xs"></i><span>Dengarkan</span>';
      });
      u.icons(root);
    };

    const refreshAudioInputs = async () => {
      try {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== 'function') {
          return audioInputDevices;
        }
        const list = await navigator.mediaDevices.enumerateDevices();
        const seen = new Set();
        audioInputDevices = (list || [])
          .filter((d) => d && d.kind === 'audioinput')
          .reduce((acc, d, idx) => {
            const devId = String(d.deviceId || '');
            if (devId && seen.has(devId)) return acc;
            if (devId) seen.add(devId);
            acc.push({
              deviceId: devId,
              label: String(d.label || '').trim() || `Mikrofon ${idx + 1}`,
            });
            return acc;
          }, []);
        if (selectedMicId && !audioInputDevices.some((d) => d.deviceId === selectedMicId)) {
          selectedMicId = '';
        }
      } catch (e) {}
      return audioInputDevices;
    };

    const requestMicStream = async () => {
      const constraints = selectedMicId
        ? { audio: { deviceId: { exact: selectedMicId } } }
        : { audio: true };
      let streamObj = null;
      try {
        streamObj = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        if (selectedMicId && err && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError')) {
          selectedMicId = '';
          streamObj = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw err;
        }
      }
      await refreshAudioInputs();
      return streamObj;
    };

    const updateVoiceMicMeterDom = (normLevel) => {
      const ov = document.getElementById('ekoVoiceModeOverlay');
      if (!ov) return;
      const meter = ov.querySelector('[data-voice-mic-meter]');
      if (!meter) return;
      const level = Math.max(0, Math.min(1, Number(normLevel) || 0));
      meter.classList.toggle('is-active', level > 0.08);
      const weights = [0.55, 0.85, 1, 0.82, 0.58];
      const bars = meter.querySelectorAll('[data-mic-bar]');
      bars.forEach((bar, idx) => {
        const h = Math.round(5 + level * 20 * (weights[idx] || 0.7));
        bar.style.height = `${h}px`;
      });
    };

    const cleanSpeechText = (raw) =>
      String(raw || '')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[*_`#>|]/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();

    const stopTtsWeb = () => {
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    };

    const pickIndonesianVoice = () => {
      try {
        if (typeof window === 'undefined' || !window.speechSynthesis) return null;
        const voices = window.speechSynthesis.getVoices() || [];
        return (
          voices.find((v) => /^id[-_]id$/i.test(v.lang) && /google|natural|online|gadis|ardi/i.test(v.name)) ||
          voices.find((v) => /^id[-_]id$/i.test(v.lang)) ||
          voices.find((v) => /^id\b/i.test(v.lang)) ||
          null
        );
      } catch (e) {
        return null;
      }
    };

    const speakWebIndonesian = (text, onEnd) => {
      stopTtsWeb();
      const spoken = cleanSpeechText(text);
      if (!spoken || typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        if (onEnd) onEnd();
        return;
      }
      try {
        const utt = new SpeechSynthesisUtterance(spoken);
        utt.lang = 'id-ID';
        utt.rate = 1.02;
        utt.pitch = 1.0;
        const v = pickIndonesianVoice();
        if (v) utt.voice = v;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          if (onEnd) onEnd();
        };
        utt.onend = finish;
        utt.onerror = finish;
        window.speechSynthesis.speak(utt);
      } catch (e) {
        if (onEnd) onEnd();
      }
    };

    const stopMediaStream = (streamObj) => {
      try {
        if (streamObj && typeof streamObj.getTracks === 'function') {
          streamObj.getTracks().forEach((tr) => tr.stop());
        }
      } catch (e) {}
    };

    const stopDictationCleanup = ({ cancel = false } = {}) => {
      if (cancel) dictateState.cancelled = true;
      if (dictateState.timerId) {
        clearInterval(dictateState.timerId);
        dictateState.timerId = null;
      }
      dictateState.sec = 0;

      if (dictateState.speechRec) {
        const rec = dictateState.speechRec;
        dictateState.speechRec = null;
        try {
          rec.onresult = null;
          rec.onerror = null;
          rec.onend = null;
          if (cancel && typeof rec.abort === 'function') rec.abort();
          else rec.stop();
        } catch (e) {}
      }

      if (dictateState.meterRaf) {
        cancelAnimationFrame(dictateState.meterRaf);
        dictateState.meterRaf = null;
      }
      if (dictateState.audioCtx) {
        try { dictateState.audioCtx.close(); } catch (e) {}
        dictateState.audioCtx = null;
      }
      dictateState.peakRms = 0;
      dictateState.audioMeasured = false;

      if (dictateState.mediaRec) {
        const mr = dictateState.mediaRec;
        dictateState.mediaRec = null;
        try {
          if (cancel) mr.onstop = null;
          if (mr.state !== 'inactive') mr.stop();
        } catch (e) {}
      }

      stopMediaStream(dictateState.stream);
      dictateState.stream = null;
      dictateState.isDictating = false;
      if (cancel) dictateState.isTranscribing = false;
      syncComposerUi();
    };

    const stopVoiceRecordingCleanup = () => {
      if (voiceRecTimer) {
        clearInterval(voiceRecTimer);
        voiceRecTimer = null;
      }
      voiceRecSec = 0;
      if (voiceSilenceRaf) {
        cancelAnimationFrame(voiceSilenceRaf);
        voiceSilenceRaf = null;
      }
      if (voiceAudioCtx) {
        try { voiceAudioCtx.close(); } catch (e) {}
        voiceAudioCtx = null;
      }
      voicePeakRms = 0;
      voiceAudioMeasured = false;
      if (voiceMediaRec) {
        const mr = voiceMediaRec;
        voiceMediaRec = null;
        try {
          if (mr.state !== 'inactive') mr.stop();
        } catch (e) {}
      }
      stopMediaStream(voiceStream);
      voiceStream = null;
    };

    const cancelInFlightVoiceRequest = () => {
      voiceRequestSeq += 1;
      if (voiceAbortCtrl) {
        try { voiceAbortCtrl.abort(); } catch (e) {}
        voiceAbortCtrl = null;
      }
      if (voiceCooldownTimer) {
        clearTimeout(voiceCooldownTimer);
        voiceCooldownTimer = null;
      }
      voiceCooldownUntil = 0;
    };

    const closeVoiceOverlayCleanup = () => {
      voiceCancelFlag = true;
      cancelInFlightVoiceRequest();
      stopVoiceRecordingCleanup();
      stopTtsWeb();
      voiceOverlayOpen = false;
      voicePhase = 'idle';
      const ov = document.getElementById('ekoVoiceModeOverlay');
      if (ov) ov.remove();
    };

    const blobToBase64 = (blob) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || '');
          const idx = res.indexOf(',');
          resolve(idx >= 0 ? res.slice(idx + 1) : res);
        };
        reader.onerror = () => reject(new Error('Gagal membaca audio'));
        reader.readAsDataURL(blob);
      });

    const compressImageFile = (file) =>
      new Promise((resolve, reject) => {
        if (!file || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type || '')) {
          reject(new Error('Format gambar tidak didukung. Pilih foto JPG, PNG, atau WebP.'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('File gambar tidak valid atau rusak.'));
          img.onload = () => {
            try {
              const maxW = 1280;
              const scale = img.width > maxW ? maxW / img.width : 1;
              const w = Math.max(1, Math.round(img.width * scale));
              const h = Math.max(1, Math.round(img.height * scale));
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx2d = canvas.getContext('2d');
              ctx2d.fillStyle = '#FFFFFF';
              ctx2d.fillRect(0, 0, w, h);
              ctx2d.drawImage(img, 0, 0, w, h);

              let q = 0.8;
              let dataUrl = canvas.toDataURL('image/jpeg', q);
              while (dataUrl.length * 0.75 > 1.5 * 1024 * 1024 && q > 0.42) {
                q -= 0.12;
                dataUrl = canvas.toDataURL('image/jpeg', q);
              }
              if (dataUrl.length * 0.75 > 1.5 * 1024 * 1024) {
                reject(new Error('Ukuran gambar tetap melebihi 1.5 MB setelah kompresi.'));
                return;
              }

              const tScale = Math.min(1, 160 / Math.max(w, h));
              const tc = document.createElement('canvas');
              tc.width = Math.max(1, Math.round(w * tScale));
              tc.height = Math.max(1, Math.round(h * tScale));
              const tctx = tc.getContext('2d');
              tctx.fillStyle = '#FFFFFF';
              tctx.fillRect(0, 0, tc.width, tc.height);
              tctx.drawImage(canvas, 0, 0, tc.width, tc.height);
              const thumbUrl = tc.toDataURL('image/jpeg', 0.65);

              resolve({
                name: String(file.name || 'foto-soal.jpg').slice(0, 80),
                dataUrl,
                thumbUrl,
                sizeKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)),
              });
            } catch (err) {
              reject(new Error('Gagal mengompresi gambar.'));
            }
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });

    let pdfJsPromise = null;
    const loadPdfJsLazy = () => {
      if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
      if (pdfJsPromise) return pdfJsPromise;
      pdfJsPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        s.async = true;
        s.onload = () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve(window.pdfjsLib);
          } else {
            pdfJsPromise = null;
            reject(new Error('PDF.js gagal diinisialisasi.'));
          }
        };
        s.onerror = () => {
          pdfJsPromise = null;
          reject(new Error('Gagal memuat pembaca PDF (periksa koneksi internet).'));
        };
        document.head.appendChild(s);
      });
      return pdfJsPromise;
    };

    const extractDocumentFile = async (file) => {
      if (!file) throw new Error('File tidak ditemukan.');
      const fname = String(file.name || 'materi.txt').slice(0, 120);
      const isPdf = /\.pdf$/i.test(fname) || file.type === 'application/pdf';
      const isText = /\.(txt|md|csv)$/i.test(fname) || /^text\//i.test(file.type || '');
      if (!isPdf && !isText) {
        throw new Error('Hanya file materi PDF (.pdf) atau teks (.txt / .md) yang didukung.');
      }
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Ukuran file terlalu besar (maksimal 10 MB).');
      }

      if (isText) {
        const rawText = await file.text();
        const trimmed = String(rawText || '').replace(/\u0000/g, '').trim().slice(0, MAX_DOC_CHARS);
        if (!trimmed) throw new Error('Isi file teks kosong.');
        return { filename: fname, text: trimmed, charCount: trimmed.length };
      }

      const pdfjs = await loadPdfJsLazy();
      const arrBuf = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrBuf }).promise;
      let acc = '';
      const maxPages = Math.min(pdf.numPages || 1, 20);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const tc = await page.getTextContent();
        const line = (tc.items || []).map((it) => it.str || '').join(' ').trim();
        if (line) acc += (acc ? '\n\n' : '') + line;
        if (acc.length >= MAX_DOC_CHARS) break;
      }
      const finalTxt = acc.trim().slice(0, MAX_DOC_CHARS);
      if (finalTxt.length < 15) {
        throw new Error('PDF tampak berupa hasil scan/gambar. Unggah foto halaman soal lewat menu "Foto Soal / Gambar" ya!');
      }
      return { filename: fname, text: finalTxt, charCount: finalTxt.length };
    };

    const toggleHistoryDrawer = (force) => {
      drawerOpen = force === undefined ? !drawerOpen : !!force;
      if (drawerOpen) workbenchOpen = false;
      const sbEl = u.$('[data-tutor-sidebar]', root);
      const wbEl = u.$('[data-tutor-workbench]', root);
      sbEl?.classList.toggle('open', drawerOpen);
      sbEl?.setAttribute('aria-hidden', drawerOpen ? 'false' : 'true');
      u.$('[data-tutor-backdrop]', root)?.classList.toggle('open', drawerOpen);
      wbEl?.classList.toggle('open', workbenchOpen);
      wbEl?.setAttribute('aria-hidden', workbenchOpen ? 'false' : 'true');
      u.$('[data-workbench-backdrop]', root)?.classList.toggle('open', workbenchOpen);
    };

    const toggleWorkbenchDrawer = (force) => {
      workbenchOpen = force === undefined ? !workbenchOpen : !!force;
      if (workbenchOpen) drawerOpen = false;
      const sbEl = u.$('[data-tutor-sidebar]', root);
      const wbEl = u.$('[data-tutor-workbench]', root);
      wbEl?.classList.toggle('open', workbenchOpen);
      wbEl?.setAttribute('aria-hidden', workbenchOpen ? 'false' : 'true');
      u.$('[data-workbench-backdrop]', root)?.classList.toggle('open', workbenchOpen);
      sbEl?.classList.toggle('open', drawerOpen);
      sbEl?.setAttribute('aria-hidden', drawerOpen ? 'false' : 'true');
      u.$('[data-tutor-backdrop]', root)?.classList.toggle('open', drawerOpen);
    };

    const getActiveSession = () => {
      let found = sessions.find((s) => s.id === activeSessionId);
      if (!found) {
        found = sessions[0];
        activeSessionId = found.id;
      }
      return found;
    };

    const sortSessions = () => {
      sessions.sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
    };

    const renderView = () => {
      sortSessions();
      const myGrade = getMyGrade();
      const ctx = getCtx();

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const lc = (txt) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt) : txt);
      const rawQuickChips = QUICK_CHIPS_BY_GRADE[myGrade] || QUICK_CHIPS_BY_GRADE[11];
      const QUICK_CHIPS = isTeacher
        ? TEACHER_QUICK_CHIP_KEYS.map((key, idx) => {
            const tr = EK.t ? EK.t(key) : key;
            return tr && tr !== key ? tr : TEACHER_QUICK_CHIP_FALLBACKS[idx];
          })
        : rawQuickChips.map((chipTxt, idx) => {
            const key = `tutor.chip.g${myGrade}.${idx + 1}`;
            const tr = EK.t ? EK.t(key) : key;
            return tr && tr !== key ? tr : lc(chipTxt);
          });
      const rawCalcOpts = CALC_OPTIONS_BY_GRADE[myGrade] || CALC_OPTIONS_BY_GRADE[11];
      const gradeCalcOpts = rawCalcOpts.map((opt) => {
        const key = `tutor.calcOpt.${opt.id}`;
        const tr = EK.t ? EK.t(key) : key;
        return { id: opt.id, label: tr && tr !== key ? tr : lc(opt.label) };
      });
      const gradeChapters = ((EK.data && EK.data.chapters) || []).filter((c) => c.kelas === myGrade);

      const shellAnimClass = hasMountedOnce ? '' : 'view-enter ';
      hasMountedOnce = true;

      root.innerHTML = `
        <div class="${shellAnimClass}tutor-modern-shell">
          <!-- Slide-Over Left Drawer: Riwayat Percakapan (TERTUTUP DEFAULT) -->
          <div class="tutor-drawer-overlay ${drawerOpen ? 'open' : ''}" data-tutor-backdrop></div>
          <aside class="tutor-drawer-left ${drawerOpen ? 'open' : ''}" data-tutor-sidebar aria-label="Riwayat Obrolan" aria-hidden="${drawerOpen ? 'false' : 'true'}">
            <div class="tutor-drawer-head">
              <button type="button" data-new-chat-btn class="btn btn-primary btn-sm flex-1">
                <i data-lucide="square-pen" class="ic-xs"></i><span>${u.esc(t('tutor.newChat'))}</span>
              </button>
              <button type="button" data-close-history-drawer class="tutor-top-icon-btn" aria-label="${u.esc(t('common.close'))}">
                <i data-lucide="x"></i>
              </button>
            </div>
            <div class="tutor-history-head" data-history-head>${u.esc(t('tutor.allChats'))} (${sessions.length})</div>
            <div class="tutor-history-list" data-history-list></div>
          </aside>

          <!-- Slide-Over Right Drawer: Alat Hitung & Generator Kuis (TERTUTUP DEFAULT) -->
          <div class="tutor-drawer-overlay ${workbenchOpen ? 'open' : ''}" data-workbench-backdrop></div>
          <aside class="tutor-drawer-right ${workbenchOpen ? 'open' : ''}" data-tutor-workbench aria-label="Alat Bantu Hitung Ekonomi" aria-hidden="${workbenchOpen ? 'false' : 'true'}">
            <div class="tutor-drawer-head">
              <div class="flex items-center gap-2 min-w-0">
                <i data-lucide="calculator" class="ic-sm c-emerald"></i>
                <span class="fw-9 t-md c-ink truncate">${u.esc(t('tutor.calcAndQuiz'))}</span>
              </div>
              <button type="button" data-close-workbench-sheet class="tutor-top-icon-btn" aria-label="${u.esc(t('common.close'))}">
                <i data-lucide="x"></i>
              </button>
            </div>
            <div class="tutor-drawer-body stack-4">
              <div class="card card-pad t-indigo">
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <div class="eyebrow">Pengecek Hitungan</div>
                    <h3 class="h-card c-ink">Kalkulator Ekonomi</h3>
                  </div>
                  <span class="badge t-indigo">Kelas ${myGrade}</span>
                </div>
                <label class="label">Pilih Rumus</label>
                <select data-calc-type class="input mb-3">
                  ${gradeCalcOpts.map((opt) => `<option value="${opt.id}">${u.esc(opt.label)}</option>`).join('')}
                </select>
                <div data-calc-fields class="stack-3"></div>
                <div data-calc-preview class="calc-result mt-4"></div>
                <button type="button" data-run-calc class="btn btn-indigo btn-block mt-3">
                  <i data-lucide="list-checks"></i><span>Kirim ke Obrolan EkoTutor</span>
                </button>
              </div>

              <div class="card card-pad ${u.gradeClass(myGrade)}">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <div class="eyebrow">Latihan HOTS · Kelas ${myGrade}</div>
                    <h3 class="h-card c-ink mt-1">Generator Kuis AI</h3>
                  </div>
                  <span class="badge badge-solid">HOTS</span>
                </div>
                <button type="button" data-gen-auto-quiz="${u.esc(ctx.id)}" class="btn btn-primary btn-sm btn-block mb-3">
                  <i data-lucide="wand-sparkles"></i><span>Buat Soal Otomatis (${u.esc(ctx.pos_label)})</span>
                </button>
                <div class="t-xs fw-8 c-muted uppercase mb-2">Tanya Cepat per Bab</div>
                <div class="tutor-quick-chapters">
                  ${gradeChapters
                    .map((c) => {
                      const locTitle = lc(cleanChapterTitle(c.title));
                      return `<button type="button" data-chip="${u.esc(`Jelaskan konsep inti dan 1 contoh soal untuk bab ${locTitle}`)}" class="chip" title="${u.esc(locTitle)}"><span>Bab ${c.no}: ${u.esc(locTitle)}</span></button>`;
                    })
                    .join('')}
                </div>
              </div>
            </div>
          </aside>

          <!-- RUANG CHAT UTAMA LEGA 100% (ALA CHATGPT / GEMINI) -->
          <section class="tutor-chat-canvas">
            <!-- 1 Topbar Tipis Minimalis (52px) -->
            <header class="tutor-topbar-slim">
              <div class="tutor-topbar-left">
                <button type="button" data-toggle-history-drawer class="tutor-top-icon-btn" title="${u.esc(t('tutor.historyTitle'))}" aria-label="${u.esc(t('tutor.openHistoryAria'))}">
                  <i data-lucide="panel-left"></i>
                </button>
                <button type="button" data-new-chat-btn class="tutor-top-icon-btn" title="${u.esc(t('tutor.newChat'))}" aria-label="${u.esc(t('tutor.newChat'))}">
                  <i data-lucide="square-pen"></i>
                </button>
                <div class="tutor-topbar-title-group">
                  <span class="tutor-topbar-title">EkoTutor AI</span>
                  <span class="tutor-grade-pill">${u.esc(isTeacher ? t('tutor.teacherBadge') : t('common.gradeLabel', { grade: myGrade }))}</span>
                  ${
                    isTeacher
                      ? `<span class="tutor-grade-pill" data-teacher-ctx-pill ${teacherContext && teacherContext.classCount > 0 ? '' : 'hidden'}>${
                          teacherContext && teacherContext.classCount > 0
                            ? u.esc(t('tutor.teacherContextChip', { count: teacherContext.classCount }))
                            : ''
                        }</span>`
                      : ''
                  }
                </div>
              </div>
              <div class="tutor-topbar-right">
                <span class="ekm-quota-slot" data-ekotutor-quota-slot></span>
                ${
                  !isTeacher
                    ? `<button type="button" data-open-soluna-3d class="tutor-top-pill-btn tutor-soluna-pill-btn" title="${u.esc(t('tutor.solunaModeTip'))}" aria-label="${u.esc(t('tutor.solunaMode'))}">
                  <i data-lucide="sun-moon"></i><span>${u.esc(t('tutor.solunaMode'))}</span>
                </button>`
                    : ''
                }
                <button type="button" data-toggle-workbench-sheet class="tutor-top-pill-btn" title="${u.esc(t('tutor.calcAndQuiz'))}" aria-label="${u.esc(t('tutor.calcAndQuiz'))}">
                  <i data-lucide="calculator"></i><span>${u.esc(t('tutor.calcAndQuiz'))}</span>
                </button>
                <button type="button" data-clear-chat class="tutor-top-icon-btn" title="${u.esc(t('tutor.resetChat'))}" aria-label="${u.esc(t('tutor.resetChat'))}">
                  <i data-lucide="rotate-ccw"></i>
                </button>
              </div>
            </header>

            <!-- Area Stream Pesan Terpusat (max-width: 820px) -->
            <div class="tutor-stream-scroll" data-stream-scroll>
              <div class="tutor-stream-inner" data-stream></div>
            </div>

            <!-- Composer Kapsul Modern Terpusat (max-width: 820px) -->
            <div class="tutor-composer-dock">
              ${
                !isTeacher
                  ? `
                <div class="tutor-starter-chips" data-tutor-starter-chips hidden aria-label="${u.esc(t('tutor.starterAria'))}">
                  <button type="button" class="tutor-starter-chip" data-chip="${u.esc(t('tutor.starterChip1'))}">
                    <i data-lucide="sparkles" class="ic-xs" aria-hidden="true"></i>
                    <span data-i18n-static="true">${u.esc(t('tutor.starterChip1'))}</span>
                  </button>
                  <button type="button" class="tutor-starter-chip" data-chip="${u.esc(t('tutor.starterChip2'))}">
                    <i data-lucide="sparkles" class="ic-xs" aria-hidden="true"></i>
                    <span data-i18n-static="true">${u.esc(t('tutor.starterChip2'))}</span>
                  </button>
                </div>`
                  : ''
              }
              <form data-chat-form class="tutor-composer-inner">
                <input type="file" data-file-image accept="image/jpeg,image/png,image/webp" hidden />
                <input type="file" data-file-doc accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" hidden />

                <div class="tutor-composer-card">
                  <!-- Baris Lampiran Aktif (kondisional) -->
                  <div class="tutor-attach-bar" data-attach-bar hidden></div>

                  <!-- Indikator Dikte (strictly hidden kecuali isDictating / isTranscribing!) -->
                  <div class="tutor-dictate-status" data-dictate-status hidden></div>

                  <!-- Input Teks Multi-Baris Auto-Expand -->
                  <textarea
                    data-chat-input
                    class="tutor-composer-input"
                    rows="1"
                    placeholder="${u.esc(isTeacher ? t('tutor.teacherPlaceholder') : t('tutor.inputPlaceholder'))}"
                    autocomplete="off"
                  ></textarea>

                  <!-- Baris Aksi Bawah -->
                  <div class="tutor-composer-bar">
                    <div class="tutor-composer-left">
                      <div class="tutor-plus-wrap">
                        <button type="button" class="tutor-icon-btn tutor-plus-btn" data-plus-btn title="${u.esc(t('tutor.attachTitle'))}" aria-label="${u.esc(t('tutor.attachAria'))}" aria-expanded="false">
                          <i data-lucide="plus"></i>
                        </button>
                        <div class="tutor-plus-popover" data-plus-popover hidden role="menu">
                          <button type="button" class="tutor-plus-item" data-pick-image role="menuitem">
                            <span class="tutor-plus-ico is-emerald"><i data-lucide="image"></i></span>
                            <span class="tutor-plus-txt">
                              <b>${u.esc(t('tutor.attachImageTitle'))}</b>
                              <small>${u.esc(t('tutor.attachImageDesc'))}</small>
                            </span>
                          </button>
                          <button type="button" class="tutor-plus-item" data-pick-doc role="menuitem">
                            <span class="tutor-plus-ico is-indigo"><i data-lucide="file-text"></i></span>
                            <span class="tutor-plus-txt">
                              <b>${u.esc(t('tutor.attachDocTitle'))}</b>
                              <small>${u.esc(t('tutor.attachDocDesc'))}</small>
                            </span>
                          </button>
                          <button type="button" class="tutor-plus-item" data-pick-chapter role="menuitem">
                            <span class="tutor-plus-ico is-amber"><i data-lucide="book-open"></i></span>
                            <span class="tutor-plus-txt">
                              <b>${u.esc(t('tutor.attachChapterTitle'))}</b>
                              <small>${u.esc(t('tutor.attachChapterSub'))}</small>
                            </span>
                          </button>
                        </div>
                      </div>

                      <button type="button" class="tutor-think-chip ${thinkingMode ? 'active' : ''}" data-thinking-toggle aria-pressed="${thinkingMode ? 'true' : 'false'}" title="${u.esc(t('tutor.thinkingMode'))}">
                        <span aria-hidden="true">🧠</span><span>${u.esc(t('tutor.thinkingMode'))}</span>
                      </button>
                    </div>

                    <div class="tutor-composer-right">
                      <button type="button" class="tutor-icon-btn tutor-mic-btn" data-dictate-btn title="Dikte suara ke teks" aria-label="Dikte suara ke teks">
                        <i data-lucide="mic"></i>
                      </button>

                      <!-- 1 Tombol Aksi Utama Bulat: Siswa (Mode Suara <-> Kirim <-> Stop), Guru (Kirim <-> Stop) -->
                      ${
                        !isTeacher
                          ? `<button type="button" class="tutor-primary-action-btn is-voice" data-voice-mode-btn title="${u.esc(t('tutor.voiceMode'))}" aria-label="${u.esc(t('tutor.voiceMode'))}">
                        <i data-lucide="audio-lines"></i>
                      </button>`
                          : ''
                      }
                      <button type="submit" class="tutor-primary-action-btn is-send" data-send-btn title="${u.esc(t('tutor.sendBtn'))}" aria-label="${u.esc(t('tutor.sendBtn'))}" ${isTeacher ? 'disabled' : 'hidden'}>
                        <i data-lucide="arrow-up"></i>
                      </button>
                      <button type="button" class="tutor-primary-action-btn is-stop" data-stop-btn title="${u.esc(t('tutor.stopResponse'))}" aria-label="${u.esc(t('tutor.stopResponse'))}" hidden>
                        <span class="tutor-stop-square" aria-hidden="true"></span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </section>
        </div>`;

      const streamScroll = u.$('[data-stream-scroll]', root);
      const stream = u.$('[data-stream]', root);
      const input = u.$('[data-chat-input]', root);
      const calcType = u.$('[data-calc-type]', root);
      const calcFields = u.$('[data-calc-fields]', root);
      const calcPreview = u.$('[data-calc-preview]', root);
      const historyListEl = u.$('[data-history-list]', root);

      if (EK.monetizationUi && EK.monetization) {
        const qSlot = u.$('[data-ekotutor-quota-slot]', root);
        if (qSlot) {
          EK.monetizationUi.renderQuotaPillInto(qSlot, EK.monetization.getState(), 'ekotutor');
        }
      }

      if (input && draftInputText) {
        input.value = draftInputText;
      }

      const renderHistoryList = () => {
        if (!historyListEl) return;
        sortSessions();
        const headEl = u.$('[data-history-head]', root);
        if (headEl) headEl.textContent = `${t('tutor.allChats')} (${sessions.length})`;
        historyListEl.innerHTML = sessions
          .map(
            (sess) => `
          <div class="tutor-history-item ${sess.id === activeSessionId ? 'active' : ''}" data-select-session="${u.esc(sess.id)}">
            <div class="tutor-history-title" title="${u.esc(sess.title)}">
              ${sess.pinned ? '<i data-lucide="pin" class="ic-xs c-gold"></i>' : '<i data-lucide="message-square" class="ic-xs c-muted"></i>'}
              <span class="truncate">${u.esc(sess.title || 'Percakapan Baru')}</span>
            </div>
            <div class="tutor-history-actions">
              <button type="button" class="hist-act-btn ${sess.pinned ? 'pinned' : ''}" data-pin-session="${u.esc(sess.id)}" title="${sess.pinned ? 'Lepas sematan' : 'Sematkan'}"><i data-lucide="pin" class="ic-xs"></i></button>
              <button type="button" class="hist-act-btn del" data-del-session="${u.esc(sess.id)}" title="Hapus"><i data-lucide="trash-2" class="ic-xs"></i></button>
            </div>
          </div>`
          )
          .join('');
        u.icons(historyListEl);
      };

      const isNearBottom = () => {
        if (!streamScroll) return true;
        return streamScroll.scrollHeight - streamScroll.scrollTop - streamScroll.clientHeight < 120;
      };

      const scrollChatToBottom = ({ onlyIfNear = false } = {}) => {
        if (!streamScroll) return;
        if (onlyIfNear && !isNearBottom()) return;
        streamScroll.scrollTop = streamScroll.scrollHeight;
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            if (streamScroll && (!onlyIfNear || isNearBottom())) {
              streamScroll.scrollTop = streamScroll.scrollHeight;
            }
          });
        }
      };

      const renderBotThinkingHtml = (isHotsMode) => `
        <div class="tutor-avatar-ring-wrap is-thinking">
          <div class="tutor-bot-avatar is-raka">${renderRakaAvatarImg('tutor-raka-img', 'Raka EkoTutor AI')}</div>
        </div>
        <div class="tutor-bot-editorial">
          <div class="tutor-bot-head">
            <span class="tutor-bot-name">EkoTutor AI</span>
            ${isHotsMode ? '<span class="tutor-hots-pill">HOTS</span>' : ''}
          </div>
          <div class="tutor-bot-md md">
            <div class="tutor-thinking-shimmer">${
              isTeacher
                ? u.esc(t('tutor.teacherThinking'))
                : isHotsMode
                  ? u.esc(t('tutor.thinkingDeep'))
                  : u.esc(t('tutor.thinkingNormal'))
            }</div>
          </div>
        </div>`;

      const renderUserAttachmentsHtml = (meta) => {
        if (!meta || typeof meta !== 'object') return '';
        const parts = [];
        const safeImg = meta.imageThumb
          ? typeof u.safeUrl === 'function'
            ? u.safeUrl(meta.imageThumb, { allowDataImage: true })
            : ''
          : '';
        if (safeImg) {
          parts.push(`<img src="${u.esc(safeImg)}" alt="Foto soal" class="tutor-msg-thumb" loading="lazy" />`);
        }
        const chips = [];
        if (meta.docName) chips.push(`<span class="tutor-msg-chip">📄 ${u.esc(meta.docName)}</span>`);
        if (meta.chapterLabel) chips.push(`<span class="tutor-msg-chip">📚 ${u.esc(meta.chapterLabel)}</span>`);
        if (meta.thinkingMode) chips.push(`<span class="tutor-msg-chip">🧠 Berpikir HOTS</span>`);
        if (meta.voiceMode) chips.push(`<span class="tutor-msg-chip">🎙️ Mode Suara</span>`);
        if (chips.length) parts.push(`<div class="tutor-msg-chips">${chips.join('')}</div>`);
        return parts.length ? `<div class="tutor-msg-attachments">${parts.join('')}</div>` : '';
      };

      const renderStream = () => {
        const curSess = getActiveSession();
        const rawMsgs = Array.isArray(curSess.messages) ? curSess.messages : [];
        const hasUserMsg = rawMsgs.some((m) => m && m.role === 'user');
        const starterChipsEl = u.$('[data-tutor-starter-chips]', root);
        if (starterChipsEl) {
          starterChipsEl.hidden = Boolean(isTeacher || hasUserMsg || isGeneratingForActiveThread());
        }
        const visibleEntries = [];
        rawMsgs.forEach((m, rawIdx) => {
          if (!isLegacyWelcomeMsg(m, rawIdx, hasUserMsg)) {
            visibleEntries.push({ m, rawIdx });
          }
        });

        if (!visibleEntries.length && !isGeneratingForActiveThread()) {
          const activeLang = (EK.i18n && typeof EK.i18n.getLang === 'function' ? EK.i18n.getLang() : 'id') || 'id';
          const dynamicWelcomeSub =
            activeLang === 'id'
              ? buildTutorWelcomeMessage({
                  firstName: String((S && S.user && S.user.name) || '').trim().split(/\s+/)[0] || (isTeacher ? 'Pendidik' : 'Pendaki'),
                  grade: myGrade,
                  isTeacher,
                }).replace(/\*\*/g, '')
              : (isTeacher ? t('tutor.teacherSubtitle') : t('tutor.subtitle', { grade: myGrade }));
          stream.innerHTML = `
            <div class="tutor-empty-hero">
              <div class="tutor-empty-mascot is-raka-circle">
                ${renderRakaAvatarImg('tutor-empty-raka-img', isTeacher ? 'EkoTutor AI Asisten Pendidik' : 'Maskot Raka EkoTutor AI')}
              </div>
              <h2 class="tutor-empty-title" data-i18n-static="true">${u.esc(isTeacher ? t('tutor.teacherWelcomeTitle') : t('tutor.welcomeTitle'))}</h2>
              <p class="tutor-empty-sub" data-i18n-static="true">${u.esc(dynamicWelcomeSub)}</p>
              <div class="tutor-empty-grid">
                ${QUICK_CHIPS.slice(0, isTeacher ? 6 : 4)
                  .map(
                    (c) => `
                  <button type="button" data-chip="${u.esc(c)}" class="tutor-prompt-card">
                    <i data-lucide="sparkles" class="ic-xs tutor-prompt-ico"></i>
                    <span>${u.esc(c)}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>`;
          u.icons(stream);
          return;
        }

        const rowsHtml = visibleEntries
          .map(({ m, rawIdx }, idx) => {
            if (m.role === 'user') {
              const attachHtml = renderUserAttachmentsHtml(m.meta);
              if (editingRawIdx === rawIdx) {
                return `
                  <div class="tutor-row-user is-editing" data-user-raw="${rawIdx}">
                    <div class="tutor-edit-card">
                      ${attachHtml}
                      <textarea class="tutor-edit-textarea" data-edit-textarea rows="2" placeholder="${u.esc(t('tutor.editPlaceholder'))}">${u.esc(editingDraftText)}</textarea>
                      <div class="tutor-edit-actions">
                        <button type="button" class="tutor-edit-btn is-cancel" data-edit-cancel>${u.esc(t('common.cancel'))}</button>
                        <button type="button" class="tutor-edit-btn is-save" data-edit-save="${rawIdx}">${u.esc(t('tutor.saveAndSend'))}</button>
                      </div>
                    </div>
                  </div>`;
              }
              return `
                <div class="tutor-row-user" data-user-raw="${rawIdx}">
                  <div class="tutor-user-col">
                    <div class="tutor-bubble-user">
                      ${attachHtml}
                      <div class="tutor-user-text">${u.esc(m.text)}</div>
                    </div>
                    <div class="tutor-user-actions">
                      <button type="button" class="tutor-act-btn" data-copy-user-msg="${rawIdx}" title="${u.esc(t('tutor.copyBtn'))}" aria-label="${u.esc(t('tutor.copyBtn'))}">
                        <i data-lucide="copy" class="ic-xs"></i><span>${u.esc(t('tutor.copyBtn'))}</span>
                      </button>
                      <button type="button" class="tutor-act-btn" data-edit-user-msg="${rawIdx}" title="${u.esc(t('tutor.editPrompt'))}" aria-label="${u.esc(t('tutor.editPrompt'))}">
                        <i data-lucide="pencil" class="ic-xs"></i><span>${u.esc(t('tutor.editBtn'))}</span>
                      </button>
                    </div>
                  </div>
                </div>`;
            }
            if (m.isStopped) {
              return `
                <div class="tutor-row-bot is-stopped-row">
                  <div class="tutor-bot-avatar is-stopped"><i data-lucide="square"></i></div>
                  <div class="tutor-bot-editorial">
                    <div class="tutor-stopped-note">${u.esc(t('tutor.responseStopped'))}</div>
                  </div>
                </div>`;
            }
            if (m.isError) {
              return `
                <div class="tutor-row-bot">
                  <div class="tutor-bot-avatar is-error"><i data-lucide="alert-triangle"></i></div>
                  <div class="tutor-bot-editorial">
                    <div class="tutor-bot-head">
                      <span class="tutor-bot-name">EkoTutor AI</span>
                    </div>
                    <div class="tutor-error-box">${u.esc(m.text)}</div>
                  </div>
                </div>`;
            }
            const isHotsReply = Boolean(m.meta && m.meta.thinkingMode);
            const isSpeakingThis = speakingMsgIdx === idx;
            return `
              <div class="tutor-row-bot" data-bot-idx="${idx}">
                <div class="tutor-avatar-ring-wrap">
                  <div class="tutor-bot-avatar is-raka">${renderRakaAvatarImg('tutor-raka-img', 'Raka EkoTutor AI')}</div>
                </div>
                <div class="tutor-bot-editorial">
                  <div class="tutor-bot-head">
                    <span class="tutor-bot-name">EkoTutor AI</span>
                    ${isHotsReply ? '<span class="tutor-hots-pill">HOTS</span>' : ''}
                  </div>
                  <div class="tutor-bot-md md">${renderSafeMarkdown(m.text)}</div>
                  <div class="tutor-bot-actions">
                    <button type="button" class="tutor-act-btn" data-copy-msg="${idx}" title="${u.esc(t('tutor.copyBtn'))}">
                      <i data-lucide="copy" class="ic-xs"></i><span>${u.esc(t('tutor.copyBtn'))}</span>
                    </button>
                    <button type="button" class="tutor-act-btn ${isSpeakingThis ? 'is-speaking' : ''}" data-speak-msg="${idx}" aria-pressed="${isSpeakingThis ? 'true' : 'false'}" title="${u.esc(isSpeakingThis ? t('tutor.stopSpeakBtn') : t('tutor.listenBtn'))}">
                      <i data-lucide="${isSpeakingThis ? 'square' : 'volume-2'}" class="ic-xs"></i><span>${u.esc(isSpeakingThis ? t('tutor.stopSpeakBtn') : t('tutor.listenBtn'))}</span>
                    </button>
                    <button type="button" class="tutor-act-btn" data-regen-msg="${idx}" title="${u.esc(t('tutor.regenBtn'))}">
                      <i data-lucide="rotate-cw" class="ic-xs"></i><span>${u.esc(t('tutor.regenBtn'))}</span>
                    </button>
                  </div>
                </div>
              </div>`;
          })
          .join('');

        const thinkingRowHtml =
          isGeneratingForActiveThread() && !activeStreamingFlag
            ? `<div class="tutor-row-bot" data-live-thinking-row>${renderBotThinkingHtml(activeRequestThinkingMode)}</div>`
            : '';

        stream.innerHTML = rowsHtml + thinkingRowHtml;
        u.icons(stream);
        if (editingRawIdx >= 0) {
          const editTa = u.$('[data-edit-textarea]', stream);
          if (editTa) {
            editTa.style.height = 'auto';
            editTa.style.height = `${Math.min(200, Math.max(54, editTa.scrollHeight))}px`;
            editTa.focus();
            editTa.setSelectionRange(editTa.value.length, editTa.value.length);
          }
        } else {
          scrollChatToBottom();
        }
      };

      renderStreamRef = renderStream;
      renderHistoryRef = renderHistoryList;

      syncComposerUi = () => {
        const attachBar = u.$('[data-attach-bar]', root);
        const sendBtn = u.$('[data-send-btn]', root);
        const voiceBtn = u.$('[data-voice-mode-btn]', root);
        const stopBtn = u.$('[data-stop-btn]', root);
        const thinkBtn = u.$('[data-thinking-toggle]', root);
        const micBtn = u.$('[data-dictate-btn]', root);
        const dictStatus = u.$('[data-dictate-status]', root);
        const popEl = u.$('[data-plus-popover]', root);
        const plusBtn = u.$('[data-plus-btn]', root);

        if (popEl) popEl.hidden = !plusMenuOpen;
        if (plusBtn) plusBtn.setAttribute('aria-expanded', plusMenuOpen ? 'true' : 'false');

        if (thinkBtn) {
          thinkBtn.classList.toggle('active', thinkingMode);
          thinkBtn.setAttribute('aria-pressed', thinkingMode ? 'true' : 'false');
        }

        if (attachBar) {
          const items = [];
          if (attachedImage) {
            const safeThumb =
              typeof u.safeUrl === 'function' ? u.safeUrl(attachedImage.thumbUrl, { allowDataImage: true }) : '';
            items.push(`
              <div class="tutor-attach-chip is-img">
                ${safeThumb ? `<img src="${u.esc(safeThumb)}" alt="" class="tutor-attach-thumb" />` : ''}
                <span class="tutor-attach-lbl">${u.esc(attachedImage.name)} <small>(${attachedImage.sizeKb} KB)</small></span>
                <button type="button" class="tutor-attach-x" data-clear-img aria-label="Hapus gambar">×</button>
              </div>`);
          }
          if (attachedDoc) {
            items.push(`
              <div class="tutor-attach-chip is-doc">
                <span>📄</span>
                <span class="tutor-attach-lbl">${u.esc(attachedDoc.filename)} <small>(${u.num(attachedDoc.charCount)} kar)</small></span>
                <button type="button" class="tutor-attach-x" data-clear-doc aria-label="Hapus dokumen">×</button>
              </div>`);
          }
          if (attachedChapter) {
            items.push(`
              <div class="tutor-attach-chip is-curr">
                <span>📚</span>
                <span class="tutor-attach-lbl">Kls ${u.esc(String(attachedChapter.grade))} · ${u.esc(attachedChapter.chapterTitle)}</span>
                <button type="button" class="tutor-attach-x" data-clear-curr aria-label="Hapus bab kurikulum">×</button>
              </div>`);
          }
          attachBar.innerHTML = items.join('');
          attachBar.hidden = items.length === 0;
        }

        const showDictBar = dictateState.isDictating || dictateState.isTranscribing;
        if (micBtn) {
          micBtn.classList.toggle('is-recording', dictateState.isDictating);
          micBtn.disabled = dictateState.isTranscribing;
        }
        if (dictStatus) {
          if (showDictBar) {
            const mm = Math.floor(dictateState.sec / 60);
            const ss = String(dictateState.sec % 60).padStart(2, '0');
            const label = dictateState.isTranscribing
              ? 'Mengubah suara ke teks...'
              : `Mendengarkan (${mm}:${ss}) — ketuk mikrofon untuk selesai`;
            const existingLabel = dictStatus.querySelector('[data-dictate-label]');
            const hasMeter = Boolean(dictStatus.querySelector('[data-dictate-meter-fill]'));
            const needsMeter = dictateState.isDictating && Boolean(dictateState.mediaRec);
            if (!dictStatus.hidden && existingLabel && hasMeter === needsMeter) {
              existingLabel.textContent = label;
            } else {
              dictStatus.innerHTML = `
                <span class="tutor-rec-dot" aria-hidden="true"></span>
                ${needsMeter ? '<span class="tutor-dictate-meter" aria-hidden="true"><span class="tutor-dictate-meter-fill" data-dictate-meter-fill></span></span>' : ''}
                <span data-dictate-label>${u.esc(label)}</span>
                <button type="button" class="tutor-dictate-stop" data-dictate-cancel>Batal</button>`;
              dictStatus.hidden = false;
            }
          } else {
            dictStatus.innerHTML = '';
            dictStatus.hidden = true;
          }
        }

        const isGenerating = isGeneratingForActiveThread();
        const curText = input ? input.value : draftInputText;
        const hasInputOrAttach = Boolean((curText && curText.trim()) || attachedImage || attachedDoc || attachedChapter);
        if (stopBtn) stopBtn.hidden = !isGenerating;
        if (isTeacher) {
          if (sendBtn) {
            sendBtn.hidden = isGenerating;
            sendBtn.disabled = !hasInputOrAttach;
          }
          if (voiceBtn) voiceBtn.hidden = true;
        } else {
          if (sendBtn) {
            sendBtn.hidden = isGenerating || !hasInputOrAttach;
            sendBtn.disabled = false;
          }
          if (voiceBtn) voiceBtn.hidden = isGenerating || hasInputOrAttach;
        }

        if (input) {
          input.disabled = false;
          input.style.height = 'auto';
          input.style.height = `${Math.min(144, Math.max(26, input.scrollHeight))}px`;
        }
      };

      const animateStreamingEditorial = (targetEl, fullText, { reqId, reqThreadId }, onComplete) => {
        if (activeStreamTimerId) {
          clearTimeout(activeStreamTimerId);
          activeStreamTimerId = null;
        }
        const isStillValid = () =>
          !destroyed && reqId === activeRequestId && activeSessionId === reqThreadId;

        if (!isStillValid()) return;
        const tokens = String(fullText || '').split(/(?<=\s)/);
        if (tokens.length <= 4) {
          const shouldScroll = isNearBottom();
          targetEl.innerHTML = renderSafeMarkdown(fullText);
          if (shouldScroll) scrollChatToBottom({ onlyIfNear: true });
          if (onComplete && isStillValid()) onComplete();
          return;
        }

        let currentIdx = 0;
        const stepSize = Math.max(3, Math.ceil(tokens.length / 26));

        const tick = () => {
          activeStreamTimerId = null;
          if (!isStillValid()) return;
          const shouldScroll = isNearBottom();
          currentIdx = Math.min(tokens.length, currentIdx + stepSize);
          targetEl.innerHTML = renderSafeMarkdown(tokens.slice(0, currentIdx).join(''));
          if (shouldScroll) scrollChatToBottom({ onlyIfNear: true });

          if (currentIdx < tokens.length) {
            activeStreamTimerId = setTimeout(tick, 18);
          } else if (onComplete && isStillValid()) {
            onComplete();
          }
        };

        tick();
      };

      const runChatCompletionForThread = async ({
        targetSess,
        promptText,
        historyMsgs,
        imageBase64 = null,
        documentContext = null,
        curriculumContext = null,
        useThinking = false,
        isVoiceCall = false,
        skipCooldown = false,
        awardXp = true,
      }) => {
        const reqThreadId = targetSess.id;
        const reqId = ++activeRequestId;
        const abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        let clientGuardTimedOut = false;

        activeRequestAbortCtrl = abortCtrl;
        activeRequestThreadId = reqThreadId;
        activeRequestThinkingMode = Boolean(useThinking);
        activeStreamingFlag = false;
        isSendingPrompt = true;

        if (activeRequestTimeoutId) clearTimeout(activeRequestTimeoutId);
        activeRequestTimeoutId = setTimeout(() => {
          if (reqId !== activeRequestId) return;
          clientGuardTimedOut = true;
          if (abortCtrl) {
            try { abortCtrl.abort(); } catch (e) {}
          }
        }, CLIENT_CHAT_TIMEOUT_MS + 300);

        syncComposerUi();
        renderHistoryList();
        renderStream();

        let genRes = null;
        try {
          genRes =
            EK.ai && typeof EK.ai.generateChatCompletion === 'function'
              ? await EK.ai.generateChatCompletion({
                  prompt: promptText,
                  history: historyMsgs,
                  tutorContext: null,
                  userRole: isTeacher ? 'teacher' : 'student',
                  teacherContext: isTeacher ? teacherContext : null,
                  imageBase64,
                  documentContext,
                  curriculumContext,
                  thinkingMode: Boolean(useThinking),
                  voiceMode: Boolean(isVoiceCall),
                  timeoutMs: CLIENT_CHAT_TIMEOUT_MS,
                  signal: abortCtrl ? abortCtrl.signal : null,
                  skipCooldown: Boolean(skipCooldown || isVoiceCall),
                })
              : { ok: false, error: 'Modul EkoTutor AI (`ai-config.js`) belum dimuat.' };
        } catch (err) {
          if (abortCtrl && abortCtrl.signal.aborted && !clientGuardTimedOut) {
            genRes = { ok: false, aborted: true, error: '' };
          } else {
            genRes = {
              ok: false,
              timeout: clientGuardTimedOut,
              error: clientGuardTimedOut
                ? t('tutor.timeoutError')
                : err?.message || 'Gagal menghubungi server EkoTutor AI.',
            };
          }
        } finally {
          if (reqId === activeRequestId && activeRequestTimeoutId) {
            clearTimeout(activeRequestTimeoutId);
            activeRequestTimeoutId = null;
          }
        }

        if (destroyed || reqId !== activeRequestId || activeSessionId !== reqThreadId) {
          return null;
        }
        const liveSess = sessions.find((s) => s.id === reqThreadId);
        if (!liveSess) {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          syncComposerUi();
          return null;
        }

        if (genRes && genRes.aborted && !clientGuardTimedOut) {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          syncComposerUi();
          return null;
        }

        if (genRes && genRes.code === 'AI_QUOTA_EXCEEDED') {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeRequestThinkingMode = false;
          if (EK.monetization && typeof EK.monetization.applyQuotaExceeded === 'function') {
            EK.monetization.applyQuotaExceeded(
              genRes.quotaExceeded || {
                code: 'AI_QUOTA_EXCEEDED',
                feature: 'ekotutor',
                error: genRes.error || '',
              }
            );
          }
          renderStream();
          syncComposerUi();
          return { ok: false, code: 'AI_QUOTA_EXCEEDED', error: genRes.error || '' };
        }

        if (!genRes || !genRes.ok || !genRes.answer) {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeRequestThinkingMode = false;
          const errMsg =
            genRes?.timeout || clientGuardTimedOut
              ? t('tutor.timeoutError')
              : genRes?.error || 'Server EkoTutor AI gagal merespons. Coba kirim ulang sebentar lagi.';
          liveSess.messages.push({ role: 'bot', isError: true, text: errMsg });
          liveSess.updatedAt = Date.now();
          saveAllSessions(sessions, { immediateSession: liveSess });
          renderStream();
          syncComposerUi();
          return { ok: false, error: errMsg };
        }

        const finalAnswer = genRes.answer;
        const liveRowEl = u.$('[data-live-thinking-row]', stream);
        const mdTargetEl = liveRowEl ? u.$('.tutor-bot-md', liveRowEl) : null;
        const ringWrapEl = liveRowEl ? u.$('.tutor-avatar-ring-wrap', liveRowEl) : null;
        if (ringWrapEl) ringWrapEl.classList.remove('is-thinking');

        const commitBotReply = () => {
          if (destroyed || reqId !== activeRequestId || activeSessionId !== reqThreadId) return;
          const commitSess = sessions.find((s) => s.id === reqThreadId);
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeRequestThinkingMode = false;
          activeStreamingFlag = false;
          if (!commitSess) {
            syncComposerUi();
            return;
          }
          commitSess.messages.push({
            role: 'bot',
            text: finalAnswer,
            ...(useThinking ? { meta: { thinkingMode: true } } : {}),
          });
          commitSess.grade = getMyGrade();
          commitSess.updatedAt = Date.now();
          saveAllSessions(sessions, { immediateSession: commitSess });
          renderStream();
          syncComposerUi();
          if (awardXp && !isTeacher) {
            store.bump('tutorWeek');
            store.addXP(10, false);
          }
        };

        if (mdTargetEl) {
          activeStreamingFlag = true;
          animateStreamingEditorial(mdTargetEl, finalAnswer, { reqId, reqThreadId }, commitBotReply);
        } else {
          commitBotReply();
        }
        return { ok: true, answer: finalAnswer };
      };

      const sendPrompt = async (text, sendOpts = {}) => {
        const isVoiceCall = Boolean(sendOpts.voiceMode);
        if (dictateState.isDictating) stopDictationCleanup({ cancel: false });

        const snapImage = isVoiceCall ? null : attachedImage;
        const snapDoc = isVoiceCall ? null : attachedDoc;
        const snapChapter = isVoiceCall ? null : attachedChapter;
        const snapThinking = isVoiceCall ? false : thinkingMode;

        const cleanRaw = String(text || '').trim().slice(0, 2500);
        if ((!cleanRaw && !snapImage && !snapDoc) || isSendingPrompt) return null;

        const nowTs = Date.now();
        if (!sendOpts.skipCooldown && lastSentPromptAt && nowTs - lastSentPromptAt < 1900) {
          u.toast?.('Tunggu sebentar sebelum mengirim pesan berikutnya.', { type: 'info' });
          return null;
        }

        const cleanPrompt =
          cleanRaw ||
          (snapImage
            ? 'Tolong baca dan jelaskan foto soal Ekonomi ini langkah demi langkah.'
            : `Tolong ringkas dan jelaskan poin utama dari file ${snapDoc.filename}.`);

        lastSentPromptAt = nowTs;
        editingRawIdx = -1;
        editingDraftText = '';
        if (!isVoiceCall) {
          draftInputText = '';
          if (input) input.value = '';
          attachedImage = null;
          attachedDoc = null;
          attachedChapter = null;
          plusMenuOpen = false;
        }

        const curSess = getActiveSession();
        const userMsgCount = (curSess.messages || []).filter((m) => m.role === 'user').length;
        if (userMsgCount === 0 || curSess.title === 'Percakapan Baru') {
          curSess.title = makeAutoTitle(cleanPrompt);
        }

        const msgClientId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const msgMeta =
          snapImage || snapDoc || snapChapter || snapThinking || isVoiceCall
            ? {
                ...(snapImage ? { imageThumb: snapImage.thumbUrl } : {}),
                ...(snapDoc ? { docName: snapDoc.filename } : {}),
                ...(snapChapter ? { chapterLabel: `Kls ${snapChapter.grade} · ${snapChapter.chapterTitle}` } : {}),
                ...(snapThinking ? { thinkingMode: true } : {}),
                ...(isVoiceCall ? { voiceMode: true } : {}),
              }
            : null;

        if (snapImage || snapDoc || snapChapter) {
          msgAttachmentCache.set(msgClientId, {
            imageDataUrl: snapImage ? snapImage.dataUrl : null,
            docContext: snapDoc ? { filename: snapDoc.filename, text: snapDoc.text } : null,
            curriculumContext: snapChapter
              ? { grade: snapChapter.grade, chapterTitle: snapChapter.chapterTitle, summary: snapChapter.summary }
              : null,
          });
        }

        curSess.messages.push({
          clientId: msgClientId,
          role: 'user',
          text: cleanPrompt,
          ...(msgMeta ? { meta: msgMeta } : {}),
        });
        curSess.grade = getMyGrade();
        curSess.updatedAt = Date.now();
        saveAllSessions(sessions, { immediateSession: curSess });

        if (!isTeacher && EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
          EK.onboarding.completeMission('ekotutor');
        }

        return runChatCompletionForThread({
          targetSess: curSess,
          promptText: cleanPrompt,
          historyMsgs: curSess.messages.slice(0, -1),
          imageBase64: snapImage ? snapImage.dataUrl : null,
          documentContext: snapDoc ? { filename: snapDoc.filename, text: snapDoc.text } : null,
          curriculumContext: snapChapter
            ? { grade: snapChapter.grade, chapterTitle: snapChapter.chapterTitle, summary: snapChapter.summary }
            : null,
          useThinking: snapThinking,
          isVoiceCall,
          skipCooldown: Boolean(sendOpts.skipCooldown || isVoiceCall),
          awardXp: true,
        });
      };

      const saveEditedUserMessage = async (rawIdx, editedRawText) => {
        const curSess = getActiveSession();
        if (!curSess || !Array.isArray(curSess.messages)) return null;
        const origMsg = curSess.messages[rawIdx];
        if (!origMsg || origMsg.role !== 'user') return null;

        const cleanEdited = String(editedRawText || '').trim().slice(0, 2500);
        const cached = origMsg.clientId ? msgAttachmentCache.get(origMsg.clientId) : null;
        const preservedImg = cached?.imageDataUrl || origMsg.meta?.imageThumb || null;
        const preservedDoc = cached?.docContext || null;
        const preservedCurr = cached?.curriculumContext || null;

        if (!cleanEdited && !preservedImg && !preservedDoc) {
          u.toast?.(t('tutor.editPlaceholder'), { type: 'info' });
          return null;
        }

        const finalText =
          cleanEdited ||
          (preservedImg
            ? 'Tolong baca dan jelaskan foto soal Ekonomi ini langkah demi langkah.'
            : `Tolong ringkas dan jelaskan poin utama dari file ${preservedDoc.filename}.`);

        stopTtsWeb();
        speakingMsgIdx = -1;
        cancelActiveChatRequest({ showStoppedNotice: false });

        const updatedUserMsg = {
          ...origMsg,
          text: finalText,
          ...(origMsg.meta ? { meta: { ...origMsg.meta } } : {}),
        };
        curSess.messages = [...curSess.messages.slice(0, rawIdx), updatedUserMsg];

        const firstUserRawIdx = curSess.messages.findIndex((m) => m && m.role === 'user');
        if (firstUserRawIdx === rawIdx) {
          curSess.title = makeAutoTitle(finalText);
        }

        curSess.grade = getMyGrade();
        curSess.updatedAt = Date.now();
        editingRawIdx = -1;
        editingDraftText = '';
        saveAllSessions(sessions, { immediateSession: curSess });

        const useThinking = Boolean((origMsg.meta && origMsg.meta.thinkingMode) || thinkingMode);
        return runChatCompletionForThread({
          targetSess: curSess,
          promptText: finalText,
          historyMsgs: curSess.messages.slice(0, rawIdx),
          imageBase64: preservedImg,
          documentContext: preservedDoc,
          curriculumContext: preservedCurr,
          useThinking,
          isVoiceCall: false,
          skipCooldown: true,
          awardXp: false,
        });
      };

      triggerSaveEditMsg = saveEditedUserMessage;

      const regenerateBotMessage = async (visibleBotIdx) => {
        if (isSendingPrompt) return;
        const curSess = getActiveSession();
        const rawMsgs = Array.isArray(curSess.messages) ? curSess.messages : [];
        const hasUserMsg = rawMsgs.some((m) => m && m.role === 'user');
        const visibleIndices = [];
        rawMsgs.forEach((m, rawIdx) => {
          if (!isLegacyWelcomeMsg(m, rawIdx, hasUserMsg)) visibleIndices.push(rawIdx);
        });
        const targetRawIdx = visibleIndices[visibleBotIdx];
        if (targetRawIdx === undefined || !rawMsgs[targetRawIdx] || rawMsgs[targetRawIdx].role !== 'bot') return;

        let userRawIdx = -1;
        for (let k = targetRawIdx - 1; k >= 0; k--) {
          if (rawMsgs[k] && rawMsgs[k].role === 'user') {
            userRawIdx = k;
            break;
          }
        }
        if (userRawIdx < 0) return;

        const userMsg = rawMsgs[userRawIdx];
        const cached = userMsg.clientId ? msgAttachmentCache.get(userMsg.clientId) : null;
        const useThinking = Boolean(
          (rawMsgs[targetRawIdx].meta && rawMsgs[targetRawIdx].meta.thinkingMode) ||
            (userMsg.meta && userMsg.meta.thinkingMode)
        );
        const priorHistory = rawMsgs.slice(0, userRawIdx);

        stopTtsWeb();
        speakingMsgIdx = -1;
        const reqThreadId = curSess.id;
        const reqId = ++activeRequestId;
        const abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        let clientGuardTimedOut = false;

        activeRequestAbortCtrl = abortCtrl;
        activeRequestThreadId = reqThreadId;
        activeRequestThinkingMode = useThinking;
        activeStreamingFlag = true;
        isSendingPrompt = true;

        if (activeRequestTimeoutId) clearTimeout(activeRequestTimeoutId);
        activeRequestTimeoutId = setTimeout(() => {
          if (reqId !== activeRequestId) return;
          clientGuardTimedOut = true;
          if (abortCtrl) {
            try { abortCtrl.abort(); } catch (e) {}
          }
        }, CLIENT_CHAT_TIMEOUT_MS + 300);

        syncComposerUi();

        const rowEl = u.$(`[data-bot-idx="${visibleBotIdx}"]`, stream);
        if (rowEl) {
          rowEl.innerHTML = renderBotThinkingHtml(useThinking);
        }
        const mdTargetEl = rowEl ? u.$('.tutor-bot-md', rowEl) : null;
        const ringWrapEl = rowEl ? u.$('.tutor-avatar-ring-wrap', rowEl) : null;

        let genRes = null;
        try {
          genRes =
            EK.ai && typeof EK.ai.generateChatCompletion === 'function'
              ? await EK.ai.generateChatCompletion({
                  prompt: userMsg.text,
                  history: priorHistory,
                  tutorContext: null,
                  userRole: isTeacher ? 'teacher' : 'student',
                  teacherContext: isTeacher ? teacherContext : null,
                  imageBase64: cached?.imageDataUrl || userMsg.meta?.imageThumb || null,
                  documentContext: cached?.docContext || null,
                  curriculumContext: cached?.curriculumContext || null,
                  thinkingMode: useThinking,
                  voiceMode: false,
                  timeoutMs: CLIENT_CHAT_TIMEOUT_MS,
                  signal: abortCtrl ? abortCtrl.signal : null,
                  skipCooldown: true,
                })
              : { ok: false, error: 'Modul EkoTutor AI (`ai-config.js`) belum dimuat.' };
        } catch (err) {
          if (abortCtrl && abortCtrl.signal.aborted && !clientGuardTimedOut) {
            genRes = { ok: false, aborted: true, error: '' };
          } else {
            genRes = {
              ok: false,
              timeout: clientGuardTimedOut,
              error: clientGuardTimedOut ? t('tutor.timeoutError') : err?.message || 'Gagal menghubungi server EkoTutor AI.',
            };
          }
        } finally {
          if (reqId === activeRequestId && activeRequestTimeoutId) {
            clearTimeout(activeRequestTimeoutId);
            activeRequestTimeoutId = null;
          }
        }

        if (destroyed || reqId !== activeRequestId || activeSessionId !== reqThreadId) return;

        if (ringWrapEl) ringWrapEl.classList.remove('is-thinking');

        if (genRes && genRes.aborted && !clientGuardTimedOut) {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeStreamingFlag = false;
          syncComposerUi();
          renderStream();
          return;
        }

        if (genRes && genRes.code === 'AI_QUOTA_EXCEEDED') {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeStreamingFlag = false;
          syncComposerUi();
          if (EK.monetization && typeof EK.monetization.applyQuotaExceeded === 'function') {
            EK.monetization.applyQuotaExceeded(
              genRes.quotaExceeded || {
                code: 'AI_QUOTA_EXCEEDED',
                feature: 'ekotutor',
                error: genRes.error || '',
              }
            );
          }
          renderStream();
          return;
        }

        if (!genRes || !genRes.ok || !genRes.answer) {
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeStreamingFlag = false;
          syncComposerUi();
          u.toast?.(
            genRes?.timeout || clientGuardTimedOut
              ? t('tutor.timeoutError')
              : genRes?.error || 'Gagal membuat ulang jawaban. Coba lagi sebentar lagi.',
            { type: 'error' }
          );
          renderStream();
          return;
        }

        const newAnswer = genRes.answer;
        const finishRegen = () => {
          if (destroyed || reqId !== activeRequestId || activeSessionId !== reqThreadId) return;
          isSendingPrompt = false;
          activeRequestAbortCtrl = null;
          activeRequestThreadId = null;
          activeStreamingFlag = false;
          const liveSess = sessions.find((s) => s.id === reqThreadId);
          if (liveSess && liveSess.messages[targetRawIdx]) {
            liveSess.messages[targetRawIdx] = {
              role: 'bot',
              text: newAnswer,
              ...(useThinking ? { meta: { thinkingMode: true } } : {}),
            };
            liveSess.updatedAt = Date.now();
            saveAllSessions(sessions, { immediateSession: liveSess });
          }
          renderStream();
          syncComposerUi();
        };

        if (mdTargetEl) {
          animateStreamingEditorial(mdTargetEl, newAnswer, { reqId, reqThreadId }, finishRegen);
        } else {
          finishRegen();
        }
      };

      triggerRegenerateMsg = regenerateBotMessage;

      // Curriculum chapter picker (Grades 10–12)
      const openCurriculumPickerModal = () => {
        if (!u || !u.modal) return;
        let pickGrade = getMyGrade();
        const allChapters = (EK.data && EK.data.chapters) || [];
        const modal = u.modal({
          size: 'md',
          html: `
            <div class="modal-head">
              <div class="ic-box sm solid t-amber"><i data-lucide="book-open"></i></div>
              <div class="min-w-0 flex-1">
                <h3 class="h-card c-ink">Sisipkan Bab Kurikulum</h3>
                <div class="t-xs fw-6 c-muted">EkoTutor akan menjawab fokus pada konsep &amp; rumus bab pilihanmu</div>
              </div>
              <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
            </div>
            <div class="modal-body stack-3">
              <div class="tutor-curr-tabs" data-curr-tabs>
                ${[10, 11, 12]
                  .map((g) => `<button type="button" class="tutor-curr-tab ${g === pickGrade ? 'active' : ''}" data-curr-grade="${g}">Kelas ${g}</button>`)
                  .join('')}
              </div>
              <div class="tutor-curr-list" data-curr-list></div>
            </div>`,
        });

        const drawList = () => {
          const listEl = u.$('[data-curr-list]', modal.el);
          u.$$('[data-curr-grade]', modal.el).forEach((b) =>
            b.classList.toggle('active', Number(b.dataset.currGrade) === pickGrade)
          );
          const list = allChapters.filter((c) => Number(c.kelas) === pickGrade);
          listEl.innerHTML = list
            .map((c) => {
              const title = cleanChapterTitle(c.title);
              const sub = (c.subtopics || c.tags || []).slice(0, 3).join(' · ');
              return `
                <button type="button" class="tutor-curr-item" data-choose-ch="${u.esc(c.id)}">
                  <span class="tutor-curr-num">${u.esc(String(c.no || ''))}</span>
                  <span class="min-w-0 flex-1">
                    <b>${u.esc(title)}</b>
                    <small>${u.esc(sub || `Kelas ${c.kelas}`)}</small>
                  </span>
                  <i data-lucide="plus-circle" class="ic-sm c-emerald"></i>
                </button>`;
            })
            .join('');
          u.icons(listEl);
        };

        drawList();
        u.on(modal.el, 'click', '[data-curr-grade]', (_, btn) => {
          pickGrade = Number(btn.dataset.currGrade) || 11;
          drawList();
        });
        u.on(modal.el, 'click', '[data-choose-ch]', (_, btn) => {
          const ch = allChapters.find((c) => c.id === btn.dataset.chooseCh);
          if (ch) {
            const summaryText = (ch.sections || [])
              .map((s) => `${s.h}: ${String(s.p || '').replace(/<[^>]+>/g, '')}`)
              .join(' ')
              .slice(0, 1600);
            attachedChapter = {
              id: ch.id,
              grade: ch.kelas,
              chapterTitle: cleanChapterTitle(ch.title),
              summary: summaryText || (ch.subtopics || []).join(', '),
            };
            syncComposerUi();
            input?.focus();
          }
          modal.close();
        });
      };

      // Speech dictation controller
      const startDictationFallbackMediaRecorder = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
          u.toast?.('Browser ini tidak mendukung perekaman mikrofon.', { type: 'error' });
          return;
        }
        let streamObj = null;
        try {
          streamObj = await requestMicStream();
        } catch (err) {
          u.toast?.('Izin mikrofon ditolak', {
            type: 'error',
            sub: 'Aktifkan izin mikrofon di pengaturan browser lalu coba lagi.',
          });
          return;
        }

        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';
        const chunks = [];
        const mr = mimeType ? new MediaRecorder(streamObj, { mimeType }) : new MediaRecorder(streamObj);
        dictateState.stream = streamObj;
        dictateState.mediaRec = mr;
        dictateState.isDictating = true;
        dictateState.isTranscribing = false;
        dictateState.cancelled = false;
        dictateState.sec = 0;
        dictateState.peakRms = 0;
        dictateState.audioMeasured = false;
        syncComposerUi();

        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            dictateState.audioCtx = new AudioCtx();
            if (dictateState.audioCtx.state === 'suspended') {
              await dictateState.audioCtx.resume();
            }
            const srcNode = dictateState.audioCtx.createMediaStreamSource(streamObj);
            const analyser = dictateState.audioCtx.createAnalyser();
            analyser.fftSize = 512;
            srcNode.connect(analyser);
            const floatArr = typeof Float32Array !== 'undefined' ? new Float32Array(analyser.fftSize) : null;
            const byteArr = new Uint8Array(analyser.fftSize);
            dictateState.audioMeasured = true;
            const trackDictateLevel = () => {
              if (!dictateState.isDictating || !dictateState.mediaRec) return;
              if (dictateState.audioCtx && dictateState.audioCtx.state === 'suspended') {
                dictateState.audioCtx.resume().catch(() => {});
              }
              const { rms } = computeAnalyserRms(analyser, floatArr, byteArr);
              if (rms > dictateState.peakRms) dictateState.peakRms = rms;
              const fillEl = u.$('[data-dictate-meter-fill]', root);
              if (fillEl) {
                const pct = Math.min(100, Math.max(8, Math.round(rms * 900)));
                fillEl.style.width = `${pct}%`;
              }
              dictateState.meterRaf = requestAnimationFrame(trackDictateLevel);
            };
            dictateState.meterRaf = requestAnimationFrame(trackDictateLevel);
          }
        } catch (e) {}

        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        mr.onstop = async () => {
          const capturedPeakRms = dictateState.peakRms;
          const wasMeasured = dictateState.audioMeasured;
          if (dictateState.timerId) {
            clearInterval(dictateState.timerId);
            dictateState.timerId = null;
          }
          if (dictateState.meterRaf) {
            cancelAnimationFrame(dictateState.meterRaf);
            dictateState.meterRaf = null;
          }
          if (dictateState.audioCtx) {
            try { dictateState.audioCtx.close(); } catch (e) {}
            dictateState.audioCtx = null;
          }
          stopMediaStream(dictateState.stream);
          dictateState.stream = null;
          dictateState.mediaRec = null;
          dictateState.isDictating = false;
          dictateState.sec = 0;
          dictateState.peakRms = 0;
          dictateState.audioMeasured = false;

          if (dictateState.cancelled || !chunks.length) {
            dictateState.isTranscribing = false;
            syncComposerUi();
            return;
          }

          if (wasMeasured && capturedPeakRms < MIC_SILENCE_RMS_THRESHOLD) {
            dictateState.isTranscribing = false;
            syncComposerUi();
            u.toast?.('Mikrofon tidak menangkap suara — cek perangkat mikrofon aktif di Windows/Chrome.', {
              type: 'info',
            });
            return;
          }

          dictateState.isTranscribing = true;
          syncComposerUi();
          try {
            const finalMime = mr.mimeType || mimeType || 'audio/webm';
            const blob = new Blob(chunks, { type: finalMime });
            const audioBase64 = await blobToBase64(blob);
            const res =
              EK.ai && typeof EK.ai.transcribeAudio === 'function'
                ? await EK.ai.transcribeAudio({ audioBase64, mimeType: finalMime })
                : { ok: false, error: 'Layanan transkripsi tidak tersedia.' };
            if (!dictateState.cancelled && res && res.ok && res.text && !isWhisperHallucinationText(res.text)) {
              const prev = (input ? input.value : draftInputText).trim();
              const nextVal = prev ? `${prev} ${res.text}` : res.text;
              draftInputText = nextVal;
              if (input) {
                input.value = nextVal;
                input.focus();
              }
              syncComposerUi();
            } else if (!dictateState.cancelled) {
              u.toast?.(res?.error || 'Suara tidak tertangkap — cek perangkat mikrofon yang aktif di Chrome.', {
                type: 'info',
              });
            }
          } catch (e) {
            if (!dictateState.cancelled) u.toast?.('Gagal memproses suara dikte.', { type: 'error' });
          } finally {
            dictateState.isTranscribing = false;
            syncComposerUi();
          }
        };

        mr.start();
        dictateState.timerId = setInterval(() => {
          dictateState.sec += 1;
          syncComposerUi();
          if (dictateState.sec >= MAX_RECORD_SEC && dictateState.mediaRec && dictateState.mediaRec.state !== 'inactive') {
            dictateState.mediaRec.stop();
          }
        }, 1000);
      };

      const toggleDictation = () => {
        if (dictateState.isTranscribing) return;
        if (dictateState.isDictating) {
          if (dictateState.mediaRec && dictateState.mediaRec.state !== 'inactive') {
            dictateState.cancelled = false;
            dictateState.mediaRec.stop();
            return;
          }
          stopDictationCleanup({ cancel: false });
          return;
        }

        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          startDictationFallbackMediaRecorder();
          return;
        }

        try {
          const rec = new SpeechRec();
          rec.lang = 'id-ID';
          rec.interimResults = true;
          rec.continuous = false;
          const baseText = (input ? input.value : draftInputText).trim();
          let capturedSpeech = false;
          let handledSpeechErr = false;

          dictateState.speechRec = rec;
          dictateState.isDictating = true;
          dictateState.isTranscribing = false;
          dictateState.cancelled = false;
          dictateState.sec = 0;
          syncComposerUi();

          dictateState.timerId = setInterval(() => {
            dictateState.sec += 1;
            syncComposerUi();
            if (dictateState.sec >= MAX_RECORD_SEC) {
              stopDictationCleanup({ cancel: false });
            }
          }, 1000);

          rec.onresult = (ev) => {
            if (dictateState.cancelled) return;
            let interim = '';
            let finals = '';
            for (let i = 0; i < ev.results.length; i++) {
              const seg = ev.results[i][0]?.transcript || '';
              if (ev.results[i].isFinal) finals += `${seg} `;
              else interim += seg;
            }
            const spokenChunk = [finals.trim(), interim.trim()].filter(Boolean).join(' ').trim();
            if (spokenChunk) capturedSpeech = true;
            const combined = [baseText, spokenChunk].filter(Boolean).join(' ');
            draftInputText = combined;
            if (input) input.value = combined;
            syncComposerUi();
          };

          rec.onerror = (ev) => {
            const errCode = ev && ev.error;
            handledSpeechErr = true;
            stopDictationCleanup({ cancel: true });
            if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
              u.toast?.('Izin mikrofon ditolak', {
                type: 'error',
                sub: 'Buka pengaturan izin mikrofon di browser lalu coba ketuk tombol Dikte lagi.',
              });
            } else if (errCode === 'no-speech') {
              u.toast?.('Suara tidak tertangkap — cek perangkat mikrofon yang aktif di Chrome', { type: 'info' });
            } else if (errCode === 'audio-capture') {
              u.toast?.('Mikrofon tidak terdeteksi — cek perangkat mikrofon yang aktif di Windows/Chrome', {
                type: 'error',
              });
            } else if (errCode !== 'aborted') {
              startDictationFallbackMediaRecorder();
            }
          };

          rec.onend = () => {
            const wasCancelled = dictateState.cancelled;
            stopDictationCleanup({ cancel: false });
            if (!wasCancelled && !handledSpeechErr && !capturedSpeech) {
              u.toast?.('Suara tidak tertangkap — cek perangkat mikrofon yang aktif di Chrome', { type: 'info' });
              return;
            }
            if (capturedSpeech) {
              if (input && draftInputText) input.value = draftInputText;
              syncComposerUi();
              input?.focus();
            }
          };

          rec.start();
        } catch (e) {
          stopDictationCleanup({ cancel: true });
          startDictationFallbackMediaRecorder();
        }
      };

      // Two-way voice mode controller
      const renderVoiceOverlayDom = () => {
        if (!voiceOverlayOpen) return;
        let ov = document.getElementById('ekoVoiceModeOverlay');
        if (!ov) {
          ov = document.createElement('div');
          ov.id = 'ekoVoiceModeOverlay';
          ov.className = 'tutor-voice-overlay';
          document.body.appendChild(ov);
        }

        const mascotImg =
          voicePhase === 'thinking' || voicePhase === 'transcribing'
            ? 'assets/mascot/03_Raka_Belajar_Buku.png'
            : voicePhase === 'speaking'
              ? 'assets/mascot/02_Raka_Selebrasi_Benar.png'
              : 'assets/mascot/01_Raka_Hero_Menyapa.png';

        const mm = Math.floor(voiceRecSec / 60);
        const ss = String(voiceRecSec % 60).padStart(2, '0');
        const statusLabel = voiceAuthMissing
          ? 'Sesi Login Diperlukan'
          : voicePhase === 'recording'
            ? `Sedang Merekam (${mm}:${ss})`
            : voicePhase === 'transcribing'
              ? 'Mengubah Suara ke Teks...'
              : voicePhase === 'thinking'
                ? 'EkoTutor Berpikir...'
                : voicePhase === 'speaking'
                  ? 'EkoTutor Berbicara'
                  : 'Siap Mendengarkan';

        const selectableMics = audioInputDevices.filter((d) => d.deviceId && d.deviceId !== 'default');
        const micPickerDisabled = voicePhase === 'recording' || voicePhase === 'transcribing' || voicePhase === 'thinking';

        ov.innerHTML = `
          <div class="tutor-voice-brand-fixed"><i data-lucide="sparkles" class="ic-xs"></i> Mode Suara EkoTutor</div>
          <button type="button" class="tutor-voice-close-fixed" data-voice-close aria-label="Tutup Mode Suara">
            <i data-lucide="x"></i>
          </button>

          <div class="tutor-voice-dialog" role="dialog" aria-modal="true" aria-label="Mode Suara EkoTutor AI">
            <div class="tutor-voice-stage is-${voicePhase}">
              <div class="tutor-voice-ring r1"></div>
              <div class="tutor-voice-ring r2"></div>
              <div class="tutor-voice-avatar">
                <img src="${mascotImg}" alt="Maskot Raka EkoTutor" />
              </div>
            </div>

            <div class="tutor-voice-status" data-voice-status>${u.esc(statusLabel)}</div>

            ${
              voicePhase === 'recording'
                ? `<div class="tutor-mic-meter" data-voice-mic-meter aria-label="Indikator volume mikrofon">
                     <span class="tutor-mic-bar" data-mic-bar></span>
                     <span class="tutor-mic-bar" data-mic-bar></span>
                     <span class="tutor-mic-bar" data-mic-bar></span>
                     <span class="tutor-mic-bar" data-mic-bar></span>
                     <span class="tutor-mic-bar" data-mic-bar></span>
                   </div>`
                : ''
            }

            <div class="tutor-voice-captions">
              ${
                voiceAuthMissing
                  ? `<div class="tutor-voice-err">Sesi login Supabase tidak aktif — silakan keluar lalu login ulang dengan akun email kamu di halaman Login agar Mode Suara bisa digunakan.</div>`
                  : `${voiceNoticeMsg ? `<div class="tutor-voice-warn">⚠️ ${u.esc(voiceNoticeMsg)}</div>` : ''}
                     ${voiceTranscript ? `<div class="tutor-voice-q">“${u.esc(voiceTranscript)}”</div>` : ''}
                     ${voiceReplyText ? `<div class="tutor-voice-a">${u.esc(cleanSpeechText(voiceReplyText))}</div>` : !voiceNoticeMsg ? `<div class="tutor-voice-hint">Ketuk tombol mikrofon di bawah, tanyakan materi atau soal Ekonomi, lalu ketuk Selesai.</div>` : ''}`
              }
            </div>

            <div class="tutor-voice-controls">
              ${
                voiceAuthMissing
                  ? `<button type="button" class="tutor-voice-interrupt" data-voice-close><span>Tutup</span></button>`
                  : voicePhase === 'speaking'
                    ? `<button type="button" class="tutor-voice-interrupt" data-voice-interrupt>
                         <i data-lucide="square"></i><span>Hentikan Suara &amp; Tanya Lagi</span>
                       </button>`
                    : `<button type="button" class="tutor-voice-main-btn ${voicePhase === 'recording' ? 'is-rec' : ''}" data-voice-toggle ${voicePhase === 'transcribing' || voicePhase === 'thinking' ? 'disabled' : ''}>
                         <i data-lucide="${voicePhase === 'recording' ? 'square' : 'mic'}"></i>
                         <span>${voicePhase === 'recording' ? 'Selesai Bicara' : 'Mulai Bicara'}</span>
                       </button>`
              }
            </div>

            ${
              !voiceAuthMissing
                ? `<div class="tutor-voice-mic-picker">
                     <label class="tutor-voice-mic-label" for="ekoVoiceMicSelect">
                       <i data-lucide="mic" class="ic-xs"></i><span>Mikrofon</span>
                     </label>
                     <select id="ekoVoiceMicSelect" class="tutor-voice-mic-select" data-voice-mic-select ${micPickerDisabled ? 'disabled' : ''}>
                       <option value="">Mikrofon Default Sistem</option>
                       ${selectableMics
                         .map(
                           (d) =>
                             `<option value="${u.esc(d.deviceId)}" ${d.deviceId === selectedMicId ? 'selected' : ''}>${u.esc(d.label)}</option>`
                         )
                         .join('')}
                     </select>
                   </div>`
                : ''
            }
          </div>`;

        u.icons(ov);
        u.$$('[data-voice-close]', ov).forEach((btn) => btn.addEventListener('click', closeVoiceOverlayCleanup));
        u.$('[data-voice-mic-select]', ov)?.addEventListener('change', async (ev) => {
          selectedMicId = String(ev.target.value || '');
          voiceNoticeMsg = '';
          try {
            if (voiceAudioCtx && voiceAudioCtx.state === 'suspended') {
              await voiceAudioCtx.resume();
            }
          } catch (e) {}
        });
        u.$('[data-voice-interrupt]', ov)?.addEventListener('click', () => {
          cancelInFlightVoiceRequest();
          stopTtsWeb();
          voicePhase = 'idle';
          renderVoiceOverlayDom();
          voiceCooldownTimer = setTimeout(() => {
            voiceCooldownTimer = null;
            if (!voiceCancelFlag && voiceOverlayOpen && voicePhase === 'idle') {
              startVoiceTurnRecording();
            }
          }, POST_TTS_COOLDOWN_MS);
        });
        u.$('[data-voice-toggle]', ov)?.addEventListener('click', () => {
          if (voicePhase === 'recording') {
            if (voiceMediaRec && voiceMediaRec.state !== 'inactive') voiceMediaRec.stop();
          } else if (voicePhase === 'idle') {
            const waitMs = Math.max(0, voiceCooldownUntil - Date.now());
            if (waitMs > 0) {
              if (voiceCooldownTimer) clearTimeout(voiceCooldownTimer);
              voiceCooldownTimer = setTimeout(() => {
                voiceCooldownTimer = null;
                if (!voiceCancelFlag && voiceOverlayOpen && voicePhase === 'idle') {
                  startVoiceTurnRecording();
                }
              }, waitMs);
            } else {
              startVoiceTurnRecording();
            }
          }
        });
      };

      const startVoiceTurnRecording = async () => {
        const token = EK.ai && typeof EK.ai.getValidAccessToken === 'function' ? await EK.ai.getValidAccessToken() : '';
        if (!token) {
          voiceAuthMissing = true;
          voicePhase = 'idle';
          renderVoiceOverlayDom();
          return;
        }
        voiceAuthMissing = false;
        voiceNoticeMsg = '';

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
          u.toast?.('Browser ini belum mendukung rekaman audio untuk Mode Suara.', { type: 'error' });
          return;
        }
        cancelInFlightVoiceRequest();
        stopTtsWeb();
        stopVoiceRecordingCleanup();
        voiceCancelFlag = false;

        try {
          voiceStream = await requestMicStream();
        } catch (err) {
          voiceNoticeMsg = 'Izin mikrofon ditolak atau perangkat tidak tersedia. Cek pengaturan mic Windows/Chrome.';
          u.toast?.('Izin mikrofon ditolak', {
            type: 'error',
            sub: 'Izinkan akses mikrofon di pengaturan browser untuk berbicara dengan EkoTutor.',
          });
          voicePhase = 'idle';
          renderVoiceOverlayDom();
          return;
        }

        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';
        const chunks = [];
        const mr = mimeType ? new MediaRecorder(voiceStream, { mimeType }) : new MediaRecorder(voiceStream);
        voiceMediaRec = mr;
        voicePhase = 'recording';
        voiceRecSec = 0;
        voiceRecStartedAt = Date.now();
        voicePeakRms = 0;
        voiceAudioMeasured = false;
        renderVoiceOverlayDom();

        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            voiceAudioCtx = new AudioCtx();
            if (voiceAudioCtx.state === 'suspended') {
              await voiceAudioCtx.resume();
            }
            const srcNode = voiceAudioCtx.createMediaStreamSource(voiceStream);
            const analyser = voiceAudioCtx.createAnalyser();
            analyser.fftSize = 512;
            srcNode.connect(analyser);
            const floatArr = typeof Float32Array !== 'undefined' ? new Float32Array(analyser.fftSize) : null;
            const byteArr = new Uint8Array(analyser.fftSize);
            voiceAudioMeasured = true;
            let heardSpeech = false;
            let silentSince = 0;
            const monitorAudio = () => {
              if (!voiceOverlayOpen || voicePhase !== 'recording' || !voiceMediaRec) return;
              if (voiceAudioCtx && voiceAudioCtx.state === 'suspended') {
                voiceAudioCtx.resume().catch(() => {});
              }
              const { rms, peakAbs } = computeAnalyserRms(analyser, floatArr, byteArr);
              if (rms > voicePeakRms) voicePeakRms = rms;
              updateVoiceMicMeterDom(Math.min(1, rms * 10));

              if (rms > 0.025 || peakAbs > 0.11) {
                heardSpeech = true;
                silentSince = 0;
              } else if (heardSpeech) {
                if (!silentSince) silentSince = Date.now();
                else if (Date.now() - silentSince > 2300 && voiceMediaRec.state !== 'inactive') {
                  voiceMediaRec.stop();
                  return;
                }
              }
              voiceSilenceRaf = requestAnimationFrame(monitorAudio);
            };
            voiceSilenceRaf = requestAnimationFrame(monitorAudio);
          }
        } catch (e) {}

        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        mr.onstop = async () => {
          const finalMime = mr.mimeType || mimeType || 'audio/webm';
          const capturedPeakRms = voicePeakRms;
          const wasMeasured = voiceAudioMeasured;
          const recordedMs = voiceRecStartedAt ? Date.now() - voiceRecStartedAt : 0;
          voiceRecStartedAt = 0;
          stopVoiceRecordingCleanup();
          if (voiceCancelFlag || !voiceOverlayOpen || !chunks.length) return;

          if (recordedMs > 0 && recordedMs < MIN_VOICE_RECORD_MS) {
            voiceNoticeMsg = 'Rekaman suara terlalu singkat. Ucapkan pertanyaanmu sedikit lebih lama.';
            voicePhase = 'idle';
            renderVoiceOverlayDom();
            return;
          }

          if (wasMeasured && capturedPeakRms < MIC_SILENCE_RMS_THRESHOLD) {
            voiceNoticeMsg =
              'Mikrofon tidak menangkap suara. Coba ganti perangkat mikrofon di bawah atau cek pengaturan mic Windows/Chrome.';
            voicePhase = 'idle';
            renderVoiceOverlayDom();
            return;
          }

          const reqId = ++voiceRequestSeq;
          if (voiceAbortCtrl) {
            try { voiceAbortCtrl.abort(); } catch (e) {}
          }
          const reqCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          voiceAbortCtrl = reqCtrl;
          voicePhase = 'thinking';
          renderVoiceOverlayDom();

          try {
            const blob = new Blob(chunks, { type: finalMime });
            const audioBase64 = await blobToBase64(blob);
            if (reqId !== voiceRequestSeq || voiceCancelFlag || !voiceOverlayOpen || destroyed) return;

            const curSess = getActiveSession();
            const curState = (store && typeof store.get === 'function' ? store.get() : {}) || {};
            const studentCtx = {
              name: String((curState.user && curState.user.name) || '').trim().split(' ')[0] || '',
              grade: getMyGrade(),
            };

            let voiceRes = null;
            if (EK.ai && typeof EK.ai.requestVoiceTurn === 'function') {
              voiceRes = await EK.ai.requestVoiceTurn({
                audioBase64,
                mimeType: finalMime,
                durationMs: recordedMs,
                history: curSess.messages || [],
                studentContext: studentCtx,
                userRole: isTeacher ? 'teacher' : 'student',
                timeoutMs: 12000,
                signal: reqCtrl ? reqCtrl.signal : null,
              });
            } else {
              voiceRes = { ok: false, error: 'Layanan Mode Suara tidak tersedia.' };
            }

            if (reqId !== voiceRequestSeq || voiceCancelFlag || !voiceOverlayOpen || destroyed) return;

            if (!voiceRes || !voiceRes.ok) {
              if (voiceRes && voiceRes.aborted) return;
              if (voiceRes && voiceRes.code === 'AI_QUOTA_EXCEEDED') {
                closeVoiceOverlayCleanup();
                if (EK.monetization && typeof EK.monetization.applyQuotaExceeded === 'function') {
                  EK.monetization.applyQuotaExceeded(
                    voiceRes.quotaExceeded || {
                      code: 'AI_QUOTA_EXCEEDED',
                      feature: 'ekotutor',
                      error: voiceRes.error || '',
                    }
                  );
                }
                return;
              }
              voiceNoticeMsg = voiceRes?.error || 'Server EkoTutor AI sedang sibuk. Coba bicara lagi sebentar lagi.';
              voicePhase = 'idle';
              renderVoiceOverlayDom();
              return;
            }

            const cleanTranscript = String(voiceRes.transcript || '').trim();
            const cleanReply = String(voiceRes.reply || '').trim();
            if (voiceRes.silent || !cleanTranscript || isWhisperHallucinationText(cleanTranscript) || !cleanReply) {
              voiceNoticeMsg = 'Suara tidak terdeteksi jelas. Coba ucapkan pertanyaanmu lagi.';
              voicePhase = 'idle';
              renderVoiceOverlayDom();
              return;
            }

            const userMsgCount = (curSess.messages || []).filter((m) => m.role === 'user').length;
            if (userMsgCount === 0 || curSess.title === 'Percakapan Baru') {
              curSess.title = makeAutoTitle(cleanTranscript);
            }
            curSess.messages.push({ role: 'user', text: cleanTranscript, meta: { voiceMode: true } });
            curSess.messages.push({ role: 'bot', text: cleanReply });
            curSess.grade = getMyGrade();
            curSess.updatedAt = Date.now();
            saveAllSessions(sessions, { immediateSession: curSess });
            renderHistoryList();
            renderStream();
            if (!isTeacher) {
              store.bump('tutorWeek');
              store.addXP(10, false);
            }

            voiceNoticeMsg = '';
            voiceTranscript = cleanTranscript;
            voiceReplyText = cleanReply;
            voicePhase = 'speaking';
            renderVoiceOverlayDom();

            speakWebIndonesian(voiceReplyText, () => {
              if (reqId !== voiceRequestSeq || voiceCancelFlag || !voiceOverlayOpen || destroyed) return;
              voiceCooldownUntil = Date.now() + POST_TTS_COOLDOWN_MS;
              if (voiceCooldownTimer) clearTimeout(voiceCooldownTimer);
              voiceCooldownTimer = setTimeout(() => {
                voiceCooldownTimer = null;
                if (reqId !== voiceRequestSeq || voiceCancelFlag || !voiceOverlayOpen || destroyed) return;
                voicePhase = 'idle';
                renderVoiceOverlayDom();
              }, POST_TTS_COOLDOWN_MS);
            });
          } catch (e) {
            if (reqId !== voiceRequestSeq || voiceCancelFlag || !voiceOverlayOpen || destroyed) return;
            voiceNoticeMsg = 'Gagal memproses percakapan suara. Coba ulangi beberapa saat lagi.';
            voicePhase = 'idle';
            renderVoiceOverlayDom();
          } finally {
            if (voiceAbortCtrl === reqCtrl) voiceAbortCtrl = null;
          }
        };

        mr.start();
        voiceRecTimer = setInterval(() => {
          voiceRecSec += 1;
          const statusEl = document.querySelector('#ekoVoiceModeOverlay [data-voice-status]');
          if (statusEl && voicePhase === 'recording') {
            const mm = Math.floor(voiceRecSec / 60);
            const ss = String(voiceRecSec % 60).padStart(2, '0');
            statusEl.textContent = `Sedang Merekam (${mm}:${ss})`;
          }
          if (voiceRecSec >= MAX_RECORD_SEC && voiceMediaRec && voiceMediaRec.state !== 'inactive') {
            voiceMediaRec.stop();
          }
        }, 1000);
      };

      const openVoiceOverlay = async () => {
        if (isTeacher) return;
        stopDictationCleanup({ cancel: true });
        plusMenuOpen = false;
        syncComposerUi();
        voiceCancelFlag = false;
        voiceOverlayOpen = true;
        voicePhase = 'idle';
        voiceNoticeMsg = '';
        voiceTranscript = '';
        voiceReplyText = '';
        const token = EK.ai && typeof EK.ai.getValidAccessToken === 'function' ? await EK.ai.getValidAccessToken() : '';
        voiceAuthMissing = !token;
        await refreshAudioInputs();
        renderVoiceOverlayDom();
      };

      // Economics formula calculator drawer
      const updateCalcPreview = () => {
        const ct = calcType.value;
        const val = (k) => +u.$(`[data-f="${k}"]`, calcFields)?.value || 0;
        if (ct === 'pdb') {
          const y = val('c') + val('i') + val('g') + (val('x') - val('m'));
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Pendapatan Nasional (PDB)</div><div class="big mt-1">Rp${u.num(y)} Triliun</div>`;
        } else if (ct === 'elastis') {
          const p1 = val('p1') || 1, p2 = val('p2'), q1 = val('q1') || 1, q2 = val('q2');
          const e = Math.abs((((q2 - q1) / q1) * 100) / ((((p2 - p1) / p1) * 100) || 1));
          const lbl = e > 1 ? 'Elastis' : e < 1 ? 'Inelastis' : 'Uniter';
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Koefisien Elastisitas</div><div class="big mt-1">${u.num(e)} (${lbl})</div>`;
        } else if (ct === 'ekuilibrium') {
          const a = val('a'), b = val('b') || 1, c = val('c'), d = val('d') || 1, tax = val('t');
          const pt = (a - (c - d * tax)) / (b + d);
          const qt = a - b * pt;
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Ekuilibrium Setelah Pajak</div><div class="big mt-1">Q* = ${u.num(qt)} · P* = Rp${u.num(pt)}</div>`;
        } else if (ct === 'bep_laba') {
          const fc = val('fc'), p = val('p'), vc = val('vc'), qU = val('q');
          const bepUnit = fc / Math.max(1, p - vc);
          const laba = p * qU - (fc + vc * qU);
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Titik Impas &amp; Laba</div><div class="big mt-1">BEP ${u.num(bepUnit)} unit · π ${u.rupiah(laba)}</div>`;
        } else if (ct === 'inflasi') {
          const i1 = val('ihk1') || 1, i2 = val('ihk2');
          const rate = ((i2 - i1) / i1) * 100;
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Laju Inflasi</div><div class="big mt-1">${u.num(rate)}%</div>`;
        } else if (ct === 'pajak') {
          const res = calcPPh21Juta(val('pkp'));
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">PPh Pasal 21 (UU HPP)</div><div class="big mt-1">Rp${u.num(res.total)} Juta</div>`;
        } else if (ct === 'kurs') {
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Konversi Valas</div><div class="big mt-1">${u.rupiah(val('usd') * val('kb'))}</div>`;
        } else if (ct === 'hpp') {
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">HPP Dagang</div><div class="big mt-1">Rp${u.num(val('pa') + val('pb') - val('pk'))} Juta</div>`;
        } else if (ct === 'labarugi') {
          const lk = val('penj') - val('hpp');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Laba Rugi Dagang</div><div class="big mt-1">Kotor Rp${u.num(lk)} · Bersih Rp${u.num(lk - val('beban'))}</div>`;
        } else {
          const mAkhir = val('h') - val('u') + val('laba') - val('prive');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">Modal Akhir (PDA)</div><div class="big mt-1">Rp${u.num(mAkhir)} Juta</div>`;
        }
      };

      const renderCalcForm = () => {
        const ct = calcType.value;
        if (ct === 'pdb') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Konsumsi (C)</label><input data-f="c" type="number" value="850" class="input"/></div>
              <div><label class="label">Investasi (I)</label><input data-f="i" type="number" value="320" class="input"/></div>
              <div><label class="label">Pemerintah (G)</label><input data-f="g" type="number" value="280" class="input"/></div>
              <div><label class="label">Ekspor (X)</label><input data-f="x" type="number" value="210" class="input"/></div>
              <div class="span-2"><label class="label">Impor (M)</label><input data-f="m" type="number" value="160" class="input"/></div>
            </div>`;
        } else if (ct === 'elastis') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">P₁</label><input data-f="p1" type="number" value="10000" class="input"/></div>
              <div><label class="label">P₂</label><input data-f="p2" type="number" value="12000" class="input"/></div>
              <div><label class="label">Q₁</label><input data-f="q1" type="number" value="100" class="input"/></div>
              <div><label class="label">Q₂</label><input data-f="q2" type="number" value="70" class="input"/></div>
            </div>`;
        } else if (ct === 'ekuilibrium') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">a (Qd = a - bP)</label><input data-f="a" type="number" value="60" class="input"/></div>
              <div><label class="label">b</label><input data-f="b" type="number" value="2" class="input"/></div>
              <div><label class="label">c (Qs = c + dP)</label><input data-f="c" type="number" value="-12" class="input"/></div>
              <div><label class="label">d</label><input data-f="d" type="number" value="4" class="input"/></div>
              <div class="span-2"><label class="label">Pajak (t)</label><input data-f="t" type="number" value="3" class="input"/></div>
            </div>`;
        } else if (ct === 'bep_laba') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Biaya Tetap (FC)</label><input data-f="fc" type="number" value="4000000" class="input"/></div>
              <div><label class="label">Harga (P)</label><input data-f="p" type="number" value="50000" class="input"/></div>
              <div><label class="label">Biaya Variabel (VC)</label><input data-f="vc" type="number" value="30000" class="input"/></div>
              <div><label class="label">Kuantitas (Q)</label><input data-f="q" type="number" value="250" class="input"/></div>
            </div>`;
        } else if (ct === 'inflasi') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">IHK Awal</label><input data-f="ihk1" type="number" value="120" class="input"/></div>
              <div><label class="label">IHK Akhir</label><input data-f="ihk2" type="number" value="126" class="input"/></div>
            </div>`;
        } else if (ct === 'pajak') {
          calcFields.innerHTML = `<div class="stack-2"><div><label class="label">PKP (Juta/tahun)</label><input data-f="pkp" type="number" value="80" class="input"/></div></div>`;
        } else if (ct === 'kurs') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Kurs Jual</label><input data-f="kj" type="number" value="16400" class="input"/></div>
              <div><label class="label">Kurs Beli</label><input data-f="kb" type="number" value="16200" class="input"/></div>
              <div class="span-2"><label class="label">Nominal USD</label><input data-f="usd" type="number" value="250" class="input"/></div>
            </div>`;
        } else if (ct === 'hpp') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Persediaan Awal</label><input data-f="pa" type="number" value="30" class="input"/></div>
              <div><label class="label">Pembelian Bersih</label><input data-f="pb" type="number" value="85" class="input"/></div>
              <div class="span-2"><label class="label">Persediaan Akhir</label><input data-f="pk" type="number" value="25" class="input"/></div>
            </div>`;
        } else if (ct === 'labarugi') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Penjualan</label><input data-f="penj" type="number" value="220" class="input"/></div>
              <div><label class="label">HPP</label><input data-f="hpp" type="number" value="135" class="input"/></div>
              <div class="span-2"><label class="label">Beban Usaha</label><input data-f="beban" type="number" value="45" class="input"/></div>
            </div>`;
        } else {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">Harta</label><input data-f="h" type="number" value="150" class="input"/></div>
              <div><label class="label">Utang</label><input data-f="u" type="number" value="45" class="input"/></div>
              <div><label class="label">Laba</label><input data-f="laba" type="number" value="25" class="input"/></div>
              <div><label class="label">Prive</label><input data-f="prive" type="number" value="5" class="input"/></div>
            </div>`;
        }
        u.$$('input', calcFields).forEach((inp) => inp.addEventListener('input', updateCalcPreview));
        updateCalcPreview();
      };

      renderHistoryList();
      renderStream();
      renderCalcForm();
      syncComposerUi();
      u.icons(root);

      if (EK.pendingPrompt) {
        const p = EK.pendingPrompt;
        EK.pendingPrompt = null;
        sendPrompt(p);
      }

      calcType.addEventListener('change', renderCalcForm);

      /* Composer Events */
      input?.addEventListener('input', () => {
        draftInputText = input.value;
        syncComposerUi();
      });
      input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          u.$('[data-chat-form]', root)?.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      });

      u.$('[data-plus-btn]', root)?.addEventListener('click', (e) => {
        e.stopPropagation();
        plusMenuOpen = !plusMenuOpen;
        syncComposerUi();
      });
      u.$('[data-pick-image]', root)?.addEventListener('click', () => {
        plusMenuOpen = false;
        syncComposerUi();
        u.$('[data-file-image]', root)?.click();
      });
      u.$('[data-pick-doc]', root)?.addEventListener('click', () => {
        plusMenuOpen = false;
        syncComposerUi();
        u.$('[data-file-doc]', root)?.click();
      });
      u.$('[data-pick-chapter]', root)?.addEventListener('click', () => {
        plusMenuOpen = false;
        syncComposerUi();
        openCurriculumPickerModal();
      });

      u.$('[data-file-image]', root)?.addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        try {
          attachedImage = await compressImageFile(f);
          syncComposerUi();
          input?.focus();
        } catch (err) {
          u.toast?.(err?.message || 'Gagal memuat foto soal.', { type: 'error' });
        }
      });

      u.$('[data-file-doc]', root)?.addEventListener('change', async (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        u.toast?.('Membaca isi file materi...', { type: 'info' });
        try {
          attachedDoc = await extractDocumentFile(f);
          syncComposerUi();
          input?.focus();
        } catch (err) {
          u.toast?.(err?.message || 'Gagal membaca file materi.', { type: 'error' });
        }
      });

      u.$('[data-attach-bar]', root)?.addEventListener('click', (e) => {
        if (e.target.closest('[data-clear-img]')) {
          attachedImage = null;
          syncComposerUi();
        } else if (e.target.closest('[data-clear-doc]')) {
          attachedDoc = null;
          syncComposerUi();
        } else if (e.target.closest('[data-clear-curr]')) {
          attachedChapter = null;
          syncComposerUi();
        }
      });

      u.$('[data-dictate-status]', root)?.addEventListener('click', (e) => {
        if (e.target.closest('[data-dictate-cancel]')) {
          stopDictationCleanup({ cancel: true });
        }
      });

      u.$('[data-thinking-toggle]', root)?.addEventListener('click', () => {
        thinkingMode = !thinkingMode;
        syncComposerUi();
      });
      u.$('[data-dictate-btn]', root)?.addEventListener('click', toggleDictation);
      u.$('[data-voice-mode-btn]', root)?.addEventListener('click', openVoiceOverlay);
      u.$('[data-stop-btn]', root)?.addEventListener('click', () => {
        cancelActiveChatRequest({ showStoppedNotice: true });
      });

      u.$$('[data-new-chat-btn]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          stopDictationCleanup({ cancel: true });
          cancelActiveChatRequest({ showStoppedNotice: false });
          editingRawIdx = -1;
          editingDraftText = '';

          const curSess = getActiveSession();
          if (curSess && isEmptyChatSession(curSess)) {
            const beforeLen = sessions.length;
            sessions = dedupeEmptySessions(sessions, curSess.id);
            curSess.updatedAt = Date.now();
            drawerOpen = false;
            if (sessions.length !== beforeLen) saveAllSessions(sessions);
            renderView();
            u.$('[data-chat-input]', root)?.focus();
            return;
          }

          const existingEmpty = sessions.find((s) => s && !s.pinned && isEmptyChatSession(s));
          if (existingEmpty) {
            existingEmpty.updatedAt = Date.now();
            sessions = dedupeEmptySessions(sessions, existingEmpty.id);
            activeSessionId = existingEmpty.id;
            drawerOpen = false;
            saveAllSessions(sessions);
            renderView();
            u.$('[data-chat-input]', root)?.focus();
            return;
          }

          const newSess = {
            id: `sess-${Date.now()}`,
            title: 'Percakapan Baru',
            pinned: false,
            updatedAt: Date.now(),
            messages: [],
          };
          sessions.unshift(newSess);
          activeSessionId = newSess.id;
          drawerOpen = false;
          saveAllSessions(sessions);
          renderView();
          u.$('[data-chat-input]', root)?.focus();
        })
      );

      u.$('[data-gen-auto-quiz]', root)?.addEventListener('click', () => {
        toggleWorkbenchDrawer(false);
        const curCtx = getCtx();
        const chName = cleanChapterTitle(curCtx.title);
        sendPrompt(
          isTeacher
            ? `Susun 3 soal HOTS (C4–C5) 5 opsi (A–E) lengkap dengan kisi-kisi, kunci jawaban, pembahasan, dan rubrik penskoran untuk bab ${chName}`
            : `Buat 1 soal latihan HOTS Ekonomi 5 opsi (A–E) lengkap dengan kunci jawaban & pembahasan untuk bab ${chName}`
        );
      });

      u.$('[data-chat-form]', root).addEventListener('submit', (e) => {
        e.preventDefault();
        if (isGeneratingForActiveThread()) return;
        const val = input ? input.value : draftInputText;
        sendPrompt(val);
      });
    };

    renderView();

    /* Delegasi klik Bar Aksi AI & Pesan User: Salin, Edit Inline, Dengarkan (TTS id-ID), & Jawab Ulang */
    const getVisibleMessagesList = () => {
      const curSess = getActiveSession();
      const rawMsgs = Array.isArray(curSess.messages) ? curSess.messages : [];
      const hasUserMsg = rawMsgs.some((m) => m && m.role === 'user');
      return rawMsgs.filter((m, idx) => !isLegacyWelcomeMsg(m, idx, hasUserMsg));
    };

    u.on(root, 'click', '[data-copy-msg]', (_, btn) => {
      const visibleMsgs = getVisibleMessagesList();
      const target = visibleMsgs[Number(btn.dataset.copyMsg)];
      if (!target || !target.text) return;
      const copyText = String(target.text);
      copyToClipboardWeb(copyText).then((ok) => {
        if (!ok || destroyed) return;
        const copiedLbl = getT('tutor.copiedBtn');
        const copyLbl = getT('tutor.copyBtn');
        u.toast?.(getT('tutor.copiedToast'), { type: 'success' });
        btn.classList.add('is-copied');
        btn.innerHTML = `<i data-lucide="check" class="ic-xs"></i><span>${u.esc(copiedLbl)}</span>`;
        u.icons(btn);
        setTimeout(() => {
          if (destroyed) return;
          btn.classList.remove('is-copied');
          btn.innerHTML = `<i data-lucide="copy" class="ic-xs"></i><span>${u.esc(copyLbl)}</span>`;
          u.icons(btn);
        }, 1800);
      });
    });

    u.on(root, 'click', '[data-copy-user-msg]', (_, btn) => {
      const rawIdx = Number(btn.dataset.copyUserMsg);
      const curSess = getActiveSession();
      const target = curSess && Array.isArray(curSess.messages) ? curSess.messages[rawIdx] : null;
      if (!target || !target.text) return;
      copyToClipboardWeb(String(target.text)).then((ok) => {
        if (!ok || destroyed) return;
        const copiedLbl = getT('tutor.copiedBtn');
        const copyLbl = getT('tutor.copyBtn');
        u.toast?.(getT('tutor.copiedToast'), { type: 'success' });
        btn.classList.add('is-copied');
        btn.innerHTML = `<i data-lucide="check" class="ic-xs"></i><span>${u.esc(copiedLbl)}</span>`;
        u.icons(btn);
        setTimeout(() => {
          if (destroyed) return;
          btn.classList.remove('is-copied');
          btn.innerHTML = `<i data-lucide="copy" class="ic-xs"></i><span>${u.esc(copyLbl)}</span>`;
          u.icons(btn);
        }, 1800);
      });
    });

    u.on(root, 'click', '[data-edit-user-msg]', (_, btn) => {
      const rawIdx = Number(btn.dataset.editUserMsg);
      const curSess = getActiveSession();
      const target = curSess && Array.isArray(curSess.messages) ? curSess.messages[rawIdx] : null;
      if (!target || target.role !== 'user') return;
      editingRawIdx = rawIdx;
      editingDraftText = String(target.text || '');
      renderStreamRef();
    });

    u.on(root, 'input', '[data-edit-textarea]', (_, ta) => {
      editingDraftText = ta.value;
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(200, Math.max(54, ta.scrollHeight))}px`;
    });

    u.on(root, 'keydown', '[data-edit-textarea]', (e, ta) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        editingRawIdx = -1;
        editingDraftText = '';
        renderStreamRef();
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (editingRawIdx >= 0 && typeof triggerSaveEditMsg === 'function') {
          triggerSaveEditMsg(editingRawIdx, ta.value);
        }
      }
    });

    u.on(root, 'click', '[data-edit-cancel]', () => {
      editingRawIdx = -1;
      editingDraftText = '';
      renderStreamRef();
    });

    u.on(root, 'click', '[data-edit-save]', (_, btn) => {
      const rawIdx = Number(btn.dataset.editSave);
      const editTa = u.$('[data-edit-textarea]', root);
      const nextVal = editTa ? editTa.value : editingDraftText;
      if (typeof triggerSaveEditMsg === 'function') {
        triggerSaveEditMsg(rawIdx, nextVal);
      }
    });

    u.on(root, 'click', '[data-speak-msg]', (_, btn) => {
      const idx = Number(btn.dataset.speakMsg);
      if (speakingMsgIdx === idx) {
        stopTtsWeb();
        speakingMsgIdx = -1;
        syncSpeakButtonsUi();
        return;
      }
      const visibleMsgs = getVisibleMessagesList();
      const target = visibleMsgs[idx];
      if (!target || !target.text) return;
      if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        u.toast?.('Browser ini tidak mendukung fitur pembacaan suara (Text-to-Speech).', { type: 'info' });
        return;
      }
      speakingMsgIdx = idx;
      syncSpeakButtonsUi();
      speakWebIndonesian(target.text, () => {
        if (!destroyed && speakingMsgIdx === idx) {
          speakingMsgIdx = -1;
          syncSpeakButtonsUi();
        }
      });
    });

    u.on(root, 'click', '[data-regen-msg]', (_, btn) => {
      const idx = Number(btn.dataset.regenMsg);
      if (typeof triggerRegenerateMsg === 'function') {
        triggerRegenerateMsg(idx);
      }
    });

    /* Delegasi klik riwayat sesi chat */
    u.on(root, 'click', '[data-pin-session]', (e, btn) => {
      e.stopPropagation();
      const targetSess = sessions.find((s) => s.id === btn.dataset.pinSession);
      if (targetSess) {
        targetSess.pinned = !targetSess.pinned;
        targetSess.updatedAt = Date.now();
        saveAllSessions(sessions, { immediateSession: targetSess });
        renderView();
      }
    });

    u.on(root, 'click', '[data-del-session]', (e, btn) => {
      e.stopPropagation();
      stopDictationCleanup({ cancel: true });
      const targetId = btn.dataset.delSession;
      if (targetId === activeSessionId || targetId === activeRequestThreadId) {
        cancelActiveChatRequest({ showStoppedNotice: false });
      }
      editingRawIdx = -1;
      editingDraftText = '';
      sessions = sessions.filter((s) => s.id !== targetId);
      if (EK.crossSync && typeof EK.crossSync.deleteChatSessionFromCloud === 'function') {
        EK.crossSync.deleteChatSessionFromCloud(targetId);
      }
      if (!sessions.length) {
        sessions.push({
          id: `sess-${Date.now()}`,
          title: 'Percakapan Baru',
          pinned: false,
          updatedAt: Date.now(),
          messages: [],
        });
      }
      if (activeSessionId === targetId) activeSessionId = sessions[0].id;
      saveAllSessions(sessions);
      renderView();
    });

    u.on(root, 'click', '[data-select-session]', (e, item) => {
      if (e.target.closest('[data-pin-session]') || e.target.closest('[data-del-session]')) return;
      stopDictationCleanup({ cancel: true });
      const pickedId = item.dataset.selectSession;
      if (pickedId && pickedId !== activeSessionId) {
        cancelActiveChatRequest({ showStoppedNotice: false });
        editingRawIdx = -1;
        editingDraftText = '';
        activeSessionId = pickedId;
        drawerOpen = false;
        renderView();
      } else {
        toggleHistoryDrawer(false);
      }
    });

    u.on(root, 'click', '[data-toggle-history-drawer]', () => toggleHistoryDrawer());
    u.on(root, 'click', '[data-close-history-drawer]', () => toggleHistoryDrawer(false));
    u.on(root, 'click', '[data-tutor-backdrop]', () => toggleHistoryDrawer(false));
    const sanitizeSolunaTopicSnippet = (rawText) => {
      let cleaned = String(rawText || '')
        .replace(/https?:\/\/\S+/gi, ' ')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, ' ')
        .replace(/\b(?:Bearer\s+[A-Za-z0-9._-]+|eyJ[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|gsk_[0-9A-Za-z_-]{10,}|sk-[A-Za-z0-9_-]{10,})\b/gi, ' ')
        .replace(/\b(?:\+?\d[\d\s-]{8,}\d)\b/g, ' ')
        .replace(/[`*_#>\[\]()~]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) return '';
      if (cleaned.length > 80) {
        const sliced = cleaned.slice(0, 80);
        const lastSpace = sliced.lastIndexOf(' ');
        cleaned = (lastSpace >= 42 ? sliced.slice(0, lastSpace) : sliced).trim();
      }
      return cleaned;
    };

    const resolveLatestSolunaTopic = () => {
      if (attachedChapter && attachedChapter.chapterTitle) {
        const chSnippet = sanitizeSolunaTopicSnippet(attachedChapter.chapterTitle);
        if (chSnippet) return chSnippet;
      }
      const curSess = getActiveSession();
      const rawMsgs = Array.isArray(curSess && curSess.messages) ? curSess.messages : [];
      const userTexts = rawMsgs
        .filter((m) => m && m.role === 'user' && typeof m.text === 'string' && m.text.trim())
        .map((m) => sanitizeSolunaTopicSnippet(m.text))
        .filter(Boolean);
      const trivialRe = /^(?:halo+|hai+|hi+|hello+|pagi|siang|sore|malam|tes+|test+|ok+|oke+|siap|makasih|terima\s+kasih|thanks|thank\s+you)[!?.]*$/i;
      for (let i = userTexts.length - 1; i >= 0; i -= 1) {
        if (userTexts[i].length >= 6 && !trivialRe.test(userTexts[i])) {
          return userTexts[i];
        }
      }
      if (userTexts.length > 0) {
        const lastOne = userTexts[userTexts.length - 1];
        if (!trivialRe.test(lastOne)) return lastOne;
      }
      const rawTitle = String((curSess && curSess.title) || '').trim();
      if (rawTitle && !/^Percakapan Baru$/i.test(rawTitle)) {
        const titleSnippet = sanitizeSolunaTopicSnippet(rawTitle.replace(/…+$/, ''));
        if (titleSnippet && !trivialRe.test(titleSnippet)) return titleSnippet;
      }
      return '';
    };

    u.on(root, 'click', '[data-open-soluna-3d]', () => {
      if (isTeacher) return;
      if (u && typeof u.stopSpeak === 'function') u.stopSpeak();
      const topic = resolveLatestSolunaTopic();
      const targetUrl = topic ? `/soluna?topic=${encodeURIComponent(topic)}` : '/soluna';
      window.location.href = targetUrl;
    });

    u.on(root, 'click', '[data-toggle-workbench-sheet]', () => toggleWorkbenchDrawer());
    u.on(root, 'click', '[data-close-workbench-sheet]', () => toggleWorkbenchDrawer(false));
    u.on(root, 'click', '[data-workbench-backdrop]', () => toggleWorkbenchDrawer(false));

    const onRootOutsideClick = (e) => {
      if (plusMenuOpen && !e.target.closest('.tutor-plus-wrap')) {
        plusMenuOpen = false;
        syncComposerUi();
      }
    };
    root.addEventListener('click', onRootOutsideClick);

    let unsubCloudChat = null;
    const syncChatUiInPlace = () => {
      renderHistoryRef();
      if (!isSendingPrompt && editingRawIdx < 0) {
        renderStreamRef();
      }
    };
    syncLocalChatsToCloud()
      .then((merged) => {
        if (!destroyed && Array.isArray(merged) && merged.length) {
          const prevActive = getActiveSession();
          const prevMsgCount = Array.isArray(prevActive && prevActive.messages) ? prevActive.messages.length : 0;
          const prevActiveId = activeSessionId;
          sessions = dedupeEmptySessions(merged, activeSessionId);
          if (!sessions.some((s) => s.id === activeSessionId)) {
            activeSessionId = sessions[0].id;
          }
          const nextActive = getActiveSession();
          const nextMsgCount = Array.isArray(nextActive && nextActive.messages) ? nextActive.messages.length : 0;
          if (activeSessionId === prevActiveId && prevMsgCount === 0 && nextMsgCount === 0) {
            renderHistoryRef();
          } else {
            syncChatUiInPlace();
          }
        }
      })
      .catch(() => {});

    if (EK.crossSync) {
      unsubCloudChat = EK.crossSync.onSyncEvent((ev) => {
        if (destroyed || !ev || ev.type !== 'chat_updated') return;
        if (isSendingPrompt || editingRawIdx >= 0) return;
        sessions = dedupeEmptySessions(loadAllSessions(), activeSessionId);
        if (!sessions.some((s) => s.id === activeSessionId) && sessions.length) {
          activeSessionId = sessions[0].id;
        }
        syncChatUiInPlace();
      });
    }

    u.on(root, 'click', '[data-chip]', (_, b) => {
      toggleWorkbenchDrawer(false);
      toggleHistoryDrawer(false);
      const form = u.$('[data-chat-form]', root);
      const inp = u.$('[data-chat-input]', root);
      if (inp && form) {
        inp.value = b.dataset.chip;
        draftInputText = inp.value;
        form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });

    u.on(root, 'click', '[data-clear-chat]', () => {
      stopDictationCleanup({ cancel: true });
      cancelActiveChatRequest({ showStoppedNotice: false });
      editingRawIdx = -1;
      editingDraftText = '';
      const curSess = getActiveSession();
      curSess.messages = [];
      curSess.title = 'Percakapan Baru';
      curSess.updatedAt = Date.now();
      drawerOpen = false;
      saveAllSessions(sessions, { immediateSession: curSess });
      renderView();
    });

    u.on(root, 'click', '[data-run-calc]', () => {
      toggleWorkbenchDrawer(false);
      const calcType = u.$('[data-calc-type]', root);
      const calcFields = u.$('[data-calc-fields]', root);
      const t = calcType.value;
      const val = (k) => +u.$(`[data-f="${k}"]`, calcFields)?.value || 0;
      const form = u.$('[data-chat-form]', root);
      const inp = u.$('[data-chat-input]', root);
      if (!inp || !form) return;

      if (t === 'pdb') inp.value = `Cek hitungan Pendapatan Nasionalku: C=${val('c')} I=${val('i')} G=${val('g')} X=${val('x')} M=${val('m')}`;
      else if (t === 'elastis') inp.value = `Hitung elastisitas harga permintaan P1=${val('p1')} P2=${val('p2')} Q1=${val('q1')} Q2=${val('q2')}`;
      else if (t === 'ekuilibrium') inp.value = `Hitung keseimbangan pasar Qd = a - bP dan Qs = c + dP dengan a=${val('a')} b=${val('b')} c=${val('c')} d=${val('d')} dan pajak t=${val('t')}`;
      else if (t === 'bep_laba') inp.value = `Hitung BEP dan laba usaha jika FC=${val('fc')} P=${val('p')} VC=${val('vc')} Q=${val('q')}`;
      else if (t === 'inflasi') inp.value = `Hitung laju inflasi dari IHK1=${val('ihk1')} dan IHK2=${val('ihk2')}`;
      else if (t === 'pajak') inp.value = `Hitung PPh Pasal 21 UU HPP untuk PKP=${val('pkp')} juta`;
      else if (t === 'kurs') inp.value = `Cek konversi kurs valas USD=${val('usd')} ke Rupiah dengan Kurs Jual=${val('kj')} dan Kurs Beli=${val('kb')}`;
      else if (t === 'hpp') inp.value = `Cek hitungan HPP perusahaan dagang: Persediaan Awal ${val('pa')} juta, Pembelian Bersih ${val('pb')} juta, Persediaan Akhir ${val('pk')} juta`;
      else if (t === 'labarugi') inp.value = `Hitung Laporan Laba Rugi perusahaan dagang: Penjualan=${val('penj')} juta, HPP=${val('hpp')} juta, Beban=${val('beban')} juta`;
      else inp.value = `Cek Persamaan Dasar Akuntansi (H=U+M): Harta=${val('h')} juta, Utang=${val('u')} juta, Laba=${val('laba')} juta, Prive=${val('prive')} juta`;

      draftInputText = inp.value;
      form.dispatchEvent(new Event('submit', { cancelable: true }));
    });

    const syncTutorQuotaPill = (snap) => {
      if (destroyed) return;
      const qSlot = u.$('[data-ekotutor-quota-slot]', root);
      if (qSlot && EK.monetizationUi && EK.monetization) {
        EK.monetizationUi.renderQuotaPillInto(qSlot, snap || EK.monetization.getState(), 'ekotutor');
      }
    };
    const unsubMonetization =
      EK.monetization && typeof EK.monetization.subscribe === 'function'
        ? EK.monetization.subscribe((snap) => syncTutorQuotaPill(snap))
        : null;
    if (EK.monetization && typeof EK.monetization.refresh === 'function') {
      EK.monetization.refresh({ silent: true }).catch(() => {});
    }

    const unsubGrade = store.on('grade', () => {
      if (!destroyed) renderView();
    });
    const unsubLang = store.on('language', () => {
      if (!destroyed) renderView();
    });

    return () => {
      destroyed = true;
      document.documentElement.classList.remove('tutor-immersive-active');
      speakingMsgIdx = -1;
      cancelActiveChatRequest({ showStoppedNotice: false });
      stopTtsWeb();
      stopDictationCleanup({ cancel: true });
      closeVoiceOverlayCleanup();
      root.removeEventListener('click', onRootOutsideClick);
      if (typeof unsubCloudChat === 'function') unsubCloudChat();
      if (typeof unsubMonetization === 'function') {
        try { unsubMonetization(); } catch (e) {}
      }
      try { unsubGrade(); } catch (e) {}
      try { unsubLang(); } catch (e) {}
    };
  };
})();
