/* ==========================================================================
   EkoPuncak — Real LLM API Client & Conversational Engine (`ai-config.js`)
   File: src/config/ai-config.js
   --------------------------------------------------------------------------
   - Menyediakan `callRealAI(messages, systemPrompt)` yang memanggil LLM API
     sungguhan secara berurutan:
     1. Gemini API (`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=...`)
     2. Groq / OpenAI / OpenRouter Compatible API
     3. Ollama Lokal (`http://127.0.0.1:11434/v1/chat/completions`)
   - Menyimpan konfigurasi API Key di `localStorage` (`ekopuncak_ai_api_config`).
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;
  const STORAGE_KEY = 'ekopuncak_ai_api_config';

  const ADAPTIVE_SYSTEM_PROMPT = `Kamu adalah EkoTutor AI, asisten belajar dan teman diskusi Ekonomi SMA (Kelas 10, 11, dan 12) di platform EkoPuncak.
Gaya bicara dan kepribadianmu ramah, jelas, dan interaktif seperti asisten belajar modern:
1. Jika pengguna menyapa, menanyakan kabar, menanyakan sedang apa, atau mengobrol santai (misal: "halo", "hallo", "apa kabar?", "kamu sedang apa?", "lagi pusing nih", "makasih"):
   Jawab dengan singkat (1–2 kalimat saja), hangat, santai, relevan dengan pertanyaannya, dan natural seperti teman diskusi pintar. JANGAN memunculkan materi pelajaran jika belum ditanya!
2. Jika pengguna bertanya pertanyaan konsep singkat/sederhana (misal: "apa itu inflasi?", "rumus elastisitas apa?"):
   Jawab langsung ke intinya dalam 1–2 paragraf singkat dan jelas tanpa bertele-tele.
3. Jika pengguna meminta bedah soal hitungan, jurnal akuntansi, atau penjelasan mendalam:
   Berikan langkah-langkah penyelesaian yang terstruktur, rapi, dan mudah dipahami.
4. Selalu perhatikan konteks riwayat percakapan sebelumnya agar nyambung saat pengguna bertanya tindak lanjut.`;

  const DEFAULT_API_KEY = 'AQ.Ab8RN6JPLjFmEb4ytdSrqXwyHUwZU-8ywKrpuQVL2cuE9w1jxg';

  const DEFAULT_CONFIG = Object.freeze({
    provider: 'auto', // 'auto' | 'gemini' | 'groq' | 'openai' | 'ollama'
    apiKey: DEFAULT_API_KEY,
    geminiModel: 'gemini-2.5-flash',
    openaiEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
    openaiModel: 'llama-3.3-70b-versatile',
    ollamaEndpoint: 'http://127.0.0.1:11434/v1/chat/completions',
    ollamaModel: 'qwen3:8b',
    temperature: 0.5,
    maxTokens: 1024,
  });

  function loadConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const merged = { ...DEFAULT_CONFIG, ...raw };
      if (!String(merged.apiKey || '').trim()) merged.apiKey = DEFAULT_API_KEY;
      return merged;
    } catch (e) {
      return { ...DEFAULT_CONFIG };
    }
  }

  let currentConfig = loadConfig();

  function saveConfig(patch = {}) {
    currentConfig = { ...currentConfig, ...patch };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig));
    } catch (e) { /* ignore storage quota */ }
    return currentConfig;
  }

  function stripTechnicalArtifacts(rawText) {
    return String(rawText || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/^<think>[\s\S]*$/gi, '')
      .trim();
  }

  const withTimeout = (promise, ms = 10000) =>
    Promise.race([
      promise,
      new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), ms)),
    ]);

  /**
   * Membersihkan markdown code fence (```json ... ```), tag <think>, dan koma berlebih
   * sebelum melakukan JSON.parse() dengan aman.
   */
  function cleanAndParseJson(rawText) {
    const cleaned = stripTechnicalArtifacts(rawText)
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
          const noTrailComma = str.replace(/,\s*([}\]])/g, '$1');
          return JSON.parse(noTrailComma);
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

  /**
   * Validasi ketat struktur soal HOTS hasil AI (mendukung skema EN stem/opts/correctIndex/explanation
   * maupun skema ID pertanyaan/opsi/kunci/pembahasan) sebelum disimpan ke cache/cloud.
   */
  function validateHotsQuestionSchema(rawObj, fallbackMeta = {}) {
    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
    const stemRaw = rawObj.stem ?? rawObj.pertanyaan ?? '';
    const stem = String(stemRaw).trim();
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

  /**
   * Memanggil API LLM sungguhan secara berurutan dengan dukungan batas waktu (timeoutMs).
   * Untuk Bank Soal HOTS di balik layar, timeout dibatasi ketat (<= 4000ms) agar selalu responsif.
   */
  async function callRealAI(messages = [], systemPrompt = ADAPTIVE_SYSTEM_PROMPT, opts = {}) {
    const cfg = currentConfig;
    const apiKey = String(cfg.apiKey || '').trim();
    const timeoutMs = Math.max(1200, Number(opts.timeoutMs) || 12000);
    const maxTokens = Number(opts.maxTokens) || cfg.maxTokens;
    const temperature = opts.temperature !== undefined ? opts.temperature : cfg.temperature;
    const jsonMode = Boolean(opts.jsonMode);
    const deadline = Date.now() + timeoutMs;

    /* Normalisasi riwayat pesan */
    const cleanMessages = messages
      .filter((m) => m && m.text && String(m.text).trim())
      .slice(-10)
      .map((m) => ({
        role: m.role === 'bot' || m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.text).trim(),
      }));

    if (!cleanMessages.length) return null;

    /* A. Deteksi otomatis endpoint berdasarkan prefix kunci API */
    if (apiKey) {
      const isExpressKey = /^AQ\./i.test(apiKey);
      const isGeminiKey = cfg.provider === 'gemini' || (cfg.provider === 'auto' && /^(AIza|AQ\.)/i.test(apiKey));
      const isGroqKey = cfg.provider === 'groq' || (cfg.provider === 'auto' && /^gsk_/i.test(apiKey));

      if (isGeminiKey) {
        const modelsToTry = opts.singleAttempt
          ? [cfg.geminiModel || 'gemini-2.5-flash']
          : [cfg.geminiModel || 'gemini-2.5-flash', 'gemini-2.0-flash'];
        const contents = cleanMessages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        for (const modelName of modelsToTry) {
          const urls = isExpressKey
            ? [
                `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
                ...(opts.singleAttempt
                  ? []
                  : [
                      `https://aiplatform.googleapis.com/v1/publishers/google/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
                      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
                    ]),
              ]
            : [`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`];

          for (const url of urls) {
            const remain = deadline - Date.now();
            if (remain <= 250) return null;
            try {
              const genConfig = {
                temperature,
                maxOutputTokens: maxTokens,
              };
              if (jsonMode) genConfig.responseMimeType = 'application/json';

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
                    generationConfig: genConfig,
                  }),
                }),
                Math.min(remain, timeoutMs)
              );
              if (res.ok) {
                const data = await res.json();
                const text =
                  data &&
                  data.candidates &&
                  data.candidates[0] &&
                  data.candidates[0].content &&
                  data.candidates[0].content.parts &&
                  data.candidates[0].content.parts[0] &&
                  data.candidates[0].content.parts[0].text;
                if (text) return stripTechnicalArtifacts(text);
              }
            } catch (e) { /* silent fallback ke endpoint berikutnya / null */ }
          }
        }
      } else {
        /* Groq / OpenAI / HuggingFace / Custom OpenAI-compatible */
        const endpoint = isGroqKey
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : /^hf_/i.test(apiKey)
            ? 'https://router.huggingface.co/hf-inference/models/Qwen/Qwen3-8B/v1/chat/completions'
            : cfg.openaiEndpoint || 'https://api.openai.com/v1/chat/completions';

        const modelName = isGroqKey
          ? 'llama-3.3-70b-versatile'
          : /^hf_/i.test(apiKey)
            ? 'Qwen/Qwen3-8B'
            : cfg.openaiModel || 'gpt-4o-mini';

        const remain = deadline - Date.now();
        if (remain > 250) {
          try {
            const res = await withTimeout(
              fetch(endpoint, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                  model: modelName,
                  messages: [{ role: 'system', content: systemPrompt }, ...cleanMessages],
                  temperature,
                  max_tokens: maxTokens,
                }),
              }),
              Math.min(remain, timeoutMs)
            );
            if (res.ok) {
              const data = await res.json();
              const text =
                data &&
                data.choices &&
                data.choices[0] &&
                data.choices[0].message &&
                data.choices[0].message.content;
              if (text) return stripTechnicalArtifacts(text);
            }
          } catch (e) { /* silent fallback */ }
        }
      }
    }

    /* B. Ollama lokal jika secara eksplisit diaktifkan */
    if (cfg.provider === 'ollama') {
      const remain = deadline - Date.now();
      if (remain > 250) {
        try {
          const resOll = await withTimeout(
            fetch(cfg.ollamaEndpoint || 'http://127.0.0.1:11434/v1/chat/completions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: cfg.ollamaModel || 'qwen3:8b',
                messages: [{ role: 'system', content: systemPrompt }, ...cleanMessages],
                temperature,
              }),
            }),
            Math.min(remain, 3500)
          );
          if (resOll.ok) {
            const data = await resOll.json();
            const text =
              data &&
              data.choices &&
              data.choices[0] &&
              data.choices[0].message &&
              data.choices[0].message.content;
            if (text) return stripTechnicalArtifacts(text);
          }
        } catch (e) { /* Ollama tidak aktif */ }
      }
    }

    return null;
  }

  /**
   * Silent Background JSON Generator (timeout ketat <= 4 detik + pembersihan markdown fence).
   * Jika gagal/timeout/rate-limit -> mengembalikan null secara senyap tanpa melempar error ke UI.
   */
  async function generateStructuredJson(userPrompt, systemPrompt, opts = {}) {
    try {
      const raw = await callRealAI(
        [{ role: 'user', text: userPrompt }],
        systemPrompt,
        {
          timeoutMs: Math.min(12000, Number(opts.timeoutMs) || 8500),
          maxTokens: Number(opts.maxTokens) || 1600,
          temperature: opts.temperature !== undefined ? opts.temperature : 0.5,
          jsonMode: true,
          singleAttempt: true,
        }
      );
      if (!raw) return null;
      return cleanAndParseJson(raw);
    } catch (e) {
      return null;
    }
  }

  const GRADE_SYLLABUS_FOCUS = {
    10: 'Kelas 10 SMA (Fase E: Konsep Dasar Ekonomi, Kelangkaan, Biaya Peluang, Permintaan-Penawaran, Elastisitas, Biaya Produksi/BEP, Struktur Pasar, Bank Sentral, OJK, Badan Usaha, Koperasi & Manajemen)',
    11: 'Kelas 11 SMA (Fase F1: Pendapatan Nasional PDB/PNB, Pertumbuhan Ekonomi, Ketenagakerjaan, Indeks Harga & Inflasi, Kebijakan Moneter & Fiskal, APBN/APBD, Perpajakan PPh/PBB & Perdagangan Internasional/Kurs)',
    12: 'Kelas 12 SMA (Fase F2: Persamaan Dasar Akuntansi, Siklus Akuntansi Perusahaan Jasa, Siklus Akuntansi Perusahaan Dagang, HPP, Laporan Keuangan, Ekonomi Digital & Persiapan TKA/UTBK-SNBT)',
  };

  /**
   * Fungsi utama yang dipanggil oleh `#tutor`:
   * 1. Memanggil `callRealAI(messages, systemPrompt)` terlebih dahulu.
   * 2. Jika belum ada API Key yang disetel, menggunakan Fuzzy Conversational & Economics Engine.
   */
  async function generateChatCompletion({ prompt, history = [], tutorContext = null, fallbackBuilder = null }) {
    const S = (EK.store && EK.store.get && EK.store.get()) || { user: { name: 'Teman', kelas: 11 }, grade: 11 };
    const userName = (S.user && S.user.name) || 'Teman';
    const userGrade = (EK.store && typeof EK.store.userGrade === 'function')
      ? EK.store.userGrade()
      : (Number((S.user && S.user.kelas) || S.grade) || 11);
    const gradeFocus = GRADE_SYLLABUS_FOCUS[userGrade] || GRADE_SYLLABUS_FOCUS[11];

    const fullMessages = [...history, { role: 'user', text: prompt }];
    const activeLangCode = (S.prefs && S.prefs.language_code) || (EK.i18n && EK.i18n.getLanguage && EK.i18n.getLanguage()) || 'id';
    const langInstruction = EK.i18n && typeof EK.i18n.getAiLanguageInstruction === 'function'
      ? EK.i18n.getAiLanguageInstruction(activeLangCode)
      : '';
    const sysPrompt = [
      ADAPTIVE_SYSTEM_PROMPT,
      langInstruction,
      `Nama siswa: ${userName}. Tingkat kelas aktif: ${gradeFocus}.`,
      `Fokuskan contoh kasus, istilah, rumus, dan latihan soal pada kurikulum Ekonomi Kelas ${userGrade} SMA.`,
      tutorContext && Number(tutorContext.grade_level) === userGrade
        ? `Konteks bab aktif yang sedang dibuka: ${tutorContext.title} (Kelas ${tutorContext.grade_level}).`
        : '',
    ].filter(Boolean).join('\n');

    /* 1. Coba panggil Real LLM API (Gemini / Groq / OpenAI / Ollama) */
    const realAiReply = await callRealAI(fullMessages, sysPrompt);
    if (realAiReply) {
      return { ok: true, source: 'real_llm', answer: realAiReply };
    }

    /* 2. Jika API Key belum diisi, gunakan Fuzzy Conversational & Economics Engine */
    const answerText = EK.rag && typeof EK.rag.generateAdaptiveReply === 'function'
      ? EK.rag.generateAdaptiveReply(prompt, userName, tutorContext, fallbackBuilder)
      : (typeof fallbackBuilder === 'function' ? fallbackBuilder(prompt, tutorContext) : 'Halo! Ada yang bisa kubantu?');

    return {
      ok: true,
      source: 'smart_engine',
      answer: stripTechnicalArtifacts(answerText),
    };
  }

  /**
   * Menerjemahkan soal HOTS (stem, 5 opsi A-E, formulaHint, explanation) ke bahasa target
   * menggunakan LLM JSON mode secara senyap. Mengembalikan objek tervalidasi atau null.
   */
  async function translateQuestion(qObj, langMeta) {
    if (!qObj || !langMeta || langMeta.code === 'id') return null;
    const stemSrc = String(qObj.stem || qObj.q || '').trim();
    const optsSrc = Array.isArray(qObj.opts) ? qObj.opts : [];
    const expSrc = String(qObj.explanation || qObj.exp || '').trim();
    const hintSrc = String(qObj.formulaHint || '').trim();
    if (!stemSrc || optsSrc.length !== 5) return null;

    const targetName = langMeta.aiName || langMeta.name || langMeta.code;
    const sysPrompt = `You are a certified high-school Economics & Accounting translator. Translate the provided multiple-choice question 100% into ${targetName} (${langMeta.code}). Keep all numbers, formulas, currency values, and mathematical accuracy identical. Return ONLY valid JSON with exact keys: {"stem": string, "opts": [string,string,string,string,string], "formulaHint": string, "explanation": string}. Never leave any Indonesian words untranslated.`;
    const userPrompt = JSON.stringify({
      stem: stemSrc,
      opts: optsSrc,
      formulaHint: hintSrc,
      explanation: expSrc,
    });

    const parsed = await generateStructuredJson(userPrompt, sysPrompt, {
      timeoutMs: 4000,
      maxTokens: 1200,
      temperature: 0.2,
    });
    if (!parsed || typeof parsed !== 'object') return null;
    const trStem = String(parsed.stem || '').trim();
    const trOpts = Array.isArray(parsed.opts) ? parsed.opts.map((o) => String(o || '').trim()) : [];
    if (!trStem || trOpts.length !== 5 || trOpts.some((o) => !o)) return null;
    return {
      stem: trStem,
      q: trStem,
      opts: trOpts,
      formulaHint: String(parsed.formulaHint || hintSrc).trim(),
      explanation: String(parsed.explanation || expSrc).trim(),
      exp: String(parsed.explanation || expSrc).trim(),
    };
  }

  EK.ai = {
    DEFAULT_CONFIG,
    ADAPTIVE_SYSTEM_PROMPT,
    getConfig: () => ({ ...currentConfig }),
    saveConfig,
    hasApiKey: () => Boolean((currentConfig.apiKey || '').trim()) || currentConfig.provider === 'ollama',
    setApiKey: (key, provider = 'auto') => saveConfig({ apiKey: String(key || '').trim(), provider }),
    callRealAI,
    cleanAndParseJson,
    validateHotsQuestionSchema,
    generateStructuredJson,
    translateQuestion,
    stripTechnicalArtifacts,
    generateChatCompletion,
  };
})();
