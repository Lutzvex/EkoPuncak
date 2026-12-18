// Collaborative Study Room view (#room)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const store = EK.store;
  const KEYS = ['A', 'B', 'C', 'D', 'E'];

  EK.views.studyroom = function (root) {
    const getMyGrade = () => (typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11));
    const S = store.get();
    const comm = EK.db && EK.db.community;
    const rt = EK.db && EK.db.realtime;
    let destroyed = false;

    // Lobby vs active room state (never auto-join on render)
    let lobbySection = 'classes'; // 'classes' | 'study'
    let studentFeed = { classes: [], assignments: [], submissions: [], announcements: [] };
    let isLoadingClasses = true;
    let selectedClassId = '';
    let classDetailTab = 'chat'; // 'chat' | 'live' | 'info'
    let showJoinAnotherForm = false;
    let classChatCtrl = null;
    let classLiveCtrl = null;
    let liveBannerCtrl = null;
    let unsubLiveOverview = null;
    let liveSessionsByClass = new Map();
    let myAttendanceBySession = new Map();

    let rooms = [];
    let isLoadingRooms = true;
    let activeRoom = null;
    let mobileRoomTab = 'quiz'; // 'quiz' | 'chat' | 'timer' | 'materi'

    let pomoSec = 25 * 60;
    let pomoRunning = false;
    let pollTimer = null;
    let unsubLobbyRt = null;
    let unsubRoomRt = null;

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

    const unmountLiveBanner = () => {
      if (liveBannerCtrl) {
        try { liveBannerCtrl.destroy(); } catch (e) {}
        liveBannerCtrl = null;
      }
    };

    const stopLiveOverview = () => {
      if (unsubLiveOverview) {
        try { unsubLiveOverview(); } catch (e) {}
        unsubLiveOverview = null;
      }
    };

    const syncLiveBadgesDom = () => {
      const joinedClasses = Array.isArray(studentFeed.classes) ? studentFeed.classes : [];
      joinedClasses.forEach((c) => {
        const badge = u.$(`[data-room-cls-live="${c.id}"]`, root);
        if (badge) badge.classList.toggle('hidden', !liveSessionsByClass.has(c.id));
      });
      const tabDot = u.$('[data-room-live-tab-dot]', root);
      if (tabDot) {
        tabDot.classList.toggle('hidden', !(selectedClassId && liveSessionsByClass.has(selectedClassId)));
      }
    };

    const mountLiveBannerForClass = (activeCls) => {
      unmountLiveBanner();
      const slot = u.$('#roomLiveBannerSlot', root);
      if (!slot) return;
      if (!activeCls || classDetailTab === 'live' || !EK.classLivePanel) {
        slot.innerHTML = '';
        slot.classList.add('hidden');
        return;
      }
      const sess = liveSessionsByClass.get(activeCls.id) || null;
      if (!sess || sess.status !== 'live') {
        slot.innerHTML = '';
        slot.classList.add('hidden');
        return;
      }
      const myAtt = myAttendanceBySession.get(sess.id) || null;
      liveBannerCtrl = EK.classLivePanel.renderStudentLiveBanner(slot, {
        session: sess,
        classObj: activeCls,
        user: store.get().user,
        myAttendance: myAtt,
        onAttendanceRecorded: (att) => {
          if (att && att.session_id) {
            myAttendanceBySession.set(att.session_id, att);
          } else if (att) {
            myAttendanceBySession.set(sess.id, att);
          }
          if (!destroyed) {
            mountLiveBannerForClass(activeCls);
            if (classLiveCtrl && typeof classLiveCtrl.syncExternalAttendance === 'function') {
              classLiveCtrl.syncExternalAttendance(att);
            }
          }
        },
      });
    };

    const startLiveOverview = (classIds) => {
      stopLiveOverview();
      const liveSvc = EK.classLiveService;
      if (destroyed || activeRoom || lobbySection !== 'classes' || !liveSvc) return;
      const ids = Array.isArray(classIds) ? classIds.filter(Boolean) : [];
      if (!ids.length) return;

      unsubLiveOverview = liveSvc.subscribeClassesLiveOverview(ids, {
        onSessionChange: async (payload) => {
          if (destroyed || !payload) return;
          const evt = payload.eventType;
          const nextRow = payload.new || null;
          const oldRow = payload.old || null;
          const cid = String((nextRow && nextRow.class_id) || (oldRow && oldRow.class_id) || '');
          if (!cid) return;

          const hadLive = liveSessionsByClass.has(cid);
          if (evt === 'DELETE') {
            liveSessionsByClass.delete(cid);
          } else if (nextRow) {
            if (nextRow.status === 'live') {
              liveSessionsByClass.set(cid, nextRow);
              const curUser = store.get().user || {};
              if (curUser.id && !myAttendanceBySession.has(nextRow.id)) {
                const attRes = await liveSvc.fetchMyAttendance(nextRow.id, curUser.id);
                if (!destroyed && attRes && attRes.ok && attRes.attendance) {
                  myAttendanceBySession.set(nextRow.id, attRes.attendance);
                }
              }
            } else {
              const prev = liveSessionsByClass.get(cid);
              if (!prev || prev.id === nextRow.id) {
                liveSessionsByClass.delete(cid);
              }
            }
          }

          if (destroyed || activeRoom || lobbySection !== 'classes') return;
          syncLiveBadgesDom();

          if (cid === selectedClassId) {
            const activeCls = (studentFeed.classes || []).find((c) => c.id === selectedClassId) || null;
            mountLiveBannerForClass(activeCls);
            if (hadLive && !liveSessionsByClass.has(cid) && classDetailTab !== 'live') {
              const endedMsg =
                (EK.t && EK.t('classLive.endedByTeacherToast') !== 'classLive.endedByTeacherToast'
                  ? EK.t('classLive.endedByTeacherToast')
                  : null) || 'Sesi Kelas Live telah diakhiri oleh Guru.';
              u.toast(endedMsg, { type: 'info' });
            }
          }
        },
      });
    };

    const refreshLiveOverviewState = async () => {
      const liveSvc = EK.classLiveService;
      const clsList = Array.isArray(studentFeed.classes) ? studentFeed.classes : [];
      if (!liveSvc || !clsList.length) {
        liveSessionsByClass.clear();
        stopLiveOverview();
        return;
      }
      const classIds = clsList.map((c) => c.id);
      const res = await liveSvc.fetchActiveSessionsForClasses(classIds);
      if (destroyed) return;
      if (res && res.ok && res.map) {
        liveSessionsByClass = res.map;
      }
      const curUser = store.get().user || {};
      const selSess = selectedClassId ? liveSessionsByClass.get(selectedClassId) : null;
      if (selSess && curUser.id && !myAttendanceBySession.has(selSess.id)) {
        const myAttRes = await liveSvc.fetchMyAttendance(selSess.id, curUser.id);
        if (!destroyed && myAttRes && myAttRes.ok && myAttRes.attendance) {
          myAttendanceBySession.set(selSess.id, myAttRes.attendance);
        }
      }
      if (!destroyed && !activeRoom && lobbySection === 'classes') {
        startLiveOverview(classIds);
      }
    };

    const loadStudentClasses = async (silent = false) => {
      const ts = EK.teacherService;
      const curUser = store.get().user || {};
      if (!ts || !curUser.id || curUser.role === 'teacher') {
        isLoadingClasses = false;
        studentFeed = { classes: [], assignments: [], submissions: [], announcements: [] };
        liveSessionsByClass.clear();
        stopLiveOverview();
        return;
      }
      if (!silent) {
        isLoadingClasses = true;
        if (!activeRoom && lobbySection === 'classes') render();
      }
      try {
        const feed = await ts.loadStudentClassFeed(curUser.id);
        if (destroyed) return;
        studentFeed = feed || { classes: [], assignments: [], submissions: [], announcements: [] };
        const clsList = Array.isArray(studentFeed.classes) ? studentFeed.classes : [];
        if (!selectedClassId || !clsList.some((c) => c.id === selectedClassId)) {
          selectedClassId = clsList[0] ? clsList[0].id : '';
        }
        await refreshLiveOverviewState();
      } catch (e) {
        if (!destroyed && !silent) {
          studentFeed = { classes: [], assignments: [], submissions: [], announcements: [] };
        }
      } finally {
        if (!destroyed) {
          isLoadingClasses = false;
          const cntEl = u.$('[data-room-classes-count]', root);
          if (cntEl) cntEl.textContent = String((studentFeed.classes || []).length);
          if (!activeRoom && lobbySection === 'classes') render();
        }
      }
    };

    /* State Pemutar Video Materi Pos di Study Room (Terkunci ke kelas aktif) */
    const defaultChapterByGrade = (g) => (g === 10 ? 'k10-1' : g === 11 ? 'k11-1' : 'k12-1');
    const resolveGradeChapterId = (candidateId, g) => {
      const vids = (EK.data && EK.data.curriculumVideos) || (EK.data && EK.data.chapters) || [];
      const match = vids.find((v) => v.id === candidateId && Number(v.grade_level || v.kelas) === g);
      if (match) return match.id;
      const firstOfGrade = vids.find((v) => Number(v.grade_level || v.kelas) === g);
      return (firstOfGrade && firstOfGrade.id) || defaultChapterByGrade(g);
    };
    let roomChapterId = resolveGradeChapterId(S.activeChapterId, getMyGrade());
    let roomVideoRole = S.activeVideoRole || 'primary';

    const avatarForName = (name, avatarMeta = null) => {
      if (name === S.user.name && u.renderUserAvatar) return u.renderUserAvatar(S.user, 34);
      const cachedPeers = (comm && comm.cache && comm.cache.leaderboard) || [];
      const peerMatch = cachedPeers.find((p) => p && String(p.name || '').toLowerCase() === String(name || '').toLowerCase());
      if (avatarMeta && u.renderUserAvatar) return u.renderUserAvatar({ ...(peerMatch || {}), name, ...avatarMeta }, 34);
      if (peerMatch && u.renderUserAvatar) return u.renderUserAvatar(peerMatch, 34);
      if (u.renderUserAvatar) return u.renderUserAvatar({ name }, 34);
      return u.avatar(name, 34);
    };

    const isRoomHost = (room) => {
      if (!room) return false;
      if (room.hostId && S.user.id) return room.hostId === S.user.id;
      return String(room.host || '').trim().toLowerCase() === String(S.user.name || '').trim().toLowerCase();
    };

    const renderChatHtml = (chatList = []) => {
      if (!chatList.length) {
        return `
          <div class="text-center c-muted fw-7 t-sm" style="margin:auto;padding:24px 12px">
            💬 Obrolan masih kosong.<br/>Mulai sapa temanmu atau ajak kerjakan <b>Quiz Battle</b> bersama!
          </div>`;
      }
      return chatList.map((c) => (c.sys ? `
        <div class="rc-msg sys"><div class="rc-b">${u.esc(c.text)}</div></div>
      ` : `
        <div class="rc-msg ${c.who === S.user.name ? 'me' : ''}">
          ${avatarForName(c.who, c.avatar)}
          <div class="rc-b">
            <div class="t-xs fw-8 ${c.who === S.user.name ? '' : 'c-tint'}">${u.esc(c.who)}</div>
            <div>${u.esc(c.text)}</div>
          </div>
        </div>`)).join('');
    };

    const renderMembersHtml = (room) => {
      const members = Array.isArray(room.members) && room.members.length ? room.members : [room.host || S.user.name];
      return members.map((m) => {
        const isMe = m === S.user.name;
        const isHost = m === room.host;
        return `
          <div class="member-row">
            ${isMe ? u.renderUserAvatar(S.user, 40) : avatarForName(m)}
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <span class="fw-8 t-sm c-ink truncate">
                  ${u.esc(m)}
                  ${isMe ? '<span class="badge t-green ml-1">Kamu</span>' : ''}
                  ${isHost ? '<span class="badge t-gold ml-1">Host</span>' : ''}
                </span>
                <span class="badge badge-outline t-xs">${isHost ? 'Pembuat Room' : 'Aktif'}</span>
              </div>
            </div>
          </div>`;
      }).join('');
    };

    // Partial room UI refresh without reloading the video iframe or disrupting chat input
    const patchActiveRoomLiveDom = () => {
      if (!activeRoom || destroyed) return;
      const teamTarget = Math.max(100, Number(activeRoom.teamTarget) || 500);
      const teamPoints = Math.min(teamTarget, Math.max(0, Number(activeRoom.teamPoints) || 0));
      const teamPct = Math.min(100, Math.round((teamPoints / teamTarget) * 100));

      const ptsEl = u.$('[data-team-points-val]', root);
      const barEl = u.$('[data-team-points-bar]', root);
      if (ptsEl) ptsEl.textContent = `${teamPoints}/${teamTarget} pts`;
      if (barEl) barEl.style.width = `${teamPct}%`;

      const members = activeRoom.members || [activeRoom.host];
      const cap = activeRoom.cap || 10;
      const headerCountEl = u.$('[data-room-header-members]', root);
      const membersCountEl = u.$('[data-room-member-count]', root);
      const membersBox = u.$('[data-room-members-list]', root);
      if (headerCountEl) headerCountEl.textContent = `${members.length}/${cap} anggota`;
      if (membersCountEl) membersCountEl.textContent = `Anggota Aktif (${members.length}/${cap})`;
      if (membersBox) membersBox.innerHTML = renderMembersHtml(activeRoom);

      const chatBox = u.$('[data-room-chat]', root);
      if (chatBox) {
        const list = activeRoom.chat || [];
        const sig = `${list.length}:${list.length ? list[list.length - 1].id : 'empty'}`;
        if (chatBox.dataset.lastSig !== sig) {
          const atBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 60;
          chatBox.innerHTML = renderChatHtml(list);
          chatBox.dataset.lastSig = sig;
          if (atBottom || list.length <= 2) {
            chatBox.scrollTop = chatBox.scrollHeight;
          }
        }
      }
    };

    const stopRoomSubscriptions = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (unsubRoomRt) {
        try { unsubRoomRt(); } catch (e) {}
        unsubRoomRt = null;
      }
    };

    const handleRemoteRoomClosed = () => {
      if (!activeRoom || destroyed) return;
      const closedName = activeRoom.name;
      stopRoomSubscriptions();
      pomoRunning = false;
      activeRoom = null;
      if (lobbySection === 'classes' && (studentFeed.classes || []).length) {
        startLiveOverview((studentFeed.classes || []).map((c) => c.id));
      }
      render();
      loadRooms();
      u.toast(`Room "${closedName}" telah ditutup oleh Host`, {
        type: 'info',
        sub: 'Kamu dikembalikan ke Lobby Study Room.',
      });
    };

    const startRoomSubscriptions = () => {
      stopRoomSubscriptions();
      if (!activeRoom) return;
      const code = activeRoom.code;

      if (rt && typeof rt.subscribeRoom === 'function') {
        unsubRoomRt = rt.subscribeRoom(code, {
          onRoomUpdate: (updated) => {
            if (!updated || !activeRoom || updated.code !== activeRoom.code || destroyed) return;
            const keepChat = (updated.chat && updated.chat.length) ? updated.chat : activeRoom.chat;
            activeRoom = { ...activeRoom, ...updated, chat: keepChat };
            patchActiveRoomLiveDom();
          },
          onMessage: (msg) => {
            if (!msg || !activeRoom || destroyed) return;
            const list = activeRoom.chat || [];
            const isDup = list.some((c) => c.id === msg.id || (c.who === msg.who && c.text === msg.text && Math.abs((c.ts || 0) - (msg.ts || 0)) < 2500));
            if (!isDup) {
              activeRoom.chat = [...list, msg];
              patchActiveRoomLiveDom();
              const myName = (store.get().user && store.get().user.name) || '';
              if (msg.who && msg.who !== myName && EK.notifications && typeof EK.notifications.send === 'function') {
                EK.notifications.send({
                  title: `${activeRoom.name} · ${msg.who}`,
                  body: String(msg.text || '').slice(0, 120),
                  category: 'studyRoomInvites',
                  route: 'room',
                  tag: `room-msg-${activeRoom.code}`,
                });
              }
            }
          },
          onClosed: () => handleRemoteRoomClosed(),
        });
      }

      /* Sinkronisasi cadangan setiap 4 detik jika Realtime WebSocket sedang fallback */
      if (comm && typeof comm.fetchRoomByCode === 'function') {
        pollTimer = setInterval(async () => {
          if (!activeRoom || destroyed) return;
          const fresh = await comm.fetchRoomByCode(code);
          if (fresh && fresh.closed) {
            handleRemoteRoomClosed();
            return;
          }
          if (fresh && activeRoom && fresh.code === activeRoom.code && !destroyed) {
            activeRoom = fresh;
            patchActiveRoomLiveDom();
          }
        }, 4000);
      }
    };

    const loadRooms = async (silent = false) => {
      const myGrade = getMyGrade();
      if (!silent) {
        isLoadingRooms = true;
        if (!activeRoom && lobbySection === 'study') render();
      }
      try {
        const fetched = (comm && typeof comm.fetchRooms === 'function') ? await comm.fetchRooms(myGrade) : [];
        if (destroyed) return;
        rooms = (Array.isArray(fetched) ? fetched : []).filter((r) => Number(r.grade_level || r.kelas) === myGrade);
      } catch (e) {
        if (!destroyed && !silent) rooms = [];
      } finally {
        if (!destroyed) {
          isLoadingRooms = false;
          const studyCnt = u.$('[data-room-study-count]', root);
          if (studyCnt) {
            const gCount = rooms.filter((r) => Number(r.grade_level || r.kelas) === getMyGrade()).length;
            studyCnt.textContent = String(gCount);
          }
          if (!activeRoom && lobbySection === 'study') render();
        }
      }
    };

    /* Langganan Realtime untuk Lobby Study Room (langsung muncul saat teman sekelas buat/tutup room) */
    if (rt && typeof rt.subscribeLobbyRooms === 'function') {
      unsubLobbyRt = rt.subscribeLobbyRooms(() => {
        if (!activeRoom && !destroyed) loadRooms(true);
      });
    }

    const enterRoom = async (targetRoomOrCode, viaCode = false) => {
      const myGrade = getMyGrade();
      const curUser = store.get().user;
      const code = typeof targetRoomOrCode === 'string'
        ? targetRoomOrCode.trim().toUpperCase()
        : String((targetRoomOrCode && targetRoomOrCode.code) || '').trim().toUpperCase();

      if (!code) {
        u.toast('Masukkan kode undangan room terlebih dahulu', { type: 'error' });
        return;
      }

      let joined = null;
      if (comm && typeof comm.joinRoom === 'function') {
        joined = await comm.joinRoom(code, curUser.name, myGrade);
      }

      if (joined && joined.gradeMismatch) {
        u.toast(joined.error || `Kode room ini khusus untuk server Kelas ${joined.roomGrade}.`, {
          type: 'error',
          sub: `Akun kamu saat ini berada di server Study Room Kelas ${myGrade}.`,
        });
        return;
      }

      if (joined && joined.full) {
        u.toast('Study Room sudah penuh', {
          type: 'error',
          sub: `Kapasitas maksimal ${joined.room.cap} anggota telah tercapai.`,
        });
        return;
      }

      if (!joined && typeof targetRoomOrCode === 'object' && targetRoomOrCode) {
        joined = targetRoomOrCode;
      }

      if (joined && !joined.closed && Number(joined.grade_level || joined.kelas || myGrade) !== myGrade) {
        const rGrade = Number(joined.grade_level || joined.kelas);
        u.toast(`Kode room ini khusus untuk server Kelas ${rGrade}.`, {
          type: 'error',
          sub: `Akun kamu saat ini berada di server Study Room Kelas ${myGrade}.`,
        });
        return;
      }

      if (!joined || joined.closed) {
        u.toast(`Kode room "${code}" tidak ditemukan atau sudah tutup`, {
          type: 'error',
          sub: viaCode ? 'Pastikan kode undangan benar atau buat Study Room baru.' : 'Room mungkin sudah ditutup oleh Host.',
        });
        loadRooms(true);
        return;
      }

      unmountClassChat();
      unmountClassLive();
      unmountLiveBanner();
      stopLiveOverview();
      activeRoom = joined;
      pomoRunning = false;
      pomoSec = 25 * 60;
      roomChapterId = resolveGradeChapterId(store.get().activeChapterId, myGrade);
      if (store.setTutorContext) store.setTutorContext(roomChapterId, roomVideoRole);
      render();
      startRoomSubscriptions();
      u.toast(`Berhasil bergabung ke ${activeRoom.name}`, {
        type: 'success',
        sub: `Server Kelas ${myGrade} · Kode Undangan: ${activeRoom.code}`,
      });
    };

    const leaveOrCloseActiveRoom = async () => {
      if (!activeRoom) return;
      const roomCode = activeRoom.code;
      const roomName = activeRoom.name;
      const amHost = isRoomHost(activeRoom);

      if (amHost && EK.toast && EK.toast.confirm) {
        const confirmed = await EK.toast.confirm({
          title: 'Keluar & Tutup Study Room?',
          message: `Sebagai Host, menutup "${roomName}" akan menonaktifkan room ini dari daftar Study Room aktif untuk seluruh anggota.`,
          confirmText: 'Ya, Tutup Room',
          cancelText: 'Batal',
          danger: true,
        });
        if (!confirmed) return;
      }

      stopRoomSubscriptions();
      pomoRunning = false;

      if (amHost && comm && typeof comm.closeRoom === 'function') {
        await comm.closeRoom(roomCode).catch(() => {});
      } else if (comm && typeof comm.leaveRoom === 'function') {
        await comm.leaveRoom(roomCode, S.user.name).catch(() => {});
      }

      activeRoom = null;
      if (lobbySection === 'classes' && (studentFeed.classes || []).length) {
        startLiveOverview((studentFeed.classes || []).map((c) => c.id));
      }
      render();
      loadRooms();
      u.toast(amHost ? `Room "${roomName}" berhasil ditutup` : `Keluar dari Study Room "${roomName}"`, {
        type: 'info',
        sub: 'Kembali ke Lobby Study Room.',
      });
    };

    const openCreateRoomModal = () => {
      const myGrade = getMyGrade();
      const curUser = store.get().user;
      const sampleTopic = myGrade === 10
        ? 'Mis. Keseimbangan Pasar, Elastisitas & OJK'
        : myGrade === 11
          ? 'Mis. Kebijakan Moneter, APBN & Laju Inflasi'
          : 'Mis. Siklus Akuntansi Dagang & HPP';
      const m = u.modal({
        size: 'sm',
        html: `
          <form data-form>
            <div class="modal-head">
              <div class="ic-box sm solid t-pink"><i data-lucide="plus"></i></div>
              <h3 class="h-card c-ink">Buat Study Room Baru</h3>
              <button type="button" data-close class="icon-btn ml-auto"><i data-lucide="x"></i></button>
            </div>
            <div class="modal-body stack-4">
              <div class="well p-3 flex items-center justify-between gap-2 ${u.gradeClass(myGrade)}" style="border-color:var(--c);background:var(--cs)">
                <span class="t-xs fw-9 c-ink">🔒 Server: Study Room Kelas ${myGrade}</span>
                <span class="badge badge-solid">Otomatis</span>
              </div>
              <div>
                <label class="label">Nama Room</label>
                <input name="name" required class="input" placeholder="Mis. Pejuang Ekonomi Kelas ${myGrade}"/>
              </div>
              <div class="cols-2" style="gap:12px">
                <div>
                  <label class="label">Mode Belajar</label>
                  <select name="mode" class="input">
                    <option value="Quiz Battle">Quiz Battle</option>
                    <option value="Fokus Pomodoro">Fokus Pomodoro</option>
                    <option value="Diskusi">Diskusi</option>
                  </select>
                </div>
                <div>
                  <label class="label">Kapasitas Maksimal</label>
                  <select name="cap" class="input">
                    <option value="4">4 Siswa</option>
                    <option value="6">6 Siswa</option>
                    <option value="8">8 Siswa</option>
                    <option value="10" selected>10 Siswa</option>
                    <option value="12">12 Siswa</option>
                    <option value="20">20 Siswa</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="label">Kode Undangan</label>
                <input class="input" value="Otomatis (EKO-XXXX · Server Kelas ${myGrade})" disabled style="opacity:.8;font-weight:800" />
              </div>
              <div>
                <label class="label">Topik Fokus Diskusi (Kelas ${myGrade})</label>
                <input name="topic" required class="input" placeholder="${sampleTopic}"/>
              </div>
            </div>
            <div class="modal-foot justify-end">
              <button type="button" data-close class="btn btn-white">Batal</button>
              <button type="submit" class="btn btn-primary"><i data-lucide="check"></i><span>Buat &amp; Buka Room</span></button>
            </div>
          </form>`,
      });

      u.$('[data-form]', m.el).addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const submitBtn = u.$('button[type="submit"]', e.target);
        if (submitBtn) submitBtn.disabled = true;

        const code = 'EKO-' + u.rand(1000, 9999);
        const draftRoom = {
          name: String(fd.get('name') || '').trim(),
          kelas: myGrade,
          grade_level: myGrade,
          mode: String(fd.get('mode') || 'Quiz Battle'),
          cap: +fd.get('cap') || 10,
          topic: String(fd.get('topic') || '').trim(),
          code,
          members: [curUser.name],
          host: curUser.name,
          hostId: curUser.id || '',
          teamPoints: 0,
          teamTarget: 500,
          chat: [],
          icon: 'sparkles',
        };

        let created = draftRoom;
        if (comm && typeof comm.createRoom === 'function') {
          const resRoom = await comm.createRoom(draftRoom);
          if (resRoom) created = resRoom;
        }

        if (!rooms.some((r) => r.code === created.code)) {
          rooms = [created, ...rooms];
        }
        unmountClassChat();
        unmountClassLive();
        unmountLiveBanner();
        stopLiveOverview();
        activeRoom = created;
        pomoRunning = false;
        pomoSec = 25 * 60;
        roomChapterId = resolveGradeChapterId(null, myGrade);
        if (store.setTutorContext) store.setTutorContext(roomChapterId, roomVideoRole);

        m.close();
        render();
        startRoomSubscriptions();
        u.toast(`Room "${created.name}" berhasil dibuka!`, {
          type: 'success',
          sub: `Server Kelas ${myGrade} · Kode Undangan: ${created.code}`,
        });
      });
    };

    const startGroupQuizBattle = () => {
      if (!activeRoom) return;
      const room = activeRoom;
      const myGrade = getMyGrade();
      const activeCh = (EK.data.chapters || []).find((c) => c.id === roomChapterId && c.kelas === myGrade);
      const gradePool = (EK.data.chapters || []).filter((c) => c.kelas === myGrade).flatMap((c) => c.quiz);
      const pool = activeCh && activeCh.quiz ? [...activeCh.quiz, ...gradePool] : gradePool;
      const qs = u.shuffle(pool).slice(0, 4).map(u.prepQ);
      if (!qs.length) {
        u.toast('Bank soal belum tersedia untuk bab ini', { type: 'error' });
        return;
      }

      let idx = 0;
      let myScore = 0;
      let correctCount = 0;
      let teamPtsEarned = 0;

      const m = u.modal({
        size: 'lg',
        dismissible: false,
        html: `<div data-battle-box></div>`,
      });

      const box = u.$('[data-battle-box]', m.el);

      const renderRound = () => {
        const q = qs[idx];
        const currentTeam = Math.min(room.teamTarget || 500, (room.teamPoints || 0));
        box.innerHTML = `
          <div class="tryout-head ${u.gradeClass(room.kelas)}">
            <span class="q-num">R${idx + 1}</span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="badge t-red badge-solid"><i data-lucide="swords"></i>QUIZ BATTLE · SOAL ${idx + 1}/${qs.length}</span>
                <span class="badge">${u.esc(room.name)}</span>
              </div>
              <div class="t-xs fw-7 c-muted mt-1">Setiap jawaban benar menambah +25 Poin Misi Tim (${currentTeam}/${room.teamTarget || 500} pts)!</div>
            </div>
            <button data-close class="icon-btn"><i data-lucide="x"></i></button>
          </div>

          <div class="modal-body stack-4">
            <div class="cols-3" style="gap:10px">
              <div class="battle-score me">
                ${u.renderUserAvatar(S.user, 32)}
                <div class="min-w-0 flex-1">
                  <div class="t-xs fw-8 c-ink truncate">${u.esc(u.nickName ? u.nickName(S.user.name) : S.user.name.split(' ')[0])} (Kamu)</div>
                  <div class="display fw-9 t-md c-gold tabular">${myScore} pts</div>
                </div>
              </div>
              <div class="battle-score well">
                <span class="ic-box sm solid t-green"><i data-lucide="flag"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="t-xs fw-8 c-muted">Sumbangan Misi Tim</div>
                  <div class="display fw-9 t-md c-green tabular">+${teamPtsEarned} pts</div>
                </div>
              </div>
              <div class="battle-score well">
                <span class="ic-box sm solid t-indigo"><i data-lucide="check-circle"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="t-xs fw-8 c-muted">Jawaban Benar</div>
                  <div class="display fw-9 t-md c-indigo tabular">${correctCount}/${qs.length}</div>
                </div>
              </div>
            </div>

            <div class="q-card">
              <p class="q-text">${q.q}</p>
            </div>

            <div class="stack-3">
              ${q.opts.map((o, i) => `
                <button class="opt" data-bopt="${i}">
                  <span class="key">${KEYS[i]}</span>
                  <span class="flex-1">${o}</span>
                </button>`).join('')}
            </div>

            <div data-bfb></div>
          </div>`;
        u.icons(box);

        u.$$('[data-bopt]', box).forEach((btn) => {
          btn.addEventListener('click', () => {
            const pick = +btn.dataset.bopt;
            const ok = pick === q.a;
            u.$$('[data-bopt]', box).forEach((b) => {
              b.disabled = true;
              if (+b.dataset.bopt === q.a) b.classList.add('correct');
            });
            if (!ok) btn.classList.add('wrong');

            if (ok) {
              myScore += 100;
              correctCount += 1;
              teamPtsEarned += 25;
              if (activeRoom) {
                activeRoom.teamPoints = Math.min(activeRoom.teamTarget || 500, (activeRoom.teamPoints || 0) + 25);
                patchActiveRoomLiveDom();
                if (comm && typeof comm.addRoomTeamPoints === 'function') {
                  comm.addRoomTeamPoints(activeRoom.code, 25).then((updated) => {
                    if (updated && activeRoom && activeRoom.code === updated.code) {
                      activeRoom = updated;
                      patchActiveRoomLiveDom();
                    }
                  }).catch(() => {});
                }
              }
            }

            const last = idx === qs.length - 1;
            u.$('[data-bfb]', box).innerHTML = `
              <div class="feedback ${ok ? 'ok' : 'bad'}">
                <div class="feedback-title">
                  <span class="fb-ic"><i data-lucide="${ok ? 'circle-check' : 'circle-x'}"></i></span>
                  <div>
                    <div>${ok ? 'Benar! +100 Skor Battle &amp; +25 Poin Misi Tim' : 'Kurang Tepat (+0 Poin Tim)'}</div>
                    <div class="t-xs fw-7 c-muted">${q.exp}</div>
                  </div>
                </div>
                <div class="flex justify-end mt-3">
                  <button data-bnext class="btn btn-primary">${last ? 'Lihat Hasil Battle' : 'Soal Berikutnya'}<i data-lucide="arrow-right"></i></button>
                </div>
              </div>`;
            u.icons(box);
            u.$('[data-bnext]', box).addEventListener('click', () => {
              if (last) renderFinish();
              else { idx++; renderRound(); }
            });
          });
        });
      };

      const renderFinish = async () => {
        const won = correctCount >= 3;
        const xpGain = correctCount > 0 ? (correctCount * 25 + (won ? 40 : 0)) : 0;
        if (xpGain > 0) {
          store.addXP(xpGain, false, won ? 'Menang Quiz Battle Study Room!' : 'Latihan Quiz Battle');
        }
        if (won) {
          store.award('juara-battle');
          store.bump('battleWeek');
          u.confetti(140);
        }
        if (typeof store.commitProgressUpdate === 'function') {
          store.commitProgressUpdate('quiz_battle', { immediateCloud: true });
        }

        if (activeRoom && teamPtsEarned > 0) {
          const sysMsg = `🏆 ${S.user.name} menuntaskan Quiz Battle (${correctCount}/${qs.length} benar) & menyumbang +${teamPtsEarned} Poin Misi Tim!`;
          if (comm && typeof comm.sendRoomMessage === 'function') {
            const updated = await comm.sendRoomMessage(activeRoom.code, {
              who: 'Sistem',
              sys: true,
              text: sysMsg,
              ts: Date.now(),
            });
            if (updated) activeRoom = updated;
          } else {
            activeRoom.chat = [...(activeRoom.chat || []), { who: 'Sistem', sys: true, text: sysMsg, ts: Date.now() }];
          }
          patchActiveRoomLiveDom();
        }

        box.innerHTML = `
          <div class="modal-body text-center p-6">
            <div class="ic-box lg mx-auto ${won ? 't-gold' : 't-sky'} solid"><i data-lucide="${won ? 'trophy' : 'award'}"></i></div>
            <h3 class="h-page c-ink mt-3">${won ? 'Quiz Battle Selesai dengan Gemilang! 🎉' : correctCount > 0 ? 'Quiz Battle Selesai!' : 'Terus Berlatih di Quiz Battle!'}</h3>
            <p class="c-muted fw-6 mt-1">Skor benar: <b>${correctCount}/${qs.length} soal</b> · Memperoleh <b>+${xpGain} XP</b> dan menyumbang <b>+${teamPtsEarned} Poin Misi Tim</b>.</p>

            <div class="flex justify-center gap-3 mt-6">
              <button data-close class="btn btn-primary btn-lg">Kembali ke Study Room</button>
            </div>
          </div>`;
        u.icons(box);
      };

      renderRound();
    };

    const renderLobby = () => {
      unmountClassChat();
      unmountClassLive();
      unmountLiveBanner();
      const t = (k, p, fb) => {
        if (EK.t) {
          const val = EK.t(k, p);
          if (val && val !== k) return val;
        }
        return fb || k;
      };
      const myGrade = getMyGrade();
      const gradeRooms = rooms.filter((r) => Number(r.grade_level || r.kelas) === myGrade);
      const joinedClasses = Array.isArray(studentFeed.classes) ? studentFeed.classes : [];
      const activeCls = joinedClasses.find((c) => c.id === selectedClassId) || joinedClasses[0] || null;
      if (activeCls && selectedClassId !== activeCls.id) selectedClassId = activeCls.id;

      const ts = EK.teacherService;
      if (EK.examGuard && typeof EK.examGuard.ensureStyles === 'function') EK.examGuard.ensureStyles();
      const subByAsg = new Map((studentFeed.submissions || []).map((s) => [s.assignment_id, s]));
      const sessByAsg = new Map((studentFeed.examSessions || []).map((s) => [s.assignment_id, s]));
      const activeClassAsg = activeCls
        ? (studentFeed.assignments || []).filter((a) => a.class_id === activeCls.id)
        : [];
      const activeClassAnn = activeCls
        ? (studentFeed.announcements || []).filter((an) => an.class_id === activeCls.id)
        : [];

      const topSectionBar = `
        <div class="tp-subtab-bar" role="tablist" aria-label="${u.esc(t('nav.room', null, 'Ruang Belajar'))}">
          <button type="button" role="tab" aria-selected="${lobbySection === 'classes' ? 'true' : 'false'}" class="tp-subtab-btn ${lobbySection === 'classes' ? 'active' : ''}" data-room-section="classes">
            <i data-lucide="message-square" class="ic-xs"></i>
            <span>${u.esc(t('classChat.sectionMyClasses', null, 'Kelas & Chat Guru'))}</span>
            <span class="tp-subtab-cnt" data-room-classes-count>${joinedClasses.length}</span>
          </button>
          <button type="button" role="tab" aria-selected="${lobbySection === 'study' ? 'true' : 'false'}" class="tp-subtab-btn ${lobbySection === 'study' ? 'active' : ''}" data-room-section="study">
            <i data-lucide="users" class="ic-xs"></i>
            <span>${u.esc(t('classChat.sectionStudyRoom', null, 'Study Room Kolaboratif'))}</span>
            <span class="tp-subtab-cnt" data-room-study-count>${gradeRooms.length}</span>
          </button>
        </div>`;

      if (lobbySection === 'classes') {
        root.innerHTML = `
          <div class="view-enter stack-5 ${u.gradeClass(myGrade)}">
            <div class="flex items-center justify-between flex-wrap gap-3">
              ${topSectionBar}
              ${
                joinedClasses.length
                  ? `<button type="button" class="btn btn-secondary btn-xs" data-room-toggle-join>
                       <i data-lucide="plus" class="ic-xs"></i>
                       <span>${u.esc(t('classChat.joinAnotherClass', null, 'Gabung Kelas Lain'))}</span>
                     </button>`
                  : ''
              }
            </div>

            ${
              showJoinAnotherForm && joinedClasses.length
                ? `<section class="card p-4 flex items-center justify-between gap-3 flex-wrap">
                     <div class="min-w-0">
                       <div class="fw-8 t-sm c-ink">${u.esc(t('settings.item.myclass', null, 'Gabung Kelas Guru'))}</div>
                       <div class="t-xs fw-6 c-muted">${u.esc(t('settings.myclassSub', null, 'Masukkan kode 6 digit dari guru Ekonomimu.'))}</div>
                     </div>
                     <form data-room-join-class-form class="flex items-center gap-2 flex-wrap">
                       <input data-room-join-class-input class="input" maxlength="6" required placeholder="${u.esc(t('settings.myclassPlaceholder', null, 'Kode 6 digit (mis. EKO24A)'))}" style="width:190px;height:38px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" />
                       <button type="submit" class="btn btn-primary btn-sm">${u.esc(t('settings.myclassJoinBtn', null, 'Gabung Kelas'))}</button>
                     </form>
                   </section>`
                : ''
            }

            ${
              isLoadingClasses
                ? `<div class="card card-pad text-center p-8">
                     <div class="t-sm fw-8 c-muted">${u.esc(t('classChat.loading', null, 'Memuat daftar kelas…'))}</div>
                   </div>`
                : !joinedClasses.length
                  ? `<section class="card p-6 text-center stack-4">
                       <div class="ic-box lg mx-auto t-green solid"><i data-lucide="graduation-cap"></i></div>
                       <div>
                         <h3 class="h-card c-ink">${u.esc(t('classChat.noJoinedClassesTitle', null, 'Belum Tergabung ke Kelas Guru'))}</h3>
                         <p class="t-sm fw-6 c-muted mt-1" style="max-width:520px;margin-left:auto;margin-right:auto;line-height:1.6">
                           ${u.esc(t('classChat.noJoinedClassesSub', null, 'Masukkan kode 6 digit dari guru Ekonomimu untuk membuka ruang Diskusi Kelas, Chat Privat Guru, serta Tugas & Pengumuman kelas.'))}
                         </p>
                       </div>
                       <form data-room-join-class-form class="flex items-center justify-center gap-2 flex-wrap">
                         <input data-room-join-class-input class="input" maxlength="6" required placeholder="${u.esc(t('settings.myclassPlaceholder', null, 'Kode 6 digit (mis. EKO24A)'))}" style="max-width:230px;text-transform:uppercase;font-weight:800;letter-spacing:0.06em" />
                         <button type="submit" class="btn btn-primary btn-sm">
                           <i data-lucide="log-in" class="ic-xs"></i>
                           <span>${u.esc(t('settings.myclassJoinBtn', null, 'Gabung Kelas'))}</span>
                         </button>
                       </form>
                     </section>`
                  : `
                    <section class="stack-3">
                      <div>
                        <h3 class="h-section c-ink">${u.esc(t('classChat.yourClassesTitle', { count: joinedClasses.length }, `Kelas Saya (${joinedClasses.length})`))}</h3>
                        <p class="t-xs fw-6 c-muted">${u.esc(t('classChat.yourClassesSub', null, 'Pilih kelas untuk membuka Diskusi Kelas, Chat Privat Guru, atau melihat Tugas & Pengumuman.'))}</p>
                      </div>
                      <div class="room-class-grid">
                        ${joinedClasses
                          .map((c) => {
                            const isAct = activeCls && activeCls.id === c.id;
                            return `
                              <button type="button" class="room-class-card ${isAct ? 'active' : ''}" data-room-pick-class="${u.esc(c.id)}">
                                <div class="flex items-center justify-between gap-2 mb-2">
                                  <span class="tp-grade-chip">${u.esc(t('common.gradeLabel', { grade: c.grade }))}</span>
                                  <div class="flex items-center gap-1 flex-wrap justify-end">
                                    <span class="cl-live-pill is-sm ${liveSessionsByClass.has(c.id) ? '' : 'hidden'}" data-room-cls-live="${u.esc(c.id)}">
                                      <span class="cl-live-pulse"></span> LIVE
                                    </span>
                                    <span class="cc-status-badge is-locked ${c.is_chat_locked ? '' : 'hidden'}" data-room-cls-lock="${u.esc(c.id)}">
                                      <i data-lucide="lock" class="ic-xs"></i> ${u.esc(t('classChat.lockedShort', null, 'Terkunci'))}
                                    </span>
                                    <span class="badge badge-outline t-xs" data-no-translate="true">${u.esc(c.join_code || '')}</span>
                                  </div>
                                </div>
                                <div class="h-card c-ink truncate">${u.esc(c.name)}</div>
                                <div class="flex items-center gap-2 mt-3">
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
                                          28,
                                          { showBadge: false }
                                        )
                                      : ''
                                  }
                                  <div class="min-w-0 flex-1">
                                    <div class="t-xs fw-8 c-ink truncate" data-no-translate="true">${u.esc(c.teacher_name || t('common.teacher', null, 'Guru'))}</div>
                                    <div class="t-xs fw-6 c-muted truncate" data-no-translate="true">${u.esc(c.teacher_school || '')}</div>
                                  </div>
                                </div>
                              </button>`;
                          })
                          .join('')}
                      </div>
                    </section>

                    ${
                      activeCls
                        ? `<section class="card p-5 stack-4">
                               <div id="roomLiveBannerSlot" class="hidden"></div>

                               <div class="flex items-center justify-between gap-3 flex-wrap">
                                 <div class="flex items-center gap-3 min-w-0">
                                   ${
                                     EK.teacherAvatar
                                       ? EK.teacherAvatar.render(
                                           {
                                             role: 'teacher',
                                             name: activeCls.teacher_name,
                                             teacherAvatarBg: activeCls.teacher_avatar_bg,
                                             avatarUrl: activeCls.teacher_avatar_url,
                                             avatarConfig: activeCls.teacher_avatar_config,
                                           },
                                           42,
                                           { showBadge: true }
                                         )
                                       : ''
                                   }
                                   <div class="min-w-0">
                                     <div class="flex items-center gap-2 flex-wrap">
                                       <h3 class="h-card c-ink truncate">${u.esc(activeCls.name)}</h3>
                                       <span class="tp-grade-chip">${u.esc(t('common.gradeLabel', { grade: activeCls.grade }))}</span>
                                     </div>
                                     <div class="flex items-center gap-2 flex-wrap mt-1">
                                       <span class="t-xs fw-7 c-muted" data-no-translate="true">${u.esc(activeCls.teacher_name || t('common.teacher', null, 'Guru'))}</span>
                                       ${
                                         ts && typeof ts.renderVerificationBadgeHtml === 'function'
                                           ? ts.renderVerificationBadgeHtml(
                                               {
                                                 verificationStatus: activeCls.teacher_verification_status,
                                                 teacherAsnType: activeCls.teacher_asn_type,
                                               },
                                               { compact: true }
                                             )
                                           : ''
                                       }
                                     </div>
                                   </div>
                                 </div>

                                 <div class="tp-subtab-bar" role="tablist">
                                   <button type="button" role="tab" aria-selected="${classDetailTab === 'chat' ? 'true' : 'false'}" class="tp-subtab-btn ${classDetailTab === 'chat' ? 'active' : ''}" data-room-cls-tab="chat">
                                     <i data-lucide="messages-square" class="ic-xs"></i>
                                     <span>${u.esc(t('classChat.detailTabChat', null, 'Chat Kelas'))}</span>
                                   </button>
                                   <button type="button" role="tab" aria-selected="${classDetailTab === 'live' ? 'true' : 'false'}" class="tp-subtab-btn ${classDetailTab === 'live' ? 'active' : ''}" data-room-cls-tab="live">
                                     <i data-lucide="video" class="ic-xs"></i>
                                     <span>${u.esc(t('classLive.detailTabLive', null, 'Kelas Live'))}</span>
                                     <span class="cl-live-dot ${liveSessionsByClass.has(activeCls.id) ? '' : 'hidden'}" data-room-live-tab-dot></span>
                                   </button>
                                   <button type="button" role="tab" aria-selected="${classDetailTab === 'info' ? 'true' : 'false'}" class="tp-subtab-btn ${classDetailTab === 'info' ? 'active' : ''}" data-room-cls-tab="info">
                                     <i data-lucide="clipboard-list" class="ic-xs"></i>
                                     <span>${u.esc(t('classChat.detailTabInfo', null, 'Tugas & Pengumuman'))}</span>
                                     <span class="tp-subtab-cnt">${activeClassAsg.length + activeClassAnn.length}</span>
                                   </button>
                                 </div>
                               </div>

                               ${
                                 classDetailTab === 'chat'
                                   ? `<div id="roomClassChatMount"></div>`
                                   : classDetailTab === 'live'
                                     ? `<div id="roomClassLiveMount"></div>`
                                     : `<div class="stack-4">
                                      <div class="stack-2">
                                        <div class="fw-8 t-sm c-ink">${u.esc(t('nav.teacherAssignments', null, 'Tugas & Ujian Kuis'))} (${activeClassAsg.length})</div>
                                        ${
                                          activeClassAsg.length
                                            ? activeClassAsg
                                                .map((a) => {
                                                  const sub = subByAsg.get(a.id);
                                                  const sess = sessByAsg.get(a.id);
                                                  const isGuard = Boolean(a.exam_guard_enabled);
                                                  const isLocked = isGuard && sess && sess.status === 'locked';
                                                  const isFinishedGuard = isGuard && Boolean(sub);
                                                  const btnLabel = isFinishedGuard
                                                    ? 'Selesai'
                                                    : isLocked
                                                      ? 'Cek Status Kunci'
                                                      : isGuard && sess && (sess.status === 'in_progress' || sess.status === 'kicked')
                                                        ? 'Lanjutkan Ujian'
                                                        : sub
                                                          ? t('settings.myclassRedoTask', null, 'Ulangi Tugas')
                                                          : isGuard
                                                            ? 'Mulai Ujian Aman'
                                                            : t('settings.myclassDoTask', null, 'Kerjakan Tugas');
                                                  return `
                                                    <div class="flex items-center justify-between gap-3 p-3 rounded-xl flex-wrap" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                                                      <div class="min-w-0 flex-1">
                                                        <div class="flex items-center gap-2 flex-wrap">
                                                          <div class="fw-8 t-sm c-ink truncate">${u.esc(a.title)}</div>
                                                          ${isGuard ? '<span class="eg-badge is-guard">Mode Ujian Aman</span>' : ''}
                                                          ${isGuard && a.exam_guard_require_app ? '<span class="eg-badge is-app">Wajib Aplikasi</span>' : ''}
                                                          ${isLocked ? '<span class="eg-badge is-locked">Terkunci</span>' : ''}
                                                        </div>
                                                        <div class="t-xs fw-6 c-muted">
                                                          KKTP ${a.kktp_score ?? 80} · ${a.duration_minutes || 45} ${u.esc(t('common.minutesShort', null, 'mnt'))}
                                                          ${sub ? ` · <strong class="c-emerald">${u.esc(t('qb.scoreLabel', null, 'Skor'))}: ${Math.round(Number(sub.score) || 0)}</strong>` : ''}
                                                        </div>
                                                      </div>
                                                      <button type="button" class="btn ${isFinishedGuard ? 'btn-secondary' : isLocked ? 'btn-danger' : sub ? 'btn-secondary' : 'btn-primary'} btn-xs" data-room-do-asg="${u.esc(a.id)}" ${isFinishedGuard ? 'disabled' : ''}>
                                                        ${u.esc(btnLabel)}
                                                      </button>
                                                    </div>`;
                                                })
                                                .join('')
                                            : `<div class="t-xs fw-6 c-muted">${u.esc(t('settings.myclassNoTask', null, 'Belum ada tugas baru dari gurumu.'))}</div>`
                                        }
                                      </div>

                                      ${
                                        activeClassAnn.length
                                          ? `<div class="stack-2 pt-3" style="border-top:1px solid var(--border,#E2E8F0)">
                                               <div class="fw-8 t-sm c-ink">${u.esc(t('nav.teacherAnnouncements', null, 'Materi & Pengumuman'))} (${activeClassAnn.length})</div>
                                               ${activeClassAnn
                                                 .map((an) => {
                                                   const safeAttach = u.safeUrl ? u.safeUrl(an.attachment_url, { allowDataImage: true, allowDataPdf: true }) : '';
                                                   return `
                                                     <div class="p-3 rounded-xl stack-1" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                                                       <div class="fw-8 t-sm c-ink">${u.esc(an.title)}</div>
                                                       ${an.body ? `<div class="t-xs fw-6 c-muted" style="white-space:pre-line">${u.esc(an.body)}</div>` : ''}
                                                       ${
                                                         safeAttach
                                                           ? `<div class="pt-1"><a href="${u.esc(safeAttach)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">${u.esc(t('settings.myclassDownloadAtt', null, 'Unduh Lampiran'))}</a></div>`
                                                           : ''
                                                       }
                                                     </div>`;
                                                 })
                                                 .join('')}
                                             </div>`
                                          : ''
                                      }
                                    </div>`
                             }
                           </section>`
                        : ''
                    }
                  `
            }
          </div>`;

        u.icons(root);

        if (activeCls) {
          mountLiveBannerForClass(activeCls);
        }

        if (activeCls && classDetailTab === 'chat' && EK.classChatPanel) {
          const mountEl = u.$('#roomClassChatMount', root);
          if (mountEl) {
            classChatCtrl = EK.classChatPanel.mount(mountEl, {
              classObj: activeCls,
              user: store.get().user,
              onLockChanged: (locked) => {
                activeCls.is_chat_locked = locked;
                const badge = u.$(`[data-room-cls-lock="${activeCls.id}"]`, root);
                if (badge) badge.classList.toggle('hidden', !locked);
              },
            });
          }
        } else if (activeCls && classDetailTab === 'live' && EK.classLivePanel) {
          const liveMount = u.$('#roomClassLiveMount', root);
          if (liveMount) {
            classLiveCtrl = EK.classLivePanel.mount(liveMount, {
              classObj: activeCls,
              user: store.get().user,
              onSessionStateChanged: (sess, myAtt) => {
                if (sess && sess.status === 'live') {
                  liveSessionsByClass.set(activeCls.id, sess);
                  if (myAtt) myAttendanceBySession.set(sess.id, myAtt);
                } else {
                  liveSessionsByClass.delete(activeCls.id);
                }
                syncLiveBadgesDom();
              },
            });
          }
        }
        return;
      }

      root.innerHTML = `
        <div class="view-enter stack-6 ${u.gradeClass(myGrade)}">
          <div>${topSectionBar}</div>
          <section class="card card-pad">
            <div class="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span class="badge badge-solid">🔒 ${u.esc(t('nav.room'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span>
                  <span class="badge badge-outline">${u.esc(t('route.room.crumb'))}</span>
                </div>
                <h2 class="h-page c-ink mt-1">${u.esc(t('route.room.title'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</h2>
                <p class="c-muted fw-6 mt-1">${u.esc(t('room.emptyRooms'))}</p>
              </div>
              <div class="room-lobby-controls flex items-center gap-2 flex-wrap">
                <form data-join-code-form class="room-join-form flex items-center gap-2 flex-wrap">
                  <input data-join-code-input class="input room-join-input" style="height:44px;font-weight:800;text-transform:uppercase" placeholder="${u.esc(t('room.joinCodePlaceholder'))}" />
                  <button type="submit" class="btn btn-white room-join-btn">
                    <i data-lucide="log-in"></i><span>${u.esc(t('room.joinBtn'))}</span>
                  </button>
                </form>
                <div class="room-lobby-btn-row flex items-center gap-2">
                  <button type="button" data-refresh-rooms class="btn btn-white" title="${u.esc(t('room.refreshBtn'))}">
                    <i data-lucide="refresh-cw"></i>
                  </button>
                  <button type="button" data-create-room class="btn btn-primary room-create-btn flex-1">
                    <i data-lucide="plus"></i><span>${u.esc(t('room.createRoomBtn'))}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section class="stack-4">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <h3 class="h-section c-ink">${u.esc(t('room.activeRoomsTitle', { grade: myGrade }))}</h3>
              <span class="badge badge-outline">${u.esc(t('room.activeRoomsCount', { count: gradeRooms.length }))}</span>
            </div>

            ${isLoadingRooms ? `
              <div class="card card-pad text-center p-8">
                <div class="t-md fw-8 c-ink">⏳ ${u.esc(t('room.activeRoomsTitle', { grade: myGrade }))}…</div>
              </div>
            ` : gradeRooms.length === 0 ? `
              <div class="card card-pad text-center p-8" style="border-style:dashed;background:var(--bg-card)">
                <div class="ic-box lg mx-auto t-pink solid"><i data-lucide="users"></i></div>
                <p class="fw-7 t-md c-ink mt-4" style="max-width:580px;margin-left:auto;margin-right:auto;line-height:1.6">
                  ⛰️ ${u.esc(t('room.emptyRooms'))}
                </p>
              </div>
            ` : `
              <div class="cols-3">
                ${gradeRooms.map((r) => {
                  const members = Array.isArray(r.members) && r.members.length ? r.members : [r.host];
                  const mCount = Math.max(members.length, Number(r.memberCount) || 1);
                  return `
                    <div class="card room-card text-left card-hover ${u.gradeClass(r.kelas)}">
                      <div class="flex items-center justify-between gap-2">
                        <span class="badge badge-solid">${u.esc(t('common.gradeLabel', { grade: r.kelas }))} · ${u.esc(r.mode || 'Diskusi')}</span>
                        <span class="live-dot">${u.esc(t('common.active').toUpperCase())}</span>
                      </div>
                      <div class="flex items-start gap-3">
                        <div class="ic-box sm solid"><i data-lucide="${r.icon || 'users'}"></i></div>
                        <div class="min-w-0 flex-1">
                          <div class="h-card c-ink truncate">${u.esc(r.name)}</div>
                          <div class="t-xs fw-6 c-muted mt-1 truncate">${u.esc(r.topic)}</div>
                          <div class="t-xs fw-8 c-ink mt-2">Host: ${u.esc(r.host)}</div>
                        </div>
                      </div>
                      <div class="flex items-center justify-between pt-3 mt-auto" style="border-top:2px solid var(--line)">
                        <span class="t-xs fw-8 c-tint">${mCount}/${r.cap || 10} · <b>${u.esc(r.code)}</b></span>
                        <button type="button" data-join-room="${u.esc(r.code)}" class="btn btn-primary btn-sm">
                          <i data-lucide="log-in"></i><span>${u.esc(t('room.joinBtn'))}</span>
                        </button>
                      </div>
                    </div>`;
                }).join('')}
              </div>
            `}
          </section>
        </div>`;

      u.icons(root);
    };

    const renderActiveRoom = () => {
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const room = activeRoom;
      const myGrade = getMyGrade();
      const members = Array.isArray(room.members) && room.members.length ? room.members : [room.host || S.user.name];
      const cap = room.cap || 10;
      const teamTarget = Math.max(100, Number(room.teamTarget) || 500);
      const teamPoints = Math.min(teamTarget, Math.max(0, Number(room.teamPoints) || 0));
      const teamPct = Math.min(100, Math.round((teamPoints / teamTarget) * 100));
      const amHost = isRoomHost(room);

      const allVideos = ((EK.data && EK.data.curriculumVideos) || (EK.data && EK.data.chapters) || [])
        .filter((v) => Number(v.grade_level || v.kelas) === myGrade);
      const curCh = allVideos.find((c) => c.id === roomChapterId) || allVideos[0];
      if (curCh && roomChapterId !== curCh.id) roomChapterId = curCh.id;
      const isPrimary = roomVideoRole === 'primary';
      const ytId = curCh ? (isPrimary ? curCh.primary_youtube_id : curCh.secondary_youtube_id) : '';
      const ytTitle = curCh ? (isPrimary ? curCh.primary_video_title : curCh.secondary_video_title) : '';
      const ytChannel = curCh ? (isPrimary ? curCh.primary_video_channel : curCh.secondary_video_channel) : '';
      const ytDur = curCh ? (isPrimary ? curCh.primary_video_duration : curCh.secondary_video_duration) : '';
      const ytUrl = curCh ? (isPrimary ? curCh.primary_video_url : curCh.secondary_video_url) : '';
      const watchedCur = curCh && store.isYoutubeWatched && store.isYoutubeWatched(curCh.id, roomVideoRole);
      const primWatched = curCh && store.isYoutubeWatched && store.isYoutubeWatched(curCh.id, 'primary');
      const secWatched = curCh && store.isYoutubeWatched && store.isYoutubeWatched(curCh.id, 'secondary');
      const subtopics = curCh && Array.isArray(curCh.subtopics) ? curCh.subtopics : [];
      const chatList = room.chat || [];
      const chatSig = `${chatList.length}:${chatList.length ? chatList[chatList.length - 1].id : 'empty'}`;

      root.innerHTML = `
        <div class="view-enter stack-6 room-active-shell" data-active-rtab="${mobileRoomTab}">
          <!-- Sub-Tab Switcher Mobile (< 768px) agar 1 klik antar fitur Study Room -->
          <div class="room-mobile-tabs" role="tablist" aria-label="${u.esc(t('nav.room'))}">
            <button type="button" class="room-mtab ${mobileRoomTab === 'quiz' ? 'active' : ''}" data-room-mtab="quiz"><i data-lucide="swords" class="ic-xs"></i><span>${u.esc(t('room.tabQuiz'))}</span></button>
            <button type="button" class="room-mtab ${mobileRoomTab === 'chat' ? 'active' : ''}" data-room-mtab="chat"><i data-lucide="message-circle" class="ic-xs"></i><span>${u.esc(t('room.tabChat'))}</span></button>
            <button type="button" class="room-mtab ${mobileRoomTab === 'timer' ? 'active' : ''}" data-room-mtab="timer"><i data-lucide="timer" class="ic-xs"></i><span>${u.esc(t('room.tabTimer'))}</span></button>
            <button type="button" class="room-mtab ${mobileRoomTab === 'materi' ? 'active' : ''}" data-room-mtab="materi"><i data-lucide="tv" class="ic-xs"></i><span>${u.esc(t('room.tabMaterials'))}</span></button>
          </div>

          <section class="split-wide ${u.gradeClass(room.kelas)}">
            <!-- Kiri: Header Room + Misi Tim + Teater Belajar Bersama + Anggota -->
            <div class="stack-5">
              <div class="card card-pad" data-room-panel="quiz">
                <div class="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <div class="flex items-center flex-wrap gap-2 mb-2">
                      <span class="badge badge-solid">${u.esc(t('common.gradeLabel', { grade: room.kelas }).toUpperCase())} · ${u.esc((room.mode || 'Diskusi').toUpperCase())}</span>
                      <span class="badge badge-outline">Kode Undangan: <b data-no-translate="true" dir="ltr">${u.esc(room.code)}</b></span>
                      <span class="live-dot">Aktif Waktu Nyata</span>
                    </div>
                    <h2 class="h-page c-ink">${u.esc(room.name)}</h2>
                    <p class="c-muted fw-6 mt-1">Topik Fokus: <b>${u.esc(room.topic)}</b> · Pemandu: <b data-no-translate="true">${u.esc(room.host)}</b> · <span data-room-header-members>${members.length}/${cap} anggota</span></p>
                  </div>
                  <div class="flex flex-wrap gap-2 w-full-mob">
                    <button type="button" data-start-battle class="btn btn-primary btn-lg">
                      <i data-lucide="swords"></i><span>Mulai Quiz Battle (A–E)</span>
                    </button>
                    <button type="button" data-copy-code="${u.esc(room.code)}" class="btn btn-white">
                      <i data-lucide="copy"></i><span>Salin Kode</span>
                    </button>
                    <button type="button" data-leave-room class="btn btn-danger">
                      <span>🚪 ${u.esc(t('room.leaveRoom'))}</span>
                    </button>
                  </div>
                </div>

                <!-- Target Misi Tim Bersama (Mulai 0 / 500 pts, hanya bertambah via Quiz Battle) -->
                <div class="well p-4 mt-5">
                  <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <div class="flex items-center gap-2">
                      <i data-lucide="flag" class="c-tint"></i>
                      <span class="fw-8 c-ink">Misi Tim (Target ${teamTarget} Poin)</span>
                    </div>
                    <span data-team-points-val class="display fw-9 t-md c-gold tabular">${teamPoints}/${teamTarget} pts</span>
                  </div>
                  <div class="prog gold"><span data-team-points-bar style="width:${teamPct}%"></span></div>
                  <div class="t-xs fw-6 c-muted mt-2">Poin Misi Tim bertambah otomatis saat anggota menjawab soal dengan benar di <b>Quiz Battle (A–E)</b>.</div>
                </div>
              </div>

              ${curCh ? `
                <!-- Teater Belajar Bersama (Khusus Kelas Aktif) -->
                <div class="card card-pad ${u.gradeClass(myGrade)}" data-room-panel="materi">
                  <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
                    <div>
                      <div class="eyebrow">${u.esc(t('common.econSma'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
                      <h3 class="h-card c-ink mt-1">📺 Teater Belajar Bersama · Materi &amp; Pembahasan Pos</h3>
                    </div>
                    <button type="button" data-room-ask-tutor class="badge t-green" style="cursor:pointer;border:0">💬 Diskusikan Materi Ini</button>
                  </div>

                  <div class="well p-3 stack-3 mb-4">
                    <div>
                      <label class="label">${u.esc(t('learn.allChapters'))} (${u.esc(t('common.gradeLabel', { grade: myGrade }))}):</label>
                      <select data-room-pick-ch class="input">
                        ${allVideos.map((v, idx) => {
                          const posDisp = EK.i18n && EK.i18n.localizeChapterPosBadge ? EK.i18n.localizeChapterPosBadge(v) : (v.pos_label || t('mtn.posNodeLabel', { pos: v.chapter_order || idx + 1 }));
                          const chTitleDisp = EK.i18n && EK.i18n.localizeChapterTitle ? EK.i18n.localizeChapterTitle(v) : v.title;
                          return `
                          <option value="${v.id}" ${v.id === curCh.id ? 'selected' : ''}>
                            ${u.esc(t('common.chapterWord'))} ${v.no || idx + 1} · ${u.esc(posDisp)} (${u.esc(t('common.gradeLabel', { grade: myGrade }))}) — ${u.esc(chTitleDisp)}
                          </option>`;
                        }).join('')}
                      </select>
                    </div>

                    <div class="flex items-center justify-between flex-wrap gap-2">
                      <div class="flex items-center flex-wrap gap-2">
                        <button type="button" data-room-vrole="primary" class="btn ${isPrimary ? 'btn-tint' : 'btn-white'} btn-sm">
                          <i data-lucide="play-circle"></i>
                          <span>Video Materi Utama · ${u.esc(curCh.primary_video_duration)}</span>
                          ${primWatched ? '<span class="badge t-green">✓</span>' : ''}
                        </button>
                        <button type="button" data-room-vrole="secondary" class="btn ${!isPrimary ? 'btn-tint' : 'btn-white'} btn-sm">
                          <i data-lucide="sparkles"></i>
                          <span>Video Latihan Soal · ${u.esc(curCh.secondary_video_duration)}</span>
                          ${secWatched ? '<span class="badge t-green">✓</span>' : ''}
                        </button>
                      </div>
                      <a href="${u.esc(ytUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-white btn-sm">
                        <i data-lucide="external-link"></i><span>Buka di YouTube</span>
                      </a>
                    </div>
                  </div>

                  <div style="position:relative;width:100%;padding-bottom:56.25%;border-radius:16px;overflow:hidden;border:2px solid var(--line);background:#0F172A">
                    <iframe
                      src="https://www.youtube.com/embed/${u.esc(ytId)}?rel=0&modestbranding=1"
                      title="${u.esc(ytTitle)}"
                      style="position:absolute;top:0;left:0;width:100%;height:100%;border:0"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowfullscreen>
                    </iframe>
                  </div>

                  <div class="well p-4 mt-4 stack-3">
                    <div class="flex items-start justify-between flex-wrap gap-3">
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center flex-wrap gap-2 mb-1">
                          <span class="badge badge-solid">${u.esc(EK.i18n && EK.i18n.localizeChapterPosBadge ? EK.i18n.localizeChapterPosBadge(curCh) : (curCh.pos_label || t('mtn.posNodeLabel', { pos: curCh.chapter_order })))} · ${isPrimary ? 'VIDEO' : 'HOTS'}</span>
                          <span class="badge t-indigo"><i data-lucide="tv"></i>${u.esc(ytChannel)}</span>
                          <span class="badge t-gold"><i data-lucide="clock"></i>${u.esc(ytDur)}</span>
                        </div>
                        <h4 class="h-card c-ink">${u.esc(ytTitle)}</h4>
                      </div>
                      <div class="flex items-center flex-wrap gap-2">
                        <button type="button" data-room-mark-watched class="btn ${watchedCur ? 'btn-white' : 'btn-primary'} btn-sm">
                          <i data-lucide="circle-check"></i>
                          <span>${watchedCur ? '✓ Sudah Ditonton' : 'Tandai Selesai Ditonton (+35 XP)'}</span>
                        </button>
                        <button type="button" data-room-ask-tutor class="btn btn-indigo btn-sm">
                          <i data-lucide="bot"></i><span>Bahas di AI Tutor</span>
                        </button>
                      </div>
                    </div>

                    ${subtopics.length ? `
                      <div class="pt-2" style="border-top:2px dashed var(--line)">
                        <div class="eyebrow mb-2">Sub-Materi (${u.esc(curCh.title)}):</div>
                        <div class="flex flex-wrap gap-2">
                          ${subtopics.map((stText) => `<span class="tag"><i data-lucide="check" class="ic-xs"></i> ${u.esc(stText)}</span>`).join('')}
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>
              ` : ''}

              <!-- Daftar Anggota Asli -->
              <div class="card card-pad" data-room-panel="quiz">
                <div class="card-head">
                  <div>
                    <div data-room-member-count class="eyebrow">${u.esc(t('room.activeMembers'))} (${members.length}/${cap})</div>
                    <h3 class="h-card c-ink mt-1">${u.esc(t('nav.room'))}</h3>
                  </div>
                  <button type="button" data-invite-friend class="btn btn-white btn-sm"><i data-lucide="share-2"></i>Bagikan Kode Undangan</button>
                </div>
                <div data-room-members-list>${renderMembersHtml(room)}</div>
              </div>
            </div>

            <!-- Kanan: Timer Fokus Pomodoro + Obrolan Kelompok Real-Time -->
            <div class="stack-5">
              <div class="card card-pad text-center" data-room-panel="timer">
                <div class="eyebrow">Timer Fokus Bersama</div>
                <div data-pomo-display class="pomo-time c-ink mt-1">${u.fmtSec(pomoSec)}</div>
                <div class="t-xs fw-6 c-muted mt-1">Sesi Fokus 25 Menit · Istirahat 5 Menit</div>
                <div class="flex justify-center gap-2 mt-3">
                  <button type="button" data-pomo-toggle class="btn ${pomoRunning ? 'btn-orange' : 'btn-primary'} btn-sm">
                    <i data-lucide="${pomoRunning ? 'pause' : 'play'}"></i>
                    <span>${pomoRunning ? 'Jeda Timer' : 'Mulai Fokus'}</span>
                  </button>
                  <button type="button" data-pomo-reset class="btn btn-white btn-sm"><i data-lucide="rotate-ccw"></i>Reset</button>
                </div>
              </div>

              <div class="card card-pad" data-room-panel="chat">
                <div class="flex items-center justify-between gap-2">
                  <div class="eyebrow">Obrolan Kelompok · Real-Time</div>
                  <span class="badge t-green" style="font-size:10px">Live Sync</span>
                </div>
                <h3 class="h-card c-ink mt-1 mb-3">Diskusi Soal &amp; Catatan Materi</h3>
                <div data-room-chat data-last-sig="${u.esc(chatSig)}" class="room-chat">
                  ${renderChatHtml(chatList)}
                </div>
                <form data-room-form class="flex gap-2 mt-3">
                  <input data-room-input class="input" placeholder="Tulis pesan atau bahas rumus…" />
                  <button type="submit" class="btn btn-primary" aria-label="Kirim pesan"><i data-lucide="send"></i></button>
                </form>
              </div>
            </div>
          </section>
        </div>`;

      u.icons(root);
      const chatBox = u.$('[data-room-chat]', root);
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    };

    const render = () => {
      if (destroyed) return;
      if (!activeRoom) renderLobby();
      else renderActiveRoom();
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
      }
    };

    render();
    loadStudentClasses();
    loadRooms();

    const unsubTick = u.onTick(() => {
      if (activeRoom && pomoRunning && pomoSec > 0) {
        pomoSec--;
        const el = u.$('[data-pomo-display]', root);
        if (el) el.textContent = u.fmtSec(pomoSec);
        if (pomoSec === 0) {
          pomoRunning = false;
          if (EK.audio) EK.audio.summit();
          if (EK.notifications && typeof EK.notifications.send === 'function') {
            const t = (k, p) => (EK.t ? EK.t(k, p) : k);
            EK.notifications.send({
              title: t('notif.pomoDoneTitle'),
              body: t('notif.pomoDoneBody', { room: activeRoom.name }),
              category: 'studyRoomInvites',
              route: 'room',
              tag: `pomo-${activeRoom.code}`,
            });
          }
          render();
        }
      }
    });

    u.on(root, 'click', '[data-room-section]', (_, btn) => {
      const next = btn.getAttribute('data-room-section');
      if ((next === 'classes' || next === 'study') && next !== lobbySection) {
        unmountClassChat();
        unmountClassLive();
        unmountLiveBanner();
        if (next === 'study') {
          stopLiveOverview();
        }
        lobbySection = next;
        render();
        if (next === 'classes' && (studentFeed.classes || []).length) {
          startLiveOverview((studentFeed.classes || []).map((c) => c.id));
        }
      }
    });

    u.on(root, 'click', '[data-room-toggle-join]', () => {
      showJoinAnotherForm = !showJoinAnotherForm;
      render();
    });

    u.on(root, 'click', '[data-room-pick-class]', async (_, btn) => {
      const cid = btn.getAttribute('data-room-pick-class');
      if (cid && cid !== selectedClassId) {
        unmountClassChat();
        unmountClassLive();
        unmountLiveBanner();
        selectedClassId = cid;
        const sess = liveSessionsByClass.get(cid);
        const curUser = store.get().user || {};
        if (sess && curUser.id && !myAttendanceBySession.has(sess.id) && EK.classLiveService) {
          const attRes = await EK.classLiveService.fetchMyAttendance(sess.id, curUser.id);
          if (!destroyed && attRes && attRes.ok && attRes.attendance) {
            myAttendanceBySession.set(sess.id, attRes.attendance);
          }
        }
        if (!destroyed) render();
      }
    });

    u.on(root, 'click', '[data-room-cls-tab]', (_, btn) => {
      const nextTab = btn.getAttribute('data-room-cls-tab');
      if ((nextTab === 'chat' || nextTab === 'live' || nextTab === 'info') && nextTab !== classDetailTab) {
        unmountClassChat();
        unmountClassLive();
        unmountLiveBanner();
        classDetailTab = nextTab;
        render();
      }
    });

    u.on(root, 'submit', '[data-room-join-class-form]', async (e, form) => {
      e.preventDefault();
      const inp = u.$('[data-room-join-class-input]', form);
      const code = (inp?.value || '').trim();
      const ts = EK.teacherService;
      if (!code || !ts) return;
      const res = await ts.joinClassByCode(code, store.get().user);
      if (!res.ok) {
        u.toast(res.error || 'Kode kelas tidak ditemukan.', { type: 'error' });
        return;
      }
      const d = res.data || {};
      u.toast(`Berhasil bergabung ke ${d.class_name || 'Kelas'}!`, {
        type: 'success',
        sub: `Guru: ${d.teacher_name || 'Guru Ekonomi'} · Kelas ${d.grade || ''}`,
      });
      showJoinAnotherForm = false;
      if (d.class_id) selectedClassId = d.class_id;
      classDetailTab = 'chat';
      await loadStudentClasses();
    });

    u.on(root, 'click', '[data-room-do-asg]', (_, btn) => {
      const asgId = btn.getAttribute('data-room-do-asg');
      const asg = (studentFeed.assignments || []).find((a) => a.id === asgId);
      if (asg && EK.studentClassHub && typeof EK.studentClassHub.openAssignmentQuizModal === 'function') {
        EK.studentClassHub.openAssignmentQuizModal(asg, () => loadStudentClasses(true));
      }
    });

    u.on(root, 'click', '[data-refresh-rooms]', () => {
      loadRooms();
    });

    u.on(root, 'click', '[data-create-room]', () => openCreateRoomModal());

    u.on(root, 'click', '[data-join-room]', (_, b) => {
      const code = b.dataset.joinRoom;
      const found = rooms.find((r) => r.code === code) || code;
      enterRoom(found, false);
    });

    u.on(root, 'submit', '[data-join-code-form]', (e, form) => {
      e.preventDefault();
      const inp = u.$('[data-join-code-input]', form);
      const code = (inp?.value || '').trim().toUpperCase();
      enterRoom(code, true);
    });

    u.on(root, 'click', '[data-leave-room]', () => leaveOrCloseActiveRoom());

    u.on(root, 'click', '[data-room-mtab]', (_, b) => {
      mobileRoomTab = b.dataset.roomMtab || 'quiz';
      const shell = u.$('.room-active-shell', root);
      if (shell) shell.setAttribute('data-active-rtab', mobileRoomTab);
      u.$$('[data-room-mtab]', root).forEach((tb) => {
        tb.classList.toggle('active', tb.dataset.roomMtab === mobileRoomTab);
      });
      if (mobileRoomTab === 'chat') {
        const chatBox = u.$('[data-room-chat]', root);
        if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
      }
    });

    u.on(root, 'change', '[data-room-pick-ch]', (_, sel) => {
      roomChapterId = sel.value;
      if (store.setTutorContext) store.setTutorContext(roomChapterId, roomVideoRole);
      render();
    });

    u.on(root, 'click', '[data-room-vrole]', (_, b) => {
      roomVideoRole = b.dataset.roomVrole;
      if (store.setTutorContext) store.setTutorContext(roomChapterId, roomVideoRole);
      render();
    });

    u.on(root, 'click', '[data-room-mark-watched]', (_, b) => {
      const added = store.watchYoutubeVideo(roomChapterId, roomVideoRole, b);
      if (!added) {
        u.toast('Video ini sudah ditandai selesai ditonton!', { type: 'info' });
      }
      render();
    });

    u.on(root, 'click', '[data-room-ask-tutor]', () => {
      if (store.setTutorContext) store.setTutorContext(roomChapterId, roomVideoRole);
      const chObj = (EK.data.curriculumVideos || []).find((c) => c.id === roomChapterId);
      if (chObj) {
        EK.pendingPrompt = `Jelaskan rangkuman dan buat kuis latihan untuk ${chObj.title} (Sub-materi: ${chObj.subtopics.join(', ')})`;
      }
      location.hash = '#tutor';
    });

    u.on(root, 'click', '[data-start-battle]', () => startGroupQuizBattle());

    u.on(root, 'click', '[data-copy-code]', (_, b) => {
      const code = b.dataset.copyCode;
      try { navigator.clipboard && navigator.clipboard.writeText(code); } catch (e) {}
      u.toast(`Kode ${code} disalin!`, { type: 'info', sub: 'Bagikan ke temanmu untuk masuk ke room ini.' });
    });

    u.on(root, 'click', '[data-invite-friend]', () => {
      if (!activeRoom) return;
      try { navigator.clipboard && navigator.clipboard.writeText(activeRoom.code); } catch (e) {}
      u.toast(`Kode Undangan ${activeRoom.code} disalin!`, {
        type: 'success',
        sub: 'Temanmu dapat memasukkan kode tersebut di Lobby Study Room.',
      });
    });

    u.on(root, 'click', '[data-pomo-toggle]', () => {
      pomoRunning = !pomoRunning;
      const btn = u.$('[data-pomo-toggle]', root);
      if (btn) {
        btn.className = `btn ${pomoRunning ? 'btn-orange' : 'btn-primary'} btn-sm`;
        btn.innerHTML = `<i data-lucide="${pomoRunning ? 'pause' : 'play'}"></i><span>${pomoRunning ? 'Jeda Timer' : 'Mulai Fokus'}</span>`;
        u.icons(btn);
      }
    });

    u.on(root, 'click', '[data-pomo-reset]', () => {
      pomoRunning = false;
      pomoSec = 25 * 60;
      const el = u.$('[data-pomo-display]', root);
      if (el) el.textContent = u.fmtSec(pomoSec);
      const btn = u.$('[data-pomo-toggle]', root);
      if (btn) {
        btn.className = 'btn btn-primary btn-sm';
        btn.innerHTML = '<i data-lucide="play"></i><span>Mulai Fokus</span>';
        u.icons(btn);
      }
    });

    u.on(root, 'submit', '[data-room-form]', async (e, form) => {
      e.preventDefault();
      if (!activeRoom) return;
      const inp = u.$('[data-room-input]', form);
      const txt = (inp?.value || '').trim();
      if (!txt) return;
      inp.value = '';

      const msgObj = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        who: S.user.name,
        userId: S.user.id || '',
        avatar: {
          avatarType: S.user.avatarType,
          avatarImage: S.user.avatarImage,
          avatarEmoji: S.user.avatarEmoji,
          avatarColor: S.user.avatarColor,
          avatarInitials: S.user.avatarInitials,
          avatarConfig: S.user.avatarConfig ? { ...S.user.avatarConfig, history: undefined } : null,
        },
        text: txt,
        sys: false,
        ts: Date.now(),
      };
      activeRoom.chat = [...(activeRoom.chat || []), msgObj];
      patchActiveRoomLiveDom();

      if (comm && typeof comm.sendRoomMessage === 'function') {
        const updated = await comm.sendRoomMessage(activeRoom.code, msgObj);
        if (updated && activeRoom && activeRoom.code === updated.code && !destroyed) {
          activeRoom = updated;
          patchActiveRoomLiveDom();
        }
      }
    });

    const unsubGrade = store.on('grade', () => {
      if (destroyed) return;
      unmountClassChat();
      unmountClassLive();
      unmountLiveBanner();
      stopLiveOverview();
      stopRoomSubscriptions();
      pomoRunning = false;
      activeRoom = null;
      roomChapterId = resolveGradeChapterId(null, getMyGrade());
      render();
      loadRooms();
      if (lobbySection === 'classes' && (studentFeed.classes || []).length) {
        startLiveOverview((studentFeed.classes || []).map((c) => c.id));
      }
    });

    return () => {
      destroyed = true;
      unmountClassChat();
      unmountClassLive();
      unmountLiveBanner();
      stopLiveOverview();
      stopRoomSubscriptions();
      if (unsubLobbyRt) {
        try { unsubLobbyRt(); } catch (e) {}
        unsubLobbyRt = null;
      }
      try { unsubGrade(); } catch (e) {}
      unsubTick();
    };
  };
})();
