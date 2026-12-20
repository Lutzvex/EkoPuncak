// Student dashboard view (#dashboard)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const ui = EK.ui;
  const store = EK.store;

  const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const GRADE_ECOSYSTEM = {
    10: {
      badge: '📘 Kelas 10 · Fase E',
      cls: 'g10',
      icon: 'chart-line',
      trail: 'mikro',
      maxPos: 12,
      headline: 'Peta Progres Ekonomi Kelas 10 — Mikroekonomi, Pasar & Lembaga Keuangan',
      summary: '12 Bab · 40 Video (3 Kategori) · 6 PDF Buku Paket Resmi + 12 Cheat Sheet · 280 Soal HOTS · Gunung Mikro (12 Pos)',
      pillars: [
        { icon: 'compass', title: 'Konsep Dasar & Biaya Peluang', desc: 'Kelangkaan, skala prioritas, kurva PPC & sistem ekonomi' },
        { icon: 'trending-up', title: 'Permintaan, Penawaran & Elastisitas', desc: 'Keseimbangan pasar, pajak/subsidi & koefisien elastisitas' },
        { icon: 'layers', title: 'Biaya Produksi & Struktur Pasar', desc: 'Laba maksimum MR=MC, BEP & persaingan sempurna vs monopoli' },
        { icon: 'building-2', title: 'LJK, Bank Sentral, Koperasi & Syariah', desc: 'OJK, BI-RTGS/QRIS, BUMN/BUMS, SHU, POAC & akad syariah' },
      ],
    },
    11: {
      badge: '🏛️ Kelas 11 · Fase F1',
      cls: 'g11',
      icon: 'landmark',
      trail: 'makro',
      maxPos: 10,
      headline: 'Peta Progres Ekonomi Kelas 11 — Makroekonomi, Moneter, APBN & Pasar Global',
      summary: '10 Bab · 37 Video (3 Kategori) · 9 PDF Buku Paket Resmi + 10 Cheat Sheet · 280 Soal HOTS · Gunung Makro (10 Pos)',
      pillars: [
        { icon: 'pie-chart', title: 'Pendapatan Nasional & Pertumbuhan', desc: 'PDB/PNB, pendapatan per kapita, Gini rasio & ketenagakerjaan' },
        { icon: 'activity', title: 'Indeks Harga & Dinamika Inflasi', desc: 'Indeks Laspeyres/Paasche, MV=PT & demand-pull vs cost-push' },
        { icon: 'landmark', title: 'Kebijakan Moneter, Fiskal, APBN & Pajak', desc: 'BI-Rate, GWM, OPT, struktur APBN/APBD & PPh 21/PBB' },
        { icon: 'globe', title: 'Perdagangan Global, Kurs & Pasar Modal', desc: 'Keunggulan komparatif, kurs valas, neraca pembayaran & IPO/BEI' },
      ],
    },
    12: {
      badge: '⚖️ Kelas 12 · Fase F2',
      cls: 'g12',
      icon: 'notebook-pen',
      trail: 'akuntansi',
      maxPos: 9,
      headline: 'Peta Progres Ekonomi Kelas 12: Ekonomi Internasional, Siklus Akuntansi & TKA',
      summary: '10 Bab · 40 Video (3 Kategori) · 6 PDF Buku Paket Resmi + 10 Cheat Sheet · 280 Soal HOTS + TKA · Puncak Akuntansi (9 Pos)',
      pillars: [
        { icon: 'scale', title: 'Sistem Informasi & PDA (H = U + M)', desc: 'Pemakai informasi, prinsip entitas, saldo normal & tabel PDA' },
        { icon: 'book-open', title: 'Siklus Akuntansi Perusahaan Jasa', desc: 'Jurnal umum, buku besar, AJP, worksheet 10 kolom & penutup' },
        { icon: 'shopping-bag', title: 'Siklus Akuntansi Perusahaan Dagang', desc: '5 jurnal khusus, HPP, FIFO/Average & laporan laba rugi dagang' },
        { icon: 'cpu', title: 'Ekonomi Digital, Fintech & TKA Ekonomi', desc: 'E-commerce, pengawasan BI vs OJK, 50/30/20 & sintesis TKA' },
      ],
    },
  };

  EK.views.dashboard = function (root) {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const lc = (txt, itemId = null) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, itemId, { autoQueue: false }) : txt);
    const locChTitle = (ch) => (EK.i18n && EK.i18n.localizeChapterTitle ? EK.i18n.localizeChapterTitle(ch) : (ch && ch.title) || '');
    const locPhase = (g) => (EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(g) : `Fase ${g === 10 ? 'E' : g === 11 ? 'F1' : 'F2'}`);
    const QUEST_KEY_MAP = {
      'dq-hots': 'dqHots',
      'dq-video': 'dqVideo',
      'dq-pdf': 'dqPdf',
      'dq-mountain': 'dqMountain',
      'wq-hots50': 'wqHots50',
      'wq-streak7': 'wqStreak7',
      'wq-battle3': 'wqBattle3',
    };
    const locQuestField = (q, field, grade) => {
      const base = q && QUEST_KEY_MAP[q.id];
      if (base) {
        const key = `quest.${base}.${field}`;
        const val = t(key, { grade });
        if (val && val !== key) return val;
      }
      return lc(q ? q[field === 'cta' ? 'ctaLabel' : field] : '', q ? `q:${q.id}:${field}` : null);
    };
    const getWeekDayNames = () => ['days.sun', 'days.mon', 'days.tue', 'days.wed', 'days.thu', 'days.fri', 'days.sat'].map((k, idx) => {
      const val = t(k);
      return (val && val !== k) ? val : DAYS_ID[idx];
    });

    let isRendering = false;
    const render = () => {
      if (isRendering) return;
      isRendering = true;
      try {
        const S = store.get();
        const prog = typeof store.computeProgress === 'function'
          ? store.computeProgress()
          : (EK.progressEngine ? EK.progressEngine.computeUnifiedGradeProgress(S) : null);
        const myGrade = prog ? prog.grade : (typeof store.userGrade === 'function' ? store.userGrade() : (Number(S.user.kelas || S.grade) || 11));
        const eco = GRADE_ECOSYSTEM[myGrade] || GRADE_ECOSYSTEM[11];
        const dayLabels = getWeekDayNames();
        const gradeBadgeLabel = t('dash.gradePhase', { grade: myGrade, phase: myGrade === 10 ? 'E' : myGrade === 11 ? 'F1' : 'F2' });
        const trailDisplayName = t('dash.mountainPhaseLabel', { phase: locPhase(myGrade) });
        const lv = store.level();
        const seasonInfo = typeof store.seasonInfo === 'function'
          ? store.seasonInfo()
          : { number: 1, name: 'Season 1', remainingDays: 30, remainingHours: 0 };
        const legacyCap = (EK.seasonEngine && EK.seasonEngine.SEASON_CONFIG && Number(EK.seasonEngine.SEASON_CONFIG.legacyMigrationCapXp)) || 21999;
        const seasonState = typeof store.seasonState === 'function'
          ? store.seasonState()
          : { seasonXp: Math.min(Number(S.user.xp) || 0, legacyCap), history: [] };
        const seasonXp = Math.max(0, Number(seasonState.seasonXp) || 0);
        const myLeague = store.league(seasonXp);
        const myLeagueProgress = typeof store.leagueProgress === 'function'
          ? store.leagueProgress(seasonXp)
          : myLeague;
        const seasonBadgeText = seasonInfo.remainingDays > 0
          ? t('season.badge', { num: seasonInfo.number, days: seasonInfo.remainingDays })
          : t('season.badgeHours', { num: seasonInfo.number, hours: Math.max(1, seasonInfo.remainingHours) });
        const gradeMastery = prog ? prog.classMasteryPct : store.gradeProgress(myGrade);
        const targetPass = Number(S.user.passingTarget) || 80;

        const chapterDetails = prog ? prog.chapters : EK.data.chapters.filter((c) => c.kelas === myGrade).map((c) => ({ id: c.id, no: c.no, title: c.title, progress: store.chapterProgress(c.id), isMastered: store.chapterProgress(c.id) >= 80, chapterRef: c, components: null }));
        const gradeChapters = chapterDetails.map((d) => d.chapterRef);
        const doneChaptersCount = prog ? prog.masteredChaptersCount : chapterDetails.filter((d) => d.isMastered).length;
        const nextChapter = (prog && prog.nextActiveChapter) || (chapterDetails.find((d) => !d.isMastered)?.chapterRef) || gradeChapters[0];
        const curTrailId = (prog && prog.trailId) || eco.trail;
        const curTrail = (prog && prog.trail) || EK.data.trails.find((tr) => tr.id === curTrailId) || EK.data.trails[0];
        const curTrailSt = (prog && prog.trailState) || store.trail(curTrailId) || { pos: 0, summits: 0, best: null };
        const maxPos = (prog && prog.totalPos) || curTrail.maxPos || eco.maxPos;
        const curPos = (prog && prog.completedPosCount != null) ? prog.completedPosCount : Math.min(maxPos, curTrailSt.pos || 0);
        const nextPosIdx = (prog && prog.nextPosIndex) || Math.min(maxPos, curPos + 1);
        const expSummary = (EK.mountainsExpedition && typeof EK.mountainsExpedition.summarizeExpedition === 'function')
          ? EK.mountainsExpedition.summarizeExpedition(S.mountainExpeditionProgress || {})
          : { conqueredCount: 0, totalMountains: (EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57 };
        const liveStreak = prog ? prog.streak : (Number(S.user.streak) || 0);
        const weekCal = prog ? prog.weekCalendar : [];
        const todayIdx = weekCal.findIndex((d) => d.isToday);
        const safeTodayIdx = todayIdx >= 0 ? todayIdx : 0;
        const weekDates = weekCal.length === 7 ? weekCal.map((d) => d.date) : DAYS_ID.map(() => u.today());

        const dailyGoal = Number(S.user.dailyTarget) || 200;
        const xpToday = Math.max(0, Number(S.counters && S.counters.xpToday) || 0);
        const dailyPct = Math.min(100, Math.round((xpToday / dailyGoal) * 100));

        const xpHist = (S.counters && S.counters.xpHistory) || {};
        const baseXP = weekDates.map((iso, i) => (
          i === safeTodayIdx ? Math.max(xpToday, Number(xpHist[iso]) || 0) : (Number(xpHist[iso]) || 0)
        ));
        const maxXPBar = Math.max(...baseXP, dailyGoal, 100);

        const unlockedBadgeCount = prog ? prog.unlockedBadgeCount : S.badges.length;
        const totalBadgeCount = prog ? prog.totalBadges : 24;
        const liveDailyQuests = prog && prog.dailyQuests && prog.dailyQuests.length ? prog.dailyQuests : [];

        // Grade-scoped top 5 leaderboard
        const entrySeasonXp = (e) => (
          e && e.seasonXp !== undefined && e.seasonXp !== null
            ? Math.max(0, Number(e.seasonXp) || 0)
            : Math.min(Math.max(0, Number(e && (e.xp_total ?? e.xp)) || 0), legacyCap)
        );
        const sortedEntries = store.entries().sort((a, b) => (
          (entrySeasonXp(b) - entrySeasonXp(a)) || ((b.xp_total ?? b.xp) - (a.xp_total ?? a.xp)) || (b.streak - a.streak) || (a.me ? -1 : b.me ? 1 : 0)
        ));
        const top5 = sortedEntries.slice(0, 5);
        const myRank = sortedEntries.findIndex((x) => x.me) + 1;

        // Chapters needing review for the active grade
        const weakIds = Object.keys(S.weak || {});
        const weakChapters = (weakIds.length
          ? weakIds.map((id) => chapterDetails.find((c) => c.id === id)).filter(Boolean)
          : chapterDetails.filter((c) => !c.isMastered)
        ).slice(0, 3);

        root.innerHTML = `
          <div class="view-enter stack-6">
            <!-- Kartu Misi Pendaki Pemula (ditahan sampai sesi + metadata + XP selesai dimuat agar 0 flicker) -->
            <div id="onboardingMissionSlot"></div>

            <!-- Slot Ringan Tugas & Pengumuman Guru / Gabung Kelas -->
            <div id="studentClassHubSlot"></div>

            <!-- Hero Banner Khusus Kelas Aktif -->
            <section class="card hero">
              ${ui.heroMountainArt()}
              <div class="relative" style="z-index:1">
                <div class="flex items-center flex-wrap gap-2 mb-3">
                  <span class="badge t-green badge-solid" data-i18n-static="true"><i data-lucide="mountain-snow"></i>${u.escapeHtml(t('common.levelWord').toUpperCase())} ${lv.level}${lv.isMaxLevel || lv.level >= 100 ? ' (MAX)' : ''} · ${u.escapeHtml((EK.i18n && EK.i18n.localizeRankTitle ? EK.i18n.localizeRankTitle(lv.level, lv.title) : lv.title).toUpperCase())}</span>
                  <span class="badge badge-solid ${eco.cls}" data-i18n-static="true">${u.esc(gradeBadgeLabel)}</span>
                  <span class="badge badge-outline" data-no-translate="true">${u.esc(S.user.school)}</span>
                  <button type="button" data-open-guide class="ob-guide-hero-btn" title="${u.esc(t('guide.btnTitle'))}" aria-label="${u.esc(t('guide.openAria'))}">
                    <i data-lucide="help-circle" class="ic-xs" aria-hidden="true"></i>
                    <span data-i18n-static="true">${u.esc(t('guide.btnShort'))}</span>
                  </button>
                </div>
                <h2 class="h-page c-ink"><span>${u.esc(u.greeting())}</span>, <span data-no-translate="true">${u.esc(u.nickName ? u.nickName(S.user.name) : S.user.name.split(' ')[0])}</span>! <span>${u.esc(t('dash.heroQuestion', { grade: myGrade }))}</span></h2>
                <p class="c-ink2 fw-6 mt-2" style="max-width:620px">
                  ${u.esc(t('dash.heroSub', { chapter: locChTitle(nextChapter), trail: trailDisplayName, pos: curPos, maxPos }))}
                </p>
                <div class="flex flex-wrap gap-3 mt-5">
                  <button data-go-mountain="${curTrailId}" data-next-pos="${nextPosIdx}" class="btn btn-primary btn-lg">
                    <i data-lucide="mountain"></i>
                    <span>${u.esc(curPos > 0 ? t('dash.continueClimb') : t('dash.startClimb'))} ${u.esc(trailDisplayName)} (${u.esc(t('dash.posCount', { done: curPos, total: maxPos }))})</span>
                  </button>
                  <button data-open-chapter="${nextChapter.id}" class="btn btn-white btn-lg">
                    <i data-lucide="book-open"></i>
                    <span>${u.esc(`${String(t('dash.studyChapter') || 'Pelajari').replace(/\s*Bab\s*:?\s*$/i, '').replace(/:\s*$/, '').trim() || 'Pelajari'} ${locChTitle(nextChapter)}`.trim())}</span>
                  </button>
                </div>
              </div>

              <div class="hero-goal">
                ${ui.ring(dailyPct, 86, 9, '#F59E0B', `<div><div class="display fw-9 t-md c-ink">${xpToday}</div><div class="t-xs fw-8 c-muted">/${dailyGoal} XP</div></div>`)}
                <div class="min-w-0 flex-1">
                  <div class="eyebrow">${u.esc(t('dash.dailyGoalTitle'))}</div>
                  <div class="fw-8 t-md c-ink mt-1">${dailyPct >= 100 ? u.esc(t('dash.dailyGoalReached')) : u.esc(t('dash.dailyGoalLeft', { xp: dailyGoal - xpToday }))}</div>
                  <div class="t-xs fw-6 c-muted mt-1">${u.esc(t('dash.dailyGoalSub', { grade: myGrade }))}</div>
                </div>
              </div>
            </section>

            <!-- 4 Stat Cards (Streak, XP, Target Lulus Kelas, Puncak Kelas) -->
            <section class="cols-4 stagger">
              <div class="card stat-card t-orange">
                <div class="flex items-center justify-between">
                  <span class="stat-label">${u.esc(t('dash.statStreak'))}</span>
                  <span class="ic-box sm solid"><i data-lucide="flame" class="flame-anim"></i></span>
                </div>
                <div class="flex items-end gap-2 mt-2">
                  <div class="stat-value c-orange" data-dash-streak-val>${liveStreak}</div>
                  <span class="fw-8 t-sm c-muted mb-1">${u.esc(t('dash.daysInRow'))}</span>
                </div>
                <div class="week-dots mt-3">
                  ${weekCal.map((dItem, i) => {
                    const lbl = dayLabels[i] || dItem.label;
                    const isOn = Boolean(dItem.isActive);
                    const isTodayOn = isOn && dItem.isToday;
                    return `<span class="${isOn ? 'on' : ''} ${isTodayOn ? 'today' : ''}" data-week-date="${u.esc(dItem.date)}" title="${u.esc(lbl)} (${u.esc(dItem.date)})">${u.esc(lbl[0])}</span>`;
                  }).join('')}
                </div>
              </div>

              <div class="card stat-card t-gold">
                <div class="flex items-center justify-between">
                  <span class="stat-label">${u.esc(t('dash.statXP'))}</span>
                  <span class="ic-box sm solid"><i data-lucide="zap"></i></span>
                </div>
                <div class="flex items-end justify-between gap-2 mt-2">
                  <div class="stat-value c-gold tabular">${u.num(S.user.xp, 0)} <span class="t-md">XP</span></div>
                  <span class="delta up">${u.esc(t('dash.todayXP', { xp: xpToday }))}</span>
                </div>
                <div class="mt-3">
                  <div class="flex justify-between items-center gap-2 flex-wrap t-xs fw-8 c-muted mb-1">
                    <span data-i18n-static="true">${lv.isMaxLevel || lv.level >= 100 ? `${u.escapeHtml(t('common.levelWord'))} ${lv.level} (MAX)` : `${u.escapeHtml(t('common.levelWord'))} ${lv.level} → ${lv.level + 1}`}</span>
                    <span class="tabular" data-no-translate="true" dir="ltr">${lv.isMaxLevel || lv.level >= 100 ? 'MAX · 100%' : `${u.num(lv.cur, 0)}/${u.num(lv.need, 0)} XP`}</span>
                  </div>
                  <div class="prog sm gold"><span style="width:${lv.isMaxLevel || lv.level >= 100 ? 100 : Math.min(100, Math.max(0, Number(lv.pct) || 0))}%"></span></div>
                </div>
              </div>

              <div class="card stat-card t-green">
                <div class="flex items-center justify-between">
                  <span class="stat-label">${u.esc(t('dash.statMastery', { grade: myGrade }))}</span>
                  <span class="ic-box sm solid"><i data-lucide="target"></i></span>
                </div>
                <div class="flex items-end justify-between gap-2 mt-2">
                  <div class="stat-value c-green" data-dash-mastery-pct>${gradeMastery}%</div>
                  <span class="badge ${gradeMastery >= targetPass ? 't-green' : 't-gold'}">${gradeMastery >= targetPass ? u.esc(t('dash.readySummit')) : u.esc(t('dash.targetPct', { pct: targetPass }))}</span>
                </div>
                <div class="mt-3">
                  <div class="flex justify-between t-xs fw-8 c-muted mb-1">
                    <span data-dash-chapters-done>${u.esc(t('dash.chaptersDone', { done: doneChaptersCount, total: gradeChapters.length }))}</span>
                    <span class="c-red">${u.esc(t('dash.passingLimit', { pct: targetPass }))}</span>
                  </div>
                  <div class="target-line">
                    <div class="fill" style="width:${gradeMastery}%"></div>
                    <div class="flag" style="left:${targetPass}%" title="${u.esc(t('dash.passingLimit', { pct: targetPass }))}"></div>
                  </div>
                </div>
              </div>

              <div class="card stat-card t-indigo dash-rank-card">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="stat-label">${u.esc(t('dash.statRank', { grade: myGrade }))}</span>
                  <span class="badge t-sky" style="font-size:10.5px">${u.esc(seasonBadgeText)}</span>
                </div>
                <div class="flex items-center justify-between gap-2 mt-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="badge dash-league-badge" style="background:${myLeague.bg};color:${myLeague.color};border:1.5px solid ${myLeague.border}">
                        <span>${u.esc(myLeague.name)}</span>
                      </span>
                      <span class="t-xs fw-9 c-indigo tabular">#${myRank}/${sortedEntries.length}</span>
                    </div>
                    <div class="fw-9 t-md c-ink tabular mt-1">${u.num(seasonXp, 0)} <span class="t-xs fw-7 c-muted">${u.esc(t('season.xpLabel'))}</span></div>
                    <div class="t-xs fw-7 c-muted tabular">${u.esc(t('season.totalXpLabel'))}: ${u.num(S.user.xp, 0)} XP</div>
                  </div>
                  <div class="shrink-0">
                    ${EK.rankEmblem ? EK.rankEmblem.render({ tier: myLeague, size: 50, showGlow: true, animate: false, className: 'dash-rank-emblem' }) : ''}
                  </div>
                </div>
                <div class="mt-3">
                  <div class="flex justify-between t-xs fw-8 c-muted mb-1">
                    <span>${!myLeagueProgress.isMaxTier && myLeague.nextTier
                      ? u.esc(t('dash.xpToNextLeague', { xp: u.num(myLeagueProgress.remainingXp, 0), league: myLeague.nextTier.name }))
                      : u.esc(t('dash.topTierReached') || myLeagueProgress.maxTierLabel || 'Kasta Tertinggi Tercapai')}</span>
                    <span class="c-ink" data-dash-badges-count>${u.esc(t('dash.badgesCount', { count: unlockedBadgeCount, total: totalBadgeCount }))}</span>
                  </div>
                  <div class="prog sm"><span style="width:${myLeagueProgress.progressPct}%"></span></div>
                </div>
                <div class="flex justify-end mt-2">
                  <a href="#leaderboard" class="card-link t-xs">${u.esc(t('dash.viewLeague', { grade: myGrade }))} <i data-lucide="chevron-right" class="ic-xs"></i></a>
                </div>
              </div>
            </section>

            <!-- Peta Progres Mendalam Khusus 1 Kelas Aktif -->
            <section class="card card-pad ${eco.cls}" style="border-color:var(--c);background:linear-gradient(180deg,var(--cs) 0%,var(--bg-card) 42%)">
              <div class="flex items-start justify-between flex-wrap gap-4">
                <div class="flex items-start gap-3">
                  <div class="ic-box solid"><i data-lucide="${eco.icon}"></i></div>
                  <div>
                    <div class="flex items-center flex-wrap gap-2">
                      <span class="badge badge-solid">${u.esc(gradeBadgeLabel)}</span>
                      <span class="badge badge-outline">${u.esc(t('dash.progressPos', { pos: curPos, maxPos }))}</span>
                      <span class="badge badge-outline">${u.esc(t('dash.masteryBadge', { pct: gradeMastery }))}</span>
                    </div>
                    <h3 class="h-section c-ink mt-2">${u.esc(t('dash.masteryPerChapter', { grade: myGrade }))}</h3>
                    <p class="t-xs fw-7 c-muted mt-1">${u.esc(t(`dash.ecoSummary${myGrade}`))}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <a href="#question-bank" class="btn btn-white btn-sm">
                    <i data-lucide="book-open-check"></i><span>${u.esc(t('dash.openQuestionBank', { grade: myGrade }))}</span>
                  </a>
                  <a href="#learning" class="btn btn-tint btn-sm">
                    <i data-lucide="clapperboard"></i><span>${u.esc(t('dash.openCurriculum', { grade: myGrade }))}</span>
                  </a>
                </div>
              </div>

              <div class="cols-4 mt-4" style="gap:12px">
                ${eco.pillars.map((pl, pIdx) => `
                  <div class="well p-4" style="background:var(--bg-elevated)">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="ic-box sm solid"><i data-lucide="${pl.icon}"></i></span>
                      <span class="fw-9 t-sm c-ink">${u.esc(t(`dash.pillar${myGrade}.${pIdx + 1}.title`))}</span>
                    </div>
                    <p class="t-xs fw-6 c-muted">${u.esc(t(`dash.pillar${myGrade}.${pIdx + 1}.desc`))}</p>
                  </div>
                `).join('')}
              </div>
            </section>

            <!-- Main Analytics Split (Mastery Bab Kelas Aktif + Quests) -->
            <section class="split-wide dash-main-split">
              <!-- Left column: Mastery per Bab Kelas Aktif + Grafik XP Mingguan -->
              <div class="stack-6 min-w-0">
                <div class="card card-pad ${eco.cls}">
                  <div class="card-head">
                    <div>
                      <div class="eyebrow">${u.esc(t('dash.masteryEyebrow'))} · ${u.esc(gradeBadgeLabel)}</div>
                      <h3 class="h-section c-ink mt-1">${u.esc(t('dash.masteryPerChapter', { grade: myGrade }))}</h3>
                    </div>
                    <span class="badge badge-solid">${u.esc(t('dash.chaptersDone', { done: doneChaptersCount, total: gradeChapters.length }))}</span>
                  </div>

                  <div>
                    ${chapterDetails.map((det) => {
                      const ch = det.chapterRef;
                      const pct = det.progress;
                      const comp = det.components;
                      const statusBadge = det.isMastered
                        ? `<span class="badge t-green"><i data-lucide="circle-check"></i>${u.esc(t('dash.statusPassed'))}</span>`
                        : pct >= 40
                        ? `<span class="badge t-sky">${u.esc(t('dash.statusProgress'))}</span>`
                        : `<span class="badge t-gold">${u.esc(t('dash.statusNeedPractice'))}</span>`;
                      return `
                        <div class="mastery-row" data-chapter-row="${ch.id}">
                          <div class="mastery-no">${ch.no}</div>
                          <div class="min-w-0">
                            <div class="flex items-center justify-between flex-wrap gap-2 mb-1">
                              <div class="flex items-center gap-2 min-w-0">
                                <button data-open-chapter="${ch.id}" class="fw-8 t-base c-ink truncate" style="text-align:left" data-i18n-static="true">${u.esc(locChTitle(ch))}</button>
                                ${statusBadge}
                              </div>
                              <div class="flex items-center gap-2 flex-wrap">
                                <span class="t-xs fw-7 c-muted" title="${u.esc(`${t('learn.chkVideo')} · ${t('learn.chkPdf')} · ${t('learn.chkArticle')} · ${t('learn.chkQuiz')}`)}">${comp ? u.esc(t('dash.chapterCompStats', { vDone: comp.video.done, vTotal: comp.video.total, pDone: comp.pdf.done, pTotal: comp.pdf.total, qScore: comp.quizPos && comp.quizPos.quizScore != null ? comp.quizPos.quizScore : 0, qTotal: (comp.quizPos && comp.quizPos.quizTotal) || 3 })) : ''}</span>
                                <button data-open-chapter="${ch.id}" class="btn btn-white btn-sm">${u.esc(t('common.study'))}</button>
                              </div>
                            </div>
                            <div class="prog sm"><span style="width:${pct}%"></span></div>
                          </div>
                          <div class="mastery-val c-tint">${pct}%</div>
                        </div>`;
                    }).join('')}
                  </div>
                </div>

                <!-- Grafik Aktivitas XP 7 Hari + Jalur Gunung Ringkas -->
                <div class="cols-2 dash-bottom-grid">
                  <!-- Column Chart XP dengan angka di atas bar (#F59E0B) -->
                  <div class="card card-pad min-w-0">
                    <div class="card-head">
                      <div class="min-w-0 flex-1">
                        <div class="eyebrow">${u.esc(t('dash.weeklyStats'))}</div>
                        <h3 class="h-card c-ink mt-1">${u.esc(t('dash.weeklyXpTitle'))}</h3>
                      </div>
                      <span class="badge t-gold shrink-0"><i data-lucide="zap"></i>${u.num(baseXP.reduce((a, b) => a + b, 0), 0)} XP</span>
                    </div>
                    <div class="colchart">
                      ${baseXP.map((val, i) => {
                        const hPct = val > 0 ? Math.max(12, Math.round((val / maxXPBar) * 100)) : 4;
                        const isToday = i === safeTodayIdx;
                        return `
                          <div class="col">
                            <div class="bar ${isToday && val > 0 ? 'today' : ''}" style="height:${hPct}%;${val === 0 ? 'opacity:0.45' : ''}">
                              <span class="val">${val}</span>
                            </div>
                            <span class="day ${isToday ? 'today' : ''}">${u.esc(dayLabels[i])}</span>
                          </div>`;
                      }).join('')}
                    </div>
                  </div>

                  <!-- Status Jalur Gunung Khusus Kelas Aktif -->
                  <div class="card card-pad min-w-0 ${eco.cls}">
                    <div class="card-head dash-mtn-card-head">
                      <div class="min-w-0 flex-1">
                        <div class="eyebrow">${u.esc(t('dash.checkpointMapEyebrow', { grade: myGrade }))}</div>
                        <h3 class="h-card c-ink mt-1">${u.esc(t('dash.mountainProgressTitle'))}</h3>
                      </div>
                      <a href="#mountain" class="card-link dash-open-map-link">${u.esc(t('dash.openMap'))} <i data-lucide="chevron-right" class="ic-xs"></i></a>
                    </div>
                    <div class="stack-4">
                      <button type="button" data-go-mountain="${curTrail.id}" data-next-pos="${nextPosIdx}" class="trail-mini w-full ${curTrail.tint}" style="border-color:var(--c);background:var(--cs)">
                        <div class="ic-box sm solid shrink-0"><i data-lucide="${curTrail.icon}"></i></div>
                        <div class="trail-mini-body">
                          <div class="trail-mini-head">
                            <span class="fw-9 t-sm c-ink trail-mini-title">${u.esc(trailDisplayName)}</span>
                            <span class="badge badge-solid trail-mini-pos-badge">${u.esc(t('dash.posCount', { done: curPos, total: maxPos }))}</span>
                          </div>
                          <div class="t-xs fw-7 c-muted mt-1 trail-mini-desc" data-i18n-static="true">${u.esc(gradeBadgeLabel)} · ${u.esc(t(`learn.gradeDesc${myGrade}`))}</div>
                          <div class="trail-mini-progress-row mt-3">
                            <div class="pos-dots">
                              ${Array.from({ length: maxPos }, (_, idx) => `<span class="${curPos >= idx + 1 ? 'on' : ''}"></span>`).join('')}
                            </div>
                            <span class="t-xs fw-8 c-tint trail-mini-pct">${prog ? prog.mountainPct : Math.round((curPos / maxPos) * 100)}%</span>
                          </div>
                        </div>
                      </button>
                      <div class="well p-3 flex items-center justify-between flex-wrap gap-2">
                        <div class="t-xs fw-7 c-muted inline-flex items-center gap-2 flex-wrap">
                          <span class="inline-flex items-center gap-1">
                            <i data-lucide="${curTrailSt.best ? 'timer' : 'flag'}" class="ic-xs"></i>
                            <span>${curTrailSt.best ? `${u.esc(t('mtn.bestRecord'))}: <b>${u.fmtStopwatch(curTrailSt.best)}</b>` : `${u.esc(t('mtn.summitsLabel'))}: <b>${curTrailSt.summits}×</b>`}</span>
                          </span>
                          <span class="badge badge-emerald tabular" data-dash-total-mountains>${expSummary.conqueredCount}/${expSummary.totalMountains} ${u.esc(t('nav.mountainShort'))}</span>
                        </div>
                        <button data-go-mountain="${curTrail.id}" data-next-pos="${nextPosIdx}" class="btn btn-tint btn-sm">
                          <i data-lucide="mountain"></i><span>${curPos >= maxPos ? u.esc(t('dash.repeatClimb')) : u.esc(t('dash.climbToPos', { pos: nextPosIdx }))}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right column: Misi Harian (Tersinkron Live) + Diagnosis Bab Lemah + Top 5 -->
              <div class="stack-6 min-w-0">
                <!-- Misi Harian Pendaki (Single Source of Truth dengan Pusat Challenge) -->
                <div class="card card-pad">
                  <div class="card-head">
                    <div>
                      <div class="eyebrow">${u.esc(t('dash.dailyQuestsEyebrow'))}</div>
                      <h3 class="h-card c-ink mt-1">${u.esc(t('dash.dailyQuestsTitle'))}</h3>
                    </div>
                    <span class="badge t-orange"><i data-lucide="clock"></i><span class="tabular" data-countdown="daily">08:00:00</span></span>
                  </div>
                  <div>
                    ${liveDailyQuests.map((q) => `
                      <div class="quest" data-dash-quest="${q.id}">
                        <div class="chest ${q.done ? 'done' : ''}"><i data-lucide="${q.done ? 'circle-check' : q.icon}"></i></div>
                        <div class="min-w-0 flex-1">
                          <div class="flex items-center justify-between gap-2">
                            <span class="fw-8 t-sm c-ink">${u.esc(locQuestField(q, 'title', myGrade))}</span>
                            <span class="badge t-gold">+${q.xp} XP</span>
                          </div>
                          <div class="t-xs fw-6 c-muted mt-1">${u.esc(locQuestField(q, 'desc', myGrade))}</div>
                          <div class="flex items-center gap-2 mt-2">
                            <div class="prog xs gold flex-1"><span style="width:${q.pct}%"></span></div>
                            <span class="t-xs fw-8 c-muted tabular">${q.val}/${q.target}</span>
                            ${q.done && !q.claimed ? `<button type="button" data-dash-claim-quest="${q.id}" data-quest-xp="${q.xp}" class="btn btn-primary btn-xs">${u.esc(t('common.claim'))}</button>` : q.claimed ? '<span class="badge t-green">✓</span>' : ''}
                          </div>
                        </div>
                      </div>`).join('')}
                  </div>
                  <a href="#leaderboard" class="btn btn-gold btn-block mt-3">
                    <i data-lucide="zap"></i><span>${u.esc(t('dash.playFlashChallenge'))}</span>
                  </a>
                </div>

                <!-- Diagnosis Materi Prioritas -->
                <div class="card card-pad">
                  <div class="card-head">
                    <div>
                      <div class="eyebrow">${u.esc(t('dash.smartRecEyebrow'))}</div>
                      <h3 class="h-card c-ink mt-1">${u.esc(t('dash.focusReviewTitle'))}</h3>
                    </div>
                    <span class="ic-box sm t-red"><i data-lucide="lightbulb"></i></span>
                  </div>
                  <div class="stack-3">
                    ${weakChapters.map((det) => {
                      const ch = det.chapterRef;
                      const pct = det.progress;
                      return `
                        <div class="well p-4 ${u.gradeClass(ch.kelas)}">
                          <div class="flex items-center justify-between gap-2">
                            <span class="badge">${u.esc(t('common.gradeLabel', { grade: ch.kelas }))} · ${ch.no}</span>
                            <span class="t-xs fw-8 c-tint">${pct}%</span>
                          </div>
                          <div class="fw-8 t-sm c-ink mt-2" data-i18n-static="true">${u.esc(locChTitle(ch))}</div>
                          <div class="flex items-center gap-2 mt-3">
                            <button data-open-chapter="${ch.id}" class="btn btn-tint btn-sm flex-1"><i data-lucide="book-open"></i>${u.esc(t('dash.openMaterial'))}</button>
                            <button data-ask-tutor="Jelaskan materi ${u.esc(ch.title)} beserta contoh soalnya" class="btn btn-white btn-sm"><i data-lucide="bot"></i>${u.esc(t('common.askAi'))}</button>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>
                </div>

                <!-- Mini Leaderboard -->
                <div class="card card-pad">
                  <div class="card-head">
                    <div>
                      <div class="eyebrow">${u.esc(t('dash.top5Eyebrow'))}</div>
                      <h3 class="h-card c-ink mt-1">${u.esc(t('dash.top5Title', { grade: myGrade }))}</h3>
                    </div>
                    <a href="#leaderboard" class="card-link">${u.esc(t('qb.all'))} <i data-lucide="chevron-right" class="ic-xs"></i></a>
                  </div>
                  <div class="stack-2">
                    ${top5.map((e, i) => `
                      <div class="lb-mini-row ${e.me ? 'me' : ''}">
                        <span class="rank-no ${i < 3 ? 'r' + (i + 1) : ''}">${i + 1}</span>
                        ${u.renderUserAvatar(e, 'sm')}
                        <div class="min-w-0 flex-1">
                          <div class="fw-8 t-sm c-ink truncate"><span data-no-translate="true">${u.esc(e.name)}</span> ${e.me ? '<span class="badge t-green">★</span>' : ''}</div>
                          <div class="t-xs fw-6 c-muted truncate" data-no-translate="true">${u.esc(e.school)}</div>
                        </div>
                        <span class="display fw-9 t-sm c-gold tabular" data-no-translate="true" dir="ltr">${u.num(e.xp, 0)} XP</span>
                      </div>`).join('')}
                  </div>
                </div>
              </div>
            </section>
          </div>`;

        u.icons(root);
        u.refreshCountdowns();
        const obSlot = u.$('#onboardingMissionSlot', root);
        if (obSlot && EK.onboarding && typeof EK.onboarding.renderMissionCard === 'function') {
          EK.onboarding.renderMissionCard(obSlot);
        }
        const classSlot = u.$('#studentClassHubSlot', root);
        if (classSlot && EK.studentClassHub && typeof EK.studentClassHub.renderDashboardSlot === 'function') {
          EK.studentClassHub.renderDashboardSlot(classSlot);
        }
        if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
          EK.i18n.applyDom(root);
        }
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom(root);
        }
      } finally {
        isRendering = false;
      }
    };

    render();
    if (EK.db && EK.db.community && typeof EK.db.community.fetchLeaderboard === 'function') {
      EK.db.community.fetchLeaderboard(store.userGrade()).catch(() => {});
    }
    const onProgressUpdated = () => render();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('eko:progress-updated', onProgressUpdated);
    }
    const unsub = store.on('change', render);
    const unsubQb = store.on('questionAttempts', render);
    const unsubSubRes = store.on('subchapterResults', render);
    const unsubLb = store.on('leaderboard', render);
    const unsubLang = store.on('language', render);
    // Async translations patch DOM in-place; skip full re-render to avoid flicker
    const unsubRt = (EK.db && EK.db.realtime && typeof EK.db.realtime.subscribeProfilesAndMountain === 'function')
      ? EK.db.realtime.subscribeProfilesAndMountain(({ table }) => {
          if (table === 'profiles' && EK.db && EK.db.community) {
            EK.db.community.fetchLeaderboard(store.userGrade()).catch(() => {});
          }
        })
      : () => {};

    u.on(root, 'click', '[data-open-chapter]', (_, b) => {
      EK.selectedChapter = b.dataset.openChapter;
      location.hash = '#learning';
    });

    u.on(root, 'click', '[data-go-mountain]', (_, b) => {
      EK.activeTrail = b.dataset.goMountain;
      if (b.dataset.nextPos) EK.selectedMountainPos = Number(b.dataset.nextPos);
      location.hash = '#mountain';
    });

    u.on(root, 'click', '[data-dash-claim-quest]', (_, b) => {
      const qId = b.dataset.dashClaimQuest;
      const xp = Number(b.dataset.questXp) || 25;
      if (store.claimQuest && store.claimQuest('daily', qId, xp, b)) {
        u.toast(t('dash.questClaimedToast', { xp }), { type: 'success' });
      }
    });

    u.on(root, 'click', '[data-ask-tutor]', (_, b) => {
      EK.pendingPrompt = b.dataset.askTutor;
      location.hash = '#tutor';
    });

    u.on(root, 'click', '[data-open-guide]', () => {
      if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
        EK.onboarding.openGuideModal();
      }
    });

    return () => {
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('eko:progress-updated', onProgressUpdated);
      }
      unsub();
      unsubQb();
      unsubSubRes();
      unsubLb();
      unsubLang();
      try { unsubRt(); } catch (e) {}
    };
  };
})();
