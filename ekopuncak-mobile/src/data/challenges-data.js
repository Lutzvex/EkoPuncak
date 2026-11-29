/* ==========================================================================
   EkoPuncak Mobile — Pusat Challenge, Mini-Mode & 24 Lencana per Kelas
   100% Parity dengan Web (`src/data/challenges-data.js`) & Grade-Locked
   ========================================================================== */
import { CHAPTERS, MOUNTAIN_BANK, TRAILS } from './curriculum-data';
import { getCuratedPoolByGrade, SUBCHAPTER_MAP } from './hots-question-bank';

const TRAIL_BY_GRADE = { 10: 'mikro', 11: 'makro', 12: 'akuntansi' };

export const BOSS_TROPHIES = {
  'k10-1':  { trophy: '👑 Perintis Pilihan Rasional', bossName: 'Guardian of Scarcity' },
  'k10-2':  { trophy: '👑 Arsitek Sistem Ekonomi', bossName: 'Sovereign of Systems' },
  'k10-3':  { trophy: '👑 Strategis Utilitas & Produksi', bossName: 'Lord of Diminishing Returns' },
  'k10-4':  { trophy: '👑 Navigator Arus Ekonomi', bossName: 'Titan of Circular Flow' },
  'k10-5':  { trophy: '👑 Master Elastisitas', bossName: 'Equilibrium Overlord' },
  'k10-6':  { trophy: '👑 Penguasa Struktur Pasar', bossName: 'Monopolist Sovereign' },
  'k10-7':  { trophy: '👑 Pengawas Finansial Muda', bossName: 'Sentinel of Finance' },
  'k10-8':  { trophy: '👑 Maestro Sistem Pembayaran', bossName: 'Central Vault Keeper' },
  'k10-9':  { trophy: '👑 Direktur Korporasi', bossName: 'Conglomerate Baron' },
  'k10-10': { trophy: '👑 Tokoh Koperasi Muda', bossName: 'SHU Grand Calculator' },
  'k10-11': { trophy: '👑 Komandan POAC', bossName: 'Executive Strategist' },
  'k10-12': { trophy: '👑 Pakar Akad Syariah', bossName: 'Muamalah Grandmaster' },

  'k11-1':  { trophy: '👑 Ekonom Agregat Nasional', bossName: 'Colossus of GDP' },
  'k11-2':  { trophy: '👑 Pionir Pembangunan', bossName: 'Take-Off Architect' },
  'k11-3':  { trophy: '👑 Penjaga Angkatan Kerja', bossName: 'Labor Equilibrium Boss' },
  'k11-4':  { trophy: '👑 Penjinak Inflasi', bossName: 'Hyperinflation Dragon' },
  'k11-5':  { trophy: '👑 Gubernur Moneter', bossName: 'BI-Rate Grand Arbiter' },
  'k11-6':  { trophy: '👑 Menteri Anggaran', bossName: 'APBN Sovereign' },
  'k11-7':  { trophy: '👑 Konsultan Pajak Muda', bossName: 'Progressive Tax Sentinel' },
  'k11-8':  { trophy: '👑 Diplomat Perdagangan', bossName: 'Comparative Trade Titan' },
  'k11-9':  { trophy: '👑 Navigator Devisa & Kurs', bossName: 'Forex Balance Keeper' },
  'k11-10': { trophy: '👑 Investor Pasar Global', bossName: 'Capital Market Monarch' },

  'k12-1':  { trophy: '👑 Arsitek Sistem Akuntansi', bossName: 'Ledger Gatekeeper' },
  'k12-2':  { trophy: '👑 Penjaga Neraca Seimbang', bossName: 'Balance Scale Warden' },
  'k12-3':  { trophy: '👑 Master Jurnal Jasa', bossName: 'General Journal Knight' },
  'k12-4':  { trophy: '👑 Spesialis AJP Jasa', bossName: 'Adjustment Phantom' },
  'k12-5':  { trophy: '👑 Penyusun Laporan Jasa', bossName: 'Closing Entry Sovereign' },
  'k12-6':  { trophy: '👑 Spesialis Jurnal Khusus', bossName: 'Special Ledger Commander' },
  'k12-7':  { trophy: '👑 Master HPP & Persediaan', bossName: 'Inventory FIFO Colossus' },
  'k12-8':  { trophy: '👑 Auditor Muda Dagang', bossName: 'Worksheet Grand Auditor' },
  'k12-9':  { trophy: '👑 Juara Fintech & UTBK', bossName: 'Digital Economy Apex' },
};

export function getDailyQuests(grade) {
  const g = Number(grade) || 10;
  return [
    { id: 'dq-hots', period: 'daily', icon: 'flame', title: 'Jawab 5 Soal HOTS Tanpa Salah', desc: `Rentetan 5 benar beruntun di Bank Soal HOTS Kelas ${g}.`, xp: 60, target: 5, metric: 'hotsStreakDay' },
    { id: 'dq-video', period: 'daily', icon: 'play-circle', title: 'Tonton 1 Video Materi Baru', desc: `Selesaikan 1 video pembelajaran Kelas ${g} hari ini.`, xp: 30, target: 1, metric: 'videoDay' },
    { id: 'dq-pdf', period: 'daily', icon: 'document-text', title: 'Baca 1 Cheat Sheet / Modul PDF', desc: `Baca dan tandai selesai 1 PDF resmi Kelas ${g}.`, xp: 25, target: 1, metric: 'pdfDay' },
    { id: 'dq-mountain', period: 'daily', icon: 'trail-sign', title: 'Raih Akurasi ≥ 80% di 1 Pos Gunung', desc: `Taklukkan pos Gunung Kelas ${g} dengan akurasi ≥ 80%.`, xp: 80, target: 1, metric: 'posAcc80Day' },
  ];
}

export function getWeeklyQuests(grade) {
  const g = Number(grade) || 10;
  return [
    { id: 'wq-hots50', period: 'weekly', icon: 'book', title: `Selesaikan 50 Soal HOTS Kelas ${g}`, desc: `Kerjakan 50 soal Bank Soal HOTS Kelas ${g} pekan ini.`, xp: 300, target: 50, metric: 'hotsWeek' },
    { id: 'wq-streak7', period: 'weekly', icon: 'flame', title: 'Pertahankan Streak 7 Hari', desc: 'Jaga konsistensi belajar Ekonomimu selama 7 hari beruntun.', xp: 250, target: 7, metric: 'streak' },
    { id: 'wq-battle3', period: 'weekly', icon: 'trophy', title: 'Menangkan 3× Adu Kuis Ruang Belajar', desc: `Selesaikan 3 sesi Adu Kuis bersama teman Kelas ${g}.`, xp: 200, target: 3, metric: 'battleWeek' },
  ];
}

export function getBossBattles(grade) {
  const g = Number(grade) || 10;
  return CHAPTERS.filter((c) => Number(c.kelas || c.grade_level) === g).map((ch) => {
    const meta = BOSS_TROPHIES[ch.id] || { trophy: `👑 Penguasa Bab ${ch.no}`, bossName: `Ujian Bos Bab ${ch.no}` };
    return {
      id: `boss-${ch.id}`,
      chapterId: ch.id,
      chapterNo: ch.no || 1,
      grade: g,
      title: ch.title,
      bossName: meta.bossName,
      trophy: meta.trophy,
      questionCount: 20,
      passScore: 14,
      xpReward: 250,
      unlockPct: 50,
    };
  });
}

export function getAchievementsByGrade(grade) {
  const g = Number(grade) || 10;
  const trail = TRAILS.find((t) => Number(t.kelas) === g);
  const maxPos = trail ? trail.maxPos : (g === 10 ? 12 : g === 11 ? 10 : 9);
  const midPos = Math.ceil(maxPos / 2);
  const gradeLabel = g === 10 ? 'Mikro' : g === 11 ? 'Makro' : 'Akuntansi';

  const families = [
    { key: 'mountain', metric: 'trailPos', tiers: [
      { tier: 'bronze', name: `Pendaki Pemula ${gradeLabel}`, target: 1, desc: `Capai Pos 1 Gunung Kelas ${g}.` },
      { tier: 'silver', name: `Penjelajah Lereng ${gradeLabel}`, target: midPos, desc: `Capai Pos ${midPos} Gunung Kelas ${g}.` },
      { tier: 'gold', name: `Penakluk Puncak Kelas ${g}`, target: maxPos, desc: `Taklukkan ${maxPos} Pos Gunung Kelas ${g}.` },
    ] },
    { key: 'hots', metric: 'hotsCorrect', tiers: [
      { tier: 'bronze', name: 'Analis HOTS Perunggu', target: 10, desc: `Jawab benar 10 soal HOTS Kelas ${g}.` },
      { tier: 'silver', name: 'Analis HOTS Perak', target: 50, desc: `Jawab benar 50 soal HOTS Kelas ${g}.` },
      { tier: 'gold', name: `Grandmaster HOTS Kls ${g}`, target: 150, desc: `Jawab benar 150 soal HOTS Kelas ${g}.` },
    ] },
    { key: 'video', metric: 'videosWatchedGrade', tiers: [
      { tier: 'bronze', name: 'Penyimak Konsep', target: 3, desc: `Tonton 3 video Kelas ${g}.` },
      { tier: 'silver', name: 'Pembelajar Visual Aktif', target: 12, desc: `Tonton 12 video Kelas ${g}.` },
      { tier: 'gold', name: `Kolektor Video Kelas ${g}`, target: 25, desc: `Tonton 25 video Kelas ${g}.` },
    ] },
    { key: 'pdf', metric: 'pdfsReadGrade', tiers: [
      { tier: 'bronze', name: 'Pembaca Modul', target: 3, desc: `Baca 3 dokumen PDF Kelas ${g}.` },
      { tier: 'silver', name: 'Pustakawan Ekonomi', target: 10, desc: `Baca 10 dokumen PDF Kelas ${g}.` },
      { tier: 'gold', name: `Cendekia Modul Kelas ${g}`, target: 20, desc: `Baca 20 dokumen PDF Kelas ${g}.` },
    ] },
    { key: 'speedrun', metric: 'speedrunBest', tiers: [
      { tier: 'bronze', name: 'Pelari Kilat Ekonomi', target: 5, desc: `Skor ≥ 5 di Uji Cepat 3 Menit Kls ${g}.` },
      { tier: 'silver', name: 'Sprinter Kurva & Hitungan', target: 12, desc: `Skor ≥ 12 di Uji Cepat 3 Menit Kls ${g}.` },
      { tier: 'gold', name: `Kilat Rekor Kelas ${g}`, target: 20, desc: `Skor ≥ 20 di Uji Cepat 3 Menit Kls ${g}.` },
    ] },
    { key: 'sudden', metric: 'suddenDeathBest', tiers: [
      { tier: 'bronze', name: 'Penyintas 1 Nyawa', target: 5, desc: `Rentetan 5 di Tantangan 1 Nyawa Kelas ${g}.` },
      { tier: 'silver', name: 'Presisi Akurat', target: 10, desc: `Rentetan 10 di Tantangan 1 Nyawa Kelas ${g}.` },
      { tier: 'gold', name: `Legenda 1 Nyawa Kls ${g}`, target: 18, desc: `Rentetan 18 di Tantangan 1 Nyawa Kelas ${g}.` },
    ] },
    { key: 'boss', metric: 'chaptersOrBossCleared', tiers: [
      { tier: 'bronze', name: 'Penantang Ujian Bos Bab', target: 1, desc: `Tuntaskan 1 Bab atau kalahkan 1 Ujian Bos Bab Kelas ${g}.` },
      { tier: 'silver', name: 'Pemburu Trofi Bab', target: 4, desc: `Tuntaskan 4 Bab atau kalahkan 4 Ujian Bos Bab Kelas ${g}.` },
      { tier: 'gold', name: `Penguasa Semua Bab Kls ${g}`, target: Math.min(8, maxPos), desc: `Tuntaskan ${Math.min(8, maxPos)} Bab / Ujian Bos Bab Kelas ${g}.` },
    ] },
    { key: 'xp', metric: 'xpTotal', tiers: [
      { tier: 'bronze', name: 'Pendaki Berdedikasi', target: 100, desc: 'Raih total 100 XP di EkoPuncak.' },
      { tier: 'silver', name: 'Bintang Liga Angkatan', target: 1500, desc: 'Raih total 1.500 XP di EkoPuncak.' },
      { tier: 'gold', name: `Ikon Puncak Kelas ${g}`, target: 5000, desc: 'Raih total 5.000 XP di EkoPuncak.' },
    ] },
  ];

  const out = [];
  families.forEach((fam) => {
    fam.tiers.forEach((t) => {
      out.push({
        id: `ach-g${g}-${fam.key}-${t.tier}`,
        grade: g,
        family: fam.key,
        tier: t.tier,
        tierLabel: t.tier === 'bronze' ? '🥉 Perunggu' : t.tier === 'silver' ? '🥈 Perak' : '🥇 Emas',
        name: t.name,
        desc: t.desc,
        metric: fam.metric,
        target: t.target,
      });
    });
  });
  return out;
}

export function getMetrics(S, grade) {
  const g = Number(grade) || Number(S?.user?.kelas || S?.grade) || 10;
  const trailId = TRAIL_BY_GRADE[g] || 'mikro';
  const trailPos = Number(S?.mountain?.[trailId]?.pos || 0);
  let hotsCorrect = 0;
  const qb = S?.questionAttempts || {};
  Object.entries(qb).forEach(([subCode, map]) => {
    const sm = SUBCHAPTER_MAP.get(subCode);
    if (sm && Number(sm.grade) !== g) return;
    Object.values(map || {}).forEach((a) => { if (a?.isCorrect) hotsCorrect++; });
  });
  const prefix = `k${g}-`;
  const videosWatchedGrade = (S?.videosWatched || []).filter((id) => String(id).startsWith(prefix)).length;
  const pdfsReadGrade = (S?.pdfsRead || []).filter((id) => String(id).startsWith(prefix)).length;
  const chState = S?.challenges || {};
  const speedrunBest = Number(chState?.speedrunBest?.[g] || 0);
  const suddenDeathBest = Number(chState?.suddenDeathBest?.[g] || 0);
  const bossesClearedGrade = Object.keys(chState?.bossCleared || {}).filter((cid) => chState.bossCleared[cid] && cid.startsWith(prefix)).length;
  const c = S?.counters || {};

  return {
    trailPos,
    hotsCorrect,
    videosWatchedGrade,
    pdfsReadGrade,
    speedrunBest,
    suddenDeathBest,
    bossesClearedGrade,
    chaptersOrBossCleared: bossesClearedGrade,
    xpTotal: Number(S?.user?.xp || 0),
    streak: Number(S?.user?.streak || 0),
    hotsStreakDay: Number(c.hotsStreakDay || 0),
    videoDay: Number(c.videoDay || 0),
    pdfDay: Number(c.pdfDay || 0),
    posAcc80Day: Number(c.posAcc80Day || 0),
    hotsWeek: Number(c.hotsWeek || 0),
    battleWeek: Number(c.battleWeek || 0),
  };
}

export function evaluateForGrade(S, grade) {
  const metrics = getMetrics(S, grade);
  return getAchievementsByGrade(grade)
    .filter((a) => (metrics[a.metric] || 0) >= a.target)
    .map((a) => a.id);
}

export function buildGradeQuestionPool(grade, targetCount = 20, preferredChapterId = null) {
  const g = Number(grade) || 10;
  const pool = [];
  const seen = new Set();
  const pushQ = (qObj, tag) => {
    if (!qObj || !qObj.q || !Array.isArray(qObj.opts) || qObj.opts.length < 4) return;
    const key = String(qObj.q).slice(0, 80).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    pool.push({
      q: qObj.q,
      opts: qObj.opts.slice(0, 5),
      a: Number(qObj.a ?? qObj.correctIndex) || 0,
      exp: qObj.exp || qObj.explanation || '',
      tag: tag || `Kelas ${g}`,
    });
  };

  const gradeChapters = CHAPTERS.filter((c) => Number(c.kelas || c.grade_level) === g);
  if (preferredChapterId) {
    const ch = gradeChapters.find((c) => c.id === preferredChapterId);
    if (ch?.quiz) ch.quiz.forEach((q) => pushQ(q, ch.title));
  }
  getCuratedPoolByGrade(g).forEach((item) => pushQ({ q: item.stem, opts: item.opts, a: item.correctIndex, exp: item.explanation }, `HOTS (${item.subchapterCode})`));
  const tr = TRAILS.find((t) => Number(t.kelas) === g);
  if (tr && MOUNTAIN_BANK[tr.id]) {
    Object.values(MOUNTAIN_BANK[tr.id]).forEach((arr) => (arr || []).forEach((q) => pushQ(q, `Pos Gunung Kls ${g}`)));
  }
  gradeChapters.forEach((c) => (c.quiz || []).forEach((q) => pushQ(q, `Bab ${c.no}`)));

  if (!pool.length) return [];
  const headCount = preferredChapterId ? Math.min(4, pool.length) : 0;
  const rest = pool.slice(headCount);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const ordered = [...pool.slice(0, headCount), ...rest];
  const res = [];
  while (res.length < targetCount) res.push(ordered[res.length % ordered.length]);
  return res.slice(0, targetCount);
}
