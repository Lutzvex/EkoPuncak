-- EkoPuncak v1.5.0: Real-Time Class Chat (Diskusi Kelas & Chat Privat Guru–Siswa)
-- Idempotent migration tailored to existing public.classes, public.class_members, and public.profiles schema.
-- Safe to run multiple times in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Kolom moderasi diskusi pada tabel kelas eksisting (public.classes)
-- ============================================================================
alter table public.classes
  add column if not exists is_chat_locked boolean not null default false;

comment on column public.classes.is_chat_locked is
  'Jika true, siswa tidak dapat mengirim pesan di Diskusi Kelas (guru tetap dapat mengirim).';

-- ============================================================================
-- 2. Tabel baru public.class_messages
-- ============================================================================
-- Catatan tipe kolom eksisting di proyek EkoPuncak:
--   public.classes.id            : uuid
--   public.classes.teacher_id    : text (berisi auth.uid()::text)
--   public.class_members.student_id : text (berisi auth.uid()::text)
--   public.profiles.id           : uuid (FK ke auth.users(id))
create table if not exists public.class_messages (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes(id) on delete cascade,
  sender_id     uuid not null references public.profiles(id) on delete cascade,
  recipient_id  uuid null references public.profiles(id) on delete cascade,
  content       text not null
                constraint class_messages_content_valid
                check (length(btrim(content)) > 0 and char_length(content) <= 1000),
  created_at    timestamptz not null default now(),
  constraint class_messages_no_self_dm
    check (recipient_id is null or recipient_id <> sender_id)
);

-- Index untuk query Diskusi Kelas (50 pesan terakhir + load older) & Chat Privat
create index if not exists idx_class_messages_class_created
  on public.class_messages (class_id, created_at desc);

create index if not exists idx_class_messages_dm_sender_recipient
  on public.class_messages (class_id, sender_id, recipient_id, created_at desc);

create index if not exists idx_class_messages_dm_recipient_sender
  on public.class_messages (class_id, recipient_id, sender_id, created_at desc)
  where recipient_id is not null;

-- ============================================================================
-- 3. Helper Functions (SECURITY DEFINER, non-recursive & fail-closed)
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

create or replace function public.is_class_chat_locked(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select c.is_chat_locked
      from public.classes c
      where c.id = p_class_id
    ),
    true
  );
$$;

revoke all on function public.is_class_chat_locked(uuid) from public, anon;
grant execute on function public.is_class_chat_locked(uuid) to authenticated;

-- RPC aman non-PII untuk menampilkan nama, peran (Guru/Siswa), dan avatar peserta kelas di UI Chat
-- tanpa membuka kolom sensitif (email/NIP/NUPTK) pada public.profiles.
create or replace function public.get_class_chat_participants(p_class_id uuid)
returns table (
  id                  uuid,
  full_name           text,
  role                text,
  avatar_url          text,
  avatar_config       jsonb,
  teacher_avatar_bg   text,
  verification_status text,
  teacher_asn_type    text,
  is_class_teacher    boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
begin
  if v_uid is null or p_class_id is null then
    return;
  end if;

  if not (
    public.is_teacher_of_class(v_uid, p_class_id)
    or public.is_member_of_class(v_uid, p_class_id)
  ) then
    return;
  end if;

  return query
  -- 1. Guru pengampu kelas
  select
    p.id,
    coalesce(nullif(btrim(p.full_name), ''), 'Guru Ekonomi') as full_name,
    'teacher'::text as role,
    coalesce(p.avatar_url, '') as avatar_url,
    coalesce(p.avatar_config, '{}'::jsonb) as avatar_config,
    coalesce(p.teacher_avatar_bg, 'blue') as teacher_avatar_bg,
    coalesce(p.verification_status, 'pending') as verification_status,
    p.teacher_asn_type,
    true as is_class_teacher
  from public.classes c
  join public.profiles p on p.id::text = c.teacher_id::text
  where c.id = p_class_id

  union all

  -- 2. Seluruh siswa yang terdaftar pada kelas tersebut
  select
    p.id,
    coalesce(nullif(btrim(p.full_name), ''), 'Siswa EkoPuncak') as full_name,
    'student'::text as role,
    coalesce(p.avatar_url, '') as avatar_url,
    coalesce(p.avatar_config, '{}'::jsonb) as avatar_config,
    coalesce(p.teacher_avatar_bg, 'blue') as teacher_avatar_bg,
    coalesce(p.verification_status, 'pending') as verification_status,
    p.teacher_asn_type,
    false as is_class_teacher
  from public.class_members cm
  join public.profiles p on p.id::text = cm.student_id::text
  where cm.class_id = p_class_id
    and not exists (
      select 1
      from public.classes c2
      where c2.id = p_class_id
        and c2.teacher_id::text = cm.student_id::text
    )
  order by is_class_teacher desc, full_name asc;
end;
$$;

revoke all on function public.get_class_chat_participants(uuid) from public, anon;
grant execute on function public.get_class_chat_participants(uuid) to authenticated;

-- ============================================================================
-- 4. Row Level Security (RLS) ketat untuk public.class_messages
-- ============================================================================
alter table public.class_messages enable row level security;

revoke all on table public.class_messages from public, anon;
grant select, insert, delete on table public.class_messages to authenticated;

-- 4A. SELECT:
--   - Diskusi Kelas (recipient_id IS NULL): guru pemilik kelas atau siswa terdaftar di class_id.
--   - Chat Privat (recipient_id IS NOT NULL): hanya sender_id atau recipient_id,
--     dan keduanya wajib bagian dari class_id (1 guru pengampu + 1 siswa terdaftar).
drop policy if exists "class_messages_select_scoped" on public.class_messages;
create policy "class_messages_select_scoped"
  on public.class_messages
  for select
  to authenticated
  using (
    (
      recipient_id is null
      and (
        public.is_teacher_of_class(auth.uid()::text, class_id)
        or public.is_member_of_class(auth.uid()::text, class_id)
      )
    )
    or (
      recipient_id is not null
      and (auth.uid() = sender_id or auth.uid() = recipient_id)
      and (
        (
          public.is_teacher_of_class(sender_id::text, class_id)
          and public.is_member_of_class(recipient_id::text, class_id)
        )
        or (
          public.is_member_of_class(sender_id::text, class_id)
          and public.is_teacher_of_class(recipient_id::text, class_id)
        )
      )
    )
  );

-- 4B. INSERT:
--   - sender_id wajib = auth.uid().
--   - Diskusi Kelas: guru selalu boleh kirim; siswa terdaftar hanya boleh jika is_chat_locked = false.
--   - Chat Privat: wajib salah satu guru pengampu kelas & pihak lainnya siswa terdaftar (DM sesama siswa diblokir).
drop policy if exists "class_messages_insert_scoped" on public.class_messages;
create policy "class_messages_insert_scoped"
  on public.class_messages
  for insert
  to authenticated
  with check (
    auth.uid() = sender_id
    and (
      (
        recipient_id is null
        and (
          public.is_teacher_of_class(auth.uid()::text, class_id)
          or (
            public.is_member_of_class(auth.uid()::text, class_id)
            and not public.is_class_chat_locked(class_id)
          )
        )
      )
      or (
        recipient_id is not null
        and recipient_id <> sender_id
        and (
          (
            public.is_teacher_of_class(sender_id::text, class_id)
            and public.is_member_of_class(recipient_id::text, class_id)
          )
          or (
            public.is_member_of_class(sender_id::text, class_id)
            and public.is_teacher_of_class(recipient_id::text, class_id)
          )
        )
      )
    )
  );

-- 4C. DELETE:
--   - Pengguna boleh menghapus pesannya sendiri (sender_id = auth.uid()).
--   - Guru pengampu kelas boleh menghapus pesan siapa pun di kelas yang ia ampu (moderasi).
drop policy if exists "class_messages_delete_scoped" on public.class_messages;
create policy "class_messages_delete_scoped"
  on public.class_messages
  for delete
  to authenticated
  using (
    auth.uid() = sender_id
    or public.is_teacher_of_class(auth.uid()::text, class_id)
  );

-- ============================================================================
-- 5. Supabase Realtime Configuration
-- ============================================================================
-- Pastikan event DELETE membawa payload lama lengkap untuk sinkronisasi real-time yang andal
alter table public.class_messages replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'class_messages'
  ) then
    alter publication supabase_realtime add table public.class_messages;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'classes'
  ) then
    alter publication supabase_realtime add table public.classes;
  end if;
exception when others then
  raise notice 'Realtime publication notice: %', sqlerrm;
end $$;
