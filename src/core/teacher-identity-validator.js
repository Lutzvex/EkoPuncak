/* ==========================================================================
   EkoPuncak — Shared Validator Identitas & Verifikasi Guru Anti-Ngasal (Web)
   File: src/core/teacher-identity-validator.js
   - 100% identik logikanya dengan Mobile:
     ekopuncak-mobile/src/utils/teacher-identity-validator.js
   - A. Validasi rumus struktur resmi BKN: NIP PNS & NI PPPK (18 digit)
   - B. Validasi anti-pola ngasal NUPTK (16 digit)
   - C. Klasifikasi domain resmi Kemendikbud (`@guru.*.belajar.id` / `@admin.*.belajar.id`)
        dan pemblokiran email siswa `belajar.id` (`@sma/smk/smp/sd.belajar.id`)
   - D. Penentuan otomatis status verifikasi & jenis ASN guru
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const OFFICIAL_TEACHER_EMAIL_RE = /^[^\s@]+@(guru|admin)\.[a-z0-9-]+\.belajar\.id$/i;
  const STUDENT_BELAJAR_ID_RE = /^[^\s@]+@(sma|smk|smp|sd|paud|kesetaraan|slb)\.belajar\.id$/i;
  const BASIC_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function cleanNuptk(raw) {
    return String(raw || '').replace(/\D/g, '').slice(0, 16);
  }

  function formatNuptk(raw) {
    const digits = cleanNuptk(raw);
    return digits.replace(/(\d{4})(?=\d)/g, '$1-');
  }

  function cleanNip(raw) {
    return String(raw || '').replace(/\D/g, '').slice(0, 18);
  }

  function formatNip(raw) {
    const d = cleanNip(raw);
    if (d.length <= 8) return d;
    if (d.length <= 14) return `${d.slice(0, 8)} ${d.slice(8)}`;
    if (d.length <= 15) return `${d.slice(0, 8)} ${d.slice(8, 14)} ${d.slice(14)}`;
    return `${d.slice(0, 8)} ${d.slice(8, 14)} ${d.slice(14, 15)} ${d.slice(15, 18)}`;
  }

  /* A. Validasi Rumus Struktur Resmi NIP (PNS) & NI PPPK — 18 Digit */
  function validateNipOrNiPppk(raw, refYear) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) {
      return {
        ok: false,
        clean: '',
        formatted: '',
        error: 'NIP / NI PPPK harus terdiri dari tepat 18 digit angka.',
      };
    }
    if (digits.length !== 18) {
      return {
        ok: false,
        clean: digits.slice(0, 18),
        formatted: formatNip(digits),
        error: `NIP / NI PPPK harus tepat 18 digit angka (saat ini ${digits.length} digit).`,
      };
    }

    const currentYear = Number(refYear) || new Date().getFullYear();

    // 1. Digit 1-8: YYYYMMDD (Tanggal Lahir)
    const birthYear = parseInt(digits.slice(0, 4), 10);
    const birthMonth = parseInt(digits.slice(4, 6), 10);
    const birthDay = parseInt(digits.slice(6, 8), 10);

    if (birthYear < 1950 || birthYear > currentYear - 18) {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: `Tahun lahir pada digit 1–4 (${birthYear}) tidak wajar (harus antara 1950 s.d. ${currentYear - 18}).`,
      };
    }
    if (birthMonth < 1 || birthMonth > 12) {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: `Bulan lahir pada digit 5–6 (${digits.slice(4, 6)}) tidak valid (harus 01–12).`,
      };
    }
    const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
    if (
      birthDate.getFullYear() !== birthYear ||
      birthDate.getMonth() !== birthMonth - 1 ||
      birthDate.getDate() !== birthDay
    ) {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: `Tanggal lahir pada digit 1–8 (${digits.slice(6, 8)}/${digits.slice(4, 6)}/${birthYear}) tidak ada di kalender.`,
      };
    }

    // 2. Digit 9-12: YYYY (Tahun Pengangkatan)
    const apptYear = parseInt(digits.slice(8, 12), 10);
    if (apptYear < birthYear + 18 || apptYear > currentYear) {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: `Tahun pengangkatan pada digit 9–12 (${apptYear}) tidak valid (minimal ${birthYear + 18} dan maksimal ${currentYear}).`,
      };
    }

    // 3. Digit 13-14: MM (01-12 untuk PNS) atau '21' (untuk PPPK)
    const apptCodeStr = digits.slice(12, 14);
    const apptCodeNum = parseInt(apptCodeStr, 10);
    let asnType = null;
    let label = '';
    if (apptCodeNum >= 1 && apptCodeNum <= 12) {
      asnType = 'PNS';
      label = 'NIP PNS';
    } else if (apptCodeStr === '21') {
      asnType = 'PPPK';
      label = 'NI PPPK';
    } else {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: "Digit ke-13–14 harus bulan pengangkatan (01–12) untuk PNS atau '21' untuk PPPK.",
      };
    }

    // 4. Digit 15: Jenis Kelamin ('1' Laki-laki / '2' Perempuan)
    const genderDigit = digits.slice(14, 15);
    if (genderDigit !== '1' && genderDigit !== '2') {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: "Digit ke-15 (jenis kelamin) harus '1' (Laki-laki) atau '2' (Perempuan).",
      };
    }

    // 5. Digit 16-18: Nomor Urut (001-999, tidak boleh 000)
    const seqStr = digits.slice(15, 18);
    if (seqStr === '000') {
      return {
        ok: false,
        clean: digits,
        formatted: formatNip(digits),
        error: 'Digit ke-16–18 (nomor urut pengangkatan) tidak boleh 000.',
      };
    }

    return {
      ok: true,
      clean: digits,
      formatted: formatNip(digits),
      asnType,
      label,
      birthYear,
      birthMonth,
      birthDay,
      apptYear,
      apptCode: apptCodeStr,
      gender: genderDigit === '1' ? 'Laki-laki' : 'Perempuan',
      seq: seqStr,
      badge: `✓ ${label} Valid`,
      summary: `✓ Format valid: ${label} · Pengangkatan ${apptYear}`,
    };
  }

  /* Helper deteksi pola berurutan naik/turun pada 16 digit NUPTK */
  function hasSequentialRun(digits, minRun = 8) {
    const asc = '012345678901234567890123456789';
    const desc = '987654321098765432109876543210';
    if (asc.includes(digits) || desc.includes(digits)) return true;

    let upRun = 1;
    let downRun = 1;
    for (let i = 1; i < digits.length; i += 1) {
      const prev = digits.charCodeAt(i - 1) - 48;
      const curr = digits.charCodeAt(i) - 48;
      if ((prev + 1) % 10 === curr) upRun += 1;
      else upRun = 1;
      if ((prev + 9) % 10 === curr) downRun += 1;
      else downRun = 1;
      if (upRun >= minRun || downRun >= minRun) return true;
    }
    return false;
  }

  /* B. Validasi Anti-Pola Ngasal NUPTK — 16 Digit */
  function validateNuptk(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) {
      return {
        ok: false,
        clean: '',
        formatted: '',
        error: 'NUPTK harus terdiri dari tepat 16 digit angka.',
      };
    }
    if (digits.length !== 16) {
      return {
        ok: false,
        clean: digits.slice(0, 16),
        formatted: formatNuptk(digits),
        error: `NUPTK harus tepat 16 digit angka (saat ini ${digits.length} digit).`,
      };
    }

    const FAKE_NUPTK_MSG =
      'Nomor NUPTK tidak valid (terdeteksi pola angka tidak wajar). Periksa kembali 16 digit NUPTK Anda.';

    // 1. Semua digit sama (mis. 1111111111111111 atau 0000000000000000)
    if (/^(\d)\1{15}$/.test(digits)) {
      return { ok: false, clean: digits, formatted: formatNuptk(digits), error: FAKE_NUPTK_MSG };
    }

    // 2. Pola berurutan naik / turun (0123456789..., 1234567890..., 9876543210...)
    if (hasSequentialRun(digits, 8)) {
      return { ok: false, clean: digits, formatted: formatNuptk(digits), error: FAKE_NUPTK_MSG };
    }

    // 3. Pola berulang blok 2-4 digit (mis. 1234123412341234, 1212121212121212, 1231231231231231)
    if (/^(\d{2,4})\1+$/.test(digits)) {
      return { ok: false, clean: digits, formatted: formatNuptk(digits), error: FAKE_NUPTK_MSG };
    }
    for (let blockLen = 2; blockLen <= 4; blockLen += 1) {
      const unit = digits.slice(0, blockLen);
      if (unit.repeat(Math.ceil(16 / blockLen)).slice(0, 16) === digits) {
        return { ok: false, clean: digits, formatted: formatNuptk(digits), error: FAKE_NUPTK_MSG };
      }
    }

    // 4. Diawali 0000 atau diakhiri 000000
    if (/^0000/.test(digits) || /000000$/.test(digits)) {
      return { ok: false, clean: digits, formatted: formatNuptk(digits), error: FAKE_NUPTK_MSG };
    }

    return {
      ok: true,
      clean: digits,
      formatted: formatNuptk(digits),
      badge: '✓ Format NUPTK Valid',
      summary: '✓ Format NUPTK 16 digit valid',
    };
  }

  /* Gabungan Validasi Fleksibel (Minimal Salah Satu: NIP 18 Digit atau NUPTK 16 Digit) */
  function validateTeacherIdentities({ nuptk = '', nip = '' } = {}, refYear) {
    const cNuptk = String(nuptk || '').replace(/\D/g, '');
    const cNip = String(nip || '').replace(/\D/g, '');
    if (!cNuptk && !cNip) {
      return {
        ok: false,
        field: 'both',
        nuptk: null,
        nip: null,
        asnType: null,
        error: 'Masukkan minimal NUPTK (16 digit) atau NIP/NI PPPK (18 digit).',
      };
    }

    let nipResult = null;
    if (cNip) {
      nipResult = validateNipOrNiPppk(cNip, refYear);
      if (!nipResult.ok) {
        return {
          ok: false,
          field: 'nip',
          nuptk: cNuptk || null,
          nip: cNip,
          asnType: null,
          nipResult,
          error: nipResult.error,
        };
      }
    }

    let nuptkResult = null;
    if (cNuptk) {
      nuptkResult = validateNuptk(cNuptk);
      if (!nuptkResult.ok) {
        return {
          ok: false,
          field: 'nuptk',
          nuptk: cNuptk,
          nip: cNip || null,
          asnType: nipResult ? nipResult.asnType : null,
          nipResult,
          nuptkResult,
          error: nuptkResult.error,
        };
      }
    }

    return {
      ok: true,
      nuptk: nuptkResult ? nuptkResult.clean : null,
      nip: nipResult ? nipResult.clean : null,
      asnType: nipResult ? nipResult.asnType : 'Non-ASN',
      nipResult,
      nuptkResult,
    };
  }

  /* C. Klasifikasi Domain Email Guru (`belajar.id` Guru vs Siswa vs Email Biasa) */
  function classifyTeacherEmail(rawEmail) {
    const email = String(rawEmail || '').trim().toLowerCase();
    if (!email) {
      return {
        ok: false,
        empty: true,
        kind: 'empty',
        isOfficialTeacherEmail: false,
        isStudentBelajarId: false,
        error: 'Masukkan alamat email aktif guru.',
      };
    }
    if (!BASIC_EMAIL_RE.test(email)) {
      return {
        ok: false,
        empty: false,
        kind: 'invalid',
        isOfficialTeacherEmail: false,
        isStudentBelajarId: false,
        error: 'Format email belum valid (contoh: nama@guru.sma.belajar.id atau nama@gmail.com).',
      };
    }
    if (OFFICIAL_TEACHER_EMAIL_RE.test(email)) {
      return {
        ok: true,
        empty: false,
        kind: 'official_teacher',
        isOfficialTeacherEmail: true,
        isStudentBelajarId: false,
        badge: '✓ Email Resmi Kemendikbud (Verifikasi Otomatis)',
        hint: 'Akun guru otomatis terverifikasi tanpa perlu memasukkan Kode Akses Sekolah.',
      };
    }
    if (STUDENT_BELAJAR_ID_RE.test(email)) {
      return {
        ok: false,
        empty: false,
        kind: 'student_belajar_id',
        isOfficialTeacherEmail: false,
        isStudentBelajarId: true,
        error: 'Email ini adalah akun belajar.id khusus Siswa. Gunakan email @guru.*.belajar.id atau email aktif guru Anda.',
      };
    }
    return {
      ok: true,
      empty: false,
      kind: 'regular',
      isOfficialTeacherEmail: false,
      isStudentBelajarId: false,
      badge: '',
      hint: 'Gunakan email @guru.*.belajar.id untuk verifikasi otomatis, atau daftar dengan email aktif Anda.',
    };
  }

  /* D. Penentuan Otomatis Status Verifikasi Guru (2 Jalur Alami: belajar.id atau Pending Admin) */
  function resolveTeacherVerification({ email = '' } = {}) {
    const emailInfo = classifyTeacherEmail(email);
    if (emailInfo.isOfficialTeacherEmail) {
      return {
        verificationStatus: 'verified',
        verificationMethod: 'belajar_id',
      };
    }
    return {
      verificationStatus: 'pending',
      verificationMethod: null,
    };
  }

  function formatAsnLabel(asnType) {
    if (asnType === 'PNS') return 'PNS';
    if (asnType === 'PPPK') return 'PPPK';
    return 'Pendidik';
  }

  EK.teacherIdentityValidator = {
    OFFICIAL_TEACHER_EMAIL_RE,
    STUDENT_BELAJAR_ID_RE,
    cleanNuptk,
    formatNuptk,
    cleanNip,
    formatNip,
    validateNipOrNiPppk,
    validateNuptk,
    validateTeacherIdentities,
    classifyTeacherEmail,
    resolveTeacherVerification,
    formatAsnLabel,
  };
})();
