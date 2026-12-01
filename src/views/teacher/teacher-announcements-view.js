/* ==========================================================================
   EkoPuncak Portal Guru (Web) — Modul 5: Materi & Pengumuman Kelas
   File: src/views/teacher/teacher-announcements-view.js
   - Kirim pengumuman ke rombel tertentu dengan opsi unggah PDF/LKS tambahan
     ke Supabase Storage bucket `class-materials`
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  EK.views.teacherAnnouncements = function renderTeacherAnnouncements(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const user = store.get().user || {};

    let classes = [];
    let announcements = [];
    let selectedClassId = '';
    let attachUrl = '';
    let attachName = '';
    let uploading = false;
    let disposed = false;

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-announcements')) return;
      const classMap = new Map(classes.map((c) => [c.id, c]));

      root.innerHTML = `
        <div class="tp-shell stack-5">
          <div>
            <h2 class="h-section c-ink">Materi &amp; Pengumuman Kelas</h2>
            <p class="t-xs fw-6 c-muted">Kirim pengumuman jadwal ulangan, catatan penting, atau lampirkan LKS/PDF tambahan untuk siswa.</p>
          </div>

          <section class="card p-5 stack-4">
            <h3 class="h-card c-ink">Buat Pengumuman / Bagikan Lampiran PDF</h3>
            <form id="tpAnnForm" class="stack-3">
              <div class="grid-2 gap-3">
                <div>
                  <label class="auth-label" for="tpAnnClass">Target Kelas</label>
                  <select id="tpAnnClass" class="input" required>
                    ${
                      classes.length
                        ? classes
                            .map(
                              (c) =>
                                `<option value="${u.esc(c.id)}" ${selectedClassId === c.id ? 'selected' : ''}>${u.esc(c.name)} (Kelas ${c.grade})</option>`
                            )
                            .join('')
                        : '<option value="">Buat kelas terlebih dahulu di menu Kelola Kelas</option>'
                    }
                  </select>
                </div>
                <div>
                  <label class="auth-label" for="tpAnnTitle">Judul Pengumuman</label>
                  <input id="tpAnnTitle" class="input" type="text" placeholder="Contoh: Jadwal Ulangan Harian Bab Inflasi &amp; LKS" required />
                </div>
              </div>

              <div>
                <label class="auth-label" for="tpAnnBody">Isi Pesan / Catatan untuk Siswa</label>
                <textarea id="tpAnnBody" class="input" rows="3" style="height:auto;padding:10px" placeholder="Tulis informasi penting, instruksi tugas, atau rangkuman materi..."></textarea>
              </div>

              <div class="flex items-center justify-between gap-3 flex-wrap p-3 rounded-xl" style="background:var(--surface-soft,#F8FAFC);border:1px dashed var(--border,#CBD5E1)">
                <div class="flex items-center gap-2 min-w-0">
                  <i data-lucide="paperclip" class="ic-sm c-emerald"></i>
                  <span class="t-xs fw-7 c-ink truncate" id="tpAnnAttachLabel">
                    ${attachName ? `Lampiran siap: ${u.esc(attachName)}` : 'Lampiran PDF / LKS / Gambar (Opsional, maks. 10 MB)'}
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <input type="file" id="tpAnnFileInp" accept="application/pdf,image/jpeg,image/png,image/webp" style="display:none" />
                  <button type="button" id="tpAnnPickFileBtn" class="btn btn-secondary btn-xs" ${uploading ? 'disabled' : ''}>
                    <i data-lucide="upload" class="ic-xs"></i> ${uploading ? 'Mengunggah…' : 'Pilih File PDF/LKS'}
                  </button>
                  ${
                    attachName
                      ? '<button type="button" id="tpAnnClearFileBtn" class="btn btn-xs" style="color:#DC2626">Hapus</button>'
                      : ''
                  }
                </div>
              </div>

              <div class="flex justify-end">
                <button type="submit" id="tpAnnSubmitBtn" class="btn btn-primary" ${!classes.length ? 'disabled' : ''}>
                  <i data-lucide="send" class="ic-sm"></i> Kirim Pengumuman ke Kelas
                </button>
              </div>
            </form>
          </section>

          <section class="stack-3">
            <h3 class="h-card c-ink">Riwayat Pengumuman &amp; Materi (${announcements.length})</h3>
            ${
              !announcements.length
                ? `<div class="card p-6 text-center">
                     <div class="fw-8 t-sm c-ink">Belum ada pengumuman terkirim</div>
                     <p class="t-xs fw-6 c-muted mt-1">Pengumuman yang dikirim akan langsung muncul di Beranda siswa yang tergabung di kelas tersebut.</p>
                   </div>`
                : announcements
                    .map((an) => {
                      const cls = classMap.get(an.class_id);
                      return `
                        <div class="card p-4 stack-2">
                          <div class="flex items-start justify-between gap-3">
                            <div class="min-w-0 flex-1">
                              <div class="flex items-center gap-2 flex-wrap mb-1">
                                <span class="tp-grade-chip">${u.esc(cls?.name || 'Kelas')}</span>
                                <span class="t-xs fw-6 c-muted">${new Date(an.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                              </div>
                              <div class="fw-8 t-md c-ink">${u.esc(an.title)}</div>
                            </div>
                            <button type="button" class="icon-btn" data-del-ann="${u.esc(an.id)}" style="color:#DC2626" title="Hapus Pengumuman">
                              <i data-lucide="trash-2" class="ic-sm"></i>
                            </button>
                          </div>
                          ${an.body ? `<p class="t-sm fw-6 c-sub" style="white-space:pre-line;line-height:1.55">${u.esc(an.body)}</p>` : ''}
                          ${
                            (() => {
                              const safeAttach = u.safeUrl ? u.safeUrl(an.attachment_url, { allowDataImage: true, allowDataPdf: true }) : '';
                              return safeAttach
                                ? `<div class="pt-1">
                                     <a href="${u.esc(safeAttach)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">
                                       <i data-lucide="file-down" class="ic-xs"></i> Unduh Lampiran: ${u.esc(an.attachment_name || 'Materi Kelas')}
                                     </a>
                                   </div>`
                                : '';
                            })()
                          }
                        </div>`;
                    })
                    .join('')
            }
          </section>
        </div>`;

      u.$('#tpAnnClass', root)?.addEventListener('change', (e) => { selectedClassId = e.target.value; });
      u.$('#tpAnnPickFileBtn', root)?.addEventListener('click', () => u.$('#tpAnnFileInp', root)?.click());
      u.$('#tpAnnClearFileBtn', root)?.addEventListener('click', () => {
        attachUrl = '';
        attachName = '';
        paint();
      });
      u.$('#tpAnnFileInp', root)?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        uploading = true;
        paint();
        const res = await ts.uploadClassMaterial(selectedClassId || classes[0]?.id || 'general', file);
        uploading = false;
        if (!res.ok) {
          u.toast(res.error || 'Gagal mengunggah lampiran.', { type: 'error' });
        } else {
          attachUrl = res.url;
          attachName = res.name;
          u.toast(`Lampiran "${res.name}" siap dikirim!`, { type: 'success' });
        }
        paint();
      });

      u.$('#tpAnnForm', root)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const classId = u.$('#tpAnnClass', root)?.value || selectedClassId;
        const title = (u.$('#tpAnnTitle', root)?.value || '').trim();
        const body = (u.$('#tpAnnBody', root)?.value || '').trim();
        if (!classId || !title) {
          u.toast('Pilih kelas dan isi judul pengumuman.', { type: 'error' });
          return;
        }
        const res = await ts.createAnnouncement({
          class_id: classId,
          teacher_id: user.id,
          title,
          body,
          attachment_url: attachUrl,
          attachment_name: attachName,
        });
        if (!res.ok) {
          u.toast(res.error || 'Gagal mengirim pengumuman.', { type: 'error' });
          return;
        }
        attachUrl = '';
        attachName = '';
        u.toast('Pengumuman berhasil dikirim ke kelas!', { type: 'success' });
        await loadAll();
      });

      u.$$('[data-del-ann]', root).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-del-ann');
          if (!window.confirm('Hapus pengumuman ini?')) return;
          await ts.deleteAnnouncement(id, user.id);
          u.toast('Pengumuman dihapus.', { type: 'info' });
          await loadAll();
        });
      });

      u.icons(root);
    };

    const loadAll = async () => {
      paint();
      classes = await ts.listTeacherClasses(user.id);
      if (disposed) return;
      if (!selectedClassId && classes.length) selectedClassId = classes[0].id;
      announcements = await ts.listClassAnnouncements({ teacherId: user.id });
      paint();
    };

    loadAll();
    return () => {
      disposed = true;
    };
  };
})();
