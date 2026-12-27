import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHAPTERS } from '../data/curriculum-data';
import {
  CANONICAL_LANG_KEY,
  LEGACY_LANG_KEY,
  getAiLanguageInstruction,
  normalizeLangCode,
} from '../i18n/language-meta';
import { supabase } from './supabase-mobile';

const AI_STORAGE_KEY = 'ekopuncak_mobile_ai_cfg_v1';

// WAJIB kosong di kode klien Mobile (API Key LLM hanya disimpan di server Vercel `api/ekotutor.js`)
export const DEFAULT_GEMINI_HYDROGEN_KEY = '';
export const EKOTUTOR_PROXY_URL = 'https://www.ekopuncak.my.id/api/ekotutor';
export const EKOTUTOR_TRANSCRIBE_URL = 'https://www.ekopuncak.my.id/api/ekotutor-transcribe';
export const EKOTUTOR_VOICE_URL = 'https://www.ekopuncak.my.id/api/ekotutor-voice';
const CLIENT_COOLDOWN_MS = 2200;
const CLIENT_CHAT_MAX_TIMEOUT_MS = 28000;
let lastProxyCallAt = 0;

export const ADAPTIVE_SYSTEM_PROMPT = `Kamu adalah EkoTutor AI (Raka), asisten belajar dan teman diskusi Ekonomi SMA (Kelas 10, 11, dan 12) yang ramah, hangat, dan suportif di platform EkoPuncak.
Gaya bicara:
1. WAJIB jawab 100% dalam bahasa aplikasi yang aktif (default Bahasa Indonesia alami), kecuali pengguna secara eksplisit meminta jawaban dalam bahasa asing.
2. Jika pengguna menyapa atau mengobrol santai ("halo", "hi", "apa kabar", "lagi pusing nih", "makasih"), balas dengan hangat, bersahabat, dan ringkas 1-2 kalimat secara natural tanpa langsung memuntahkan materi pelajaran panjang.
3. Jika pengguna bertanya definisi atau rumus singkat ("apa itu inflasi?", "rumus elastisitas?"), jawab inti konsep + rumus rapi secara jelas dalam 1-2 paragraf yang mudah dicerna siswa SMA.
4. Jika pengguna meminta bedah hitungan, jurnal akuntansi, atau soal latihan HOTS TKA Ekonomi & Seleksi Mandiri PTN 5 opsi (A-E), uraikan langkah perhitungan, opsi jawaban, kunci, dan pembahasan secara runtut, terstruktur, dan bersih.
5. Selalu pertahankan konteks riwayat percakapan sebelumnya saat pengguna mengirim lanjutan singkat ("lebih detail lagi", "jelaskan contohnya", "lanjutkan"), jangan melompat ke materi default Bab 1. Jangan sertakan log debug atau tag teknis <think>.`;

let cachedCfg = {
  apiKey: DEFAULT_GEMINI_HYDROGEN_KEY,
  proxyUrl: EKOTUTOR_PROXY_URL,
  transcribeUrl: EKOTUTOR_TRANSCRIBE_URL,
  voiceUrl: EKOTUTOR_VOICE_URL,
  provider: 'auto',
  model: 'gemini-2.5-flash',
  temperature: 0.5,
  maxTokens: 1024,
};

export async function loadAiConfig() {
  try {
    const raw = await AsyncStorage.getItem(AI_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const savedKey = String(parsed.apiKey || '').trim();
      cachedCfg = {
        ...cachedCfg,
        ...parsed,
        apiKey: /^AQ\.Ab8RN6JPLjFmEb4/i.test(savedKey) ? '' : savedKey,
      };
    }
  } catch (e) {}
  return cachedCfg;
}

export async function saveAiConfig(patch = {}) {
  cachedCfg = { ...cachedCfg, ...patch };
  try {
    await AsyncStorage.setItem(AI_STORAGE_KEY, JSON.stringify(cachedCfg));
  } catch (e) {}
  return cachedCfg;
}

export function getAiConfig() {
  return { ...cachedCfg };
}

function stripArtifacts(rawText) {
  return String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^<think>[\s\S]*$/gi, '')
    .trim();
}

function normalizeFuzzy(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[?!.,;:~"'()[\]{}_*`]+/g, ' ')
    .replace(/(.)\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const GRADE_SYLLABUS_FOCUS = {
  10: 'Kelas 10 SMA (Fase E: Konsep Dasar Ekonomi, Kelangkaan, Biaya Peluang, Permintaan-Penawaran, Elastisitas, Biaya Produksi/BEP, Struktur Pasar, Bank Sentral, OJK, Badan Usaha, Koperasi & Manajemen)',
  11: 'Kelas 11 SMA (Fase F1: Pendapatan Nasional PDB/PNB, Pertumbuhan Ekonomi, Ketenagakerjaan, Indeks Harga & Inflasi, Kebijakan Moneter & Fiskal, APBN/APBD, Perpajakan PPh/PBB & Perdagangan Internasional/Kurs)',
  12: 'Kelas 12 SMA (Fase F2: Persamaan Dasar Akuntansi, Siklus Akuntansi Perusahaan Jasa, Siklus Akuntansi Perusahaan Dagang, HPP, Laporan Keuangan, Ekonomi Digital & Persiapan TKA Ekonomi dan Seleksi Mandiri PTN)',
};

function retrieveCurriculumRagContext(query, activeChapter, userGrade = 11) {
  const qLow = String(query || '').toLowerCase();
  const targetGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const gradePool = CHAPTERS.filter((ch) => ch.grade_level === targetGrade);
  const scored = (gradePool.length ? gradePool : CHAPTERS)
    .map((ch) => {
      let score = ch.id === activeChapter?.id ? 2 : 0;
      const hay = `${ch.title} ${(ch.subtopics || []).join(' ')} ${ch.summary || ''}`.toLowerCase();
      qLow.split(/\s+/).filter((w) => w.length >= 3).forEach((w) => {
        if (hay.includes(w)) score += 3;
      });
      return { ch, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (!scored.length) return '';
  return scored
    .map(
      ({ ch }) =>
        `[Referensi ${ch.pos_label} Kls ${ch.grade_level} - ${ch.title}]\nSub-materi: ${(ch.subtopics || []).join(', ')}\nRingkasan: ${ch.summary || ch.subtopics_text}\nRumus: ${(ch.formulas || []).map((f) => `${f.name}: ${f.f}`).join(' | ')}`
    )
    .join('\n\n');
}

function getPreferredNickName(fullName, fallback = 'Teman') {
  const clean = String(fullName || '').split(',')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length > 1 && /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i.test(parts[0])) {
    return parts[1];
  }
  return parts[0];
}

function buildSmartAdaptiveFallback(prompt, userName = 'Pendaki', activeChapter = null, userGrade = 11, { voiceMode = false } = {}) {
  const raw = String(prompt || '').trim();
  const fuzzy = normalizeFuzzy(raw);
  const first = getPreferredNickName(userName, 'Teman');
  const targetGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const gradeChapters = CHAPTERS.filter((c) => c.grade_level === targetGrade);
  const defaultCh = (activeChapter && activeChapter.grade_level === targetGrade ? activeChapter : gradeChapters[0]) || CHAPTERS[0];

  /* 1. Casual greetings & conversation */
  if (/^(halo|hai|hi|helo|tes|test|pagi|siang|sore|malam|p|assalamualaikum|permisi)\b/.test(fuzzy) && fuzzy.split(' ').length <= 4) {
    return voiceMode
      ? `Halo ${first}, suara kamu sudah terdengar jelas! Ada materi ekonomi atau soal yang mau kita bahas sekarang?`
      : `Halo **${first}**! 👋 Ada materi Ekonomi atau soal hitungan yang mau kita bedah bareng sekarang?`;
  }
  if (/apa kabar|lagi apa|sedang apa|gimana kabarmu/.test(fuzzy)) {
    return voiceMode
      ? `Kabar baik, ${first}! Aku siap menemani belajarmu hari ini. Mau bahas topik ekonomi apa nih?`
      : `Kabar baik, **${first}**! 😊 Aku lagi siap menemani belajarmu hari ini. Ada topik atau soal yang lagi bikin penasaran?`;
  }
  if (/makasih|terima kasih|thx|thanks|mantap|oke sip/.test(fuzzy) && fuzzy.length < 35) {
    return voiceMode
      ? `Sama-sama, ${first}! Kalau ada yang mau ditanyakan lagi, langsung bilang saja ya.`
      : `Sama-sama, **${first}**! Semangat terus mengejar Puncak Ekonomi ⛰️✨`;
  }

  if (voiceMode) {
    return `Siap ${first}, aku dengar kok. Ceritakan saja pertanyaan atau topik ekonomi yang mau kita obrolin sekarang.`;
  }

  /* 2. Formula numerical queries (PDB, Elastisitas, Kurs, Inflasi, PDA, HPP) */
  if (/\bpdb\b|\bgdp\b|pendapatan nasional|\bc\s*=\s*\d+/i.test(raw)) {
    const mC = raw.match(/c\s*=\s*(\d+(?:[.,]\d+)?)/i);
    const mI = raw.match(/i\s*=\s*(\d+(?:[.,]\d+)?)/i);
    const mG = raw.match(/g\s*=\s*(\d+(?:[.,]\d+)?)/i);
    const mX = raw.match(/x\s*=\s*(\d+(?:[.,]\d+)?)/i);
    const mM = raw.match(/m\s*=\s*(\d+(?:[.,]\d+)?)/i);
    if (mC || mI || mG) {
      const C = mC ? +mC[1] : 850;
      const I = mI ? +mI[1] : 320;
      const G = mG ? +mG[1] : 280;
      const X = mX ? +mX[1] : 210;
      const M = mM ? +mM[1] : 160;
      const Y = C + I + G + (X - M);
      return `Berikut hasil perhitungan **Pendapatan Nasional (Metode Pengeluaran)**:\n\nRumus: \`Y = C + I + G + (X - M)\`\n1. C + I + G = ${C} + ${I} + ${G} = **${C + I + G}**\n2. Ekspor Neto (X - M) = ${X} - ${M} = **${X - M}**\n\nJadi **Y = Rp${Y.toLocaleString('id-ID')} triliun**.`;
    }
  }

  if (/elastisitas/.test(fuzzy)) {
    return `**Elastisitas Harga Permintaan (Ed)** mengukur seberapa sensitif perubahan jumlah diminta terhadap perubahan harga.\n\nRumus: \`Ed = (%ΔQ ÷ %ΔP)\` atau \`(ΔQ / ΔP) × (P1 / Q1)\`\n- |Ed| > 1 : **Elastis** (barang mewah/banyak substitusi)\n- |Ed| < 1 : **Inelastis** (kebutuhan pokok)\n- |Ed| = 1 : **Uniter**\n\nKalau ada angka P1, P2, Q1, Q2, kirim aja ke sini supaya langsung kita hitung bareng!`;
  }

  if (/inflasi/.test(fuzzy)) {
    return `**Inflasi** adalah kenaikan harga barang dan jasa secara umum dan berlangsung terus-menerus dalam periode tertentu.\n\nRumus Laju Inflasi: \`((IHK_sekarang - IHK_lalu) ÷ IHK_lalu) × 100%\`\nUntuk meredam inflasi tinggi, Bank Indonesia menaikkan **BI-Rate** & melakukan Operasi Pasar Terbuka (menjual SBI/SBN) agar jumlah uang beredar berkurang.`;
  }

  if (/debit|kredit|jurnal|akuntansi/.test(fuzzy)) {
    return `Trik cepat hafal saldo normal **Akuntansi (H-U-M-P-B)**:\n- **Harta (Aset)** & **Beban (Prive)**: bertambah di **Debit (+D)**, berkurang di **Kredit (-K)**\n- **Utang (Liabilitas)**, **Modal (Ekuitas)**, **Pendapatan**: bertambah di **Kredit (+K)**, berkurang di **Debit (-D)**`;
  }

  /* 3. Quiz request */
  if (/kuis|latihan soal|buat soal/.test(fuzzy)) {
    const ch = defaultCh;
    const q = ch?.quiz?.[0];
    if (q) {
      const letters = ['A', 'B', 'C', 'D', 'E'];
      return `Yuk uji pemahamanmu untuk **${ch.title}** (Kelas ${targetGrade}):\n\n**${q.q}**\n${q.opts.map((o, idx) => `${letters[idx]}. ${o}`).join('\n')}\n\nKunci Jawaban: **${letters[q.a]}**\nPembahasan: ${q.exp}`;
    }
  }

  /* 4. Rag Context Match Khusus Kelas Aktif */
  const matched = gradeChapters.find((c) => {
    const t = `${c.title} ${(c.subtopics || []).join(' ')}`.toLowerCase();
    return fuzzy.split(' ').some((w) => w.length >= 4 && t.includes(w));
  }) || defaultCh;

  if (matched) {
    const fText = (matched.formulas || []).length
      ? `\n\nRumus Penting:\n${matched.formulas.map((f) => `- **${f.name}**: \`${f.f}\``).join('\n')}`
      : '';
    return `Untuk topik **${matched.title}** (${matched.pos_label}, Kelas ${matched.grade_level}):\n\n${matched.summary}\n\nPoin kunci: ${(matched.subtopics || []).join(' • ')}.${fText}\n\nMau lanjut bahas contoh soal hitungannya?`;
  }

  return `Siap **${first}**! Coba ceritakan soal atau konsep ekonomi Kelas ${targetGrade} yang lagi kamu pelajari biar langsung kita bahas tuntas.`;
}

const withTimeout = (promise, ms = 12000) => {
  let tid = null;
  const timer = new Promise((_, rej) => {
    tid = setTimeout(() => {
      const err = new Error('TIMEOUT');
      err.timeout = true;
      rej(err);
    }, ms);
  });
  return Promise.race([promise, timer]).finally(() => {
    if (tid) clearTimeout(tid);
  });
};

export async function getValidAccessToken(forceRefresh = false) {
  try {
    let session = null;
    if (!forceRefresh && typeof supabase?.auth?.getSession === 'function') {
      const { data } = await supabase.auth.getSession();
      session = data?.session || null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const expSec = Number(session?.expires_at || 0);
    const needsRefresh =
      forceRefresh ||
      !session?.access_token ||
      (expSec > 0 && expSec - nowSec <= 90);

    if (needsRefresh && typeof supabase?.auth?.refreshSession === 'function') {
      try {
        const { data: refData } = await supabase.auth.refreshSession();
        if (refData?.session?.access_token) {
          return String(refData.session.access_token).trim();
        }
      } catch (e) {}
    }

    return String(session?.access_token || '').trim();
  } catch (e) {
    return '';
  }
}

async function fetchJsonWithFreshAuth(url, payload, { timeoutMs = 12000, signal = null } = {}) {
  const effTimeout = Math.max(4000, Math.min(CLIENT_CHAT_MAX_TIMEOUT_MS, Number(timeoutMs) || 12000));
  if (signal && signal.aborted) {
    const abortErr = new Error('ABORTED');
    abortErr.name = 'AbortError';
    abortErr.aborted = true;
    throw abortErr;
  }
  const runOnce = async (token) => {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timedOut = false;
    const onExtAbort = () => {
      if (ctrl) ctrl.abort();
    };
    if (signal) {
      if (signal.aborted && ctrl) ctrl.abort();
      else signal.addEventListener('abort', onExtAbort, { once: true });
    }
    const tId = ctrl
      ? setTimeout(() => {
          timedOut = true;
          ctrl.abort();
        }, effTimeout)
      : null;
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await withTimeout(
        fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          ...(ctrl ? { signal: ctrl.signal } : {}),
        }),
        effTimeout
      );
      return res;
    } catch (err) {
      if (signal && signal.aborted && !timedOut) {
        const abortErr = new Error('ABORTED');
        abortErr.name = 'AbortError';
        abortErr.aborted = true;
        throw abortErr;
      }
      if (timedOut || (err && (err.timeout || err.message === 'TIMEOUT' || err.name === 'AbortError'))) {
        const timeoutErr = new Error('TIMEOUT');
        timeoutErr.name = 'AbortError';
        timeoutErr.timeout = true;
        throw timeoutErr;
      }
      throw err;
    } finally {
      if (tId) clearTimeout(tId);
      if (signal) signal.removeEventListener('abort', onExtAbort);
    }
  };

  let token = await getValidAccessToken(false);
  if (signal && signal.aborted) {
    const abortErr = new Error('ABORTED');
    abortErr.name = 'AbortError';
    abortErr.aborted = true;
    throw abortErr;
  }
  let res = await runOnce(token);
  if (res && res.status === 401 && !(signal && signal.aborted)) {
    const refreshed = await getValidAccessToken(true);
    if (refreshed && refreshed !== token && !(signal && signal.aborted)) {
      res = await runOnce(refreshed);
    }
  }
  return res;
}

export async function generateTutorReply({
  prompt = '',
  history = [],
  userName = 'Pendaki',
  userGrade = 11,
  userRole = 'student',
  teacherContext = null,
  activeChapter = null,
  languageCode = null,
  onboardingPrefs = null,
  imageBase64 = null,
  documentContext = null,
  curriculumContext = null,
  thinkingMode = false,
  voiceMode = false,
  skipCooldown = false,
  timeoutMs = null,
  signal = null,
}) {
  if (signal && signal.aborted) {
    return { ok: false, aborted: true, answer: '' };
  }
  await loadAiConfig();
  const isTeacher = String(userRole || '').trim().toLowerCase() === 'teacher';
  const targetGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const apiKey = String(cachedCfg.apiKey || DEFAULT_GEMINI_HYDROGEN_KEY).trim();
  const safePrompt = String(prompt || '').trim();
  const ragDocs = isTeacher ? '' : retrieveCurriculumRagContext(safePrompt, activeChapter, targetGrade);
  const gradeFocus = GRADE_SYLLABUS_FOCUS[targetGrade] || GRADE_SYLLABUS_FOCUS[11];
  let activeLang = languageCode;
  if (!activeLang) {
    try {
      const stored =
        (await AsyncStorage.getItem(CANONICAL_LANG_KEY)) ||
        (await AsyncStorage.getItem(LEGACY_LANG_KEY));
      activeLang = normalizeLangCode(stored || 'id');
    } catch (e) {
      activeLang = 'id';
    }
  } else {
    activeLang = normalizeLangCode(activeLang);
  }
  const langInstruction = getAiLanguageInstruction(activeLang);

  const onboardingDirective = (() => {
    if (!onboardingPrefs || typeof onboardingPrefs !== 'object') return '';
    const lines = [];
    if (onboardingPrefs.proficiencyLabel || onboardingPrefs.proficiencyLevel) {
      lines.push(`Level pemahaman siswa: ${onboardingPrefs.proficiencyLabel || onboardingPrefs.proficiencyLevel}`);
    }
    if (onboardingPrefs.learningStyleLabel || onboardingPrefs.learningStyle) {
      lines.push(`Gaya belajar favorit: ${onboardingPrefs.learningStyleLabel || onboardingPrefs.learningStyle}`);
    }
    const goals =
      Array.isArray(onboardingPrefs.learningGoalLabels) && onboardingPrefs.learningGoalLabels.length > 0
        ? onboardingPrefs.learningGoalLabels
        : Array.isArray(onboardingPrefs.learningGoals)
        ? onboardingPrefs.learningGoals
        : [];
    if (goals.length > 0) {
      lines.push(`Target utama belajar: ${goals.join(', ')}`);
    }
    if (onboardingPrefs.recommendedStrategy) {
      lines.push(`Strategi yang disarankan: ${onboardingPrefs.recommendedStrategy}`);
    }
    if (onboardingPrefs.dailyXpTarget || onboardingPrefs.dailyMinutes) {
      lines.push(
        `Komitmen harian: ${onboardingPrefs.dailyMinutes || 15} menit/hari (${onboardingPrefs.dailyXpTarget || onboardingPrefs.dailyTarget || 200} XP/hari)`
      );
    }
    return lines.length > 0
      ? `Profil pemetaan awal siswa (sesuaikan gaya penjelasan, contoh, dan tingkat kedalaman materi dengan profil ini):\n- ${lines.join('\n- ')}`
      : '';
  })();

  const normalizedHistory = (Array.isArray(history) ? history : [])
    .filter((m) => m && !m.isError && !m.isStopped && String(m.text ?? m.content ?? '').trim())
    .slice(-16)
    .map((m) => ({
      role: m.role === 'bot' || m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
      content: String(m.text ?? m.content ?? '').trim(),
    }));
  const isFollowUpTurn =
    normalizedHistory.length > 0 &&
    (safePrompt.length <= 45 ||
      /(?:lebih\s+detail|jelaskan\s+lagi|contoh(?:nya)?|maksudnya|lanjut(?:kan)?|kenapa|bagaimana|terus|ringkas)/i.test(
        safePrompt
      ));

  const systemPrompt = isTeacher
    ? [
        'Kamu adalah EkoTutor AI — Asisten Pendidik Ekonomi SMA (Kurikulum Merdeka Fase E Kelas 10 dan Fase F Kelas 11–12) yang profesional, lugas, dan sistematis.',
        langInstruction,
        `Nama pendidik: ${userName}.${teacherContext?.school ? ` Sekolah: ${teacherContext.school}.` : ''}`,
        'Bantu menyusun kisi-kisi & soal HOTS (C4–C6), modul ajar 2 JP, LKPD, rubrik penilaian, strategi remedial/pengayaan, dan analisis kesulitan kelas secara siap pakai tanpa menyapa guru seperti siswa dan tanpa menyebut gamifikasi XP.',
      ]
        .filter(Boolean)
        .join('\n\n')
    : [
        ADAPTIVE_SYSTEM_PROMPT,
        langInstruction,
        `Nama pengguna: ${userName}. Tingkat kelas aktif: ${gradeFocus}.`,
        `Prioritaskan contoh kasus, rumus, istilah, dan latihan soal sesuai kurikulum Ekonomi Kelas ${targetGrade} SMA.`,
        onboardingDirective,
        !voiceMode && !isFollowUpTurn && activeChapter && Number(activeChapter.grade_level) === targetGrade
          ? `Bab terakhir yang dibuka siswa: ${activeChapter.pos_label} Kelas ${activeChapter.grade_level} - ${activeChapter.title} (hanya referensi tambahan, utamakan topik yang sedang ditanyakan siswa).`
          : '',
        !voiceMode && !isFollowUpTurn && ragDocs
          ? `Pengetahuan kurikulum Kelas ${targetGrade} relevan:\n${ragDocs}`
          : '',
      ]
        .filter(Boolean)
        .join('\n\n');

  // Hanya kirim curriculumContext jika pengguna melampirkan bab secara eksplisit (cegah hijack ke Bab 1 saat follow-up/suara)
  const resolvedCurriculumContext = curriculumContext || null;

  const cleanHistory = normalizedHistory.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const lastHist = normalizedHistory[normalizedHistory.length - 1];
  const needAppendPrompt =
    Boolean(safePrompt) && !(lastHist && lastHist.role === 'user' && lastHist.content === safePrompt);

  const contents = needAppendPrompt
    ? [...cleanHistory, { role: 'user', parts: [{ text: safePrompt }] }]
    : [...cleanHistory];

  /* 1. Jalur Utama Produksi: Server-Side Proxy Vercel (API key aman di server + Bearer JWT auto-refresh) */
  const proxyUrl = String(cachedCfg.proxyUrl || EKOTUTOR_PROXY_URL).trim();
  const now = Date.now();
  const allowBypassCooldown = Boolean(skipCooldown || voiceMode);
  const proxyTimeoutMs = Math.max(
    4000,
    Math.min(
      CLIENT_CHAT_MAX_TIMEOUT_MS,
      Number(timeoutMs) || (imageBase64 || thinkingMode || documentContext ? CLIENT_CHAT_MAX_TIMEOUT_MS : voiceMode ? 12000 : 22000)
    )
  );
  if (proxyUrl && (allowBypassCooldown || !lastProxyCallAt || now - lastProxyCallAt >= CLIENT_COOLDOWN_MS)) {
    if (!allowBypassCooldown) lastProxyCallAt = now;
    try {
      const proxyMessages = [
        ...normalizedHistory,
        ...(needAppendPrompt ? [{ role: 'user', content: safePrompt }] : []),
      ];

      const proxyPayload = {
        messages: proxyMessages,
        systemPrompt,
        temperature: cachedCfg.temperature,
        maxTokens: voiceMode
          ? 360
          : isTeacher
            ? Math.max(1600, Number(cachedCfg.maxTokens) || 1600)
            : cachedCfg.maxTokens,
      };
      if (isTeacher) {
        proxyPayload.userRole = 'teacher';
        proxyPayload.role = 'teacher';
        if (teacherContext) proxyPayload.teacherContext = teacherContext;
      }
      if (imageBase64) proxyPayload.imageBase64 = imageBase64;
      if (documentContext) proxyPayload.documentContext = documentContext;
      if (resolvedCurriculumContext) proxyPayload.curriculumContext = resolvedCurriculumContext;
      if (thinkingMode) proxyPayload.thinkingMode = true;
      if (voiceMode) proxyPayload.voiceMode = true;

      const res = await fetchJsonWithFreshAuth(proxyUrl, proxyPayload, { timeoutMs: proxyTimeoutMs, signal });
      if (signal && signal.aborted) {
        return { ok: false, aborted: true, answer: '' };
      }
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && json?.text) {
          return { ok: true, source: json.provider || 'ekotutor_proxy', answer: stripArtifacts(json.text) };
        }
      } else if (res.status === 429) {
        const rl = await res.json().catch(() => ({}));
        if (rl && rl.code === 'AI_QUOTA_EXCEEDED') {
          return {
            ok: false,
            status: 429,
            code: 'AI_QUOTA_EXCEEDED',
            quotaExceeded: rl,
            error: rl.error || 'Kuota harian EkoTutor AI sudah tercapai.',
            answer: '',
          };
        }
        return {
          ok: true,
          source: 'rate_limited',
          answer: rl.error || 'Terlalu banyak pertanyaan dalam waktu singkat. Tunggu beberapa detik lalu coba lagi ya!',
        };
      }
    } catch (e) {
      if ((signal && signal.aborted) || (e && e.aborted)) {
        return { ok: false, aborted: true, answer: '' };
      }
      if (e && (e.timeout || e.message === 'TIMEOUT' || e.name === 'AbortError')) {
        return {
          ok: false,
          timeout: true,
          status: 504,
          error: 'Koneksi ke server EkoTutor AI melebihi batas waktu. Coba kirim ulang pertanyaanmu.',
          answer: '',
        };
      }
      /* Fallback senyap ke BYOK (jika ada) atau Adaptive RAG lokal */
    }
  }

  if (signal && signal.aborted) {
    return { ok: false, aborted: true, answer: '' };
  }

  if (apiKey) {
    const isExpress = /^AQ\./i.test(apiKey);
    const isGemini = cachedCfg.provider === 'gemini' || /^(AIza|AQ\.)/i.test(apiKey);

    if (isGemini) {
      const models = [cachedCfg.model || 'gemini-2.5-flash', 'gemini-2.0-flash'];
      for (const modelName of models) {
        const urls = isExpress
          ? [
              `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
              `https://aiplatform.googleapis.com/v1/publishers/google/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
            ]
          : [
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
            ];

        for (const url of urls) {
          try {
            const res = await withTimeout(
              fetch(url, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-goog-api-key': apiKey,
                },
                body: JSON.stringify({
                  systemInstruction: { parts: [{ text: systemPrompt }] },
                  contents,
                  generationConfig: {
                    temperature: cachedCfg.temperature,
                    maxOutputTokens: cachedCfg.maxTokens,
                  },
                }),
              }),
              11000
            );
            if (res.ok) {
              const json = await res.json();
              const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                return { ok: true, source: 'gemini_hydrogen', answer: stripArtifacts(text) };
              }
            }
          } catch (e) { /* next endpoint */ }
        }
      }
    }
  }

  if (isTeacher) {
    return {
      ok: true,
      source: 'teacher_offline_fallback',
      answer:
        'Koneksi ke server EkoTutor AI sedang terganggu. Mohon periksa jaringan internet Bapak/Ibu lalu kirim ulang permintaan perangkat ajar atau analisis kelas ini.',
    };
  }

  return {
    ok: true,
    source: 'adaptive_rag',
    answer: stripArtifacts(buildSmartAdaptiveFallback(prompt, userName, activeChapter, targetGrade, { voiceMode })),
  };
}

/**
 * Transkripsi rekaman audio (Mode Dikte / Mode Suara) via `/api/ekotutor-transcribe`
 * dengan header Authorization token sesi Supabase user yang sedang login (auto-refresh).
 */
export async function transcribeAudio({ audioBase64, mimeType = 'audio/m4a', timeoutMs = 12000, signal = null } = {}) {
  if (!audioBase64 || typeof audioBase64 !== 'string') {
    return { ok: false, error: 'Rekaman suara kosong.' };
  }
  await loadAiConfig();
  const endpoint = String(cachedCfg.transcribeUrl || EKOTUTOR_TRANSCRIBE_URL).trim();
  if (!endpoint) {
    return { ok: false, error: 'Endpoint transkripsi suara belum tersedia.' };
  }

  try {
    const res = await fetchJsonWithFreshAuth(
      endpoint,
      { audioBase64, mimeType },
      { timeoutMs: Number(timeoutMs) || 12000, signal }
    );
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.ok && json?.text) {
      return { ok: true, text: String(json.text).trim() };
    }
    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        code: 'AUTH_REQUIRED',
        error: 'Sesi login perlu diperbarui. Silakan keluar lalu masuk kembali.',
      };
    }
    return {
      ok: false,
      status: res.status,
      silent: Boolean(json?.silent),
      error: json?.error || 'Suara tidak terdengar jelas. Coba rekam ulang ya.',
    };
  } catch (e) {
    if (signal && signal.aborted) {
      return { ok: false, aborted: true, error: '' };
    }
    const isTimeout = e && (e.name === 'AbortError' || e.message === 'TIMEOUT');
    return {
      ok: false,
      timeout: isTimeout,
      error: isTimeout
        ? 'Transkripsi suara melebihi batas waktu. Coba rekam kalimat lebih singkat.'
        : 'Gagal terhubung ke layanan transkripsi suara. Periksa koneksi internetmu.',
    };
  }
}

/**
 * Jalur Live Hands-Free (`expo-speech-recognition` -> `/api/ekotutor` dengan `voiceMode: true`):
 * nol upload audio dan nol Whisper, memakai mekanisme auth Bearer yang sama dengan chat teks.
 */
export async function requestLiveVoiceReply({
  transcript = '',
  history = [],
  userName = 'Pendaki',
  userGrade = 11,
  userRole = 'student',
  teacherContext = null,
  languageCode = null,
  timeoutMs = 12000,
  signal = null,
} = {}) {
  const cleanTranscript = String(transcript || '').trim();
  if (cleanTranscript.length < 2) {
    return { ok: true, silent: true, reply: '' };
  }

  await loadAiConfig();
  const proxyUrl = String(cachedCfg.proxyUrl || EKOTUTOR_PROXY_URL).trim();
  if (!proxyUrl) {
    return { ok: false, error: 'Endpoint EkoTutor AI belum tersedia.' };
  }

  const isTeacher = String(userRole || '').trim().toLowerCase() === 'teacher';
  const targetGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const gradeFocus = GRADE_SYLLABUS_FOCUS[targetGrade] || GRADE_SYLLABUS_FOCUS[11];

  let activeLang = languageCode;
  if (!activeLang) {
    try {
      const stored =
        (await AsyncStorage.getItem(CANONICAL_LANG_KEY)) ||
        (await AsyncStorage.getItem(LEGACY_LANG_KEY));
      activeLang = normalizeLangCode(stored || 'id');
    } catch (e) {
      activeLang = 'id';
    }
  } else {
    activeLang = normalizeLangCode(activeLang);
  }
  const langInstruction = getAiLanguageInstruction(activeLang);

  const systemPrompt = isTeacher
    ? [
        'Kamu adalah EkoTutor AI (Raka) dalam Mode Suara untuk Guru Ekonomi SMA. Jawab langsung, hangat, ringkas 2 sampai 4 kalimat percakapan lisan tanpa markdown, bintang, atau daftar bernomor panjang.',
        langInstruction,
        `Nama pendidik: ${userName}.${teacherContext?.school ? ` Sekolah: ${teacherContext.school}.` : ''}`,
      ]
        .filter(Boolean)
        .join('\n\n')
    : [
        'Kamu adalah Raka (EkoTutor AI) dalam Mode Suara langsung. Jawab hangat, ramah, jelas, dan ringkas dalam 2 sampai 4 kalimat percakapan lisan yang enak didengar tanpa markdown, bintang, atau simbol teknis.',
        langInstruction,
        `Nama siswa: ${userName}. Tingkat kelas aktif: ${gradeFocus}.`,
      ]
        .filter(Boolean)
        .join('\n\n');

  const cleanHistory = (Array.isArray(history) ? history : [])
    .filter((m) => m && String(m.text ?? m.content ?? '').trim())
    .slice(-8)
    .map((m) => ({
      role: m.role === 'bot' || m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
      content: String(m.text ?? m.content ?? '').trim().slice(0, 600),
    }));

  const lastHist = cleanHistory[cleanHistory.length - 1];
  const needAppend = !(lastHist && lastHist.role === 'user' && lastHist.content === cleanTranscript);
  const messages = needAppend
    ? [...cleanHistory, { role: 'user', content: cleanTranscript }]
    : cleanHistory;

  const payload = {
    messages,
    systemPrompt,
    temperature: 0.45,
    maxTokens: 360,
    voiceMode: true,
    profile: { name: userName, grade: targetGrade },
  };
  if (isTeacher) {
    payload.userRole = 'teacher';
    payload.role = 'teacher';
    if (teacherContext) payload.teacherContext = teacherContext;
  }

  try {
    const res = await fetchJsonWithFreshAuth(proxyUrl, payload, {
      timeoutMs: Number(timeoutMs) || 12000,
      signal,
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.ok && json?.text) {
      return {
        ok: true,
        silent: false,
        reply: stripArtifacts(json.text),
        provider: json.provider || 'ekotutor_proxy',
        model: json.model || '',
      };
    }
    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        code: 'AUTH_REQUIRED',
        error: 'Sesi login perlu diperbarui. Silakan keluar lalu masuk kembali.',
      };
    }
    if (res.status === 429) {
      if (json && json.code === 'AI_QUOTA_EXCEEDED') {
        return {
          ok: false,
          status: 429,
          code: 'AI_QUOTA_EXCEEDED',
          quotaExceeded: json,
          error: json.error || 'Kuota harian EkoTutor AI sudah tercapai.',
        };
      }
      return {
        ok: false,
        status: 429,
        code: 'RATE_LIMITED',
        error: json?.error || 'Terlalu cepat bertanya. Tunggu sebentar lalu bicara lagi.',
      };
    }
    return {
      ok: false,
      status: res.status,
      code: json?.code || 'UPSTREAM_UNAVAILABLE',
      error: json?.error || 'Server EkoTutor AI sedang sibuk. Coba bicara lagi sebentar ya.',
    };
  } catch (e) {
    if (signal && signal.aborted) {
      return { ok: false, aborted: true, error: '' };
    }
    const isTimeout = e && (e.name === 'AbortError' || e.message === 'TIMEOUT');
    return {
      ok: false,
      timeout: isTimeout,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Respon EkoTutor agak lambat. Coba bicara lagi ya.'
        : 'Koneksi internet terganggu. Periksa jaringan lalu coba lagi.',
    };
  }
}

/**
 * Endpoint 1-hop Mode Suara fallback Expo Go (`/api/ekotutor-voice`): transkripsi Groq Whisper
 * sekaligus balasan percakapan singkat dalam satu permintaan HTTP dengan Bearer JWT auto-refresh.
 */
export async function sendVoiceTurn({
  audioBase64,
  mimeType = 'audio/m4a',
  durationMs = 0,
  history = [],
  studentContext = null,
  userRole = 'student',
  teacherContext = null,
  languageCode = null,
  timeoutMs = 12000,
  signal = null,
} = {}) {
  if (!audioBase64 || typeof audioBase64 !== 'string') {
    return { ok: false, error: 'Rekaman suara kosong.' };
  }
  await loadAiConfig();
  const endpoint = String(cachedCfg.voiceUrl || EKOTUTOR_VOICE_URL).trim();
  if (!endpoint) {
    return { ok: false, error: 'Endpoint Mode Suara belum tersedia.' };
  }

  const cleanHistory = (Array.isArray(history) ? history : [])
    .filter((m) => m && String(m.text ?? m.content ?? '').trim())
    .slice(-8)
    .map((m) => ({
      role: m.role === 'bot' || m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
      content: String(m.text ?? m.content ?? '').trim().slice(0, 600),
    }));

  const isTeacher = String(userRole || '').trim().toLowerCase() === 'teacher';
  const payload = {
    audioBase64,
    mimeType,
    durationMs: Math.max(0, Math.round(Number(durationMs) || 0)),
    history: cleanHistory,
    studentContext,
    ...(languageCode ? { lang: normalizeLangCode(languageCode) } : {}),
  };
  if (isTeacher) {
    payload.userRole = 'teacher';
    payload.role = 'teacher';
    if (teacherContext) payload.teacherContext = teacherContext;
  }

  try {
    const res = await fetchJsonWithFreshAuth(endpoint, payload, {
      timeoutMs: Number(timeoutMs) || 12000,
      signal,
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json?.ok) {
      if (json.silent) {
        return { ok: true, silent: true, transcript: '', reply: '' };
      }
      if (json.reply) {
        return {
          ok: true,
          silent: false,
          transcript: String(json.transcript || '').trim(),
          reply: stripArtifacts(json.reply),
          provider: json.provider || 'ekotutor_voice',
          model: json.model || '',
        };
      }
    }
    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        code: 'AUTH_REQUIRED',
        error: 'Sesi login perlu diperbarui. Silakan keluar lalu masuk kembali.',
      };
    }
    if (res.status === 429) {
      if (json && json.code === 'AI_QUOTA_EXCEEDED') {
        return {
          ok: false,
          status: 429,
          code: 'AI_QUOTA_EXCEEDED',
          quotaExceeded: json,
          error: json.error || 'Kuota harian EkoTutor AI sudah tercapai.',
        };
      }
      return {
        ok: false,
        status: 429,
        code: 'RATE_LIMITED',
        error: json?.error || 'Terlalu banyak permintaan suara. Tunggu sebentar ya.',
      };
    }
    return {
      ok: false,
      status: res.status,
      code: json?.code || 'UPSTREAM_UNAVAILABLE',
      error: json?.error || 'Server Mode Suara sedang sibuk. Coba bicara lagi sebentar ya.',
    };
  } catch (e) {
    if (signal && signal.aborted) {
      return { ok: false, aborted: true, error: '' };
    }
    const isTimeout = e && (e.name === 'AbortError' || e.message === 'TIMEOUT');
    return {
      ok: false,
      timeout: isTimeout,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Respon suara agak lambat, silakan coba bicara lagi.'
        : 'Gagal terhubung ke Mode Suara. Periksa koneksi internetmu.',
    };
  }
}

export function cleanAndParseJson(rawText) {
  const cleaned = stripArtifacts(rawText)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : cleaned).trim();
  if (!body) return null;

  const tryParse = (str) => {
    try {
      return JSON.parse(str);
    } catch (e) {
      try {
        return JSON.parse(str.replace(/,\s*([}\]])/g, '$1'));
      } catch (e2) {
        return null;
      }
    }
  };

  const direct = tryParse(body);
  if (direct !== null) return direct;

  const firstBracket = body.indexOf('[');
  const firstBrace = body.indexOf('{');
  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    const lastBracket = body.lastIndexOf(']');
    if (lastBracket > firstBracket) {
      const arr = tryParse(body.slice(firstBracket, lastBracket + 1));
      if (arr !== null) return arr;
    }
  }
  if (firstBrace !== -1) {
    const lastBrace = body.lastIndexOf('}');
    if (lastBrace > firstBrace) {
      const obj = tryParse(body.slice(firstBrace, lastBrace + 1));
      if (obj !== null) return obj;
    }
  }
  return null;
}

export function validateHotsQuestionSchema(rawObj, fallbackMeta = {}) {
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
  const stem = String(rawObj.stem ?? rawObj.pertanyaan ?? '').trim();
  if (stem.length < 24) return null;
  if (/Pada materi .* manakah pernyataan yang tepat/i.test(stem)) return null;

  let rawOpts = rawObj.opts ?? rawObj.opsi ?? rawObj.options;
  if (rawOpts && !Array.isArray(rawOpts) && typeof rawOpts === 'object') {
    rawOpts = ['A', 'B', 'C', 'D', 'E'].map((k) => rawOpts[k] ?? rawOpts[k.toLowerCase()]);
  }
  if (!Array.isArray(rawOpts) || rawOpts.length !== 5) return null;
  const opts = rawOpts.map((o) => String(o || '').replace(/^[A-E][.)]\s+/i, '').trim());
  if (opts.some((o) => !o || o.length < 2)) return null;
  if (new Set(opts.map((o) => o.toLowerCase())).size < 5) return null;

  let ci = rawObj.correctIndex ?? rawObj.kunci ?? rawObj.correct_index;
  if (typeof ci === 'string') {
    const letterIdx = ['A', 'B', 'C', 'D', 'E'].indexOf(ci.trim().toUpperCase().charAt(0));
    ci = letterIdx >= 0 ? letterIdx : Number(ci);
  }
  ci = Number(ci);
  if (!Number.isInteger(ci) || ci < 0 || ci > 4) return null;

  const explanation = String(rawObj.explanation ?? rawObj.pembahasan ?? '').trim();
  if (explanation.length < 15) return null;

  const validTypes = ['kasus', 'hitungan', 'akuntansi', 'sebab_akibat', 'kompleks'];
  const validCog = ['C4', 'C5', 'C6'];
  const validDiff = ['standar', 'menengah', 'ekstrem'];

  return {
    type: validTypes.includes(rawObj.type) ? rawObj.type : (fallbackMeta.type || 'kasus'),
    cognitive: validCog.includes(rawObj.cognitive) ? rawObj.cognitive : (fallbackMeta.cognitive || 'C4'),
    difficulty: validDiff.includes(rawObj.difficulty) ? rawObj.difficulty : (fallbackMeta.difficulty || 'menengah'),
    stem,
    opts,
    correctIndex: ci,
    formulaHint: String(rawObj.formulaHint ?? rawObj.rumus ?? '').trim(),
    explanation,
  };
}

export async function generateStructuredJson(userPrompt, systemPrompt, opts = {}) {
  try {
    await loadAiConfig();
    const timeoutMs = Math.min(12000, Number(opts.timeoutMs) || 8500);
    const proxyUrl = String(cachedCfg.proxyUrl || EKOTUTOR_PROXY_URL).trim();

    if (proxyUrl) {
      try {
        const resProxy = await fetchJsonWithFreshAuth(
          proxyUrl,
          {
            messages: [{ role: 'user', content: String(userPrompt || '').trim() }],
            systemPrompt,
            temperature: opts.temperature !== undefined ? opts.temperature : 0.5,
            maxTokens: Number(opts.maxTokens) || 1100,
            jsonMode: true,
          },
          { timeoutMs }
        );
        if (resProxy.ok) {
          const pData = await resProxy.json();
          if (pData?.ok && pData?.text) return cleanAndParseJson(pData.text);
        }
      } catch (e) {}
    }

    const apiKey = String(cachedCfg.apiKey || '').trim();
    if (!apiKey) return null;
    const modelName = cachedCfg.model || 'gemini-2.5-flash';
    const isExpress = /^AQ\./i.test(apiKey);
    const url = isExpress
      ? `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`
      : `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await withTimeout(
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: opts.temperature !== undefined ? opts.temperature : 0.5,
            maxOutputTokens: Number(opts.maxTokens) || 1100,
            responseMimeType: 'application/json',
          },
        }),
      }),
      timeoutMs
    );
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return cleanAndParseJson(text);
  } catch (e) {
    return null;
  }
}

export async function translateQuestion(qObj, langMeta) {
  if (!qObj || !langMeta || langMeta.code === 'id') return null;
  const stemSrc = String(qObj.stem || qObj.q || '').trim();
  const optsSrc = Array.isArray(qObj.opts) ? qObj.opts : [];
  if (!stemSrc || optsSrc.length !== 5) return null;
  const targetName = langMeta.aiName || langMeta.name || langMeta.code;
  const sysPrompt = `You are a certified high-school Economics & Accounting translator. Translate the multiple-choice question 100% into ${targetName} (${langMeta.code}). Keep all numbers and formulas exact. Return ONLY valid JSON: {"stem":string,"opts":[string,string,string,string,string],"formulaHint":string,"explanation":string}. Never leave Indonesian text untranslated.`;
  const parsed = await generateStructuredJson(
    JSON.stringify({
      stem: stemSrc,
      opts: optsSrc,
      formulaHint: qObj.formulaHint || '',
      explanation: qObj.explanation || qObj.exp || '',
    }),
    sysPrompt,
    { timeoutMs: 4000, maxTokens: 1200, temperature: 0.2 }
  );
  if (!parsed || !parsed.stem || !Array.isArray(parsed.opts) || parsed.opts.length !== 5) return null;
  return {
    stem: String(parsed.stem).trim(),
    q: String(parsed.stem).trim(),
    opts: parsed.opts.map((o) => String(o || '').trim()),
    formulaHint: String(parsed.formulaHint || qObj.formulaHint || '').trim(),
    explanation: String(parsed.explanation || qObj.explanation || qObj.exp || '').trim(),
    exp: String(parsed.explanation || qObj.explanation || qObj.exp || '').trim(),
  };
}
