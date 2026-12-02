-- Idempotent migration for 7-tier Rank & Season ("Turun Kasta") system.
-- Adds season_xp, current_season_id, and season_history to public.profiles and
-- public.user_sync_state, backfills Season 1 safely, and updates public.get_leaderboard_public
-- without exposing PII or weakening RLS policies.

-- 1. Extend public.profiles with seasonal rank columns
alter table if exists public.profiles
  add column if not exists season_xp integer not null default 0,
  add column if not exists current_season_id text,
  add column if not exists season_history jsonb not null default '[]'::jsonb;

-- 2. Extend public.user_sync_state with seasonal rank columns
alter table if exists public.user_sync_state
  add column if not exists season_xp integer not null default 0,
  add column if not exists current_season_id text,
  add column if not exists season_history jsonb not null default '[]'::jsonb;

-- 3. Safe one-time legacy backfill into Season 1 (caps migrated season_xp at 14,999
--    while keeping permanent xp_total intact)
do $$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'profiles') then
    update public.profiles
       set current_season_id = 'S1-2026-12',
           season_xp = least(greatest(coalesce(xp_total, 0), 0), 14999)::integer
     where current_season_id is null;
  end if;

  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'user_sync_state') then
    update public.user_sync_state
       set current_season_id = 'S1-2026-12',
           season_xp = least(greatest(coalesce(xp_total, 0), 0), 14999)::integer
     where current_season_id is null;
  end if;
end $$;

-- 4. Index for fast seasonal leaderboard ordering per grade
create index if not exists idx_profiles_grade_season_xp
  on public.profiles (grade, season_xp desc, xp_total desc);

create index if not exists idx_user_sync_state_grade_season_xp
  on public.user_sync_state (grade, season_xp desc, xp_total desc);

-- 5. Recreate non-PII public leaderboard RPC with season_xp and current_season_id
drop function if exists public.get_leaderboard_public(int, int);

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
  season_xp integer,
  current_season_id text,
  streak_days int,
  avatar_url text,
  avatar_config jsonb
)
language sql
security definer
set search_path = public
as $$
  with ranked as (
    select
      p.id,
      coalesce(nullif(p.full_name, ''), 'Pendaki EkoPuncak') as full_name,
      coalesce(nullif(p.school, ''), 'SMA Indonesia') as school,
      coalesce(p.grade, 11)::int as grade,
      greatest(coalesce(p.xp_total, 0), coalesce(u.xp_total, 0))::bigint as xp_total,
      coalesce(nullif(u.current_season_id, ''), nullif(p.current_season_id, ''), 'S1-2026-12') as current_season_id,
      case
        when u.current_season_id is not null and p.current_season_id is not null and u.current_season_id = p.current_season_id
          then greatest(coalesce(p.season_xp, 0), coalesce(u.season_xp, 0))::integer
        when u.current_season_id is not null
          then greatest(coalesce(u.season_xp, 0), 0)::integer
        when p.current_season_id is not null
          then greatest(coalesce(p.season_xp, 0), 0)::integer
        else least(greatest(coalesce(p.xp_total, 0), coalesce(u.xp_total, 0), 0), 14999)::integer
      end as season_xp,
      greatest(coalesce(p.streak_days, 0), coalesce(u.streak_days, 0))::int as streak_days,
      coalesce(nullif(u.avatar_url, ''), nullif(p.avatar_url, ''), '') as avatar_url,
      coalesce(u.avatar_config, p.avatar_config, '{}'::jsonb) as avatar_config
    from public.profiles p
    left join public.user_sync_state u on u.user_id::text = p.id::text
    where coalesce(p.role, 'student') = 'student'
      and (p_grade is null or coalesce(p.grade, 11) = p_grade)
  )
  select
    r.id,
    r.full_name,
    r.school,
    r.grade,
    r.xp_total,
    r.season_xp,
    r.current_season_id,
    r.streak_days,
    r.avatar_url,
    r.avatar_config
  from ranked r
  order by r.season_xp desc, r.xp_total desc, r.full_name asc
  limit greatest(1, least(coalesce(p_limit, 200), 200));
$$;

revoke all on function public.get_leaderboard_public(int, int) from public;
grant execute on function public.get_leaderboard_public(int, int) to anon, authenticated;
