// Authentication Page Controller (src/pages/auth-page.js)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  function replayAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    if (typeof el.addEventListener === 'function') {
      el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function evaluatePasswordStrength(pw) {
    const val = String(pw || '');
    if (!val) return { level: '', label: '', score: 0 };
    let score = 0;
    if (val.length >= 6) score += 1;
    if (val.length >= 10) score += 1;
    if (/[a-z]/.test(val) && /[A-Z]/.test(val)) score += 1;
    if (/\d/.test(val)) score += 1;
    if (/[^A-Za-z0-9]/.test(val)) score += 1;

    if (val.length < 6 || score <= 1) {
      return { level: 'weak', label: 'Lemah', score };
    }
    if (score <= 3) {
      return { level: 'medium', label: 'Sedang', score };
    }
    return { level: 'strong', label: 'Kuat', score };
  }

  function formatCountdown(sec) {
    const safe = Math.max(0, Number(sec) || 0);
    return `00:${String(safe).padStart(2, '0')}`;
  }

  function initAuthPage() {
    const params = new URLSearchParams(window.location.search || '');
    const modeQuery = (params.get('mode') || params.get('tab') || '').toLowerCase();
    const roleQuery = (params.get('role') || '').toLowerCase();
    const fromQuery = (params.get('from') || '').toLowerCase();
    const isDesktopApp = Boolean(window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop === true);
    const DESKTOP_ONBOARDING_DRAFT_KEY = 'ekopuncak_onboarding_draft';

    /* Tepat 2 state deterministik terpisah: authMode ('login'|'register') & authRole ('student'|'teacher') */
    let authMode = modeQuery === 'register' ? 'register' : 'login';
    let authRole = roleQuery === 'teacher' ? 'teacher' : 'student';

    let desktopOnboardingDraft = null;
    if (isDesktopApp) {
      try {
        const rawDraft = localStorage.getItem(DESKTOP_ONBOARDING_DRAFT_KEY);
        if (rawDraft) {
          const parsedDraft = JSON.parse(rawDraft);
          if (parsedDraft && typeof parsedDraft === 'object') {
            desktopOnboardingDraft = parsedDraft;
          }
        }
      } catch (e) {}
    }

    function buildDesktopOnboardingPrefs(grade, dailyTarget) {
      if (!isDesktopApp) return null;
      const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
      const xp = [100, 200, 300, 500].includes(Number(dailyTarget)) ? Number(dailyTarget) : 200;
      const derivedMinutes = xp === 100 ? 5 : xp === 300 ? 25 : xp === 500 ? 45 : 15;
      if (desktopOnboardingDraft) {
        const origXp = Number(desktopOnboardingDraft.dailyXpTarget || desktopOnboardingDraft.dailyTarget);
        return {
          ...desktopOnboardingDraft,
          grade: g,
          dailyXpTarget: xp,
          dailyTarget: xp,
          dailyMinutes: xp === origXp ? (Number(desktopOnboardingDraft.dailyMinutes) || derivedMinutes) : derivedMinutes,
          learningStyle: desktopOnboardingDraft.learningStyle || 'visual_video',
          learningStyleLabel: desktopOnboardingDraft.learningStyleLabel || 'Visual & Konsep Runtut',
          recommendedStrategy: desktopOnboardingDraft.recommendedStrategy || '',
          completedAt: desktopOnboardingDraft.completedAt || new Date().toISOString(),
        };
      }
      return {
        selectedTrack: `kelas${g}`,
        track: `kelas${g}`,
        grade: g,
        proficiencyLevel: 'kurva',
        learningGoals: [],
        dailyMinutes: derivedMinutes,
        dailyXpTarget: xp,
        dailyTarget: xp,
        learningStyle: 'visual_video',
        learningStyleLabel: 'Visual & Konsep Runtut',
        recommendedStrategy: '',
        completedAt: new Date().toISOString(),
      };
    }

    function clearDesktopOnboardingDraft() {
      if (!isDesktopApp) return;
      desktopOnboardingDraft = null;
      try { localStorage.removeItem(DESKTOP_ONBOARDING_DRAFT_KEY); } catch (e) {}
    }

    let isSubmitting = false;
    let isLaunching = false;
    let isVerifyingOtp = false;
    let otpMode = false;
    let otpCountdown = 60;
    let otpTimerId = null;
    let pendingOtpCtx = null;
    let unverifiedLoginEmail = '';

    const authCard = document.getElementById('authCard');
    const authTabs = document.getElementById('authTabs');
    const tabLoginBtn = document.getElementById('tabLoginBtn');
    const tabRegBtn = document.getElementById('tabRegBtn');
    const switchToRegLink = document.getElementById('switchToRegLink');
    const switchToTeacherRegLink = document.getElementById('switchToTeacherRegLink');
    const loginFooterStudentLink = document.getElementById('loginFooterStudentLink');
    const loginFooterTeacherLink = document.getElementById('loginFooterTeacherLink');
    const btnTeacherRegToLogin = document.getElementById('btnTeacherRegToLogin');
    const loginForm = document.getElementById('loginForm');
    const regForm = document.getElementById('regForm');
    const teacherRegForm = document.getElementById('teacherRegForm');
    const waveHand = document.getElementById('authWaveHand');

    /* Teacher Mode Switch & Elements */
    const teacherLoginBadge = document.getElementById('teacherLoginBadge');
    const loginWelcomeTitle = document.getElementById('loginWelcomeTitle');
    const loginWelcomeSub = document.getElementById('loginWelcomeSub');
    const loginIdentifierLabel = document.getElementById('loginIdentifierLabel');
    const btnSwitchTeacherLogin = document.getElementById('btnSwitchTeacherLogin');
    const btnSwitchStudentLogin = document.getElementById('btnSwitchStudentLogin');
    const btnSwitchTeacherReg = document.getElementById('btnSwitchTeacherReg');
    const btnSwitchStudentReg = document.getElementById('btnSwitchStudentReg');

    const tRegNameInp = document.getElementById('tRegName');
    const tRegSchoolInp = document.getElementById('tRegSchool');
    const tRegNipInp = document.getElementById('tRegNip');
    const tRegNipFeedback = document.getElementById('tRegNipFeedback');
    const tRegNuptkInp = document.getElementById('tRegNuptk');
    const tRegNuptkFeedback = document.getElementById('tRegNuptkFeedback');
    const tRegEmailInp = document.getElementById('tRegEmail');
    const tRegEmailBadge = document.getElementById('tRegEmailBadge');
    const tRegEmailFeedback = document.getElementById('tRegEmailFeedback');
    const tRegEmailHint = document.getElementById('tRegEmailHint');
    const tRegPasswordInp = document.getElementById('tRegPassword');
    const tRegConfirmInp = document.getElementById('tRegConfirmPassword');
    const tRegSubmitBtn = document.getElementById('tRegSubmitBtn');

    /* Login Elements & Unverified Banner */
    const loginEmailInp = document.getElementById('loginEmail');
    const loginPasswordInp = document.getElementById('loginPassword');
    const loginUnverifiedBox = document.getElementById('loginUnverifiedBox');
    const loginUnverifiedDesc = document.getElementById('loginUnverifiedDesc');
    const btnVerifyNowFromLogin = document.getElementById('btnVerifyNowFromLogin');

    /* Register Elements & Real-Time Validation Nodes */
    const regNameInp = document.getElementById('regName');
    const regSchoolInp = document.getElementById('regSchool');
    const regEmailInp = document.getElementById('regEmail');
    const regEmailFeedback = document.getElementById('regEmailFeedback');
    const regPasswordInp = document.getElementById('regPassword');
    const regPasswordFeedback = document.getElementById('regPasswordFeedback');
    const regPwStrengthWrap = document.getElementById('regPwStrengthWrap');
    const regPwStrengthFill = document.getElementById('regPwStrengthFill');
    const regPwStrengthLabel = document.getElementById('regPwStrengthLabel');
    const regConfirmInp = document.getElementById('regConfirmPassword');
    const regConfirmFeedback = document.getElementById('regConfirmFeedback');
    const regGradeInp = document.getElementById('regGrade');
    const regTargetInp = document.getElementById('regTarget');
    const regInitialsInp = document.getElementById('regInitials');
    const regAvatarTypeInp = document.getElementById('regAvatarType');
    const regAvatarEmojiInp = document.getElementById('regAvatarEmoji');
    const regAvatarColorInp = document.getElementById('regAvatarColor');
    const regAvatarLivePreview = document.getElementById('regAvatarLivePreview');
    const regAvatarModeSummary = document.getElementById('regAvatarModeSummary');
    const btnOpenSignupStudio = document.getElementById('btnOpenSignupAvatarStudio');
    const regPhotoUploadInp = document.getElementById('regPhotoUploadInp');
    const firstAvatarCircle = document.getElementById('firstAvatarCircle');

    /* 6-Digit OTP Verification Panel Elements */
    const otpVerifyPanel = document.getElementById('otpVerifyPanel');
    const otpTargetEmail = document.getElementById('otpTargetEmail');
    const btnOtpEditEmail = document.getElementById('btnOtpEditEmail');
    const otpInputsRow = document.getElementById('otpInputsRow');
    const otpBoxes = Array.from(document.querySelectorAll('.otp-box'));
    const otpErrorBox = document.getElementById('otpErrorBox');
    const otpSuccessBox = document.getElementById('otpSuccessBox');
    const btnVerifyOtpSubmit = document.getElementById('btnVerifyOtpSubmit');
    const otpTimerText = document.getElementById('otpTimerText');
    const otpCountdownClock = document.getElementById('otpCountdownClock');
    const btnResendOtp = document.getElementById('btnResendOtp');

    /* Elemen Khusus Desktop Native Mode */
    const desktopAuthBackBtn = document.getElementById('desktopAuthBackBtn');
    const desktopAuthHeaderSub = document.getElementById('desktopAuthHeaderSub');
    const desktopOnboardingBanner = document.getElementById('desktopOnboardingBanner');

    function syncDesktopAuthChrome() {
      if (!isDesktopApp) return;
      const rootEl = document.documentElement;
      rootEl.setAttribute('data-desktop-auth-mode', authMode);
      rootEl.setAttribute('data-desktop-auth-role', authRole);
      rootEl.setAttribute('data-desktop-otp', otpMode ? '1' : '0');
      if (desktopAuthHeaderSub) {
        desktopAuthHeaderSub.textContent = otpMode
          ? 'Verifikasi Keamanan Email (OTP 6 Digit)'
          : authMode === 'register'
            ? (authRole === 'teacher' ? 'Pendaftaran Akun Guru (NUPTK)' : 'Pendaftaran Pendaki Baru')
            : (authRole === 'teacher' ? 'Masuk Portal Guru' : 'Masuk Akun Pendaki');
      }
    }

    function renderDesktopOnboardingBanner() {
      if (!isDesktopApp || !desktopOnboardingBanner) return;
      if (!desktopOnboardingDraft) {
        desktopOnboardingBanner.hidden = true;
        desktopOnboardingBanner.textContent = '';
        return;
      }
      const g = Number(regGradeInp?.value || desktopOnboardingDraft.grade) || 11;
      const xp = Number(regTargetInp?.value || desktopOnboardingDraft.dailyXpTarget || desktopOnboardingDraft.dailyTarget) || 200;
      const mins = xp === 100 ? 5 : xp === 300 ? 25 : xp === 500 ? 45 : 15;
      const weeklyXpStr = String(xp * 7).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      const trackLbl = String(desktopOnboardingDraft.trackLabel || `Kelas ${g}`);

      desktopOnboardingBanner.textContent = '';
      const ico = document.createElement('span');
      ico.className = 'desktop-ob-ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.textContent = '✓';

      const body = document.createElement('div');
      body.className = 'desktop-ob-body';

      const title = document.createElement('div');
      title.className = 'desktop-ob-title';
      title.textContent = `Rute Siap: ${trackLbl} · ${xp} XP/hari`;
      body.appendChild(title);

      if (desktopOnboardingDraft.proficiencyLabel) {
        const meta1 = document.createElement('div');
        meta1.className = 'desktop-ob-meta';
        meta1.textContent = `Level: ${desktopOnboardingDraft.proficiencyLabel}`;
        body.appendChild(meta1);
      }

      if (desktopOnboardingDraft.learningStyleLabel) {
        const meta2 = document.createElement('div');
        meta2.className = 'desktop-ob-meta';
        meta2.textContent = `Gaya Belajar: ${desktopOnboardingDraft.learningStyleLabel}`;
        body.appendChild(meta2);
      }

      const sub = document.createElement('div');
      sub.className = 'desktop-ob-sub';
      const estWeeks = Number(desktopOnboardingDraft.estimatedWeeks) || 0;
      sub.textContent = `Ritme ${mins} mnt/hari (±${weeklyXpStr} XP/mgg${estWeeks ? ` · Estimasi ±${estWeeks} minggu` : ''}).`;
      body.appendChild(sub);

      if (Array.isArray(desktopOnboardingDraft.learningGoalLabels) && desktopOnboardingDraft.learningGoalLabels.length > 0) {
        const chips = document.createElement('div');
        chips.className = 'desktop-ob-chips';
        desktopOnboardingDraft.learningGoalLabels.forEach((lbl) => {
          const chip = document.createElement('span');
          chip.className = 'desktop-ob-chip';
          chip.textContent = String(lbl || '');
          chips.appendChild(chip);
        });
        body.appendChild(chips);
      }

      desktopOnboardingBanner.appendChild(ico);
      desktopOnboardingBanner.appendChild(body);
      desktopOnboardingBanner.hidden = false;
    }

    if (isDesktopApp && desktopAuthBackBtn) {
      desktopAuthBackBtn.addEventListener('click', () => {
        if (isLaunching || isVerifyingOtp) return;
        if (otpMode) {
          closeOtpPanel();
          return;
        }
        if (authMode === 'register' && (fromQuery === 'onboarding' || Boolean(desktopOnboardingDraft))) {
          window.location.href = authRole === 'teacher' ? '/onboarding.html?stage=7' : '/onboarding.html?stage=analysis';
          return;
        }
        window.location.href = '/welcome.html';
      });
    }

    let signupAvatarCfg = EK.avatarStudio
      ? EK.avatarStudio.normalizeAvatarConfig({ id: '', name: 'Nadia Putri', avatarInitials: 'NP' }, 'Nadia Putri', { isRegistration: true })
      : { type: 'initial', initials: 'NP', initialColor: 'linear-gradient(135deg, #10B981, #047857)', history: [] };

    function setFieldFeedback(inputEl, fbEl, status, message) {
      if (inputEl) {
        inputEl.classList.toggle('is-invalid', status === 'err');
        inputEl.classList.toggle('is-valid', status === 'ok');
      }
      if (fbEl) {
        fbEl.classList.toggle('is-err', status === 'err');
        fbEl.classList.toggle('is-ok', status === 'ok');
        fbEl.textContent = message || '';
      }
    }

    function shakeAndFocus(inputEl) {
      if (!inputEl) return;
      if (typeof inputEl.focus === 'function') inputEl.focus();
      const target = (typeof inputEl.closest === 'function' && inputEl.closest('.auth-field')) || inputEl;
      replayAnim(target, 'is-shaking');
      if (EK.audio && typeof EK.audio.wrong === 'function') EK.audio.wrong();
    }

    function hideUnverifiedBox() {
      unverifiedLoginEmail = '';
      if (loginUnverifiedBox) loginUnverifiedBox.hidden = true;
    }

    function launchSummitTransition(btn, userObj = null) {
      if (isLaunching) return;
      isLaunching = true;
      const resolvedUser = userObj || (EK.store && EK.store.get ? EK.store.get().user : null);
      const isTeacher = resolvedUser && resolvedUser.role === 'teacher';
      if (btn) {
        btn.disabled = false;
        btn.classList.add('auth-btn-launching');
        btn.innerHTML = isTeacher
          ? '<span class="auth-btn-spinner" aria-hidden="true"></span><span>🎓 Membuka Portal Guru EkoPuncak...</span>'
          : '<span class="auth-btn-spinner" aria-hidden="true"></span><span>⛰️ Menyiapkan Jalur Pendakianmu...</span>';
      }
      if (authCard) {
        authCard.classList.add('is-departing');
      }
      setTimeout(() => {
        window.location.href = isTeacher ? 'app.html#teacher-dashboard' : 'app.html#dashboard';
      }, 500);
    }

    function showEl(el, displayVal = '') {
      if (!el) return;
      el.hidden = false;
      el.style.display = displayVal;
    }

    function hideEl(el) {
      if (!el) return;
      el.hidden = true;
      el.style.display = 'none';
    }

    // Single Source of Truth untuk seluruh tampilan Auth Web berdasarkan:
    function renderAuthView(options = {}) {
      const isLogin = authMode === 'login';
      const isTeacher = authRole === 'teacher';

      otpMode = false;
      hideEl(otpVerifyPanel);
      if (authTabs) authTabs.style.display = '';

      if (authTabs) {
        if (options.instant) authTabs.classList.add('no-anim');
        authTabs.classList.toggle('is-register', !isLogin);
        if (options.instant) {
          void authTabs.offsetWidth;
          if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => authTabs.classList.remove('no-anim'));
          } else {
            authTabs.classList.remove('no-anim');
          }
        }
      }

      /* Sinkronisasi Tab Atas (Klik tab hanya mengubah authMode, TIDAK mereset authRole) */
      tabLoginBtn?.classList.toggle('active', isLogin);
      tabRegBtn?.classList.toggle('active', !isLogin);
      tabLoginBtn?.setAttribute('aria-selected', isLogin ? 'true' : 'false');
      tabRegBtn?.setAttribute('aria-selected', !isLogin ? 'true' : 'false');
      if (tabLoginBtn) tabLoginBtn.textContent = isTeacher ? 'Masuk Portal Guru' : 'Masuk Akun';
      if (tabRegBtn) tabRegBtn.textContent = isTeacher ? 'Daftar Akun Guru' : 'Daftar Pendaki Baru';

      /* Sinkronisasi Badge & Tombol Peran pada Form Login (EXACT 1 tombol tampil) */
      if (isTeacher) {
        showEl(teacherLoginBadge, 'inline-flex');
        hideEl(btnSwitchTeacherLogin);
        showEl(btnSwitchStudentLogin, 'inline-flex');
        hideEl(loginFooterStudentLink);
        showEl(loginFooterTeacherLink, 'inline');
      } else {
        hideEl(teacherLoginBadge);
        showEl(btnSwitchTeacherLogin, 'inline-flex');
        hideEl(btnSwitchStudentLogin);
        showEl(loginFooterStudentLink, 'inline');
        hideEl(loginFooterTeacherLink);
      }

      if (loginWelcomeTitle) {
        loginWelcomeTitle.innerHTML = isTeacher
          ? 'Masuk Portal Guru'
          : 'Selamat Datang Kembali! <span class="auth-wave-hand" id="authWaveHand" aria-hidden="true">👋</span>';
      }
      if (loginWelcomeSub) {
        loginWelcomeSub.textContent = isTeacher
          ? 'Gunakan Email, NUPTK (16 digit), atau NIP/NI PPPK (18 digit) untuk mengelola rombel, tugas HOTS, dan nilai siswa.'
          : 'Masuk untuk melanjutkan progres pendakian dan streak belajarmu.';
      }
      if (loginIdentifierLabel) {
        loginIdentifierLabel.textContent = isTeacher ? 'Email, NUPTK (16 digit), atau NIP (18 digit)' : 'Email Pendaki';
      }
      if (loginEmailInp) {
        loginEmailInp.type = isTeacher ? 'text' : 'email';
        loginEmailInp.placeholder = isTeacher
          ? 'guru@sekolah.sch.id, NUPTK 16 digit, atau NIP 18 digit'
          : 'nama@sekolah.sch.id';
      }
      const loginSubmitBtn = document.getElementById('loginSubmitBtn');
      if (loginSubmitBtn && !isSubmitting) {
        loginSubmitBtn.innerHTML = isTeacher
          ? '<i data-lucide="graduation-cap" class="ic-sm"></i> Masuk ke Portal Guru'
          : '<i data-lucide="log-in" class="ic-sm"></i> Masuk &amp; Lanjut Mendaki';
      }

      /* Tampilkan TEPAT 1 form sesuai (authMode, authRole) */
      if (isLogin) {
        showEl(loginForm, 'block');
        hideEl(regForm);
        hideEl(teacherRegForm);
        replayAnim(loginForm, 'is-entering');
        if (!isTeacher) replayAnim(document.getElementById('authWaveHand'), 'is-waving');
      } else {
        hideUnverifiedBox();
        hideEl(loginForm);
        if (isTeacher) {
          hideEl(regForm);
          showEl(teacherRegForm, 'block');
          replayAnim(teacherRegForm, 'is-entering');
        } else {
          hideEl(teacherRegForm);
          showEl(regForm, 'block');
          replayAnim(regForm, 'is-entering');
        }
      }

      /* Sinkronkan URL query secara halus tanpa reload agar deep-link konsisten */
      try {
        if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
          const nextParams = new URLSearchParams();
          if (isTeacher) nextParams.set('role', 'teacher');
          if (!isLogin) {
            nextParams.set('mode', 'register');
          } else if (isDesktopApp) {
            nextParams.set('mode', 'login');
          }
          if (isDesktopApp && fromQuery === 'onboarding' && !isLogin) {
            nextParams.set('from', 'onboarding');
          }
          const qs = nextParams.toString();
          history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
        }
      } catch (e) {}

      syncDesktopAuthChrome();
      u.icons(authCard);
    }

    function setTab(mode, options = {}) {
      authMode = mode === 'register' ? 'register' : 'login';
      if (options.role === 'teacher' || options.role === 'student') {
        authRole = options.role;
      }
      renderAuthView(options);
    }

    function setRole(role, options = {}) {
      authRole = role === 'teacher' ? 'teacher' : 'student';
      if (options.mode === 'login' || options.mode === 'register') {
        authMode = options.mode;
      }
      renderAuthView(options);
    }

    /* Klik Tab Atas HANYA ubah authMode — TIDAK PERNAH mereset authRole! */
    tabLoginBtn?.addEventListener('click', () => {
      if (!isLaunching && authMode !== 'login') setTab('login');
    });
    tabRegBtn?.addEventListener('click', () => {
      if (!isLaunching && authMode !== 'register') setTab('register');
    });

    /* Tautan Footer Login: Siswa -> Daftar Siswa; Guru -> Daftar Guru (NUPTK) */
    switchToRegLink?.addEventListener('click', () => {
      if (!isLaunching) setTab('register', { role: 'student' });
    });
    switchToTeacherRegLink?.addEventListener('click', () => {
      if (!isLaunching) setTab('register', { role: 'teacher' });
    });

    /* Tombol Ganti Peran di Bawah Form Login & Form Daftar */
    btnSwitchTeacherLogin?.addEventListener('click', () => {
      if (!isLaunching) setRole('teacher', { mode: 'login' });
    });
    btnSwitchStudentLogin?.addEventListener('click', () => {
      if (!isLaunching) setRole('student', { mode: 'login' });
    });
    btnSwitchTeacherReg?.addEventListener('click', () => {
      if (!isLaunching) setRole('teacher', { mode: 'register' });
    });
    btnSwitchStudentReg?.addEventListener('click', () => {
      if (!isLaunching) setRole('student', { mode: 'register' });
    });
    btnTeacherRegToLogin?.addEventListener('click', () => {
      if (!isLaunching) setRole('teacher', { mode: 'login' });
    });
    loginEmailInp?.addEventListener('input', hideUnverifiedBox);

    /* 1. Attach Searchable Autocomplete Seluruh SMA / MA Indonesia (Siswa & Guru) */
    if (regSchoolInp && EK.schools && typeof EK.schools.attachCombobox === 'function') {
      EK.schools.attachCombobox(regSchoolInp, { popularLimit: 50, limit: 60, debounceMs: 100 });
    }
    if (tRegSchoolInp && EK.schools && typeof EK.schools.attachCombobox === 'function') {
      EK.schools.attachCombobox(tRegSchoolInp, { popularLimit: 50, limit: 60, debounceMs: 100 });
    }

    /* Live NIP BKN (18 digit), NUPTK anti-ngasal (16 digit) & deteksi email belajar.id */
    tRegNipInp?.addEventListener('input', () => {
      const ts = EK.teacherService;
      if (!ts) return;
      const formatted = ts.formatNip ? ts.formatNip(tRegNipInp.value) : tRegNipInp.value.replace(/\D/g, '').slice(0, 18);
      tRegNipInp.value = formatted;
      const clean = ts.cleanNip ? ts.cleanNip(formatted) : formatted.replace(/\D/g, '');
      if (!clean) {
        setFieldFeedback(tRegNipInp, tRegNipFeedback, '', '');
      } else if (clean.length < 18) {
        setFieldFeedback(tRegNipInp, tRegNipFeedback, 'err', `✕ NIP / NI PPPK harus 18 digit angka (${clean.length}/18 digit)`);
      } else {
        const res = ts.validateNip ? ts.validateNip(clean) : { ok: true, summary: '✓ Format NIP / NI PPPK 18 digit valid' };
        if (res.ok) {
          setFieldFeedback(tRegNipInp, tRegNipFeedback, 'ok', res.summary || res.badge || '✓ NIP Valid');
        } else {
          setFieldFeedback(tRegNipInp, tRegNipFeedback, 'err', `✕ ${res.error}`);
        }
      }
    });
    tRegNuptkInp?.addEventListener('input', () => {
      const ts = EK.teacherService;
      if (!ts) return;
      const formatted = ts.formatNuptk(tRegNuptkInp.value);
      tRegNuptkInp.value = formatted;
      const clean = ts.cleanNuptk(formatted);
      if (!clean) {
        setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, '', '');
      } else if (clean.length < 16) {
        setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, 'err', `✕ NUPTK harus 16 digit angka (${clean.length}/16 digit)`);
      } else {
        const res = ts.validateNuptk ? ts.validateNuptk(clean) : { ok: true, badge: '✓ Format NUPTK Valid' };
        if (res.ok) {
          setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, 'ok', res.badge || '✓ Format NUPTK Valid');
        } else {
          setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, 'err', `✕ ${res.error}`);
        }
      }
    });
    const syncTeacherEmailUI = () => {
      const ts = EK.teacherService;
      const val = (tRegEmailInp?.value || '').trim();
      const cls = ts && typeof ts.classifyTeacherEmail === 'function'
        ? ts.classifyTeacherEmail(val)
        : { ok: isValidEmail(val), empty: !val, isOfficialTeacherEmail: false, isStudentBelajarId: false };

      if (!val) {
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, '', '');
        hideEl(tRegEmailBadge);
        if (tRegEmailHint) {
          showEl(tRegEmailHint, '');
          tRegEmailHint.innerHTML = 'Gunakan email <code>@guru.*.belajar.id</code> untuk verifikasi otomatis, atau daftar dengan email aktif Anda.';
        }
        if (tRegSubmitBtn) tRegSubmitBtn.disabled = false;
        return cls;
      }

      if (cls.isStudentBelajarId) {
        hideEl(tRegEmailBadge);
        hideEl(tRegEmailHint);
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, 'err', `✕ ${cls.error}`);
        if (tRegSubmitBtn) tRegSubmitBtn.disabled = true;
        return cls;
      }

      if (tRegSubmitBtn) tRegSubmitBtn.disabled = false;

      if (cls.isOfficialTeacherEmail) {
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, '', '');
        if (tRegEmailBadge) {
          tRegEmailBadge.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;font-size:12px;font-weight:800">${u.esc(cls.badge)}</span>`;
          showEl(tRegEmailBadge, 'block');
        }
        hideEl(tRegEmailHint);
        return cls;
      }

      hideEl(tRegEmailBadge);
      if (!cls.ok) {
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, 'err', `✕ ${cls.error || 'Format email belum valid'}`);
      } else {
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, 'ok', '✓ Format email valid');
      }
      if (tRegEmailHint) {
        showEl(tRegEmailHint, '');
        tRegEmailHint.innerHTML = 'Gunakan email <code>@guru.*.belajar.id</code> untuk verifikasi otomatis, atau daftar dengan email aktif Anda.';
      }
      return cls;
    };
    tRegEmailInp?.addEventListener('input', syncTeacherEmailUI);

    // 2. Show / Hide Password Toggle (Independen di Login, Password, & Konfirmasi Password)
    document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-pw');
        const pwInput = targetId ? document.getElementById(targetId) : null;
        if (!pwInput) return;
        const isHidden = pwInput.type === 'password';
        pwInput.type = isHidden ? 'text' : 'password';
        btn.classList.toggle('is-showing', isHidden);
        btn.textContent = isHidden ? '🙈' : '👁️';
      });
    });

    /* 2B. Real-Time Validation: Email Format, Password Strength (Min. 6), & Confirm Password Match */
    function validateEmailField(forceShowEmpty = false) {
      const val = (regEmailInp?.value || '').trim();
      if (!val) {
        if (forceShowEmpty) {
          setFieldFeedback(regEmailInp, regEmailFeedback, 'err', '✕ Masukkan alamat email aktifmu.');
          return false;
        }
        setFieldFeedback(regEmailInp, regEmailFeedback, '', '');
        return false;
      }
      if (!isValidEmail(val)) {
        setFieldFeedback(regEmailInp, regEmailFeedback, 'err', '✕ Format email belum valid (contoh: nama@sekolah.sch.id)');
        return false;
      }
      setFieldFeedback(regEmailInp, regEmailFeedback, 'ok', '✓ Format email valid');
      return true;
    }

    function updatePasswordStrengthUI(pw) {
      const st = evaluatePasswordStrength(pw);
      if (regPwStrengthWrap) {
        regPwStrengthWrap.hidden = !pw;
      }
      if (regPwStrengthFill) {
        regPwStrengthFill.className = st.level ? `pw-strength-fill is-${st.level}` : 'pw-strength-fill';
      }
      if (regPwStrengthLabel) {
        regPwStrengthLabel.className = st.level ? `pw-strength-label is-${st.level}` : 'pw-strength-label';
        regPwStrengthLabel.textContent = st.label || '';
      }
    }

    function validatePasswordField(forceShowEmpty = false) {
      const val = regPasswordInp?.value || '';
      updatePasswordStrengthUI(val);
      if (!val) {
        if (forceShowEmpty) {
          setFieldFeedback(regPasswordInp, regPasswordFeedback, 'err', '✕ Password minimal 6 karakter.');
          return false;
        }
        setFieldFeedback(regPasswordInp, regPasswordFeedback, '', '');
        return false;
      }
      if (val.length < 6) {
        setFieldFeedback(regPasswordInp, regPasswordFeedback, 'err', '✕ Password minimal 6 karakter.');
        return false;
      }
      setFieldFeedback(regPasswordInp, regPasswordFeedback, 'ok', '');
      return true;
    }

    function validateConfirmField(forceShowEmpty = false) {
      const pw = regPasswordInp?.value || '';
      const confirmVal = regConfirmInp?.value || '';
      if (!confirmVal) {
        if (forceShowEmpty) {
          setFieldFeedback(regConfirmInp, regConfirmFeedback, 'err', '✕ Password belum cocok');
          return false;
        }
        setFieldFeedback(regConfirmInp, regConfirmFeedback, '', '');
        return false;
      }
      if (confirmVal !== pw) {
        setFieldFeedback(regConfirmInp, regConfirmFeedback, 'err', '✕ Password belum cocok');
        return false;
      }
      if (pw.length < 6) {
        setFieldFeedback(regConfirmInp, regConfirmFeedback, 'err', '✕ Password minimal 6 karakter.');
        return false;
      }
      setFieldFeedback(regConfirmInp, regConfirmFeedback, 'ok', '✓ Password cocok');
      return true;
    }

    regEmailInp?.addEventListener('input', () => validateEmailField(false));
    regEmailInp?.addEventListener('blur', () => {
      if ((regEmailInp?.value || '').trim()) validateEmailField(false);
    });
    regPasswordInp?.addEventListener('input', () => {
      validatePasswordField(false);
      if (regConfirmInp?.value) validateConfirmField(false);
    });
    regConfirmInp?.addEventListener('input', () => validateConfirmField(false));

    /* 3. Interactive Grade Cards (Kelas 10 / 11 / 12) with Spring Pop */
    function selectGradeCard(gradeVal, animate = true) {
      const safe = ['10', '11', '12'].includes(String(gradeVal)) ? String(gradeVal) : '11';
      if (regGradeInp) regGradeInp.value = safe;
      let matchedCard = null;
      document.querySelectorAll('[data-grade-card]').forEach((c) => {
        const active = c.getAttribute('data-grade-card') === safe;
        c.classList.toggle('active', active);
        c.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) matchedCard = c;
      });
      if (animate && matchedCard) replayAnim(matchedCard, 'is-popping');
      if (isDesktopApp) renderDesktopOnboardingBanner();
    }

    document.querySelectorAll('[data-grade-card]').forEach((card) => {
      card.addEventListener('click', () => {
        selectGradeCard(card.getAttribute('data-grade-card') || '11', true);
      });
    });

    /* 4. Interactive Daily Target Pills (100 / 200 / 300 / 500 XP) with Spring Bounce */
    function selectTargetPill(targetVal, animate = true) {
      const safe = ['100', '200', '300', '500'].includes(String(targetVal)) ? String(targetVal) : '200';
      if (regTargetInp) regTargetInp.value = safe;
      let matchedPill = null;
      document.querySelectorAll('[data-target-pill]').forEach((p) => {
        const active = p.getAttribute('data-target-pill') === safe;
        p.classList.toggle('active', active);
        p.setAttribute('aria-pressed', active ? 'true' : 'false');
        if (active) matchedPill = p;
      });
      if (animate && matchedPill) replayAnim(matchedPill, 'is-popping');
      if (isDesktopApp) renderDesktopOnboardingBanner();
    }

    document.querySelectorAll('[data-target-pill]').forEach((pill) => {
      pill.addEventListener('click', () => {
        selectTargetPill(pill.getAttribute('data-target-pill') || '200', true);
      });
    });

    /* Pra-isi pilihan Kelas & Target Harian dari hasil Onboarding Desktop */
    if (isDesktopApp && desktopOnboardingDraft) {
      if (desktopOnboardingDraft.grade) {
        selectGradeCard(desktopOnboardingDraft.grade, false);
      }
      const draftXp = Number(desktopOnboardingDraft.dailyXpTarget || desktopOnboardingDraft.dailyTarget);
      if (draftXp) {
        selectTargetPill(draftXp, false);
      }
      renderDesktopOnboardingBanner();
    }

    /* 5. Studio Avatar Pendaki (3 Mode: Inisial, Studio Karakter/Ikon, & Upload Foto) saat Pendaftaran */
    const syncSignupAvatarPreview = () => {
      const nm = regNameInp?.value.trim() || 'NP';
      if (regAvatarTypeInp) regAvatarTypeInp.value = signupAvatarCfg.type || 'initial';
      if (regInitialsInp) regInitialsInp.value = signupAvatarCfg.initials || 'NP';
      if (regAvatarColorInp) regAvatarColorInp.value = signupAvatarCfg.initialColor || 'linear-gradient(135deg, #10B981, #047857)';

      if (regAvatarLivePreview && typeof window.renderUserAvatar === 'function') {
        regAvatarLivePreview.innerHTML = window.renderUserAvatar({
          name: nm,
          avatarType: signupAvatarCfg.type,
          avatarInitials: signupAvatarCfg.initials,
          avatarColor: signupAvatarCfg.initialColor,
          avatarImage: signupAvatarCfg.uploadDataUrl || '',
          avatarConfig: signupAvatarCfg,
        }, 52);
      }
      if (regAvatarModeSummary) {
        const modeTxt = signupAvatarCfg.type === 'upload'
          ? 'Mode 3: Foto Profil Sendiri'
          : signupAvatarCfg.type === 'builder'
            ? 'Mode 2: Karakter Modular Studio'
            : `Mode 1: Inisial (${signupAvatarCfg.initials || 'NP'})`;
        regAvatarModeSummary.textContent = modeTxt;
      }
      document.querySelectorAll('[data-reg-av-mode]').forEach((b) => {
        const m = b.getAttribute('data-reg-av-mode');
        const active = (m === 'initial' && signupAvatarCfg.type === 'initial')
          || (m === 'studio' && signupAvatarCfg.type === 'builder')
          || (m === 'upload' && signupAvatarCfg.type === 'upload');
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('btn-secondary', !active);
      });
    };

    const openSignupStudio = (initialMode = 'studio') => {
      if (!(EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function')) return;
      const curName = regNameInp?.value.trim() || 'Pendaki Baru';
      EK.avatarStudio.openModal({
        isRegistration: true,
        user: { id: '', name: curName, xp: 0, avatarType: signupAvatarCfg.type, avatarInitials: signupAvatarCfg.initials, avatarColor: signupAvatarCfg.initialColor, avatarImage: signupAvatarCfg.uploadDataUrl, avatarConfig: { ...signupAvatarCfg, history: [] } },
        initialMode,
        getName: () => regNameInp?.value.trim() || 'Pendaki Baru',
        onSave: (payload) => {
          signupAvatarCfg = payload.avatarConfig || EK.avatarStudio.normalizeAvatarConfig({ ...payload, id: '', name: curName }, curName, { isRegistration: true });
          signupAvatarCfg.history = [];
          syncSignupAvatarPreview();
        },
      });
    };

    btnOpenSignupStudio?.addEventListener('click', () => openSignupStudio('studio'));

    document.querySelectorAll('[data-reg-av-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-reg-av-mode');
        if (mode === 'studio') {
          openSignupStudio('studio');
        } else if (mode === 'upload') {
          if (regPhotoUploadInp) regPhotoUploadInp.click();
          else openSignupStudio('upload');
        } else {
          signupAvatarCfg.type = 'initial';
          syncSignupAvatarPreview();
        }
      });
    });

    regPhotoUploadInp?.addEventListener('change', async () => {
      const f = regPhotoUploadInp.files && regPhotoUploadInp.files[0];
      if (!f || !(EK.avatarStudio && typeof EK.avatarStudio.cropAndCompressImage === 'function')) return;
      try {
        const res = await EK.avatarStudio.cropAndCompressImage(f, { size: 200 });
        signupAvatarCfg.type = 'upload';
        signupAvatarCfg.uploadDataUrl = res.dataUrl;
        syncSignupAvatarPreview();
        u.toast('Foto profil siap digunakan!', { type: 'success' });
      } catch (err) {
        u.toast('Gagal mengunggah foto', { type: 'error', sub: err.message });
      }
    });

    const selectAvatarCircle = (btn, shouldBounce = true) => {
      if (!btn) return;
      document.querySelectorAll('[data-auth-ini]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const iniVal = (btn.dataset.authIni || 'NP').toUpperCase();
      const colVal = btn.dataset.avatarColor || 'linear-gradient(135deg, #10B981, #047857)';
      signupAvatarCfg.type = 'initial';
      signupAvatarCfg.initials = iniVal;
      signupAvatarCfg.initialColor = colVal;
      syncSignupAvatarPreview();
      if (shouldBounce) {
        replayAnim(btn, 'is-bouncing');
      }
    };

    document.querySelectorAll('[data-auth-ini]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (regInitialsInp && btn !== firstAvatarCircle) {
          regInitialsInp.dataset.manualPick = '1';
        } else if (regInitialsInp) {
          delete regInitialsInp.dataset.manualPick;
        }
        selectAvatarCircle(btn, true);
      });
    });

    regNameInp?.addEventListener('input', () => {
      const rawName = regNameInp.value.trim();
      const computed = (u.initials(rawName || 'NP') || 'NP').slice(0, 2).toUpperCase();
      const prevInitials = firstAvatarCircle?.textContent?.trim() || 'NP';
      const changed = computed !== prevInitials;

      if (firstAvatarCircle) {
        firstAvatarCircle.textContent = computed;
        firstAvatarCircle.dataset.authIni = computed;
      }
      if (!regInitialsInp?.dataset.manualPick) {
        signupAvatarCfg.initials = computed;
        if (firstAvatarCircle && signupAvatarCfg.type === 'initial') {
          selectAvatarCircle(firstAvatarCircle, changed);
        } else {
          syncSignupAvatarPreview();
        }
      } else if (changed && firstAvatarCircle) {
        replayAnim(firstAvatarCircle, 'is-bouncing');
      }
    });
    syncSignupAvatarPreview();

    // 6. 6-Digit Email OTP Verification Controller (In-Place Smooth Screen)
    function getOtpCode() {
      return otpBoxes.map((b) => String(b.value || '').replace(/\D/g, '').slice(0, 1)).join('');
    }

    function clearOtpError() {
      if (otpErrorBox) {
        otpErrorBox.hidden = true;
        otpErrorBox.textContent = '';
      }
      otpBoxes.forEach((b) => b.classList.remove('is-error'));
    }

    function showOtpError(msg) {
      if (otpErrorBox) {
        otpErrorBox.textContent = msg || 'Kode OTP tidak valid. Periksa kembali 6 digit kode di emailmu.';
        otpErrorBox.hidden = false;
      }
      otpBoxes.forEach((b) => b.classList.add('is-error'));
      replayAnim(otpInputsRow, 'is-shaking');
      if (EK.audio && typeof EK.audio.wrong === 'function') EK.audio.wrong();
    }

    function syncOtpUiState() {
      const code = getOtpCode();
      otpBoxes.forEach((b) => {
        b.classList.toggle('is-filled', Boolean(b.value));
      });
      if (btnVerifyOtpSubmit) {
        btnVerifyOtpSubmit.disabled = code.length !== 6 || isVerifyingOtp || isLaunching;
      }
    }

    function stopOtpCountdown() {
      if (otpTimerId) {
        clearInterval(otpTimerId);
        otpTimerId = null;
      }
    }

    const PENDING_OTP_SS_KEY = 'ekopuncak_pending_otp_signup_v1';

    function savePendingOtpSession(ctx) {
      try {
        if (typeof sessionStorage === 'undefined') return;
        const safe = {
          email: ctx.email,
          fromTab: ctx.fromTab,
          role: ctx.role || authRole,
          pendingProfile: ctx.pendingProfile || null,
          onboardingPrefs: ctx.onboardingPrefs || null,
          savedAt: Date.now(),
        };
        sessionStorage.setItem(PENDING_OTP_SS_KEY, JSON.stringify(safe));
      } catch (e) {}
    }

    function readPendingOtpSession(email) {
      try {
        if (typeof sessionStorage === 'undefined') return null;
        const raw = sessionStorage.getItem(PENDING_OTP_SS_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.email) return null;
        if (email && String(parsed.email).toLowerCase() !== String(email).toLowerCase()) return null;
        return parsed;
      } catch (e) {
        return null;
      }
    }

    function clearPendingOtpSession() {
      try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(PENDING_OTP_SS_KEY);
      } catch (e) {}
    }

    function renderCountdownUi() {
      if (otpCountdown > 0) {
        if (otpTimerText) otpTimerText.hidden = false;
        if (otpCountdownClock) otpCountdownClock.textContent = `${otpCountdown} dtk`;
        if (btnResendOtp) {
          btnResendOtp.hidden = true;
          btnResendOtp.disabled = true;
        }
      } else {
        if (otpTimerText) otpTimerText.hidden = true;
        if (btnResendOtp) {
          btnResendOtp.hidden = false;
          btnResendOtp.disabled = false;
          btnResendOtp.textContent = 'Kirim Ulang Kode';
        }
      }
    }

    function startOtpCountdown(seconds = 60) {
      stopOtpCountdown();
      otpCountdown = Math.max(0, Number(seconds) || 0);
      renderCountdownUi();
      if (otpCountdown <= 0) return;
      otpTimerId = setInterval(() => {
        otpCountdown = Math.max(0, otpCountdown - 1);
        renderCountdownUi();
        if (otpCountdown <= 0) stopOtpCountdown();
      }, 1000);
    }

    function resetOtpBoxes() {
      otpBoxes.forEach((b) => {
        b.value = '';
        b.classList.remove('is-filled', 'is-error');
      });
      syncOtpUiState();
    }

    function openOtpPanel(ctx = {}) {
      if (!ctx.email) return;
      otpMode = true;
      const cleanEmail = String(ctx.email).trim().toLowerCase();
      const restored = ctx.pendingProfile ? null : readPendingOtpSession(cleanEmail);
      const resolvedProfile = ctx.pendingProfile || (restored && restored.pendingProfile) || null;
      const resolvedRole = (resolvedProfile && resolvedProfile.role) || ctx.role || (restored && restored.role) || authRole;

      pendingOtpCtx = {
        email: cleanEmail,
        password: ctx.password || '',
        pendingProfile: resolvedProfile,
        onboardingPrefs: ctx.onboardingPrefs || (restored && restored.onboardingPrefs) || null,
        fromTab: ctx.fromTab === 'login' ? 'login' : 'register',
        role: resolvedRole,
      };
      savePendingOtpSession(pendingOtpCtx);

      if (authTabs) authTabs.style.display = 'none';
      hideEl(loginForm);
      hideEl(regForm);
      hideEl(teacherRegForm);
      hideUnverifiedBox();

      if (otpTargetEmail) otpTargetEmail.textContent = pendingOtpCtx.email;
      if (btnOtpEditEmail) {
        btnOtpEditEmail.textContent = pendingOtpCtx.fromTab === 'login'
          ? '← Kembali ke halaman Masuk Akun'
          : 'Salah alamat email? Ubah data';
      }
      if (otpSuccessBox) otpSuccessBox.hidden = true;
      clearOtpError();
      resetOtpBoxes();
      if (btnVerifyOtpSubmit) {
        btnVerifyOtpSubmit.classList.remove('auth-btn-launching');
        btnVerifyOtpSubmit.innerHTML = '✓ Verifikasi &amp; Masuk';
        btnVerifyOtpSubmit.disabled = true;
      }

      if (otpVerifyPanel) {
        showEl(otpVerifyPanel, 'block');
        replayAnim(otpVerifyPanel, 'is-entering');
        u.icons(otpVerifyPanel);
      }

      syncDesktopAuthChrome();
      startOtpCountdown(60);
      if (otpBoxes[0] && typeof otpBoxes[0].focus === 'function') {
        otpBoxes[0].focus();
      }
    }

    function closeOtpPanel(returnTab) {
      stopOtpCountdown();
      const targetTab = returnTab || pendingOtpCtx?.fromTab || 'register';
      const targetRole = pendingOtpCtx?.role || authRole;
      setTab(targetTab, { role: targetRole });
      if (targetTab === 'register') {
        const focusTarget = targetRole === 'teacher' ? tRegEmailInp : regEmailInp;
        if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
      }
    }

    async function submitOtpVerification() {
      if (!otpMode || !pendingOtpCtx || isVerifyingOtp || isLaunching) return;
      const code = getOtpCode();
      if (code.length !== 6) {
        showOtpError('Masukkan 6 digit kode verifikasi yang dikirim ke email Anda.');
        return;
      }

      clearOtpError();
      isVerifyingOtp = true;
      if (btnVerifyOtpSubmit) {
        btnVerifyOtpSubmit.disabled = true;
        btnVerifyOtpSubmit.classList.add('auth-btn-launching');
        btnVerifyOtpSubmit.innerHTML = '<span class="auth-btn-spinner" aria-hidden="true"></span><span>Memverifikasi Kode OTP...</span>';
      }

      const res = await EK.db.auth.verifyOtp({
        email: pendingOtpCtx.email,
        token: code,
        pendingProfile: pendingOtpCtx.pendingProfile,
        password: pendingOtpCtx.password,
        onboardingPrefs: pendingOtpCtx.onboardingPrefs,
      });

      isVerifyingOtp = false;

      if (!res.ok) {
        if (btnVerifyOtpSubmit) {
          btnVerifyOtpSubmit.classList.remove('auth-btn-launching');
          btnVerifyOtpSubmit.innerHTML = '✓ Verifikasi &amp; Masuk';
        }
        syncOtpUiState();
        showOtpError(res.error || 'Kode OTP tidak cocok atau sudah kedaluwarsa. Periksa kembali atau klik Kirim Ulang Kode.');
        return;
      }

      stopOtpCountdown();
      clearOtpError();
      clearPendingOtpSession();

      const verifiedUser = res.user || {};
      const isTeacher = verifiedUser.role === 'teacher';

      /* TEPAT SETELAH verifyOtp() berhasil & session aktif -> upsert lengkap ke public.profiles (aman RLS) */
      if (EK.store && verifiedUser.id) {
        const avCfg = verifiedUser.avatarConfig || (isTeacher ? {
          version: 3,
          type: 'initial',
          initials: verifiedUser.avatarInitials || (EK.teacherAvatar ? EK.teacherAvatar.extractTeacherInitials(verifiedUser.name, 'GR') : 'GR'),
          initialColor: verifiedUser.avatarColor || '#059669',
          initialFont: 'display',
        } : signupAvatarCfg);
        const freshPayload = {
          ...verifiedUser,
          avatarType: verifiedUser.avatarType || avCfg?.type || 'initial',
          avatarImage: verifiedUser.avatarImage || (avCfg?.type === 'upload' ? (avCfg.uploadDataUrl || '') : ''),
          avatarEmoji: verifiedUser.avatarEmoji || regAvatarEmojiInp?.value || '🧗',
          avatarColor: verifiedUser.avatarColor || avCfg?.initialColor || (isTeacher ? '#059669' : 'linear-gradient(135deg, #10B981, #047857)'),
          avatarInitials: verifiedUser.avatarInitials || avCfg?.initials || u.initials(verifiedUser.name || (isTeacher ? 'GR' : 'PB')),
          avatarConfig: avCfg,
          onboarding: isTeacher ? null : (pendingOtpCtx.onboardingPrefs || null),
        };

        if (typeof EK.store.initFreshAccount === 'function') {
          EK.store.initFreshAccount(freshPayload);
          if (isTeacher && EK.teacherService && typeof EK.teacherService.updateTeacherProfile === 'function') {
            const upRes = await EK.teacherService.updateTeacherProfile(verifiedUser.id, {
              email: verifiedUser.email || pendingOtpCtx.email,
              full_name: verifiedUser.name,
              school: verifiedUser.school || verifiedUser.schoolName || '',
              grade: verifiedUser.grade || 11,
              nuptk: verifiedUser.nuptk || null,
              nip: verifiedUser.nip || null,
              verification_status: verifiedUser.verificationStatus === 'verified' ? 'verified' : 'pending',
              verification_method: verifiedUser.verificationMethod || null,
              teacher_asn_type: verifiedUser.teacherAsnType || null,
              avatar_config: avCfg,
              avatar_url: verifiedUser.avatarUrl || '',
              subject_focus: verifiedUser.subjectFocus || 'Ekonomi SMA',
            }).catch((err) => {
              console.error('[EkoPuncak OTP] Gagal upsert profil guru pasca-OTP:', err);
              return { ok: false, cloud: false, error: err };
            });
            if (upRes && !upRes.cloud) {
              console.error('[EkoPuncak OTP] Profil guru gagal tersimpan ke Supabase public.profiles:', upRes.error || 'unknown');
            }
          } else if (pendingOtpCtx.fromTab === 'login' && EK.db.sync && typeof EK.db.sync.pullUser === 'function') {
            try {
              const pulled = await EK.db.sync.pullUser(verifiedUser.id, verifiedUser.email || pendingOtpCtx.email);
              if (pulled && pulled.profile && typeof EK.store.hydrateFromCloud === 'function') {
                EK.store.hydrateFromCloud(pulled);
              }
              const profIncomplete = !pulled || !pulled.profile || !String(pulled.profile.school || '').trim() || !String(pulled.profile.full_name || '').trim();
              if (profIncomplete && typeof EK.db.sync.pushNow === 'function') {
                const pushRes = await EK.db.sync.pushNow(EK.store.get());
                if (pushRes && !pushRes.ok) {
                  console.error('[EkoPuncak OTP] Auto-sync profil siswa ke public.profiles gagal:', pushRes);
                }
              }
            } catch (e) {
              console.error('[EkoPuncak OTP] Gagal menyinkronkan profil pasca-verifikasi login:', e);
            }
          } else if (EK.db.sync && typeof EK.db.sync.pushNow === 'function') {
            try {
              const pushRes = await EK.db.sync.pushNow(EK.store.get());
              if (pushRes && !pushRes.ok) {
                console.error('[EkoPuncak OTP] Gagal upsert profil siswa pasca-OTP:', pushRes);
              }
            } catch (e) {
              console.error('[EkoPuncak OTP] Exception upsert profil siswa pasca-OTP:', e);
            }
          }
        } else if (typeof EK.store.hydrateFromSession === 'function') {
          EK.store.hydrateFromSession(freshPayload);
        }
      }

      if (otpSuccessBox) {
        otpSuccessBox.textContent = isTeacher
          ? '🎉 Email Terverifikasi! Membuka Portal Guru EkoPuncak...'
          : '🎉 Email Terverifikasi! Menyiapkan Ekspedisimu...';
        otpSuccessBox.hidden = false;
      }
      if (btnVerifyOtpSubmit) {
        btnVerifyOtpSubmit.classList.remove('auth-btn-launching');
        btnVerifyOtpSubmit.disabled = true;
        btnVerifyOtpSubmit.innerHTML = '🎉 Email Terverifikasi!';
      }

      if (EK.audio && typeof EK.audio.summit === 'function') EK.audio.summit();
      if (u && typeof u.confetti === 'function') u.confetti();
      u.toast('🎉 Email Terverifikasi!', {
        type: 'success',
        sub: isTeacher
          ? 'Membuka Portal Guru EkoPuncak...'
          : 'Menyiapkan Ekspedisimu menuju puncak EkoPuncak...',
      });

      setTimeout(() => {
        clearDesktopOnboardingDraft();
        launchSummitTransition(btnVerifyOtpSubmit, verifiedUser);
      }, 500);
    }

    function applyPastedDigits(rawText, startIdx = 0) {
      const digits = String(rawText || '').replace(/\D/g, '').slice(0, 6);
      if (!digits) return;
      clearOtpError();
      const baseIdx = digits.length >= 6 ? 0 : startIdx;
      for (let i = 0; i < digits.length && baseIdx + i < otpBoxes.length; i++) {
        otpBoxes[baseIdx + i].value = digits[i];
      }
      const focusIdx = Math.min(baseIdx + digits.length, otpBoxes.length - 1);
      if (otpBoxes[focusIdx] && typeof otpBoxes[focusIdx].focus === 'function') {
        otpBoxes[focusIdx].focus();
      }
      syncOtpUiState();
      if (getOtpCode().length === 6) {
        submitOtpVerification();
      }
    }

    otpBoxes.forEach((box, idx) => {
      box.addEventListener('input', () => {
        clearOtpError();
        const digits = String(box.value || '').replace(/\D/g, '');
        if (digits.length > 1) {
          applyPastedDigits(digits, idx);
          return;
        }
        box.value = digits.slice(0, 1);
        syncOtpUiState();
        if (box.value && idx < otpBoxes.length - 1) {
          const next = otpBoxes[idx + 1];
          if (next && typeof next.focus === 'function') next.focus();
        }
        if (getOtpCode().length === 6) {
          submitOtpVerification();
        }
      });

      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
          clearOtpError();
          if (!box.value && idx > 0) {
            if (typeof e.preventDefault === 'function') e.preventDefault();
            const prev = otpBoxes[idx - 1];
            prev.value = '';
            if (typeof prev.focus === 'function') prev.focus();
            syncOtpUiState();
          }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
          if (typeof e.preventDefault === 'function') e.preventDefault();
          otpBoxes[idx - 1]?.focus?.();
        } else if (e.key === 'ArrowRight' && idx < otpBoxes.length - 1) {
          if (typeof e.preventDefault === 'function') e.preventDefault();
          otpBoxes[idx + 1]?.focus?.();
        } else if (e.key === 'Enter' && getOtpCode().length === 6) {
          if (typeof e.preventDefault === 'function') e.preventDefault();
          submitOtpVerification();
        }
      });

      box.addEventListener('paste', (e) => {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        const clip = e.clipboardData?.getData?.('text') || '';
        applyPastedDigits(clip, idx);
      });
    });

    otpInputsRow?.addEventListener('paste', (e) => {
      if (e.target && otpBoxes.includes(e.target)) return;
      if (typeof e.preventDefault === 'function') e.preventDefault();
      const clip = e.clipboardData?.getData?.('text') || '';
      applyPastedDigits(clip, 0);
    });

    btnVerifyOtpSubmit?.addEventListener('click', () => {
      submitOtpVerification();
    });

    btnOtpEditEmail?.addEventListener('click', () => {
      if (isVerifyingOtp || isLaunching) return;
      closeOtpPanel();
    });

    btnResendOtp?.addEventListener('click', async () => {
      if (!pendingOtpCtx?.email || otpCountdown > 0 || isVerifyingOtp || isLaunching) return;
      clearOtpError();
      btnResendOtp.disabled = true;
      btnResendOtp.textContent = 'Mengirim ulang kode...';

      const res = await EK.db.auth.resendOtp({ email: pendingOtpCtx.email });
      if (!res.ok) {
        btnResendOtp.disabled = false;
        btnResendOtp.textContent = 'Kirim Ulang Kode';
        showOtpError(res.error || 'Terlalu banyak permintaan kode. Tunggu sebentar lalu coba lagi.');
        return;
      }

      resetOtpBoxes();
      startOtpCountdown(60);
      u.toast('Kode OTP Baru Terkirim!', {
        type: 'success',
        sub: `Cek kotak masuk atau folder Spam di ${pendingOtpCtx.email}.`,
      });
      otpBoxes[0]?.focus?.();
    });

    btnVerifyNowFromLogin?.addEventListener('click', async () => {
      const targetEmail = (unverifiedLoginEmail || loginEmailInp?.value || '').trim().toLowerCase();
      if (!targetEmail) return;
      btnVerifyNowFromLogin.disabled = true;
      btnVerifyNowFromLogin.textContent = 'Mengirim kode OTP...';
      const resendRes = await EK.db.auth.resendOtp({ email: targetEmail });
      btnVerifyNowFromLogin.disabled = false;
      btnVerifyNowFromLogin.textContent = '✉️ Kirim Ulang Kode OTP & Verifikasi';

      if (resendRes.ok) {
        u.toast('Kode OTP Terkirim!', {
          type: 'success',
          sub: `Masukkan 6 digit kode yang dikirim ke ${targetEmail}.`,
        });
      } else if (resendRes.error) {
        u.toast('Informasi Verifikasi', {
          type: 'info',
          sub: resendRes.error,
        });
      }

      openOtpPanel({
        email: targetEmail,
        password: loginPasswordInp?.value || '',
        fromTab: 'login',
        pendingProfile: null,
      });
    });

    /* 7. Handle Login Form Submit (Real Accounts + Unverified Email Shortcut) */
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isLaunching || isSubmitting) return;

      const email = loginEmailInp?.value.trim() || '';
      const password = loginPasswordInp?.value || '';
      const submitBtn = document.getElementById('loginSubmitBtn');

      hideUnverifiedBox();

      if (!email || !password) {
        u.toast('Mohon isi identitas dan kata sandi', { type: 'error' });
        shakeAndFocus(!email ? loginEmailInp : loginPasswordInp);
        return;
      }

      if (!email.includes('@')) {
        const digitsOnly = email.replace(/\D/g, '');
        if (/^[\d\s-]+$/.test(email) && digitsOnly.length !== 16 && digitsOnly.length !== 18) {
          u.toast('Format Identitas Tidak Valid', {
            type: 'error',
            sub: 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.',
          });
          shakeAndFocus(loginEmailInp);
          return;
        }
      }

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.classList.add('auth-btn-launching');
        submitBtn.innerHTML = '<span class="auth-btn-spinner" aria-hidden="true"></span><span>Memverifikasi Akun...</span>';
      }

      const res = await EK.db.auth.signIn({ email, password });
      isSubmitting = false;

      if (!res.ok) {
        if (submitBtn) {
          submitBtn.classList.remove('auth-btn-launching');
          submitBtn.innerHTML = authRole === 'teacher'
            ? '<i data-lucide="graduation-cap" class="ic-sm"></i> Masuk ke Portal Guru'
            : '<i data-lucide="log-in" class="ic-sm"></i> Masuk &amp; Lanjut Mendaki';
          u.icons(submitBtn);
        }
        if (EK.audio && typeof EK.audio.wrong === 'function') EK.audio.wrong();

        if (res.emailUnconfirmed) {
          unverifiedLoginEmail = (res.email || email).trim().toLowerCase();
          if (loginUnverifiedDesc) {
            loginUnverifiedDesc.textContent = `Email ${unverifiedLoginEmail} belum diverifikasi. Klik tombol di bawah untuk memasukkan kode OTP 6 digit.`;
          }
          if (loginUnverifiedBox) {
            loginUnverifiedBox.hidden = false;
            replayAnim(loginUnverifiedBox, 'is-shaking');
          }
          u.toast('Email Belum Diverifikasi', {
            type: 'warning',
            sub: res.error || 'Verifikasi emailmu terlebih dahulu sebelum masuk.',
          });
          return;
        }

        u.toast('Gagal Masuk Akun', { type: 'error', sub: res.error || 'Periksa kembali email/NUPTK dan kata sandi Anda.' });
        return;
      }

      if (EK.store && res.user) {
        EK.store.hydrateFromSession(res.user);
        if (res.cloud && EK.db.sync && typeof EK.db.sync.pullUser === 'function') {
          try {
            const pulled = await EK.db.sync.pullUser(res.user.id, res.user.email || '');
            if (pulled && pulled.profile && typeof EK.store.hydrateFromCloud === 'function') {
              EK.store.hydrateFromCloud(pulled);
            }
            /* Auto-sync sekali saat login bila profil belum ada/belum lengkap di public.profiles */
            const p = pulled && pulled.profile ? pulled.profile : null;
            const curS = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
            const curU = (curS && curS.user) || res.user || {};
            const profMissingOrIncomplete =
              !p ||
              !String(p.school || '').trim() ||
              !String(p.full_name || '').trim() ||
              (curU.role === 'teacher' && p.role !== 'teacher');
            if (profMissingOrIncomplete) {
              if (curU.role === 'teacher' && EK.teacherService && typeof EK.teacherService.updateTeacherProfile === 'function') {
                const upRes = await EK.teacherService.updateTeacherProfile(curU.id, {
                  email: curU.email || '',
                  full_name: curU.name || '',
                  school: curU.school || curU.schoolName || '',
                  nuptk: curU.nuptk || null,
                  nip: curU.nip || null,
                  verification_status: curU.verificationStatus === 'verified' ? 'verified' : 'pending',
                  verification_method: curU.verificationMethod || null,
                  teacher_asn_type: curU.teacherAsnType || null,
                  avatar_url: curU.avatarUrl || '',
                  avatar_config: curU.avatarConfig || null,
                  subject_focus: curU.subjectFocus || 'Ekonomi SMA',
                });
                if (upRes && !upRes.cloud) {
                  console.error('[EkoPuncak Login Auto-Sync] Gagal upsert profil guru:', upRes.error || 'unknown');
                }
              } else if (curS && typeof EK.db.sync.pushNow === 'function') {
                const pushRes = await EK.db.sync.pushNow(curS);
                if (pushRes && !pushRes.ok) {
                  console.error('[EkoPuncak Login Auto-Sync] Gagal upsert profil siswa:', pushRes);
                }
              }
            }
          } catch (err) {
            console.error('[EkoPuncak Login Auto-Sync] Error pull/sync profil:', err);
          }
        }
      }
      const finalUser = (EK.store && EK.store.get ? EK.store.get().user : res.user) || res.user;
      if (EK.audio && typeof EK.audio.correct === 'function') EK.audio.correct();
      u.toast(`Selamat datang kembali, ${finalUser.name}!`, {
        type: 'success',
        sub: finalUser.role === 'teacher' ? 'Portal Guru EkoPuncak siap digunakan.' : 'Progres pendakianmu siap dilanjutkan.',
      });
      launchSummitTransition(submitBtn, finalUser);
    });

    /* 8. Handle Register Form Submit (Confirm Password Guard + 6-Digit Email OTP) */
    regForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isLaunching || isSubmitting) return;

      const name = regNameInp?.value.trim() || '';
      const school = regSchoolInp?.value.trim() || '';
      const email = regEmailInp?.value.trim() || '';
      const password = regPasswordInp?.value || '';
      const confirmPassword = regConfirmInp?.value || '';
      const grade = Number(regGradeInp?.value) || 11;
      const dailyTarget = Number(regTargetInp?.value) || 200;
      const avatarInitials = (signupAvatarCfg.initials || regInitialsInp?.value.trim() || u.initials(name || 'NP')).toUpperCase().slice(0, 2);
      const avatarType = signupAvatarCfg.type || 'initial';
      const avatarEmoji = regAvatarEmojiInp?.value || '🧗';
      const avatarColor = signupAvatarCfg.initialColor || regAvatarColorInp?.value || 'linear-gradient(135deg, #10B981, #047857)';
      const avatarImage = avatarType === 'upload' ? (signupAvatarCfg.uploadDataUrl || '') : '';
      const submitBtn = document.getElementById('regSubmitBtn');

      /* Proteksi ketat sebelum submit: kosong, format email, password < 6, atau konfirmasi tidak cocok */
      if (!name) {
        u.toast('Lengkapi Nama Lengkap', { type: 'error', sub: 'Nama lengkap siswa wajib diisi.' });
        shakeAndFocus(regNameInp);
        return;
      }
      if (!school) {
        u.toast('Lengkapi Asal Sekolah', { type: 'error', sub: 'Pilih atau ketik asal sekolah SMA/MA kamu.' });
        shakeAndFocus(regSchoolInp);
        return;
      }
      if (!validateEmailField(true)) {
        u.toast('Format Email Belum Valid', { type: 'error', sub: 'Gunakan alamat email aktif yang valid untuk menerima kode OTP.' });
        shakeAndFocus(regEmailInp);
        return;
      }
      if (!validatePasswordField(true)) {
        u.toast('Password Terlalu Pendek', { type: 'error', sub: 'Password minimal harus terdiri dari 6 karakter.' });
        shakeAndFocus(regPasswordInp);
        return;
      }
      if (!validateConfirmField(true) || confirmPassword !== password) {
        u.toast('Konfirmasi Password Belum Cocok', { type: 'error', sub: 'Pastikan kedua kolom password terisi sama persis.' });
        shakeAndFocus(regConfirmInp);
        return;
      }

      isSubmitting = true;
      if (submitBtn) {
        submitBtn.classList.add('auth-btn-launching');
        submitBtn.innerHTML = '<span class="auth-btn-spinner" aria-hidden="true"></span><span>Mengirim Kode Verifikasi...</span>';
      }

      const desktopOnboardingPrefs = isDesktopApp ? buildDesktopOnboardingPrefs(grade, dailyTarget) : null;

      const res = await EK.db.auth.signUp({
        name,
        school,
        email,
        password,
        grade,
        dailyTarget,
        avatarInitials,
        avatarType,
        avatarImage,
        avatarEmoji,
        avatarColor,
        avatarConfig: signupAvatarCfg,
        onboardingPrefs: desktopOnboardingPrefs,
      });
      isSubmitting = false;

      if (!res.ok) {
        if (submitBtn) {
          submitBtn.classList.remove('auth-btn-launching');
          submitBtn.innerHTML = '🚀 Daftar &amp; Kirim Kode Verifikasi';
        }
        if (EK.audio && typeof EK.audio.wrong === 'function') EK.audio.wrong();
        u.toast('Pendaftaran Gagal', { type: 'error', sub: res.error || 'Terjadi kesalahan saat mendaftar.' });
        return;
      }

      /* Jika verifikasi email OTP aktif, tampilkan layar input 6 digit OTP di tempat yang sama */
      if (res.needsOtp) {
        if (submitBtn) {
          submitBtn.classList.remove('auth-btn-launching');
          submitBtn.innerHTML = '🚀 Daftar &amp; Kirim Kode Verifikasi';
        }
        if (EK.audio && typeof EK.audio.correct === 'function') EK.audio.correct();
        u.toast('Kode Verifikasi Terkirim!', {
          type: 'success',
          sub: `Masukkan 6 digit kode OTP yang dikirim ke ${res.email || email}.`,
        });
        openOtpPanel({
          email: res.email || email,
          password,
          pendingProfile: res.pendingProfile || {
            id: res.userId || '',
            name,
            school,
            email: res.email || email,
            grade,
            dailyTarget,
            avatarInitials,
            avatarType,
            avatarImage,
            avatarEmoji,
            avatarColor,
            avatarConfig: signupAvatarCfg,
          },
          onboardingPrefs: desktopOnboardingPrefs,
          fromTab: 'register',
          role: 'student',
        });
        return;
      }

      /* Fallback auto-confirm: akun baru 100% mulai dari 0 XP, Lv.1 Pendaki Pemula, Streak 0 */
      if (EK.store && res.user) {
        EK.store.initFreshAccount({
          ...res.user,
          avatarType,
          avatarImage,
          avatarEmoji,
          avatarColor,
          avatarInitials,
          avatarConfig: signupAvatarCfg,
          onboarding: desktopOnboardingPrefs,
        });
      }
      clearDesktopOnboardingDraft();

      if (EK.audio && typeof EK.audio.summit === 'function') EK.audio.summit();
      u.toast(`Akun Pendaki "${name}" Berhasil Dibuat!`, {
        type: 'success',
        sub: `${school} · Kelas ${grade} · Mulai dari 0 XP!`,
      });
      launchSummitTransition(submitBtn, res.user);
    });

    /* 8B. Handle Form Daftar Portal Guru (Ringkas: NUPTK 16 Digit + Avatar Inisial Otomatis) */
    teacherRegForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isLaunching || isSubmitting) return;

      const ts = EK.teacherService;
      const name = (tRegNameInp?.value || '').trim();
      const school = (tRegSchoolInp?.value || '').trim();
      const rawNuptk = tRegNuptkInp?.value || '';
      const rawNip = tRegNipInp?.value || '';
      const idCheck = ts && typeof ts.validateTeacherIdentities === 'function'
        ? ts.validateTeacherIdentities({ nuptk: rawNuptk, nip: rawNip })
        : (() => {
            const cNuptk = rawNuptk.replace(/\D/g, '');
            const cNip = rawNip.replace(/\D/g, '');
            if (!cNuptk && !cNip) return { ok: false, field: 'both', error: 'Masukkan minimal NUPTK (16 digit) atau NIP/NI PPPK (18 digit).' };
            if (cNuptk && cNuptk.length !== 16) return { ok: false, field: 'nuptk', error: 'NUPTK harus tepat 16 digit angka.' };
            if (cNip && cNip.length !== 18) return { ok: false, field: 'nip', error: 'NIP / NI PPPK harus tepat 18 digit angka.' };
            return { ok: true, nuptk: cNuptk || null, nip: cNip || null };
          })();
      const email = (tRegEmailInp?.value || '').trim().toLowerCase();
      const password = tRegPasswordInp?.value || '';
      const confirmPass = tRegConfirmInp?.value || '';

      if (!name) {
        u.toast('Lengkapi Nama Guru', { type: 'error', sub: 'Nama lengkap guru wajib diisi.' });
        shakeAndFocus(tRegNameInp);
        return;
      }
      if (!school) {
        u.toast('Lengkapi Nama Sekolah', { type: 'error', sub: 'Asal sekolah SMA/MA tempat mengajar wajib diisi.' });
        shakeAndFocus(tRegSchoolInp);
        return;
      }
      if (!idCheck.ok) {
        if (idCheck.field === 'nip') {
          setFieldFeedback(tRegNipInp, tRegNipFeedback, 'err', `✕ ${idCheck.error}`);
          shakeAndFocus(tRegNipInp);
        } else if (idCheck.field === 'nuptk') {
          setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, 'err', `✕ ${idCheck.error}`);
          shakeAndFocus(tRegNuptkInp);
        } else {
          setFieldFeedback(tRegNipInp, tRegNipFeedback, 'err', `✕ ${idCheck.error}`);
          shakeAndFocus(tRegNipInp || tRegNuptkInp);
        }
        u.toast('Identitas Guru Tidak Valid', { type: 'error', sub: idCheck.error });
        return;
      }
      const emailCheck = syncTeacherEmailUI();
      if (emailCheck && emailCheck.isStudentBelajarId) {
        u.toast('Email Siswa Ditolak', { type: 'error', sub: emailCheck.error });
        shakeAndFocus(tRegEmailInp);
        return;
      }
      if (!isValidEmail(email)) {
        setFieldFeedback(tRegEmailInp, tRegEmailFeedback, 'err', '✕ Format email belum valid');
        u.toast('Format Email Belum Valid', { type: 'error' });
        shakeAndFocus(tRegEmailInp);
        return;
      }
      if (password.length < 6) {
        u.toast('Kata Sandi Terlalu Pendek', { type: 'error', sub: 'Kata sandi minimal 6 karakter.' });
        shakeAndFocus(tRegPasswordInp);
        return;
      }
      if (password !== confirmPass) {
        u.toast('Konfirmasi Kata Sandi Tidak Cocok', { type: 'error' });
        shakeAndFocus(tRegConfirmInp);
        return;
      }
      const verResult = ts && typeof ts.resolveTeacherVerification === 'function'
        ? ts.resolveTeacherVerification({ email })
        : {
            verificationStatus: emailCheck?.isOfficialTeacherEmail ? 'verified' : 'pending',
            verificationMethod: emailCheck?.isOfficialTeacherEmail ? 'belajar_id' : null,
          };
      const teacherAsnType = idCheck.asnType || (idCheck.nip ? 'PNS' : 'Non-ASN');

      isSubmitting = true;
      if (tRegSubmitBtn) {
        tRegSubmitBtn.classList.add('auth-btn-launching');
        tRegSubmitBtn.innerHTML = '<span class="auth-btn-spinner" aria-hidden="true"></span><span>Memvalidasi Identitas &amp; Mendaftarkan Akun...</span>';
      }

      if (ts && typeof ts.checkTeacherIdentityAvailable === 'function') {
        const avail = await ts.checkTeacherIdentityAvailable({ nuptk: idCheck.nuptk, nip: idCheck.nip });
        if (!avail.available) {
          isSubmitting = false;
          if (tRegSubmitBtn) {
            tRegSubmitBtn.classList.remove('auth-btn-launching');
            tRegSubmitBtn.innerHTML = '<i data-lucide="graduation-cap" class="ic-sm"></i> Daftar Akun Guru';
            u.icons(tRegSubmitBtn);
          }
          if (avail.field === 'nip') {
            setFieldFeedback(tRegNipInp, tRegNipFeedback, 'err', `✕ ${avail.error}`);
            shakeAndFocus(tRegNipInp);
          } else {
            setFieldFeedback(tRegNuptkInp, tRegNuptkFeedback, 'err', `✕ ${avail.error}`);
            shakeAndFocus(tRegNuptkInp);
          }
          u.toast('Identitas Sudah Terdaftar', { type: 'error', sub: avail.error });
          return;
        }
      }

      const initials = EK.teacherAvatar ? EK.teacherAvatar.extractTeacherInitials(name, 'GR') : u.initials(name || 'GR');
      const defaultTeacherAvColor = '#059669';
      const defaultTeacherAvCfg = {
        version: 3,
        type: 'initial',
        initials,
        initialColor: defaultTeacherAvColor,
        initialFont: 'display',
      };
      const res = await EK.db.auth.signUp({
        name,
        school,
        email,
        password,
        grade: 11,
        dailyTarget: 200,
        avatarInitials: initials,
        avatarType: 'initial',
        avatarColor: defaultTeacherAvColor,
        avatarConfig: defaultTeacherAvCfg,
        role: 'teacher',
        nuptk: idCheck.nuptk,
        nip: idCheck.nip,
        subjectFocus: 'Ekonomi SMA',
        verificationStatus: verResult.verificationStatus,
        verificationMethod: verResult.verificationMethod,
        teacherAsnType,
      });
      isSubmitting = false;

      if (!res.ok) {
        if (tRegSubmitBtn) {
          tRegSubmitBtn.classList.remove('auth-btn-launching');
          tRegSubmitBtn.innerHTML = '<i data-lucide="graduation-cap" class="ic-sm"></i> Daftar Akun Guru';
          u.icons(tRegSubmitBtn);
        }
        u.toast('Pendaftaran Guru Gagal', { type: 'error', sub: res.error || 'Terjadi kendala saat mendaftar.' });
        return;
      }

      if (res.needsOtp) {
        if (tRegSubmitBtn) {
          tRegSubmitBtn.classList.remove('auth-btn-launching');
          tRegSubmitBtn.innerHTML = '<i data-lucide="graduation-cap" class="ic-sm"></i> Daftar Akun Guru';
          u.icons(tRegSubmitBtn);
        }
        u.toast('Kode Verifikasi Terkirim!', {
          type: 'success',
          sub: `Masukkan 6 digit kode OTP yang dikirim ke ${res.email || email}.`,
        });
        openOtpPanel({
          email: res.email || email,
          password,
          pendingProfile: res.pendingProfile || {
            id: res.userId || '',
            fullName: name,
            name,
            school,
            schoolName: school,
            email: res.email || email,
            role: 'teacher',
            nuptk: idCheck.nuptk || '',
            nip: idCheck.nip || '',
            verificationStatus: verResult.verificationStatus,
            verificationMethod: verResult.verificationMethod,
            teacherAsnType,
            avatarInitials: initials,
            avatarType: 'initial',
            avatarColor: defaultTeacherAvColor,
            avatarConfig: defaultTeacherAvCfg,
          },
          onboardingPrefs: null,
          fromTab: 'register',
          role: 'teacher',
        });
        return;
      }

      if (EK.store && res.user) {
        EK.store.initFreshAccount({
          ...res.user,
          role: 'teacher',
          nuptk: idCheck.nuptk || '',
          nip: idCheck.nip || '',
          verificationStatus: verResult.verificationStatus,
          verificationMethod: verResult.verificationMethod,
          teacherAsnType,
          schoolName: school,
          avatarInitials: initials,
          avatarType: 'initial',
          avatarColor: defaultTeacherAvColor,
          avatarConfig: defaultTeacherAvCfg,
        });
        if (ts && typeof ts.updateTeacherProfile === 'function') {
          const upRes = await ts.updateTeacherProfile(res.user.id, {
            email: res.user.email || email,
            full_name: name,
            school: school,
            grade: 11,
            nuptk: idCheck.nuptk,
            nip: idCheck.nip,
            verification_status: verResult.verificationStatus,
            verification_method: verResult.verificationMethod,
            teacher_asn_type: teacherAsnType,
            avatar_config: defaultTeacherAvCfg,
            avatar_url: '',
            subject_focus: 'Ekonomi SMA',
          }).catch((err) => {
            console.error('[EkoPuncak TeacherSignUp] Exception upsert profil guru:', err);
            return { ok: false, cloud: false, error: err };
          });
          if (upRes && !upRes.cloud) {
            console.error('[EkoPuncak TeacherSignUp] Upsert profil guru ke public.profiles gagal:', upRes.error || 'unknown');
          }
        }
      }

      const idSummary = idCheck.nip
        ? `NIP ${ts && ts.formatNip ? ts.formatNip(idCheck.nip) : idCheck.nip}`
        : `NUPTK ${ts ? ts.formatNuptk(idCheck.nuptk) : idCheck.nuptk}`;
      u.toast(`Akun Guru "${name}" Berhasil Dibuat!`, {
        type: 'success',
        sub: `${idSummary} · Portal Guru siap digunakan.`,
      });
      launchSummitTransition(tRegSubmitBtn, { ...(res.user || {}), role: 'teacher' });
    });

    /* 9. Deteksi Tautan Konfirmasi Email Lama (URL Hash #access_token / ?code) -> langsung ke Dashboard */
    async function handleEmailConfirmRedirect() {
      if (!(EK.db && EK.db.auth && typeof EK.db.auth.hasUrlAuthCallback === 'function')) return;
      if (!EK.db.auth.hasUrlAuthCallback()) return;

      const cbRes = await EK.db.auth.consumeEmailConfirmCallback();
      if (!cbRes || cbRes.none) return;

      if (!cbRes.ok) {
        u.toast('Verifikasi Email', {
          type: 'error',
          sub: cbRes.error || 'Tautan verifikasi sudah kedaluwarsa. Silakan minta kode OTP baru.',
        });
        return;
      }

      if (EK.store && cbRes.user) {
        if (typeof EK.store.initFreshAccount === 'function') {
          EK.store.initFreshAccount(cbRes.user);
        } else if (typeof EK.store.hydrateFromSession === 'function') {
          EK.store.hydrateFromSession(cbRes.user);
        }
        if (EK.db.sync && typeof EK.db.sync.pullUser === 'function') {
          try {
            const pulled = await EK.db.sync.pullUser(cbRes.user.id);
            if (pulled && pulled.profile && typeof EK.store.hydrateFromCloud === 'function') {
              EK.store.hydrateFromCloud(pulled);
            } else if (typeof EK.db.sync.pushNow === 'function') {
              await EK.db.sync.pushNow(EK.store.get());
            }
          } catch (e) {}
        }
      }

      if (EK.audio && typeof EK.audio.summit === 'function') EK.audio.summit();
      u.toast('🎉 Email Terverifikasi!', {
        type: 'success',
        sub: 'Menyiapkan Ekspedisimu menuju Dashboard EkoPuncak...',
      });
      launchSummitTransition(null);
    }

    EK.authPage = {
      setTab,
      setRole,
      renderAuthView,
      getState: () => ({ authMode, authRole }),
      openOtpPanel,
      closeOtpPanel,
      isValidEmail,
      evaluatePasswordStrength,
      handleEmailConfirmRedirect,
    };

    // Theme toggle on login/register page (canonical ekopuncak_theme + cross-tab sync)
    (function initAuthThemeToggle() {
      const rootEl = document.documentElement;
      const THEME_KEY = 'ekopuncak_theme';
      const toggleBtns = [document.getElementById('authThemeToggle'), document.getElementById('desktopThemeToggle')].filter(Boolean);
      function applyAuthTheme(theme, persist) {
        const resolved = theme === 'dark' ? 'dark' : 'light';
        const isDark = resolved === 'dark';
        rootEl.setAttribute('data-theme', resolved);
        rootEl.setAttribute('data-theme-mode', resolved);
        if (rootEl.classList) rootEl.classList.toggle('dark', isDark);
        rootEl.style.colorScheme = resolved;
        if (document.body && document.body.classList) {
          document.body.classList.toggle('dark-mode', isDark);
        }
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0B1120' : '#10B981');
        toggleBtns.forEach((b) => {
          b.setAttribute('aria-pressed', isDark ? 'true' : 'false');
          b.setAttribute('title', isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap');
        });
        if (persist) {
          try {
            localStorage.setItem(THEME_KEY, resolved);
            ['ekopuncak_theme_mode', 'ep_theme', 'theme'].forEach((k) => localStorage.removeItem(k));
          } catch (e) {}
          try {
            const sess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
            if (sess && sess.user && sess.user.id && EK.store && typeof EK.store.setThemeMode === 'function') {
              EK.store.setThemeMode(resolved);
            }
          } catch (e) {}
        }
      }
      let initial = 'light';
      try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') initial = saved;
        else initial = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      } catch (e) {
        initial = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      }
      applyAuthTheme(initial, false);
      toggleBtns.forEach((b) => {
        b.addEventListener('click', () => {
          const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
          applyAuthTheme(next, true);
        });
      });
      window.addEventListener('storage', (ev) => {
        if (!ev || ev.key !== THEME_KEY) return;
        applyAuthTheme(ev.newValue === 'dark' ? 'dark' : 'light', false);
      });
    })();

    if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
      EK.i18n.applyDom();
    }
    renderAuthView({ instant: true });
    u.icons();
    handleEmailConfirmRedirect();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthPage);
  } else {
    initAuthPage();
  }
})();
