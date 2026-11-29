/* =========================================================
   Data sosial: lencana, siswa (leaderboard), room, tantangan
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.data = EK.data || {};

EK.data.badges = [
  { id: 'master-kurva', name: 'Master Kurva', icon: 'chart-line', color: '#10b981', desc: 'Skor 100% pada kuis Permintaan & Penawaran.' },
  { id: 'penakluk-mikro', name: 'Penakluk Mikro', icon: 'mountain', color: '#34d399', desc: 'Mencapai puncak Gunung Mikro.' },
  { id: 'pakar-fiskal', name: 'Pakar Fiskal', icon: 'landmark', color: '#38bdf8', desc: 'Mencapai puncak Gunung Makro.' },
  { id: 'auditor-muda', name: 'Auditor Muda', icon: 'notebook-pen', color: '#f59e0b', desc: 'Mencapai puncak Gunung Akuntansi & Global.' },
  { id: 'analis-inflasi', name: 'Analis Inflasi', icon: 'percent', color: '#f472b6', desc: 'Skor 100% pada kuis Indeks Harga & Inflasi.' },
  { id: 'diplomat-dagang', name: 'Diplomat Dagang', icon: 'globe', color: '#22d3ee', desc: 'Menuntaskan bab Perdagangan Internasional.' },
  { id: 'raja-streak', name: 'Raja Streak', icon: 'flame', color: '#fb923c', desc: 'Belajar 7 hari berturut-turut.' },
  { id: 'kilat-kurs', name: 'Kilat Kurs', icon: 'zap', color: '#facc15', desc: 'Skor ≥ 4/5 di tantangan Hitung Cepat Kurs & Inflasi.' },
  { id: 'sutradara-ai', name: 'Sutradara AI', icon: 'clapperboard', color: '#a78bfa', desc: 'Menonton 3 Video AI hingga selesai.' },
  { id: 'juara-battle', name: 'Juara Battle', icon: 'swords', color: '#f43f5e', desc: 'Memenangkan Quiz Battle di Study Room.' },
];

EK.data.levelTitles = ['Pendaki Pemula', 'Penjelajah Lereng', 'Pemburu Pos', 'Pendaki Tangguh', 'Penakluk Tebing', 'Ranger Ekonomi', 'Sang Navigator', 'Legenda Puncak'];

/* Siswa lain di Liga Zamrud (diisi dinamis dari tabel `profiles` Supabase) */
EK.data.students = [];

/* Daftar teman di Study Room diisi murni oleh anggota asli yang bergabung */
EK.data.friends = [];

/* Daftar Study Room aktif diambil langsung dari tabel `study_rooms` Supabase (kosong secara default) */
EK.data.rooms = [];

EK.data.challenges = {
  daily: [
    { id: 'd-kurs', title: 'Hitung Cepat Kurs & Inflasi', desc: '5 soal hitungan kilat dalam 60 detik.', xp: 150, icon: 'zap', play: true },
    { id: 'd-pos', title: 'Taklukkan 2 Pos Pendakian', desc: 'Jawab benar 2 checkpoint di Naik Gunung.', xp: 80, icon: 'mountain', counter: 'posDay', target: 2 },
    { id: 'd-quiz', title: 'Jawab 5 Soal Kuis dengan Benar', desc: 'Dari Learning Hub atau kuis pasca-video.', xp: 60, icon: 'list-checks', counter: 'quizDay', target: 5 },
  ],
  weekly: [
    { id: 'w-summit', title: 'Capai 1 Puncak Gunung', desc: 'Selesaikan satu jalur hingga puncak.', xp: 400, icon: 'flag', counter: 'summitWeek', target: 1 },
    { id: 'w-video', title: 'Tonton 3 Video AI', desc: 'Selesaikan video + kuis pemahaman.', xp: 250, icon: 'clapperboard', counter: 'videoWeek', target: 3 },
    { id: 'w-battle', title: 'Menangkan 2 Quiz Battle', desc: 'Raih skor tertinggi di Study Room.', xp: 300, icon: 'swords', counter: 'battleWeek', target: 2 },
    { id: 'w-tutor', title: 'Diskusi 10× dengan AI Tutor', desc: 'Tanya konsep atau cek hitunganmu.', xp: 150, icon: 'bot', counter: 'tutorWeek', target: 10 },
  ],
  competitions: [
    { id: 'c1', title: 'Liga Ekonomi Pelajar — Musim 4', desc: 'Kumpulkan XP terbanyak selama November. 100 besar nasional mendapat sertifikat digital.', status: 'Berlangsung', participants: 12480, icon: 'trophy', color: '#fbbf24', endsInDays: 26, reward: 'Sertifikat + Lencana Emas' },
    { id: 'c2', title: 'Speedrun Gunung Makro', desc: 'Siapa tercepat mencapai Puncak Stabilitas? Waktu terbaikmu otomatis tercatat.', status: 'Berlangsung', participants: 3215, icon: 'timer', color: '#38bdf8', endsInDays: 5, reward: '1.000 XP + Avatar Frame' },
    { id: 'c3', title: 'Duel Kilat Jurnal Umum', desc: 'Turnamen 1 lawan 1 sistem gugur khusus kelas 12 — jurnal & buku besar.', status: 'Pendaftaran', participants: 864, icon: 'swords', color: '#f43f5e', endsInDays: 9, reward: 'Lencana Auditor Elite' },
  ],
};

/* Tips belajar acak untuk widget */
EK.data.tips = [
  'Ingat: <b>kurs jual</b> dipakai saat kamu membeli valas dari bank.',
  'Perubahan harga barang itu sendiri = <b>pergerakan</b> sepanjang kurva, bukan pergeseran.',
  'Saldo normal akun aset & beban ada di <b>debit</b>.',
  'BI-Rate naik → kredit mahal → uang beredar turun → <b>inflasi melandai</b>.',
  'PDB = konsep <b>wilayah</b>; PNB = konsep <b>warga negara</b>.',
];
