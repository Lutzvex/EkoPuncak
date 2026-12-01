/* ==========================================================================
   EkoPuncak Portal Guru (Web) — Profil & Pengaturan Guru
   File: src/views/teacher/teacher-profile-view.js
   - <TeacherAvatar /> + Modal Ubah Foto Profil Guru (Upload / Biru / Merah / Hapus)
   - NUPTK (16 digit), NIP (opsional), Nama Sekolah, Fokus Mapel, Tema & Logout
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  EK.views.teacherProfile = function renderTeacherProfile(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;

    let disposed = false;

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-profile')) return;
      const S = store.get();
      const user = S.user || {};
      const curTheme = (S.prefs && S.prefs.theme_mode) || 'light';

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

          <!-- Tampilan & Keluar -->
          <section class="card p-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div class="fw-8 t-sm c-ink">Tampilan Aplikasi</div>
              <div class="t-xs fw-6 c-muted">Pilih tema terang atau gelap yang nyaman di mata.</div>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" class="btn btn-sm ${curTheme === 'light' ? 'btn-primary' : 'btn-secondary'}" data-tp-theme="light">Terang</button>
              <button type="button" class="btn btn-sm ${curTheme === 'dark' ? 'btn-primary' : 'btn-secondary'}" data-tp-theme="dark">Gelap</button>
              <button type="button" id="tpLogoutBtn" class="btn btn-sm" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;margin-left:8px">
                <i data-lucide="log-out" class="ic-xs"></i> Keluar Akun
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

      u.$$('[data-tp-theme]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.getAttribute('data-tp-theme');
          if (typeof store.setThemeMode === 'function') store.setThemeMode(mode);
          paint();
        });
      });

      u.$('#tpLogoutBtn', root)?.addEventListener('click', () => {
        if (EK.authGuard && typeof EK.authGuard.logout === 'function') {
          EK.authGuard.logout();
        }
      });

      u.icons(root);
    };

    paint();
    return () => {
      disposed = true;
    };
  };
})();
