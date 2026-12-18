// Mandatory post-OAuth profile onboarding modal shared by login.html and app.html
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  'use strict';

  const EK = window.EK;

  const SVG_GOOGLE =
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">' +
    '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"/>' +
    '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"/>' +
    '<path fill="#FBBC05" d="M5.29 14.29A7.22 7.22 0 0 1 4.91 12c0-.79.14-1.56.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"/>' +
    '<path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"/>' +
    '</svg>';

  const SVG_STUDENT =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>' +
    '</svg>';

  const SVG_TEACHER =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>' +
    '</svg>';

  const SVG_ALERT =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' +
    '</svg>';

  const SVG_CHECK =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M20 6 9 17l-5-5"/>' +
    '</svg>';

  const SVG_LOGOUT =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>' +
    '</svg>';

  const SVG_REFRESH =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>' +
    '</svg>';

  const SPOTLIGHT_SESSION_KEY = 'ekopuncak_spotlight_tour_v2';
  const ONBOARDING_HANDOFF_KEY = 'ekopuncak_ob_just_completed_v1';

  let rootEl = null;
  let activeCleanup = null;
  let previousFocusEl = null;

  function parseValidGrade(val) {
    if (val === null || val === undefined || val === '') return null;
    const direct = Number(val);
    if (direct === 10 || direct === 11 || direct === 12) return direct;
    const match = String(val).trim().match(/^(?:kelas|grade|k)?[\s_-]*(10|11|12)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n === 10 || n === 11 || n === 12) return n;
    }
    return null;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function helper() {
    return EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding) || null;
  }

  function normalizeSchool(raw) {
    const h = helper();
    if (h && typeof h.normalizeSchoolName === 'function') return h.normalizeSchoolName(raw);
    return String(raw || '').replace(/\s+/g, ' ').trim();
  }

  function isValidSchool(raw) {
    const h = helper();
    if (h && typeof h.isValidSchoolName === 'function') return h.isValidSchoolName(raw);
    const clean = String(raw || '').replace(/\s+/g, ' ').trim();
    return clean.length >= 4 && /[A-Za-z]/.test(clean);
  }

  function initialsOf(name, fallback) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return fallback || 'EP';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function ensureRoot() {
    if (rootEl && document.body.contains(rootEl)) return rootEl;
    rootEl = document.getElementById('profileOnboardingGateRoot');
    if (!rootEl) {
      rootEl = document.createElement('div');
      rootEl.id = 'profileOnboardingGateRoot';
      rootEl.className = 'pog-root';
      rootEl.hidden = true;
      document.body.appendChild(rootEl);
    }
    return rootEl;
  }

  function lockBodyScroll(locked) {
    try {
      document.body.style.overflow = locked ? 'hidden' : '';
    } catch (e) {}
  }

  function tearDownCurrent() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch (e) {}
      activeCleanup = null;
    }
  }

  function getFocusable(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function installModalKeyGuard(container, opts = {}) {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (typeof opts.onEscape === 'function' && opts.onEscape(e) === true) {
          return;
        }
        // Prevent dismissing the mandatory gate via Escape
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable(container);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }

  async function defaultSignOut() {
    try {
      if (EK.db && EK.db.auth && typeof EK.db.auth.signOut === 'function') {
        await EK.db.auth.signOut();
      } else if (EK.db && typeof EK.db.clearSession === 'function') {
        EK.db.clearSession();
      }
    } catch (e) {}
    close();
    window.location.replace('login.html');
  }

  function showLoading({
    title = 'Memeriksa Profil Akun...',
    subtitle = 'Sedang memuat data profil Anda dari server EkoPuncak.',
  } = {}) {
    tearDownCurrent();
    const root = ensureRoot();
    if (!previousFocusEl && document.activeElement) previousFocusEl = document.activeElement;

    root.innerHTML =
      '<div class="pog-dialog is-compact" role="status" aria-live="polite">' +
        '<div class="pog-spinner" aria-hidden="true"></div>' +
        '<h2 class="pog-title">' + esc(title) + '</h2>' +
        '<p class="pog-subtitle">' + esc(subtitle) + '</p>' +
      '</div>';

    root.hidden = false;
    lockBodyScroll(true);
    activeCleanup = installModalKeyGuard(root);
  }

  function showError({
    title = 'Gagal Memuat Profil',
    message = 'Koneksi ke server terganggu sehingga data profil belum bisa diperiksa. Periksa internet Anda lalu coba lagi.',
    onRetry = null,
    onSignOut = null,
  } = {}) {
    tearDownCurrent();
    const root = ensureRoot();
    if (!previousFocusEl && document.activeElement) previousFocusEl = document.activeElement;

    root.innerHTML =
      '<div class="pog-dialog is-compact" role="alertdialog" aria-modal="true" aria-labelledby="pogErrTitle" aria-describedby="pogErrDesc">' +
        '<div class="pog-state-ico is-error" aria-hidden="true">' + SVG_ALERT + '</div>' +
        '<h2 class="pog-title" id="pogErrTitle">' + esc(title) + '</h2>' +
        '<p class="pog-subtitle" id="pogErrDesc">' + esc(message) + '</p>' +
        '<div class="pog-state-actions">' +
          '<button type="button" id="pogRetryBtn" class="pog-btn-primary">' + SVG_REFRESH + '<span>Coba Lagi</span></button>' +
          '<button type="button" id="pogErrSignOutBtn" class="pog-btn-secondary">' + SVG_LOGOUT + '<span>Keluar / Ganti Akun</span></button>' +
        '</div>' +
      '</div>';

    root.hidden = false;
    lockBodyScroll(true);

    const retryBtn = root.querySelector('#pogRetryBtn');
    const signOutBtn = root.querySelector('#pogErrSignOutBtn');
    const removeKeyGuard = installModalKeyGuard(root);

    const onRetryClick = async () => {
      if (retryBtn.disabled) return;
      retryBtn.disabled = true;
      signOutBtn.disabled = true;
      retryBtn.innerHTML = '<span class="pog-btn-spinner" aria-hidden="true"></span><span>Memeriksa Ulang...</span>';
      if (typeof onRetry === 'function') {
        try {
          await onRetry();
        } catch (err) {
          retryBtn.disabled = false;
          signOutBtn.disabled = false;
          retryBtn.innerHTML = SVG_REFRESH + '<span>Coba Lagi</span>';
        }
      }
    };

    const onSignOutClick = async () => {
      if (signOutBtn.disabled) return;
      signOutBtn.disabled = true;
      retryBtn.disabled = true;
      if (typeof onSignOut === 'function') {
        await onSignOut();
      } else {
        await defaultSignOut();
      }
    };

    retryBtn.addEventListener('click', onRetryClick);
    signOutBtn.addEventListener('click', onSignOutClick);
    setTimeout(() => retryBtn.focus(), 40);

    activeCleanup = () => {
      removeKeyGuard();
      retryBtn.removeEventListener('click', onRetryClick);
      signOutBtn.removeEventListener('click', onSignOutClick);
    };
  }

  function close() {
    tearDownCurrent();
    if (rootEl) {
      rootEl.hidden = true;
      rootEl.innerHTML = '';
    }
    lockBodyScroll(false);
    if (previousFocusEl && typeof previousFocusEl.focus === 'function' && document.body.contains(previousFocusEl)) {
      try { previousFocusEl.focus(); } catch (e) {}
    }
    previousFocusEl = null;
  }

  function renderAvatarInto(el, name, photoUrl, fallbackInitials) {
    if (!el) return;
    const ini = initialsOf(name, fallbackInitials || 'EP');
    el.textContent = '';
    const cleanUrl = String(photoUrl || '').trim();
    if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
      const img = document.createElement('img');
      img.src = cleanUrl;
      img.alt = name || 'Foto Profil';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        el.textContent = ini;
      };
      el.appendChild(img);
    } else {
      el.textContent = ini;
    }
  }

  function open(options = {}) {
    tearDownCurrent();
    const root = ensureRoot();
    if (!previousFocusEl && document.activeElement) previousFocusEl = document.activeElement;

    const authUser = options.authUser || {};
    const meta = (authUser && authUser.user_metadata) || {};
    const serverProfile = options.profile && typeof options.profile === 'object' ? options.profile : {};
    const pulled = options.pulled || null;
    const desktopDraft = options.desktopOnboardingDraft || null;

    const uid = String(authUser.id || serverProfile.id || options.userId || '').trim();
    const email = String(authUser.email || serverProfile.email || options.email || '').trim().toLowerCase();
    const isGoogle = Boolean(options.isGoogle);
    const googleAvatarUrl = String(
      serverProfile.avatar_url || meta.avatar_url || meta.picture || ''
    ).trim();

    const suggestedName = String(
      serverProfile.full_name || meta.full_name || meta.name || (email ? email.split('@')[0] : '')
    ).trim();

    const rawExistingSchool = String(serverProfile.school || serverProfile.school_name || '').trim();
    const prefillSchool = isValidSchool(rawExistingSchool) ? normalizeSchool(rawExistingSchool) : '';

    const isExistingTeacher = serverProfile.role === 'teacher';
    const validator = EK.teacherIdentityValidator || EK.teacherService || null;
    const emailCls =
      validator && typeof validator.classifyTeacherEmail === 'function'
        ? validator.classifyTeacherEmail(email)
        : {
            ok: Boolean(email),
            isOfficialTeacherEmail: /^[^\s@]+@(guru|admin)\.[a-z0-9.-]+\.belajar\.id$/i.test(email),
            isStudentBelajarId: /^[^\s@]+@(sma|smk|smp|sd|paud|kesetaraan|slb)\.belajar\.id$/i.test(email),
            error: 'Akun email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.',
          };

    let selectedRole = isExistingTeacher ? 'teacher' : 'student';
    const draftGrade = desktopDraft ? (parseValidGrade(desktopDraft.grade) || 0) : 0;
    const serverCompletedGrade =
      serverProfile.profile_completed === true
        ? (parseValidGrade(serverProfile.grade ?? serverProfile.grade_level) || 0)
        : 0;
    let selectedGrade = serverCompletedGrade || draftGrade || 0;

    const presetDailyTarget =
      desktopDraft && [100, 200, 300, 500].includes(Number(desktopDraft.dailyXpTarget || desktopDraft.dailyTarget))
        ? Number(desktopDraft.dailyXpTarget || desktopDraft.dailyTarget)
        : 200;

    const prefillNip =
      serverProfile.nip && validator && typeof validator.formatNip === 'function'
        ? validator.formatNip(serverProfile.nip)
        : String(serverProfile.nip || '');
    const prefillNuptk =
      serverProfile.nuptk && validator && typeof validator.formatNuptk === 'function'
        ? validator.formatNuptk(serverProfile.nuptk)
        : String(serverProfile.nuptk || '');

    return new Promise((resolve) => {
      let isSaving = false;
      let isSettled = false;

      const finish = (result) => {
        if (isSettled) return;
        isSettled = true;
        resolve(result);
      };

      const teacherNoticeClass = emailCls.isOfficialTeacherEmail ? 'is-verified' : 'is-warn';
      const teacherNoticeIcon = emailCls.isOfficialTeacherEmail ? SVG_CHECK : SVG_ALERT;
      const teacherNoticeText = emailCls.isOfficialTeacherEmail
        ? 'Email belajar.id Guru terdeteksi. Akun Guru Anda akan langsung terverifikasi otomatis setelah identitas disimpan.'
        : 'Akun Guru dengan email umum akan berstatus Menunggu Verifikasi Admin, namun Anda tetap bisa langsung membuka Portal Guru.';

      root.innerHTML =
        '<div class="pog-dialog" role="dialog" aria-modal="true" aria-labelledby="pogTitle" aria-describedby="pogSub">' +
          '<h2 class="pog-title" id="pogTitle">Lengkapi Profil Pendaki</h2>' +
          '<p class="pog-subtitle" id="pogSub">Isi data sekolah dan peran Anda satu kali agar Jalur Gunung, Klasemen Live, dan Kelas di EkoPuncak cocok dengan sekolah Anda.</p>' +

          '<div class="pog-account-strip">' +
            '<div class="pog-avatar" id="pogAvatar" aria-hidden="true"></div>' +
            '<div class="pog-account-meta">' +
              '<div class="pog-account-name" id="pogPreviewName">' + esc(suggestedName || 'Pendaki Baru') + '</div>' +
              '<div class="pog-account-email">' +
                (isGoogle ? '<span class="pog-google-mark" aria-hidden="true">' + SVG_GOOGLE + '</span>' : '') +
                '<span>' + esc(email || 'Akun Terhubung') + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<form id="pogForm" class="pog-form" novalidate autocomplete="off">' +
            '<div id="pogFormAlert" class="pog-form-alert" role="alert" hidden></div>' +

            '<div class="pog-field">' +
              '<label class="pog-label" for="pogFullName">Nama Tampilan</label>' +
              '<input id="pogFullName" class="pog-input" type="text" maxlength="100" required autocomplete="name" placeholder="Contoh: Nadia Putri" value="' + esc(suggestedName) + '" />' +
              '<div id="pogNameErr" class="pog-field-err" role="alert" hidden></div>' +
            '</div>' +

            '<div class="pog-field">' +
              '<span class="pog-label" id="pogRoleLabel">Peran di EkoPuncak</span>' +
              '<div class="pog-role-grid" role="group" aria-labelledby="pogRoleLabel">' +
                '<button type="button" id="pogRoleStudent" class="pog-choice-btn" data-pog-role="student" aria-pressed="' + (selectedRole === 'student' ? 'true' : 'false') + '"' + (isExistingTeacher ? ' disabled' : '') + '>' +
                  '<span class="pog-choice-ico" aria-hidden="true">' + SVG_STUDENT + '</span>' +
                  '<span class="pog-choice-copy">' +
                    '<span class="pog-choice-title">Siswa SMA</span>' +
                    '<span class="pog-choice-sub">Jalur Gunung &amp; Klasemen</span>' +
                  '</span>' +
                '</button>' +
                '<button type="button" id="pogRoleTeacher" class="pog-choice-btn" data-pog-role="teacher" aria-pressed="' + (selectedRole === 'teacher' ? 'true' : 'false') + '">' +
                  '<span class="pog-choice-ico" aria-hidden="true">' + SVG_TEACHER + '</span>' +
                  '<span class="pog-choice-copy">' +
                    '<span class="pog-choice-title">Guru Ekonomi</span>' +
                    '<span class="pog-choice-sub">Portal Kelas &amp; Evaluasi</span>' +
                  '</span>' +
                '</button>' +
              '</div>' +
              '<div id="pogRoleErr" class="pog-field-err" role="alert" hidden></div>' +
            '</div>' +

            '<div class="pog-field" id="pogGradeField"' + (selectedRole === 'teacher' ? ' hidden' : '') + '>' +
              '<span class="pog-label" id="pogGradeLabel">Pilih Kelas</span>' +
              '<div class="pog-grade-grid" role="group" aria-labelledby="pogGradeLabel">' +
                '<button type="button" class="pog-grade-btn" data-pog-grade="10" aria-pressed="' + (selectedGrade === 10 ? 'true' : 'false') + '">' +
                  '<span class="pog-grade-num">Kelas 10</span>' +
                  '<span class="pog-grade-desc">Mikro &amp; Pasar</span>' +
                '</button>' +
                '<button type="button" class="pog-grade-btn" data-pog-grade="11" aria-pressed="' + (selectedGrade === 11 ? 'true' : 'false') + '">' +
                  '<span class="pog-grade-num">Kelas 11</span>' +
                  '<span class="pog-grade-desc">Makro &amp; APBN</span>' +
                '</button>' +
                '<button type="button" class="pog-grade-btn" data-pog-grade="12" aria-pressed="' + (selectedGrade === 12 ? 'true' : 'false') + '">' +
                  '<span class="pog-grade-num">Kelas 12</span>' +
                  '<span class="pog-grade-desc">Akuntansi &amp; Global</span>' +
                '</button>' +
              '</div>' +
              '<div id="pogGradeErr" class="pog-field-err" role="alert" hidden></div>' +
            '</div>' +

            '<div class="pog-teacher-panel" id="pogTeacherPanel"' + (selectedRole === 'teacher' ? '' : ' hidden') + '>' +
              '<div class="pog-notice ' + teacherNoticeClass + '">' +
                '<span class="pog-notice-ico">' + teacherNoticeIcon + '</span>' +
                '<span>' + esc(teacherNoticeText) + '</span>' +
              '</div>' +
              '<div class="pog-field">' +
                '<label class="pog-label" for="pogNip"><span>NIP / NI PPPK</span><span class="pog-label-note">18 digit (opsional jika isi NUPTK)</span></label>' +
                '<input id="pogNip" class="pog-input" type="text" inputmode="numeric" maxlength="25" placeholder="Contoh: 19880512 201903 1 004" value="' + esc(prefillNip) + '" />' +
                '<div id="pogNipFeedback" class="pog-field-err" role="alert" hidden></div>' +
              '</div>' +
              '<div class="pog-field">' +
                '<label class="pog-label" for="pogNuptk"><span>NUPTK</span><span class="pog-label-note">16 digit (opsional jika isi NIP)</span></label>' +
                '<input id="pogNuptk" class="pog-input" type="text" inputmode="numeric" maxlength="22" placeholder="Contoh: 4829-7656-6620-0012" value="' + esc(prefillNuptk) + '" />' +
                '<div id="pogNuptkFeedback" class="pog-field-err" role="alert" hidden></div>' +
              '</div>' +
              '<div class="pog-help">Isi minimal salah satu (NIP 18 digit atau NUPTK 16 digit) agar verifikasi Portal Guru tetap aman.</div>' +
            '</div>' +

            '<div class="pog-field">' +
              '<label class="pog-label" for="pogSchool">Nama Sekolah</label>' +
              '<div class="pog-combobox" id="pogSchoolCombobox">' +
                '<div class="pog-input-wrap">' +
                  '<input id="pogSchool" class="pog-input has-clear" type="text" maxlength="120" required role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pogSchoolListbox" placeholder="Ketik nama sekolah, misal: SMAN 24 Bandung" value="' + esc(prefillSchool) + '" />' +
                  '<button type="button" id="pogSchoolClear" class="pog-clear-btn" aria-label="Hapus nama sekolah"' + (prefillSchool ? '' : ' hidden') + '>&times;</button>' +
                '</div>' +
                '<div id="pogSchoolListbox" class="pog-listbox" role="listbox" hidden></div>' +
              '</div>' +
              '<div class="pog-help">Contoh format otomatis: "sman 24 bandung" akan disimpan sebagai "SMAN 24 Bandung".</div>' +
              '<div id="pogSchoolErr" class="pog-field-err" role="alert" hidden></div>' +
            '</div>' +

            '<div class="pog-actions">' +
              '<button type="submit" id="pogSubmitBtn" class="pog-btn-primary"></button>' +
              '<button type="button" id="pogSignOutBtn" class="pog-btn-secondary">' + SVG_LOGOUT + '<span>Keluar / Ganti Akun</span></button>' +
            '</div>' +
          '</form>' +
        '</div>';

      root.hidden = false;
      lockBodyScroll(true);

      const form = root.querySelector('#pogForm');
      const formAlert = root.querySelector('#pogFormAlert');
      const avatarEl = root.querySelector('#pogAvatar');
      const previewNameEl = root.querySelector('#pogPreviewName');
      const nameInp = root.querySelector('#pogFullName');
      const nameErr = root.querySelector('#pogNameErr');
      const roleBtns = Array.from(root.querySelectorAll('[data-pog-role]'));
      const roleErr = root.querySelector('#pogRoleErr');
      const gradeField = root.querySelector('#pogGradeField');
      const gradeBtns = Array.from(root.querySelectorAll('[data-pog-grade]'));
      const gradeErr = root.querySelector('#pogGradeErr');
      const teacherPanel = root.querySelector('#pogTeacherPanel');
      const nipInp = root.querySelector('#pogNip');
      const nipFeedback = root.querySelector('#pogNipFeedback');
      const nuptkInp = root.querySelector('#pogNuptk');
      const nuptkFeedback = root.querySelector('#pogNuptkFeedback');
      const schoolCombobox = root.querySelector('#pogSchoolCombobox');
      const schoolInp = root.querySelector('#pogSchool');
      const schoolClearBtn = root.querySelector('#pogSchoolClear');
      const schoolListbox = root.querySelector('#pogSchoolListbox');
      const schoolErr = root.querySelector('#pogSchoolErr');
      const submitBtn = root.querySelector('#pogSubmitBtn');
      const signOutBtn = root.querySelector('#pogSignOutBtn');

      renderAvatarInto(avatarEl, suggestedName || 'Pendaki Baru', googleAvatarUrl, selectedRole === 'teacher' ? 'GR' : 'PB');

      function setInlineError(el, inputEl, msg) {
        if (inputEl) inputEl.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (!el) return;
        if (!msg) {
          el.hidden = true;
          el.innerHTML = '';
          return;
        }
        el.className = 'pog-field-err';
        el.hidden = false;
        el.innerHTML = '<span class="pog-notice-ico">' + SVG_ALERT + '</span><span>' + esc(msg) + '</span>';
      }

      function setInlineOk(el, inputEl, msg) {
        if (inputEl) inputEl.setAttribute('aria-invalid', 'false');
        if (!el) return;
        if (!msg) {
          el.hidden = true;
          el.innerHTML = '';
          return;
        }
        el.className = 'pog-field-ok';
        el.hidden = false;
        el.innerHTML = '<span class="pog-notice-ico">' + SVG_CHECK + '</span><span>' + esc(msg) + '</span>';
      }

      function setFormAlert(msg) {
        if (!msg) {
          formAlert.hidden = true;
          formAlert.innerHTML = '';
          return;
        }
        formAlert.hidden = false;
        formAlert.innerHTML = '<span class="pog-notice-ico">' + SVG_ALERT + '</span><span>' + esc(msg) + '</span>';
      }

      function syncSubmitLabel() {
        if (isSaving) return;
        submitBtn.innerHTML =
          selectedRole === 'teacher'
            ? '<span>Simpan Profil &amp; Masuk Portal Guru</span>'
            : '<span>Simpan Profil &amp; Masuk Beranda</span>';
      }

      function setRole(nextRole) {
        if (isExistingTeacher && nextRole !== 'teacher') return;
        if (nextRole === 'teacher' && emailCls.isStudentBelajarId) {
          setInlineError(roleErr, null, emailCls.error || 'Email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.');
          return;
        }
        setInlineError(roleErr, null, '');
        setFormAlert('');
        selectedRole = nextRole === 'teacher' ? 'teacher' : 'student';
        roleBtns.forEach((btn) => {
          const active = btn.getAttribute('data-pog-role') === selectedRole;
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        gradeField.hidden = selectedRole === 'teacher';
        teacherPanel.hidden = selectedRole !== 'teacher';
        if (selectedRole === 'teacher') {
          setInlineError(gradeErr, null, '');
        }
        syncSubmitLabel();
      }

      function setGrade(nextGrade) {
        const g = parseValidGrade(nextGrade) || 0;
        selectedGrade = g;
        gradeBtns.forEach((btn) => {
          const active = g > 0 && Number(btn.getAttribute('data-pog-grade')) === g;
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (g) setInlineError(gradeErr, null, '');
      }

      syncSubmitLabel();

      // School autocomplete powered by Supabase RPC get_school_suggestions (250ms debounce) + local catalog fallback
      let listOpen = false;
      let listItems = [];
      let activeIdx = -1;
      let debounceTimer = null;
      let rpcSeq = 0;

      function closeListbox() {
        listOpen = false;
        activeIdx = -1;
        schoolListbox.hidden = true;
        schoolInp.setAttribute('aria-expanded', 'false');
      }

      function openListbox() {
        listOpen = true;
        schoolListbox.hidden = false;
        schoolInp.setAttribute('aria-expanded', 'true');
      }

      function buildCombinedSuggestions(query, rpcSchools) {
        const seen = new Set();
        const combined = [];
        const addItem = (name, sourceTag) => {
          const norm = normalizeSchool(name);
          if (!isValidSchool(norm)) return;
          const key = norm.toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          combined.push({ name: norm, tag: sourceTag });
        };

        (Array.isArray(rpcSchools) ? rpcSchools : []).forEach((s) => addItem(s, 'Terdaftar'));

        if (EK.schools && typeof EK.schools.search === 'function') {
          const localRes = EK.schools.search(query, { limit: 8, popularLimit: 8 });
          const localRows = (localRes && localRes.results) || [];
          for (let i = 0; i < localRows.length && combined.length < 10; i += 1) {
            addItem(localRows[i].name, 'Katalog');
          }
        }

        return combined.slice(0, 10);
      }

      function renderSchoolOptions({ loading = false, query = '', items = [] }) {
        const cleanQuery = String(query || '').replace(/\s+/g, ' ').trim();
        const normTyped = normalizeSchool(cleanQuery);
        const exactExists = items.some((it) => it.name.toLowerCase() === normTyped.toLowerCase());
        const showCustomUse = isValidSchool(normTyped) && !exactExists;

        listItems = items.slice();
        if (showCustomUse) {
          listItems.push({ name: normTyped, tag: 'Sekolah Baru', isCustom: true });
        }
        if (activeIdx >= listItems.length) activeIdx = listItems.length ? 0 : -1;

        let html = '';
        if (loading && !listItems.length) {
          html = '<div class="pog-list-status">Mencari saran sekolah...</div>';
        } else if (!listItems.length) {
          html = '<div class="pog-list-status">Ketik minimal 4 huruf nama sekolah Anda (misal: SMAN 24 Bandung).</div>';
        } else {
          if (loading) {
            html += '<div class="pog-list-status">Memperbarui saran dari EkoPuncak...</div>';
          }
          html += listItems
            .map((item, idx) => {
              const cls = 'pog-option' + (item.isCustom ? ' pog-option-use' : '') + (idx === activeIdx ? ' is-active' : '');
              const labelHtml = item.isCustom
                ? '<span class="pog-option-name">Gunakan "' + esc(item.name) + '"</span>'
                : '<span class="pog-option-name">' + esc(item.name) + '</span>';
              return (
                '<button type="button" class="' + cls + '" role="option" aria-selected="' + (idx === activeIdx ? 'true' : 'false') + '" data-pog-school-idx="' + idx + '">' +
                  labelHtml +
                  '<span class="pog-option-tag">' + esc(item.tag) + '</span>' +
                '</button>'
              );
            })
            .join('');
        }

        schoolListbox.innerHTML = html;
        openListbox();
      }

      function highlightActiveOption() {
        const btns = schoolListbox.querySelectorAll('[data-pog-school-idx]');
        btns.forEach((btn, idx) => {
          const on = idx === activeIdx;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', on ? 'true' : 'false');
          if (on && typeof btn.scrollIntoView === 'function') {
            btn.scrollIntoView({ block: 'nearest' });
          }
        });
      }

      function selectSchoolOption(name) {
        const norm = normalizeSchool(name);
        schoolInp.value = norm;
        schoolClearBtn.hidden = !norm;
        setInlineError(schoolErr, schoolInp, '');
        closeListbox();
      }

      async function querySchoolSuggestions(rawQuery) {
        const q = String(rawQuery || '').replace(/\s+/g, ' ').trim();
        const mySeq = ++rpcSeq;
        const localInitial = buildCombinedSuggestions(q, []);
        renderSchoolOptions({ loading: true, query: q, items: localInitial });

        const h = helper();
        let rpcSchools = [];
        if (h && typeof h.fetchSchoolSuggestions === 'function') {
          const res = await h.fetchSchoolSuggestions(q, { limit: 10 });
          if (mySeq !== rpcSeq) return;
          if (res && res.ok && Array.isArray(res.schools)) {
            rpcSchools = res.schools;
          }
        }
        if (mySeq !== rpcSeq || !listOpen) return;
        const merged = buildCombinedSuggestions(q, rpcSchools);
        renderSchoolOptions({ loading: false, query: q, items: merged });
      }

      function scheduleSchoolLookup(delayMs) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          debounceTimer = null;
          querySchoolSuggestions(schoolInp.value);
        }, delayMs);
      }

      const onNameInput = () => {
        const val = nameInp.value.trim();
        previewNameEl.textContent = val || 'Pendaki Baru';
        if (!googleAvatarUrl) {
          renderAvatarInto(avatarEl, val || 'Pendaki Baru', '', selectedRole === 'teacher' ? 'GR' : 'PB');
        }
        if (val.length >= 2) setInlineError(nameErr, nameInp, '');
      };

      const onNipInput = () => {
        if (!validator) return;
        const formatted = validator.formatNip ? validator.formatNip(nipInp.value) : nipInp.value.replace(/\D/g, '').slice(0, 18);
        nipInp.value = formatted;
        const clean = validator.cleanNip ? validator.cleanNip(formatted) : formatted.replace(/\D/g, '');
        if (!clean) {
          setInlineError(nipFeedback, nipInp, '');
          return;
        }
        const check = validator.validateNipOrNiPppk ? validator.validateNipOrNiPppk(clean) : (validator.validateNip ? validator.validateNip(clean) : { ok: clean.length === 18 });
        if (check.ok) {
          setInlineOk(nipFeedback, nipInp, check.summary || check.badge || 'Format NIP / NI PPPK valid');
        } else {
          setInlineError(nipFeedback, nipInp, check.error || 'NIP / NI PPPK harus 18 digit angka.');
        }
      };

      const onNuptkInput = () => {
        if (!validator) return;
        const formatted = validator.formatNuptk ? validator.formatNuptk(nuptkInp.value) : nuptkInp.value.replace(/\D/g, '').slice(0, 16);
        nuptkInp.value = formatted;
        const clean = validator.cleanNuptk ? validator.cleanNuptk(formatted) : formatted.replace(/\D/g, '');
        if (!clean) {
          setInlineError(nuptkFeedback, nuptkInp, '');
          return;
        }
        const check = validator.validateNuptk ? validator.validateNuptk(clean) : { ok: clean.length === 16 };
        if (check.ok) {
          setInlineOk(nuptkFeedback, nuptkInp, check.badge || 'Format NUPTK 16 digit valid');
        } else {
          setInlineError(nuptkFeedback, nuptkInp, check.error || 'NUPTK harus 16 digit angka.');
        }
      };

      const onSchoolFocus = () => {
        activeIdx = 0;
        querySchoolSuggestions(schoolInp.value);
      };

      const onSchoolInput = () => {
        schoolClearBtn.hidden = !schoolInp.value.trim();
        setInlineError(schoolErr, schoolInp, '');
        activeIdx = 0;
        scheduleSchoolLookup(250);
      };

      const onSchoolBlur = () => {
        setTimeout(() => {
          if (document.activeElement && schoolCombobox.contains(document.activeElement)) return;
          closeListbox();
          const trimmed = schoolInp.value.trim();
          if (trimmed && isValidSchool(trimmed)) {
            schoolInp.value = normalizeSchool(trimmed);
          }
        }, 120);
      };

      const onSchoolKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (!listOpen) {
            activeIdx = 0;
            querySchoolSuggestions(schoolInp.value);
            return;
          }
          if (listItems.length) {
            activeIdx = (activeIdx + 1) % listItems.length;
            highlightActiveOption();
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (!listOpen) {
            activeIdx = 0;
            querySchoolSuggestions(schoolInp.value);
            return;
          }
          if (listItems.length) {
            activeIdx = (activeIdx - 1 + listItems.length) % listItems.length;
            highlightActiveOption();
          }
        } else if (e.key === 'Enter' && listOpen && activeIdx >= 0 && listItems[activeIdx]) {
          e.preventDefault();
          selectSchoolOption(listItems[activeIdx].name);
        } else if (e.key === 'Escape' && listOpen) {
          e.preventDefault();
          e.stopPropagation();
          closeListbox();
        }
      };

      const onListboxMouseDown = (e) => {
        e.preventDefault();
        const btn = e.target.closest('[data-pog-school-idx]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-pog-school-idx'));
        if (listItems[idx]) selectSchoolOption(listItems[idx].name);
      };

      const onClearSchoolMouseDown = (e) => {
        e.preventDefault();
        schoolInp.value = '';
        schoolClearBtn.hidden = true;
        setInlineError(schoolErr, schoolInp, '');
        schoolInp.focus();
        querySchoolSuggestions('');
      };

      const onDocMouseDown = (e) => {
        if (listOpen && !schoolCombobox.contains(e.target)) {
          closeListbox();
        }
      };

      const onSignOutClick = async () => {
        if (isSaving) return;
        signOutBtn.disabled = true;
        submitBtn.disabled = true;
        if (typeof options.onSignOut === 'function') {
          await options.onSignOut();
          close();
          finish({ signedOut: true });
        } else {
          await defaultSignOut();
          finish({ signedOut: true });
        }
      };

      const onSubmit = async (e) => {
        e.preventDefault();
        if (isSaving) return;
        setFormAlert('');
        setInlineError(nameErr, nameInp, '');
        setInlineError(roleErr, null, '');
        setInlineError(gradeErr, null, '');
        setInlineError(schoolErr, schoolInp, '');

        const cleanName = nameInp.value.replace(/\s+/g, ' ').trim();
        const normalizedSchool = normalizeSchool(schoolInp.value);
        if (normalizedSchool) schoolInp.value = normalizedSchool;

        if (cleanName.length < 2 || cleanName.length > 100) {
          setInlineError(nameErr, nameInp, 'Nama tampilan wajib diisi (minimal 2 karakter).');
          nameInp.focus();
          return;
        }

        let validatedNuptk = null;
        let validatedNip = null;

        if (selectedRole === 'student') {
          if (![10, 11, 12].includes(selectedGrade)) {
            setInlineError(gradeErr, null, 'Pilih salah satu kelas (Kelas 10, Kelas 11, atau Kelas 12).');
            gradeBtns[0]?.focus();
            return;
          }
        } else {
          if (emailCls.isStudentBelajarId) {
            setInlineError(roleErr, null, emailCls.error || 'Email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.');
            return;
          }
          const rawNip = nipInp.value.trim();
          const rawNuptk = nuptkInp.value.trim();
          const idCheck =
            validator && typeof validator.validateTeacherIdentities === 'function'
              ? validator.validateTeacherIdentities({ nuptk: rawNuptk, nip: rawNip })
              : (() => {
                  const cn = rawNuptk.replace(/\D/g, '');
                  const cp = rawNip.replace(/\D/g, '');
                  if (!cn && !cp) return { ok: false, field: 'both', error: 'Isi minimal NUPTK (16 digit) atau NIP / NI PPPK (18 digit).' };
                  if (cn && cn.length !== 16) return { ok: false, field: 'nuptk', error: 'NUPTK harus tepat 16 digit angka.' };
                  if (cp && cp.length !== 18) return { ok: false, field: 'nip', error: 'NIP / NI PPPK harus tepat 18 digit angka.' };
                  return { ok: true, nuptk: cn || null, nip: cp || null };
                })();

          if (!idCheck.ok) {
            if (idCheck.field === 'nuptk') {
              setInlineError(nuptkFeedback, nuptkInp, idCheck.error);
              nuptkInp.focus();
            } else {
              setInlineError(nipFeedback, nipInp, idCheck.error);
              nipInp.focus();
            }
            return;
          }
          validatedNuptk = idCheck.nuptk || null;
          validatedNip = idCheck.nip || null;
        }

        if (!isValidSchool(normalizedSchool) || normalizedSchool.length > 120) {
          setInlineError(schoolErr, schoolInp, 'Masukkan nama sekolah yang valid (minimal 4 karakter, bukan placeholder seperti "-" atau "Umum").');
          schoolInp.focus();
          return;
        }

        isSaving = true;
        closeListbox();
        submitBtn.disabled = true;
        signOutBtn.disabled = true;
        submitBtn.innerHTML = '<span class="pog-btn-spinner" aria-hidden="true"></span><span>Menyimpan Profil...</span>';

        try {
          // Verify NIP / NUPTK uniqueness via existing teacher verification service before RPC submit
          if (selectedRole === 'teacher' && EK.teacherService && typeof EK.teacherService.checkTeacherIdentityAvailable === 'function') {
            const avail = await EK.teacherService.checkTeacherIdentityAvailable({
              nuptk: validatedNuptk,
              nip: validatedNip,
              excludeUserId: uid || null,
            });
            if (avail && avail.available === false) {
              isSaving = false;
              submitBtn.disabled = false;
              signOutBtn.disabled = false;
              syncSubmitLabel();
              if (avail.field === 'nuptk') {
                setInlineError(nuptkFeedback, nuptkInp, avail.error || 'NUPTK sudah terdaftar pada akun lain.');
                nuptkInp.focus();
              } else {
                setInlineError(nipFeedback, nipInp, avail.error || 'NIP / NI PPPK sudah terdaftar pada akun lain.');
                nipInp.focus();
              }
              return;
            }
          }

          if (!(EK.db && EK.db.auth && typeof EK.db.auth.completeProfileOnboarding === 'function')) {
            throw new Error('Layanan penyimpanan profil belum siap. Muat ulang halaman lalu coba lagi.');
          }

          const saveRes = await EK.db.auth.completeProfileOnboarding({
            userId: uid,
            email,
            fullName: cleanName,
            school: normalizedSchool,
            role: selectedRole,
            grade: selectedRole === 'student' ? selectedGrade : 11,
            dailyTarget: presetDailyTarget,
            nuptk: validatedNuptk,
            nip: validatedNip,
          });

          if (!saveRes || !saveRes.ok) {
            const errMsg = (saveRes && saveRes.error) || 'Gagal menyimpan profil ke server. Coba lagi.';
            isSaving = false;
            submitBtn.disabled = false;
            signOutBtn.disabled = false;
            syncSubmitLabel();
            if (saveRes && saveRes.field === 'full_name') {
              setInlineError(nameErr, nameInp, errMsg);
              nameInp.focus();
            } else if (saveRes && saveRes.field === 'school') {
              setInlineError(schoolErr, schoolInp, errMsg);
              schoolInp.focus();
            } else if (saveRes && saveRes.field === 'grade') {
              setInlineError(gradeErr, null, errMsg);
            } else if (saveRes && saveRes.field === 'nip') {
              setInlineError(nipFeedback, nipInp, errMsg);
              nipInp.focus();
            } else if (saveRes && saveRes.field === 'nuptk') {
              setInlineError(nuptkFeedback, nuptkInp, errMsg);
              nuptkInp.focus();
            } else if (saveRes && saveRes.field === 'role') {
              setInlineError(roleErr, null, errMsg);
            } else {
              setFormAlert(errMsg);
            }
            return;
          }

          const savedRow = saveRes.profile || {};
          const finalRole = savedRow.role === 'teacher' ? 'teacher' : 'student';
          const finalName = String(savedRow.full_name || cleanName).trim();
          const finalSchool = normalizeSchool(savedRow.school || normalizedSchool);
          const parsedSavedGrade = parseValidGrade(savedRow.grade ?? savedRow.grade_level);
          const parsedSelectedGrade = parseValidGrade(selectedGrade);
          const finalGrade = finalRole === 'student'
            ? (parsedSavedGrade || parsedSelectedGrade || 11)
            : 11;
          const finalVerStatus = savedRow.verification_status === 'verified' ? 'verified' : 'pending';
          const finalVerMethod = savedRow.verification_method || null;
          const finalAsnType = savedRow.teacher_asn_type || null;
          const finalNuptk = savedRow.nuptk || validatedNuptk || '';
          const finalNip = savedRow.nip || validatedNip || '';

          const ussObj = pulled && pulled.userSyncState && typeof pulled.userSyncState === 'object' ? pulled.userSyncState : null;
          const priorXp = Math.max(
            Number((pulled && pulled.profile && (pulled.profile.xp_total || pulled.profile.xp)) || 0),
            Number((ussObj && (ussObj.xp_total || ussObj.xp)) || 0),
            Number(savedRow.xp_total || savedRow.xp || 0)
          );
          const ussHasActivity = Boolean(
            ussObj && (
              (Array.isArray(ussObj.completed_videos) && ussObj.completed_videos.length > 0) ||
              (Array.isArray(ussObj.completed_pdfs) && ussObj.completed_pdfs.length > 0) ||
              (ussObj.question_attempts && Object.keys(ussObj.question_attempts).length > 0) ||
              (ussObj.mountain_expedition_progress && ussObj.mountain_expedition_progress.mountains && Object.keys(ussObj.mountain_expedition_progress.mountains).length > 0)
            )
          );
          const hasPriorProgress = Boolean(priorXp > 0 || ussHasActivity);
          const isFreshStudent = finalRole === 'student' && !hasPriorProgress;

          let existingUidOb = null;
          if (uid && finalRole === 'student') {
            try {
              const rawOb = localStorage.getItem(`${uid}:ekopuncak_onboarding`);
              if (rawOb) {
                const parsedOb = JSON.parse(rawOb);
                if (parsedOb && typeof parsedOb === 'object') existingUidOb = parsedOb;
              }
            } catch (e) {}
          }

          const studentObState = finalRole === 'student'
            ? {
                onboarding_done: true,
                grade_level: finalGrade,
                missions: {
                  pos1: Boolean(hasPriorProgress && existingUidOb && existingUidOb.missions && existingUidOb.missions.pos1),
                  materi: Boolean(hasPriorProgress && existingUidOb && existingUidOb.missions && existingUidOb.missions.materi),
                  hots: Boolean(hasPriorProgress && existingUidOb && existingUidOb.missions && existingUidOb.missions.hots),
                  ekotutor: Boolean(hasPriorProgress && existingUidOb && existingUidOb.missions && existingUidOb.missions.ekotutor),
                },
                mission_card_dismissed: Boolean(hasPriorProgress && existingUidOb && existingUidOb.mission_card_dismissed),
                celebration_seen: Boolean(hasPriorProgress && existingUidOb && existingUidOb.celebration_seen),
                spotlight_done: Boolean(hasPriorProgress && existingUidOb && existingUidOb.spotlight_done),
              }
            : null;

          try {
            sessionStorage.removeItem(SPOTLIGHT_SESSION_KEY);
            if (uid && studentObState) {
              localStorage.setItem(`${uid}:ekopuncak_onboarding`, JSON.stringify(studentObState));
              if (!studentObState.spotlight_done) {
                sessionStorage.setItem(
                  ONBOARDING_HANDOFF_KEY,
                  JSON.stringify({
                    uid,
                    grade: finalGrade,
                    role: finalRole,
                    fresh: isFreshStudent,
                    ts: Date.now(),
                  })
                );
              } else {
                sessionStorage.removeItem(ONBOARDING_HANDOFF_KEY);
              }
            } else {
              sessionStorage.removeItem(ONBOARDING_HANDOFF_KEY);
            }
          } catch (e) {}

          const ini = initialsOf(finalName, finalRole === 'teacher' ? 'GR' : 'PB');
          const hasGooglePhoto = Boolean(googleAvatarUrl && /^https?:\/\//i.test(googleAvatarUrl));
          const avatarType = hasGooglePhoto ? 'upload' : 'initial';
          const defaultColor = finalRole === 'teacher' ? '#059669' : 'linear-gradient(135deg, #10B981, #047857)';
          const existingAvatarCfg =
            (savedRow.avatar_config && typeof savedRow.avatar_config === 'object' && Object.keys(savedRow.avatar_config).length)
              ? savedRow.avatar_config
              : {
                  version: 3,
                  type: avatarType,
                  initials: ini,
                  initialColor: defaultColor,
                  uploadDataUrl: hasGooglePhoto ? googleAvatarUrl : '',
                };

          // Sync auth user_metadata for cross-device consistency (non-fatal if delayed)
          if (EK.db.auth && typeof EK.db.auth.updateAuthMetadata === 'function') {
            await EK.db.auth.updateAuthMetadata({
              full_name: finalName,
              school: finalSchool,
              school_name: finalSchool,
              grade: finalGrade,
              grade_level: finalGrade,
              daily_target: presetDailyTarget,
              daily_xp_target: presetDailyTarget,
              profile_completed: true,
              role: finalRole,
              avatar_initials: ini,
              avatar_type: avatarType,
              avatar_url: hasGooglePhoto ? googleAvatarUrl : '',
              avatar_color: defaultColor,
              ...(studentObState ? { ekopuncak_onboarding: studentObState } : {}),
              ...(finalRole === 'teacher'
                ? {
                    nuptk: finalNuptk || null,
                    nip: finalNip || null,
                    teacher_asn_type: finalAsnType,
                    verification_status: finalVerStatus,
                    verification_method: finalVerMethod,
                  }
                : {}),
            }).catch(() => {});
          }

          const completedUserObj = {
            id: uid,
            email,
            name: finalName,
            fullName: finalName,
            school: finalSchool,
            schoolName: finalSchool,
            grade: finalGrade,
            kelas: finalGrade,
            dailyTarget: presetDailyTarget,
            avatarInitials: ini,
            avatarType,
            avatarUrl: hasGooglePhoto ? googleAvatarUrl : '',
            avatar_url: hasGooglePhoto ? googleAvatarUrl : '',
            avatarImage: hasGooglePhoto ? googleAvatarUrl : '',
            avatar_image: hasGooglePhoto ? googleAvatarUrl : '',
            avatarColor: defaultColor,
            avatarConfig: existingAvatarCfg,
            role: finalRole,
            nuptk: finalNuptk,
            nip: finalNip,
            verificationStatus: finalVerStatus,
            verification_status: finalVerStatus,
            verificationMethod: finalVerMethod,
            verification_method: finalVerMethod,
            teacherAsnType: finalAsnType,
            teacher_asn_type: finalAsnType,
            subjectFocus: savedRow.subject_focus || 'Ekonomi SMA',
            profileCompleted: true,
            profile_completed: true,
          };

          if (typeof EK.db.setSession === 'function') {
            EK.db.setSession({
              userId: uid,
              email,
              name: finalName,
              mode: 'cloud',
              accessToken: options.accessToken || '',
              profile: completedUserObj,
              user: completedUserObj,
              profileIncomplete: false,
            });
          }

          if (EK.store) {
            if (hasPriorProgress) {
              EK.store.hydrateFromSession(completedUserObj);
              if (typeof EK.store.hydrateFromCloud === 'function') {
                EK.store.hydrateFromCloud({
                  ...pulled,
                  profile: { ...(pulled.profile || {}), ...savedRow, grade: finalGrade, profile_completed: true },
                  userSyncState: ussObj ? { ...ussObj, grade: finalGrade } : null,
                });
              }
              if (typeof EK.store.updateProfile === 'function') {
                EK.store.updateProfile(completedUserObj);
              }
            } else if (typeof EK.store.initFreshAccount === 'function') {
              EK.store.initFreshAccount(completedUserObj, { skipCloudPush: true });
            } else if (typeof EK.store.hydrateFromSession === 'function') {
              EK.store.hydrateFromSession(completedUserObj);
            }
            const st = EK.store.get && EK.store.get();
            if (st && st.user) {
              st.user.profileCompleted = true;
              st.user.school = finalSchool;
              st.user.schoolName = finalSchool;
              st.user.role = finalRole;
              st.user.kelas = finalGrade;
              st.grade = finalGrade;
              if (typeof EK.store.setGrade === 'function') {
                EK.store.setGrade(finalGrade, { fromSettings: true, skipCloud: true });
              }
              EK.store.save(true);
            }
          }

          if (EK.onboarding && typeof EK.onboarding.syncActiveGrade === 'function' && finalRole === 'student') {
            EK.onboarding.syncActiveGrade(finalGrade, { skipCloud: true });
          }

          // Update user_sync_state so cross-platform sync carries the completed school & grade
          if (EK.db.sync && typeof EK.db.sync.pushNow === 'function' && EK.store) {
            await EK.db.sync.pushNow(EK.store.get(), { allowBeforeHydrate: true, force: true }).catch(() => {});
          }

          isSaving = false;
          close();
          if (typeof options.onCompleted === 'function') {
            await options.onCompleted({ profile: savedRow, user: completedUserObj });
          }
          finish({ completed: true, profile: savedRow, user: completedUserObj });
        } catch (err) {
          isSaving = false;
          submitBtn.disabled = false;
          signOutBtn.disabled = false;
          syncSubmitLabel();
          setFormAlert((err && err.message) || 'Terjadi kendala koneksi saat menyimpan profil. Silakan coba lagi.');
        }
      };

      roleBtns.forEach((btn) => {
        btn.addEventListener('click', () => setRole(btn.getAttribute('data-pog-role')));
      });
      gradeBtns.forEach((btn) => {
        btn.addEventListener('click', () => setGrade(btn.getAttribute('data-pog-grade')));
      });
      nameInp.addEventListener('input', onNameInput);
      nipInp.addEventListener('input', onNipInput);
      nuptkInp.addEventListener('input', onNuptkInput);
      schoolInp.addEventListener('focus', onSchoolFocus);
      schoolInp.addEventListener('input', onSchoolInput);
      schoolInp.addEventListener('blur', onSchoolBlur);
      schoolInp.addEventListener('keydown', onSchoolKeyDown);
      schoolListbox.addEventListener('mousedown', onListboxMouseDown);
      schoolClearBtn.addEventListener('mousedown', onClearSchoolMouseDown);
      document.addEventListener('mousedown', onDocMouseDown);
      signOutBtn.addEventListener('click', onSignOutClick);
      form.addEventListener('submit', onSubmit);

      const removeKeyGuard = installModalKeyGuard(root, {
        onEscape: (ev) => {
          if (listOpen) {
            ev.preventDefault();
            ev.stopPropagation();
            closeListbox();
            return true;
          }
          return false;
        },
      });

      setTimeout(() => {
        if (!prefillSchool && suggestedName.length >= 2) {
          schoolInp.focus();
        } else {
          nameInp.focus();
        }
      }, 60);

      activeCleanup = () => {
        removeKeyGuard();
        if (debounceTimer) clearTimeout(debounceTimer);
        document.removeEventListener('mousedown', onDocMouseDown);
      };
    });
  }

  EK.profileOnboardingGate = {
    showLoading,
    showError,
    open,
    close,
  };
})();
