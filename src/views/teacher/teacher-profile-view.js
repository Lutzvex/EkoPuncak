// EkoPuncak Portal Guru (Web) — Profil & Pengaturan Guru
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  function mapTeacherSecErr(code, t) {
    switch (code) {
      case 'CURRENT_PASSWORD_REQUIRED': return t('accountSec.errCurrentPasswordRequired');
      case 'WRONG_CURRENT_PASSWORD': return t('accountSec.errWrongCurrentPassword');
      case 'PASSWORD_MIN_LENGTH': return t('accountSec.errPasswordMinLength');
      case 'PASSWORD_MISMATCH': return t('accountSec.errPasswordMismatch');
      case 'PASSWORD_SAME': return t('accountSec.errPasswordSame');
      case 'INVALID_EMAIL': return t('accountSec.errInvalidEmail');
      case 'SAME_EMAIL': return t('accountSec.errSameEmail');
      case 'EMAIL_TAKEN': return t('accountSec.errEmailTaken');
      case 'RATE_LIMITED': return t('accountSec.errRateLimit');
      case 'SESSION_EXPIRED': return t('accountSec.errSessionExpired');
      default: return t('accountSec.errGeneric');
    }
  }

  EK.views.teacherProfile = function renderTeacherProfile(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);

    let disposed = false;
    const secUi = {
      info: {
        isCloudSession: true,
        isGoogleOnly: false,
        isOAuthOnly: false,
        email: '',
        pendingNewEmail: '',
      },
      pwdBusy: false,
      pwdStatus: null,
      emailBusy: false,
      emailStatus: null,
    };

    const loadSecurityInfo = () => {
      if (!EK.db || !EK.db.auth || typeof EK.db.auth.getSecurityInfo !== 'function') return;
      EK.db.auth.getSecurityInfo().then((info) => {
        if (disposed || !info) return;
        secUi.info = info;
        paint();
      }).catch(() => {});
    };

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-profile')) return;
      const S = store.get();
      const user = S.user || {};
      const curTheme = typeof store.getThemeMode === 'function'
        ? store.getThemeMode().resolved
        : ((S.prefs && S.prefs.theme_mode) || 'light');

      root.innerHTML = `
        <div class="tp-shell stack-5" style="max-width:860px">
          ${ts && typeof ts.renderPendingVerificationBannerHtml === 'function' ? ts.renderPendingVerificationBannerHtml(user) : ''}

          <div>
            <h2 class="h-section c-ink">Profil &amp; Pengaturan Guru</h2>
            <p class="t-xs fw-6 c-muted">Kelola avatar guru (Inisial, Karakter Vektor, atau Upload Foto), identitas NUPTK/NIP, sekolah, dan tampilan aplikasi.</p>
          </div>

          <!-- Kartu Avatar Guru -->
          <section class="card p-5 flex items-center justify-between gap-4 flex-wrap">
            <div class="flex items-center gap-4 min-w-0">
              ${EK.teacherAvatar ? EK.teacherAvatar.render(user, 80, { showBadge: true }) : ''}
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <div class="tp-grade-chip">PENDIDIK EKOPUNCAK</div>
                  ${ts && typeof ts.renderVerificationBadgeHtml === 'function' ? ts.renderVerificationBadgeHtml(user) : ''}
                </div>
                <h3 class="h-card c-ink truncate" data-no-translate="true">${u.esc(user.name || 'Guru Ekonomi')}</h3>
                <div class="t-xs fw-7 c-muted mt-1">
                  ${[
                    user.nip ? `NIP: ${u.esc(ts.formatNip ? ts.formatNip(user.nip) : user.nip)}` : '',
                    user.nuptk ? `NUPTK: ${u.esc(ts.formatNuptk(user.nuptk))}` : '',
                    user.email ? u.esc(user.email) : '',
                  ].filter(Boolean).join(' · ') || 'Identitas NIP/NUPTK belum diisi'}
                </div>
              </div>
            </div>
            <button type="button" id="tpOpenPhotoModalBtn" class="btn btn-primary btn-sm">
              <i data-lucide="palette" class="ic-xs"></i> Ubah Avatar Guru
            </button>
          </section>

          <!-- Form Identitas Pendidik -->
          <section class="card p-5 stack-4">
            <h3 class="h-card c-ink">Identitas Pendidik</h3>
            <form id="tpProfForm" class="stack-3">
              <div class="grid-2 gap-3">
                <div>
                  <label class="auth-label" for="tpProfName">Nama Lengkap &amp; Gelar</label>
                  <input id="tpProfName" class="input" type="text" value="${u.esc(user.name || '')}" required />
                </div>
                <div>
                  <label class="auth-label" for="tpProfSchool">Nama Sekolah</label>
                  <input id="tpProfSchool" class="input" type="text" value="${u.esc(user.schoolName || user.school || '')}" required />
                </div>
              </div>
              <div class="grid-3 gap-3">
                <div>
                  <label class="auth-label" for="tpProfNip">NIP / NI PPPK (18 Digit)</label>
                  <input id="tpProfNip" class="input" type="text" inputmode="numeric" maxlength="21" value="${u.esc(user.nip ? (ts.formatNip ? ts.formatNip(user.nip) : user.nip) : '')}" placeholder="19850412 201001 2 004" />
                </div>
                <div>
                  <label class="auth-label" for="tpProfNuptk">NUPTK (16 Digit)</label>
                  <input id="tpProfNuptk" class="input" type="text" inputmode="numeric" maxlength="19" value="${u.esc(user.nuptk ? ts.formatNuptk(user.nuptk) : '')}" placeholder="1234-5678-9012-3456" />
                </div>
                <div>
                  <label class="auth-label" for="tpProfSubject">Fokus Mata Pelajaran</label>
                  <input id="tpProfSubject" class="input" type="text" value="${u.esc(user.subjectFocus || 'Ekonomi SMA')}" />
                </div>
              </div>
              <div class="t-xs fw-6 c-muted">
                Minimal salah satu identitas wajib terisi (NIP 18 digit atau NUPTK 16 digit). Anda dapat melengkapi keduanya kapan saja.
              </div>
              <div class="flex justify-end">
                <button type="submit" class="btn btn-primary btn-sm">
                  <i data-lucide="save" class="ic-xs"></i> Simpan Perubahan Profil
                </button>
              </div>
            </form>
          </section>

          <!-- Keamanan Akun Guru (Ganti Email & Ganti Password) -->
          <section class="card p-5 stack-4" id="tpAccountSecuritySection">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2">
                <i data-lucide="shield-check" class="ic-md c-emerald"></i>
                <div>
                  <h3 class="h-card c-ink">${u.esc(t('accountSec.title'))}</h3>
                  <div class="t-xs fw-6 c-muted">${u.esc(t('accountSec.subtitle'))}</div>
                </div>
              </div>
              ${secUi.info.isGoogleOnly ? `<span class="badge badge-indigo"><i data-lucide="shield" class="ic-xs"></i><span>${u.esc(t('accountSec.oauthGoogleBadge'))}</span></span>` : ''}
            </div>

            <div class="well p-3 flex items-center justify-between gap-2 flex-wrap">
              <span class="t-xs fw-8 c-muted">${u.esc(t('accountSec.currentEmailLabel'))}</span>
              <span class="t-sm fw-8 c-ink" data-no-translate="true" dir="ltr">${u.esc(secUi.info.email || user.email || '-')}</span>
            </div>

            ${secUi.info.isOAuthOnly ? `
              <div class="well p-3 t-xs fw-7 c-ink" style="border-left:3px solid var(--indigo,#6366F1)">
                ${u.esc(t('accountSec.oauthGoogleNotice'))}
              </div>
            ` : ''}

            ${secUi.info.pendingNewEmail ? `
              <div class="well p-3 t-xs fw-7 c-ink" style="border-left:3px solid var(--amber,#D97706)">
                ${u.esc(t('accountSec.pendingEmailNotice', { email: secUi.info.pendingNewEmail }))}
              </div>
            ` : ''}

            <form id="tpChangePasswordForm" class="stack-3" autocomplete="off">
              <div class="t-xs fw-9 c-muted uppercase">${u.esc(secUi.info.isOAuthOnly ? t('accountSec.setPasswordTitle') : t('accountSec.changePasswordTitle'))}</div>
              ${!secUi.info.isOAuthOnly ? `
                <div>
                  <label class="auth-label" for="tpCurPwd">${u.esc(t('accountSec.currentPasswordLabel'))}</label>
                  <div class="flex gap-2">
                    <input id="tpCurPwd" class="input flex-1" type="password" autocomplete="current-password" placeholder="${u.esc(t('accountSec.currentPasswordPlaceholder'))}" required />
                    <button type="button" class="btn btn-white btn-xs shrink-0" data-tp-toggle-pwd="tpCurPwd">${u.esc(t('accountSec.showPassword'))}</button>
                  </div>
                </div>
              ` : ''}
              <div class="grid-2 gap-3">
                <div>
                  <label class="auth-label" for="tpNewPwd">${u.esc(t('accountSec.newPasswordLabel'))}</label>
                  <div class="flex gap-2">
                    <input id="tpNewPwd" class="input flex-1" type="password" autocomplete="new-password" minlength="8" placeholder="${u.esc(t('accountSec.newPasswordPlaceholder'))}" required />
                    <button type="button" class="btn btn-white btn-xs shrink-0" data-tp-toggle-pwd="tpNewPwd">${u.esc(t('accountSec.showPassword'))}</button>
                  </div>
                </div>
                <div>
                  <label class="auth-label" for="tpConfirmPwd">${u.esc(t('accountSec.confirmPasswordLabel'))}</label>
                  <div class="flex gap-2">
                    <input id="tpConfirmPwd" class="input flex-1" type="password" autocomplete="new-password" minlength="8" placeholder="${u.esc(t('accountSec.confirmPasswordPlaceholder'))}" required />
                    <button type="button" class="btn btn-white btn-xs shrink-0" data-tp-toggle-pwd="tpConfirmPwd">${u.esc(t('accountSec.showPassword'))}</button>
                  </div>
                </div>
              </div>
              ${secUi.pwdStatus ? `
                <div class="t-xs fw-7 p-2" style="border-radius:10px;background:${secUi.pwdStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'};color:${secUi.pwdStatus.type === 'success' ? '#047857' : '#DC2626'}">
                  ${u.esc(secUi.pwdStatus.text)}
                </div>
              ` : ''}
              <div class="flex justify-end">
                <button type="submit" id="tpSavePwdBtn" class="btn btn-primary btn-sm" ${secUi.pwdBusy ? 'disabled' : ''}>
                  <i data-lucide="key-round" class="ic-xs"></i>
                  <span>${u.esc(secUi.pwdBusy ? t('accountSec.updatingBtn') : (secUi.info.isOAuthOnly ? t('accountSec.setPasswordBtn') : t('accountSec.savePasswordBtn')))}</span>
                </button>
              </div>
            </form>

            <hr style="border:0;border-top:1px solid var(--line,#E2E8F0);margin:2px 0" />

            <form id="tpChangeEmailForm" class="stack-3" autocomplete="off">
              <div class="t-xs fw-9 c-muted uppercase">${u.esc(t('accountSec.changeEmailTitle'))}</div>
              <div class="${secUi.info.isOAuthOnly ? '' : 'grid-2'} gap-3">
                <div>
                  <label class="auth-label" for="tpNewEmail">${u.esc(t('accountSec.newEmailLabel'))}</label>
                  <input id="tpNewEmail" class="input" type="email" autocomplete="email" placeholder="${u.esc(t('accountSec.newEmailPlaceholder'))}" required />
                </div>
                ${!secUi.info.isOAuthOnly ? `
                  <div>
                    <label class="auth-label" for="tpEmailPwd">${u.esc(t('accountSec.confirmPasswordForEmail'))}</label>
                    <div class="flex gap-2">
                      <input id="tpEmailPwd" class="input flex-1" type="password" autocomplete="current-password" placeholder="${u.esc(t('accountSec.currentPasswordPlaceholder'))}" required />
                      <button type="button" class="btn btn-white btn-xs shrink-0" data-tp-toggle-pwd="tpEmailPwd">${u.esc(t('accountSec.showPassword'))}</button>
                    </div>
                  </div>
                ` : ''}
              </div>
              ${secUi.emailStatus ? `
                <div class="t-xs fw-7 p-2" style="border-radius:10px;background:${secUi.emailStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'};color:${secUi.emailStatus.type === 'success' ? '#047857' : '#DC2626'}">
                  ${u.esc(secUi.emailStatus.text)}
                </div>
              ` : ''}
              <div class="flex justify-end">
                <button type="submit" id="tpSaveEmailBtn" class="btn btn-indigo btn-sm" ${secUi.emailBusy ? 'disabled' : ''}>
                  <i data-lucide="mail" class="ic-xs"></i>
                  <span>${u.esc(secUi.emailBusy ? t('accountSec.updatingBtn') : t('accountSec.saveEmailBtn'))}</span>
                </button>
              </div>
            </form>
          </section>

          <!-- Tampilan & Keluar -->
          <section class="card p-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div class="fw-8 t-sm c-ink">Tampilan Aplikasi</div>
              <div class="t-xs fw-6 c-muted">Pilih tema terang atau gelap yang nyaman di mata.</div>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" class="btn btn-sm ${curTheme === 'light' ? 'btn-primary' : 'btn-secondary'}" data-tp-theme="light">Terang</button>
              <button type="button" class="btn btn-sm ${curTheme === 'dark' ? 'btn-primary' : 'btn-secondary'}" data-tp-theme="dark">Gelap</button>
              <button type="button" id="tpLogoutBtn" class="btn btn-sm tp-profile-logout-btn" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA">
                <i data-lucide="log-out" class="ic-xs"></i> Keluar Akun
              </button>
            </div>
          </section>

          <!-- Panduan Pendidik & Mulai Cepat -->
          <section class="card p-5 tob-profile-guide-card">
            <div class="flex items-center justify-between gap-4 flex-wrap">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <span class="tob-emblem sm" aria-hidden="true"><i data-lucide="book-marked" class="ic-sm"></i></span>
                <div class="min-w-0">
                  <div class="fw-8 t-sm c-ink">${u.esc(EK.t ? EK.t('guide.teacherBannerTitle') : 'Panduan Pendidik & Mulai Cepat')}</div>
                  <div class="t-xs fw-6 c-muted mt-1">${u.esc(EK.t ? EK.t('guide.teacherBannerDesc') : 'Lihat skenario 5 menit pertama di kelas, ringkasan fitur Portal Guru, atau tampilkan kembali kartu Mulai Cepat Pendidik.')}</div>
                </div>
              </div>
              <button type="button" id="tpOpenGuideBtn" class="btn btn-primary btn-sm shrink-0">
                <i data-lucide="help-circle" class="ic-xs"></i> ${u.esc(EK.t ? EK.t('guide.teacherOpenBtn') : 'Buka Panduan Pendidik')}
              </button>
            </div>
          </section>
        </div>`;

      u.$('#tpOpenPhotoModalBtn', root)?.addEventListener('click', () => {
        if (EK.teacherAvatar) {
          EK.teacherAvatar.openModal({
            user: store.get().user,
            onUpdated: () => paint(),
          });
        }
      });

      const nipInp = u.$('#tpProfNip', root);
      const nuptkInp = u.$('#tpProfNuptk', root);
      nipInp?.addEventListener('input', () => {
        if (ts.formatNip) nipInp.value = ts.formatNip(nipInp.value);
      });
      nuptkInp?.addEventListener('input', () => {
        if (ts.formatNuptk) nuptkInp.value = ts.formatNuptk(nuptkInp.value);
      });

      u.$('#tpProfForm', root)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = (u.$('#tpProfName', root)?.value || '').trim();
        const schoolName = (u.$('#tpProfSchool', root)?.value || '').trim();
        const rawNip = (nipInp?.value || '').trim();
        const rawNuptk = (nuptkInp?.value || '').trim();
        const subjectFocus = (u.$('#tpProfSubject', root)?.value || 'Ekonomi SMA').trim();
        if (!name || !schoolName) return;

        const idCheck = ts.validateTeacherIdentities({ nuptk: rawNuptk, nip: rawNip });
        if (!idCheck.ok) {
          u.toast('Identitas Guru Tidak Valid', { type: 'error', sub: idCheck.error });
          return;
        }
        const uid = store.get().user.id;
        if (typeof ts.checkTeacherIdentityAvailable === 'function') {
          const avail = await ts.checkTeacherIdentityAvailable({
            nuptk: idCheck.nuptk,
            nip: idCheck.nip,
            excludeUserId: uid,
          });
          if (!avail.available) {
            u.toast('Nomor Sudah Terdaftar', { type: 'error', sub: avail.error });
            return;
          }
        }

        store.updateProfile({
          name,
          school: schoolName,
          schoolName,
          nuptk: idCheck.nuptk || '',
          nip: idCheck.nip || '',
          teacherAsnType: idCheck.asnType || null,
          teacher_asn_type: idCheck.asnType || null,
          subjectFocus,
        });
        const upRes = await ts.updateTeacherProfile(uid, {
          email: store.get().user.email || '',
          full_name: name,
          school: schoolName,
          nuptk: idCheck.nuptk,
          nip: idCheck.nip,
          teacher_asn_type: idCheck.asnType || null,
          subject_focus: subjectFocus,
        });
        if (upRes && !upRes.cloud) {
          console.error('[EkoPuncak TeacherProfile] Sinkron profil guru ke Supabase gagal:', upRes.error || 'offline');
        }
        if (typeof ts.registerLocalIdentity === 'function') {
          ts.registerLocalIdentity({ nuptk: idCheck.nuptk, nip: idCheck.nip, email: store.get().user.email });
        }
        u.toast('Profil guru berhasil diperbarui!', { type: 'success' });
        paint();
      });

      u.$$('[data-tp-toggle-pwd]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-tp-toggle-pwd');
          const inp = targetId ? u.$(`#${targetId}`, root) : null;
          if (!inp) return;
          const revealing = inp.type === 'password';
          inp.type = revealing ? 'text' : 'password';
          btn.textContent = revealing ? t('accountSec.hidePassword') : t('accountSec.showPassword');
        });
      });

      u.$('#tpChangePasswordForm', root)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (secUi.pwdBusy) return;
        const curPwd = u.$('#tpCurPwd', root)?.value || '';
        const newPwd = u.$('#tpNewPwd', root)?.value || '';
        const confirmPwd = u.$('#tpConfirmPwd', root)?.value || '';

        if (!secUi.info.isOAuthOnly && !curPwd) {
          secUi.pwdStatus = { type: 'error', text: t('accountSec.errCurrentPasswordRequired') };
          paint();
          return;
        }
        if (newPwd.length < 8) {
          secUi.pwdStatus = { type: 'error', text: t('accountSec.errPasswordMinLength') };
          paint();
          return;
        }
        if (newPwd !== confirmPwd) {
          secUi.pwdStatus = { type: 'error', text: t('accountSec.errPasswordMismatch') };
          paint();
          return;
        }

        secUi.pwdBusy = true;
        secUi.pwdStatus = null;
        paint();

        const res = EK.db && EK.db.auth && typeof EK.db.auth.changePassword === 'function'
          ? await EK.db.auth.changePassword({ currentPassword: curPwd, newPassword: newPwd, confirmPassword: confirmPwd })
          : { ok: false, code: 'GENERIC' };

        secUi.pwdBusy = false;
        if (res && res.ok) {
          const msg = res.wasOAuthSet ? t('accountSec.passwordSetSuccess') : t('accountSec.passwordUpdatedSuccess');
          secUi.pwdStatus = { type: 'success', text: msg };
          u.toast(msg, { type: 'success' });
          loadSecurityInfo();
        } else {
          const errTxt = mapTeacherSecErr(res && res.code, t);
          secUi.pwdStatus = { type: 'error', text: errTxt };
          u.toast(errTxt, { type: 'error' });
        }
        paint();
      });

      u.$('#tpChangeEmailForm', root)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (secUi.emailBusy) return;
        const newEmail = (u.$('#tpNewEmail', root)?.value || '').trim().toLowerCase();
        const curPwd = u.$('#tpEmailPwd', root)?.value || '';
        const currentEmail = String(secUi.info.email || store.get().user.email || '').trim().toLowerCase();

        if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(newEmail)) {
          secUi.emailStatus = { type: 'error', text: t('accountSec.errInvalidEmail') };
          paint();
          return;
        }
        if (newEmail === currentEmail) {
          secUi.emailStatus = { type: 'error', text: t('accountSec.errSameEmail') };
          paint();
          return;
        }
        if (!secUi.info.isOAuthOnly && !curPwd) {
          secUi.emailStatus = { type: 'error', text: t('accountSec.errCurrentPasswordRequired') };
          paint();
          return;
        }

        secUi.emailBusy = true;
        secUi.emailStatus = null;
        paint();

        const res = EK.db && EK.db.auth && typeof EK.db.auth.changeEmail === 'function'
          ? await EK.db.auth.changeEmail({ newEmail, currentPassword: curPwd })
          : { ok: false, code: 'GENERIC' };

        secUi.emailBusy = false;
        if (res && res.ok) {
          const msg = res.immediate
            ? t('accountSec.emailUpdatedImmediate', { email: res.email || newEmail })
            : t('accountSec.emailChangeSent', { email: res.pendingEmail || newEmail });
          secUi.emailStatus = { type: 'success', text: msg };
          if (!res.immediate) {
            secUi.info = { ...secUi.info, pendingNewEmail: res.pendingEmail || newEmail };
          }
          u.toast(msg, { type: 'success' });
          loadSecurityInfo();
        } else {
          const errTxt = mapTeacherSecErr(res && res.code, t);
          secUi.emailStatus = { type: 'error', text: errTxt };
          u.toast(errTxt, { type: 'error' });
        }
        paint();
      });

      u.$$('[data-tp-theme]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.getAttribute('data-tp-theme');
          if (typeof store.setThemeMode === 'function') store.setThemeMode(mode);
          paint();
        });
      });

      u.$('#tpOpenGuideBtn', root)?.addEventListener('click', () => {
        if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
          EK.onboarding.openGuideModal();
        }
      });

      u.$('#tpLogoutBtn', root)?.addEventListener('click', () => {
        if (EK.authGuard && typeof EK.authGuard.logout === 'function') {
          EK.authGuard.logout();
        }
      });

      u.icons(root);
    };

    const offTheme = typeof store.on === 'function'
      ? store.on('theme', () => { if (!disposed) paint(); })
      : null;
    const offProfile = typeof store.on === 'function'
      ? store.on('profile', () => { if (!disposed) paint(); })
      : null;

    paint();
    loadSecurityInfo();
    return () => {
      disposed = true;
      if (typeof offTheme === 'function') offTheme();
      if (typeof offProfile === 'function') offProfile();
    };
  };
})();
