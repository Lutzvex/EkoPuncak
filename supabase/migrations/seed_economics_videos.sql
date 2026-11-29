-- ============================================================================
-- EkoPuncak — Supabase Migration & Seeder: 27 Bab & 54 Video YouTube Ekonomi SMA
-- File: supabase/migrations/seed_economics_videos.sql
-- Target Supabase: https://tpmlnvzildurclxxdqkj.supabase.co/rest/v1/
-- Repository:      https://github.com/Lutzvex/EkoPuncak.git
-- Referensi Master:
--   - Folder Google Drive : https://drive.google.com/drive/folders/1923HNLGpHY-X4QdOzmtQzBCHLCmLSABY
--   - Google Sheets Tabel : https://docs.google.com/spreadsheets/d/1YlDpCh1uLC2suJC3hPWZpz2ihdyAH9yMYh4XIN0rTr4/edit
--   - Google Docs Silabus : https://docs.google.com/document/d/1EQPSnsP0KzFk7zdKM3-hd09AHjXig1kRHLI6vn6vIwg/edit
-- ============================================================================

-- 1. TABEL MASTER 27 BAB & POS PENDAKIAN KURIKULUM EKONOMI (public.curriculum_chapters)
create table if not exists public.curriculum_chapters (
  id text primary key,
  chapter_order int unique not null check (chapter_order between 1 and 27),
  grade_level int not null check (grade_level in (10, 11, 12)),
  chapter_number int not null check (chapter_number between 1 and 12),
  pos_label text not null default 'Pos 1',
  phase text not null default 'Fase E',
  title text not null,
  subtopics text[] not null default '{}'::text[],
  subtopics_text text not null default '',
  primary_video_title text not null,
  primary_video_channel text not null,
  primary_video_duration text not null,
  primary_video_url text not null,
  primary_youtube_id text not null,
  secondary_video_title text not null,
  secondary_video_channel text not null,
  secondary_video_duration text not null,
  secondary_video_url text not null,
  secondary_youtube_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_curriculum_chapters_order on public.curriculum_chapters (chapter_order asc);
create index if not exists idx_curriculum_chapters_grade on public.curriculum_chapters (grade_level asc, chapter_number asc);

-- 2. TABEL DIREKTORI 54 VIDEO PEMBELAJARAN YOUTUBE (public.learning_videos)
create table if not exists public.learning_videos (
  id text primary key,
  chapter_id text not null references public.curriculum_chapters(id) on delete cascade,
  chapter_order int not null check (chapter_order between 1 and 27),
  grade_level int not null check (grade_level in (10, 11, 12)),
  chapter_number int not null,
  video_role text not null check (video_role in ('primary', 'secondary')),
  video_title text not null,
  video_channel text not null,
  video_duration text not null,
  video_url text not null,
  youtube_id text not null,
  embed_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_learning_videos_chapter on public.learning_videos (chapter_id, video_role);
create index if not exists idx_learning_videos_grade on public.learning_videos (grade_level, chapter_order);

-- 3. PERLUAS BATAS POS PENDAKIAN PADA public.mountain_progress (MENDUKUNG HINGGA 27 POS)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'mountain_progress') then
    alter table public.mountain_progress drop constraint if exists mountain_progress_current_pos_check;
    alter table public.mountain_progress drop constraint if exists mountain_progress_best_pos_check;
    alter table public.mountain_progress add constraint mountain_progress_current_pos_check check (current_pos between 0 and 27);
    alter table public.mountain_progress add constraint mountain_progress_best_pos_check check (best_pos between 0 and 27);
  end if;
end $$;

-- 4. ROW LEVEL SECURITY (RLS) & PUBLIC POLICIES
alter table public.curriculum_chapters enable row level security;
alter table public.learning_videos enable row level security;

drop policy if exists "Allow public read curriculum_chapters" on public.curriculum_chapters;
create policy "Allow public read curriculum_chapters"
  on public.curriculum_chapters for select
  using (true);

drop policy if exists "Allow public write curriculum_chapters" on public.curriculum_chapters;
create policy "Allow public write curriculum_chapters"
  on public.curriculum_chapters for all
  using (true)
  with check (true);

drop policy if exists "Allow public read learning_videos" on public.learning_videos;
create policy "Allow public read learning_videos"
  on public.learning_videos for select
  using (true);

drop policy if exists "Allow public write learning_videos" on public.learning_videos;
create policy "Allow public write learning_videos"
  on public.learning_videos for all
  using (true)
  with check (true);

-- 5. SEEDING 27 BAB KURIKULUM EKONOMI SMA (KELAS 10, 11, 12 — TANPA CELAH)
insert into public.curriculum_chapters (
  id, chapter_order, grade_level, chapter_number, pos_label, phase, title,
  subtopics, subtopics_text,
  primary_video_title, primary_video_channel, primary_video_duration, primary_video_url, primary_youtube_id,
  secondary_video_title, secondary_video_channel, secondary_video_duration, secondary_video_url, secondary_youtube_id
) values
  -- KELAS 10 (FASE E: POS 1 – POS 12)
  (
    'k10-1', 1, 10, 1, 'Pos 1', 'Fase E',
    'Bab 1: Konsep Dasar Ilmu Ekonomi',
    ARRAY['Kelangkaan (Scarcity)', 'Biaya Peluang (Opportunity Cost)', 'Skala Prioritas', 'Prinsip & Motif Ekonomi', 'Pembagian Ilmu Ekonomi (Deskriptif, Teori Mikro & Makro, Terapan)'],
    'Kelangkaan (Scarcity), Biaya Peluang (Opportunity Cost), Skala Prioritas, Prinsip & Motif Ekonomi, Pembagian Ilmu Ekonomi (Deskriptif, Teori Mikro & Makro, Terapan)',
    'Ekonomi Kelas X Bab 1: Konsep Ilmu Ekonomi (Pertemuan 1)', 'Shafira Mentari Putri', '20:57', 'https://www.youtube.com/watch?v=30-QRbUA_w4', '30-QRbUA_w4',
    'KONSEP DASAR EKONOMI - MATERI EKONOMI KELAS 10', 'Edcent', '07:41', 'https://www.youtube.com/watch?v=PnrCODo7pd8', 'PnrCODo7pd8'
  ),
  (
    'k10-2', 2, 10, 2, 'Pos 2', 'Fase E',
    'Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi',
    ARRAY['Masalah Ekonomi Klasik (Produksi, Distribusi, Konsumsi)', 'Masalah Ekonomi Modern (What, How, For Whom)', 'Sistem Ekonomi Tradisional, Komando, Pasar, & Campuran', 'Sistem Ekonomi Pancasila'],
    'Masalah Ekonomi Klasik (Produksi, Distribusi, Konsumsi) & Modern (What, How, For Whom), Sistem Ekonomi Tradisional, Komando, Pasar, Campuran, & Sistem Ekonomi Pancasila',
    'MASALAH POKOK EKONOMI - MATERI EKONOMI KELAS 10', 'Edcent', '19:25', 'https://www.youtube.com/watch?v=uqZuwBKvQo4', 'uqZuwBKvQo4',
    'SEMUA SISTEM EKONOMI DIJELASKAN DALAM 6 MENIT', 'edufast', '06:34', 'https://www.youtube.com/watch?v=FINL8ks8DvQ', 'FINL8ks8DvQ'
  ),
  (
    'k10-3', 3, 10, 3, 'Pos 3', 'Fase E',
    'Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen',
    ARRAY['Produksi (Fungsi Produksi, Kurva Isoquant, Isocost, Hukum The Law of Diminishing Returns)', 'Distribusi', 'Konsumsi Pendekatan Kardinal (Hukum Gossen I & II)', 'Konsumsi Pendekatan Ordinal (Kurva Indiferensi & Budget Line)'],
    'Produksi (Fungsi Produksi, Kurva Isoquant, Isocost, Hukum The Law of Diminishing Returns), Distribusi, Konsumsi (Pendekatan Kardinal/Gossen & Ordinal/Kurva Indiferensi & Budget Line)',
    'TEORI PERILAKU KONSUMEN (PENJELASAN LENGKAP)', 'Roeang Belajar', '24:37', 'https://www.youtube.com/watch?v=a9_du6b2834', 'a9_du6b2834',
    'Teori Perilaku Produsen | Ekonomi | Alternatifa', 'Alternatifa.Project', '20:20', 'https://www.youtube.com/watch?v=k3hDL4H71Yo', 'k3hDL4H71Yo'
  ),
  (
    'k10-4', 4, 10, 4, 'Pos 4', 'Fase E',
    'Bab 4: Pelaku Ekonomi & Circular Flow Diagram',
    ARRAY['Peran Rumah Tangga Konsumen (RTK) & Rumah Tangga Produsen (RTP)', 'Peran Pemerintah (RTG) & Masyarakat Luar Negeri (MLN)', 'Diagram Interaksi Pelaku Ekonomi (Circular Flow Diagram 2 Sektor, 3 Sektor, dan 4 Sektor)'],
    'Peran RTK, RTP, Pemerintah (RTG), dan Masyarakat Luar Negeri (MLN), Diagram Interaksi Pelaku Ekonomi (Circular Flow Diagram 2 Sektor, 3 Sektor, dan 4 Sektor)',
    'Ekonomi X : Circular flow diagram 2 sektor, 3 sektor dan 4 sektor', 'Ayu Nurfitria', '17:51', 'https://www.youtube.com/watch?v=MHSgrODSqHc', 'MHSgrODSqHc',
    'Pelaku Ekonomi (Part 2) Circular Flow Diagram', 'Eduraya Teknologi', '04:29', 'https://www.youtube.com/watch?v=o0kBjCXM1W0', 'o0kBjCXM1W0'
  ),
  (
    'k10-5', 5, 10, 5, 'Pos 5', 'Fase E',
    'Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas',
    ARRAY['Hukum Permintaan & Penawaran', 'Faktor Penggeser Kurva', 'Fungsi & Rumus Titik Ekuilibrium (Pajak & Subsidi)', 'Premi Konsumen & Produsen', 'Elastisitas Harga, Silang, & Pendapatan'],
    'Hukum Permintaan & Penawaran, Faktor Penggeser Kurva, Fungsi & Rumus Titik Ekuilibrium (Pajak & Subsidi), Premi Konsumen & Produsen, Elastisitas Harga, Silang, & Pendapatan',
    'Permintaan, Penawaran, dan Keseimbangan Pasar', 'Edcent', '29:55', 'https://www.youtube.com/watch?v=VMiJ0fRytE8', 'VMiJ0fRytE8',
    'Quipper Video - Ekonomi - Elastisitas - Kelas 10', 'Quipper Indonesia', '15:25', 'https://www.youtube.com/watch?v=SJmSv8nxp8A', 'SJmSv8nxp8A'
  ),
  (
    'k10-6', 6, 10, 6, 'Pos 6', 'Fase E',
    'Bab 6: Struktur & Bentuk Pasar dalam Perekonomian',
    ARRAY['Pasar Input (Faktor Produksi)', 'Pasar Output: Pasar Persaingan Sempurna', 'Pasar Monopoli & Pasar Oligopoli', 'Pasar Persaingan Monopolistik', 'Pasar Monopsoni & Oligopsoni'],
    'Pasar Input (Faktor Produksi) & Pasar Output: Pasar Persaingan Sempurna, Pasar Monopoli, Pasar Oligopoli, Pasar Persaingan Monopolistik, Monopsoni & Oligopsoni',
    'Pasar Persaingan Sempurna, Pasar Monopoli, Pasar Oligopoli, Pasar Persaingan Monopolistik', 'Rian Boltok', '28:42', 'https://www.youtube.com/watch?v=VPSjJpYWVsQ', 'VPSjJpYWVsQ',
    'Struktur Pasar : Pasar Persaingan Sempurna vs Tidak Sempurna', 'Eduraya Teknologi', '05:13', 'https://www.youtube.com/watch?v=VbBHbXjbECU', 'VbBHbXjbECU'
  ),
  (
    'k10-7', 7, 10, 7, 'Pos 7', 'Fase E',
    'Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)',
    ARRAY['Peran & Wewenang Otoritas Jasa Keuangan (OJK)', 'Bank Umum & BPR', 'Pasar Modal (Saham, Obligasi, Reksadana, Mekanisme Bursa Efek)', 'IKNB: Perasuransian, Dana Pensiun, Pegadaian, & Leasing'],
    'Peran & Wewenang OJK, Bank Umum & BPR, Pasar Modal (Saham, Obligasi, Reksadana, Mekanisme Bursa Efek), Perasuransian, Dana Pensiun, Pegadaian, & Leasing',
    'Ekonomi Kelas 10: Lembaga dan Produk Keuangan, Otoritas Jasa Keuangan', 'Portal Sekolah', '19:30', 'https://www.youtube.com/watch?v=DGGpElXCmcY', 'DGGpElXCmcY',
    'Pasar Modal | Ekonomi SMA kelas X', 'Eduraya Teknologi', '05:33', 'https://www.youtube.com/watch?v=oJ6YRCQnHus', 'oJ6YRCQnHus'
  ),
  (
    'k10-8', 8, 10, 8, 'Pos 8', 'Fase E',
    'Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran',
    ARRAY['Tujuan & Wewenang Bank Indonesia', 'Sistem Pembayaran (BI-RTGS, SKNBI, BI-FAST, QRIS)', 'Sejarah & Fungsi Uang', 'Alat Pembayaran Tunai (Kartal) & Non-Tunai (Giral, E-Money)'],
    'Tujuan & Wewenang Bank Indonesia, Sistem Pembayaran (BI-RTGS, SKNBI, BI-FAST, QRIS), Sejarah & Fungsi Uang, Alat Pembayaran Tunai (Kartal) & Non-Tunai (Giral, E-Money)',
    'BANK SENTRAL, SISTEM PEMBAYARAN, DAN ALAT PEMBAYARAN', 'Zenda Education', '30:10', 'https://www.youtube.com/watch?v=b8__znSPStY', 'b8__znSPStY',
    'Sistem dan Alat Pembayaran: Materi Ekonomi Kelas X', 'Edcent', '15:55', 'https://www.youtube.com/watch?v=tBkrQrwaZCo', 'tBkrQrwaZCo'
  ),
  (
    'k10-9', 9, 10, 9, 'Pos 9', 'Fase E',
    'Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)',
    ARRAY['Perbedaan Badan Usaha & Perusahaan', 'BUMN (Persero & Perum) dan BUMD', 'BUMS (Perusahaan Perseorangan/PO, Firma, CV, PT)', 'Penggabungan Badan Usaha (Trust, Kartel, Holding Company, Merger)'],
    'Perbedaan Badan Usaha & Perusahaan, BUMN (Persero & Perum), BUMD, BUMS (PO, Firma, CV, PT), Penggabungan Badan Usaha (Trust, Kartel, Holding Company, Merger)',
    'BADAN USAHA DALAM PEREKONOMIAN INDONESIA - BUMN, BUMD DAN BUMS', 'Aji Suhendra', '08:08', 'https://www.youtube.com/watch?v=3ZphSM35Ixo', '3ZphSM35Ixo',
    'Badan Usaha dalam Perekonomian Indonesia #Part1', 'Vika Iin Nurjannah', '13:11', 'https://www.youtube.com/watch?v=CTzQsNva5bM', 'CTzQsNva5bM'
  ),
  (
    'k10-10', 10, 10, 10, 'Pos 10', 'Fase E',
    'Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)',
    ARRAY['Prinsip & Landasan Koperasi Indonesia', 'Perangkat Organisasi Koperasi (Rapat Anggota, Pengurus, Pengawas)', 'Sumber Permodalan Koperasi (Modal Sendiri & Modal Pinjaman)', 'Rumus Perhitungan SHU Anggota (Jasa Modal & Jasa Usaha)'],
    'Prinsip, Landasan, Perangkat Organisasi Koperasi (Rapat Anggota, Pengurus, Pengawas), Permodalan Koperasi, dan Rumus Perhitungan SHU Anggota (Jasa Modal & Jasa Usaha)',
    'Cara Menghitung Sisa Hasil Usaha (SHU) Koperasi', 'AR_Project', '10:08', 'https://www.youtube.com/watch?v=yZEFYVGYlSw', 'yZEFYVGYlSw',
    'MENGHITUNG SISA HASIL USAHA - SHU', 'dewi noor sani', '20:26', 'https://www.youtube.com/watch?v=cRxLRR35Dtg', 'cRxLRR35Dtg'
  ),
  (
    'k10-11', 11, 10, 11, 'Pos 11', 'Fase E',
    'Bab 11: Konsep Manajemen',
    ARRAY['Pengertian Manajemen', 'Fungsi Manajemen (POAC: Planning, Organizing, Actuating, Controlling)', 'Unsur Manajemen (6M: Man, Money, Material, Machine, Method, Market)', 'Tingkatan Manajemen & Bidang-Bidang Manajemen'],
    'Pengertian Manajemen, Fungsi Manajemen (POAC: Planning, Organizing, Actuating, Controlling), Unsur Manajemen (6M), Tingkatan Manajemen, dan Bidang-Bidang Manajemen',
    'MANAJEMEN | MATERI EKONOMI SMA & PERSIAPAN TKA', 'Edcent', '24:30', 'https://www.youtube.com/watch?v=kuuWL-p0yiw', 'kuuWL-p0yiw',
    'Apa itu Manajemen? (Part 1) | Ekonomi kelas X', 'Eduraya Teknologi', '04:11', 'https://www.youtube.com/watch?v=yfQbyrDVKe8', 'yfQbyrDVKe8'
  ),
  (
    'k10-12', 12, 10, 12, 'Pos 12 (Puncak Fase E)', 'Fase E',
    'Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)',
    ARRAY['Pengertian & Tujuan Ekonomi Syariah', 'Prinsip Dasar Ekonomi Islam (Larangan Riba, Maysir, Gharar)', 'Akad-Akad Muamalah (Mudharabah, Musyarakah, Murabahah, Wadiah, Ijarah)'],
    'Pengertian, Tujuan, Prinsip Dasar Ekonomi Islam (Larangan Riba, Maysir, Gharar), serta Akad-Akad Muamalah (Mudharabah, Musyarakah, Murabahah, Wadiah, Ijarah)',
    'Ekonomi Syariah Untuk kelas X', 'dewi noor sani', '10:15', 'https://www.youtube.com/watch?v=iDqAp61WaRo', 'iDqAp61WaRo',
    'Nilai & Prinsip Dasar Ekonomi Syariah untuk SMP & SMA', 'Bank Indonesia Channel', '03:41', 'https://www.youtube.com/watch?v=rD_b9IXq0xE', 'rD_b9IXq0xE'
  ),

  -- KELAS 11 (FASE F1: POS 13 – POS 21)
  (
    'k11-1', 13, 11, 1, 'Pos 13', 'Fase F1',
    'Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi',
    ARRAY['Konsep GDP, GNP, NNP, NNI, PI, DI', '3 Metode Perhitungan (Produksi, Pendapatan, Pengeluaran)', 'Pendapatan Per Kapita', 'Distribusi Pendapatan (Koefisien Gini & Kurva Lorenz)'],
    'Konsep GDP, GNP, NNP, NNI, PI, DI; 3 Metode Perhitungan (Produksi, Pendapatan, Pengeluaran); Pendapatan Per Kapita; Distribusi Pendapatan (Koefisien Gini & Kurva Lorenz)',
    'Pendapatan Nasional | Materi TKA SMA Ekonomi Lengkap', 'Edcent', '26:15', 'https://www.youtube.com/watch?v=zqQJ2_IQP8o', 'zqQJ2_IQP8o',
    'Pendapatan Nasional Distribusi Pendapatan Kurva Lorenz', 'ekopedia', '18:45', 'https://www.youtube.com/watch?v=1aJGC2seOwo', '1aJGC2seOwo'
  ),
  (
    'k11-2', 14, 11, 2, 'Pos 14', 'Fase F1',
    'Bab 2: Pertumbuhan & Pembangunan Ekonomi',
    ARRAY['Perbedaan Pertumbuhan vs Pembangunan Ekonomi', 'Rumus Laju Pertumbuhan Ekonomi', 'Teori Pertumbuhan Ekonomi (Klasik, Neoklasik, Historis, Modern)', 'Indikator Pembangunan (IPM/HDI)'],
    'Perbedaan Pertumbuhan vs Pembangunan Ekonomi, Rumus Laju Pertumbuhan Ekonomi, Teori Pertumbuhan Ekonomi (Klasik, Neoklasik, Historis, Modern), Indikator Pembangunan (IPM/HDI)',
    'Pertumbuhan dan Pembangunan Ekonomi 1', 'Husna Nurdina', '23:52', 'https://www.youtube.com/watch?v=zFxZP1Vlopg', 'zFxZP1Vlopg',
    'Lengkap Rangkuman Materi Ekonomi Kelas 11 BAB 1 Pertumbuhan Ekonomi', 'Indra Edu', '09:54', 'https://www.youtube.com/watch?v=akrcn6V9PI8', 'akrcn6V9PI8'
  ),
  (
    'k11-3', 15, 11, 3, 'Pos 15', 'Fase F1',
    'Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran',
    ARRAY['Konsep Angkatan Kerja, Tenaga Kerja, & TPAK', 'Sistem Upah di Indonesia', 'Jenis-Jenis Pengangguran (Friksional, Struktural, Siklikal, Musiman)', 'Cara Mengatasi Pengangguran'],
    'Konsep Angkatan Kerja, Tenaga Kerja, Tingkat Partisipasi Angkatan Kerja (TPAK), Sistem Upah di Indonesia, Jenis-Jenis Pengangguran (Friksional, Struktural, Siklikal, Musiman) & Cara Mengatasinya',
    'Ekonomi Kelas XI: Bab 3 Ketenagakerjaan Pertemuan 1', 'Shafira Mentari Putri', '14:13', 'https://www.youtube.com/watch?v=c5YKIxZx1u0', 'c5YKIxZx1u0',
    'KETENAGAKERJAAN - PEMBAHASAN SOAL EKONOMI KELAS 11', 'Edcent', '16:10', 'https://www.youtube.com/watch?v=FgUss6AmO00', 'FgUss6AmO00'
  ),
  (
    'k11-4', 16, 11, 4, 'Pos 16', 'Fase F1',
    'Bab 4: Teori Uang, Indeks Harga & Inflasi',
    ARRAY['Permintaan & Penawaran Uang (Teori Kuantitas Irving Fisher MV=PT & Keynes)', 'Metode Perhitungan Indeks Harga (Agregatif Sederhana, Laspeyres, Paasche)', 'Laju Inflasi, Jenis & Dampak Inflasi'],
    'Permintaan & Penawaran Uang (Teori Kuantitas Irving Fisher MV=PT & Keynes), Metode Perhitungan Indeks Harga (Agregatif Sederhana, Laspeyres, Paasche), Laju Inflasi, Jenis & Dampak Inflasi',
    'Inflasi | Materi TKA SMA Ekonomi Lengkap', 'Edcent', '24:03', 'https://www.youtube.com/watch?v=PHBteYXahck', 'PHBteYXahck',
    'Permintaan dan Penawaran Uang - Indeks Harga dan Inflasi Part 3', 'Husna Nurdina', '16:31', 'https://www.youtube.com/watch?v=AvYsIoV5hh4', 'AvYsIoV5hh4'
  ),
  (
    'k11-5', 17, 11, 5, 'Pos 17', 'Fase F1',
    'Bab 5: Kebijakan Moneter & Kebijakan Fiskal',
    ARRAY['Instrumen Kebijakan Moneter (Operasi Pasar Terbuka/OPT, Politik Diskonto, Giro Wajib Minimum/GWM, Imbauan Moral)', 'Instrumen Kebijakan Fiskal (Pajak, Belanja Pemerintah, Subsidi)'],
    'Instrumen Kebijakan Moneter (Operasi Pasar Terbuka/OPT, Politik Diskonto, Giro Wajib Minimum/GWM, Imbauan Moral) & Instrumen Kebijakan Fiskal (Pajak, Belanja Pemerintah, Subsidi)',
    'KEBIJAKAN FISKAL DAN MONETER', 'Roeang Belajar', '13:02', 'https://www.youtube.com/watch?v=Z1Wp-SgYXws', 'Z1Wp-SgYXws',
    'KEBIJAKAN MONETER - Kebijakan Moneter dan Kebijakan Fiskal Part 1', 'Husna Nurdina', '16:15', 'https://www.youtube.com/watch?v=_Nej9RgC7Mk', '_Nej9RgC7Mk'
  ),
  (
    'k11-6', 18, 11, 6, 'Pos 18', 'Fase F1',
    'Bab 6: APBN & APBD',
    ARRAY['Fungsi APBN/APBD (Alokasi, Distribusi, Stabilisasi, Otorisasi, Perencanaan, Pengawasan)', 'Struktur Pendapatan & Belanja Negara/Daerah', 'Mekanisme Penyusunan, Surplus/Defisit & Pembiayaan'],
    'Fungsi APBN/APBD (Alokasi, Distribusi, Stabilisasi, Otorisasi, Perencanaan, Pengawasan), Struktur Pendapatan & Belanja Negara/Daerah, Mekanisme Penyusunan, Surplus/Defisit & Pembiayaan',
    'APBN DAN APBD | MATERI EKONOMI SMA & PERSIAPAN TKA', 'Edcent', '16:59', 'https://www.youtube.com/watch?v=LH9iHoRhHGM', 'LH9iHoRhHGM',
    'APBN dan APBD Part 1 - Materi Ekonomi Kelas XI SMA', 'Husna Nurdina', '17:07', 'https://www.youtube.com/watch?v=Vd1bAkXZvaY', 'Vd1bAkXZvaY'
  ),
  (
    'k11-7', 19, 11, 7, 'Pos 19', 'Fase F1',
    'Bab 7: Perpajakan di Indonesia',
    ARRAY['Fungsi, Manfaat, & Tarif Pajak (Progresif, Proporsional, Degresif)', 'Sistem Pemungutan Pajak & Jenis Pajak', 'Praktik Perhitungan PPh Pasal 21, PPN, dan Pajak Bumi & Bangunan (PBB)'],
    'Fungsi, Manfaat, & Tarif Pajak (Progresif, Proporsional, Degresif), Sistem Pemungutan Pajak, Jenis Pajak, serta Praktik Perhitungan PPh Pasal 21, PPN, dan Pajak Bumi & Bangunan (PBB)',
    'Perpajakan Part 1 - Materi Ekonomi Kelas 11 SMA', 'Husna Nurdina', '25:39', 'https://www.youtube.com/watch?v=f-HMvtcH710', 'f-HMvtcH710',
    'Cara Menghitung Pajak Penghasilan (PPh) | Ekonomi Kelas 11', 'Eduraya Teknologi', '06:43', 'https://www.youtube.com/watch?v=JC3lyq_ayYE', 'JC3lyq_ayYE'
  ),
  (
    'k11-8', 20, 11, 8, 'Pos 20', 'Fase F1',
    'Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional',
    ARRAY['Bentuk Kerja Sama (Bilateral, Regional, Multilateral)', 'Teori Keunggulan Mutlak (Adam Smith) & Komparatif (David Ricardo)', 'Kebijakan Perdagangan (Tarif, Kuota, Dumping, Subsidi)'],
    'Bentuk Kerja Sama (Bilateral, Regional, Multilateral), Teori Keunggulan Mutlak (Adam Smith) & Komparatif (David Ricardo), Kebijakan Perdagangan (Tarif, Kuota, Dumping, Subsidi)',
    'PERDAGANGAN INTERNASIONAL | MATERI EKONOMI SMA', 'Edcent', '26:06', 'https://www.youtube.com/watch?v=Y5CATMbHApU', 'Y5CATMbHApU',
    'Kerjasama Ekonomi Internasional (Part 1) | Ekonomi Kelas XI', 'Eduraya Teknologi', '03:40', 'https://www.youtube.com/watch?v=epShAA3-YeY', 'epShAA3-YeY'
  ),
  (
    'k11-9', 21, 11, 9, 'Pos 21 (Puncak Fase F1)', 'Fase F1',
    'Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa',
    ARRAY['Komponen Neraca Pembayaran (Transaksi Berjalan, Modal, Finansial)', 'Sistem Kurs Valuta Asing (Tetap, Mengambang Bebas, Mengambang Terkendali)', 'Perhitungan Kurs Jual & Kurs Beli, serta Fungsi Devisa'],
    'Komponen Neraca Pembayaran (Transaksi Berjalan, Modal, Finansial), Sistem Kurs Valuta Asing (Tetap, Mengambang Bebas, Mengambang Terkendali), Perhitungan Kurs Jual & Kurs Beli, Fungsi Devisa',
    'VALUTA ASING DAN DEVISA | MATERI EKONOMI SMA', 'Edcent', '21:32', 'https://www.youtube.com/watch?v=phaD6317SWw', 'phaD6317SWw',
    'Kupas Tuntas Pembayaran Internasional: Valuta Asing, Sistem Kurs, dan Neraca Pembayaran!', 'Ruang Edukatif', '07:37', 'https://www.youtube.com/watch?v=17dGGvZNIFI', '17dGGvZNIFI'
  ),

  -- KELAS 12 (FASE F2: POS 22 – PUNCAK 27)
  (
    'k12-1', 22, 12, 1, 'Pos 22', 'Fase F2',
    'Bab 1: Akuntansi sebagai Sistem Informasi & Persamaan Dasar Akuntansi',
    ARRAY['Pengertian & Pemakai Informasi Akuntansi (Internal & Eksternal)', 'Prinsip Dasar & Bidang Akuntansi', 'Klasifikasi & Saldo Normal Akun', 'Analisis Transaksi ke Persamaan Dasar Akuntansi (Harta = Utang + Modal)'],
    'Pengertian, Pemakai Informasi Akuntansi (Internal & Eksternal), Prinsip Dasar & Bidang Akuntansi, Klasifikasi & Saldo Normal Akun, serta Analisis Transaksi ke Persamaan Dasar Akuntansi (Harta = Utang + Modal)',
    'AKUNTANSI SEBAGAI SISTEM INFORMASI DAN PERSAMAAN DASAR AKUNTANSI', 'Biper Pusat', '25:21', 'https://www.youtube.com/watch?v=Ub8sE6cmGKs', 'Ub8sE6cmGKs',
    'PERSAMAAN DASAR AKUNTANSI - Studi kasus Penjahit Safitri', 'dewi noor sani', '09:44', 'https://www.youtube.com/watch?v=_s6QryxaPdQ', '_s6QryxaPdQ'
  ),
  (
    'k12-2', 23, 12, 2, 'Pos 23', 'Fase F2',
    'Bab 2: Siklus Akuntansi Perusahaan Jasa (Tahap Pencatatan & Pengikhtisaran)',
    ARRAY['Analisis Bukti Transaksi & Mekanisme Debit-Kredit', 'Pencatatan Jurnal Umum', 'Posting ke Buku Besar (4 Kolom & T-Account)', 'Penyusunan Neraca Saldo'],
    'Analisis Bukti Transaksi, Mekanisme Debit-Kredit, Pencatatan Jurnal Umum, Posting ke Buku Besar (4 Kolom & T-Account), serta Penyusunan Neraca Saldo',
    'JURNAL UMUM, BUKU BESAR, NERACA SALDO, JURNAL PENYESUAIAN, KERTAS KERJA DAN LAPORAN KEUANGAN', 'dewi noor sani', '39:26', 'https://www.youtube.com/watch?v=hD9jHl9bY4w', 'hD9jHl9bY4w',
    'Siklus Akuntansi Perusahaan Jasa Lengkap', 'ekopedia', '1:03:35', 'https://www.youtube.com/watch?v=RSbaJGd70QA', 'RSbaJGd70QA'
  ),
  (
    'k12-3', 24, 12, 3, 'Pos 24', 'Fase F2',
    'Bab 3: Siklus Akuntansi Perusahaan Jasa (Penyesuaian, Laporan Keuangan & Penutupan)',
    ARRAY['Jurnal Penyesuaian (Beban/Pendapatan Dibayar di Muka, Akrual, Penyusutan, Perlengkapan)', 'Kertas Kerja (Worksheet 10 Kolom)', 'Laporan Keuangan (Laba Rugi, Perubahan Modal, Neraca)', 'Jurnal Penutup & Jurnal Pembalik'],
    'Jurnal Penyesuaian (Beban/Pendapatan Dibayar di Muka, Akrual, Penyusutan, Perlengkapan), Kertas Kerja (Worksheet 10 Kolom), Laporan Laba Rugi, Perubahan Modal, Neraca, Jurnal Penutup & Pembalik',
    'SIKLUS AKUNTANSI PERUSAHAAN JASA - DARI JURNAL UMUM SAMPAI JURNAL PEMBALIK', 'dewi noor sani', '1:15:55', 'https://www.youtube.com/watch?v=CX57HM76WMc', 'CX57HM76WMc',
    'Latihan Soal Pembuatan Jurnal Penyesuaian Perusahaan Jasa', 'Akuntansi Pendidik', '24:06', 'https://www.youtube.com/watch?v=5mPr1vaTWVo', '5mPr1vaTWVo'
  ),
  (
    'k12-4', 25, 12, 4, 'Pos 25', 'Fase F2',
    'Bab 4: Siklus Akuntansi Perusahaan Dagang (Jurnal Khusus & Buku Besar Pembantu)',
    ARRAY['Karakteristik Perusahaan Dagang', 'Syarat Pembayaran (2/10, n/30) & Penyerahan Barang (FOB Shipping Point & Destination)', '5 Jurnal Khusus (Pembelian, Penjualan, Penerimaan Kas, Pengeluaran Kas, Umum)', 'Buku Besar Pembantu (Utang & Piutang)'],
    'Karakteristik Perusahaan Dagang, Syarat Pembayaran (2/10, n/30) & Penyerahan Barang (FOB Shipping Point & Destination), 5 Jurnal Khusus (Pembelian, Penjualan, Penerimaan Kas, Pengeluaran Kas, Umum) & Buku Besar Pembantu',
    'Siklus Akuntansi Perusahaan Dagang - Part 1', 'dewi noor sani', '1:20:24', 'https://www.youtube.com/watch?v=Oq6UY4q6x2U', 'Oq6UY4q6x2U',
    'Cara Membuat Jurnal Khusus Perusahaan Dagang Step By Step', 'Akuntansi Pendidik', '1:17:03', 'https://www.youtube.com/watch?v=xEDV8ZVTWIs', 'xEDV8ZVTWIs'
  ),
  (
    'k12-5', 26, 12, 5, 'Pos 26', 'Fase F2',
    'Bab 5: Siklus Akuntansi Perusahaan Dagang (HPP, Penyesuaian, Laporan Keuangan & Penutup)',
    ARRAY['Perhitungan Harga Pokok Penjualan (HPP)', 'Jurnal Penyesuaian Persediaan (Metode Ikhtisar Laba Rugi & Metode HPP)', 'Kertas Kerja Dagang & Laporan Keuangan', 'Jurnal Penutup, Neraca Saldo Setelah Penutupan & Jurnal Pembalik'],
    'Perhitungan Harga Pokok Penjualan (HPP), Jurnal Penyesuaian Persediaan (Metode Ikhtisar Laba Rugi & Metode HPP), Kertas Kerja Dagang, Laporan Keuangan, Jurnal Penutup, Neraca Saldo Setelah Penutupan & Jurnal Pembalik',
    'Menghitung HPP - Harga Pokok Penjualan', 'dewi noor sani', '12:15', 'https://www.youtube.com/watch?v=okgyt5WSit4', 'okgyt5WSit4',
    'Cara Membuat Jurnal Penyesuaian Perusahaan Dagang Metode Ikhtisar laba rugi', 'Akuntansi Pendidik', '21:47', 'https://www.youtube.com/watch?v=TIUO06OvA3g', 'TIUO06OvA3g'
  ),
  (
    'k12-6', 27, 12, 6, 'Puncak 27 (Puncak Fase F2)', 'Fase F2',
    'Bab 6: Ekonomi Digital, Fintech & Literasi Keuangan (Kurikulum Merdeka)',
    ARRAY['Transformasi Ekonomi Digital & E-Commerce', 'Financial Technology (Fintech Peer-to-Peer Lending, Payment Gateway, Crowdfunding)', 'Keamanan Transaksi Digital', 'Perencanaan & Literasi Keuangan'],
    'Transformasi Ekonomi Digital, E-Commerce, Financial Technology (Fintech Peer-to-Peer Lending, Payment Gateway, Crowdfunding), Keamanan Transaksi Digital, serta Perencanaan & Literasi Keuangan',
    'Ekonomi Digital | Fintech | Ekonomi SMA', 'kejarcita', '08:16', 'https://www.youtube.com/watch?v=HIVWlZAHJvY', 'HIVWlZAHJvY',
    'EKONOMI KELAS 12 | EKONOMI DIGITAL | RINGKAS DAN MUDAH DIPAHAMI', 'Kelas Aaranna', '22:38', 'https://www.youtube.com/watch?v=wqXitRwOxJU', 'wqXitRwOxJU'
  )
on conflict (id) do update set
  chapter_order = excluded.chapter_order,
  grade_level = excluded.grade_level,
  chapter_number = excluded.chapter_number,
  pos_label = excluded.pos_label,
  phase = excluded.phase,
  title = excluded.title,
  subtopics = excluded.subtopics,
  subtopics_text = excluded.subtopics_text,
  primary_video_title = excluded.primary_video_title,
  primary_video_channel = excluded.primary_video_channel,
  primary_video_duration = excluded.primary_video_duration,
  primary_video_url = excluded.primary_video_url,
  primary_youtube_id = excluded.primary_youtube_id,
  secondary_video_title = excluded.secondary_video_title,
  secondary_video_channel = excluded.secondary_video_channel,
  secondary_video_duration = excluded.secondary_video_duration,
  secondary_video_url = excluded.secondary_video_url,
  secondary_youtube_id = excluded.secondary_youtube_id,
  updated_at = now();

-- 6. SEEDING OTOMATIS 54 VIDEO YOUTUBE (27 PRIMARY + 27 SECONDARY) KE public.learning_videos
insert into public.learning_videos (
  id, chapter_id, chapter_order, grade_level, chapter_number,
  video_role, video_title, video_channel, video_duration, video_url, youtube_id, embed_url
)
select
  c.id || '-primary' as id,
  c.id as chapter_id,
  c.chapter_order,
  c.grade_level,
  c.chapter_number,
  'primary' as video_role,
  c.primary_video_title,
  c.primary_video_channel,
  c.primary_video_duration,
  c.primary_video_url,
  c.primary_youtube_id,
  'https://www.youtube.com/embed/' || c.primary_youtube_id as embed_url
from public.curriculum_chapters c
union all
select
  c.id || '-secondary' as id,
  c.id as chapter_id,
  c.chapter_order,
  c.grade_level,
  c.chapter_number,
  'secondary' as video_role,
  c.secondary_video_title,
  c.secondary_video_channel,
  c.secondary_video_duration,
  c.secondary_video_url,
  c.secondary_youtube_id,
  'https://www.youtube.com/embed/' || c.secondary_youtube_id as embed_url
from public.curriculum_chapters c
on conflict (id) do update set
  chapter_id = excluded.chapter_id,
  chapter_order = excluded.chapter_order,
  grade_level = excluded.grade_level,
  chapter_number = excluded.chapter_number,
  video_role = excluded.video_role,
  video_title = excluded.video_title,
  video_channel = excluded.video_channel,
  video_duration = excluded.video_duration,
  video_url = excluded.video_url,
  youtube_id = excluded.youtube_id,
  embed_url = excluded.embed_url,
  updated_at = now();
