// Teacher portal classes & rosters (#teacher-classes)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  EK.views.teacherClasses = function renderTeacherClasses(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const user = store.get().user || {};

    let classes = [];
    let activeClassId = '';
    let roster = [];
    let activeSubTab = 'classes';
    let activeDetailTab = 'roster'; // 'roster' | 'chat' | 'live'
    let pendingChatStudentId = '';
    let classChatCtrl = null;
    let classLiveCtrl = null;
    let liveSessionsByClass = new Map();
    let schoolOverview = null;
    let loading = true;
    let disposed = false;

    const unmountClassChat = () => {
      if (classChatCtrl) {
        try { classChatCtrl.destroy(); } catch (e) {}
        classChatCtrl = null;
      }
    };

    const unmountClassLive = () => {
      if (classLiveCtrl) {
        try { classLiveCtrl.destroy(); } catch (e) {}
        classLiveCtrl = null;
      }
    };

    const tr = (key, params, fallback) => {
      if (EK.t) {
        const val = EK.t(key, params);
        if (val && val !== key) return val;
      }
      return fallback || key;
    };

    const renderEmblem = (xp) => {
      if (EK.leagueEmblem && typeof EK.leagueEmblem.render === 'function') {
        const tier =
          (ts && typeof ts.getLeagueMetaForXp === 'function' ? ts.getLeagueMetaForXp(xp) : null) ||
          (typeof EK.getLeagueForXP === 'function' ? EK.getLeagueForXP(xp) : null) ||
          (u.getLeagueForXP ? u.getLeagueForXP(xp) : { id: 'bronze' });
        return EK.leagueEmblem.render(tier.id || 'bronze', { size: 22, showGlow: false });
      }
      return '';
    };

    const copyJoinCode = async (code) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
        }
        u.toast(`Kode kelas ${code} berhasil disalin!`, {
          type: 'success',
          sub: 'Bagikan ke siswa untuk bergabung melalui Pengaturan atau Beranda.',
        });
      } catch (e) {
        u.toast(`Kode Kelas: ${code}`, { type: 'info' });
      }
    };

    const openProjectorModal = (cls) => {
      const m = u.modal({
        size: 'md',
        html: `
          <div class="modal-head">
            <div>
              <h3 class="h-card c-ink">Tampilan Proyektor — ${u.esc(cls.name)}</h3>
              <p class="t-xs fw-6 c-muted">Minta siswa membuka EkoPuncak → Pengaturan / Beranda → Gabung Kelas.</p>
            </div>
            <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body text-center p-6">
            <div class="t-sm fw-8 c-emerald mb-2">KODE GABUNG KELAS · KELAS ${cls.grade} (${u.esc(cls.academic_year || '2026/2027')})</div>
            <div class="tp-projector-code" data-no-translate="true">${u.esc(cls.join_code)}</div>
            <div class="t-sm fw-6 c-muted mt-4">Guru Pengampu: <strong data-no-translate="true">${u.esc(user.name || 'Guru Ekonomi')}</strong></div>
            <div class="flex justify-center gap-2 mt-5">
              <button type="button" id="tpProjCopyBtn" class="btn btn-primary"><i data-lucide="copy" class="ic-sm"></i> Salin Kode</button>
              <button type="button" data-close class="btn btn-secondary">Tutup</button>
            </div>
          </div>`,
      });
      u.$('#tpProjCopyBtn', m.el)?.addEventListener('click', () => copyJoinCode(cls.join_code));
      u.icons(m.el);
    };

    const openCreateClassModal = () => {
      const m = u.modal({
        size: 'sm',
        html: `
          <div class="modal-head">
            <div>
              <h3 class="h-card c-ink">Buat Kelas / Rombel Baru</h3>
              <p class="t-xs fw-6 c-muted">Kode gabung 6 digit akan dibuat otomatis untuk siswa.</p>
            </div>
            <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
          </div>
          <form id="tpCreateClassForm" class="modal-body stack-3">
            <div>
              <label class="auth-label" for="tpClsName">Nama Rombel / Kelas</label>
              <input id="tpClsName" class="input" type="text" placeholder="Contoh: XII IPS 1 atau XI Ekonomi A" required />
            </div>
            <div class="grid-2 gap-3">
              <div>
                <label class="auth-label" for="tpClsGrade">Tingkat Kelas</label>
                <select id="tpClsGrade" class="input">
                  <option value="10">${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 10 }) : 'Kelas 10')} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(10) : 'Fase E')})</option>
                  <option value="11" selected>${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 11 }) : 'Kelas 11')} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(11) : 'Fase F1')})</option>
                  <option value="12">${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 12 }) : 'Kelas 12')} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(12) : 'Fase F2')})</option>
                </select>
              </div>
              <div>
                <label class="auth-label" for="tpClsYear">Tahun Ajaran</label>
                <input id="tpClsYear" class="input" type="text" value="2026/2027" />
              </div>
            </div>
            <div class="flex justify-end gap-2 mt-2">
              <button type="button" data-close class="btn btn-secondary">Batal</button>
              <button type="submit" id="tpClsSaveBtn" class="btn btn-primary">Buat Kelas</button>
            </div>
          </form>`,
      });
      u.$('#tpCreateClassForm', m.el)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = (u.$('#tpClsName', m.el)?.value || '').trim();
        const grade = Number(u.$('#tpClsGrade', m.el)?.value) || 11;
        const academicYear = (u.$('#tpClsYear', m.el)?.value || '2026/2027').trim();
        const btn = u.$('#tpClsSaveBtn', m.el);
        if (!name) return;
        if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan…'; }
        const res = await ts.createClass({ teacherId: user.id, name, grade, academicYear });
        if (!res.ok) {
          u.toast(res.error || 'Gagal membuat kelas.', { type: 'error' });
          if (btn) { btn.disabled = false; btn.textContent = 'Buat Kelas'; }
          return;
        }
        m.close();
        u.toast(`Kelas "${res.data.name}" dibuat! Kode: ${res.data.join_code}`, { type: 'success' });
        activeClassId = res.data.id;
        if (EK.onboarding && typeof EK.onboarding.completeTeacherStep === 'function') {
          EK.onboarding.completeTeacherStep('create_class', { classes: [res.data, ...classes] });
        }
        await loadAll();
      });
      u.icons(m.el);
      setTimeout(() => {
        try { u.$('#tpClsName', m.el)?.focus(); } catch (e) {}
      }, 80);
    };

    const openStudentDetailModal = (st) => {
      const chapters = (EK.data && Array.isArray(EK.data.CHAPTERS) ? EK.data.CHAPTERS : [])
        .filter((c) => Number(c.kelas || c.grade_level) === Number(st.grade));
      const chRows = chapters.map((c) => {
        const rec = st.chapter_quiz_scores?.[c.id];
        const sc = rec ? Math.round(Number(rec.score ?? rec.bestScore ?? 0)) : null;
        return { title: c.title, score: sc };
      });
      const m = u.modal({
        size: 'md',
        html: `
          <div class="modal-head">
            <div class="flex items-center gap-3 min-w-0">
              ${u.renderUserAvatar({ name: st.full_name, avatarInitials: st.avatar_initials, avatarUrl: st.avatar_url, avatarConfig: st.avatar_config }, 46)}
              <div class="min-w-0">
                <h3 class="h-card c-ink truncate" data-no-translate="true">${u.esc(st.full_name)}</h3>
                <div class="t-xs fw-7 c-muted truncate">${u.esc(st.school)} · Kelas ${st.grade} · ${u.esc(st.league?.name || 'Liga Perunggu')}</div>
              </div>
            </div>
            <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body stack-4">
            <div class="grid-3 gap-2">
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Total XP</div>
                <div class="fw-9 t-md c-emerald tabular">${u.num(st.xp, 0)}</div>
              </div>
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">Progres Gunung</div>
                <div class="fw-9 t-md c-ink tabular">${st.mountainsConquered}/${(EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57}</div>
              </div>
              <div class="tp-mini-stat">
                <div class="t-xs fw-7 c-muted">PDF &amp; Video</div>
                <div class="fw-9 t-md c-ink tabular">${st.completed_pdfs.length} PDF · ${st.completed_videos.length} Vid</div>
              </div>
            </div>

            <div>
              <div class="fw-8 t-sm c-ink mb-2">Penguasaan Bab &amp; Riwayat Skor Kuis (Kelas ${st.grade})</div>
              <div class="stack-2" style="max-height:280px;overflow:auto">
                ${chRows
                  .map((r) => {
                    const pill =
                      r.score == null
                        ? '<span class="tp-status-pill muted">Belum Kuis</span>'
                        : r.score >= 80
                          ? `<span class="tp-status-pill pass">Tuntas · ${r.score}</span>`
                          : `<span class="tp-status-pill remedial">Remedial · ${r.score}</span>`;
                    return `
                      <div class="flex items-center justify-between gap-2 p-2 rounded-lg" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                        <span class="t-xs fw-7 c-ink">${u.esc(r.title)}</span>
                        ${pill}
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>
          </div>
          <div class="modal-foot flex justify-end">
            <button type="button" data-close class="btn btn-secondary">Tutup</button>
          </div>`,
      });
      u.icons(m.el);
    };

    const paint = () => {
      unmountClassChat();
      unmountClassLive();
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-classes')) return;
      const activeCls = classes.find((c) => c.id === activeClassId) || classes[0] || null;
      const schoolTotal = schoolOverview?.counts?.total ?? 0;

      root.innerHTML = `
        <div class="tp-shell stack-5">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 class="h-section c-ink">Kelola Kelas &amp; Siswa Sekolah</h2>
              <p class="t-xs fw-6 c-muted">Kelola rombel dengan kode 6 digit untuk penugasan, atau pantau otomatis seluruh siswa satu sekolah (Kelas 10–12).</p>
            </div>
            <button type="button" id="tpBtnNewClass" class="btn btn-primary btn-sm">
              <i data-lucide="plus" class="ic-xs"></i> Buat Kelas Baru
            </button>
          </div>

          <!-- Sub-tab: Kelas & Rombel vs Siswa Satu Sekolah -->
          <div class="tp-subtab-bar" role="tablist" aria-label="Mode Tampilan Kelas & Siswa">
            <button type="button" class="tp-subtab-btn ${activeSubTab === 'classes' ? 'active' : ''}" data-tp-subtab="classes">
              <i data-lucide="school" class="ic-xs"></i>
              <span>Kelas &amp; Rombel (Kode 6 Digit)</span>
              <span class="tp-subtab-cnt">${classes.length}</span>
            </button>
            <button type="button" class="tp-subtab-btn ${activeSubTab === 'school' ? 'active' : ''}" data-tp-subtab="school">
              <i data-lucide="users" class="ic-xs"></i>
              <span>Siswa Satu Sekolah (Kls 10–12)</span>
              <span class="tp-subtab-cnt">${schoolTotal}</span>
            </button>
          </div>

          ${
            activeSubTab === 'school'
              ? `<section id="tpClassesSchoolStudentsSlot"></section>`
              : !classes.length && !loading
              ? `<div class="card p-6 text-center stack-3">
                   <div class="tp-empty-ico mx-auto"><i data-lucide="school" class="ic-lg c-emerald"></i></div>
                   <h3 class="h-card c-ink">Belum Ada Kelas Aktif</h3>
                   <p class="t-sm fw-6 c-muted" style="max-width:440px;margin:0 auto">
                     Buat kelas pertama Anda (misalnya <strong>XII IPS 1</strong>) untuk mendapatkan kode gabung 6 digit yang dapat langsung dibagikan ke siswa.
                   </p>
                   <div>
                     <button type="button" id="tpBtnNewClassEmpty" class="btn btn-primary">+ Buat Kelas Pertama</button>
                   </div>
                 </div>`
              : `
                <!-- Daftar Kartu Kelas -->
                <section class="tp-class-grid">
                  ${classes
                    .map((c) => {
                      const isAct = activeCls && activeCls.id === c.id;
                      return `
                        <div class="tp-class-card ${isAct ? 'active' : ''}" data-select-class="${u.esc(c.id)}">
                          <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                              <div class="flex items-center gap-1 flex-wrap">
                                <span class="tp-grade-chip">Kelas ${c.grade} · ${u.esc(c.academic_year || '2026/2027')}</span>
                                <span class="cl-live-pill is-sm ${liveSessionsByClass.has(c.id) ? '' : 'hidden'}" data-tp-cls-live="${u.esc(c.id)}">
                                  <span class="cl-live-pulse"></span> LIVE
                                </span>
                                <span class="cc-status-badge is-locked ${c.is_chat_locked ? '' : 'hidden'}" data-tp-cls-lock="${u.esc(c.id)}">
                                  <i data-lucide="lock" class="ic-xs"></i> ${u.esc(tr('classChat.lockedShort', null, 'Terkunci'))}
                                </span>
                              </div>
                              <h3 class="h-card c-ink mt-1 truncate">${u.esc(c.name)}</h3>
                            </div>
                            <button type="button" class="icon-btn" data-archive-class="${u.esc(c.id)}" title="Arsipkan Kelas">
                              <i data-lucide="archive" class="ic-xs"></i>
                            </button>
                          </div>
                          <div class="tp-code-box mt-3">
                            <div>
                              <div class="t-xs fw-7 c-muted">Kode Gabung</div>
                              <div class="tp-code-val" data-no-translate="true">${u.esc(c.join_code)}</div>
                            </div>
                            <div class="flex gap-1 flex-wrap">
                              <button type="button" class="btn btn-secondary btn-xs" data-open-class-live="${u.esc(c.id)}" title="${u.esc(tr('classLive.detailTabLive', null, 'Kelas Live'))}">
                                <i data-lucide="video" class="ic-xs"></i> Live
                              </button>
                              <button type="button" class="btn btn-secondary btn-xs" data-open-class-chat="${u.esc(c.id)}" title="${u.esc(tr('classChat.openChatBtn', null, 'Buka Chat'))}">
                                <i data-lucide="message-square" class="ic-xs"></i> Chat
                              </button>
                              <button type="button" class="btn btn-secondary btn-xs" data-copy-code="${u.esc(c.join_code)}" title="Salin Kode">
                                <i data-lucide="copy" class="ic-xs"></i> Salin
                              </button>
                              <button type="button" class="btn btn-primary btn-xs" data-projector-class="${u.esc(c.id)}" title="Tampilkan Besar di Proyektor">
                                <i data-lucide="presentation" class="ic-xs"></i> Proyektor
                              </button>
                            </div>
                          </div>
                        </div>`;
                    })
                    .join('')}
                </section>

                <!-- Detail Kelas Terpilih: Daftar Siswa & Chat Kelas Real-Time -->
                ${
                  activeCls
                    ? `<section class="card p-5 stack-4">
                         <div class="flex items-center justify-between gap-3 flex-wrap">
                           <div>
                             <h3 class="h-card c-ink" data-tp-roster-heading>${u.esc(activeCls.name)} · Kelas ${activeCls.grade} (${roster.length} siswa)</h3>
                             <p class="t-xs fw-6 c-muted">Kode Gabung: <strong data-no-translate="true">${u.esc(activeCls.join_code)}</strong> · Pantau progres siswa atau kelola Diskusi Kelas &amp; Chat Privat.</p>
                           </div>
                           <div class="flex items-center gap-2 flex-wrap">
                             <div class="tp-subtab-bar" role="tablist">
                               <button type="button" role="tab" aria-selected="${activeDetailTab === 'roster' ? 'true' : 'false'}" class="tp-subtab-btn ${activeDetailTab === 'roster' ? 'active' : ''}" data-tp-cls-detail-tab="roster">
                                 <i data-lucide="users" class="ic-xs"></i>
                                 <span>${u.esc(tr('classChat.detailTabRoster', null, 'Daftar Siswa'))}</span>
                                 <span class="tp-subtab-cnt" data-tp-roster-cnt>${roster.length}</span>
                               </button>
                               <button type="button" role="tab" aria-selected="${activeDetailTab === 'chat' ? 'true' : 'false'}" class="tp-subtab-btn ${activeDetailTab === 'chat' ? 'active' : ''}" data-tp-cls-detail-tab="chat">
                                 <i data-lucide="messages-square" class="ic-xs"></i>
                                 <span>${u.esc(tr('classChat.detailTabChat', null, 'Chat Kelas'))}</span>
                               </button>
                               <button type="button" role="tab" aria-selected="${activeDetailTab === 'live' ? 'true' : 'false'}" class="tp-subtab-btn ${activeDetailTab === 'live' ? 'active' : ''}" data-tp-cls-detail-tab="live">
                                 <i data-lucide="video" class="ic-xs"></i>
                                 <span>${u.esc(tr('classLive.detailTabLive', null, 'Kelas Live'))}</span>
                                 <span class="cl-live-dot ${liveSessionsByClass.has(activeCls.id) ? '' : 'hidden'}" data-tp-live-tab-dot></span>
                               </button>
                             </div>
                             ${
                               activeDetailTab === 'roster'
                                 ? `<button type="button" id="tpRefreshRosterBtn" class="btn btn-secondary btn-xs">
                                      <i data-lucide="refresh-cw" class="ic-xs"></i> Muat Ulang
                                    </button>`
                                 : ''
                             }
                           </div>
                         </div>

                         ${
                           activeDetailTab === 'chat'
                             ? `<div id="tpClassChatMount"></div>`
                             : activeDetailTab === 'live'
                               ? `<div id="tpClassLiveMount"></div>`
                               : loading
                             ? `<div class="t-sm fw-7 c-muted p-4 text-center">Memuat daftar siswa…</div>`
                             : !roster.length
                               ? `<div class="tp-empty-mini">
                                    <div class="fw-8 t-sm c-ink">Belum ada siswa bergabung di kelas ${u.esc(activeCls.name)}</div>
                                    <p class="t-xs fw-6 c-muted mt-1">Bagikan kode <strong data-no-translate="true">${u.esc(activeCls.join_code)}</strong> kepada siswa Anda agar mereka dapat bergabung.</p>
                                  </div>`
                               : `<div class="tp-table-wrap">
                                    <table class="tp-table">
                                      <thead>
                                        <tr>
                                          <th>Siswa</th>
                                          <th>XP &amp; Liga</th>
                                          <th>Progres Gunung</th>
                                          <th>Penguasaan</th>
                                          <th style="text-align:right">Aksi</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        ${roster
                                          .map(
                                            (st) => `
                                              <tr>
                                                <td>
                                                  <div class="flex items-center gap-2">
                                                    ${u.renderUserAvatar({ name: st.full_name, avatarInitials: st.avatar_initials, avatarUrl: st.avatar_url, avatarConfig: st.avatar_config }, 34)}
                                                    <div class="min-w-0">
                                                      <div class="fw-8 t-sm c-ink" data-no-translate="true">${u.esc(st.full_name)}</div>
                                                      <div class="t-xs fw-6 c-muted">${u.esc(st.email || st.school)}</div>
                                                    </div>
                                                  </div>
                                                </td>
                                                <td>
                                                  <div class="flex items-center gap-2">
                                                    ${renderEmblem(st.xp)}
                                                    <div>
                                                      <div class="fw-8 t-sm c-ink tabular">${u.num(st.xp, 0)} XP</div>
                                                      <div class="t-xs fw-6 c-muted">${u.esc(st.league?.name || 'Liga Perunggu')}</div>
                                                    </div>
                                                  </div>
                                                </td>
                                                <td>
                                                  <span class="badge badge-emerald">${st.mountainsConquered}/${(EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57} Gunung</span>
                                                </td>
                                                <td>
                                                  <div class="fw-8 t-sm c-ink tabular">${st.masteryPct}%</div>
                                                  <div class="t-xs fw-6 c-muted">${st.completed_pdfs.length} PDF · ${st.completed_videos.length} Vid</div>
                                                </td>
                                                <td style="text-align:right;white-space:nowrap">
                                                  <button type="button" class="btn btn-secondary btn-xs" data-chat-student="${u.esc(st.student_id)}" title="Chat Privat dengan ${u.esc(st.full_name)}">
                                                    <i data-lucide="message-circle" class="ic-xs"></i> Chat
                                                  </button>
                                                  <button type="button" class="btn btn-secondary btn-xs" style="margin-left:4px" data-detail-student="${u.esc(st.student_id)}">Lihat Detail Progres</button>
                                                  <button type="button" class="btn btn-xs" style="background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;margin-left:4px" data-remove-student="${u.esc(st.student_id)}" title="Keluarkan dari kelas">Keluarkan</button>
                                                </td>
                                              </tr>`
                                          )
                                          .join('')}
                                      </tbody>
                                    </table>
                                  </div>`
                         }
                       </section>`
                    : ''
                }
              `
          }
        </div>`;

      u.$('#tpBtnNewClass', root)?.addEventListener('click', openCreateClassModal);
      u.$('#tpBtnNewClassEmpty', root)?.addEventListener('click', openCreateClassModal);
      u.$('#tpRefreshRosterBtn', root)?.addEventListener('click', () => loadRoster());

      u.$$('[data-tp-subtab]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-tp-subtab');
          if (next && next !== activeSubTab) {
            activeSubTab = next;
            paint();
          }
        });
      });

      const schoolSlot = u.$('#tpClassesSchoolStudentsSlot', root);
      if (schoolSlot && ts && typeof ts.mountSchoolStudentsPanel === 'function') {
        const curUser = store.get().user || user;
        ts.mountSchoolStudentsPanel(schoolSlot, {
          preloaded: schoolOverview,
          schoolName: curUser.schoolName || curUser.school || '',
          onRefresh: () => loadAll(),
        });
      }

      u.$$('[data-select-class]', root).forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          const cid = card.getAttribute('data-select-class');
          if (cid && cid !== activeClassId) {
            activeClassId = cid;
            loadRoster();
          }
        });
      });

      u.$$('[data-copy-code]', root).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyJoinCode(btn.getAttribute('data-copy-code'));
        });
      });

      u.$$('[data-projector-class]', root).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const cls = classes.find((c) => c.id === btn.getAttribute('data-projector-class'));
          if (cls) openProjectorModal(cls);
        });
      });

      u.$$('[data-archive-class]', root).forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const cid = btn.getAttribute('data-archive-class');
          const cls = classes.find((c) => c.id === cid);
          if (!cls) return;
          if (!window.confirm(`Arsipkan kelas "${cls.name}"?`)) return;
          await ts.archiveClass(cid, user.id);
          u.toast(`Kelas "${cls.name}" diarsipkan.`, { type: 'info' });
          if (activeClassId === cid) activeClassId = '';
          await loadAll();
        });
      });

      u.$$('[data-tp-cls-detail-tab]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('data-tp-cls-detail-tab');
          if ((next === 'roster' || next === 'chat' || next === 'live') && next !== activeDetailTab) {
            pendingChatStudentId = '';
            activeDetailTab = next;
            paint();
          }
        });
      });

      u.$$('[data-open-class-live]', root).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const cid = btn.getAttribute('data-open-class-live');
          if (!cid) return;
          pendingChatStudentId = '';
          activeDetailTab = 'live';
          if (cid !== activeClassId) {
            activeClassId = cid;
            loadRoster();
          } else {
            paint();
          }
        });
      });

      u.$$('[data-open-class-chat]', root).forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const cid = btn.getAttribute('data-open-class-chat');
          if (!cid) return;
          pendingChatStudentId = '';
          activeDetailTab = 'chat';
          if (cid !== activeClassId) {
            activeClassId = cid;
            loadRoster();
          } else {
            paint();
          }
        });
      });

      u.$$('[data-chat-student]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-chat-student');
          if (!sid) return;
          pendingChatStudentId = sid;
          activeDetailTab = 'chat';
          paint();
        });
      });

      u.$$('[data-detail-student]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = roster.find((s) => s.student_id === btn.getAttribute('data-detail-student'));
          if (st) openStudentDetailModal(st);
        });
      });

      u.$$('[data-remove-student]', root).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const sid = btn.getAttribute('data-remove-student');
          const st = roster.find((s) => s.student_id === sid);
          if (!activeCls || !st) return;
          if (!window.confirm(`Keluarkan ${st.full_name} dari kelas ${activeCls.name}?`)) return;
          await ts.removeClassMember(activeCls.id, sid);
          u.toast(`${st.full_name} telah dikeluarkan dari kelas.`, { type: 'info' });
          await loadRoster();
        });
      });

      u.icons(root);

      if (activeSubTab === 'classes' && activeCls && activeDetailTab === 'chat' && EK.classChatPanel) {
        const chatMount = u.$('#tpClassChatMount', root);
        if (chatMount) {
          if (loading) {
            chatMount.innerHTML = `<div class="t-sm fw-7 c-muted p-4 text-center">${u.esc(tr('classChat.loading', null, 'Memuat percakapan…'))}</div>`;
          } else {
            const initSid = pendingChatStudentId;
            pendingChatStudentId = '';
            classChatCtrl = EK.classChatPanel.mount(chatMount, {
              classObj: activeCls,
              user: store.get().user || user,
              roster,
              initialMode: initSid ? 'private' : 'group',
              initialStudentId: initSid,
              onLockChanged: (locked) => {
                activeCls.is_chat_locked = locked;
                const lockBadge = u.$(`[data-tp-cls-lock="${activeCls.id}"]`, root);
                if (lockBadge) lockBadge.classList.toggle('hidden', !locked);
              },
            });
          }
        }
      } else if (activeSubTab === 'classes' && activeCls && activeDetailTab === 'live' && EK.classLivePanel) {
        const liveMount = u.$('#tpClassLiveMount', root);
        if (liveMount) {
          if (loading) {
            liveMount.innerHTML = `<div class="t-sm fw-7 c-muted p-4 text-center">${u.esc(tr('classLive.loading', null, 'Memuat status Kelas Live…'))}</div>`;
          } else {
            classLiveCtrl = EK.classLivePanel.mount(liveMount, {
              classObj: activeCls,
              user: store.get().user || user,
              roster,
              onSessionStateChanged: (sess) => {
                if (sess && sess.status === 'live') {
                  liveSessionsByClass.set(activeCls.id, sess);
                } else {
                  liveSessionsByClass.delete(activeCls.id);
                }
                const liveBadge = u.$(`[data-tp-cls-live="${activeCls.id}"]`, root);
                if (liveBadge) liveBadge.classList.toggle('hidden', !liveSessionsByClass.has(activeCls.id));
                const liveDot = u.$('[data-tp-live-tab-dot]', root);
                if (liveDot) liveDot.classList.toggle('hidden', !liveSessionsByClass.has(activeCls.id));
              },
            });
          }
        }
      }
    };

    let unsubClassMembers = null;
    let silentRefreshTimer = null;
    let lastSilentRefreshAt = 0;

    const cleanupMembersSub = () => {
      if (silentRefreshTimer) {
        clearTimeout(silentRefreshTimer);
        silentRefreshTimer = null;
      }
      if (unsubClassMembers) {
        try { unsubClassMembers(); } catch (e) {}
        unsubClassMembers = null;
      }
    };

    const refreshRosterSilently = async ({ includeSchool = false } = {}) => {
      if (disposed || !activeClassId) return;
      lastSilentRefreshAt = Date.now();
      try {
        const nextRoster = await ts.getClassStudentsWithProgress(activeClassId);
        if (disposed) return;
        const prevIds = roster.map((s) => String(s.student_id)).sort().join(',');
        const nextIds = (nextRoster || []).map((s) => String(s.student_id)).sort().join(',');
        roster = Array.isArray(nextRoster) ? nextRoster : [];

        if (includeSchool && typeof ts.getSchoolStudentsOverview === 'function') {
          const nextSchool = await ts.getSchoolStudentsOverview(null).catch(() => null);
          if (!disposed && nextSchool) schoolOverview = nextSchool;
        }

        const activeCls = classes.find((c) => c.id === activeClassId) || null;
        if (activeSubTab === 'classes' && activeDetailTab === 'roster') {
          paint();
        } else {
          /* Saat berada di tab Chat / Live, perbarui badge jumlah siswa & roster chat tanpa membongkar input chat */
          if (activeCls) {
            const headEl = u.$('[data-tp-roster-heading]', root);
            if (headEl) headEl.textContent = `${activeCls.name} · Kelas ${activeCls.grade} (${roster.length} siswa)`;
          }
          const cntEl = u.$('[data-tp-roster-cnt]', root);
          if (cntEl) cntEl.textContent = String(roster.length);
          if (classChatCtrl && typeof classChatCtrl.updateRoster === 'function') {
            classChatCtrl.updateRoster(roster);
          }
        }
        if (prevIds !== nextIds && roster.length > 0 && prevIds.split(',').filter(Boolean).length < roster.length) {
          u.toast(`Daftar siswa diperbarui (${roster.length} siswa bergabung).`, { type: 'success' });
        }
      } catch (e) {}
    };

    const scheduleSilentRefresh = ({ includeSchool = false } = {}) => {
      if (disposed) return;
      if (silentRefreshTimer) clearTimeout(silentRefreshTimer);
      silentRefreshTimer = setTimeout(() => {
        silentRefreshTimer = null;
        refreshRosterSilently({ includeSchool });
      }, 350);
    };

    const bindClassMembersRealtime = () => {
      cleanupMembersSub();
      if (disposed || !classes.length || typeof ts.subscribeClassMembers !== 'function') return;
      unsubClassMembers = ts.subscribeClassMembers(
        classes.map((c) => c.id),
        () => {
          scheduleSilentRefresh({ includeSchool: true });
        }
      );
    };

    const onWindowFocusOrVisible = () => {
      if (disposed) return;
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastSilentRefreshAt < 4000) return;
      refreshRosterSilently({ includeSchool: activeSubTab === 'school' });
    };
    window.addEventListener('focus', onWindowFocusOrVisible);
    document.addEventListener('visibilitychange', onWindowFocusOrVisible);

    const loadRoster = async () => {
      if (!activeClassId) {
        roster = [];
        paint();
        return;
      }
      loading = true;
      paint();
      try {
        roster = await ts.getClassStudentsWithProgress(activeClassId);
      } finally {
        loading = false;
        paint();
      }
    };

    const loadAll = async () => {
      loading = true;
      paint();
      try {
        const [clsList, schoolRes] = await Promise.all([
          ts.listTeacherClasses(user.id),
          typeof ts.getSchoolStudentsOverview === 'function' ? ts.getSchoolStudentsOverview(null) : Promise.resolve(null),
        ]);
        classes = clsList || [];
        schoolOverview = schoolRes;
        if (!activeClassId && classes.length) activeClassId = classes[0].id;
        if (activeClassId && !classes.some((c) => c.id === activeClassId)) {
          activeClassId = classes[0]?.id || '';
        }
        roster = activeClassId ? await ts.getClassStudentsWithProgress(activeClassId) : [];
        bindClassMembersRealtime();
        if (classes.length && EK.classLiveService) {
          const liveRes = await EK.classLiveService.fetchActiveSessionsForClasses(classes.map((c) => c.id));
          if (!disposed && liveRes && liveRes.ok && liveRes.map) {
            liveSessionsByClass = liveRes.map;
          }
        } else {
          liveSessionsByClass.clear();
        }
      } finally {
        loading = false;
        if (EK.onboarding && typeof EK.onboarding.syncTeacherContext === 'function') {
          EK.onboarding.syncTeacherContext({ classes });
        }
        paint();
      }
    };

    loadAll();
    if (EK.teacherOnboardingOpenCreateClass) {
      EK.teacherOnboardingOpenCreateClass = false;
      setTimeout(() => {
        if (!disposed) openCreateClassModal();
      }, 90);
    }
    return () => {
      disposed = true;
      cleanupMembersSub();
      window.removeEventListener('focus', onWindowFocusOrVisible);
      document.removeEventListener('visibilitychange', onWindowFocusOrVisible);
      unmountClassChat();
      unmountClassLive();
    };
  };
})();
