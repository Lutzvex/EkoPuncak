-- EkoPuncak v1.5.1: Kelas Live Terintegrasi & Absensi Otomatis (Provider-Agnostic)
-- Idempotent migration tailored to existing public.classes, public.class_members, and public.profiles schema.
-- Safe to run multiple times in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Tabel public.class_live_sessions
-- ============================================================================
-- Catatan tipe kolom eksisting di proyek EkoPuncak:
--   public.classes.id               : uuid
--   public.classes.teacher_id       : text (berisi auth.uid()::text)
--   public.class_members.student_id : text (berisi auth.uid()::text)
--   public.profiles.id              : uuid (FK ke auth.users(id))
create table if not exists public.class_live_sessions (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  title       text not null
              constraint class_live_sessions_title_valid
              check (char_length(btrim(title)) between 1 and 150),
  provider    text not null
              constraint class_live_sessions_provider_valid
              check (provider in ('gmeet', 'zoom', 'teams', 'livekit')),
  meeting_url text not null
              constraint class_live_sessions_url_valid
              check (
                char_length(meeting_url) <= 500
                and meeting_url !~ '[\s[:cntrl:]]'
                and meeting_url ~ '^https://'
                and meeting_url ~* '^https://(meet\.google\.com|([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)*zoom\.us|teams\.microsoft\.com|teams\.live\.com|meet\.livekit\.io|([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+livekit\.cloud)(/|\?|#|$)'
              ),
  status      text not null default 'live'
              constraint class_live_sessions_status_valid
              check (status in ('scheduled', 'live', 'ended')),
  started_at  timestamptz not null default now(),
  ended_at    timestamptz null,
  created_at  timestamptz not null default now()
);

-- Maksimal hanya boleh ada 1 sesi LIVE aktif per kelas pada satu waktu
create unique index if not exists idx_class_live_sessions_one_live_per_class
  on public.class_live_sessions (class_id)
  where status = 'live';

-- Index riwayat sesi per kelas (terbaru lebih dulu)
create index if not exists idx_class_live_sessions_class_started
  on public.class_live_sessions (class_id, started_at desc);

-- ============================================================================
-- 2. Tabel public.class_live_attendance
-- ============================================================================
create table if not exists public.class_live_attendance (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid not null references public.class_live_sessions(id) on delete cascade,
  class_id        uuid not null references public.classes(id) on delete cascade,
  student_id      uuid not null references public.profiles(id) on delete cascade,
  joined_at       timestamptz not null default now(),
  last_clicked_at timestamptz not null default now(),
  constraint class_live_attendance_unique_student unique (session_id, student_id)
);

create index if not exists idx_class_live_attendance_session_joined
  on public.class_live_attendance (session_id, joined_at asc);

create index if not exists idx_class_live_attendance_class_student
  on public.class_live_attendance (class_id, student_id);

-- ============================================================================
-- 3. Helper Functions & RPC Non-PII (SECURITY DEFINER, non-recursive)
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
      and c.teacher_id::text = p_user_id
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
      and cm.student_id::text = p_user_id
  );
$$;

create or replace function public.is_live_session_for_class(p_session_id uuid, p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.class_live_sessions s
    where s.id = p_session_id
      and s.class_id = p_class_id
      and s.status = 'live'
  );
$$;

revoke all on function public.is_live_session_for_class(uuid, uuid) from public, anon;
grant execute on function public.is_live_session_for_class(uuid, uuid) to authenticated;

-- RPC 3A: Daftar kehadiran non-PII khusus guru pengampu kelas dari sesi terkait
create or replace function public.get_class_live_attendance(p_session_id uuid)
returns table (
  student_id      uuid,
  full_name       text,
  avatar_url      text,
  avatar_config   jsonb,
  joined_at       timestamptz,
  last_clicked_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid      text := auth.uid()::text;
  v_class_id uuid;
begin
  if v_uid is null or p_session_id is null then
    return;
  end if;

  select s.class_id
    into v_class_id
  from public.class_live_sessions s
  where s.id = p_session_id
  limit 1;

  if v_class_id is null or not public.is_teacher_of_class(v_uid, v_class_id) then
    return;
  end if;

  return query
  select
    a.student_id,
    coalesce(nullif(btrim(p.full_name), ''), 'Siswa EkoPuncak') as full_name,
    coalesce(p.avatar_url, '') as avatar_url,
    coalesce(p.avatar_config, '{}'::jsonb) as avatar_config,
    a.joined_at,
    a.last_clicked_at
  from public.class_live_attendance a
  left join public.profiles p on p.id = a.student_id
  where a.session_id = p_session_id
  order by a.joined_at asc;
end;
$$;

revoke all on function public.get_class_live_attendance(uuid) from public, anon;
grant execute on function public.get_class_live_attendance(uuid) to authenticated;

-- RPC 3B: Catat absensi siswa secara idempotent saat menekan tombol Gabung Kelas Live
create or replace function public.record_live_attendance(p_session_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_session record;
  v_row     record;
begin
  if v_uid is null or p_session_id is null then
    return jsonb_build_object('ok', false, 'error', 'Sesi autentikasi atau sesi live tidak valid.');
  end if;

  select s.id, s.class_id, s.status
    into v_session
  from public.class_live_sessions s
  where s.id = p_session_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Sesi kelas live tidak ditemukan.');
  end if;

  if v_session.status <> 'live' then
    return jsonb_build_object('ok', false, 'error', 'Sesi kelas live ini sudah berakhir.');
  end if;

  if not public.is_member_of_class(v_uid::text, v_session.class_id) then
    return jsonb_build_object('ok', false, 'error', 'Akses ditolak. Kamu tidak terdaftar di kelas ini.');
  end if;

  insert into public.class_live_attendance (
    session_id,
    class_id,
    student_id,
    joined_at,
    last_clicked_at
  )
  values (
    v_session.id,
    v_session.class_id,
    v_uid,
    now(),
    now()
  )
  on conflict (session_id, student_id)
  do update set last_clicked_at = now()
  returning id, session_id, class_id, student_id, joined_at, last_clicked_at
    into v_row;

  return jsonb_build_object(
    'ok', true,
    'attendance', jsonb_build_object(
      'id', v_row.id,
      'session_id', v_row.session_id,
      'class_id', v_row.class_id,
      'student_id', v_row.student_id,
      'joined_at', v_row.joined_at,
      'last_clicked_at', v_row.last_clicked_at
    )
  );
end;
$$;

revoke all on function public.record_live_attendance(uuid) from public, anon;
grant execute on function public.record_live_attendance(uuid) to authenticated;

-- ============================================================================
-- 4. Row Level Security (RLS) Ketat (authenticated saja, revoke anon)
-- ============================================================================

-- 4A. public.class_live_sessions
alter table public.class_live_sessions enable row level security;

revoke all on table public.class_live_sessions from public, anon;
grant select, insert, update, delete on table public.class_live_sessions to authenticated;

drop policy if exists "class_live_sessions_select_scoped" on public.class_live_sessions;
create policy "class_live_sessions_select_scoped"
  on public.class_live_sessions
  for select
  to authenticated
  using (
    public.is_teacher_of_class(auth.uid()::text, class_id)
    or public.is_member_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_live_sessions_insert_teacher" on public.class_live_sessions;
create policy "class_live_sessions_insert_teacher"
  on public.class_live_sessions
  for insert
  to authenticated
  with check (
    auth.uid() = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_live_sessions_update_teacher" on public.class_live_sessions;
create policy "class_live_sessions_update_teacher"
  on public.class_live_sessions
  for update
  to authenticated
  using (
    auth.uid() = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  )
  with check (
    auth.uid() = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_live_sessions_delete_teacher" on public.class_live_sessions;
create policy "class_live_sessions_delete_teacher"
  on public.class_live_sessions
  for delete
  to authenticated
  using (
    auth.uid() = teacher_id
    and public.is_teacher_of_class(auth.uid()::text, class_id)
  );

-- 4B. public.class_live_attendance
alter table public.class_live_attendance enable row level security;

revoke all on table public.class_live_attendance from public, anon;
grant select, insert, update on table public.class_live_attendance to authenticated;

drop policy if exists "class_live_attendance_select_scoped" on public.class_live_attendance;
create policy "class_live_attendance_select_scoped"
  on public.class_live_attendance
  for select
  to authenticated
  using (
    auth.uid() = student_id
    or public.is_teacher_of_class(auth.uid()::text, class_id)
  );

drop policy if exists "class_live_attendance_insert_student_live" on public.class_live_attendance;
create policy "class_live_attendance_insert_student_live"
  on public.class_live_attendance
  for insert
  to authenticated
  with check (
    auth.uid() = student_id
    and public.is_member_of_class(auth.uid()::text, class_id)
    and public.is_live_session_for_class(session_id, class_id)
  );

drop policy if exists "class_live_attendance_update_student_live" on public.class_live_attendance;
create policy "class_live_attendance_update_student_live"
  on public.class_live_attendance
  for update
  to authenticated
  using (
    auth.uid() = student_id
    and public.is_member_of_class(auth.uid()::text, class_id)
    and public.is_live_session_for_class(session_id, class_id)
  )
  with check (
    auth.uid() = student_id
    and public.is_member_of_class(auth.uid()::text, class_id)
    and public.is_live_session_for_class(session_id, class_id)
  );

-- ============================================================================
-- 5. Supabase Realtime Configuration
-- ============================================================================
alter table public.class_live_sessions replica identity full;
alter table public.class_live_attendance replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'class_live_sessions'
  ) then
    alter publication supabase_realtime add table public.class_live_sessions;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'class_live_attendance'
  ) then
    alter publication supabase_realtime add table public.class_live_attendance;
  end if;
exception when others then
  raise notice 'Realtime publication notice: %', sqlerrm;
end $$;
