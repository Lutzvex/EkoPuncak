-- ============================================================================
-- EkoPuncak — Unified Web <-> Mobile Realtime Sync Schema Migration
-- File: supabase_sync_schema.sql
-- Jalankan langsung di Supabase SQL Editor (100% Idempotent / Aman diulang)
-- Mencakup:
--   1. Kolom sinkronisasi tambahan pada public.profiles (avatar_url, avatar_config,
--      xp_today, streak_days, active_dates, preferences)
--   2. Tabel terpadu public.user_sync_state (1 baris per user_id untuk progres
--      penuh Web <-> Mobile: XP, streak, video, PDF, pos gunung, kuis, HOTS,
--      lencana, misi harian, preferensi, & foto avatar)
--   3. Tabel riwayat EkoTutor AI public.ai_chat_sessions (sinkron 2 arah)
--   4. Supabase Storage Bucket publik `avatars` untuk unggahan foto profil
--   5. Indeks performa, RLS Policies, dan Publikasi Supabase Realtime
-- ============================================================================

-- 1. Pastikan kolom sinkronisasi lengkap tersedia pada tabel public.profiles
alter table if exists public.profiles
  add column if not exists avatar_url text default '',
  add column if not exists avatar_config jsonb default '{}'::jsonb,
  add column if not exists xp_today bigint default 0,
  add column if not exists streak_days integer default 0,
  add column if not exists active_dates jsonb default '[]'::jsonb,
  add column if not exists preferences jsonb default '{}'::jsonb;

create index if not exists idx_profiles_email_lower
  on public.profiles (lower(email));

-- 2. Tabel terpadu public.user_sync_state (Single Source of Truth Web <-> Mobile)
create table if not exists public.user_sync_state (
  user_id             text primary key,
  email               text default '',
  full_name           text default '',
  school              text default '',
  grade               integer not null default 11 check (grade in (10, 11, 12)),
  xp_total            bigint not null default 0,
  xp_today            bigint not null default 0,
  streak_days         integer not null default 0,
  active_dates        jsonb not null default '[]'::jsonb,
  completed_videos    jsonb not null default '[]'::jsonb,
  completed_pdfs      jsonb not null default '[]'::jsonb,
  completed_pos       jsonb not null default '{}'::jsonb,
  chapter_quiz_scores jsonb not null default '{}'::jsonb,
  question_attempts   jsonb not null default '{}'::jsonb,
  subchapter_results  jsonb not null default '{}'::jsonb,
  unlocked_badges     jsonb not null default '[]'::jsonb,
  daily_missions      jsonb not null default '{}'::jsonb,
  preferences         jsonb not null default '{}'::jsonb,
  avatar_url          text not null default '',
  avatar_config       jsonb not null default '{}'::jsonb,
  mountain_state      jsonb not null default '{}'::jsonb,
  study_state         jsonb not null default '{}'::jsonb,
  mountain_expedition_progress jsonb not null default '{}'::jsonb,
  seen_question_ids   jsonb not null default '[]'::jsonb,
  updated_at          timestamptz not null default now()
);

alter table if exists public.user_sync_state
  add column if not exists mountain_expedition_progress jsonb not null default '{}'::jsonb,
  add column if not exists seen_question_ids jsonb not null default '[]'::jsonb;

create index if not exists idx_user_sync_state_email_lower
  on public.user_sync_state (lower(email));

create index if not exists idx_user_sync_state_updated
  on public.user_sync_state (updated_at desc);

-- 3. Tabel Riwayat Percakapan EkoTutor AI (Web <-> Mobile)
create table if not exists public.ai_chat_sessions (
  id          text primary key,
  user_id     text not null,
  grade       integer not null default 11 check (grade in (10, 11, 12)),
  title       text not null default 'Percakapan Baru',
  messages    jsonb not null default '[]'::jsonb,
  is_pinned   boolean not null default false,
  updated_at  timestamptz not null default now()
);

create index if not exists idx_ai_chat_sessions_user_updated
  on public.ai_chat_sessions (user_id, is_pinned desc, updated_at desc);

-- Kompatibilitas mundur jika tabel legacy chat_sessions belum ada
create table if not exists public.chat_sessions (
  id          text primary key,
  user_id     text not null,
  title       text not null default 'Percakapan Baru',
  pinned      boolean not null default false,
  messages    jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now()
);

-- 4. Trigger otomatis updated_at
create or replace function public.ekopuncak_touch_sync_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_user_sync_state_updated_at on public.user_sync_state;
create trigger trg_user_sync_state_updated_at
  before update on public.user_sync_state
  for each row execute function public.ekopuncak_touch_sync_updated_at();

drop trigger if exists trg_ai_chat_sessions_updated_at on public.ai_chat_sessions;
create trigger trg_ai_chat_sessions_updated_at
  before update on public.ai_chat_sessions
  for each row execute function public.ekopuncak_touch_sync_updated_at();

-- 5. Row Level Security (RLS)
alter table public.user_sync_state enable row level security;
alter table public.ai_chat_sessions enable row level security;
alter table public.chat_sessions enable row level security;

-- 5a. Kebijakan RLS public.profiles (selaras dengan supabase_teacher_portal.sql: auth.uid() = id)
do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'profiles') then
    alter table public.profiles enable row level security;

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
  end if;
exception when others then
  raise notice 'RLS profiles sync notice: %', sqlerrm;
end $$;

drop policy if exists "user_sync_state_select_all" on public.user_sync_state;
drop policy if exists "user_sync_state_insert_all" on public.user_sync_state;
drop policy if exists "user_sync_state_update_all" on public.user_sync_state;
drop policy if exists "user_sync_state_delete_all" on public.user_sync_state;
drop policy if exists "user_sync_state_select_own_or_teacher" on public.user_sync_state;
drop policy if exists "user_sync_state_insert_own" on public.user_sync_state;
drop policy if exists "user_sync_state_update_own" on public.user_sync_state;
drop policy if exists "user_sync_state_delete_own" on public.user_sync_state;

create policy "user_sync_state_select_own_or_teacher"
  on public.user_sync_state for select
  to authenticated
  using (auth.uid()::text = user_id);
create policy "user_sync_state_insert_own"
  on public.user_sync_state for insert
  to authenticated
  with check (auth.uid()::text = user_id);
create policy "user_sync_state_update_own"
  on public.user_sync_state for update
  to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
create policy "user_sync_state_delete_own"
  on public.user_sync_state for delete
  to authenticated
  using (auth.uid()::text = user_id);

drop policy if exists "ai_chat_sessions_select_all" on public.ai_chat_sessions;
drop policy if exists "ai_chat_sessions_insert_all" on public.ai_chat_sessions;
drop policy if exists "ai_chat_sessions_update_all" on public.ai_chat_sessions;
drop policy if exists "ai_chat_sessions_delete_all" on public.ai_chat_sessions;
drop policy if exists "ai_chat_sessions_own_all" on public.ai_chat_sessions;
create policy "ai_chat_sessions_own_all"
  on public.ai_chat_sessions for all
  to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

drop policy if exists "chat_sessions_select_all" on public.chat_sessions;
drop policy if exists "chat_sessions_insert_all" on public.chat_sessions;
drop policy if exists "chat_sessions_update_all" on public.chat_sessions;
drop policy if exists "chat_sessions_delete_all" on public.chat_sessions;
drop policy if exists "chat_sessions_own_all" on public.chat_sessions;
create policy "chat_sessions_own_all"
  on public.chat_sessions for all
  to authenticated
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

-- 6. Supabase Storage Bucket publik `avatars` untuk foto profil Web & Mobile (maks 2 MB, isolasi per folder uid)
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

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_public_insert" on storage.objects;
drop policy if exists "avatars_auth_insert_own" on storage.objects;
create policy "avatars_auth_insert_own"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_public_update" on storage.objects;
drop policy if exists "avatars_auth_update_own" on storage.objects;
create policy "avatars_auth_update_own"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_public_delete" on storage.objects;
drop policy if exists "avatars_auth_delete_own" on storage.objects;
create policy "avatars_auth_delete_own"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 7. Aktifkan Realtime untuk tabel sinkronisasi baru
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'user_sync_state'
  ) then
    alter publication supabase_realtime add table public.user_sync_state;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'ai_chat_sessions'
  ) then
    alter publication supabase_realtime add table public.ai_chat_sessions;
  end if;
exception when others then
  raise notice 'Realtime publication notice: %', sqlerrm;
end $$;
