-- EkoPuncak v1.5.8 (Tahap 1): Mode Ujian Aman (Exam Guard ala GO Expert)
-- Idempotent migration for public.teacher_assignments, public.exam_guard_sessions,
-- strict RLS policies, submission lock guard trigger, and 4 SECURITY DEFINER RPCs.
-- Safe to run multiple times in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Kolom Konfigurasi Exam Guard pada public.teacher_assignments
-- ============================================================================
alter table if exists public.teacher_assignments
  add column if not exists exam_guard_enabled boolean not null default false,
  add column if not exists exam_guard_max_violations integer not null default 3,
  add column if not exists exam_guard_lock_action text not null default 'lock',
  add column if not exists exam_guard_require_app boolean not null default false,
  add column if not exists exam_guard_shuffle_questions boolean not null default false,
  add column if not exists exam_guard_shuffle_options boolean not null default false;

-- Normalisasi nilai defensif bila kolom sudah ada sebelumnya
update public.teacher_assignments
set exam_guard_max_violations = 3
where exam_guard_max_violations is null
   or exam_guard_max_violations < 1
   or exam_guard_max_violations > 10;

update public.teacher_assignments
set exam_guard_lock_action = 'lock'
where exam_guard_lock_action is null
   or exam_guard_lock_action not in ('lock', 'auto_submit');

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'teacher_assignments_exam_guard_max_violations_check'
      and conrelid = 'public.teacher_assignments'::regclass
  ) then
    alter table public.teacher_assignments
      add constraint teacher_assignments_exam_guard_max_violations_check
      check (exam_guard_max_violations between 1 and 10);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'teacher_assignments_exam_guard_lock_action_check'
      and conrelid = 'public.teacher_assignments'::regclass
  ) then
    alter table public.teacher_assignments
      add constraint teacher_assignments_exam_guard_lock_action_check
      check (exam_guard_lock_action in ('lock', 'auto_submit'));
  end if;
end $$;

create index if not exists idx_teacher_assignments_exam_guard
  on public.teacher_assignments (class_id, exam_guard_enabled)
  where exam_guard_enabled = true;

-- ============================================================================
-- 2. Tabel Pelacakan Sesi Ujian Aman: public.exam_guard_sessions
-- ============================================================================
create table if not exists public.exam_guard_sessions (
  id                       uuid primary key default gen_random_uuid(),
  assignment_id            uuid not null references public.teacher_assignments(id) on delete cascade,
  student_id               uuid not null references auth.users(id) on delete cascade,
  started_at               timestamptz not null default now(),
  expires_at               timestamptz not null,
  violation_count          integer not null default 0
                           constraint exam_guard_sessions_violation_count_check
                           check (violation_count >= 0),
  extra_violations_granted integer not null default 0
                           constraint exam_guard_sessions_extra_violations_check
                           check (extra_violations_granted >= 0),
  violation_events         jsonb not null default '[]'::jsonb
                           constraint exam_guard_sessions_events_array_check
                           check (jsonb_typeof(violation_events) = 'array'),
  draft_answers            jsonb not null default '{}'::jsonb
                           constraint exam_guard_sessions_draft_object_check
                           check (jsonb_typeof(draft_answers) = 'object'),
  status                   text not null default 'in_progress'
                           constraint exam_guard_sessions_status_check
                           check (status in ('in_progress', 'kicked', 'locked', 'submitted', 'auto_submitted')),
  locked_at                timestamptz null,
  unlocked_at              timestamptz null,
  unlocked_by              uuid null,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  constraint exam_guard_sessions_assignment_student_unique unique (assignment_id, student_id)
);

create index if not exists idx_exam_guard_sessions_assignment_status
  on public.exam_guard_sessions (assignment_id, status, updated_at desc);

create index if not exists idx_exam_guard_sessions_student
  on public.exam_guard_sessions (student_id, updated_at desc);

-- ============================================================================
-- 3. Helper Kepemilikan Tugas (SECURITY DEFINER, non-recursive)
-- ============================================================================
create or replace function public.is_teacher_of_assignment(p_user_id text, p_assignment_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.teacher_assignments ta
    left join public.classes c on c.id = ta.class_id
    where ta.id = p_assignment_id
      and (
        ta.teacher_id::text = p_user_id
        or c.teacher_id::text = p_user_id
      )
  );
$$;

revoke all on function public.is_teacher_of_assignment(text, uuid) from public, anon;
grant execute on function public.is_teacher_of_assignment(text, uuid) to authenticated;

-- ============================================================================
-- 4. RLS Ketat pada public.exam_guard_sessions
--    Siswa & Guru HANYA boleh SELECT lewat Data API.
--    Seluruh INSERT / UPDATE / DELETE ditolak dari klien (hanya lewat RPC aman).
-- ============================================================================
alter table public.exam_guard_sessions enable row level security;

revoke all on table public.exam_guard_sessions from public, anon, authenticated;
grant select on table public.exam_guard_sessions to authenticated;

drop policy if exists "exam_guard_sessions_select_student_own" on public.exam_guard_sessions;
create policy "exam_guard_sessions_select_student_own"
  on public.exam_guard_sessions for select
  to authenticated
  using ((select auth.uid()) = student_id);

drop policy if exists "exam_guard_sessions_select_teacher_owner" on public.exam_guard_sessions;
create policy "exam_guard_sessions_select_teacher_owner"
  on public.exam_guard_sessions for select
  to authenticated
  using (public.is_teacher_of_assignment((select auth.uid())::text, assignment_id));

-- ============================================================================
-- 5. Sinkronisasi & Proteksi Trigger pada public.assignment_submissions
--    - Mencegah siswa yang berstatus 'locked' mengumpulkan nilai lewat DevTools.
--    - Otomatis menandai sesi Exam Guard menjadi 'submitted' / 'auto_submitted'
--      saat pengumpulan resmi berhasil disimpan.
-- ============================================================================
create or replace function public.guard_assignment_submission_exam_lock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guard_enabled boolean := false;
  v_status text;
begin
  select coalesce(ta.exam_guard_enabled, false)
    into v_guard_enabled
  from public.teacher_assignments ta
  where ta.id = new.assignment_id
  limit 1;

  if not v_guard_enabled then
    return new;
  end if;

  select s.status
    into v_status
  from public.exam_guard_sessions s
  where s.assignment_id = new.assignment_id
    and s.student_id::text = new.student_id::text
  limit 1;

  if v_status = 'locked' then
    raise exception 'Akses ditolak: sesi ujian sedang terkunci. Tunggu guru membuka kunci terlebih dahulu.'
      using errcode = '42501';
  end if;

  if v_status = 'submitted' or (tg_op = 'UPDATE' and v_status = 'auto_submitted') then
    raise exception 'Akses ditolak: ujian aman ini sudah dikumpulkan dan tidak dapat diubah lagi.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create or replace function public.sync_exam_guard_session_after_submission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
begin
  update public.exam_guard_sessions s
     set status = case
                    when s.status = 'auto_submitted' then 'auto_submitted'
                    when v_now >= (s.expires_at - interval '2 seconds') then 'auto_submitted'
                    else 'submitted'
                  end,
         updated_at = v_now
   where s.assignment_id = new.assignment_id
     and s.student_id::text = new.student_id::text
     and s.status in ('in_progress', 'kicked', 'auto_submitted');

  return new;
end;
$$;

do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'assignment_submissions') then
    drop trigger if exists trg_guard_assignment_submission_exam_lock on public.assignment_submissions;
    create trigger trg_guard_assignment_submission_exam_lock
      before insert or update on public.assignment_submissions
      for each row execute function public.guard_assignment_submission_exam_lock();

    drop trigger if exists trg_sync_exam_guard_session_after_submission on public.assignment_submissions;
    create trigger trg_sync_exam_guard_session_after_submission
      after insert or update on public.assignment_submissions
      for each row execute function public.sync_exam_guard_session_after_submission();
  end if;
end $$;

-- ============================================================================
-- 6. 4 RPC Aman Exam Guard (SECURITY DEFINER, SET search_path = public)
-- ============================================================================

-- 6A. Mulai atau Lanjutkan Sesi Ujian Aman
create or replace function public.start_or_resume_exam_session(
  p_assignment_id uuid,
  p_platform text default 'web'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_asg record;
  v_sess public.exam_guard_sessions%rowtype;
  v_has_sess boolean := false;
  v_has_sub boolean := false;
  v_duration integer;
  v_expires_at timestamptz;
  v_eff_max integer;
  v_remaining integer;
  v_platform text := left(coalesce(nullif(trim(p_platform), ''), 'web'), 40);
begin
  if v_uid is null then
    return jsonb_build_object(
      'ok', false,
      'code', 'NOT_AUTHENTICATED',
      'server_now', v_now,
      'error', 'Sesi login tidak ditemukan. Silakan masuk kembali.'
    );
  end if;

  if p_assignment_id is null then
    return jsonb_build_object(
      'ok', false,
      'code', 'INVALID_ASSIGNMENT',
      'server_now', v_now,
      'error', 'ID tugas tidak valid.'
    );
  end if;

  select
    ta.id,
    ta.class_id,
    ta.teacher_id,
    ta.is_published,
    ta.due_at,
    ta.duration_minutes,
    ta.exam_guard_enabled,
    ta.exam_guard_max_violations,
    ta.exam_guard_lock_action,
    ta.exam_guard_require_app,
    ta.exam_guard_shuffle_questions,
    ta.exam_guard_shuffle_options
    into v_asg
  from public.teacher_assignments ta
  where ta.id = p_assignment_id
    and ta.is_published = true
  limit 1;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'code', 'ASSIGNMENT_NOT_FOUND',
      'server_now', v_now,
      'error', 'Tugas atau ujian tidak ditemukan.'
    );
  end if;

  if not exists (
    select 1
    from public.class_members cm
    where cm.class_id = v_asg.class_id
      and cm.student_id::text = v_uid::text
  ) then
    return jsonb_build_object(
      'ok', false,
      'code', 'NOT_CLASS_MEMBER',
      'server_now', v_now,
      'error', 'Akses ditolak. Kamu tidak terdaftar sebagai anggota kelas untuk ujian ini.'
    );
  end if;

  select *
    into v_sess
  from public.exam_guard_sessions s
  where s.assignment_id = p_assignment_id
    and s.student_id = v_uid
  for update;
  v_has_sess := found;

  if v_has_sess then
    v_eff_max := coalesce(v_asg.exam_guard_max_violations, 3) + coalesce(v_sess.extra_violations_granted, 0);
    v_remaining := greatest(0, v_eff_max - coalesce(v_sess.violation_count, 0));

    if v_sess.status in ('submitted', 'auto_submitted') then
      return jsonb_build_object(
        'ok', false,
        'code', 'ALREADY_SUBMITTED',
        'status', v_sess.status,
        'server_now', v_now,
        'effective_max_violations', v_eff_max,
        'remaining_violations', v_remaining,
        'session', to_jsonb(v_sess),
        'error', 'Ujian ini sudah dikumpulkan sebelumnya.'
      );
    end if;

    if v_sess.status = 'locked' then
      return jsonb_build_object(
        'ok', false,
        'code', 'SESSION_LOCKED',
        'status', 'locked',
        'server_now', v_now,
        'effective_max_violations', v_eff_max,
        'remaining_violations', 0,
        'session', to_jsonb(v_sess),
        'error', 'Sesi ujianmu sedang terkunci karena mencapai batas keluar layar. Minta guru untuk membuka kunci.'
      );
    end if;

    if v_now >= v_sess.expires_at then
      update public.exam_guard_sessions
         set status = 'auto_submitted',
             updated_at = v_now
       where id = v_sess.id
      returning * into v_sess;

      return jsonb_build_object(
        'ok', false,
        'code', 'TIME_EXPIRED',
        'expired', true,
        'status', v_sess.status,
        'server_now', v_now,
        'effective_max_violations', v_eff_max,
        'remaining_violations', v_remaining,
        'session', to_jsonb(v_sess),
        'error', 'Waktu pengerjaan ujian telah habis.'
      );
    end if;

    -- Jika sebelumnya 'kicked' dan masih memiliki kuota, kembalikan ke 'in_progress' saat dilanjutkan
    if v_sess.status = 'kicked' then
      if v_sess.violation_count >= v_eff_max then
        update public.exam_guard_sessions
           set status = case when v_asg.exam_guard_lock_action = 'auto_submit' then 'auto_submitted' else 'locked' end,
               locked_at = case when v_asg.exam_guard_lock_action = 'auto_submit' then locked_at else v_now end,
               updated_at = v_now
         where id = v_sess.id
        returning * into v_sess;

        return jsonb_build_object(
          'ok', false,
          'code', case when v_sess.status = 'auto_submitted' then 'AUTO_SUBMITTED' else 'SESSION_LOCKED' end,
          'status', v_sess.status,
          'server_now', v_now,
          'effective_max_violations', v_eff_max,
          'remaining_violations', 0,
          'session', to_jsonb(v_sess),
          'error', 'Batas toleransi keluar layar telah tercapai.'
        );
      end if;

      update public.exam_guard_sessions
         set status = 'in_progress',
             updated_at = v_now
       where id = v_sess.id
      returning * into v_sess;
    end if;

    return jsonb_build_object(
      'ok', true,
      'resumed', true,
      'expired', false,
      'platform', v_platform,
      'server_now', v_now,
      'effective_max_violations', v_eff_max,
      'remaining_violations', v_remaining,
      'session', to_jsonb(v_sess)
    );
  end if;

  -- Belum ada sesi: pastikan belum pernah mengumpulkan bila mode ujian aman aktif
  if coalesce(v_asg.exam_guard_enabled, false) then
    select exists (
      select 1
      from public.assignment_submissions sub
      where sub.assignment_id = p_assignment_id
        and sub.student_id::text = v_uid::text
    ) into v_has_sub;

    if v_has_sub then
      return jsonb_build_object(
        'ok', false,
        'code', 'ALREADY_SUBMITTED',
        'status', 'submitted',
        'server_now', v_now,
        'error', 'Ujian ini sudah pernah kamu kumpulkan.'
      );
    end if;
  end if;

  if v_asg.due_at is not null and v_now >= v_asg.due_at then
    return jsonb_build_object(
      'ok', false,
      'code', 'DEADLINE_PASSED',
      'expired', true,
      'server_now', v_now,
      'error', 'Tenggat waktu ujian ini sudah berakhir.'
    );
  end if;

  v_duration := case
    when coalesce(v_asg.duration_minutes, 0) > 0 then v_asg.duration_minutes
    else 60
  end;

  v_expires_at := case
    when v_asg.due_at is not null then least(v_now + make_interval(mins => v_duration), v_asg.due_at)
    else v_now + make_interval(mins => v_duration)
  end;

  insert into public.exam_guard_sessions (
    assignment_id,
    student_id,
    started_at,
    expires_at,
    violation_count,
    extra_violations_granted,
    violation_events,
    draft_answers,
    status,
    created_at,
    updated_at
  )
  values (
    p_assignment_id,
    v_uid,
    v_now,
    v_expires_at,
    0,
    0,
    '[]'::jsonb,
    '{}'::jsonb,
    'in_progress',
    v_now,
    v_now
  )
  on conflict (assignment_id, student_id) do update
    set updated_at = v_now
  returning * into v_sess;

  v_eff_max := coalesce(v_asg.exam_guard_max_violations, 3) + coalesce(v_sess.extra_violations_granted, 0);
  v_remaining := greatest(0, v_eff_max - coalesce(v_sess.violation_count, 0));

  return jsonb_build_object(
    'ok', true,
    'resumed', false,
    'expired', false,
    'platform', v_platform,
    'server_now', v_now,
    'effective_max_violations', v_eff_max,
    'remaining_violations', v_remaining,
    'session', to_jsonb(v_sess)
  );
end;
$$;

revoke all on function public.start_or_resume_exam_session(uuid, text) from public, anon;
grant execute on function public.start_or_resume_exam_session(uuid, text) to authenticated;

-- 6B. Simpan Draft Jawaban Ter-kanonik Siswa
create or replace function public.save_exam_guard_draft(
  p_assignment_id uuid,
  p_draft_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_sess public.exam_guard_sessions%rowtype;
  v_clean_draft jsonb := coalesce(p_draft_answers, '{}'::jsonb);
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'code', 'NOT_AUTHENTICATED', 'server_now', v_now, 'error', 'Sesi login tidak ditemukan.');
  end if;

  if jsonb_typeof(v_clean_draft) <> 'object' then
    return jsonb_build_object('ok', false, 'code', 'INVALID_DRAFT', 'server_now', v_now, 'error', 'Format draft jawaban harus berupa objek JSON.');
  end if;

  if pg_column_size(v_clean_draft) > 262144 then
    return jsonb_build_object('ok', false, 'code', 'DRAFT_TOO_LARGE', 'server_now', v_now, 'error', 'Ukuran draft jawaban melebihi batas aman.');
  end if;

  select *
    into v_sess
  from public.exam_guard_sessions s
  where s.assignment_id = p_assignment_id
    and s.student_id = v_uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'SESSION_NOT_FOUND', 'server_now', v_now, 'error', 'Sesi ujian aktif tidak ditemukan.');
  end if;

  if v_sess.status not in ('in_progress', 'kicked') then
    return jsonb_build_object(
      'ok', false,
      'code', 'SESSION_NOT_EDITABLE',
      'status', v_sess.status,
      'server_now', v_now,
      'error', 'Sesi ujian tidak lagi dapat menyimpan jawaban sementara.'
    );
  end if;

  if v_now >= v_sess.expires_at then
    update public.exam_guard_sessions
       set status = 'auto_submitted',
           updated_at = v_now
     where id = v_sess.id
    returning * into v_sess;

    return jsonb_build_object(
      'ok', false,
      'code', 'TIME_EXPIRED',
      'expired', true,
      'status', v_sess.status,
      'server_now', v_now,
      'error', 'Waktu pengerjaan ujian telah habis.'
    );
  end if;

  update public.exam_guard_sessions
     set draft_answers = v_clean_draft,
         updated_at = v_now
   where id = v_sess.id
  returning * into v_sess;

  return jsonb_build_object(
    'ok', true,
    'status', v_sess.status,
    'server_now', v_now,
    'updated_at', v_sess.updated_at
  );
end;
$$;

revoke all on function public.save_exam_guard_draft(uuid, jsonb) from public, anon;
grant execute on function public.save_exam_guard_draft(uuid, jsonb) to authenticated;

-- 6C. Catat Pelanggaran Keluar Layar Secara Atomik di Server
create or replace function public.record_exam_violation(
  p_assignment_id uuid,
  p_reason text,
  p_platform text default 'web',
  p_draft_answers jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_asg record;
  v_sess public.exam_guard_sessions%rowtype;
  v_eff_max integer;
  v_new_count integer;
  v_next_status text;
  v_reason text := left(coalesce(nullif(trim(p_reason), ''), 'left_exam_screen'), 120);
  v_platform text := left(coalesce(nullif(trim(p_platform), ''), 'web'), 40);
  v_new_events jsonb;
  v_next_draft jsonb;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'code', 'NOT_AUTHENTICATED', 'server_now', v_now, 'error', 'Sesi login tidak ditemukan.');
  end if;

  select
    ta.id,
    ta.class_id,
    ta.exam_guard_enabled,
    ta.exam_guard_max_violations,
    ta.exam_guard_lock_action
    into v_asg
  from public.teacher_assignments ta
  where ta.id = p_assignment_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'ASSIGNMENT_NOT_FOUND', 'server_now', v_now, 'error', 'Tugas tidak ditemukan.');
  end if;

  select *
    into v_sess
  from public.exam_guard_sessions s
  where s.assignment_id = p_assignment_id
    and s.student_id = v_uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'SESSION_NOT_FOUND', 'server_now', v_now, 'error', 'Sesi ujian belum dimulai.');
  end if;

  v_eff_max := coalesce(v_asg.exam_guard_max_violations, 3) + coalesce(v_sess.extra_violations_granted, 0);

  if v_sess.status in ('submitted', 'auto_submitted') then
    return jsonb_build_object(
      'ok', false,
      'code', 'ALREADY_SUBMITTED',
      'status', v_sess.status,
      'server_now', v_now,
      'effective_max_violations', v_eff_max,
      'remaining_violations', greatest(0, v_eff_max - v_sess.violation_count),
      'session', to_jsonb(v_sess),
      'error', 'Ujian sudah dikumpulkan.'
    );
  end if;

  v_next_draft := case
    when p_draft_answers is not null
         and jsonb_typeof(p_draft_answers) = 'object'
         and pg_column_size(p_draft_answers) <= 262144
      then p_draft_answers
    else v_sess.draft_answers
  end;

  -- Anti-double-count tingkat server:
  -- Jika status sudah 'locked' atau sedang 'kicked' (belum menekan Lanjutkan Ujian),
  -- simpan draft terbaru bila ada tanpa menambah hitungan pelanggaran ganda.
  if v_sess.status in ('kicked', 'locked') then
    if v_next_draft is distinct from v_sess.draft_answers then
      update public.exam_guard_sessions
         set draft_answers = v_next_draft,
             updated_at = v_now
       where id = v_sess.id
      returning * into v_sess;
    end if;

    return jsonb_build_object(
      'ok', true,
      'deduplicated', true,
      'status', v_sess.status,
      'violation_count', v_sess.violation_count,
      'effective_max_violations', v_eff_max,
      'remaining_violations', greatest(0, v_eff_max - v_sess.violation_count),
      'lock_action', coalesce(v_asg.exam_guard_lock_action, 'lock'),
      'server_now', v_now,
      'session', to_jsonb(v_sess)
    );
  end if;

  v_new_count := coalesce(v_sess.violation_count, 0) + 1;
  v_new_events := coalesce(v_sess.violation_events, '[]'::jsonb) || jsonb_build_array(
    jsonb_build_object(
      'at', v_now,
      'reason', v_reason,
      'platform', v_platform
    )
  );

  if v_now >= v_sess.expires_at then
    v_next_status := 'auto_submitted';
  elsif v_new_count >= v_eff_max then
    v_next_status := case
      when coalesce(v_asg.exam_guard_lock_action, 'lock') = 'auto_submit' then 'auto_submitted'
      else 'locked'
    end;
  else
    v_next_status := 'kicked';
  end if;

  update public.exam_guard_sessions
     set violation_count = v_new_count,
         violation_events = v_new_events,
         draft_answers = v_next_draft,
         status = v_next_status,
         locked_at = case when v_next_status = 'locked' then v_now else locked_at end,
         updated_at = v_now
   where id = v_sess.id
  returning * into v_sess;

  return jsonb_build_object(
    'ok', true,
    'deduplicated', false,
    'status', v_sess.status,
    'violation_count', v_sess.violation_count,
    'effective_max_violations', v_eff_max,
    'remaining_violations', greatest(0, v_eff_max - v_sess.violation_count),
    'lock_action', coalesce(v_asg.exam_guard_lock_action, 'lock'),
    'expired', (v_now >= v_sess.expires_at),
    'server_now', v_now,
    'session', to_jsonb(v_sess)
  );
end;
$$;

revoke all on function public.record_exam_violation(uuid, text, text, jsonb) from public, anon;
grant execute on function public.record_exam_violation(uuid, text, text, jsonb) to authenticated;

-- 6D. Buka Kunci Sesi Ujian Siswa (Khusus Guru Pemilik Tugas / Kelas)
create or replace function public.unlock_exam_session(
  p_assignment_id uuid,
  p_student_id uuid,
  p_extra_violations integer default 2,
  p_extra_minutes integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := now();
  v_asg record;
  v_sess public.exam_guard_sessions%rowtype;
  v_add_v integer := greatest(0, least(coalesce(p_extra_violations, 2), 20));
  v_add_m integer := greatest(0, least(coalesce(p_extra_minutes, 0), 180));
  v_new_extra integer;
  v_eff_max integer;
  v_new_expires timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'code', 'NOT_AUTHENTICATED', 'server_now', v_now, 'error', 'Sesi login tidak ditemukan.');
  end if;

  if p_assignment_id is null or p_student_id is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_PARAMS', 'server_now', v_now, 'error', 'Parameter tugas dan siswa wajib diisi.');
  end if;

  select
    ta.id,
    ta.class_id,
    ta.teacher_id,
    ta.exam_guard_max_violations
    into v_asg
  from public.teacher_assignments ta
  where ta.id = p_assignment_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'ASSIGNMENT_NOT_FOUND', 'server_now', v_now, 'error', 'Tugas tidak ditemukan.');
  end if;

  if not public.is_teacher_of_assignment(v_uid::text, p_assignment_id) then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN', 'server_now', v_now, 'error', 'Akses ditolak. Hanya guru pemilik kelas atau tugas yang dapat membuka kunci.');
  end if;

  select *
    into v_sess
  from public.exam_guard_sessions s
  where s.assignment_id = p_assignment_id
    and s.student_id = p_student_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'SESSION_NOT_FOUND', 'server_now', v_now, 'error', 'Sesi ujian siswa tidak ditemukan.');
  end if;

  if v_sess.status in ('submitted', 'auto_submitted') then
    return jsonb_build_object(
      'ok', false,
      'code', 'ALREADY_SUBMITTED',
      'status', v_sess.status,
      'server_now', v_now,
      'error', 'Sesi ujian ini sudah dikumpulkan sehingga tidak dapat dibuka kuncinya.'
    );
  end if;

  v_new_extra := coalesce(v_sess.extra_violations_granted, 0) + v_add_v;
  v_eff_max := coalesce(v_asg.exam_guard_max_violations, 3) + v_new_extra;

  -- Pastikan batas efektif selalu > violation_count agar siswa yang dibuka kuncinya benar-benar bisa lanjut
  if v_sess.violation_count >= v_eff_max then
    v_new_extra := (v_sess.violation_count - coalesce(v_asg.exam_guard_max_violations, 3)) + greatest(1, v_add_v);
    v_eff_max := coalesce(v_asg.exam_guard_max_violations, 3) + v_new_extra;
  end if;

  v_new_expires := case
    when v_add_m > 0 then greatest(v_sess.expires_at, v_now) + make_interval(mins => v_add_m)
    else v_sess.expires_at
  end;

  -- Catatan audit: violation_count dan violation_events TIDAK dihapus atau dinolkan
  update public.exam_guard_sessions
     set extra_violations_granted = v_new_extra,
         expires_at = v_new_expires,
         status = 'in_progress',
         unlocked_at = v_now,
         unlocked_by = v_uid,
         updated_at = v_now
   where id = v_sess.id
  returning * into v_sess;

  return jsonb_build_object(
    'ok', true,
    'status', v_sess.status,
    'violation_count', v_sess.violation_count,
    'extra_violations_granted', v_sess.extra_violations_granted,
    'effective_max_violations', v_eff_max,
    'remaining_violations', greatest(0, v_eff_max - v_sess.violation_count),
    'server_now', v_now,
    'session', to_jsonb(v_sess)
  );
end;
$$;

revoke all on function public.unlock_exam_session(uuid, uuid, integer, integer) from public, anon;
grant execute on function public.unlock_exam_session(uuid, uuid, integer, integer) to authenticated;

-- ============================================================================
-- 7. Registrasi Realtime (Opsional & Idempotent) + Refresh Schema Cache
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'exam_guard_sessions'
  ) then
    execute 'alter publication supabase_realtime add table public.exam_guard_sessions';
  end if;
exception when others then
  raise notice 'Realtime publication notice (exam_guard_sessions): %', sqlerrm;
end $$;

notify pgrst, 'reload schema';
