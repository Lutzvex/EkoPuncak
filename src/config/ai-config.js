// Secure LLM API Client & Conversational Engine (`ai-config.js`)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;
  const STORAGE_KEY = 'ekopuncak_ai_api_config';
  const DESKTOP_API_ORIGIN = 'https://www.ekopuncak.my.id';
  const IS_DESKTOP_APP = Boolean(
    (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
    (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
  );
  const PROXY_ENDPOINT = IS_DESKTOP_APP ? `${DESKTOP_API_ORIGIN}/api/ekotutor` : '/api/ekotutor';
  const TRANSCRIBE_ENDPOINT = IS_DESKTOP_APP
    ? `${DESKTOP_API_ORIGIN}/api/ekotutor-transcribe`
    : '/api/ekotutor-transcribe';
  const VOICE_ENDPOINT = IS_DESKTOP_APP
    ? `${DESKTOP_API_ORIGIN}/api/ekotutor-voice`
    : '/api/ekotutor-voice';
  const CLIENT_COOLDOWN_MS = 2200;
  const CLIENT_CHAT_MAX_TIMEOUT_MS = 28000;
  let lastRequestAt = 0;

  const ADAPTIVE_SYSTEM_PROMPT = `Kamu adalah EkoTutor AI, tutor belajar Ekonomi SMA (Kelas 10, 11, dan 12) modern di platform EkoPuncak.
Gaya bicaramu cerdas, santai, jelas, langsung ke inti, dan luwes berbahasa Indonesia:
1. Jawab pertanyaan apa pun yang diajukan siswa secara akurat dan langsung (baik obrolan ringan, semua bab Ekonomi SMA Kelas 10–12, maupun pertanyaan umum) tanpa mengulang perkenalan diri.
2. Untuk sapaan atau obrolan santai (misal: "halo", "apa kabar?", "makasih"), balas hangat dan singkat dalam 1–2 kalimat saja tanpa memaksakan materi pelajaran.
3. Untuk pertanyaan konsep singkat, jawab langsung ke inti dalam 1–2 paragraf jelas tanpa bertele-tele.
4. Untuk soal hitungan Ekonomi atau Akuntansi, tampilkan langkah rapi (Diketahui, Rumus, Hitungan, Hasil Akhir) dan gunakan tabel Markdown rapi untuk jurnal/neraca.
5. Selalu ikuti konteks riwayat percakapan sebelumnya agar pertanyaan tindak lanjut tetap nyambung.`;

  // WAJIB kosong di kode klien (API key asli hanya disimpan di server Vercel `api/ekotutor.js`)
  const DEFAULT_API_KEY = '';

  const DEFAULT_CONFIG = Object.freeze({
    provider: 'auto', // 'auto' | 'proxy' | 'gemini' | 'groq' | 'openai'
    apiKey: DEFAULT_API_KEY,
    proxyEndpoint: PROXY_ENDPOINT,
    transcribeEndpoint: TRANSCRIBE_ENDPOINT,
    voiceEndpoint: VOICE_ENDPOINT,
    geminiModel: 'gemini-2.5-flash',
    openaiEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
    openaiModel: 'llama-3.3-70b-versatile',
    temperature: 0.5,
    maxTokens: 1024,
  });

  function loadConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const merged = { ...DEFAULT_CONFIG, ...raw };
      // Bersihkan sisa default key lama yang pernah tercache di localStorage
      if (/^AQ\.Ab8RN6JPLjFmEb4/i.test(String(merged.apiKey || '').trim())) {
        merged.apiKey = '';
      }
      // Di aplikasi Desktop (app://ekopuncak), pastikan endpoint selalu mengarah ke API produksi HTTPS
      if (IS_DESKTOP_APP) {
        if (!/^https:\/\//i.test(String(merged.proxyEndpoint || '').trim())) {
          merged.proxyEndpoint = PROXY_ENDPOINT;
        }
        if (!/^https:\/\//i.test(String(merged.transcribeEndpoint || '').trim())) {
          merged.transcribeEndpoint = TRANSCRIBE_ENDPOINT;
        }
        if (!/^https:\/\//i.test(String(merged.voiceEndpoint || '').trim())) {
          merged.voiceEndpoint = VOICE_ENDPOINT;
        }
      }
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
      .replace(/<\/?referensi_[a-z_]+[^>]*>/gi, '')
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
      .replace(/\u2011/g, '-')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .trim();
  }

  const withTimeout = (promise, ms = 10000) => {
    let tid = null;
    const timer = new Promise((_, rej) => {
      tid = setTimeout(() => rej(new Error('TIMEOUT')), ms);
    });
    return Promise.race([promise, timer]).finally(() => {
      if (tid) clearTimeout(tid);
    });
  };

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

  // Mengambil access_token Supabase yang valid:
  async function getValidAccessToken() {
    try {
      const sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (!sbClient || !sbClient.auth) return '';

      let session = null;
      if (typeof sbClient.auth.getSession === 'function') {
        const { data } = await sbClient.auth.getSession();
        session = data?.session || null;
      }

      const nowSec = Math.floor(Date.now() / 1000);
      const expSec = Number(session?.expires_at || 0);
      const needsRefresh = !session?.access_token || (expSec > 0 && expSec - nowSec <= 60);

      if (needsRefresh && typeof sbClient.auth.refreshSession === 'function') {
        try {
          const { data: refData } = await sbClient.auth.refreshSession();
          if (refData?.session?.access_token) {
            return refData.session.access_token;
          }
        } catch (e) {}
      }

      return session?.access_token || '';
    } catch (e) {
      return '';
    }
  }

  /**
   * Memanggil `/api/ekotutor` dan mengembalikan status lengkap `{ ok, text, provider, model, status, error }`
   * tanpa silent fallback ke bot template palsu.
   */
  async function requestProxyChat(cleanMessages, systemPrompt, opts = {}) {
    const cfg = currentConfig;
    const hasHeavyPayload = Boolean(opts.imageBase64 || opts.documentContext || opts.thinkingMode);
    const timeoutMs = Math.max(
      1200,
      Math.min(
        CLIENT_CHAT_MAX_TIMEOUT_MS,
        Number(opts.timeoutMs) || (hasHeavyPayload ? CLIENT_CHAT_MAX_TIMEOUT_MS : 22000)
      )
    );
    const maxTokens = Number(opts.maxTokens) || cfg.maxTokens;
    const temperature = opts.temperature !== undefined ? opts.temperature : cfg.temperature;
    const jsonMode = Boolean(opts.jsonMode);
    const extSignal = opts.signal || null;

    if (extSignal && extSignal.aborted) {
      return { ok: false, aborted: true, status: 0, error: '' };
    }

    const proxyUrl = String(cfg.proxyEndpoint || PROXY_ENDPOINT).trim();
    const canUseProxy =
      proxyUrl &&
      typeof window !== 'undefined' &&
      window.location &&
      (/^https?:/i.test(window.location.protocol) || (IS_DESKTOP_APP && /^https:\/\//i.test(proxyUrl)));

    if (!canUseProxy) {
      return {
        ok: false,
        status: 0,
        error: 'EkoTutor AI membutuhkan server HTTP aktif (jalankan `node scripts/dev-server.mjs` untuk lokal atau buka lewat domain resmi EkoPuncak).',
      };
    }

    const now = Date.now();
    if (!opts.skipCooldown && lastRequestAt && now - lastRequestAt < CLIENT_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((CLIENT_COOLDOWN_MS - (now - lastRequestAt)) / 1000));
      return {
        ok: false,
        status: 429,
        error: `Tunggu ${waitSec} detik sebelum mengirim pertanyaan berikutnya ya.`,
      };
    }
    if (!opts.skipCooldown) lastRequestAt = now;

    const authBearer = await getValidAccessToken();
    if (extSignal && extSignal.aborted) {
      return { ok: false, aborted: true, status: 0, error: '' };
    }
    if (!authBearer) {
      return {
        ok: false,
        status: 401,
        error: 'Sesi login akun tidak aktif. Silakan keluar lalu login ulang dengan akun email kamu di halaman Login.',
      };
    }

    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timedOut = false;
    const onExtAbort = () => {
      if (ctrl) ctrl.abort();
    };
    if (extSignal) {
      if (extSignal.aborted && ctrl) ctrl.abort();
      else extSignal.addEventListener('abort', onExtAbort, { once: true });
    }
    const tId = ctrl
      ? setTimeout(() => {
          timedOut = true;
          ctrl.abort();
        }, timeoutMs)
      : null;

    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authBearer}`,
      };

      const proxyPayload = {
        messages: cleanMessages,
        systemPrompt,
        temperature,
        maxTokens,
        jsonMode,
      };
      if (opts.imageBase64) proxyPayload.imageBase64 = opts.imageBase64;
      if (opts.documentContext) proxyPayload.documentContext = opts.documentContext;
      if (opts.curriculumContext) proxyPayload.curriculumContext = opts.curriculumContext;
      if (opts.userRole) {
        proxyPayload.userRole = opts.userRole;
        proxyPayload.role = opts.userRole;
      }
      if (opts.teacherContext) proxyPayload.teacherContext = opts.teacherContext;
      if (opts.thinkingMode) proxyPayload.thinkingMode = true;
      if (opts.voiceMode) proxyPayload.voiceMode = true;

      const resProxy = await withTimeout(
        fetch(proxyUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(proxyPayload),
          ...(ctrl ? { signal: ctrl.signal } : {}),
        }),
        timeoutMs
      );

      if (extSignal && extSignal.aborted && !timedOut) {
        return { ok: false, aborted: true, status: 0, error: '' };
      }

      const pData = await resProxy.json().catch(() => ({}));
      if (resProxy.ok && pData && pData.ok && pData.text) {
        if (EK.monetization && typeof EK.monetization.refresh === 'function') {
          EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
        }
        return {
          ok: true,
          status: 200,
          text: stripTechnicalArtifacts(pData.text),
          provider: pData.provider || 'ekotutor_proxy',
          model: pData.model || '',
        };
      }

      if (resProxy.status === 401) {
        return {
          ok: false,
          status: 401,
          error: 'Sesi login akun tidak aktif atau kedaluwarsa. Silakan keluar lalu login ulang dengan akun email kamu di halaman Login.',
        };
      }
      if (resProxy.status === 429) {
        if (pData && pData.code === 'AI_QUOTA_EXCEEDED') {
          return {
            ok: false,
            status: 429,
            code: 'AI_QUOTA_EXCEEDED',
            quotaExceeded: pData,
            error: pData.error || 'Kuota harian EkoTutor AI sudah tercapai.',
          };
        }
        return {
          ok: false,
          status: 429,
          error: pData?.error || 'Terlalu banyak permintaan dalam waktu singkat. Tunggu beberapa detik lalu coba lagi.',
        };
      }
      return {
        ok: false,
        status: resProxy.status || 502,
        error: `Server AI gagal merespons (HTTP ${resProxy.status || 502}): ${pData?.error || resProxy.statusText || 'Terjadi kendala pada layanan AI.'}`,
      };
    } catch (e) {
      if (extSignal && extSignal.aborted && !timedOut) {
        return { ok: false, aborted: true, status: 0, error: '' };
      }
      const isTimeout = timedOut || (e && (e.name === 'AbortError' || e.message === 'TIMEOUT'));
      return {
        ok: false,
        timeout: isTimeout,
        status: isTimeout ? 504 : 0,
        error: isTimeout
          ? 'Koneksi ke server EkoTutor AI melebihi batas waktu. Coba kirim ulang pertanyaanmu.'
          : 'Gagal terhubung ke server EkoTutor AI. Pastikan koneksi internet & server aktif lalu coba lagi.',
      };
    } finally {
      if (tId) clearTimeout(tId);
      if (extSignal) extSignal.removeEventListener('abort', onExtAbort);
    }
  }

  // Memanggil API LLM sungguhan secara berurutan dengan dukungan batas waktu (timeoutMs).
  async function callRealAI(messages = [], systemPrompt = ADAPTIVE_SYSTEM_PROMPT, opts = {}) {
    const cfg = currentConfig;
    const apiKey = String(cfg.apiKey || '').trim();
    const hasHeavyPayload = Boolean(opts.imageBase64 || opts.documentContext || opts.thinkingMode);
    const timeoutMs = Math.max(1200, Number(opts.timeoutMs) || (hasHeavyPayload ? 20000 : 15000));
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

    if (!cleanMessages.length && !opts.imageBase64) return null;

    /* 0. Jalur Utama Produksi: Server-Side Proxy `/api/ekotutor` */
    const proxyRes = await requestProxyChat(cleanMessages, systemPrompt, opts);
    if (proxyRes.ok && proxyRes.text) {
      return proxyRes.text;
    }

    /* A. Mode BYOK opsional: hanya berjalan jika user mengisi kunci API pribadinya sendiri di Pengaturan */
    if (apiKey) {
      const isGeminiKey = cfg.provider === 'gemini' || (cfg.provider === 'auto' && /^(AIza|AQ\.)/i.test(apiKey));
      const isGroqKey = cfg.provider === 'groq' || (cfg.provider === 'auto' && /^gsk_/i.test(apiKey));

      if (isGeminiKey) {
        const modelsToTry = opts.singleAttempt
          ? [cfg.geminiModel || 'gemini-3.8-flash']
          : [cfg.geminiModel || 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
        const contents = cleanMessages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));
        while (contents.length > 0 && contents[contents.length - 1].role !== 'user') {
          contents.pop();
        }

        for (const modelName of modelsToTry) {
          const remain = deadline - Date.now();
          if (remain <= 250 || !contents.length) return null;
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;
            const genConfig = {
              maxOutputTokens: maxTokens,
              thinkingConfig: { thinkingLevel: 'low' },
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
              const parts = Array.isArray(data?.candidates?.[0]?.content?.parts)
                ? data.candidates[0].content.parts
                : [];
              const answerParts = parts.filter((p) => p && typeof p.text === 'string' && !p.thought);
              const text = (answerParts.length ? answerParts : parts)
                .map((p) => (p && typeof p.text === 'string' ? p.text : ''))
                .join('')
                .trim();
              if (text) return stripTechnicalArtifacts(text);
            }
          } catch (e) { /* silent fallback ke model berikutnya / null */ }
        }
      } else {
        /* Groq / OpenAI / HuggingFace / Custom OpenAI-compatible */
        const endpoint = isGroqKey
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : /^hf_/i.test(apiKey)
            ? 'https://router.huggingface.co/hf-inference/models/Qwen/Qwen3-8B/v1/chat/completions'
            : cfg.openaiEndpoint || 'https://api.openai.com/v1/chat/completions';

        const modelName = isGroqKey
          ? 'openai/gpt-oss-120b'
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
    12: 'Kelas 12 SMA (Fase F2: Persamaan Dasar Akuntansi, Siklus Akuntansi Perusahaan Jasa, Siklus Akuntansi Perusahaan Dagang, HPP, Laporan Keuangan, Ekonomi Digital & Persiapan TKA Ekonomi dan Seleksi Mandiri PTN)',
  };

  // Fungsi utama yang dipanggil oleh `#tutor` dan `#teacher-tutor`:
  async function generateChatCompletion({
    prompt = '',
    history = [],
    tutorContext = null,
    userRole = null,
    teacherContext = null,
    imageBase64 = null,
    documentContext = null,
    curriculumContext = null,
    thinkingMode = false,
    voiceMode = false,
    timeoutMs = null,
    skipCooldown = false,
    signal = null,
  }) {
    const S = (EK.store && EK.store.get && EK.store.get()) || { user: { name: 'Teman', kelas: 11 }, grade: 11 };
    const resolvedRole = String(userRole || (S.user && S.user.role) || 'student').trim().toLowerCase();
    const isTeacher = resolvedRole === 'teacher';
    const userName = (S.user && S.user.name) || (isTeacher ? 'Pendidik' : 'Teman');
    const userGrade = (EK.store && typeof EK.store.userGrade === 'function')
      ? EK.store.userGrade()
      : (Number((S.user && S.user.kelas) || S.grade) || 11);
    const gradeFocus = GRADE_SYLLABUS_FOCUS[userGrade] || GRADE_SYLLABUS_FOCUS[11];

    const safePrompt = String(prompt || '').trim();
    const fullMessages = (safePrompt ? [...history, { role: 'user', text: safePrompt }] : [...history])
      .filter((m) => m && m.text && String(m.text).trim() && !m.isError && !m.isStopped)
      .slice(-12)
      .map((m) => ({
        role: m.role === 'bot' || m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.text).trim(),
      }));

    const activeLangCode = (S.prefs && (S.prefs.language || S.prefs.language_code)) || (EK.i18n && EK.i18n.getLanguage && EK.i18n.getLanguage()) || 'id';
    const langInstruction = EK.i18n && typeof EK.i18n.getAiLanguageInstruction === 'function'
      ? EK.i18n.getAiLanguageInstruction(activeLangCode)
      : '';
    const schoolName = (S.user && (S.user.schoolName || S.user.school)) || '';
    const sysPrompt = isTeacher
      ? [
          'Kamu adalah EkoTutor AI — Asisten Pendidik Ekonomi SMA (Kurikulum Merdeka Fase E Kelas 10 dan Fase F Kelas 11–12) yang profesional, lugas, dan sistematis.',
          langInstruction,
          `Nama pendidik: ${userName}.${schoolName ? ` Sekolah: ${schoolName}.` : ''}`,
          'Bantu menyusun kisi-kisi & soal HOTS (C4–C6), modul ajar 2 JP, LKPD, rubrik penilaian, strategi remedial/pengayaan, dan analisis kesulitan kelas secara siap pakai tanpa menyapa guru seperti siswa dan tanpa menyebut gamifikasi XP.',
        ].filter(Boolean).join('\n')
      : [
          ADAPTIVE_SYSTEM_PROMPT,
          langInstruction,
          `Nama siswa: ${userName}. Tingkat kelas aktif: ${gradeFocus}.`,
          `Jika pertanyaan berkaitan dengan pelajaran sekolah, utamakan contoh yang relevan untuk Ekonomi Kelas ${userGrade} SMA; namun tetap jawab dengan bebas dan akurat jika siswa bertanya bab lain, kelas lain, atau topik umum.`,
        ].filter(Boolean).join('\n');

    // JANGAN PERNAH menyisipkan Bab 1 secara otomatis dari `tutorContext`!
    // Kirim `curriculumContext` HANYA jika pengguna secara eksplisit memilih bab lewat "+ -> Sisipkan Bab Kurikulum".
    const resolvedCurriculumContext = curriculumContext || null;

    const effChatTimeout = Math.max(
      1200,
      Math.min(
        CLIENT_CHAT_MAX_TIMEOUT_MS,
        Number(timeoutMs) || (thinkingMode || imageBase64 || documentContext ? CLIENT_CHAT_MAX_TIMEOUT_MS : 22000)
      )
    );
    const proxyRes = await requestProxyChat(fullMessages, sysPrompt, {
      userRole: isTeacher ? 'teacher' : 'student',
      teacherContext: isTeacher ? teacherContext : null,
      imageBase64,
      documentContext,
      curriculumContext: resolvedCurriculumContext,
      thinkingMode: Boolean(thinkingMode),
      voiceMode: Boolean(voiceMode),
      timeoutMs: effChatTimeout,
      ...(signal ? { signal } : {}),
      skipCooldown: Boolean(skipCooldown || voiceMode),
    });

    if (proxyRes.ok && proxyRes.text) {
      return {
        ok: true,
        source: proxyRes.provider || 'real_llm',
        model: proxyRes.model || '',
        answer: proxyRes.text,
      };
    }

    return {
      ok: false,
      aborted: Boolean(proxyRes.aborted),
      timeout: Boolean(proxyRes.timeout),
      status: proxyRes.status || 502,
      ...(proxyRes.code ? { code: proxyRes.code } : {}),
      ...(proxyRes.quotaExceeded ? { quotaExceeded: proxyRes.quotaExceeded } : {}),
      error: proxyRes.aborted
        ? ''
        : proxyRes.error || 'Server EkoTutor AI gagal merespons. Coba beberapa saat lagi.',
      answer: '',
    };
  }

  async function requestVoiceTurn({
    audioBase64,
    mimeType = 'audio/webm',
    durationMs = 0,
    history = [],
    studentContext = null,
    userRole = null,
    timeoutMs = 12000,
    signal = null,
  } = {}) {
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return { ok: false, silent: true, error: 'Rekaman suara kosong.' };
    }
    if (durationMs > 0 && durationMs < 400) {
      return { ok: true, silent: true, transcript: '', reply: '' };
    }
    const endpoint = String(currentConfig.voiceEndpoint || VOICE_ENDPOINT).trim();
    const canCall =
      endpoint &&
      typeof window !== 'undefined' &&
      window.location &&
      (/^https?:/i.test(window.location.protocol) || (IS_DESKTOP_APP && /^https:\/\//i.test(endpoint)));
    if (!canCall) {
      return { ok: false, error: 'Mode suara memerlukan server HTTP aktif.' };
    }

    const authBearer = await getValidAccessToken();
    if (!authBearer) {
      return {
        ok: false,
        status: 401,
        error: 'Sesi login akun tidak aktif. Silakan keluar lalu login ulang di halaman Login.',
      };
    }

    const cleanHistory = (Array.isArray(history) ? history : [])
      .filter((m) => m && (m.text || m.content) && !m.isError)
      .slice(-8)
      .map((m) => ({
        role: m.role === 'bot' || m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.text || m.content || '').trim().slice(0, 600),
      }));

    const effTimeout = Math.max(4000, Math.min(15000, Number(timeoutMs) || 12000));
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const onExtAbort = () => {
      if (ctrl) ctrl.abort();
    };
    if (signal) {
      if (signal.aborted) {
        return { ok: false, aborted: true, error: 'Permintaan suara dibatalkan.' };
      }
      signal.addEventListener('abort', onExtAbort, { once: true });
    }
    const tId = ctrl ? setTimeout(() => ctrl.abort(), effTimeout) : null;

    try {
      const payload = {
        audioBase64,
        mimeType,
        durationMs: Math.round(Number(durationMs) || 0),
        history: cleanHistory,
      };
      if (studentContext) payload.studentContext = studentContext;
      if (userRole) {
        payload.userRole = userRole;
        payload.role = userRole;
      }

      const res = await withTimeout(
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authBearer}`,
          },
          body: JSON.stringify(payload),
          ...(ctrl ? { signal: ctrl.signal } : {}),
        }),
        effTimeout
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && data.ok) {
        if (data.silent || !data.transcript) {
          return { ok: true, silent: true, transcript: '', reply: '' };
        }
        if (EK.monetization && typeof EK.monetization.refresh === 'function') {
          EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
        }
        return {
          ok: true,
          silent: false,
          transcript: String(data.transcript || '').trim(),
          reply: stripTechnicalArtifacts(data.reply || ''),
          provider: data.provider || 'ekotutor_voice',
          model: data.model || '',
        };
      }
      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          error: 'Sesi login akun tidak aktif. Silakan keluar lalu login ulang di halaman Login.',
        };
      }
      if (res.status === 429 && data && data.code === 'AI_QUOTA_EXCEEDED') {
        return {
          ok: false,
          status: 429,
          code: 'AI_QUOTA_EXCEEDED',
          quotaExceeded: data,
          error: data.error || 'Kuota harian EkoTutor AI sudah tercapai.',
        };
      }
      return {
        ok: false,
        status: res.status || 503,
        error: data?.error || `Layanan suara sedang sibuk (HTTP ${res.status || 503}). Coba bicara lagi sebentar lagi.`,
      };
    } catch (e) {
      if (signal && signal.aborted) {
        return { ok: false, aborted: true, error: 'Permintaan suara dibatalkan.' };
      }
      const isTimeout = e && (e.name === 'AbortError' || e.message === 'TIMEOUT');
      return {
        ok: false,
        status: isTimeout ? 503 : 0,
        error: isTimeout
          ? 'Layanan suara lambat merespons. Coba ucapkan lebih singkat dan ulangi.'
          : 'Gagal terhubung ke server suara EkoTutor AI. Periksa koneksi internetmu.',
      };
    } finally {
      if (tId) clearTimeout(tId);
      if (signal) signal.removeEventListener('abort', onExtAbort);
    }
  }

  /**
   * Transkripsi rekaman audio (Mode Dikte / Mode Suara) via `/api/ekotutor-transcribe`
   * dengan header Authorization token sesi Supabase user yang sedang login (auto-refresh).
   */
  async function transcribeAudio({ audioBase64, mimeType = 'audio/webm', timeoutMs = 12000, signal = null } = {}) {
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return { ok: false, error: 'Rekaman suara kosong.' };
    }
    const endpoint = String(currentConfig.transcribeEndpoint || TRANSCRIBE_ENDPOINT).trim();
    const canCall =
      endpoint &&
      typeof window !== 'undefined' &&
      window.location &&
      (/^https?:/i.test(window.location.protocol) || (IS_DESKTOP_APP && /^https:\/\//i.test(endpoint)));
    if (!canCall) {
      return { ok: false, error: 'Layanan transkripsi suara memerlukan server HTTP aktif.' };
    }

    const authBearer = await getValidAccessToken();
    if (!authBearer) {
      return {
        ok: false,
        status: 401,
        error: 'Sesi login akun tidak aktif. Silakan keluar lalu login ulang dengan akun email kamu di halaman Login.',
      };
    }

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authBearer}`,
    };

    const effTimeout = Math.max(4000, Math.min(15000, Number(timeoutMs) || 12000));
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const extSignal = signal || null;
    const onExtAbort = () => {
      if (ctrl) ctrl.abort();
    };
    if (extSignal) {
      if (extSignal.aborted && ctrl) ctrl.abort();
      else extSignal.addEventListener('abort', onExtAbort, { once: true });
    }
    const tId = ctrl ? setTimeout(() => ctrl.abort(), effTimeout) : null;

    try {
      const res = await withTimeout(
        fetch(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify({ audioBase64, mimeType }),
          ...(ctrl ? { signal: ctrl.signal } : {}),
        }),
        effTimeout
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && data.ok && data.text) {
        return { ok: true, text: String(data.text).trim() };
      }
      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          error: 'Sesi login akun tidak aktif. Silakan keluar lalu login ulang di halaman Login.',
        };
      }
      return {
        ok: false,
        silent: Boolean(data?.silent),
        status: res.status,
        error: data?.error || `Gagal mentranskripsi suara (HTTP ${res.status}).`,
      };
    } catch (e) {
      const isTimeout = e && (e.name === 'AbortError' || e.message === 'TIMEOUT');
      return {
        ok: false,
        error: isTimeout
          ? 'Transkripsi suara melebihi batas waktu. Coba rekam kalimat lebih singkat.'
          : 'Gagal menghubungi server transkripsi suara. Periksa koneksi internetmu.',
      };
    } finally {
      if (tId) clearTimeout(tId);
      if (extSignal) extSignal.removeEventListener('abort', onExtAbort);
    }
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
    getValidAccessToken,
    generateChatCompletion,
    transcribeAudio,
    requestVoiceTurn,
  };
})();
