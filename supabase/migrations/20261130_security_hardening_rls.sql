-- ============================================================================
-- EkoPuncak — Pre-Production Security Hardening Migration (Stage 1)
-- File: supabase/migrations/20261130_security_hardening_rls.sql
-- ----------------------------------------------------------------------------
-- Cara menjalankan:
--   Salin & jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor.
--   100% idempoten (aman dijalankan berulang kali, tidak menghapus data lama).
--
-- Cakupan Pengamanan:
--   1. Anti-Mass Assignment Trigger pada `public.profiles`:
--      - Mengunci kolom sensitif (`role`, `verification_status`,
--        `verification_method`) agar user (`authenticated`/`anon`) TIDAK BISA
--        mempromosikan diri sendiri menjadi 'teacher' atau 'verified'.
--      - Admin lewat Supabase SQL Editor (`postgres`) atau `service_role`
--        tetap memiliki akses penuh untuk memverifikasi guru.
--   2. Strict Anti-IDOR RLS pada:
--      - `public.profiles` (siswa hanya baca/ubah miliknya sendiri + profil
--        guru rombelnya; guru baca rombelnya sendiri; BUKAN semua siswa)
--      - `public.user_sync_state` (menghapus policy `using (true)` berbahaya!)
--      - `public.ai_chat_sessions` & `public.chat_sessions` (isolasi per user)
--      - `storage.objects` bucket `avatars` (tulis/hapus hanya folder `<uid>/`)
--   3. RPC Aman:
--      - `public.get_leaderboard_public`: Papan Peringkat bebas PII (tanpa
--        email/NIP/NUPTK) agar Leaderboard tetap bekerja dengan RLS ketat.
--      - Penguatan `get_school_students_overview` & `get_school_student_detail`
--        dengan normalisasi spasi ganda + huruf besar/kecil serta REVOKE anon.
-- ============================================================================

-- ============================================================================
-- 1. TRIGGER ANTI-MASS ASSIGNMENT PADA public.profiles
-- ============================================================================
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_jwt_role text := coalesce(auth.role(), '');
  v_auth_email text;
  v_meta_role text;
begin
  -- Izinkan admin / SQL Editor (`postgres`, `supabase_admin`) dan backend `service_role`
  if v_jwt_role = 'service_role' or current_user in ('postgres', 'supabase_admin', 'supabase_auth_admin') then
    if v_jwt_role not in ('authenticated', 'anon') then
      return new;
    end if;
  end if;

  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      raise exception 'Akses ditolak: kolom role tidak dapat diubah langsung oleh pengguna.'
        using errcode = '42501';
    end if;

    if new.verification_status is distinct from old.verification_status then
      raise exception 'Akses ditolak: kolom verification_status hanya dapat diubah oleh admin.'
        using errcode = '42501';
    end if;

    if new.verification_method is distinct from old.verification_method then
      raise exception 'Akses ditolak: kolom verification_method hanya dapat diubah oleh admin.'
        using errcode = '42501';
    end if;

    return new;
  end if;

  if tg_op = 'INSERT' then
    -- Ambil email & metadata asli dari auth.users agar tidak bisa dipalsukan dari payload klien
    select
      lower(trim(coalesce(u.email, ''))),
      lower(trim(coalesce(u.raw_user_meta_data->>'role', 'student')))
      into v_auth_email, v_meta_role
    from auth.users u
    where u.id::text = new.id::text
    limit 1;

    -- Cegah user siswa mendaftarkan diri sebagai guru saat INSERT manual
    if new.role = 'teacher' and coalesce(v_meta_role, 'student') <> 'teacher' then
      raise exception 'Akses ditolak: pembuatan profil role teacher tidak sesuai metadata pendaftaran.'
        using errcode = '42501';
    end if;

    -- Cegah self-verification palsu saat INSERT (hanya otomatis 'verified' jika email resmi @guru.*.belajar.id)
    if new.verification_status = 'verified' then
      if not (coalesce(v_auth_email, '') ~* '^[a-z0-9._%+-]+@guru\.[a-z0-9.-]+\.belajar\.id$') then
        raise exception 'Akses ditolak: status verified hanya diberikan otomatis untuk email @guru.*.belajar.id atau oleh admin.'
          using errcode = '42501';
      end if;
      new.verification_method := 'belajar_id';
    end if;

    return new;
  end if;

  return new;
end;
$$;

do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'profiles') then
    drop trigger if exists trg_protect_profile_privileged_columns on public.profiles;
    create trigger trg_protect_profile_privileged_columns
      before insert or update on public.profiles
      for each row execute function public.protect_profile_privileged_columns();
  end if;
end $$;

-- ============================================================================
-- 2. HELPER SECURITY DEFINER (ANTI-RECURSION RLS 42P17 & ANTI TYPE MISMATCH 42883)
--    + STRICT ANTI-IDOR RLS PADA public.profiles
-- ============================================================================
create or replace function public.can_view_profile_via_class(
  p_viewer_id text,
  p_target_profile_id text
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_viewer_id is null or p_target_profile_id is null then
    return false;
  end if;
  if to_regclass('public.classes') is null or to_regclass('public.class_members') is null then
    return false;
  end if;

  return exists (
    select 1
    from public.classes c
    join public.class_members cm on cm.class_id::text = c.id::text
    where (cm.student_id::text = p_viewer_id and c.teacher_id::text = p_target_profile_id)
       or (c.teacher_id::text = p_viewer_id and cm.student_id::text = p_target_profile_id)
  );
end;
$$;

revoke all on function public.can_view_profile_via_class(text, text) from public, anon;
grant execute on function public.can_view_profile_via_class(text, text) to authenticated;

create or replace function public.is_teacher_of_student(
  p_teacher_id text,
  p_student_id text
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_teacher_id is null or p_student_id is null then
    return false;
  end if;
  if to_regclass('public.classes') is null or to_regclass('public.class_members') is null then
    return false;
  end if;

  return exists (
    select 1
    from public.classes c
    join public.class_members cm on cm.class_id::text = c.id::text
    where c.teacher_id::text = p_teacher_id
      and cm.student_id::text = p_student_id
  );
end;
$$;

revoke all on function public.is_teacher_of_student(text, text) from public, anon;
grant execute on function public.is_teacher_of_student(text, text) to authenticated;

do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'profiles') then
    alter table public.profiles enable row level security;

    drop policy if exists "profiles_select_authenticated" on public.profiles;
    drop policy if exists "profiles_select_all" on public.profiles;
    drop policy if exists "profiles_select_public" on public.profiles;
    drop policy if exists "profiles_teacher_read_class_students" on public.profiles;
    drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
    drop policy if exists "Users can insert their own profile." on public.profiles;
    drop policy if exists "Users can update own profile." on public.profiles;
    drop policy if exists "profiles_select_own_or_class_scope" on public.profiles;
    create policy "profiles_select_own_or_class_scope"
      on public.profiles for select
      to authenticated
      using (
        auth.uid()::text = id::text
        or public.can_view_profile_via_class(auth.uid()::text, id::text)
      );

    drop policy if exists "profiles_insert_own" on public.profiles;
    create policy "profiles_insert_own"
      on public.profiles for insert
      to authenticated
      with check (auth.uid()::text = id::text);

    drop policy if exists "profiles_update_own" on public.profiles;
    create policy "profiles_update_own"
      on public.profiles for update
      to authenticated
      using (auth.uid()::text = id::text)
      with check (auth.uid()::text = id::text);

    drop policy if exists "profiles_delete_own" on public.profiles;
    create policy "profiles_delete_own"
      on public.profiles for delete
      to authenticated
      using (auth.uid()::text = id::text);
  end if;
end $$;

-- ============================================================================
-- 3. STRICT ANTI-IDOR RLS PADA user_sync_state, ai_chat_sessions, chat_sessions
--    (MENGHAPUS policy `using (true)` lama yang berbahaya!)
-- ============================================================================
do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'user_sync_state') then
    alter table public.user_sync_state enable row level security;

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
      using (
        auth.uid()::text = user_id::text
        or public.is_teacher_of_student(auth.uid()::text, user_id::text)
      );

    create policy "user_sync_state_insert_own"
      on public.user_sync_state for insert
      to authenticated
      with check (auth.uid()::text = user_id::text);

    create policy "user_sync_state_update_own"
      on public.user_sync_state for update
      to authenticated
      using (auth.uid()::text = user_id::text)
      with check (auth.uid()::text = user_id::text);

    create policy "user_sync_state_delete_own"
      on public.user_sync_state for delete
      to authenticated
      using (auth.uid()::text = user_id::text);
  end if;

  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'ai_chat_sessions') then
    alter table public.ai_chat_sessions enable row level security;
    drop policy if exists "ai_chat_sessions_select_all" on public.ai_chat_sessions;
    drop policy if exists "ai_chat_sessions_insert_all" on public.ai_chat_sessions;
    drop policy if exists "ai_chat_sessions_update_all" on public.ai_chat_sessions;
    drop policy if exists "ai_chat_sessions_delete_all" on public.ai_chat_sessions;
    drop policy if exists "ai_chat_sessions_own_all" on public.ai_chat_sessions;

    create policy "ai_chat_sessions_own_all"
      on public.ai_chat_sessions for all
      to authenticated
      using (auth.uid()::text = user_id::text)
      with check (auth.uid()::text = user_id::text);
  end if;

  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'chat_sessions') then
    alter table public.chat_sessions enable row level security;
    drop policy if exists "chat_sessions_select_all" on public.chat_sessions;
    drop policy if exists "chat_sessions_insert_all" on public.chat_sessions;
    drop policy if exists "chat_sessions_update_all" on public.chat_sessions;
    drop policy if exists "chat_sessions_delete_all" on public.chat_sessions;
    drop policy if exists "chat_sessions_own_all" on public.chat_sessions;

    create policy "chat_sessions_own_all"
      on public.chat_sessions for all
      to authenticated
      using (auth.uid()::text = user_id::text)
      with check (auth.uid()::text = user_id::text);
  end if;
end $$;

-- ============================================================================
-- 4. HARDENING STORAGE BUCKET `avatars` (MIME ketat, maks 2 MB, isolasi folder)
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

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_public_insert" on storage.objects;
drop policy if exists "avatars_auth_insert_own" on storage.objects;
create policy "avatars_auth_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_public_update" on storage.objects;
drop policy if exists "avatars_auth_update_own" on storage.objects;
create policy "avatars_auth_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_public_delete" on storage.objects;
drop policy if exists "avatars_auth_delete_own" on storage.objects;
create policy "avatars_auth_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- 5. RPC PAPAN PERINGKAT BEBAS PII (`get_leaderboard_public`)
--    Memungkinkan Leaderboard Web/Mobile/Landing Page berjalan mulus walau
--    RLS `public.profiles` terkunci ketat per user (tanpa membocorkan email/NIP).
-- ============================================================================
create or replace function public.get_leaderboard_public(
  p_grade int default null,
  p_limit int default 200
)
returns table (
  id uuid,
  full_name text,
  school text,
  grade int,
  xp_total bigint,
  streak_days int,
  avatar_url text,
  avatar_config jsonb
)
language sql
security definer
set search_path = public
as $$
  select
    p.id,
    coalesce(nullif(p.full_name, ''), 'Pendaki EkoPuncak') as full_name,
    coalesce(nullif(p.school, ''), 'SMA Indonesia') as school,
    coalesce(p.grade, 11)::int as grade,
    greatest(coalesce(p.xp_total, 0), coalesce(u.xp_total, 0))::bigint as xp_total,
    greatest(coalesce(p.streak_days, 0), coalesce(u.streak_days, 0))::int as streak_days,
    coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), '') as avatar_url,
    coalesce(u.avatar_config, p.avatar_config, '{}'::jsonb) as avatar_config
  from public.profiles p
  left join public.user_sync_state u on u.user_id::text = p.id::text
  where coalesce(p.role, 'student') = 'student'
    and (p_grade is null or coalesce(p.grade, 11) = p_grade)
  order by greatest(coalesce(p.xp_total, 0), coalesce(u.xp_total, 0)) desc, p.full_name asc
  limit greatest(1, least(coalesce(p_limit, 200), 200));
$$;

revoke all on function public.get_leaderboard_public(int, int) from public;
grant execute on function public.get_leaderboard_public(int, int) to anon, authenticated;

-- ============================================================================
-- 6. PENGUATAN ISOLASI SEKOLAH (NORMALISASI SPASI GANDA + REVOKE ANON)
--    PADA RPC PORTAL GURU (`get_school_students_overview` & `get_school_student_detail`)
-- ============================================================================
create or replace function public.normalize_school_key(p_school text)
returns text
language sql
immutable
as $$
  select lower(regexp_replace(trim(coalesce(p_school, '')), '\s+', ' ', 'g'));
$$;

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
  v_teacher_school_key text;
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

  v_teacher_school_key := public.normalize_school_key(v_teacher_school);
  if v_teacher_school_key = '' then
    return jsonb_build_object('ok', false, 'error', 'Nama sekolah pada profil guru belum diisi.');
  end if;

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
      and public.normalize_school_key(coalesce(nullif(p.school, ''), nullif(u.school, ''), '')) = v_teacher_school_key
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
              or (jsonb_typeof(e.value->'stars') = 'number' and (e.value->>'stars')::int >= 1)
              or (jsonb_typeof(e.value->'completedPos') = 'array' and jsonb_array_length(e.value->'completedPos') >= 3)
              or (jsonb_typeof(e.value->'completedPos') = 'number' and (e.value->>'completedPos')::int >= 3)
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

revoke all on function public.get_school_students_overview(int) from public, anon;
grant execute on function public.get_school_students_overview(int) to authenticated;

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
  v_teacher_school_key text;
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

  v_teacher_school_key := public.normalize_school_key(v_teacher_school);
  if v_role is distinct from 'teacher' or v_teacher_school_key = '' then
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
  left join public.user_sync_state u on u.user_id::text = p.id::text
  where p.id::text = p_student_id::text
    and p.role = 'student'
    and public.normalize_school_key(coalesce(nullif(p.school, ''), nullif(u.school, ''), '')) = v_teacher_school_key
  limit 1;

  if v_student is null then
    return jsonb_build_object('ok', false, 'error', 'Data siswa tidak ditemukan atau bukan berasal dari sekolah Anda.');
  end if;

  return jsonb_build_object('ok', true, 'student', v_student);
end;
$$;

revoke all on function public.get_school_student_detail(uuid) from public, anon;
grant execute on function public.get_school_student_detail(uuid) to authenticated;
