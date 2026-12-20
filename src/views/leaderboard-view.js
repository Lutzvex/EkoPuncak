// Challenges, mini-modes, badges, and seasonal league leaderboard (#leaderboard)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const ui = EK.ui;
  const store = EK.store;

  const TRAIL_BY_GRADE = { 10: 'mikro', 11: 'makro', 12: 'akuntansi' };
  const KEYS = ['A', 'B', 'C', 'D', 'E'];

  function streakMultiplier(streak) {
    if (streak >= 10) return 3;
    if (streak >= 6) return 2;
    if (streak >= 3) return 1.5;
    return 1;
  }

  // Mini-mode: 3-minute speedrun (180s)
  function openSpeedrun3MinModal(onComplete, myGrade) {
    const g = [10, 11, 12].includes(Number(myGrade)) ? Number(myGrade) : (store.userGrade ? store.userGrade() : 11);
    const hub = EK.data && EK.data.challengeHub;
    const pool = hub ? hub.buildGradeQuestionPool(g, 40) : [];
    if (!pool.length) {
      u.toast('Bank soal belum siap untuk Speedrun.', { type: 'error' });
      return;
    }

    let timeLeft = 180; // 3 Menit penuh!
    let idx = 0;
    let correct = 0;
    let wrong = 0;
    let finished = false;
    let curQ = u.prepQ(pool[0]);

    const m = u.modal({
      size: 'lg',
      dismissible: false,
      onClose: () => clearInterval(tmr),
      html: `<div class="${u.gradeClass(g)}" data-sr-root></div>`,
    });
    const host = u.$('[data-sr-root]', m.el);

    const finishRun = () => {
      if (finished) return;
      finished = true;
      clearInterval(tmr);
      const xpEarned = correct * 12;
      if (xpEarned > 0) store.addXP(xpEarned, null, 'Speedrun 3 Menit');
      const runInfo = store.recordChallengeRun
        ? store.recordChallengeRun({ mode: 'speedrun', grade: g, score: correct, streak: correct, durationSec: 180 - timeLeft })
        : { isRecord: false };
      if (correct >= 5) u.confetti(140);
      if (EK.audio) (correct >= 5 ? EK.audio.summit() : EK.audio.click());

      host.innerHTML = `
        <div class="modal-body text-center p-6 stack-4">
          <div class="ic-box lg mx-auto t-gold solid"><i data-lucide="zap"></i></div>
          <div class="badge t-gold mx-auto">SPEEDRUN 3 MIN · ${u.esc((EK.t ? EK.t('common.gradeLabel', { grade: g }) : `Kelas ${g}`).toUpperCase())}</div>
          <h3 class="h-page c-ink">${correct} Soal Terjawab Benar!</h3>
          <p class="c-muted fw-7">${runInfo.isRecord ? 'REKOR PRIBADI BARU TERCATAT DI PAPAN KELAS!' : 'Terus latih kecepatan hitung & kurvamu untuk memecahkan rekor kelas!'}</p>
          <div class="cols-3">
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Skor Benar</div><div class="display fw-9 t-xl c-green mt-1">${correct}</div></div>
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Salah</div><div class="display fw-9 t-xl c-red mt-1">${wrong}</div></div>
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Hadiah XP</div><div class="display fw-9 t-xl c-gold mt-1">+${xpEarned} XP</div></div>
          </div>
          <div class="flex justify-center gap-3 mt-2">
            <button type="button" data-sr-again class="btn btn-gold btn-lg"><i data-lucide="rotate-ccw"></i><span>Main Speedrun Lagi</span></button>
            <button type="button" data-close class="btn btn-primary btn-lg">Selesai</button>
          </div>
        </div>`;
      u.icons(host);
      u.$('[data-sr-again]', host)?.addEventListener('click', () => {
        m.close();
        openSpeedrun3MinModal(onComplete, g);
      });
      onComplete && onComplete();
    };

    const paintQ = () => {
      if (finished) return;
      host.innerHTML = `
        <div class="tryout-head t-gold">
          <div class="ic-box sm solid"><i data-lucide="zap"></i></div>
          <div class="min-w-0 flex-1">
            <div class="eyebrow">Speedrun · ${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: g }) : `Kelas ${g}`)}</div>
            <h3 class="h-card c-ink">Soal #${idx + 1} · Benar: <b class="c-green">${correct}</b> · Salah: <b class="c-red">${wrong}</b></h3>
          </div>
          <div class="timer ${timeLeft <= 20 ? 'warn' : ''}" data-sr-timerbox>
            <i data-lucide="timer"></i>
            <span data-sr-timer>${u.fmtSec(timeLeft)}</span>
          </div>
          <button type="button" data-sr-stop class="btn btn-white btn-sm">Selesai</button>
        </div>
        <div class="modal-body stack-4">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="badge t-sky">${u.esc(curQ.tag || (EK.t ? EK.t('common.gradeLabel', { grade: g }) : `Kelas ${g}`))}</span>
            <span class="badge t-gold">+12 XP per jawaban benar · Tanpa batas jumlah soal!</span>
          </div>
          <div class="q-card"><p class="q-text">${u.esc(curQ.q)}</p></div>
          <div class="stack-2">
            ${curQ.opts.map((opt, oi) => `
              <button type="button" class="opt" data-sr-opt="${oi}">
                <span class="key">${KEYS[oi]}</span>
                <span class="flex-1">${u.esc(opt)}</span>
              </button>`).join('')}
          </div>
        </div>`;
      u.icons(host);
      u.$('[data-sr-stop]', host)?.addEventListener('click', finishRun);
      u.$$('[data-sr-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pick = Number(btn.dataset.srOpt);
          const ok = pick === curQ.a;
          if (ok) { correct++; EK.audio && EK.audio.correct(); }
          else { wrong++; EK.audio && EK.audio.wrong(); }
          idx++;
          curQ = u.prepQ(pool[idx % pool.length]);
          paintQ();
        });
      });
    };

    paintQ();
    const tmr = setInterval(() => {
      if (finished) return;
      timeLeft = Math.max(0, timeLeft - 1);
      const tEl = u.$('[data-sr-timer]', host);
      if (tEl) tEl.textContent = u.fmtSec(timeLeft);
      if (timeLeft <= 20) u.$('[data-sr-timerbox]', host)?.classList.add('warn');
      if (timeLeft <= 0) finishRun();
    }, 1000);
  }

  // Mini-mode: sudden death HOTS (1 life)
  function openSuddenDeathModal(onComplete, myGrade) {
    const g = [10, 11, 12].includes(Number(myGrade)) ? Number(myGrade) : (store.userGrade ? store.userGrade() : 11);
    const hub = EK.data && EK.data.challengeHub;
    const pool = hub ? hub.buildGradeQuestionPool(g, 35) : [];
    if (!pool.length) return;

    let streak = 0;
    let scorePts = 0;
    let idx = 0;
    let curQ = u.prepQ(pool[0]);

    const m = u.modal({
      size: 'lg',
      dismissible: true,
      html: `<div class="${u.gradeClass(g)}" data-sd-root></div>`,
    });
    const host = u.$('[data-sd-root]', m.el);

    const endGame = (wrongQ, chosenIdx) => {
      const xpEarned = Math.min(350, Math.round(scorePts / 10));
      if (xpEarned > 0) store.addXP(xpEarned, null, 'Sudden Death HOTS');
      const runInfo = store.recordChallengeRun
        ? store.recordChallengeRun({ mode: 'sudden_death', grade: g, score: streak, streak, durationSec: 0 })
        : { isRecord: false };
      if (streak >= 5) u.confetti(120);

      host.innerHTML = `
        <div class="modal-body p-6 stack-4">
          <div class="text-center">
            <div class="ic-box lg mx-auto t-red solid"><i data-lucide="crosshair"></i></div>
            <div class="badge t-red mt-3">SUDDEN DEATH BERAKHIR · 1 NYAWA HABIS</div>
            <h3 class="h-page c-ink mt-2">Bertahan ${streak} Soal Beruntun!</h3>
            <p class="t-sm fw-7 c-muted mt-1">${runInfo.isRecord ? 'REKOR STREAK PRIBADI BARU!' : `Skor Multiplier: ${scorePts} poin · Bonus +${xpEarned} XP`}</p>
          </div>
          <div class="cols-3">
            <div class="well p-4 text-center"><div class="t-xs fw-8 c-muted">Streak Bertahan</div><div class="display fw-9 t-xl c-orange mt-1">${streak}</div></div>
            <div class="well p-4 text-center"><div class="t-xs fw-8 c-muted">Skor Poin</div><div class="display fw-9 t-xl c-indigo mt-1">${scorePts}</div></div>
            <div class="well p-4 text-center"><div class="t-xs fw-8 c-muted">Hadiah XP</div><div class="display fw-9 t-xl c-gold mt-1">+${xpEarned} XP</div></div>
          </div>
          <div class="feedback bad">
            <div class="fw-9 t-sm c-ink">Soal Penyebab Gugur:</div>
            <p class="t-xs fw-7 c-ink2 mt-1">${u.esc(wrongQ.q)}</p>
            <div class="t-xs fw-8 mt-2">Pilihanmu: <b>${KEYS[chosenIdx]}. ${u.esc(wrongQ.opts[chosenIdx])}</b> · Kunci Benar: <b class="c-green">${KEYS[wrongQ.a]}. ${u.esc(wrongQ.opts[wrongQ.a])}</b></div>
            <p class="t-xs fw-6 c-muted mt-1">${u.esc(wrongQ.exp || '')}</p>
          </div>
          <div class="flex justify-center gap-3">
            <button type="button" data-sd-retry class="btn btn-danger btn-lg"><i data-lucide="rotate-ccw"></i><span>Tantang Sudden Death Lagi</span></button>
            <button type="button" data-close class="btn btn-white btn-lg">Tutup</button>
          </div>
        </div>`;
      u.icons(host);
      u.$('[data-sd-retry]', host)?.addEventListener('click', () => {
        m.close();
        openSuddenDeathModal(onComplete, g);
      });
      onComplete && onComplete();
    };

    const paint = () => {
      const mult = streakMultiplier(streak);
      host.innerHTML = `
        <div class="tryout-head" style="background:var(--red-s)">
          <div class="ic-box sm solid t-red"><i data-lucide="crosshair"></i></div>
          <div class="min-w-0 flex-1">
            <div class="eyebrow">Sudden Death HOTS · ${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: g }) : `Kelas ${g}`)}</div>
            <h3 class="h-card c-ink">Streak: ${streak} · Multiplier: <b class="c-orange">×${mult}</b> · Skor: <b>${scorePts}</b></h3>
          </div>
          <span class="badge t-red"><i data-lucide="heart" class="ic-xs"></i><span>1 Nyawa</span></span>
          <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-4">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="badge t-indigo">${u.esc(curQ.tag || `HOTS · ${EK.t ? EK.t('common.gradeLabel', { grade: g }) : `Kelas ${g}`}`)}</span>
            <span class="t-xs fw-8 c-muted">Salah 1 kali langsung gugur! Multiplier naik di streak 3 (×1.5), 6 (×2), 10 (×3).</span>
          </div>
          <div class="q-card"><p class="q-text">${u.esc(curQ.q)}</p></div>
          <div class="stack-2">
            ${curQ.opts.map((opt, oi) => `
              <button type="button" class="opt" data-sd-opt="${oi}">
                <span class="key">${KEYS[oi]}</span>
                <span class="flex-1">${u.esc(opt)}</span>
              </button>`).join('')}
          </div>
        </div>`;
      u.icons(host);
      u.$$('[data-sd-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pick = Number(btn.dataset.sdOpt);
          if (pick === curQ.a) {
            streak++;
            const mNow = streakMultiplier(streak);
            scorePts += Math.round(100 * mNow);
            EK.audio && EK.audio.correct();
            idx++;
            curQ = u.prepQ(pool[idx % pool.length]);
            paint();
          } else {
            EK.audio && EK.audio.wrong();
            endGame(curQ, pick);
          }
        });
      });
    };
    paint();
  }

  // Mini-mode: chapter boss battle (20 HOTS questions)
  function openBossBattleModal(boss, onComplete) {
    const hub = EK.data && EK.data.challengeHub;
    const pool = hub ? hub.buildGradeQuestionPool(boss.grade, boss.questionCount, boss.chapterId) : [];
    if (!pool.length) return;

    let idx = 0;
    let correct = 0;
    let bossHp = 100;
    const dmgPerHit = 100 / boss.questionCount;
    let curQ = u.prepQ(pool[0]);

    const m = u.modal({
      size: 'lg',
      dismissible: true,
      html: `<div class="${u.gradeClass(boss.grade)}" data-boss-root></div>`,
    });
    const host = u.$('[data-boss-root]', m.el);

    const finishBoss = () => {
      const won = correct >= boss.passScore;
      const xpGain = won ? boss.xpReward : correct * 8;
      if (xpGain > 0) store.addXP(xpGain, null, won ? `Menaklukkan Boss ${boss.title}` : 'Latihan Boss Battle');
      if (won && store.recordChallengeRun) {
        store.recordChallengeRun({ mode: 'boss', grade: boss.grade, chapterId: boss.chapterId, score: correct, streak: correct, passed: true });
      }
      if (won) {
        u.confetti(200);
        EK.audio && EK.audio.summit();
      }

      host.innerHTML = `
        <div class="modal-body text-center p-6 stack-4">
          ${won && typeof u.renderUserAvatar === 'function'
            ? `<div class="mx-auto" style="display:inline-flex">${u.renderUserAvatar(store.get().user, 86, '', { animated: true, celebrate: true })}</div>`
            : `<div class="ic-box lg mx-auto t-red solid"><i data-lucide="shield-alert"></i></div>`}
          <div class="badge ${won ? 't-green' : 't-red'} mx-auto">${won ? '🏆 BOSS BAB DITAKLUKKAN!' : '⚔️ BOSS MASIH BERTAHAN'}</div>
          <h3 class="h-page c-ink">${won ? u.esc(boss.trophy) : `Skor ${correct}/${boss.questionCount} (Butuh ≥ ${boss.passScore})`}</h3>
          <p class="t-sm fw-7 c-muted">${won
            ? `Selamat! Kamu berhasil mengalahkan <b>${u.esc(boss.bossName)}</b> pada ${u.esc(boss.title)} dan membuka Trofi Penguasa Bab + <b>+${boss.xpReward} XP</b>!`
            : `Pelajari kembali Modul PDF & Cheat Sheet bab ini, lalu tantang kembali ${u.esc(boss.bossName)}!`}</p>
          <div class="cols-3">
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Skor Boss Battle</div><div class="display fw-9 t-xl c-green mt-1">${correct}/${boss.questionCount}</div></div>
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Sisa HP Boss</div><div class="display fw-9 t-xl c-red mt-1">${Math.max(0, Math.round(bossHp))}%</div></div>
            <div class="well p-4"><div class="t-xs fw-8 c-muted">Hadiah XP</div><div class="display fw-9 t-xl c-gold mt-1">+${xpGain} XP</div></div>
          </div>
          <div class="flex justify-center gap-3">
            ${!won ? `<button type="button" data-boss-retry class="btn btn-primary btn-lg">Ulangi Boss Battle</button>` : ''}
            <button type="button" data-close class="btn btn-white btn-lg">Tutup</button>
          </div>
        </div>`;
      u.icons(host);
      u.$('[data-boss-retry]', host)?.addEventListener('click', () => {
        m.close();
        openBossBattleModal(boss, onComplete);
      });
      onComplete && onComplete();
    };

    const paint = () => {
      host.innerHTML = `
        <div class="tryout-head" style="background:linear-gradient(135deg,#1E1B4B,#312E81);color:#fff">
          <div class="ic-box sm solid t-gold"><i data-lucide="crown"></i></div>
          <div class="min-w-0 flex-1">
            <div class="t-xs fw-8" style="color:#C7D2FE">👹 BOSS BATTLE AKHIR BAB · ${u.esc(boss.bossName).toUpperCase()}</div>
            <h3 class="h-card" style="color:#fff">${u.esc(boss.title)} · Soal ${idx + 1}/${boss.questionCount}</h3>
          </div>
          <span class="badge t-gold">Trofi: ${u.esc(boss.trophy)}</span>
          <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
        </div>
        <div class="px-6 py-3" style="background:#0F172A;color:#fff">
          <div class="flex items-center justify-between t-xs fw-8 mb-1">
            <span>HP ${u.esc(boss.bossName)}: ${Math.max(0, Math.round(bossHp))}%</span>
            <span>Skor Kamu: ${correct}/${idx} (Target Menang ≥ ${boss.passScore}/${boss.questionCount})</span>
          </div>
          <div class="prog sm" style="background:rgba(255,255,255,.18)"><span style="width:${Math.max(0, bossHp)}%;background:linear-gradient(90deg,#EF4444,#F97316)"></span></div>
        </div>
        <div class="modal-body stack-4">
          <div class="q-card"><p class="q-text">${u.esc(curQ.q)}</p></div>
          <div class="stack-2">
            ${curQ.opts.map((opt, oi) => `
              <button type="button" class="opt" data-boss-opt="${oi}">
                <span class="key">${KEYS[oi]}</span>
                <span class="flex-1">${u.esc(opt)}</span>
              </button>`).join('')}
          </div>
        </div>`;
      u.icons(host);
      u.$$('[data-boss-opt]', host).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pick = Number(btn.dataset.bossOpt);
          if (pick === curQ.a) {
            correct++;
            bossHp = Math.max(0, bossHp - dmgPerHit);
            EK.audio && EK.audio.correct();
          } else {
            EK.audio && EK.audio.wrong();
          }
          idx++;
          if (idx >= boss.questionCount) {
            finishBoss();
          } else {
            curQ = u.prepQ(pool[idx]);
            paint();
          }
        });
      });
    };
    paint();
  }

  EK.views.leaderboard = function (root) {
    const getMyGrade = () => (typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11));
    const tiers = (EK.seasonEngine && EK.seasonEngine.LEAGUE_TIERS) || (EK.appConfig && EK.appConfig.LEAGUE_TIERS) || [];

    let chTab = 'quests'; // 'quests' | 'modes' | 'boss' | 'badges'
    let badgeFilter = 'all'; // 'all' | 'bronze' | 'silver' | 'gold' | 'unlocked'
    let scopeTab = 'league'; // 'league' | 'school' | 'national'
    let lastMyTierId = store.league().id;
    let selectedTierId = lastMyTierId;
    let sortBy = 'xp'; // 'xp' | 'ach' | 'summit'
    let destroyed = false;
    let isLoadingCloud = false;
    let speedrunTop = [];
    let suddenTop = [];
    let resetNoticeShown = false;

    const legacyCap = (EK.seasonEngine && EK.seasonEngine.SEASON_CONFIG && Number(EK.seasonEngine.SEASON_CONFIG.legacyMigrationCapXp)) || 34999;
    const xpOf = (e) => {
      if (!e) return 0;
      if (e.seasonXp !== undefined && e.seasonXp !== null) return Math.max(0, Number(e.seasonXp) || 0);
      if (e.season_xp !== undefined && e.season_xp !== null) return Math.max(0, Number(e.season_xp) || 0);
      return Math.min(Math.max(0, Number(e.xp_total ?? e.xp) || 0), legacyCap);
    };
    const tierOfEntry = (e) => store.league(xpOf(e));

    const openSeasonRulesModal = () => {
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const rowsHtml = tiers.map((tr) => {
        const locName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(tr.id, tr.name) : tr.name;
        const resetTarget = EK.seasonEngine ? EK.seasonEngine.getTierById(tr.resetToId) : tiers[0];
        const locResetName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(resetTarget.id, resetTarget.name) : resetTarget.name;
        const rangeTxt = tr.maxXP === Infinity
          ? `${u.num(tr.minXP, 0)}+ XP`
          : `${u.num(tr.minXP, 0)}–${u.num(tr.maxXP, 0)} XP`;
        return `
          <tr>
            <td>
              <div class="flex items-center gap-2">
                ${EK.rankEmblem ? EK.rankEmblem.render({ tier: tr, size: 32, showGlow: false, animate: false }) : ''}
                <span class="fw-9 t-xs c-ink">${u.esc(locName)}</span>
              </div>
            </td>
            <td class="t-xs fw-7 c-muted tabular">${u.esc(rangeTxt)}</td>
            <td>
              <div class="flex items-center gap-2">
                ${EK.rankEmblem ? EK.rankEmblem.render({ tier: resetTarget, size: 24, showGlow: false, animate: false }) : ''}
                <span class="t-xs fw-8 c-ink">${u.esc(locResetName)} <span class="c-muted fw-7">(${u.num(tr.resetStartXp || 0, 0)} XP)</span></span>
              </div>
            </td>
          </tr>`;
      }).join('');

      u.modal({
        size: 'lg',
        dismissible: true,
        html: `
          <div class="modal-head">
            <div class="flex items-center gap-2">
              <div class="ic-box sm solid t-indigo"><i data-lucide="award"></i></div>
              <h3 class="h-card c-ink">${u.esc(t('season.rulesTitle'))}</h3>
            </div>
            <button type="button" data-close class="icon-btn" aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body stack-4">
            <p class="t-sm fw-6 c-muted">${u.esc(t('season.rulesIntro'))}</p>
            <div class="lb-scroll">
              <table class="lb-table season-rules-table">
                <thead>
                  <tr>
                    <th>${u.esc(t('season.colTier'))}</th>
                    <th>${u.esc(t('season.colRange'))}</th>
                    <th>${u.esc(t('season.colReset'))}</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <div class="flex justify-end">
              <button type="button" data-close class="btn btn-primary">${u.esc(t('common.close'))}</button>
            </div>
          </div>`,
      });
    };

    const maybeOpenSeasonResetModal = (notice) => {
      if (!notice || resetNoticeShown) return;
      resetNoticeShown = true;
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const prevTier = EK.seasonEngine ? EK.seasonEngine.getTierById(notice.prevTierId) : tiers[0];
      const newTier = EK.seasonEngine ? EK.seasonEngine.getTierById(notice.newTierId) : tiers[0];
      const prevTierName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(prevTier.id, prevTier.name) : prevTier.name;
      const newTierName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(newTier.id, newTier.name) : newTier.name;
      const dismiss = () => {
        if (typeof store.dismissSeasonResetNotice === 'function') store.dismissSeasonResetNotice();
      };
      u.modal({
        size: 'md',
        dismissible: true,
        onClose: dismiss,
        html: `
          <div class="modal-body text-center p-6 stack-4 season-reset-modal">
            <span class="badge t-indigo mx-auto">${u.esc(t('season.resetModalKicker'))}</span>
            <h2 class="h-page c-ink">${u.esc(t('season.resetModalTitle', { season: notice.toSeasonLabel || 'Season' }))}</h2>
            <div class="season-reset-transition">
              <div class="season-reset-side">
                ${EK.rankEmblem ? EK.rankEmblem.render({ tier: prevTier, size: 72, showGlow: false, animate: false }) : ''}
                <div class="fw-8 t-xs c-muted mt-1">${u.esc(notice.fromSeasonLabel || 'Season')}</div>
                <div class="fw-9 t-sm c-ink">${u.esc(prevTierName)}</div>
                <div class="t-xs fw-7 c-muted tabular">${u.num(notice.prevSeasonXp || 0, 0)} XP</div>
              </div>
              <div class="season-reset-arrow"><i data-lucide="arrow-right"></i></div>
              <div class="season-reset-side">
                ${EK.rankEmblem ? EK.rankEmblem.render({ tier: newTier, size: 84, showGlow: true, animate: true }) : ''}
                <div class="fw-8 t-xs c-indigo mt-1">${u.esc(notice.toSeasonLabel || 'Season')}</div>
                <div class="fw-9 t-sm c-ink">${u.esc(newTierName)}</div>
                <div class="t-xs fw-7 c-gold tabular">${u.num(notice.newSeasonXp || 0, 0)} XP</div>
              </div>
            </div>
            <p class="t-sm fw-6 c-muted">${u.esc(t('season.resetModalBody', {
              prevSeason: notice.fromSeasonLabel || 'Season',
              prevTier: prevTierName,
              prevXp: u.num(notice.prevSeasonXp || 0, 0),
              newTier: newTierName,
              newXp: u.num(notice.newSeasonXp || 0, 0),
            }))}</p>
            <button type="button" data-close class="btn btn-primary btn-lg w-full">
              <i data-lucide="mountain"></i><span>${u.esc(t('season.resetModalCta'))}</span>
            </button>
          </div>`,
      });
    };

    const bestSummitSec = (entry) => {
      const sm = entry.summit || {};
      const myTrail = TRAIL_BY_GRADE[getMyGrade()] || 'makro';
      return sm[myTrail] ?? Infinity;
    };

    const getScopedEntries = () => {
      const S = store.get();
      const myGrade = getMyGrade();
      let arr = store.entries().filter((e) => e.me || Number(e.kelas || e.grade) === myGrade);

      if (scopeTab === 'league') {
        arr = arr.filter((e) => tierOfEntry(e).id === selectedTierId);
      } else if (scopeTab === 'school') {
        const mySchool = String(S.user.school || '').trim().toLowerCase();
        arr = arr.filter((e) => e.me || (mySchool && String(e.school || '').trim().toLowerCase() === mySchool));
      }

      if (sortBy === 'xp') {
        arr.sort((a, b) => (xpOf(b) - xpOf(a)) || ((b.streak || 0) - (a.streak || 0)) || (a.me ? -1 : b.me ? 1 : 0));
      } else if (sortBy === 'ach') {
        arr.sort((a, b) => ((b.ach || 0) - (a.ach || 0)) || (xpOf(b) - xpOf(a)) || (a.me ? -1 : b.me ? 1 : 0));
      } else {
        arr.sort((a, b) => bestSummitSec(a) - bestSummitSec(b));
      }
      return arr;
    };

    const computeZones = (list, tier) => {
      const n = list.length;
      if (!n || scopeTab !== 'league') return { hasZones: false, getZone: () => 'neutral' };
      const promoCut = tier.id !== 'zenith' ? Math.min(n, Math.max(1, Math.min(5, Math.ceil(n * 0.3)))) : 0;
      const demoCut = (n >= 4 && tier.id !== 'bronze') ? Math.max(1, Math.min(3, Math.floor(n * 0.25))) : 0;
      const getZone = (idx) => {
        if (promoCut > 0 && idx < promoCut) return 'up';
        if (demoCut > 0 && idx >= n - demoCut) return 'down';
        return 'safe';
      };
      return { hasZones: true, promoCut, demoStart: n - demoCut, demoCut, getZone };
    };

    const loadCloudData = async (silent = false) => {
      const g = getMyGrade();
      if (!silent) {
        isLoadingCloud = true;
        render();
      }
      try {
        if (EK.db && EK.db.community && typeof EK.db.community.fetchLeaderboard === 'function') {
          await EK.db.community.fetchLeaderboard(g);
        }
        if (EK.db && EK.db.challenges && typeof EK.db.challenges.fetchTopScores === 'function') {
          const [sr, sd] = await Promise.all([
            EK.db.challenges.fetchTopScores('speedrun', g, 5),
            EK.db.challenges.fetchTopScores('sudden_death', g, 5),
          ]);
          speedrunTop = sr || [];
          suddenTop = sd || [];
        }
      } catch (e) {}
      if (!destroyed) {
        isLoadingCloud = false;
        render();
      }
    };

    const render = () => {
      if (destroyed) return;
      const S = store.get();
      const myGrade = getMyGrade();
      const uni = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
      const seasonInfo = typeof store.seasonInfo === 'function'
        ? store.seasonInfo()
        : { id: 'S1-2026-12', number: 1, name: 'Season 1', remainingDays: 30, remainingHours: 0 };
      const seasonState = typeof store.seasonState === 'function'
        ? store.seasonState()
        : { seasonXp: Math.min(Number(S.user.xp) || 0, legacyCap), history: [], pendingResetNotice: null };
      const mySeasonXp = Math.max(0, Number(seasonState.seasonXp) || 0);
      const seasonHistory = Array.isArray(seasonState.history) ? seasonState.history : [];
      const myLeague = store.league(mySeasonXp);
      const myTierProgress = typeof store.leagueProgress === 'function'
        ? store.leagueProgress(mySeasonXp)
        : (EK.seasonEngine && typeof EK.seasonEngine.getSeasonTierProgress === 'function'
            ? EK.seasonEngine.getSeasonTierProgress(mySeasonXp)
            : myLeague);
      if (myLeague.id !== lastMyTierId) {
        if (selectedTierId === lastMyTierId) selectedTierId = myLeague.id;
        lastMyTierId = myLeague.id;
      }
      const rawViewLeague = tiers.find((tr) => tr.id === selectedTierId) || myLeague;
      const viewLeague = store.league(rawViewLeague.minXP);
      const allReal = store.entries().filter((e) => e.me || Number(e.kelas || e.grade) === myGrade);

      const countsByTier = {};
      tiers.forEach((t) => { countsByTier[t.id] = 0; });
      allReal.forEach((e) => {
        const lid = tierOfEntry(e).id;
        countsByTier[lid] = (countsByTier[lid] || 0) + 1;
      });

      const list = getScopedEntries();
      const top3 = list.slice(0, 3);
      const myIdx = list.findIndex((x) => x.me);
      const zones = computeZones(list, viewLeague);

      const hub = EK.data && EK.data.challengeHub;
      const metrics = (uni && uni.metrics) ? uni.metrics : (hub ? hub.getMetrics(S, myGrade) : {});
      const dailyQuests = (uni && Array.isArray(uni.dailyQuests) && uni.dailyQuests.length)
        ? uni.dailyQuests
        : (hub ? hub.getDailyQuests(myGrade) : []);
      const weeklyQuests = (uni && Array.isArray(uni.weeklyQuests) && uni.weeklyQuests.length)
        ? uni.weeklyQuests
        : (hub ? hub.getWeeklyQuests(myGrade) : []);
      const bosses = hub ? hub.getBossBattles(myGrade) : [];
      const gradeAchs = (uni && Array.isArray(uni.achievements) && uni.achievements.length)
        ? uni.achievements
        : (hub ? hub.getAchievementsByGrade(myGrade) : []);
      const unlockedAchs = gradeAchs.filter((a) => (typeof a.unlocked === 'boolean' ? a.unlocked : store.hasBadge(a.id)));
      const unlockedBadgeCount = uni ? uni.unlockedBadgeCount : unlockedAchs.length;
      const totalBadgeCount = uni ? uni.totalBadges : gradeAchs.length;
      const activeStreak = uni ? uni.streak : (Number(S.user.streak) || 0);
      const filteredAchs = gradeAchs.filter((a) => {
        const isOwned = typeof a.unlocked === 'boolean' ? a.unlocked : store.hasBadge(a.id);
        if (badgeFilter === 'unlocked') return isOwned;
        if (['bronze', 'silver', 'gold'].includes(badgeFilter)) return a.tier === badgeFilter;
        return true;
      });
      const bossClearedCount = bosses.filter((b) => S.challenges && S.challenges.bossCleared && S.challenges.bossCleared[b.chapterId]).length;

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const lc = (txt, itemId = null) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, itemId) : txt);
      const stripEmojis = (txt) => String(txt || '').replace(/(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?\s*)/gu, '').trim();
      const QUEST_KEY_MAP = {
        'dq-hots': 'dqHots',
        'dq-video': 'dqVideo',
        'dq-pdf': 'dqPdf',
        'dq-mountain': 'dqMountain',
        'wq-hots50': 'wqHots50',
        'wq-streak7': 'wqStreak7',
        'wq-battle3': 'wqBattle3',
      };
      const locQuest = (q, field) => {
        const base = q && QUEST_KEY_MAP[q.id];
        if (base) {
          const key = `quest.${base}.${field}`;
          const val = t(key, { grade: myGrade });
          if (val && val !== key) return val;
        }
        return lc(q ? q[field === 'cta' ? 'ctaLabel' : field] : '', q ? `q:${q.id}:${field}` : null);
      };

      const rankSummary = myIdx >= 0
        ? `#${myIdx + 1} / ${list.length} · ${t('common.gradeLabel', { grade: myGrade })} · ${scopeTab === 'league' ? viewLeague.name : scopeTab === 'school' ? u.esc(S.user.school) : t('common.gradeLabel', { grade: myGrade })} (${u.num(mySeasonXp, 0)} ${t('season.xpLabel')} · ${t('season.totalXpLabel')}: ${u.num(S.user.xp, 0)} XP)`
        : myLeague.nextTier
          ? `${myLeague.name} (${t('common.gradeLabel', { grade: myGrade })}) · ${u.num(mySeasonXp, 0)} ${t('season.xpLabel')} · +${u.num(myLeague.xpToNext, 0)} XP → ${myLeague.nextTier.name}`
          : `${myLeague.name} — ${t('common.gradeLabel', { grade: myGrade })} (${u.num(mySeasonXp, 0)} ${t('season.xpLabel')})`;

      const scopeRangeLabel = viewLeague.maxXP === Infinity
        ? `${u.num(viewLeague.minXP, 0)}+ XP`
        : `${u.num(viewLeague.minXP, 0)}–${u.num(viewLeague.maxXP, 0)} XP`;

      const activeScopeHeader = scopeTab === 'league'
        ? `${viewLeague.name} — ${t('common.gradeLabel', { grade: myGrade })} (${scopeRangeLabel})`
        : scopeTab === 'school'
          ? `${u.esc(S.user.school)} (${t('common.gradeLabel', { grade: myGrade })})`
          : `${t('lb.climberRankTitle')} — ${t('common.gradeLabel', { grade: myGrade })}`;

      const renderQuestCard = (q, tone) => {
        const val = typeof q.value === 'number' ? Math.min(q.target, q.value) : Math.min(q.target, Number(metrics[q.metric] || 0));
        const pct = typeof q.progressPct === 'number' ? q.progressPct : Math.min(100, Math.round((val / q.target) * 100));
        const done = typeof q.done === 'boolean' ? q.done : val >= q.target;
        const claimed = typeof q.claimed === 'boolean' ? q.claimed : (store.isQuestClaimed ? store.isQuestClaimed(q.id, q.period) : false);
        return `
          <div class="card challenge-card ${done ? 'done' : ''} ${tone}">
            <div class="flex items-center justify-between gap-2">
              <div class="ic-box sm solid"><i data-lucide="${q.icon}"></i></div>
              <span class="badge t-gold">+${q.xp} XP</span>
            </div>
            <div>
              <h4 class="h-card c-ink">${u.esc(locQuest(q, 'title'))}</h4>
              <p class="t-xs fw-6 c-muted mt-1">${u.esc(locQuest(q, 'desc'))}</p>
            </div>
            <div class="mt-auto pt-2">
              <div class="flex justify-between t-xs fw-8 c-muted mb-1">
                <span>${q.period === 'daily' ? u.esc(t('lb.dailyQuestsTitle')) : u.esc(t('lb.weeklyExpTitle'))}</span>
                <span class="tabular">${val}/${q.target}</span>
              </div>
              <div class="prog sm ${q.period === 'daily' ? 'gold' : ''} mb-3"><span style="width:${pct}%"></span></div>
              ${claimed ? `
                <button type="button" class="btn btn-white btn-sm btn-block" disabled><i data-lucide="check" class="ic-xs"></i><span>${u.esc(t('lb.claimedBtn'))} (+${q.xp} XP)</span></button>
              ` : done ? `
                <button type="button" data-claim-quest="${q.id}" data-quest-period="${q.period}" data-quest-xp="${q.xp}" class="btn btn-primary btn-sm btn-block">
                  <i data-lucide="gift" class="ic-xs"></i><span>${u.esc(t('lb.claimXpBtn', { xp: q.xp }))}</span>
                </button>
              ` : `
                <a href="${q.ctaHash}" class="btn btn-white btn-sm btn-block">${u.esc(locQuest(q, 'cta'))} →</a>
              `}
            </div>
          </div>`;
      };

      const tierIconMap = {
        bronze: 'shield',
        silver: 'shield-half',
        gold: 'award',
        sapphire: 'gem',
        emerald: 'crown',
        diamond: 'sparkles',
        zenith: 'flame',
      };

      root.innerHTML = `
        <div class="view-enter stack-6">
          <!-- Akses Cepat Profil di Mobile -->
          <div class="mob-profile-quick card card-pad-sm">
            <div class="flex items-center gap-3 min-w-0 flex-1">
              ${u.renderUserAvatar(S.user, 40)}
              <div class="min-w-0 flex-1">
                <div class="fw-9 t-sm c-ink truncate">${u.esc(S.user.name || 'Pendaki')}</div>
                <div class="t-xs fw-7 c-muted truncate">${u.esc(myLeague.name)} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))} · ${u.num(mySeasonXp, 0)} ${u.esc(t('season.xpLabel'))}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button type="button" data-lb-open-avatar class="btn btn-indigo btn-sm"><i data-lucide="palette" class="ic-xs"></i><span>Avatar</span></button>
              <a href="#settings" class="btn btn-white btn-sm"><i data-lucide="settings"></i><span>${u.esc(t('nav.settings'))}</span></a>
            </div>
          </div>

          <!-- Banner Season Aktif & 7 Kasta Liga -->
          <section class="card league league-hero-card league-hero-tier-${viewLeague.id}" style="border-color:${viewLeague.border}">
            ${EK.rankEmblem ? EK.rankEmblem.render({ tier: viewLeague, size: 88, showGlow: true, className: 'league-hero-emblem' }) : ui.leagueShield(viewLeague)}
            <div class="min-w-0 flex-1">
              <div class="flex items-center flex-wrap gap-2">
                <span class="badge badge-solid" style="background:${viewLeague.accent};color:#fff"><i data-lucide="${tierIconMap[viewLeague.id] || 'shield'}" class="ic-xs"></i><span>${u.esc(viewLeague.name.toUpperCase())} · ${u.esc(t('common.gradeLabel', { grade: myGrade }).toUpperCase())}</span></span>
                <span class="badge t-indigo"><i data-lucide="calendar" class="ic-xs"></i><span>${u.esc(t('season.activeBanner', { num: seasonInfo.number }))}</span></span>
                <span class="badge badge-outline"><i data-lucide="clock" class="ic-xs"></i><b class="tabular">${u.esc(t('season.countdownLabel', { days: seasonInfo.remainingDays, hours: seasonInfo.remainingHours }))}</b></span>
              </div>
              <h2 class="h-page c-ink mt-1">${u.esc(viewLeague.name)} — ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</h2>
              <p class="c-ink2 fw-6 mt-1">${rankSummary}</p>
              <div class="mt-3" style="max-width:440px">
                <div class="flex items-center justify-between gap-2 t-xs fw-8 c-muted mb-1">
                  <span>${myTierProgress.isMaxTier
                    ? u.esc(t('dash.topTierReached') || myTierProgress.maxTierLabel || 'Kasta Tertinggi Tercapai')
                    : `${u.esc(myLeague.name)} → ${u.esc(myLeague.nextTier ? myLeague.nextTier.name : '')} · ${u.num(myTierProgress.remainingXp, 0)} XP lagi`}</span>
                  <span class="c-ink tabular">${myTierProgress.progressPct}%</span>
                </div>
                <div class="prog sm"><span style="width:${myTierProgress.progressPct}%;background:${myLeague.accent || 'var(--primary)'}"></span></div>
              </div>
              <div class="flex items-center flex-wrap gap-2 mt-3">
                <button type="button" data-open-season-rules class="btn btn-white btn-sm">
                  <i data-lucide="info" class="ic-xs"></i><span>${u.esc(t('season.rulesBtn'))}</span>
                </button>
              </div>
            </div>
            <div class="flex flex-wrap gap-2 league-hero-actions">
              <button data-play-speedrun class="btn btn-gold btn-lg"><i data-lucide="zap"></i><span>${u.esc(t('lb.speedrunBtn'))}</span></button>
              <button data-play-sudden class="btn btn-danger btn-lg"><i data-lucide="crosshair"></i><span>${u.esc(t('lb.suddenDeathBtn'))}</span></button>
            </div>
          </section>

          <!-- Pusat Challenge & Misi Berlapis Khusus Kelas Aktif -->
          <section class="card card-pad">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
              <div>
                <div class="eyebrow inline-flex items-center gap-1"><i data-lucide="swords" class="ic-xs"></i><span>${u.esc(t('lb.challengeHubTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span></div>
                <h3 class="h-section c-ink mt-1">${u.esc(t('lb.dailyQuestsTitle'))}, ${u.esc(t('lb.weeklyExpTitle'))} &amp; ${u.esc(t('lb.tabBadges'))}</h3>
              </div>
              <span class="badge t-orange">
                <i data-lucide="clock"></i>
                <b class="tabular" data-countdown="daily">00:00:00</b>
              </span>
            </div>

            <div class="tabs mb-4">
              <button data-ch-tab="quests" class="t-gold ${chTab === 'quests' ? 'active' : ''}"><i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('lb.tabQuests'))} (7)</span></button>
              <button data-ch-tab="modes" class="t-indigo ${chTab === 'modes' ? 'active' : ''}"><i data-lucide="timer" class="ic-xs"></i><span>${u.esc(t('lb.tabModes'))}</span></button>
              <button data-ch-tab="boss" class="t-red ${chTab === 'boss' ? 'active' : ''}"><i data-lucide="swords" class="ic-xs"></i><span>${u.esc(t('lb.tabBoss'))} (${bossClearedCount}/${bosses.length})</span></button>
              <button data-ch-tab="badges" class="t-green ${chTab === 'badges' ? 'active' : ''}"><i data-lucide="award" class="ic-xs"></i><span>${u.esc(t('lb.tabBadges'))} (${unlockedBadgeCount}/${totalBadgeCount})</span></button>
            </div>

            ${chTab === 'quests' ? `
              <div class="stack-5">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <h4 class="h-card c-ink inline-flex items-center gap-2"><i data-lucide="zap" class="ic-sm c-gold"></i><span>${u.esc(t('lb.dailyQuestsTitle'))}</span></h4>
                    <span class="badge t-gold">+XP</span>
                  </div>
                  <div class="cols-4">
                    ${dailyQuests.map((q) => renderQuestCard(q, 't-gold')).join('')}
                  </div>
                </div>
                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <h4 class="h-card c-ink inline-flex items-center gap-2"><i data-lucide="compass" class="ic-sm c-sky"></i><span>${u.esc(t('lb.weeklyExpTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span></h4>
                    <span class="badge t-sky"><b class="tabular" data-countdown="weekly">3h 00:00:00</b></span>
                  </div>
                  <div class="cols-3">
                    ${weeklyQuests.map((q) => renderQuestCard(q, 't-sky')).join('')}
                  </div>
                </div>
              </div>
            ` : chTab === 'modes' ? `
              <div class="cols-2">
                <!-- Mini-Mode 1: Speedrun 3 Menit -->
                <div class="card card-pad t-gold" style="border-color:#F59E0B">
                  <div class="flex items-center justify-between gap-2">
                    <span class="badge t-gold badge-solid"><i data-lucide="zap" class="ic-xs"></i><span>MINI-MODE 1 · 180s</span></span>
                    <span class="badge badge-outline">${metrics.speedrunBest || 0}</span>
                  </div>
                  <h4 class="h-section c-ink mt-2">${u.esc(t('lb.speedrunTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</h4>
                  <p class="t-sm fw-6 c-muted mt-1">${u.esc(t('lb.speedrunDesc', { grade: myGrade }))}</p>
                  <button type="button" data-play-speedrun class="btn btn-gold btn-lg btn-block mt-4">
                    <i data-lucide="zap"></i><span>${u.esc(t('lb.speedrunBtn'))}</span>
                  </button>
                  <div class="well p-3 mt-4">
                    <div class="t-xs fw-9 c-ink mb-2 inline-flex items-center gap-1"><i data-lucide="trophy" class="ic-xs c-gold"></i><span>${u.esc(t('lb.speedrunTitle'))}</span></div>
                    ${speedrunTop.length ? speedrunTop.map((r, i) => `
                      <div class="flex justify-between t-xs fw-7 py-1">
                        <span>#${i + 1} ${u.esc(r.user_name || 'Pendaki')}</span>
                        <span class="c-gold fw-9">${r.score}</span>
                      </div>`).join('') : '<div class="t-xs fw-6 c-muted">—</div>'}
                  </div>
                </div>

                <!-- Mini-Mode 2: Sudden Death 1 Nyawa -->
                <div class="card card-pad t-red" style="border-color:#EF4444">
                  <div class="flex items-center justify-between gap-2">
                    <span class="badge t-red badge-solid"><i data-lucide="crosshair" class="ic-xs"></i><span>MINI-MODE 2 · ${u.esc(t('lb.suddenDeathLives'))}</span></span>
                    <span class="badge badge-outline">Streak: <b>${metrics.suddenDeathBest || 0}</b></span>
                  </div>
                  <h4 class="h-section c-ink mt-2">${u.esc(t('lb.suddenDeathTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</h4>
                  <p class="t-sm fw-6 c-muted mt-1">Multiplier ×1 → ×1.5 → ×2 → ×3.</p>
                  <button type="button" data-play-sudden class="btn btn-danger btn-lg btn-block mt-4">
                    <i data-lucide="crosshair"></i><span>${u.esc(t('lb.suddenDeathBtn'))}</span>
                  </button>
                  <div class="well p-3 mt-4">
                    <div class="t-xs fw-9 c-ink mb-2 inline-flex items-center gap-1"><i data-lucide="flame" class="ic-xs c-orange"></i><span>${u.esc(t('lb.suddenDeathTitle'))}</span></div>
                    ${suddenTop.length ? suddenTop.map((r, i) => `
                      <div class="flex justify-between t-xs fw-7 py-1">
                        <span>#${i + 1} ${u.esc(r.user_name || 'Pendaki')}</span>
                        <span class="c-orange fw-9">${r.streak || r.score} streak</span>
                      </div>`).join('') : '<div class="t-xs fw-6 c-muted">—</div>'}
                  </div>
                </div>
              </div>
            ` : chTab === 'boss' ? `
              <div class="stack-4">
                <div class="well p-4 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div class="fw-9 t-sm c-ink inline-flex items-center gap-2"><i data-lucide="swords" class="ic-sm c-red"></i><span>${u.esc(t('lb.bossBattleTitle'))} (20 ${u.esc(t('qb.questionsUnit'))} · ≥ 14/20)</span></div>
                    <div class="t-xs fw-6 c-muted mt-1">${u.esc(t('lb.bossUnlockHint'))}</div>
                  </div>
                  <span class="badge t-gold">${bossClearedCount}/${bosses.length}</span>
                </div>
                <div class="cols-3">
                  ${bosses.map((boss) => {
                    const chPct = (uni && uni.chaptersById && uni.chaptersById[boss.chapterId])
                      ? uni.chaptersById[boss.chapterId].progress
                      : store.chapterProgress(boss.chapterId);
                    const unlocked = chPct >= boss.unlockPct;
                    const cleared = Boolean(S.challenges && S.challenges.bossCleared && S.challenges.bossCleared[boss.chapterId]);
                    return `
                      <div class="card card-pad-sm flex flex-col gap-2" style="border-color:${cleared ? '#10B981' : unlocked ? '#F59E0B' : 'var(--line)'};opacity:${unlocked ? '1' : '0.85'}">
                        <div class="flex items-center justify-between gap-2">
                          <span class="badge ${cleared ? 't-green' : unlocked ? 't-gold' : 'badge-outline'}">${cleared ? '✓' : unlocked ? u.esc(t('common.start')) : `${chPct}%/50%`}</span>
                          <span class="t-xs fw-8 c-muted">20</span>
                        </div>
                        <div class="fw-9 t-sm c-ink">${u.esc(lc(stripEmojis(boss.trophy)))}</div>
                        <div class="t-xs fw-7 c-muted">${u.esc(lc(boss.title))} · <b>${u.esc(boss.bossName)}</b></div>
                        <div class="prog sm mt-1"><span style="width:${chPct}%"></span></div>
                        <div class="mt-auto pt-2">
                          ${unlocked ? `
                            <button type="button" data-play-boss="${boss.chapterId}" class="btn ${cleared ? 'btn-white' : 'btn-primary'} btn-sm btn-block">
                              <i data-lucide="swords" class="ic-xs"></i><span>${u.esc(t('lb.bossBattleTitle'))} (+250 XP)</span>
                            </button>
                          ` : `
                            <button type="button" data-go-learn-ch="${boss.chapterId}" class="btn btn-white btn-sm btn-block">
                              <i data-lucide="lock" class="ic-xs"></i><span>${u.esc(t('common.open'))} (50%)</span>
                            </button>
                          `}
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </div>
            ` : `
              <div class="stack-4">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div class="fw-9 t-sm c-ink inline-flex items-center gap-2"><i data-lucide="award" class="ic-sm c-green"></i><span>${u.esc(t('lb.tabBadges'))} (${unlockedBadgeCount}/${totalBadgeCount})</span></div>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button type="button" data-badge-filter="all" class="btn ${badgeFilter === 'all' ? 'btn-primary' : 'btn-white'} btn-sm">${u.esc(t('qb.all'))} (${totalBadgeCount})</button>
                    <button type="button" data-badge-filter="bronze" class="btn ${badgeFilter === 'bronze' ? 'btn-primary' : 'btn-white'} btn-sm">${u.esc(t('league.bronze'))}</button>
                    <button type="button" data-badge-filter="silver" class="btn ${badgeFilter === 'silver' ? 'btn-primary' : 'btn-white'} btn-sm">${u.esc(t('league.silver'))}</button>
                    <button type="button" data-badge-filter="gold" class="btn ${badgeFilter === 'gold' ? 'btn-primary' : 'btn-white'} btn-sm">${u.esc(t('league.gold'))}</button>
                    <button type="button" data-badge-filter="unlocked" class="btn ${badgeFilter === 'unlocked' ? 'btn-primary' : 'btn-white'} btn-sm">✓ (${unlockedBadgeCount})</button>
                  </div>
                </div>
                <div class="cols-4" style="gap:10px">
                  ${filteredAchs.map((a) => {
                    const owned = typeof a.unlocked === 'boolean' ? a.unlocked : store.hasBadge(a.id);
                    const curVal = typeof a.value === 'number' ? Math.min(a.target, a.value) : Math.min(a.target, Number(metrics[a.metric] || 0));
                    const pPct = Math.round((curVal / a.target) * 100);
                    return `
                      <div class="badge-tile ${owned ? 't-gold' : 'locked'}" title="${u.esc(lc(a.desc))}">
                        <div class="flex items-center justify-between w-full">
                          <span class="t-xs fw-8">${u.esc(stripEmojis(a.tierLabel))}</span>
                          <span class="t-xs fw-8 tabular">${curVal}/${a.target}</span>
                        </div>
                        <div class="badge-medal mt-1"><i data-lucide="${a.icon}"></i></div>
                        <div class="fw-8 t-xs c-ink">${u.esc(lc(a.name))}</div>
                        <div class="t-xs fw-6 c-muted">${u.esc(lc(a.desc))}</div>
                        <div class="prog sm w-full mt-2"><span style="width:${pPct}%"></span></div>
                      </div>`;
                  }).join('')}
                </div>
              </div>
            `}
          </section>

          <!-- Navigasi 7 Kasta Liga Angkatan -->
          <section class="card card-pad-sm">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div class="eyebrow">${u.esc(t('lb.leaguesTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="t-xs fw-7 c-muted"><b style="color:${myLeague.color}">${u.esc(myLeague.name)}</b> ${!myTierProgress.isMaxTier && myLeague.nextTier ? `· +${u.num(myTierProgress.remainingXp, 0)} XP → ${u.esc(myLeague.nextTier.name)} (${myTierProgress.progressPct}%)` : `· ${u.esc(t('dash.topTierReached') || myTierProgress.maxTierLabel || 'Kasta Tertinggi Tercapai')}`}</span>
                <button type="button" data-open-season-rules class="btn btn-white btn-sm" style="padding:4px 10px;font-size:11px"><i data-lucide="info" class="ic-xs"></i><span>${u.esc(t('season.rulesBtn'))}</span></button>
              </div>
            </div>
            <div class="league-tiers">
              ${tiers.map((tr) => {
                const isSel = scopeTab === 'league' && selectedTierId === tr.id;
                const isMine = myLeague.id === tr.id;
                const isLocked = Number(tr.order || 0) > Number(myLeague.order || 1);
                const rangeTxt = tr.maxXP === Infinity ? `${u.num(tr.minXP, 0)}+ XP` : `${u.num(tr.minXP, 0)}–${u.num(tr.maxXP, 0)} XP`;
                const locTierName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(tr.id, tr.name) : tr.name;
                return `
                  <button type="button" data-pick-tier="${tr.id}" data-tier-id="${tr.id}" class="league-pill ${isSel ? 'active' : ''} ${isMine ? 'is-current-tier' : ''} ${isLocked ? 'is-locked-tier' : ''}" style="--lg-accent:${tr.accent};--lg-bg:${tr.bg};--lg-border:${tr.border}">
                    <div class="league-pill-emblem">
                      ${EK.rankEmblem ? EK.rankEmblem.render({ tier: tr, size: 44, showGlow: isMine || isSel, animate: false, locked: isLocked }) : `<div class="ic-box sm" style="background:${tr.bg};color:${tr.color};margin:0 auto 4px"><i data-lucide="${tierIconMap[tr.id] || 'shield'}" class="ic-sm"></i></div>`}
                    </div>
                    <div class="fw-9 t-xs c-ink league-pill-name">${u.esc(locTierName)}</div>
                    <div class="t-xs fw-7 c-muted league-pill-range">${rangeTxt}</div>
                    <div class="flex items-center justify-center flex-wrap gap-1 mt-1">
                      <span class="badge badge-outline league-pill-count" style="font-size:10px">${countsByTier[tr.id] || 0}</span>
                      ${isMine ? `<span class="badge t-green league-pill-mine" style="font-size:10px">${u.esc(t('season.currentLeagueTag'))}</span>` : isLocked ? '<span class="badge badge-outline league-pill-lock" style="font-size:10px;opacity:.75"><i data-lucide="lock" style="width:10px;height:10px"></i></span>' : ''}
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </section>

          <!-- Podium 3D + Tabel Leaderboard Real-Time -->
          <section class="split-wide">
            <div class="card card-pad">
              <div class="flex items-center justify-between flex-wrap gap-3 mb-4 pb-3" style="border-bottom:2px solid var(--line)">
                <div class="seg">
                  <button type="button" data-scope-tab="league" class="t-gold ${scopeTab === 'league' ? 'active' : ''}">${u.esc(t('lb.scopeLeague'))}</button>
                  <button type="button" data-scope-tab="school" class="t-sky ${scopeTab === 'school' ? 'active' : ''}">${u.esc(t('lb.scopeSchool'))} (${u.esc(t('common.gradeLabel', { grade: myGrade }))})</button>
                  <button type="button" data-scope-tab="national" class="t-green ${scopeTab === 'national' ? 'active' : ''}">${u.esc(t('lb.scopeNational'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</button>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  ${isLoadingCloud ? `<span class="badge t-sky">${u.esc(t('common.translating').replace(/…$/, ''))}…</span>` : `<span class="badge badge-outline">${list.length} · ${u.esc(t('common.gradeShort', { grade: myGrade }))}</span>`}
                  <button type="button" data-refresh-lb class="btn btn-white btn-sm" title="${u.esc(t('room.refreshBtn'))}"><i data-lucide="refresh-cw"></i></button>
                </div>
              </div>

              <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
                <div>
                  <div class="eyebrow">${u.esc(t('lb.climberRankTitle'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
                  <h3 class="h-section c-ink mt-1">${activeScopeHeader}</h3>
                </div>
                <div class="seg">
                  <button data-sort="xp" class="t-gold ${sortBy === 'xp' ? 'active' : ''}">${u.esc(t('season.xpLabel'))}</button>
                  <button data-sort="summit" class="t-green ${sortBy === 'summit' ? 'active' : ''}">${u.esc(t('lb.sortSummit'))}</button>
                  <button data-sort="ach" class="t-indigo ${sortBy === 'ach' ? 'active' : ''}">${u.esc(t('lb.sortBadges'))}</button>
                </div>
              </div>

              ${scopeTab === 'league' ? `
                <div class="flex items-center flex-wrap gap-2 mb-3">
                  ${viewLeague.nextTier ? `<span class="badge t-green">${u.esc(t('lb.zonePromo'))} (${u.esc(viewLeague.nextTier.name)})</span>` : ''}
                  <span class="badge badge-outline">${u.esc(t('lb.zoneSafe'))}</span>
                  ${viewLeague.id !== 'bronze' ? `<span class="badge t-red">${u.esc(t('lb.zoneDemo'))}</span>` : ''}
                </div>
              ` : ''}

              <div class="lb-scroll">
                <table class="lb-table">
                  <thead>
                    <tr>
                      <th style="width:58px">#</th>
                      <th>${u.esc(t('lb.colClimber'))}</th>
                      <th>${u.esc(t('lb.colLeague'))}</th>
                      <th>${u.esc(t('lb.colZone'))}</th>
                      <th>Streak</th>
                      <th>${u.esc(t('lb.sortSummit'))}</th>
                      <th class="text-right">${u.esc(t('season.xpLabel'))}</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${list.length === 0 ? `
                      <tr>
                        <td colspan="7" class="text-center" style="padding:36px 20px">
                          <div class="fw-8 t-md c-ink">${u.esc(t('lb.emptyLeague'))}</div>
                        </td>
                      </tr>
                    ` : list.map((e, i) => {
                      const bt = bestSummitSec(e);
                      const eTier = tierOfEntry(e);
                      const z = zones.getZone(i);
                      const rowCls = z === 'up' ? 'zone-up' : z === 'down' ? 'zone-down' : z === 'safe' ? 'zone-safe' : '';
                      let sepRow = '';
                      if (zones.hasZones) {
                        if (i === 0 && zones.promoCut > 0) sepRow = `<tr class="zone-sep"><td colspan="7" class="c-green">${u.esc(t('lb.zonePromo').toUpperCase())} (${viewLeague.nextTier ? u.esc(viewLeague.nextTier.name) : ''})</td></tr>`;
                        else if (i === zones.promoCut && i < zones.demoStart) sepRow = `<tr class="zone-sep"><td colspan="7" class="c-muted">${u.esc(t('lb.zoneSafe').toUpperCase())}</td></tr>`;
                        else if (i === zones.demoStart && zones.demoCut > 0) sepRow = `<tr class="zone-sep"><td colspan="7" class="c-red">${u.esc(t('lb.zoneDemo').toUpperCase())}</td></tr>`;
                      }
                      const zonePill = z === 'up' ? `<span class="badge t-green">${u.esc(t('lb.zonePromo'))}</span>`
                        : z === 'down' ? `<span class="badge t-red">${u.esc(t('lb.zoneDemo'))}</span>`
                          : z === 'safe' ? `<span class="badge badge-outline">${u.esc(t('lb.zoneSafe'))}</span>`
                            : `<span class="badge ${u.gradeClass(e.kelas)}">${u.esc(t('common.gradeLabel', { grade: e.kelas }))}</span>`;
                      return `
                        ${sepRow}
                        <tr class="${e.me ? 'me' : ''} ${rowCls}">
                          <td><span class="rank-no ${i < 3 ? 'r' + (i + 1) : ''}">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span></td>
                          <td>
                            <div class="flex items-center gap-3">
                              ${u.renderUserAvatar(e, 36)}
                              <div class="min-w-0">
                                <div class="fw-8 c-ink truncate"><span data-no-translate="true">${u.esc(e.name)}</span> ${e.me ? `<span class="badge t-green">${u.esc(t('common.you'))}</span>` : ''}</div>
                                <div class="t-xs fw-6 c-muted truncate"><span data-no-translate="true">${u.esc(e.school)}</span> · <span>${u.esc(t('common.gradeLabel', { grade: e.kelas }))}</span></div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span class="badge badge-outline lb-row-league-pill" style="--lg-color:${eTier.color};--lg-border:${eTier.border};--lg-bg:${eTier.bg};color:var(--lg-color);border-color:var(--lg-border);background:var(--lg-bg)">
                              ${EK.rankEmblem ? EK.rankEmblem.render({ tier: eTier, size: 28, showGlow: false, animate: false }) : ''}
                              <span>${u.esc(eTier.name)}</span>
                            </span>
                          </td>
                          <td>${zonePill}</td>
                          <td><span class="fw-8 c-orange tabular" data-no-translate="true" dir="ltr">${e.streak}</span></td>
                          <td><span class="fw-8 c-green tabular" data-no-translate="true" dir="ltr">${isFinite(bt) ? u.fmtSec(bt) : '—'}</span></td>
                          <td class="text-right"><span class="display fw-9 t-md c-gold tabular" data-no-translate="true" dir="ltr">${u.num(xpOf(e), 0)} XP</span></td>
                        </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="stack-5">
              <div class="card card-pad">
                <div class="eyebrow">${u.esc(t('lb.podiumEyebrow'))}</div>
                <h3 class="h-card c-ink mt-1 mb-4">Top 3 (${scopeTab === 'league' ? u.esc(viewLeague.name) : scopeTab === 'school' ? u.esc(t('lb.scopeSchool')) : u.esc(t('lb.scopeNational'))})</h3>
                ${top3.length ? `
                  <div class="podium">
                    ${[1, 0, 2].map((idx) => {
                      const p = top3[idx];
                      if (!p) return '<div></div>';
                      const rank = idx + 1;
                      return `
                        <div class="podium-col">
                          ${u.renderUserAvatar(p, rank === 1 ? 54 : 44)}
                          <div class="fw-8 t-xs c-ink truncate w-full">${u.esc(p.name.split(' ')[0])}</div>
                          <div class="t-xs fw-8 c-gold tabular">${u.num(xpOf(p), 0)} XP</div>
                          <div class="podium-step p${rank}">${rank}</div>
                        </div>`;
                    }).join('')}
                  </div>
                ` : `<div class="well p-4 text-center t-xs fw-7 c-muted">${u.esc(t('lb.emptyLeague'))}</div>`}
              </div>

              <div class="card card-pad">
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <div class="eyebrow">${u.esc(t('season.activeBanner', { num: seasonInfo.number }))}</div>
                    <h3 class="h-card c-ink mt-1">${u.esc(t('season.historyTitle'))}</h3>
                  </div>
                  <span class="badge badge-outline">${seasonHistory.length}</span>
                </div>
                ${seasonHistory.length ? `
                  <div class="season-history-grid">
                    ${seasonHistory.map((h) => {
                      const hTier = EK.seasonEngine ? EK.seasonEngine.getTierById(h.finalTierId) : tiers[0];
                      const hTierName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(hTier.id, hTier.name) : hTier.name;
                      return `
                        <div class="season-history-badge" style="border-color:${hTier.border}">
                          ${EK.rankEmblem ? EK.rankEmblem.render({ tier: hTier, size: 38, showGlow: false, animate: false }) : ''}
                          <div class="min-w-0 flex-1">
                            <div class="fw-9 t-xs c-ink truncate">${u.esc(h.label || `Season ${h.seasonNumber}`)}</div>
                            <div class="t-xs fw-8 truncate" style="color:${hTier.color}">${u.esc(hTierName)}</div>
                            <div class="t-xs fw-7 c-muted tabular">${u.num(h.finalSeasonXp || 0, 0)} XP</div>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>
                ` : `
                  <div class="well p-3 t-xs fw-6 c-muted">${u.esc(t('season.historyEmpty', { num: seasonInfo.number }))}</div>
                `}
              </div>

              <div class="card card-pad">
                <div class="eyebrow">${u.esc(t('lb.recordsEyebrow', { grade: myGrade }))}</div>
                <h3 class="h-card c-ink mt-1 mb-3">${u.esc(t('lb.recordsTitle'))}</h3>
                <div class="stack-2">
                  <div class="well p-3 flex justify-between items-center"><span class="t-xs fw-8 c-ink">${u.esc(t('lb.speedrunBtn'))}</span><span class="badge t-gold">${metrics.speedrunBest || 0}</span></div>
                  <div class="well p-3 flex justify-between items-center"><span class="t-xs fw-8 c-ink">${u.esc(t('lb.suddenDeathBtn'))}</span><span class="badge t-red" data-no-translate="true" dir="ltr">${metrics.suddenDeathBest || 0}</span></div>
                  <div class="well p-3 flex justify-between items-center"><span class="t-xs fw-8 c-ink">${u.esc(t('lb.tabBoss'))}</span><span class="badge t-indigo" data-no-translate="true" dir="ltr">${bossClearedCount}/${bosses.length}</span></div>
                  <div class="well p-3 flex justify-between items-center"><span class="t-xs fw-8 c-ink">${u.esc(t('lb.sortBadges'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span><span class="badge t-green" data-no-translate="true" dir="ltr">${unlockedBadgeCount}/${totalBadgeCount}</span></div>
                </div>
              </div>
            </div>
          </section>
        </div>`;

      u.icons(root);
      u.refreshCountdowns();
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
      }
      if (seasonState && seasonState.pendingResetNotice) {
        maybeOpenSeasonResetModal(seasonState.pendingResetNotice);
      }
    };

    render();
    loadCloudData();

    u.on(root, 'click', '[data-open-season-rules]', () => openSeasonRulesModal());
    u.on(root, 'click', '[data-refresh-lb]', () => loadCloudData());
    u.on(root, 'click', '[data-pick-tier]', (_, b) => { selectedTierId = b.dataset.pickTier; scopeTab = 'league'; render(); });
    u.on(root, 'click', '[data-scope-tab]', (_, b) => {
      scopeTab = b.dataset.scopeTab;
      if (scopeTab === 'league' && !tiers.some((t) => t.id === selectedTierId)) selectedTierId = store.league().id;
      render();
    });
    u.on(root, 'click', '[data-ch-tab]', (_, b) => { chTab = b.dataset.chTab; render(); });
    u.on(root, 'click', '[data-badge-filter]', (_, b) => { badgeFilter = b.dataset.badgeFilter; render(); });
    u.on(root, 'click', '[data-sort]', (_, b) => { sortBy = b.dataset.sort; render(); });

    u.on(root, 'click', '[data-claim-quest]', (_, b) => {
      const qId = b.dataset.claimQuest;
      const period = b.dataset.questPeriod || 'daily';
      const xp = Number(b.dataset.questXp) || 50;
      if (store.claimQuest && store.claimQuest(qId, period, xp, b)) {
        u.confetti(100);
        const msg = EK.t ? EK.t('dash.questClaimedToast', { xp }) : `Hadiah Misi +${xp} XP berhasil diklaim!`;
        u.toast(msg, { type: 'success' });
        render();
      }
    });

    u.on(root, 'click', '[data-play-speedrun]', () => openSpeedrun3MinModal(() => { render(); loadCloudData(true); }, getMyGrade()));
    u.on(root, 'click', '[data-play-sudden]', () => openSuddenDeathModal(() => { render(); loadCloudData(true); }, getMyGrade()));
    u.on(root, 'click', '[data-play-boss]', (_, b) => {
      const chId = b.dataset.playBoss;
      const boss = EK.data.challengeHub && EK.data.challengeHub.getBossBattles(getMyGrade()).find((x) => x.chapterId === chId);
      if (boss) openBossBattleModal(boss, () => { render(); loadCloudData(true); });
    });
    u.on(root, 'click', '[data-go-learn-ch]', (_, b) => {
      EK.selectedChapter = b.dataset.goLearnCh;
      location.hash = '#learning';
    });

    u.on(root, 'click', '[data-lb-open-avatar]', () => {
      if (EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function') EK.avatarStudio.openModal();
      else location.hash = '#settings';
    });

    let _isRendering = false;
    const safeRender = () => {
      if (destroyed || _isRendering) return;
      _isRendering = true;
      try {
        render();
      } finally {
        _isRendering = false;
      }
    };

    const unsubLb = store.on('leaderboard', () => safeRender());
    const unsubChange = store.on('change', () => safeRender());
    const unsubLang = store.on('language', () => safeRender());
    const unsubGrade = store.on('grade', () => { loadCloudData(); });
    // Async translations patch DOM in-place; skip full safeRender() to avoid flicker
    const onProgressUpdated = () => safeRender();
    window.addEventListener('eko:progress-updated', onProgressUpdated);
    const unsubRt = (EK.db && EK.db.realtime && typeof EK.db.realtime.subscribeProfilesAndMountain === 'function')
      ? EK.db.realtime.subscribeProfilesAndMountain(({ table }) => {
          if (!destroyed && (table === 'profiles' || table === 'mountain_progress' || table === 'user_progress')) loadCloudData(true);
        })
      : () => {};

    return () => {
      destroyed = true;
      window.removeEventListener('eko:progress-updated', onProgressUpdated);
      unsubLb();
      unsubChange();
      try { unsubLang(); } catch (e) {}
      try { unsubGrade(); } catch (e) {}
      try { unsubRt(); } catch (e) {}
    };
  };
})();
