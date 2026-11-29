-- ============================================================================
-- EkoPuncak — Initial Seed Data (database/seed.sql)
-- Jalankan setelah database/schema.sql di Supabase SQL Editor
-- ============================================================================

-- 1. SEED PROFIL PENDAKI NASIONAL (LIGA ZAMRUD EKONOMI SMA)
insert into public.profiles (
  id, email, username, full_name, school, grade, avatar_initials, motto,
  xp, level, streak, hearts, daily_target, passing_target
) values
  ('demo-salsa-001', 'salsabila@sman8jkt.sch.id', 'salsa.eko', 'Salsabila Zahra', 'SMAN 8 Jakarta', 12, 'SZ', 'Akuntansi seimbang, masa depan gemilang!', 5640, 12, 19, 5, 300, 85),
  ('demo-dimas-002', 'dimas.aditya@sman3bdg.sch.id', 'dimas.makro', 'Dimas Aditya', 'SMAN 3 Bandung', 11, 'DA', 'Kuasai kebijakan moneter & fiskal!', 5210, 11, 15, 5, 300, 80),
  ('demo-raka-001', 'raka.pratama@ekopuncak.id', 'raka.puncak', 'Raka Pratama', 'SMAN 3 Yogyakarta', 11, 'RP', 'Taklukkan kurva, raih puncak ekonomi!', 4820, 10, 12, 5, 200, 80),
  ('demo-nadia-003', 'nadia.putri@sman5sby.sch.id', 'nadia.mikro', 'Nadia Putri', 'SMAN 5 Surabaya', 10, 'NP', 'Elastisitas & keseimbangan pasar itu mudah!', 4590, 10, 14, 5, 200, 80),
  ('demo-fajar-004', 'fajar.nugroho@sman1smg.sch.id', 'fajar.osn', 'Fajar Nugroho', 'SMAN 1 Semarang', 12, 'FN', 'Target Medali Emas OSN Ekonomi!', 4310, 9, 10, 5, 500, 90),
  ('demo-keisya-005', 'keisya.aurelia@sman1mdn.sch.id', 'keisya.akt', 'Keisya Aurelia', 'SMAN 1 Medan', 12, 'KA', 'Harta = Utang + Modal selalu seimbang!', 3980, 8, 9, 5, 200, 80),
  ('demo-bagas-006', 'bagas.setiawan@sman1dps.sch.id', 'bagas.dps', 'Bagas Setiawan', 'SMAN 1 Denpasar', 10, 'BS', 'Semangat mendaki Gunung Ekuilibrium!', 3640, 8, 7, 5, 200, 75),
  ('demo-tiara-007', 'tiara.maharani@sman2mlg.sch.id', 'tiara.mlg', 'Tiara Maharani', 'SMAN 2 Malang', 11, 'TM', 'Belajar APBN & Perpajakan setiap hari!', 3390, 7, 6, 5, 200, 80)
on conflict (id) do update set
  xp = excluded.xp,
  level = excluded.level,
  streak = excluded.streak,
  updated_at = now();

-- 2. SEED PROGRESS GUNUNG & REKOR SPEEDRUN
insert into public.mountain_progress (
  user_id, trail_id, current_pos, best_pos, summit_reached, best_time_sec, attempts
) values
  ('demo-salsa-001', 'mikro', 5, 5, true, 242, 6),
  ('demo-salsa-001', 'makro', 5, 5, true, 265, 7),
  ('demo-salsa-001', 'akuntansi', 5, 5, true, 251, 6),
  ('demo-dimas-002', 'mikro', 5, 5, true, 258, 6),
  ('demo-dimas-002', 'makro', 5, 5, true, 249, 5),
  ('demo-raka-001', 'mikro', 2, 5, true, 278, 3),
  ('demo-raka-001', 'makro', 2, 2, false, null, 3),
  ('demo-raka-001', 'akuntansi', 1, 1, false, null, 1),
  ('demo-nadia-003', 'mikro', 5, 5, true, 269, 6)
on conflict (user_id, trail_id) do update set
  current_pos = excluded.current_pos,
  best_pos = excluded.best_pos,
  summit_reached = excluded.summit_reached,
  best_time_sec = excluded.best_time_sec,
  updated_at = now();

-- 3. SEED STUDY ROOM KOLABORATIF
insert into public.study_rooms (
  room_code, room_name, topic, grade, host_name, member_count, max_members, is_active
) values
  ('EKO-XII7', 'Pejuang UTBK & Akuntansi XII-7', 'Persamaan Dasar Akuntansi (H = U + M) & HPP Dagang', 12, 'Salsabila Zahra', 6, 12, true),
  ('AKT-2026', 'Klinik Jurnal Umum & Neraca Saldo', 'Siklus Akuntansi Perusahaan Jasa & Dagang', 12, 'Keisya Aurelia', 5, 10, true),
  ('OSN-EKO1', 'Tim Olimpiade Makro & Moneter', 'Pendapatan Nasional (PDB), Inflasi & BI-Rate', 11, 'Dimas Aditya', 7, 12, true),
  ('MIKRO-10', 'Bedah Kurva Permintaan & Elastisitas', 'Pergeseran Kurva S-D & Hitungan Elastisitas Harga', 10, 'Nadia Putri', 4, 10, true)
on conflict (room_code) do update set
  room_name = excluded.room_name,
  topic = excluded.topic,
  member_count = excluded.member_count,
  is_active = excluded.is_active;
