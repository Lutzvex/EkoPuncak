-- Permanent self-service account deletion RPC (`public.delete_own_account`)
-- Atomically deletes all user-owned data across `public.*` (child-before-parent, FK-safe)
-- and then permanently removes the account from `auth.users` (cascading `auth.identities`,
-- `auth.sessions`, `auth.refresh_tokens`, `auth.mfa_factors`, and `raw_user_meta_data`).
--
-- Security:
--   - `SECURITY DEFINER` with locked `search_path = public, auth`
--   - Validates `auth.uid() IS NOT NULL` (only deletes the caller's OWN account)
--   - `REVOKE ALL` from `public` and `anon`; `GRANT EXECUTE` strictly to `authenticated`
--   - Idempotent (`CREATE OR REPLACE FUNCTION`), safe to re-run in Supabase SQL Editor.

create or replace function public.delete_own_account()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_uid_text text;
  v_deleted_auth integer := 0;
  v_rec record;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Sesi pengguna tidak valid atau sudah berakhir.'
      using errcode = '28000';
  end if;

  v_uid_text := v_uid::text;

  -- Hapus seluruh baris milik pengguna di tabel-tabel public (urutan child -> parent agar bebas FK constraint).
  -- Memakai pengecekan to_regclass + information_schema agar kompatibel meski ada tabel opsional yang belum dibuat,
  -- dan perbandingan ::text agar aman untuk kolom bertipe uuid maupun text.
  for v_rec in
    select *
    from (
      values
        (1,  'assignment_submissions', 'student_id'),
        (2,  'class_members',          'student_id'),
        (3,  'class_announcements',    'teacher_id'),
        (4,  'teacher_assignments',    'teacher_id'),
        (5,  'classes',                'teacher_id'),
        (6,  'room_messages',          'user_id'),
        (7,  'study_rooms',            'host_id'),
        (8,  'ai_chat_sessions',       'user_id'),
        (9,  'chat_sessions',          'user_id'),
        (10, 'subchapter_results',     'user_id'),
        (11, 'user_question_attempts', 'user_id'),
        (12, 'challenge_scores',       'user_id'),
        (13, 'mountain_progress',      'user_id'),
        (14, 'user_learning_library',  'user_id'),
        (15, 'user_progress',          'user_id'),
        (16, 'user_sync_state',        'user_id'),
        (17, 'user_feedback',          'user_id'),
        (18, 'feedback',               'user_id'),
        (19, 'profiles',               'id')
    ) as t(ord, tbl_name, col_name)
    order by t.ord
  loop
    if to_regclass(format('public.%I', v_rec.tbl_name)) is not null
       and exists (
         select 1
         from information_schema.columns c
         where c.table_schema = 'public'
           and c.table_name = v_rec.tbl_name
           and c.column_name = v_rec.col_name
       )
    then
      execute format(
        'delete from public.%I where %I::text = $1',
        v_rec.tbl_name,
        v_rec.col_name
      ) using v_uid_text;
    end if;
  end loop;

  -- Hapus permanen akun dari auth.users (otomatis cascade ke auth.identities, auth.sessions,
  -- auth.refresh_tokens, auth.mfa_factors, serta menghapus raw_user_meta_data / state onboarding).
  delete from auth.users where id = v_uid;
  get diagnostics v_deleted_auth = row_count;

  if v_deleted_auth = 0 then
    raise exception 'AUTH_USER_NOT_FOUND: Akun tidak ditemukan di auth.users.'
      using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'ok', true,
    'deleted_user_id', v_uid_text,
    'deleted_at', now()
  );
end;
$$;

revoke all on function public.delete_own_account() from public;
revoke all on function public.delete_own_account() from anon;
grant execute on function public.delete_own_account() to authenticated;

-- Segarkan schema cache PostgREST agar RPC langsung dikenali tanpa menunggu restart
notify pgrst, 'reload schema';
