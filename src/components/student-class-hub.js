/* ==========================================================================
   EkoPuncak — Integrasi Koneksi Kelas Guru di Sisi Siswa (Web)
   File: src/components/student-class-hub.js
   - 1) Gabung Kelas dengan Kode 6 Digit (di Pengaturan & kartu ringan di Beranda)
   - 2) Kartu "Tugas & Pengumuman Guru" di bagian atas Beranda siswa
   - 3) Modal Pengerjaan Tugas (`Kerjakan Tugas →`) mendukung Pilihan Ganda A–E
        & Tabel Benar/Salah lalu menyimpan skor ke `assignment_submissions`.
   - TIDAK mengubah layout inti maupun progres siswa yang sudah berjalan!
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  function openAssignmentQuizModal(assignment, onSubmitted) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    if (!u || !ts || !assignment) return;

    const questions = ts.resolveQuestionsForAssignment(assignment);
    if (!questions.length) {
      u.toast('Tugas ini belum memiliki butir soal yang dapat dibuka.', { type: 'warning' });
      return;
    }

    const user = store.get().user || {};
    const answers = {};
    let idx = 0;
    let remainingSec = Math.max(60, (Number(assignment.duration_minutes) || 45) * 60);
    let finished = false;
    let timerId = null;

    const m = u.modal({
      size: 'lg',
      html: `<div id="stuAsgQuizHost"></div>`,
    });
    const host = u.$('#stuAsgQuizHost', m.el);

    const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    const gradeAndSubmit = async () => {
      if (finished) return;
      finished = true;
      if (timerId) clearInterval(timerId);
      let correctCount = 0;
      questions.forEach((q) => {
        const ans = answers[q.id];
        if (q.question_type === 'true_false_table') {
          const sts = Array.isArray(q.statements) ? q.statements : [];
          const ok = sts.length > 0 && sts.every((st, i) => ans && ans[i] === Boolean(st.is_true));
          if (ok) correctCount += 1;
        } else {
          const expected = Number(q.answer_index ?? q.a ?? 0);
          if (Number(ans) === expected) correctCount += 1;
        }
      });
      const score = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      const kktp = Number(assignment.kktp_score ?? 80);
      const passed = score >= kktp;

      await ts.submitAssignmentResult({
        assignmentId: assignment.id,
        studentId: user.id,
        score,
        correctCount,
        totalQuestions: questions.length,
        answers,
      });

      if (host) {
        host.innerHTML = `
          <div class="modal-head">
            <h3 class="h-card c-ink">Hasil Tugas: ${u.esc(assignment.title)}</h3>
            <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body text-center p-6 stack-3">
            <div class="fw-9" style="font-size:44px;color:${passed ? '#059669' : '#DC2626'}">${score}</div>
            <div class="t-md fw-8 c-ink">${passed ? 'Tuntas (Memenuhi KKTP)' : 'Belum Mencapai KKTP — Ayo Latihan Lagi!'}</div>
            <div class="t-sm fw-6 c-muted">Benar ${correctCount} dari ${questions.length} soal · Batas KKTP: ${kktp}</div>
            <div class="pt-3">
              <button type="button" data-close class="btn btn-primary">Selesai &amp; Kembali ke Beranda</button>
            </div>
          </div>`;
        u.icons(host);
      }
      u.toast(`Nilai tugas tersimpan (${score})!`, { type: passed ? 'success' : 'info' });
      if (typeof onSubmitted === 'function') onSubmitted();
    };

    const renderQuestion = () => {
      if (!host || finished) return;
      const q = questions[idx];
      const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []);
      const curAns = answers[q.id];

      host.innerHTML = `
        <div class="modal-head">
          <div class="min-w-0 flex-1">
            <div class="t-xs fw-8 c-emerald">TUGAS GURU · Soal ${idx + 1} dari ${questions.length}</div>
            <h3 class="h-card c-ink truncate">${u.esc(assignment.title)}</h3>
          </div>
          <span class="badge badge-emerald tabular" id="stuAsgClock">${fmtTime(remainingSec)}</span>
          <button type="button" id="stuAsgAbortBtn" class="icon-btn"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-4">
          <div class="t-md fw-7 c-ink" style="line-height:1.6">${u.esc(q.question_text || q.q || '')}</div>
          ${(() => {
            const safeImg = u.safeUrl ? u.safeUrl(q.image_url, { allowDataImage: true }) : '';
            return safeImg ? `<img src="${u.esc(safeImg)}" alt="Gambar soal" style="max-height:220px;border-radius:12px;border:1px solid var(--border,#E2E8F0)" />` : '';
          })()}

          ${
            q.question_type === 'true_false_table'
              ? `<div class="stack-2">
                   ${(q.statements || [])
                     .map((st, si) => {
                       const picked = curAns && curAns[si];
                       return `
                         <div class="flex items-center justify-between gap-3 p-3 rounded-xl" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                           <span class="t-sm fw-6 c-ink flex-1">${si + 1}. ${u.esc(st.text)}</span>
                           <div class="flex gap-1">
                             <button type="button" class="btn btn-xs ${picked === true ? 'btn-primary' : 'btn-secondary'}" data-tf-row="${si}" data-tf-val="true">Benar</button>
                             <button type="button" class="btn btn-xs ${picked === false ? 'btn-primary' : 'btn-secondary'}" data-tf-row="${si}" data-tf-val="false">Salah</button>
                           </div>
                         </div>`;
                     })
                     .join('')}
                 </div>`
              : `<div class="stack-2">
                   ${opts
                     .map((opt, oi) => {
                       const active = Number(curAns) === oi;
                       return `
                         <button type="button" class="btn w-full ${active ? 'btn-primary' : 'btn-secondary'}" style="justify-content:flex-start;text-align:left;height:auto;padding:11px 14px" data-mcq-opt="${oi}">
                           <span class="fw-9" style="margin-right:8px">${String.fromCharCode(65 + oi)}.</span>
                           <span>${u.esc(opt)}</span>
                         </button>`;
                     })
                     .join('')}
                 </div>`
          }
        </div>
        <div class="modal-foot flex items-center justify-between gap-2">
          <button type="button" id="stuAsgPrevBtn" class="btn btn-secondary btn-sm" ${idx === 0 ? 'disabled' : ''}>← Sebelumnya</button>
          <div class="flex gap-2">
            ${
              idx < questions.length - 1
                ? '<button type="button" id="stuAsgNextBtn" class="btn btn-primary btn-sm">Selanjutnya →</button>'
                : '<button type="button" id="stuAsgFinishBtn" class="btn btn-primary btn-sm">Kumpulkan Tugas ✓</button>'
            }
          </div>
        </div>`;

      u.$('#stuAsgAbortBtn', host)?.addEventListener('click', () => {
        if (timerId) clearInterval(timerId);
        m.close();
      });
      u.$$('[data-mcq-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[q.id] = Number(btn.getAttribute('data-mcq-opt'));
          renderQuestion();
        });
      });
      u.$$('[data-tf-row]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const rowIdx = Number(btn.getAttribute('data-tf-row'));
          const val = btn.getAttribute('data-tf-val') === 'true';
          answers[q.id] = { ...(answers[q.id] || {}), [rowIdx]: val };
          renderQuestion();
        });
      });
      u.$('#stuAsgPrevBtn', host)?.addEventListener('click', () => { if (idx > 0) { idx -= 1; renderQuestion(); } });
      u.$('#stuAsgNextBtn', host)?.addEventListener('click', () => { if (idx < questions.length - 1) { idx += 1; renderQuestion(); } });
      u.$('#stuAsgFinishBtn', host)?.addEventListener('click', () => gradeAndSubmit());
      u.icons(host);
    };

    timerId = setInterval(() => {
      remainingSec = Math.max(0, remainingSec - 1);
      const clock = u.$('#stuAsgClock', m.el);
      if (clock) clock.textContent = fmtTime(remainingSec);
      if (remainingSec <= 0) gradeAndSubmit();
    }, 1000);

    renderQuestion();
  }

  function renderJoinResultToast(res) {
    const u = EK.u;
    if (!res.ok) {
      u.toast(res.error || 'Kode kelas tidak ditemukan.', { type: 'error' });
      return;
    }
    const d = res.data || {};
    u.toast(`Berhasil bergabung ke ${d.class_name || 'Kelas'}!`, {
      type: 'success',
      sub: `Guru: ${d.teacher_name || 'Guru Ekonomi'} · Kelas ${d.grade || ''}`,
    });
  }

  /**
   * Slot ringkas di bagian atas Dashboard Siswa (`dashboard-view.js`):
   * - Belum gabung kelas -> kartu compact opsional input kode 6 digit
   * - Sudah gabung kelas -> banner prioritas "Tugas & Pengumuman Guru"
   */
  async function renderDashboardSlot(slotEl) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    if (!slotEl || !store || !ts) return;
    const user = store.get().user || {};
    if (!user.id || user.role === 'teacher') {
      slotEl.innerHTML = '';
      return;
    }

    const feed = await ts.loadStudentClassFeed(user.id);
    if (!feed.classes.length) {
      slotEl.innerHTML = `
        <div class="card p-4 flex items-center justify-between gap-3 flex-wrap stu-join-strip">
          <div class="flex items-center gap-3 min-w-0">
            <span class="ico-box emerald"><i data-lucide="graduation-cap" class="ic-sm"></i></span>
            <div class="min-w-0">
              <div class="fw-8 t-sm c-ink">Terhubung ke Kelas Gurumu?</div>
              <div class="t-xs fw-6 c-muted">Masukkan kode kelas 6 digit dari guru Ekonomimu untuk menerima tugas &amp; pengumuman.</div>
            </div>
          </div>
          <form id="stuDashJoinForm" class="flex items-center gap-2">
            <input id="stuDashJoinCode" class="input" maxlength="6" placeholder="Kode 6 digit (EKO24A)" style="width:170px;height:36px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" />
            <button type="submit" class="btn btn-primary btn-sm">Gabung</button>
          </form>
        </div>`;

      u.$('#stuDashJoinForm', slotEl)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = u.$('#stuDashJoinCode', slotEl)?.value || '';
        const res = await ts.joinClassByCode(code, user);
        renderJoinResultToast(res);
        if (res.ok) renderDashboardSlot(slotEl);
      });
      u.icons(slotEl);
      return;
    }

    const subByAsg = new Map(feed.submissions.map((s) => [s.assignment_id, s]));
    const primaryCls = feed.classes[0];
    const pendingAsg = feed.assignments.filter((a) => !subByAsg.has(a.id));
    const latestAnn = feed.announcements.slice(0, 2);

    slotEl.innerHTML = `
      <div class="card p-4 stack-3 stu-teacher-card">
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3 min-w-0">
            ${
              EK.teacherAvatar
                ? EK.teacherAvatar.render(
                    {
                      role: 'teacher',
                      name: primaryCls.teacher_name,
                      teacherAvatarBg: primaryCls.teacher_avatar_bg,
                      avatarUrl: primaryCls.teacher_avatar_url,
                      avatarConfig: primaryCls.teacher_avatar_config,
                    },
                    40,
                    { showBadge: true }
                  )
                : ''
            }
            <div class="min-w-0">
              <div class="t-xs fw-8 c-emerald">TUGAS &amp; PENGUMUMAN GURU · ${u.esc(primaryCls.name)}</div>
              <div class="flex items-center gap-2 flex-wrap">
                <div class="fw-8 t-sm c-ink truncate" data-no-translate="true">${u.esc(primaryCls.teacher_name || 'Guru Ekonomi')}</div>
                ${
                  ts && typeof ts.renderVerificationBadgeHtml === 'function'
                    ? ts.renderVerificationBadgeHtml(
                        {
                          verificationStatus: primaryCls.teacher_verification_status,
                          teacherAsnType: primaryCls.teacher_asn_type,
                        },
                        { compact: true }
                      )
                    : ''
                }
              </div>
            </div>
          </div>
          <span class="badge badge-emerald">${pendingAsg.length} Tugas Menunggu</span>
        </div>

        ${
          feed.assignments.length
            ? `<div class="stack-2">
                 ${feed.assignments
                   .slice(0, 3)
                   .map((a) => {
                     const sub = subByAsg.get(a.id);
                     return `
                       <div class="flex items-center justify-between gap-3 p-3 rounded-xl flex-wrap" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                         <div class="min-w-0 flex-1">
                           <div class="fw-8 t-sm c-ink truncate">${u.esc(a.title)}</div>
                           <div class="t-xs fw-6 c-muted">
                             ${u.esc(a.class_name)} · KKTP ${a.kktp_score ?? 80} · ${a.duration_minutes || 45} mnt
                             ${sub ? ` · <strong class="c-emerald">Skor: ${Math.round(Number(sub.score) || 0)}</strong>` : ''}
                           </div>
                         </div>
                         <button type="button" class="btn ${sub ? 'btn-secondary' : 'btn-primary'} btn-xs" data-do-asg="${u.esc(a.id)}">
                           ${sub ? 'Ulangi Tugas' : 'Kerjakan Tugas →'}
                         </button>
                       </div>`;
                   })
                   .join('')}
               </div>`
            : '<div class="t-xs fw-6 c-muted">Belum ada tugas baru dari gurumu.</div>'
        }

        ${
          latestAnn.length
            ? `<div class="stack-2 pt-1" style="border-top:1px solid var(--border,#E2E8F0)">
                 ${latestAnn
                   .map(
                     (an) => `
                       <div class="flex items-start justify-between gap-2">
                         <div class="min-w-0 flex-1">
                           <div class="t-xs fw-8 c-ink">📢 ${u.esc(an.title)}</div>
                           ${an.body ? `<div class="t-xs fw-6 c-muted">${u.esc(an.body)}</div>` : ''}
                         </div>
                         ${
                           (() => {
                             const safeAttach = u.safeUrl ? u.safeUrl(an.attachment_url, { allowDataImage: true, allowDataPdf: true }) : '';
                             return safeAttach
                               ? `<a href="${u.esc(safeAttach)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">Unduh Lampiran</a>`
                               : '';
                           })()
                         }
                       </div>`
                   )
                   .join('')}
               </div>`
            : ''
        }
      </div>`;

    u.$$('[data-do-asg]', slotEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const asg = feed.assignments.find((a) => a.id === btn.getAttribute('data-do-asg'));
        if (asg) openAssignmentQuizModal(asg, () => renderDashboardSlot(slotEl));
      });
    });
    u.icons(slotEl);
  }

  /**
   * Kartu "Kelas & Guru Saya" di Pengaturan Siswa (`settings-view.js`).
   */
  async function renderSettingsCard(containerEl) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    if (!containerEl || !store || !ts) return;
    const user = store.get().user || {};
    if (!user.id || user.role === 'teacher') return;

    const joined = await ts.listStudentJoinedClasses(user.id);
    containerEl.innerHTML = `
      <div class="card p-5 stack-4">
        <div>
          <h3 class="h-card c-ink flex items-center gap-2"><i data-lucide="graduation-cap" class="ic-sm c-emerald"></i> Kelas &amp; Guru Saya</h3>
          <p class="t-xs fw-6 c-muted mt-1">Masukkan kode 6 digit dari guru Ekonomimu untuk terhubung ke rombel sekolah.</p>
        </div>

        <form id="stuSetJoinForm" class="flex items-center gap-2 flex-wrap">
          <input id="stuSetJoinCode" class="input" maxlength="6" placeholder="Masukkan kode 6 digit (mis. EKO24A)" style="max-width:260px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" required />
          <button type="submit" class="btn btn-primary btn-sm">Gabung Kelas</button>
        </form>

        ${
          joined.length
            ? `<div class="stack-2">
                 ${joined
                   .map(
                     (c) => `
                       <div class="flex items-center gap-3 p-3 rounded-xl" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                         ${
                           EK.teacherAvatar
                             ? EK.teacherAvatar.render(
                                 {
                                   role: 'teacher',
                                   name: c.teacher_name,
                                   teacherAvatarBg: c.teacher_avatar_bg,
                                   avatarUrl: c.teacher_avatar_url,
                                   avatarConfig: c.teacher_avatar_config,
                                 },
                                 42,
                                 { showBadge: true }
                               )
                             : ''
                         }
                         <div class="min-w-0 flex-1">
                           <div class="fw-8 t-sm c-ink">${u.esc(c.name)} <span class="tp-grade-chip">Kelas ${c.grade}</span></div>
                           <div class="flex items-center gap-2 flex-wrap mt-1">
                             <span class="t-xs fw-6 c-muted" data-no-translate="true">${u.esc(c.teacher_name)} · ${u.esc(c.teacher_school || '')}</span>
                             ${
                               ts && typeof ts.renderVerificationBadgeHtml === 'function'
                                 ? ts.renderVerificationBadgeHtml(
                                     {
                                       verificationStatus: c.teacher_verification_status,
                                       teacherAsnType: c.teacher_asn_type,
                                     },
                                     { compact: true }
                                   )
                                 : ''
                             }
                           </div>
                         </div>
                         <span class="badge badge-emerald" data-no-translate="true">${u.esc(c.join_code)}</span>
                       </div>`
                   )
                   .join('')}
               </div>`
            : '<div class="t-xs fw-6 c-muted">Kamu belum tergabung ke kelas guru mana pun.</div>'
        }
      </div>`;

    u.$('#stuSetJoinForm', containerEl)?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = u.$('#stuSetJoinCode', containerEl)?.value || '';
      const res = await ts.joinClassByCode(code, user);
      renderJoinResultToast(res);
      if (res.ok) renderSettingsCard(containerEl);
    });
    u.icons(containerEl);
  }

  EK.studentClassHub = {
    openAssignmentQuizModal,
    renderDashboardSlot,
    renderSettingsCard,
  };
})();
