-- Idempotent migration: Rebalance Ekonomi EXP, Kurva Level 1-100, & 7 Kasta Liga (v1.5.9)
-- Safe for zero-downtime deployment (clients & api/public-leaderboard.js work identically before and after).
-- NEVER reduces, resets, or deletes xp_total, season_xp, or season_history on existing user rows.

-- 1. Pure deterministic Account Level 1-100 calculator (identical to Web & Mobile level-engine.js)
--    Formula: xp(level) = 500 * (level - 1) + 50 * (level - 1) * (level - 2)
--    Checkpoints: Lv. 1 = 0, Lv. 10 = 8100, Lv. 11 = 9500, Lv. 100 (MAX) = 534600
create or replace function public.compute_account_level_v159(p_xp_total bigint)
returns integer
language plpgsql
immutable
set search_path = public
as $$
declare
  v_xp bigint := greatest(coalesce(p_xp_total, 0), 0);
  v_d integer;
begin
  if v_xp <= 0 then
    return 1;
  end if;
  if v_xp >= 534600 then
    return 100;
  end if;

  -- Solve 50*d^2 + 450*d <= v_xp where d = level - 1 (0..99)
  v_d := floor((-9.0 + sqrt(81.0 + 4.0 * (v_xp::double precision / 50.0))) / 2.0)::integer;
  v_d := greatest(0, least(99, v_d));

  while v_d < 99 and (500 * (v_d + 1) + 50 * (v_d + 1) * v_d)::bigint <= v_xp loop
    v_d := v_d + 1;
  end loop;
  while v_d > 0 and (500 * v_d + 50 * v_d * (v_d - 1))::bigint > v_xp loop
    v_d := v_d - 1;
  end loop;

  return v_d + 1;
end;
$$;

-- 2. Pure deterministic 7-tier seasonal League calculator (identical to season-engine.js & api/public-leaderboard.js)
--    Thresholds (season_xp):
--      bronze   : 0 - 2,499
--      silver   : 2,500 - 7,499
--      gold     : 7,500 - 17,999
--      sapphire : 18,000 - 34,999
--      emerald  : 35,000 - 59,999
--      diamond  : 60,000 - 99,999
--      zenith   : 100,000+
create or replace function public.compute_league_tier_v159(p_season_xp integer)
returns table (
  tier_id text,
  tier_name text
)
language sql
immutable
set search_path = public
as $$
  select
    case
      when greatest(coalesce(p_season_xp, 0), 0) >= 100000 then 'zenith'
      when greatest(coalesce(p_season_xp, 0), 0) >= 60000  then 'diamond'
      when greatest(coalesce(p_season_xp, 0), 0) >= 35000  then 'emerald'
      when greatest(coalesce(p_season_xp, 0), 0) >= 18000  then 'sapphire'
      when greatest(coalesce(p_season_xp, 0), 0) >= 7500   then 'gold'
      when greatest(coalesce(p_season_xp, 0), 0) >= 2500   then 'silver'
      else 'bronze'
    end as tier_id,
    case
      when greatest(coalesce(p_season_xp, 0), 0) >= 100000 then 'Liga Zenit'
      when greatest(coalesce(p_season_xp, 0), 0) >= 60000  then 'Liga Berlian'
      when greatest(coalesce(p_season_xp, 0), 0) >= 35000  then 'Liga Zamrud'
      when greatest(coalesce(p_season_xp, 0), 0) >= 18000  then 'Liga Safir'
      when greatest(coalesce(p_season_xp, 0), 0) >= 7500   then 'Liga Emas'
      when greatest(coalesce(p_season_xp, 0), 0) >= 2500   then 'Liga Perak'
      else 'Liga Perunggu'
    end as tier_name;
$$;

revoke all on function public.compute_account_level_v159(bigint) from public;
grant execute on function public.compute_account_level_v159(bigint) to anon, authenticated;

revoke all on function public.compute_league_tier_v159(integer) from public;
grant execute on function public.compute_league_tier_v159(integer) to anon, authenticated;

-- 3. Update public.get_leaderboard_public (preserves exact return table signature; aligns null-season legacy cap to 34,999)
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
        else least(greatest(coalesce(p.xp_total, 0), coalesce(u.xp_total, 0), 0), 34999)::integer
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

-- 4. Update public.get_school_students_overview to use the calibrated 7-tier seasonal league & account level
--    (replaces legacy 5-tier 500/1500/3000/5000 thresholds while preserving strict school isolation and JSON keys)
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
      case
        when u.current_season_id is not null and p.current_season_id is not null and u.current_season_id = p.current_season_id
          then greatest(coalesce(p.season_xp, 0), coalesce(u.season_xp, 0))::integer
        when u.current_season_id is not null
          then greatest(coalesce(u.season_xp, 0), 0)::integer
        when p.current_season_id is not null
          then greatest(coalesce(p.season_xp, 0), 0)::integer
        else least(greatest(coalesce(u.xp_total, 0), coalesce(p.xp_total, 0), 0), 34999)::integer
      end as season_xp,
      greatest(coalesce(u.streak_days, 0), coalesce(p.streak_days, 0))::int as streak_days,
      coalesce(u.mountain_expedition_progress, u.study_state->'mountainExpeditionProgress', '{}'::jsonb) as mtn_prog,
      coalesce(u.question_attempts, '{}'::jsonb) as q_attempts,
      coalesce(u.chapter_quiz_scores, '{}'::jsonb) as ch_scores,
      coalesce(u.unlocked_badges, '[]'::jsonb) as badges_json,
      coalesce(u.updated_at, p.updated_at, p.created_at, now()) as last_active_at
    from public.profiles p
    left join public.user_sync_state u on u.user_id::text = p.id::text
    where p.role = 'student'
      and public.normalize_school_key(coalesce(nullif(p.school, ''), nullif(u.school, ''), '')) = v_teacher_school_key
  ),
  ranked as (
    select
      ss.*,
      row_number() over (order by ss.season_xp desc, ss.xp_total desc, ss.full_name asc) as school_rank,
      public.compute_account_level_v159(ss.xp_total) as account_level,
      lt.tier_id as rank_tier,
      lt.tier_name as league_rank,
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
    cross join lateral public.compute_league_tier_v159(ss.season_xp) as lt
    left join lateral (
      select
        count(*) filter (
          where e.key not in ('unlockedRewards', 'seenStories')
            and jsonb_typeof(e.value) = 'object'
            and (
              (jsonb_typeof(e.value->'stars') = 'number' and (e.value->>'stars')::int >= 1)
              or coalesce(e.value->>'conquered', 'false') = 'true'
              or coalesce(e.value->>'conqueredAt', '') <> ''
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
          'season_xp', r.season_xp,
          'account_level', r.account_level,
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
        order by r.season_xp desc, r.xp_total desc, r.full_name asc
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

-- 5. Safe idempotent recomputation of cached tier tags from existing season_xp
--    (NEVER modifies xp_total, season_xp, or season_history)
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'preferences'
  ) then
    update public.profiles p
       set preferences = jsonb_set(
             coalesce(p.preferences, '{}'::jsonb),
             '{leagueTier}',
             to_jsonb((select lt.tier_id from public.compute_league_tier_v159(
               case
                 when p.current_season_id is not null then greatest(coalesce(p.season_xp, 0), 0)
                 else least(greatest(coalesce(p.xp_total, 0), 0), 34999)::integer
               end
             ) lt)),
             true
           )
     where p.preferences ? 'leagueTier';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'rank_tier'
  ) then
    update public.profiles p
       set rank_tier = (select lt.tier_id from public.compute_league_tier_v159(
             case
               when p.current_season_id is not null then greatest(coalesce(p.season_xp, 0), 0)
               else least(greatest(coalesce(p.xp_total, 0), 0), 34999)::integer
             end
           ) lt);
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'current_tier'
  ) then
    update public.profiles p
       set current_tier = (select lt.tier_id from public.compute_league_tier_v159(
             case
               when p.current_season_id is not null then greatest(coalesce(p.season_xp, 0), 0)
               else least(greatest(coalesce(p.xp_total, 0), 0), 34999)::integer
             end
           ) lt);
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'user_sync_state' and column_name = 'rank_tier'
  ) then
    update public.user_sync_state u
       set rank_tier = (select lt.tier_id from public.compute_league_tier_v159(
             case
               when u.current_season_id is not null then greatest(coalesce(u.season_xp, 0), 0)
               else least(greatest(coalesce(u.xp_total, 0), 0), 34999)::integer
             end
           ) lt);
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'user_sync_state' and column_name = 'current_tier'
  ) then
    update public.user_sync_state u
       set current_tier = (select lt.tier_id from public.compute_league_tier_v159(
             case
               when u.current_season_id is not null then greatest(coalesce(u.season_xp, 0), 0)
               else least(greatest(coalesce(u.xp_total, 0), 0), 34999)::integer
             end
           ) lt);
  end if;
end $$;
