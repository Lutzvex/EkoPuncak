-- ============================================================================
-- EkoPuncak — Portal Guru (Teacher Portal) Schema, RLS & RPC Migration
-- File: supabase_teacher_portal.sql
-- 100% Idempotent (Aman dijalankan ulang berkali-kali di Supabase SQL Editor)
--
-- Mencakup:
--   1. Pembaruan kolom peran & profil guru pada public.profiles
--      (role, nuptk, nip, school_name, subject_focus, teacher_avatar_bg, avatar_url)
--   2. Tabel baru Portal Guru:
--      - public.classes
--      - public.class_members
--      - public.teacher_assignments
--      - public.assignment_submissions
--      - public.class_announcements
--   3. Storage bucket `avatars` (max 2MB) & `class-materials` (PDF/LKS max 10MB)
--   4. RLS ketat (guru hanya bisa membaca siswa yang terdaftar di kelasnya)
--   5. RPC aman:
--      - public.join_class_by_code(p_code text)
--      - public.lookup_teacher_email_by_nuptk(p_nuptk text)
--      - public.check_nuptk_available(p_nuptk text)
--      - public.get_teacher_class_roster_progress(p_class_id uuid)
-- ============================================================================

-- Pastikan ekstensi UUID tersedia
create extension if not exists pgcrypto;

-- ============================================================================
-- 1. PERBARUI TABEL public.profiles (Selaras Skema Asli: id, email, full_name,
--    school, grade, xp_total — TANPA kolom ganda school_name!)
-- ============================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text default '',
  full_name   text default '',
  school      text default '',
  grade       integer default 11,
  xp_total    bigint default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.profiles
  add column if not exists role text not null default 'student',
  add column if not exists nuptk text,
  add column if not exists nip text,
  add column if not exists teacher_asn_type text,
  add column if not exists verification_status text not null default 'pending',
  add column if not exists verification_method text,
  add column if not exists subject_focus text default 'Ekonomi SMA',
  add column if not exists teacher_avatar_bg text default 'blue',
  add column if not exists avatar_url text default '',
  add column if not exists avatar_config jsonb default '{}'::jsonb,
  add column if not exists xp_today bigint default 0,
  add column if not exists streak_days integer default 0,
  add column if not exists active_dates jsonb default '[]'::jsonb,
  add column if not exists preferences jsonb default '{}'::jsonb;

-- Jika kolom legacy `school_name` kebetulan sudah ada dari migrasi lama,
-- salin nilainya ke kolom asli `school` (tanpa menghapus kolom lama).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'school_name'
  ) then
    execute $sql$
      update public.profiles
      set school = trim(school_name)
      where coalesce(trim(school), '') = ''
        and coalesce(trim(school_name), '') <> ''
    $sql$;
  end if;
end $$;

-- Pastikan default nip & nuptk adalah NULL (bukan string kosong '') agar constraint UNIQUE aman
alter table public.profiles
  alter column nuptk drop default,
  alter column nip drop default;

-- Normalisasi data eksisting sebelum memasang constraint
update public.profiles
set role = 'student'
where role is null or role not in ('student', 'teacher');

update public.profiles
set teacher_avatar_bg = 'blue'
where teacher_avatar_bg is null or teacher_avatar_bg not in ('blue', 'red');

update public.profiles
set verification_status = 'pending'
where verification_status is null or verification_status not in ('verified', 'pending');

update public.profiles
set verification_method = null
where verification_method is not null and verification_method not in ('belajar_id', 'school_code', 'manual_admin');

update public.profiles
set teacher_asn_type = null
where teacher_asn_type is not null and teacher_asn_type not in ('PNS', 'PPPK', 'Non-ASN');

-- Ubah string kosong / karakter non-angka pada nuptk & nip menjadi NULL atau angka bersih
update public.profiles
set nuptk = null
where nuptk is not null and regexp_replace(nuptk, '\D', '', 'g') !~ '^[0-9]{16}$';

update public.profiles
set nuptk = regexp_replace(nuptk, '\D', '', 'g')
where nuptk is not null and nuptk ~ '[^0-9]';

update public.profiles
set nip = null
where nip is not null and regexp_replace(nip, '\D', '', 'g') !~ '^[0-9]{18}$';

update public.profiles
set nip = regexp_replace(nip, '\D', '', 'g')
where nip is not null and nip ~ '[^0-9]';

-- Pastikan constraint role, teacher_avatar_bg, keunikan NUPTK (16 digit) & NIP (18 digit) idempotent
do $$
begin
  -- Lepas constraint ketat lama jika sempat terpasang agar backfill & trigger auth.users tidak pernah terblokir
  alter table public.profiles drop constraint if exists profiles_teacher_identity_required;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('student', 'teacher'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_teacher_avatar_bg_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_teacher_avatar_bg_check check (teacher_avatar_bg in ('blue', 'red'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_nuptk_format_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_nuptk_format_check check (nuptk is null or nuptk ~ '^[0-9]{16}$');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_nuptk_unique' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_nuptk_unique unique (nuptk);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_nip_format_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_nip_format_check check (nip is null or nip ~ '^[0-9]{18}$');
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_nip_unique' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_nip_unique unique (nip);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_verification_status_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_verification_status_check check (verification_status in ('verified', 'pending'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_verification_method_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_verification_method_check
      check (verification_method is null or verification_method in ('belajar_id', 'school_code', 'manual_admin'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_teacher_asn_type_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_teacher_asn_type_check
      check (teacher_asn_type is null or teacher_asn_type in ('PNS', 'PPPK', 'Non-ASN'));
  end if;
end $$;

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_nuptk on public.profiles (nuptk) where nuptk is not null;
create index if not exists idx_profiles_nip on public.profiles (nip) where nip is not null;
create index if not exists idx_profiles_verification_status on public.profiles (verification_status) where role = 'teacher';
drop index if exists public.idx_profiles_school_lower;
create index if not exists idx_profiles_school_lower on public.profiles (lower(trim(coalesce(school, ''))));

-- ============================================================================
-- 1B. TRIGGER OTOMATIS `on_auth_user_created` -> SINKRON KE public.profiles
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_email text := lower(trim(coalesce(new.email, '')));
  v_full_name text := coalesce(
    nullif(trim(coalesce(v_meta->>'full_name', '')), ''),
    nullif(trim(coalesce(v_meta->>'name', '')), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Pengguna EkoPuncak'
  );
  v_school text := coalesce(
    nullif(trim(coalesce(v_meta->>'school', '')), ''),
    nullif(trim(coalesce(v_meta->>'school_name', '')), ''),
    ''
  );
  v_role text := case
    when lower(trim(coalesce(v_meta->>'role', ''))) = 'teacher' then 'teacher'
    else 'student'
  end;
  v_grade_raw text := coalesce(nullif(trim(coalesce(v_meta->>'grade', '')), ''), nullif(trim(coalesce(v_meta->>'grade_level', '')), ''), '11');
  v_grade int := case
    when v_grade_raw ~ '^(10|11|12)$' then v_grade_raw::int
    else 11
  end;
  v_nuptk_digits text := nullif(regexp_replace(coalesce(v_meta->>'nuptk', ''), '\D', '', 'g'), '');
  v_nuptk text := case when v_nuptk_digits ~ '^[0-9]{16}$' then v_nuptk_digits else null end;
  v_nip_digits text := nullif(regexp_replace(coalesce(v_meta->>'nip', ''), '\D', '', 'g'), '');
  v_nip text := case when v_nip_digits ~ '^[0-9]{18}$' then v_nip_digits else null end;
  v_asn_raw text := nullif(trim(coalesce(v_meta->>'teacher_asn_type', '')), '');
  v_asn text := case when v_asn_raw in ('PNS', 'PPPK', 'Non-ASN') then v_asn_raw else null end;
  v_ver_status text := case
    when lower(trim(coalesce(v_meta->>'verification_status', ''))) = 'verified' then 'verified'
    else 'pending'
  end;
  v_ver_method_raw text := nullif(trim(coalesce(v_meta->>'verification_method', '')), '');
  v_ver_method text := case
    when v_ver_method_raw in ('belajar_id', 'school_code', 'manual_admin') then v_ver_method_raw
    else null
  end;
  v_subject text := coalesce(nullif(trim(coalesce(v_meta->>'subject_focus', '')), ''), 'Ekonomi SMA');
  v_avatar_url text := coalesce(nullif(trim(coalesce(v_meta->>'avatar_url', '')), ''), '');
  v_avatar_cfg jsonb := case
    when jsonb_typeof(v_meta->'avatar_config') = 'object' then v_meta->'avatar_config'
    else '{}'::jsonb
  end;
begin
  begin
    insert into public.profiles (
      id, email, full_name, school, grade, xp_total,
      role, nip, nuptk, teacher_asn_type,
      verification_status, verification_method, subject_focus,
      avatar_url, avatar_config, created_at, updated_at
    )
    values (
      new.id, v_email, v_full_name, v_school, v_grade, 0,
      v_role, v_nip, v_nuptk, v_asn,
      v_ver_status, v_ver_method, v_subject,
      v_avatar_url, v_avatar_cfg, coalesce(new.created_at, now()), now()
    )
    on conflict (id) do update set
      email = coalesce(nullif(excluded.email, ''), public.profiles.email),
      full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
      school = coalesce(nullif(excluded.school, ''), public.profiles.school),
      grade = coalesce(excluded.grade, public.profiles.grade, 11),
      role = coalesce(nullif(excluded.role, ''), public.profiles.role, 'student'),
      nip = coalesce(excluded.nip, public.profiles.nip),
      nuptk = coalesce(excluded.nuptk, public.profiles.nuptk),
      teacher_asn_type = coalesce(excluded.teacher_asn_type, public.profiles.teacher_asn_type),
      verification_status = coalesce(nullif(excluded.verification_status, ''), public.profiles.verification_status, 'pending'),
      verification_method = coalesce(excluded.verification_method, public.profiles.verification_method),
      subject_focus = coalesce(nullif(excluded.subject_focus, ''), public.profiles.subject_focus),
      avatar_url = coalesce(nullif(excluded.avatar_url, ''), public.profiles.avatar_url),
      avatar_config = case
        when excluded.avatar_config is not null and excluded.avatar_config <> '{}'::jsonb then excluded.avatar_config
        else public.profiles.avatar_config
      end,
      updated_at = now();
  exception when unique_violation then
    -- Jangan pernah menggagalkan pendaftaran auth.users jika terjadi bentrok nip/nuptk
    insert into public.profiles (
      id, email, full_name, school, grade, xp_total,
      role, teacher_asn_type, verification_status, verification_method,
      subject_focus, avatar_url, avatar_config, created_at, updated_at
    )
    values (
      new.id, v_email, v_full_name, v_school, v_grade, 0,
      v_role, v_asn, v_ver_status, v_ver_method,
      v_subject, v_avatar_url, v_avatar_cfg, coalesce(new.created_at, now()), now()
    )
    on conflict (id) do update set
      email = coalesce(nullif(excluded.email, ''), public.profiles.email),
      full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
      school = coalesce(nullif(excluded.school, ''), public.profiles.school),
      updated_at = now();
  end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. TABEL BARU PORTAL GURU
-- ============================================================================

-- 2A. Kelas & Rombel
create table if not exists public.classes (
  id             uuid primary key default gen_random_uuid(),
  teacher_id     text not null,
  name           text not null,
  grade          integer not null check (grade in (10, 11, 12)),
  join_code      text not null unique,
  academic_year  text not null default '2026/2027',
  is_archived    boolean not null default false,
  created_at     timestamptz not null default now()
);

create index if not exists idx_classes_teacher_id on public.classes (teacher_id, is_archived, created_at desc);
create index if not exists idx_classes_join_code_upper on public.classes (upper(join_code));

-- 2B. Anggota Kelas (Relasi Guru <-> Siswa)
create table if not exists public.class_members (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  student_id  text not null,
  joined_at   timestamptz not null default now(),
  unique (class_id, student_id)
);

create index if not exists idx_class_members_class_id on public.class_members (class_id);
create index if not exists idx_class_members_student_id on public.class_members (student_id);

-- 2C. Tugas & Ujian Kuis Guru
create table if not exists public.teacher_assignments (
  id                uuid primary key default gen_random_uuid(),
  class_id          uuid not null references public.classes(id) on delete cascade,
  teacher_id        text not null,
  title             text not null,
  description       text not null default '',
  assignment_type   text not null default 'quiz_hots' check (assignment_type in ('quiz_hots', 'custom_quiz', 'pdf_reading')),
  question_ids      jsonb not null default '[]'::jsonb,
  custom_questions  jsonb not null default '[]'::jsonb,
  due_at            timestamptz,
  duration_minutes  integer not null default 45,
  kktp_score        integer not null default 80 check (kktp_score between 0 and 100),
  is_published      boolean not null default true,
  created_at        timestamptz not null default now()
);

create index if not exists idx_teacher_assignments_class on public.teacher_assignments (class_id, is_published, created_at desc);
create index if not exists idx_teacher_assignments_teacher on public.teacher_assignments (teacher_id, created_at desc);

-- 2D. Pengumpulan & Nilai Tugas Siswa
create table if not exists public.assignment_submissions (
  id               uuid primary key default gen_random_uuid(),
  assignment_id    uuid not null references public.teacher_assignments(id) on delete cascade,
  student_id       text not null,
  score            numeric(5, 2) not null default 0,
  correct_count    integer not null default 0,
  total_questions  integer not null default 0,
  answers          jsonb not null default '{}'::jsonb,
  submitted_at     timestamptz not null default now(),
  unique (assignment_id, student_id)
);

create index if not exists idx_assignment_submissions_assignment on public.assignment_submissions (assignment_id, submitted_at desc);
create index if not exists idx_assignment_submissions_student on public.assignment_submissions (student_id, submitted_at desc);

-- 2E. Pengumuman & Materi Tambahan Kelas
create table if not exists public.class_announcements (
  id               uuid primary key default gen_random_uuid(),
  class_id         uuid not null references public.classes(id) on delete cascade,
  teacher_id       text not null,
  title            text not null,
  body             text not null default '',
  attachment_url   text not null default '',
  attachment_name  text not null default '',
  created_at       timestamptz not null default now()
);

create index if not exists idx_class_announcements_class on public.class_announcements (class_id, created_at desc);

-- ============================================================================
-- 3. HELPER KEAMANAN RLS (SECURITY DEFINER — Anti Infinite Recursion)
-- ============================================================================
create or replace function public.is_teacher_of_class(p_user_id text, p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.classes c
    where c.id = p_class_id
      and c.teacher_id = p_user_id
  );
$$;

create or replace function public.is_member_of_class(p_user_id text, p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.class_members cm
    where cm.class_id = p_class_id
      and cm.student_id = p_user_id
  );
$$;

create or replace function public.is_teacher_of_student(p_teacher_id text, p_student_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.classes c
    join public.class_members cm on cm.class_id = c.id
    where c.teacher_id = p_teacher_id
      and cm.student_id = p_student_id
  );
$$;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) KETAT PORTAL GURU
-- ============================================================================
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.teacher_assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.class_announcements enable row level security;

-- 4A. Policies: public.classes
drop policy if exists "classes_select_teacher_or_member" on public.classes;
create policy "classes_select_teacher_or_member"
  on public.classes for select
  using (
    auth.uid()::text = teacher_id
    or public.is_member_of_class(auth.uid()::text, id)
  );

drop policy if exists "classes_insert_teacher_only" on public.classes;
create policy "classes_insert_teacher_only"
  on public.classes for insert
  with check (
    auth.uid()::text = teacher_id
    and exists (
      select 1 from public.profiles p
      where p.id::text = auth.uid()::text and p.role = 'teacher'
    )
  );

drop policy if exists "classes_update_teacher_only" on public.classes;
create policy "classes_update_teacher_only"
  on public.classes for update
  using (auth.uid()::text = teacher_id)
  with check (auth.uid()::text = teacher_id);

drop policy if exists "classes_delete_teacher_only" on public.classes;
create policy "classes_delete_teacher_only"
  on public.classes for delete
  using (auth.uid()::text = teacher_id);

-- 4B. Policies: public.class_members
drop policy if exists "class_members_select_scoped" on public.class_members;
create policy "class_members_select_scoped"
  on public.class_members for select
  using (
    auth.uid()::text = student_id
    or public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_members_insert_student_self" on public.class_members;
create policy "class_members_insert_student_self"
  on public.class_members for insert
  with check (auth.uid()::text = student_id);

drop policy if exists "class_members_delete_teacher_or_self" on public.class_members;
create policy "class_members_delete_teacher_or_self"
  on public.class_members for delete
  using (
    auth.uid()::text = student_id
    or public.is_teacher_of_class(auth.uid()::text, class_id)
  );

-- 4C. Policies: public.teacher_assignments
drop policy if exists "teacher_assignments_select_scoped" on public.teacher_assignments;
create policy "teacher_assignments_select_scoped"
  on public.teacher_assignments for select
  using (
    auth.uid()::text = teacher_id
    or (is_published = true and public.is_member_of_class(auth.uid()::text, class_id))
  );

drop policy if exists "teacher_assignments_insert_teacher" on public.teacher_assignments;
create policy "teacher_assignments_insert_teacher"
  on public.teacher_assignments for insert
  with check (
    auth.uid()::text = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "teacher_assignments_update_teacher" on public.teacher_assignments;
create policy "teacher_assignments_update_teacher"
  on public.teacher_assignments for update
  using (auth.uid()::text = teacher_id)
  with check (auth.uid()::text = teacher_id);

drop policy if exists "teacher_assignments_delete_teacher" on public.teacher_assignments;
create policy "teacher_assignments_delete_teacher"
  on public.teacher_assignments for delete
  using (auth.uid()::text = teacher_id);

-- 4D. Policies: public.assignment_submissions
drop policy if exists "assignment_submissions_select_scoped" on public.assignment_submissions;
create policy "assignment_submissions_select_scoped"
  on public.assignment_submissions for select
  using (
    auth.uid()::text = student_id
    or exists (
      select 1
      from public.teacher_assignments ta
      where ta.id = assignment_id
        and ta.teacher_id = auth.uid()::text
    )
  );

drop policy if exists "assignment_submissions_insert_student" on public.assignment_submissions;
create policy "assignment_submissions_insert_student"
  on public.assignment_submissions for insert
  with check (
    auth.uid()::text = student_id
    and exists (
      select 1
      from public.teacher_assignments ta
      where ta.id = assignment_id
        and ta.is_published = true
        and public.is_member_of_class(auth.uid()::text, ta.class_id)
    )
  );

drop policy if exists "assignment_submissions_update_student" on public.assignment_submissions;
create policy "assignment_submissions_update_student"
  on public.assignment_submissions for update
  using (auth.uid()::text = student_id)
  with check (auth.uid()::text = student_id);

-- 4E. Policies: public.class_announcements
drop policy if exists "class_announcements_select_scoped" on public.class_announcements;
create policy "class_announcements_select_scoped"
  on public.class_announcements for select
  using (
    auth.uid()::text = teacher_id
    or public.is_member_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_announcements_insert_teacher" on public.class_announcements;
create policy "class_announcements_insert_teacher"
  on public.class_announcements for insert
  with check (
    auth.uid()::text = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_announcements_update_teacher" on public.class_announcements;
create policy "class_announcements_update_teacher"
  on public.class_announcements for update
  using (auth.uid()::text = teacher_id)
  with check (auth.uid()::text = teacher_id);

drop policy if exists "class_announcements_delete_teacher" on public.class_announcements;
create policy "class_announcements_delete_teacher"
  on public.class_announcements for delete
  using (auth.uid()::text = teacher_id);

-- 4F. Perketat pembacaan public.user_sync_state agar Guru HANYA membaca siswa di kelasnya,
--     sementara Siswa tetap dapat membaca/menulis baris sinkronisasi miliknya sendiri tanpa terganggu.
do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'user_sync_state') then
    alter table public.user_sync_state enable row level security;

    drop policy if exists "user_sync_state_select_all" on public.user_sync_state;
    drop policy if exists "user_sync_state_select_own_or_teacher" on public.user_sync_state;
    create policy "user_sync_state_select_own_or_teacher"
      on public.user_sync_state for select
      using (
        auth.uid()::text = user_id
        or public.is_teacher_of_student(auth.uid()::text, user_id)
      );

    drop policy if exists "user_sync_state_insert_all" on public.user_sync_state;
    drop policy if exists "user_sync_state_insert_own" on public.user_sync_state;
    create policy "user_sync_state_insert_own"
      on public.user_sync_state for insert
      with check (auth.uid()::text = user_id);

    drop policy if exists "user_sync_state_update_all" on public.user_sync_state;
    drop policy if exists "user_sync_state_update_own" on public.user_sync_state;
    create policy "user_sync_state_update_own"
      on public.user_sync_state for update
      using (auth.uid()::text = user_id)
      with check (auth.uid()::text = user_id);
  end if;

  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'profiles') then
    alter table public.profiles enable row level security;

    drop policy if exists "profiles_teacher_read_class_students" on public.profiles;
    drop policy if exists "profiles_select_authenticated" on public.profiles;
    create policy "profiles_select_authenticated"
      on public.profiles for select
      to authenticated
      using (true);

    drop policy if exists "profiles_insert_own" on public.profiles;
    create policy "profiles_insert_own"
      on public.profiles for insert
      to authenticated
      with check (auth.uid() = id);

    drop policy if exists "profiles_update_own" on public.profiles;
    create policy "profiles_update_own"
      on public.profiles for update
      to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);

    drop policy if exists "profiles_delete_own" on public.profiles;
    create policy "profiles_delete_own"
      on public.profiles for delete
      to authenticated
      using (auth.uid() = id);
  end if;
exception when others then
  raise notice 'RLS profiles/user_sync_state notice: %', sqlerrm;
end $$;

-- ============================================================================
-- 5. FUNGSI RPC AMAN PORTAL GURU & GABUNG KELAS SISWA
-- ============================================================================

-- 5A. Siswa bergabung ke kelas memakai kode 6 karakter secara aman
create or replace function public.join_class_by_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_clean text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_class record;
  v_teacher record;
begin
  if v_uid is null or v_uid = '' then
    return jsonb_build_object('ok', false, 'error', 'Silakan masuk ke akun EkoPuncak terlebih dahulu.');
  end if;

  if length(v_clean) <> 6 then
    return jsonb_build_object('ok', false, 'error', 'Kode kelas harus terdiri dari tepat 6 karakter huruf/angka.');
  end if;

  select c.id, c.teacher_id, c.name, c.grade, c.join_code, c.academic_year, c.is_archived
    into v_class
  from public.classes c
  where upper(c.join_code) = v_clean
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Kode kelas tidak ditemukan. Periksa kembali kode 6 digit dari gurumu.');
  end if;

  if v_class.is_archived then
    return jsonb_build_object('ok', false, 'error', 'Kelas ini sudah diarsipkan oleh guru.');
  end if;

  if v_class.teacher_id = v_uid then
    return jsonb_build_object('ok', false, 'error', 'Anda adalah guru pemilik kelas ini.');
  end if;

  insert into public.class_members (class_id, student_id)
  values (v_class.id, v_uid)
  on conflict (class_id, student_id) do nothing;

  select p.full_name, coalesce(nullif(p.school, ''), 'SMA Indonesia') as school_label,
         coalesce(p.teacher_avatar_bg, 'blue') as teacher_avatar_bg,
         coalesce(p.avatar_url, '') as avatar_url,
         coalesce(p.nuptk, '') as nuptk
    into v_teacher
  from public.profiles p
  where p.id::text = v_class.teacher_id
  limit 1;

  return jsonb_build_object(
    'ok', true,
    'class_id', v_class.id,
    'class_name', v_class.name,
    'grade', v_class.grade,
    'join_code', v_class.join_code,
    'academic_year', v_class.academic_year,
    'teacher_id', v_class.teacher_id,
    'teacher_name', coalesce(v_teacher.full_name, 'Guru Ekonomi'),
    'teacher_school', coalesce(v_teacher.school_label, 'SMA Indonesia'),
    'teacher_avatar_bg', coalesce(v_teacher.teacher_avatar_bg, 'blue'),
    'teacher_avatar_url', coalesce(v_teacher.avatar_url, '')
  );
end;
$$;

grant execute on function public.join_class_by_code(text) to authenticated;

-- 5B. Lookup email guru berdasarkan NUPTK 16 digit untuk Login (Email ATAU NUPTK)
-- 5B. Lookup email guru berdasarkan NUPTK (16 digit) ATAU NIP / NI PPPK (18 digit)
create or replace function public.lookup_teacher_email_by_identity(p_identifier text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := regexp_replace(coalesce(p_identifier, ''), '\D', '', 'g');
  v_email text;
  v_matched_by text;
begin
  if length(v_clean) = 16 then
    select p.email
      into v_email
    from public.profiles p
    where p.nuptk = v_clean
      and p.role = 'teacher'
    limit 1;
    v_matched_by := 'nuptk';
  elsif length(v_clean) = 18 then
    select p.email
      into v_email
    from public.profiles p
    where p.nip = v_clean
      and p.role = 'teacher'
    limit 1;
    v_matched_by := 'nip';
  else
    return jsonb_build_object(
      'ok', false,
      'error', 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.'
    );
  end if;

  if v_email is null or v_email = '' then
    return jsonb_build_object(
      'ok', false,
      'error', case
        when v_matched_by = 'nip' then 'NIP / NI PPPK tidak ditemukan pada akun Portal Guru EkoPuncak.'
        else 'NUPTK tidak ditemukan pada akun Portal Guru EkoPuncak.'
      end
    );
  end if;

  return jsonb_build_object('ok', true, 'email', lower(trim(v_email)), 'matched_by', v_matched_by);
end;
$$;

grant execute on function public.lookup_teacher_email_by_identity(text) to anon, authenticated;

-- 5B-legacy. Kompatibilitas mundur lookup berdasarkan NUPTK 16 digit
create or replace function public.lookup_teacher_email_by_nuptk(p_nuptk text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  return public.lookup_teacher_email_by_identity(p_nuptk);
end;
$$;

grant execute on function public.lookup_teacher_email_by_nuptk(text) to anon, authenticated;

-- 5C. Cek ketersediaan NUPTK (16 digit) dan/atau NIP (18 digit) saat daftar atau edit profil guru
create or replace function public.check_teacher_identity_available(
  p_nuptk text default null,
  p_nip text default null,
  p_exclude_user_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nuptk text := nullif(regexp_replace(coalesce(p_nuptk, ''), '\D', '', 'g'), '');
  v_nip text := nullif(regexp_replace(coalesce(p_nip, ''), '\D', '', 'g'), '');
  v_excl text := nullif(trim(coalesce(p_exclude_user_id, '')), '');
begin
  if v_nuptk is not null then
    if length(v_nuptk) <> 16 then
      return jsonb_build_object('ok', false, 'available', false, 'field', 'nuptk', 'error', 'NUPTK harus tepat 16 digit angka.');
    end if;
    if exists (
      select 1 from public.profiles p
      where p.nuptk = v_nuptk
        and (v_excl is null or p.id::text <> v_excl)
    ) then
      return jsonb_build_object('ok', true, 'available', false, 'field', 'nuptk', 'error', 'NUPTK ini sudah terdaftar pada akun guru lain.');
    end if;
  end if;

  if v_nip is not null then
    if length(v_nip) <> 18 then
      return jsonb_build_object('ok', false, 'available', false, 'field', 'nip', 'error', 'NIP / NI PPPK harus tepat 18 digit angka.');
    end if;
    if exists (
      select 1 from public.profiles p
      where p.nip = v_nip
        and (v_excl is null or p.id::text <> v_excl)
    ) then
      return jsonb_build_object('ok', true, 'available', false, 'field', 'nip', 'error', 'NIP / NI PPPK ini sudah terdaftar pada akun guru lain.');
    end if;
  end if;

  return jsonb_build_object('ok', true, 'available', true);
end;
$$;

grant execute on function public.check_teacher_identity_available(text, text, text) to anon, authenticated;

-- 5C-legacy. Cek ketersediaan NUPTK 16 digit (kompatibilitas mundur)
create or replace function public.check_nuptk_available(p_nuptk text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := regexp_replace(coalesce(p_nuptk, ''), '\D', '', 'g');
begin
  if length(v_clean) <> 16 then
    return false;
  end if;
  return not exists (
    select 1 from public.profiles p where p.nuptk = v_clean
  );
end;
$$;

grant execute on function public.check_nuptk_available(text) to anon, authenticated;

-- 5D. Ambil daftar siswa beserta progres lengkap (profiles + user_sync_state) khusus guru pemilik kelas
create or replace function public.get_teacher_class_roster_progress(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_rows jsonb;
begin
  if v_uid is null or not public.is_teacher_of_class(v_uid, p_class_id) then
    return jsonb_build_object('ok', false, 'error', 'Akses ditolak. Hanya guru pemilik kelas yang dapat melihat progres siswa.');
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'student_id', cm.student_id,
        'joined_at', cm.joined_at,
        'full_name', coalesce(nullif(p.full_name, ''), nullif(u.full_name, ''), 'Siswa EkoPuncak'),
        'email', coalesce(p.email, u.email, ''),
        'school', coalesce(nullif(p.school, ''), nullif(u.school, ''), 'SMA Indonesia'),
        'grade', coalesce(u.grade, p.grade, 11),
        'xp', greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0)),
        'xp_total', greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0)),
        'xp_today', coalesce(u.xp_today, p.xp_today, 0),
        'streak', greatest(coalesce(u.streak_days, 0), coalesce(p.streak_days, 0)),
        'avatar_initials', coalesce(nullif(u.avatar_config->>'initials', ''), nullif(p.avatar_config->>'initials', ''), 'EP'),
        'avatar_url', coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), ''),
        'avatar_config', coalesce(u.avatar_config, p.avatar_config, '{}'::jsonb),
        'completed_videos', coalesce(u.completed_videos, '[]'::jsonb),
        'completed_pdfs', coalesce(u.completed_pdfs, '[]'::jsonb),
        'chapter_quiz_scores', coalesce(u.chapter_quiz_scores, '{}'::jsonb),
        'question_attempts', coalesce(u.question_attempts, '{}'::jsonb),
        'subchapter_results', coalesce(u.subchapter_results, '{}'::jsonb),
        'mountain_expedition_progress', coalesce(u.mountain_expedition_progress, u.study_state->'mountainExpeditionProgress', '{}'::jsonb),
        'updated_at', coalesce(u.updated_at, p.updated_at, cm.joined_at)
      )
      order by greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0)) desc, cm.joined_at asc
    ),
    '[]'::jsonb
  )
    into v_rows
  from public.class_members cm
  left join public.profiles p on p.id::text = cm.student_id
  left join public.user_sync_state u on u.user_id = cm.student_id
  where cm.class_id = p_class_id;

  return jsonb_build_object('ok', true, 'students', v_rows);
end;
$$;

grant execute on function public.get_teacher_class_roster_progress(uuid) to authenticated;

-- 5E. Pantau Progres Siswa Satu Sekolah (Otomatis Lintas Kelas 10, 11, dan 12)
--     SECURITY DEFINER dengan verifikasi ketat: pemanggil wajib role = 'teacher'
--     dan HANYA siswa dengan LOWER(TRIM(profiles.school)) sama yang dikembalikan.
create or replace function public.get_school_students_overview(p_grade int default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_role text;
  v_teacher_school text;
  v_rows jsonb;
  v_counts jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Sesi login tidak ditemukan.');
  end if;

  select
    p.role,
    trim(coalesce(p.school, ''))
    into v_role, v_teacher_school
  from public.profiles p
  where p.id::text = v_uid
  limit 1;

  if v_role is distinct from 'teacher' then
    return jsonb_build_object('ok', false, 'error', 'Akses ditolak. Fitur ini khusus untuk akun Portal Guru.');
  end if;

  if v_teacher_school is null or v_teacher_school = '' then
    return jsonb_build_object('ok', false, 'error', 'Nama sekolah pada profil guru belum diisi.');
  end if;

  -- Hitung ringkasan jumlah siswa per kelas 10 / 11 / 12 di sekolah yang sama
  with school_students as (
    select
      p.id::text as sid,
      coalesce(nullif(p.full_name, ''), nullif(u.full_name, ''), 'Siswa EkoPuncak') as full_name,
      coalesce(p.email, u.email, '') as email,
      coalesce(u.grade, p.grade, 11) as grade,
      trim(coalesce(nullif(p.school, ''), nullif(u.school, ''), v_teacher_school)) as school,
      coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), '') as avatar_url,
      coalesce(nullif(u.avatar_config->>'type', ''), nullif(p.avatar_config->>'type', ''),
        case when coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), '') <> '' then 'upload' else 'initial' end
      ) as avatar_type,
      coalesce(nullif(u.avatar_config->>'initials', ''), nullif(p.avatar_config->>'initials', ''), 'EP') as avatar_initials,
      coalesce(u.avatar_config, p.avatar_config, '{}'::jsonb) as avatar_config,
      greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0))::bigint as xp_total,
      greatest(coalesce(u.streak_days, 0), coalesce(p.streak_days, 0))::int as streak_days,
      coalesce(u.mountain_expedition_progress, u.study_state->'mountainExpeditionProgress', '{}'::jsonb) as mtn_prog,
      coalesce(u.question_attempts, '{}'::jsonb) as q_attempts,
      coalesce(u.chapter_quiz_scores, '{}'::jsonb) as ch_scores,
      coalesce(u.unlocked_badges, '[]'::jsonb) as badges_json,
      coalesce(u.updated_at, p.updated_at, p.created_at, now()) as last_active_at
    from public.profiles p
    left join public.user_sync_state u on u.user_id = p.id::text
    where p.role = 'student'
      and lower(trim(coalesce(nullif(p.school, ''), nullif(u.school, ''), ''))) = lower(trim(v_teacher_school))
  ),
  ranked as (
    select
      ss.*,
      row_number() over (order by ss.xp_total desc, ss.full_name asc) as school_rank,
      case
        when ss.xp_total >= 5000 then 'emerald'
        when ss.xp_total >= 3000 then 'sapphire'
        when ss.xp_total >= 1500 then 'gold'
        when ss.xp_total >= 500 then 'silver'
        else 'bronze'
      end as rank_tier,
      case
        when ss.xp_total >= 5000 then 'Liga Zamrud'
        when ss.xp_total >= 3000 then 'Liga Safir'
        when ss.xp_total >= 1500 then 'Liga Emas'
        when ss.xp_total >= 500 then 'Liga Perak'
        else 'Liga Perunggu'
      end as league_rank,
      coalesce(m_agg.mountains_completed, 0)::int as mountains_completed,
      coalesce(m_agg.total_posts_cleared, 0)::int as total_posts_cleared,
      coalesce(m_agg.highest_mountain_id, '') as highest_mountain_name,
      coalesce(q_agg.hots_answered, 0)::int as hots_answered,
      coalesce(q_agg.hots_correct, 0)::int as hots_correct,
      case
        when coalesce(q_agg.hots_answered, 0) > 0
          then round((q_agg.hots_correct::numeric / q_agg.hots_answered::numeric) * 100)::int
        else 0
      end as hots_accuracy,
      case
        when jsonb_typeof(ss.badges_json) = 'array' then jsonb_array_length(ss.badges_json)
        else 0
      end::int as badges_count
    from school_students ss
    left join lateral (
      select
        count(*) filter (
          where e.key not in ('unlockedRewards', 'seenStories')
            and jsonb_typeof(e.value) = 'object'
            and (
              coalesce(e.value->>'conqueredAt', '') <> ''
              or (
                jsonb_typeof(e.value->'stars') = 'number'
                and (e.value->>'stars')::int >= 1
              )
              or (
                jsonb_typeof(e.value->'completedPos') = 'array'
                and jsonb_array_length(e.value->'completedPos') >= 3
              )
              or (
                jsonb_typeof(e.value->'completedPos') = 'number'
                and (e.value->>'completedPos')::int >= 3
              )
            )
        ) as mountains_completed,
        coalesce(sum(
          case
            when e.key in ('unlockedRewards', 'seenStories') then 0
            when jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value->'completedPos') = 'array'
              then jsonb_array_length(e.value->'completedPos')
            when jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value->'completedPos') = 'number'
              then greatest(0, (e.value->>'completedPos')::int)
            when jsonb_typeof(e.value) = 'object' and (
              coalesce(e.value->>'conqueredAt', '') <> ''
              or (jsonb_typeof(e.value->'stars') = 'number' and (e.value->>'stars')::int >= 1)
            )
              then 3
            else 0
          end
        ), 0) as total_posts_cleared,
        (
          select e2.key
          from jsonb_each(
            case
              when jsonb_typeof(ss.mtn_prog->'mountains') = 'object' then ss.mtn_prog->'mountains'
              when jsonb_typeof(ss.mtn_prog) = 'object' then ss.mtn_prog
              else '{}'::jsonb
            end
          ) as e2(key, value)
          where e2.key not in ('unlockedRewards', 'seenStories')
            and jsonb_typeof(e2.value) = 'object'
            and (
              coalesce(e2.value->>'conqueredAt', '') <> ''
              or (jsonb_typeof(e2.value->'stars') = 'number' and (e2.value->>'stars')::int >= 1)
              or (jsonb_typeof(e2.value->'completedPos') = 'array' and jsonb_array_length(e2.value->'completedPos') > 0)
              or (jsonb_typeof(e2.value->'completedPos') = 'number' and (e2.value->>'completedPos')::int > 0)
            )
          order by coalesce(e2.value->>'conqueredAt', '') desc, e2.key desc
          limit 1
        ) as highest_mountain_id
      from jsonb_each(
        case
          when jsonb_typeof(ss.mtn_prog->'mountains') = 'object' then ss.mtn_prog->'mountains'
          when jsonb_typeof(ss.mtn_prog) = 'object' then ss.mtn_prog
          else '{}'::jsonb
        end
      ) as e(key, value)
    ) m_agg on true
    left join lateral (
      select
        count(*) as hots_answered,
        count(*) filter (
          where lower(coalesce(q_item.value->>'isCorrect', q_item.value->>'correct', 'false')) = 'true'
        ) as hots_correct
      from jsonb_each(
        case when jsonb_typeof(ss.q_attempts) = 'object' then ss.q_attempts else '{}'::jsonb end
      ) as grp(key, val)
      cross join lateral jsonb_each(
        case when jsonb_typeof(grp.val) = 'object' then grp.val else '{}'::jsonb end
      ) as q_item(key, value)
      where jsonb_typeof(q_item.value) = 'object'
    ) q_agg on true
  )
  select
    jsonb_build_object(
      'total', count(*),
      'grade10', count(*) filter (where grade = 10),
      'grade11', count(*) filter (where grade = 11),
      'grade12', count(*) filter (where grade = 12)
    ),
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', r.sid,
          'full_name', r.full_name,
          'email', r.email,
          'grade', r.grade,
          'school', r.school,
          'school_name', r.school,
          'avatar_url', r.avatar_url,
          'avatar_type', r.avatar_type,
          'avatar_initials', r.avatar_initials,
          'avatar_config', r.avatar_config,
          'xp_total', r.xp_total,
          'total_xp', r.xp_total,
          'rank_tier', r.rank_tier,
          'league_rank', r.league_rank,
          'school_rank', r.school_rank,
          'streak_days', r.streak_days,
          'mountains_completed', r.mountains_completed,
          'total_posts_cleared', r.total_posts_cleared,
          'highest_mountain_name', r.highest_mountain_name,
          'hots_answered', r.hots_answered,
          'hots_correct', r.hots_correct,
          'hots_accuracy', r.hots_accuracy,
          'badges_count', r.badges_count,
          'last_active_at', r.last_active_at,
          'mountain_expedition_progress', r.mtn_prog,
          'chapter_quiz_scores', r.ch_scores
        )
        order by r.xp_total desc, r.full_name asc
      ) filter (where p_grade is null or r.grade = p_grade),
      '[]'::jsonb
    )
    into v_counts, v_rows
  from ranked r;

  return jsonb_build_object(
    'ok', true,
    'school', v_teacher_school,
    'school_name', v_teacher_school,
    'counts', coalesce(v_counts, jsonb_build_object('total', 0, 'grade10', 0, 'grade11', 0, 'grade12', 0)),
    'students', coalesce(v_rows, '[]'::jsonb)
  );
end;
$$;

grant execute on function public.get_school_students_overview(int) to authenticated;

-- 5F. Detail Lengkap 1 Siswa Satu Sekolah (Pos Gunung, Akurasi Bab/HOTS, Lencana, Aktivitas)
create or replace function public.get_school_student_detail(p_student_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_role text;
  v_teacher_school text;
  v_student jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Sesi login tidak ditemukan.');
  end if;

  select
    p.role,
    trim(coalesce(p.school, ''))
    into v_role, v_teacher_school
  from public.profiles p
  where p.id::text = v_uid
  limit 1;

  if v_role is distinct from 'teacher' or v_teacher_school is null or v_teacher_school = '' then
    return jsonb_build_object('ok', false, 'error', 'Akses ditolak. Fitur ini khusus untuk akun Portal Guru.');
  end if;

  select
    jsonb_build_object(
      'id', p.id::text,
      'full_name', coalesce(nullif(p.full_name, ''), nullif(u.full_name, ''), 'Siswa EkoPuncak'),
      'email', coalesce(p.email, u.email, ''),
      'grade', coalesce(u.grade, p.grade, 11),
      'school', trim(coalesce(nullif(p.school, ''), nullif(u.school, ''), v_teacher_school)),
      'school_name', trim(coalesce(nullif(p.school, ''), nullif(u.school, ''), v_teacher_school)),
      'avatar_url', coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), ''),
      'avatar_initials', coalesce(nullif(u.avatar_config->>'initials', ''), nullif(p.avatar_config->>'initials', ''), 'EP'),
      'avatar_config', coalesce(u.avatar_config, p.avatar_config, '{}'::jsonb),
      'xp_total', greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0)),
      'total_xp', greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0)),
      'xp_today', coalesce(u.xp_today, p.xp_today, 0),
      'streak_days', greatest(coalesce(u.streak_days, 0), coalesce(p.streak_days, 0)),
      'active_dates', coalesce(u.active_dates, '[]'::jsonb),
      'completed_videos', coalesce(u.completed_videos, '[]'::jsonb),
      'completed_pdfs', coalesce(u.completed_pdfs, '[]'::jsonb),
      'chapter_quiz_scores', coalesce(u.chapter_quiz_scores, '{}'::jsonb),
      'question_attempts', coalesce(u.question_attempts, '{}'::jsonb),
      'subchapter_results', coalesce(u.subchapter_results, '{}'::jsonb),
      'unlocked_badges', coalesce(u.unlocked_badges, '[]'::jsonb),
      'mountain_expedition_progress', coalesce(u.mountain_expedition_progress, u.study_state->'mountainExpeditionProgress', '{}'::jsonb),
      'last_active_at', coalesce(u.updated_at, p.updated_at, p.created_at, now())
    )
    into v_student
  from public.profiles p
  left join public.user_sync_state u on u.user_id = p.id::text
  where p.id::text = p_student_id::text
    and p.role = 'student'
    and lower(trim(coalesce(nullif(p.school, ''), nullif(u.school, ''), ''))) = lower(trim(v_teacher_school))
  limit 1;

  if v_student is null then
    return jsonb_build_object('ok', false, 'error', 'Data siswa tidak ditemukan atau bukan berasal dari sekolah Anda.');
  end if;

  return jsonb_build_object('ok', true, 'student', v_student);
end;
$$;

grant execute on function public.get_school_student_detail(uuid) to authenticated;

-- ============================================================================
-- 6. STORAGE BUCKETS (`avatars` max 2MB & `class-materials` max 10MB)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'class-materials',
  'class-materials',
  true,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "class_materials_public_read" on storage.objects;
create policy "class_materials_public_read"
  on storage.objects for select
  using (bucket_id = 'class-materials');

drop policy if exists "class_materials_auth_insert" on storage.objects;
create policy "class_materials_auth_insert"
  on storage.objects for insert
  with check (bucket_id = 'class-materials' and auth.role() = 'authenticated');

drop policy if exists "class_materials_auth_update" on storage.objects;
create policy "class_materials_auth_update"
  on storage.objects for update
  using (bucket_id = 'class-materials' and auth.role() = 'authenticated')
  with check (bucket_id = 'class-materials' and auth.role() = 'authenticated');

drop policy if exists "class_materials_auth_delete" on storage.objects;
create policy "class_materials_auth_delete"
  on storage.objects for delete
  using (bucket_id = 'class-materials' and auth.role() = 'authenticated');

-- ============================================================================
-- 7. PUBLIKASI REALTIME UNTUK TABEL PORTAL GURU
-- ============================================================================
do $$
declare
  tname text;
begin
  foreach tname in array array[
    'classes',
    'class_members',
    'teacher_assignments',
    'assignment_submissions',
    'class_announcements'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and tablename = tname
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tname);
    end if;
  end loop;
exception when others then
  raise notice 'Realtime publication notice: %', sqlerrm;
end $$;

-- ============================================================================
-- 8. BACKFILL OTOMATIS AKUN LAMA DARI auth.users (+ user_sync_state) KE public.profiles
--    Aman dijalankan berulang kali: memulihkan seluruh Siswa & Guru yang sudah
--    terdaftar sebelumnya agar langsung tampil di public.profiles.
-- ============================================================================
with src as (
  select
    u.id,
    lower(trim(coalesce(u.email, ''))) as email,
    coalesce(
      nullif(trim(coalesce(u.raw_user_meta_data->>'full_name', '')), ''),
      nullif(trim(coalesce(u.raw_user_meta_data->>'name', '')), ''),
      nullif(trim(coalesce(uss.full_name, '')), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Pengguna EkoPuncak'
    ) as full_name,
    coalesce(
      nullif(trim(coalesce(u.raw_user_meta_data->>'school', '')), ''),
      nullif(trim(coalesce(u.raw_user_meta_data->>'school_name', '')), ''),
      nullif(trim(coalesce(uss.school, '')), ''),
      ''
    ) as school,
    case
      when coalesce(uss.grade, 0) in (10, 11, 12) then uss.grade
      when coalesce(nullif(trim(coalesce(u.raw_user_meta_data->>'grade', '')), ''), nullif(trim(coalesce(u.raw_user_meta_data->>'grade_level', '')), ''), '') ~ '^(10|11|12)$'
        then coalesce(nullif(trim(coalesce(u.raw_user_meta_data->>'grade', '')), ''), nullif(trim(coalesce(u.raw_user_meta_data->>'grade_level', '')), ''))::int
      else 11
    end as grade,
    coalesce(uss.xp_total, 0)::bigint as xp_total,
    coalesce(uss.xp_today, 0)::bigint as xp_today,
    coalesce(uss.streak_days, 0)::int as streak_days,
    case
      when lower(trim(coalesce(u.raw_user_meta_data->>'role', ''))) = 'teacher' then 'teacher'
      else 'student'
    end as role,
    case
      when nullif(regexp_replace(coalesce(u.raw_user_meta_data->>'nip', ''), '\D', '', 'g'), '') ~ '^[0-9]{18}$'
        then regexp_replace(coalesce(u.raw_user_meta_data->>'nip', ''), '\D', '', 'g')
      else null
    end as clean_nip,
    case
      when nullif(regexp_replace(coalesce(u.raw_user_meta_data->>'nuptk', ''), '\D', '', 'g'), '') ~ '^[0-9]{16}$'
        then regexp_replace(coalesce(u.raw_user_meta_data->>'nuptk', ''), '\D', '', 'g')
      else null
    end as clean_nuptk,
    case
      when nullif(trim(coalesce(u.raw_user_meta_data->>'teacher_asn_type', '')), '') in ('PNS', 'PPPK', 'Non-ASN')
        then trim(u.raw_user_meta_data->>'teacher_asn_type')
      else null
    end as teacher_asn_type,
    case
      when lower(trim(coalesce(u.raw_user_meta_data->>'verification_status', ''))) = 'verified' then 'verified'
      else 'pending'
    end as verification_status,
    case
      when nullif(trim(coalesce(u.raw_user_meta_data->>'verification_method', '')), '') in ('belajar_id', 'school_code', 'manual_admin')
        then trim(u.raw_user_meta_data->>'verification_method')
      else null
    end as verification_method,
    coalesce(nullif(trim(coalesce(u.raw_user_meta_data->>'subject_focus', '')), ''), 'Ekonomi SMA') as subject_focus,
    coalesce(nullif(trim(coalesce(uss.avatar_url, '')), ''), nullif(trim(coalesce(u.raw_user_meta_data->>'avatar_url', '')), ''), '') as avatar_url,
    case
      when uss.avatar_config is not null and jsonb_typeof(uss.avatar_config) = 'object' and uss.avatar_config <> '{}'::jsonb then uss.avatar_config
      when jsonb_typeof(u.raw_user_meta_data->'avatar_config') = 'object' then u.raw_user_meta_data->'avatar_config'
      else '{}'::jsonb
    end as avatar_config,
    coalesce(u.created_at, now()) as created_at
  from auth.users u
  left join public.user_sync_state uss on uss.user_id = u.id::text
),
dedup as (
  select
    s.*,
    case
      when s.clean_nip is not null
        and row_number() over (partition by s.clean_nip order by s.created_at asc, s.id asc) = 1
        and not exists (select 1 from public.profiles p2 where p2.nip = s.clean_nip and p2.id <> s.id)
      then s.clean_nip
      else null
    end as safe_nip,
    case
      when s.clean_nuptk is not null
        and row_number() over (partition by s.clean_nuptk order by s.created_at asc, s.id asc) = 1
        and not exists (select 1 from public.profiles p3 where p3.nuptk = s.clean_nuptk and p3.id <> s.id)
      then s.clean_nuptk
      else null
    end as safe_nuptk
  from src s
)
insert into public.profiles (
  id, email, full_name, school, grade, xp_total, xp_today, streak_days,
  role, nip, nuptk, teacher_asn_type,
  verification_status, verification_method, subject_focus,
  avatar_url, avatar_config, created_at, updated_at
)
select
  d.id, d.email, d.full_name, d.school, d.grade, d.xp_total, d.xp_today, d.streak_days,
  d.role, d.safe_nip, d.safe_nuptk, d.teacher_asn_type,
  d.verification_status, d.verification_method, d.subject_focus,
  d.avatar_url, d.avatar_config, d.created_at, now()
from dedup d
on conflict (id) do update set
  email = coalesce(nullif(public.profiles.email, ''), excluded.email),
  full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
  school = coalesce(nullif(public.profiles.school, ''), excluded.school),
  grade = coalesce(public.profiles.grade, excluded.grade, 11),
  xp_total = greatest(coalesce(public.profiles.xp_total, 0), coalesce(excluded.xp_total, 0)),
  xp_today = greatest(coalesce(public.profiles.xp_today, 0), coalesce(excluded.xp_today, 0)),
  streak_days = greatest(coalesce(public.profiles.streak_days, 0), coalesce(excluded.streak_days, 0)),
  role = case
    when public.profiles.role = 'teacher' or excluded.role = 'teacher' then 'teacher'
    else 'student'
  end,
  nip = coalesce(public.profiles.nip, excluded.nip),
  nuptk = coalesce(public.profiles.nuptk, excluded.nuptk),
  teacher_asn_type = coalesce(public.profiles.teacher_asn_type, excluded.teacher_asn_type),
  verification_status = case
    when public.profiles.verification_status = 'verified' or excluded.verification_status = 'verified' then 'verified'
    else 'pending'
  end,
  verification_method = coalesce(public.profiles.verification_method, excluded.verification_method),
  subject_focus = coalesce(nullif(public.profiles.subject_focus, ''), excluded.subject_focus),
  avatar_url = coalesce(nullif(public.profiles.avatar_url, ''), excluded.avatar_url),
  avatar_config = case
    when public.profiles.avatar_config is not null and public.profiles.avatar_config <> '{}'::jsonb then public.profiles.avatar_config
    else excluded.avatar_config
  end,
  updated_at = now();
