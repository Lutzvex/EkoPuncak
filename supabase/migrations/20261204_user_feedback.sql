-- User feedback archive table with strict insert-only per-user RLS.
-- Users can only insert rows belonging to their own auth.uid() and cannot read other users' feedback.

create table if not exists public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  user_email text not null default '',
  user_name text not null default '',
  user_role text not null default 'student' check (user_role in ('student', 'teacher')),
  category text not null check (category in ('feature', 'bug', 'content', 'other')),
  rating integer not null check (rating >= 1 and rating <= 5),
  message text not null check (char_length(trim(message)) >= 10 and char_length(trim(message)) <= 2000),
  platform text not null check (platform in ('web', 'desktop', 'mobile')),
  app_version text not null default '',
  current_view text not null default '',
  email_sent boolean not null default false,
  resend_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_feedback_user_created
  on public.user_feedback (user_id, created_at desc);

create index if not exists idx_user_feedback_created
  on public.user_feedback (created_at desc);

alter table public.user_feedback enable row level security;

revoke all on table public.user_feedback from public, anon;
grant insert on table public.user_feedback to authenticated;
grant all on table public.user_feedback to service_role;

drop policy if exists "user_feedback_select_all" on public.user_feedback;
drop policy if exists "user_feedback_select_own" on public.user_feedback;
drop policy if exists "user_feedback_update_own" on public.user_feedback;
drop policy if exists "user_feedback_delete_own" on public.user_feedback;
drop policy if exists "user_feedback_insert_own" on public.user_feedback;

create policy "user_feedback_insert_own"
  on public.user_feedback for insert
  to authenticated
  with check (auth.uid() = user_id);
