// Auth session guard and background cloud hydrator
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;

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

  function resetPublicSurfaceOnLogout() {
    if (EK.monetization && typeof EK.monetization.resetToGuest === 'function') {
      EK.monetization.resetToGuest();
    }
    try {
      // Pertahankan ekopuncak_theme dan ekopuncak_lang agar preferensi user tetap sinkron setelah logout
      localStorage.removeItem('ekopuncak_theme_mode');
      localStorage.removeItem('ep_theme');
      localStorage.removeItem('theme');
      localStorage.removeItem('ekopuncak_language_code');
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf('ekopuncak_lang_') === 0) localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  const authGuard = {
    initialized: false,
    cloudProfileHydrated: false,

    /**
     * Memastikan pengguna memiliki sesi login asli yang valid (sinkron).
     */
    ensureSession() {
      const params = new URLSearchParams(window.location.search || '');
      if (params.get('logout') === '1') {
        if (EK.db && EK.db.auth) EK.db.auth.signOut();
        resetPublicSurfaceOnLogout();
        window.location.replace('login.html');
        return null;
      }

      const sess = EK.db ? EK.db.getSession() : null;
      if (
        !sess ||
        !sess.user ||
        !sess.user.id ||
        !String(sess.user.id).trim() ||
        (EK.db && EK.db.isLegacyDemoIdentity && EK.db.isLegacyDemoIdentity(sess.user.id, sess.user.email))
      ) {
        if (EK.db) EK.db.clearSession();
        resetPublicSurfaceOnLogout();
        window.location.replace('login.html');
        return null;
      }

      if (EK.store && sess.user) {
        EK.store.hydrateFromSession(sess.user);
      }

      this.initialized = true;
      return sess;
    },

    /**
     * Versi asinkron: memeriksa dulu apakah URL membawa token verifikasi/OAuth callback.
     * Jika ya, aktifkan sesi lalu biarkan enforceProfileOnboardingGate() memverifikasi profil server.
     */
    async ensureSessionAsync() {
      const params = new URLSearchParams(window.location.search || '');
      if (params.get('logout') === '1') {
        if (EK.db && EK.db.auth) await EK.db.auth.signOut();
        resetPublicSurfaceOnLogout();
        window.location.replace('login.html');
        return null;
      }

      if (EK.db && EK.db.auth && typeof EK.db.auth.hasUrlAuthCallback === 'function' && EK.db.auth.hasUrlAuthCallback()) {
        const cb = await EK.db.auth.consumeEmailConfirmCallback(window.location, { deferLocalSession: true });
        if (cb && cb.ok && cb.user) {
          const savedSess = typeof EK.db.setSession === 'function'
            ? EK.db.setSession({
                userId: cb.user.id,
                email: cb.user.email,
                name: cb.user.name,
                mode: 'cloud',
                accessToken: cb.accessToken || '',
                profile: cb.profile || cb.user,
                user: cb.user,
                profileIncomplete: true,
              })
            : cb.session;
          if (EK.store && cb.user) {
            EK.store.hydrateFromSession(cb.user);
          }
          this.initialized = true;
          return savedSess || EK.db.getSession();
        }
      }

      return this.ensureSession();
    },

    /**
     * Gerbang wajib Lengkapi Profil saat boot app.html.
     * Memuat profil aktual dari server terlebih dahulu:
     * - Jika gagal karena jaringan: tampilkan state error + Coba Lagi (JANGAN arahkan ke onboarding).
     * - Jika berhasil dan needsProfileOnboarding(profile) === true: tahan user di modal Lengkapi Profil Pendaki.
     */
    async enforceProfileOnboardingGate() {
      const sess = EK.db ? EK.db.getSession() : null;
      const uid = String((sess && sess.user && sess.user.id) || (sess && sess.userId) || '').trim();
      if (!sess || !uid) return { ok: false, reason: 'NO_SESSION' };

      const isPureLocal = Boolean(sess.mode === 'local' && !sess.accessToken);
      if (isPureLocal) {
        return { ok: true, localOnly: true };
      }

      const helper = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);
      const gateUi = EK.profileOnboardingGate;
      if (!helper || !gateUi || !(EK.db && EK.db.auth && typeof EK.db.auth.fetchServerProfile === 'function')) {
        return { ok: true, skipped: true };
      }

      const runCheck = async (showSpinner) => {
        if (showSpinner || sess.profileIncomplete === true) {
          gateUi.showLoading({
            title: 'Memeriksa Profil Akun...',
            subtitle: 'Memuat data profil Anda dari server EkoPuncak.',
          });
        }

        const fetchRes = await EK.db.auth.fetchServerProfile(uid);
        const evalRes = helper.evaluateProfileGateResult(fetchRes);

        if (evalRes.status === 'error') {
          return new Promise((resolve) => {
            gateUi.showError({
              title: 'Gagal Memuat Profil',
              message: evalRes.error || 'Koneksi ke server terganggu. Periksa internet Anda lalu coba lagi.',
              onRetry: async () => {
                const retryRes = await runCheck(true);
                resolve(retryRes);
              },
              onSignOut: async () => {
                await this.logout();
                resolve({ ok: false, signedOut: true });
              },
            });
          });
        }

        const serverProfile = evalRes.profile;
        if (evalRes.status === 'complete' && serverProfile) {
          gateUi.close();
          const normSchool = helper.normalizeSchoolName(serverProfile.school || serverProfile.school_name || '');
          const nextGrade =
            parseValidGrade(serverProfile.grade ?? serverProfile.grade_level) ||
            parseValidGrade(sess.user && (sess.user.kelas ?? sess.user.grade)) ||
            11;
          const nextUser = {
            ...(sess.user || {}),
            id: uid,
            email: serverProfile.email || (sess.user && sess.user.email) || sess.email || '',
            name: serverProfile.full_name || (sess.user && sess.user.name) || sess.name || 'Pendaki',
            school: normSchool,
            schoolName: normSchool,
            grade: nextGrade,
            kelas: nextGrade,
            role: serverProfile.role === 'teacher' ? 'teacher' : 'student',
            nuptk: serverProfile.nuptk || (sess.user && sess.user.nuptk) || '',
            nip: serverProfile.nip || (sess.user && sess.user.nip) || '',
            verificationStatus: serverProfile.verification_status || (sess.user && sess.user.verificationStatus) || 'pending',
            verification_status: serverProfile.verification_status || (sess.user && sess.user.verificationStatus) || 'pending',
            verificationMethod: serverProfile.verification_method !== undefined ? serverProfile.verification_method : (sess.user && sess.user.verificationMethod) || null,
            verification_method: serverProfile.verification_method !== undefined ? serverProfile.verification_method : (sess.user && sess.user.verificationMethod) || null,
            teacherAsnType: serverProfile.teacher_asn_type !== undefined ? serverProfile.teacher_asn_type : (sess.user && sess.user.teacherAsnType) || null,
            teacher_asn_type: serverProfile.teacher_asn_type !== undefined ? serverProfile.teacher_asn_type : (sess.user && sess.user.teacherAsnType) || null,
            profileCompleted: true,
            profile_completed: true,
          };
          if (typeof EK.db.saveSession === 'function') {
            EK.db.saveSession({
              ...sess,
              name: nextUser.name,
              email: nextUser.email,
              user: nextUser,
              profile: nextUser,
              profileIncomplete: false,
            });
          }
          if (EK.store && typeof EK.store.hydrateFromSession === 'function') {
            EK.store.hydrateFromSession(nextUser);
          }
          return { ok: true, profile: serverProfile, user: nextUser };
        }

        // Profil berhasil dimuat dan perlu dilengkapi -> tahan di modal wajib Lengkapi Profil Pendaki
        if (typeof EK.db.saveSession === 'function') {
          EK.db.saveSession({ ...sess, profileIncomplete: true });
        }

        let activeCloud = null;
        if (typeof EK.db.auth.getActiveCloudUser === 'function') {
          activeCloud = await EK.db.auth.getActiveCloudUser().catch(() => null);
        }
        let pulled = null;
        if (EK.db.sync && typeof EK.db.sync.pullUser === 'function') {
          pulled = await EK.db.sync.pullUser(uid, (sess.user && sess.user.email) || sess.email || '').catch(() => null);
        }

        const authUser = (activeCloud && activeCloud.authUser) || {
          id: uid,
          email: (sess.user && sess.user.email) || sess.email || '',
          user_metadata: {
            full_name: (sess.user && sess.user.name) || sess.name || '',
            avatar_url: (sess.user && (sess.user.avatarUrl || sess.user.avatar_url)) || '',
          },
        };
        const isGoogle = Boolean(activeCloud && Array.isArray(activeCloud.providers) && activeCloud.providers.includes('google'));

        const modalRes = await gateUi.open({
          authUser,
          profile: serverProfile || (pulled && pulled.profile) || null,
          accessToken: (activeCloud && activeCloud.accessToken) || sess.accessToken || '',
          pulled,
          isGoogle,
          onSignOut: async () => {
            await this.logout();
          },
        });

        if (!modalRes || modalRes.signedOut) {
          return { ok: false, signedOut: true };
        }

        if (modalRes.completed && modalRes.user) {
          if (EK.store && typeof EK.store.hydrateFromSession === 'function') {
            EK.store.hydrateFromSession(modalRes.user);
          }
          const isTeacher = modalRes.user.role === 'teacher';
          const targetHash = isTeacher ? '#teacher-dashboard' : '#dashboard';
          if (window.location.hash !== targetHash) {
            window.location.hash = targetHash;
          }
          return { ok: true, profile: modalRes.profile, user: modalRes.user, justCompleted: true };
        }

        return { ok: false };
      };

      return runCheck(false);
    },

    // Background two-way sync with cloud storage
    async syncWithCloud() {
      if (!EK.db) return { ok: false, mode: 'local' };
      const sumExpeditionScore = (expObj) => {
        if (!expObj || typeof expObj !== 'object') return 0;
        const bag = expObj.mountains && typeof expObj.mountains === 'object' ? expObj.mountains : expObj;
        let total = 0;
        Object.entries(bag).forEach(([k, m]) => {
          if (k === 'unlockedRewards' || k === 'seenStories' || k === 'schemaVersion' || !m || typeof m !== 'object') return;
          let stepCount = 0;
          if (m.chapters && typeof m.chapters === 'object') {
            Object.values(m.chapters).forEach((ch) => {
              if (ch && Array.isArray(ch.completedSteps)) stepCount += ch.completedSteps.length;
            });
          }
          total += (Number(m.completedPos) || 0) * 10 + (Number(m.stars) || 0) * 25 + Object.keys(m.posStars || {}).length + stepCount * 3;
        });
        return total;
      };
      try {
        if (EK._sessionFrozen) return { ok: false, mode: 'frozen' };
        const pingRes = await EK.db.ping();
        const sess = EK.db.getSession();
        let storeState = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
        const sessUid = String((sess && sess.user && sess.user.id) || (sess && sess.userId) || '').trim();
        const storeUid = String((storeState && storeState.user && storeState.user.id) || '').trim();
        /* Jika state di memori masih milik akun lain dibanding sesi aktif, pulihkan dari sesi terlebih dahulu */
        if (sessUid && storeUid && sessUid !== storeUid) {
          if (EK.store && typeof EK.store.hydrateFromSession === 'function' && sess && sess.user) {
            EK.store.hydrateFromSession(sess.user);
            storeState = EK.store.get();
          } else {
            return { ok: false, mode: 'user_mismatch' };
          }
        }
        const uid = sessUid || (storeState && storeState.user && storeState.user.id) || '';
        const email = (sess && sess.user && sess.user.email) || (storeState && storeState.user && storeState.user.email) || '';
        if (uid && (pingRes.ok || (EK.db.canWriteCloud && EK.db.canWriteCloud()))) {
          let verifiedAuthEmail = '';
          let verifiedAuthUid = '';
          let cloudAuthRejected = false;
          if (EK.db.auth && typeof EK.db.auth.getSecurityInfo === 'function') {
            try {
              const sec = await EK.db.auth.getSecurityInfo();
              if (sec && sec.isCloudSession) {
                if (sec.email) verifiedAuthEmail = sec.email;
                if (sec.userId) verifiedAuthUid = String(sec.userId).trim();
              } else if (sec && sec.authRejected === true && !sec.isCloudSession) {
                cloudAuthRejected = true;
              }
            } catch (e) {}
          }
          /* Jika JWT cloud aktif milik user yang berbeda dari sesi lokal tab ini, bekukan & reload */
          if (verifiedAuthUid && String(uid) !== verifiedAuthUid) {
            console.warn('[EkoPuncak AuthGuard] Mismatch session.user.id vs JWT aktif — membatalkan sync.', {
              localUid: uid,
              verifiedAuthUid,
            });
            EK._sessionFrozen = true;
            window.location.reload();
            return { ok: false, mode: 'user_mismatch' };
          }
          // Jika server online secara eksplisit menolak sesi cloud (token expired tak bisa di-refresh / akun sudah dihapus),
          // bersihkan sesi lokal dan arahkan bersih ke halaman login tanpa loop.
          if (cloudAuthRejected && sess && sess.mode === 'cloud' && !this._redirectingExpiredSession) {
            this._redirectingExpiredSession = true;
            try {
              if (EK.db.auth && typeof EK.db.auth.signOut === 'function') {
                await EK.db.auth.signOut();
              } else if (typeof EK.db.clearSession === 'function') {
                EK.db.clearSession();
              }
              try { localStorage.removeItem('ekopuncak-sb-auth'); } catch (e) {}
              resetPublicSurfaceOnLogout();
            } catch (e) {}
            const isDesktop = Boolean(
              (window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop === true) ||
              (window.location && window.location.protocol === 'app:')
            );
            window.location.replace(isDesktop ? 'login.html?mode=login&reason=session_expired' : 'login.html');
            return { ok: false, mode: 'expired' };
          }
          const pulled = await EK.db.sync.pullUser(uid, verifiedAuthEmail || email);
          if (pulled && (pulled.profile || pulled.userSyncState) && EK.store && typeof EK.store.hydrateFromCloud === 'function') {
            EK.store.hydrateFromCloud(pulled);
            /* Segera perbarui cache sesi localStorage agar status verification_status terbaru ('verified') tidak basi saat reload */
            if (pulled.profile && sess && sess.user && typeof EK.db.saveSession === 'function') {
              const cp = pulled.profile;
              const nextSessUser = {
                ...sess.user,
                ...(verifiedAuthEmail ? { email: verifiedAuthEmail } : {}),
                ...(cp.full_name ? { name: cp.full_name, full_name: cp.full_name } : {}),
                ...(cp.school ? { school: cp.school, schoolName: cp.school } : {}),
                ...(cp.role ? { role: cp.role } : {}),
                ...(cp.verification_status
                  ? { verificationStatus: cp.verification_status, verification_status: cp.verification_status }
                  : {}),
                ...(cp.verification_method !== undefined
                  ? { verificationMethod: cp.verification_method, verification_method: cp.verification_method }
                  : {}),
                ...(cp.teacher_asn_type !== undefined
                  ? { teacherAsnType: cp.teacher_asn_type, teacher_asn_type: cp.teacher_asn_type }
                  : {}),
                ...(typeof cp.profile_completed === 'boolean'
                  ? { profileCompleted: cp.profile_completed, profile_completed: cp.profile_completed }
                  : {}),
                ...(parseValidGrade(cp.grade ?? cp.grade_level)
                  ? {
                      grade: parseValidGrade(cp.grade ?? cp.grade_level),
                      kelas: parseValidGrade(cp.grade ?? cp.grade_level),
                    }
                  : {}),
              };
              EK.db.saveSession({
                ...sess,
                ...(verifiedAuthEmail ? { email: verifiedAuthEmail } : {}),
                ...(typeof cp.profile_completed === 'boolean' ? { profileIncomplete: !cp.profile_completed } : {}),
                user: nextSessUser,
              });
            }
          }
          if (verifiedAuthEmail && EK.db.auth && typeof EK.db.auth.syncVerifiedEmail === 'function') {
            const profEmail = String((pulled && pulled.profile && pulled.profile.email) || '').trim().toLowerCase();
            const ussEmail = String((pulled && pulled.userSyncState && pulled.userSyncState.email) || '').trim().toLowerCase();
            const localEmailNow = String((EK.store && EK.store.get && EK.store.get().user && EK.store.get().user.email) || '').trim().toLowerCase();
            if (profEmail !== verifiedAuthEmail || ussEmail !== verifiedAuthEmail || localEmailNow !== verifiedAuthEmail) {
              await EK.db.auth.syncVerifiedEmail(uid, verifiedAuthEmail).catch(() => {});
            }
          }
          this.cloudProfileHydrated = true;

          // Push local state when cloud has no user_sync_state row or lags behind local progress
          if (!EK._sessionFrozen && EK.store && typeof EK.store.get === 'function' && EK.db.sync && typeof EK.db.sync.pushNow === 'function') {
            const S = EK.store.get();
            if (!S || !S.user || String(S.user.id || '').trim() !== String(uid).trim()) {
              return { ok: false, mode: 'user_mismatch' };
            }
            const p = pulled && pulled.profile ? pulled.profile : null;
            const uss = pulled && pulled.userSyncState ? pulled.userSyncState : null;
            const csUss = uss && uss.study_state && uss.study_state.canonicalSync ? uss.study_state.canonicalSync : null;
            const csProf = p && p.prefs_json && p.prefs_json.canonicalSync ? p.prefs_json.canonicalSync : null;

            const localXp = Math.max(Number(S?.user?.xp) || 0, Number(S?.user?.xp_total) || 0);
            const profXp = Math.max(Number(p?.xp_total) || 0, Number(p?.xp) || 0, Number(csProf?.xp) || 0);
            const ussXp = Math.max(Number(uss?.xp_total) || 0, Number(uss?.xp) || 0, Number(csUss?.xp) || 0);
            const localDailyXp = Number(S?.counters?.xpToday) || 0;
            const ussDailyXp = Math.max(Number(uss?.xp_today) || 0, Number(csUss?.daily_xp) || 0);
            const localStreak = Math.max(Number(S?.user?.streak) || 0, Number(S?.user?.streak_days) || 0);
            const profStreak = Math.max(Number(p?.streak_days) || 0, Number(p?.streak) || 0, Number(csProf?.streak) || 0);
            const ussStreak = Math.max(Number(uss?.streak_days) || 0, Number(uss?.streak) || 0, Number(csUss?.streak) || 0);
            const localMtnScore = sumExpeditionScore(S?.mountainExpeditionProgress);
            const profMtnScore = Math.max(
              sumExpeditionScore(csProf?.mountain_expedition_progress),
              sumExpeditionScore(p?.prefs_json?.learningLib?.mountainExpeditionProgress)
            );
            const ussMtnScore = Math.max(
              sumExpeditionScore(uss?.mountain_expedition_progress),
              sumExpeditionScore(uss?.study_state?.mountainExpeditionProgress),
              sumExpeditionScore(csUss?.mountain_expedition_progress)
            );
            const localVidCount = Array.isArray(S?.videosWatched) ? S.videosWatched.length : 0;
            const cloudVidCount = Math.min(
              Array.isArray(p?.completed_modules) ? p.completed_modules.length : 0,
              Array.isArray(uss?.completed_videos) ? uss.completed_videos.length : 0
            );
            const localPdfCount = Array.isArray(S?.pdfsRead) ? S.pdfsRead.length : 0;
            const cloudPdfCount = Array.isArray(uss?.completed_pdfs) ? uss.completed_pdfs.length : 0;
            const localPhoto = S?.user?.avatarUrl || S?.user?.avatarImage || S?.user?.avatar_image || S?.user?.avatarConfig?.uploadDataUrl || '';
            const cloudPhoto = uss?.avatar_url || p?.avatar_url || p?.avatar_image || p?.avatar_meta?.avatarImage || '';
            const localAttemptsCount = Object.values(S?.questionAttempts || {}).reduce((acc, m) => acc + Object.keys(m || {}).length, 0);
            const cloudAttemptsCount = Object.values(uss?.question_attempts || {}).reduce((acc, m) => acc + Object.keys(m || {}).length, 0);
            const localBadgesCount = Array.isArray(S?.badges) ? S.badges.length : 0;
            const cloudBadgesCount = Array.isArray(uss?.unlocked_badges) ? uss.unlocked_badges.length : 0;
            const localSeenCount = Array.isArray(S?.seenQuestionIds) ? S.seenQuestionIds.length : 0;
            const cloudSeenCount = Array.isArray(uss?.study_state?.seenQuestionIds) ? uss.study_state.seenQuestionIds.length : 0;
            const localQuestsCount = Object.keys(S?.claimedQuests || {}).filter((k) => S.claimedQuests[k]).length;
            const cloudQuestsCount = Object.keys(uss?.daily_missions?.claimedQuests || csUss?.claimed_quests || {}).filter((k) => (uss?.daily_missions?.claimedQuests || csUss?.claimed_quests)[k]).length;
            const localHistCount = Object.keys(S?.counters?.xpHistory || {}).length;
            const cloudHistCount = Object.keys(uss?.daily_missions?.counters?.xpHistory || csUss?.xp_history || {}).length;

            const profileIncomplete =
              !p ||
              !String(p.school || '').trim() ||
              !String(p.full_name || '').trim() ||
              (S?.user?.role === 'teacher' && p.role !== 'teacher');

            let localTheme = '';
            try {
              const savedT = localStorage.getItem('ekopuncak_theme');
              if (savedT === 'dark' || savedT === 'light') localTheme = savedT;
            } catch (e) {}
            const profTheme = p?.preferences?.theme_mode || '';
            const ussTheme = uss?.preferences?.theme_mode || '';
            const themeMismatch = Boolean(localTheme && (profTheme !== localTheme || ussTheme !== localTheme));

            let localLang = '';
            try {
              const savedL = localStorage.getItem('ekopuncak_lang');
              if (savedL) {
                localLang = EK.i18n && typeof EK.i18n.normalizeCode === 'function' ? EK.i18n.normalizeCode(savedL) : savedL.trim();
              }
            } catch (e) {}
            const profLang = p?.preferences?.language || p?.preferences?.language_code || '';
            const ussLang = uss?.preferences?.language || uss?.preferences?.language_code || '';
            const langMismatch = Boolean(localLang && (profLang !== localLang || ussLang !== localLang));

            const needsPush =
              Boolean(EK._pendingPreHydratePush) ||
              profileIncomplete ||
              themeMismatch ||
              langMismatch ||
              !uss ||
              !csUss ||
              localXp > ussXp ||
              localXp > profXp ||
              localDailyXp > ussDailyXp ||
              localStreak > ussStreak ||
              localStreak > profStreak ||
              localMtnScore > ussMtnScore ||
              localMtnScore > profMtnScore ||
              localVidCount > cloudVidCount ||
              localPdfCount > cloudPdfCount ||
              localAttemptsCount > cloudAttemptsCount ||
              localBadgesCount > cloudBadgesCount ||
              localSeenCount > cloudSeenCount ||
              localQuestsCount > cloudQuestsCount ||
              localHistCount > cloudHistCount ||
              (Boolean(localPhoto) && !cloudPhoto);

            if (needsPush) {
              EK._pendingPreHydratePush = false;
              /* Jika foto avatar masih berupa data:image/, coba unggah dulu ke Storage bucket `avatars` */
              if (localPhoto && String(localPhoto).startsWith('data:image/') && typeof EK.db.uploadAvatarPhoto === 'function') {
                try {
                  const uploadedUrl = await EK.db.uploadAvatarPhoto(S.user.id, localPhoto);
                  if (uploadedUrl && uploadedUrl !== localPhoto) {
                    S.user.avatarUrl = uploadedUrl;
                    S.user.avatarImage = uploadedUrl;
                    S.user.avatar_image = uploadedUrl;
                    if (S.user.avatarConfig && typeof S.user.avatarConfig === 'object') {
                      S.user.avatarConfig.uploadDataUrl = uploadedUrl;
                    }
                    EK.store.save(true);
                  }
                } catch (e) {}
              }
              if (S?.user?.role === 'teacher' && profileIncomplete && EK.teacherService && typeof EK.teacherService.updateTeacherProfile === 'function') {
                const upRes = await EK.teacherService.updateTeacherProfile(S.user.id, {
                  email: S.user.email || '',
                  full_name: S.user.name || '',
                  school: S.user.school || S.user.schoolName || '',
                  nuptk: S.user.nuptk || null,
                  nip: S.user.nip || null,
                  teacher_asn_type: S.user.teacherAsnType || S.user.teacher_asn_type || null,
                  avatar_url: S.user.avatarUrl || '',
                  avatar_config: S.user.avatarConfig || null,
                  subject_focus: S.user.subjectFocus || 'Ekonomi SMA',
                });
                if (upRes && !upRes.cloud) {
                  console.warn('[EkoPuncak AuthGuard] Auto-sync profil guru ke public.profiles gagal:', upRes.error || 'unknown');
                }
              }
              const pushRes = await EK.db.sync.pushNow(EK.store.get(), { allowBeforeHydrate: true, reason: 'web_boot_sync' });
              if (pushRes && !pushRes.ok && !pushRes.skipped) {
                console.warn('[EkoPuncak AuthGuard] Auto-sync pushNow gagal:', pushRes);
              }
            }
          }

          // Migrate local EkoTutor chat history to Supabase ai_chat_sessions
          if (EK.crossSync && typeof EK.crossSync.syncLocalChatsToCloud === 'function') {
            EK.crossSync.syncLocalChatsToCloud().catch((err) => {
              console.warn('[EkoPuncak AuthGuard] syncLocalChatsToCloud gagal:', err && (err.message || err));
            });
          } else if (EK.crossSync && typeof EK.crossSync.migrateLocalChatsToCloud === 'function') {
            EK.crossSync.migrateLocalChatsToCloud().catch((err) => {
              console.warn('[EkoPuncak AuthGuard] migrateLocalChatsToCloud gagal:', err && (err.message || err));
            });
          }
        }
        this.cloudProfileHydrated = true;
        return pingRes;
      } catch (e) {
        this.cloudProfileHydrated = true;
        console.warn('[EkoPuncak AuthGuard] syncWithCloud gagal:', e && (e.message || e));
        return { ok: false, mode: 'offline' };
      }
    },

    async logout() {
      if (EK.db && EK.db.auth) {
        await EK.db.auth.signOut();
      }
      resetPublicSurfaceOnLogout();
      window.location.href = 'login.html';
    },
  };

  // Re-sync when tab regains focus, becomes visible, or network comes back online
  try {
    let lastAutoSyncAt = 0;
    const triggerBgSync = () => {
      if (!authGuard.initialized || EK._sessionFrozen) return;
      const now = Date.now();
      if (now - lastAutoSyncAt < 2500) return;
      lastAutoSyncAt = now;
      authGuard.syncWithCloud().catch(() => {});
    };
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') triggerBgSync();
      });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('focus', triggerBgSync);
      window.addEventListener('online', triggerBgSync);
    }
  } catch (e) {}

  EK.authGuard = authGuard;
})();
