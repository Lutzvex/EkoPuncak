-- EkoPuncak v1.5.7: Post-Google OAuth Profile Onboarding Gate
-- Menambahkan kolom profile_completed, memperketat trigger handle_new_user,
-- backfill aman akun lama valid, RPC saran sekolah non-PII, dan RPC onboarding terverifikasi.

-- 1. Tambah kolom profile_completed pada tabel profil aktual (public.profiles)
alter table if exists public.profiles
  add column if not exists profile_completed boolean not null default false;

create index if not exists idx_profiles_incomplete
  on public.profiles (id)
  where profile_completed = false;

-- 2. Validator nama sekolah kanonik (selaras dengan src/utils/profile-onboarding.js)
create or replace function public.is_valid_school_name(p_school text)
returns boolean
language plpgsql
immutable
as $$
declare
  v_clean text := regexp_replace(trim(coalesce(p_school, '')), '\s+', ' ', 'g');
  v_lower text := lower(v_clean);
begin
  if v_clean = '' or length(v_clean) < 4 then
    return false;
  end if;

  -- Tolak angka semua atau input tanpa huruf alfabet sama sekali
  if v_clean ~ '^[0-9]+$' or v_clean !~ '[A-Za-z]' then
    return false;
  end if;

  if v_lower in (
    '-',
    '--',
    '---',
    'belum diisi',
    'belum ada',
    'umum',
    'n/a',
    'na',
    'test',
    'testing',
    'none',
    'null',
    'undefined',
    'tidak ada',
    'kosong',
    'unknown',
    'default',
    'isi sekolah',
    'nama sekolah',
    'sma indonesia',
    'sekolah indonesia'
  ) then
    return false;
  end if;

  return true;
end;
$$;

-- 3. Perbarui trigger handle_new_user agar pendaftaran OAuth (Google) tidak
--    otomatis mengisi sekolah dummy atau menandai profile_completed = true.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_app_meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
  v_provider text := lower(trim(coalesce(v_app_meta->>'provider', '')));
  v_is_oauth boolean := (v_provider <> '' and v_provider <> 'email');
  v_email text := lower(trim(coalesce(new.email, '')));
  v_full_name text := coalesce(
    nullif(trim(coalesce(v_meta->>'full_name', '')), ''),
    nullif(trim(coalesce(v_meta->>'name', '')), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Pengguna EkoPuncak'
  );
  v_school_raw text := coalesce(
    nullif(trim(coalesce(v_meta->>'school', '')), ''),
    nullif(trim(coalesce(v_meta->>'school_name', '')), ''),
    ''
  );
  v_school text := case
    when not v_is_oauth and public.is_valid_school_name(v_school_raw)
      then regexp_replace(trim(v_school_raw), '\s+', ' ', 'g')
    else ''
  end;
  v_role text := case
    when not v_is_oauth and lower(trim(coalesce(v_meta->>'role', ''))) = 'teacher' then 'teacher'
    else 'student'
  end;
  v_grade_raw text := coalesce(
    nullif(trim(coalesce(v_meta->>'grade', '')), ''),
    nullif(trim(coalesce(v_meta->>'grade_level', '')), ''),
    ''
  );
  v_has_explicit_grade boolean := (not v_is_oauth and v_grade_raw ~ '^(10|11|12)$');
  v_grade int := case
    when v_has_explicit_grade then v_grade_raw::int
    else 11
  end;
  v_nuptk_digits text := nullif(regexp_replace(coalesce(v_meta->>'nuptk', ''), '\D', '', 'g'), '');
  v_nuptk text := case when not v_is_oauth and v_nuptk_digits ~ '^[0-9]{16}$' then v_nuptk_digits else null end;
  v_nip_digits text := nullif(regexp_replace(coalesce(v_meta->>'nip', ''), '\D', '', 'g'), '');
  v_nip text := case when not v_is_oauth and v_nip_digits ~ '^[0-9]{18}$' then v_nip_digits else null end;
  v_asn_raw text := nullif(trim(coalesce(v_meta->>'teacher_asn_type', '')), '');
  v_asn text := case when not v_is_oauth and v_asn_raw in ('PNS', 'PPPK', 'Non-ASN') then v_asn_raw else null end;
  v_is_official_teacher_email boolean := (
    v_email ~* '^[a-z0-9._%+-]+@(guru|admin)\.[a-z0-9.-]+\.belajar\.id$'
  );
  v_ver_status text := case
    when v_role = 'teacher' and v_is_official_teacher_email then 'verified'
    else 'pending'
  end;
  v_ver_method text := case
    when v_role = 'teacher' and v_is_official_teacher_email then 'belajar_id'
    else null
  end;
  v_subject text := coalesce(nullif(trim(coalesce(v_meta->>'subject_focus', '')), ''), 'Ekonomi SMA');
  v_avatar_url text := coalesce(
    nullif(trim(coalesce(v_meta->>'avatar_url', '')), ''),
    nullif(trim(coalesce(v_meta->>'picture', '')), ''),
    ''
  );
  v_avatar_cfg jsonb := case
    when jsonb_typeof(v_meta->'avatar_config') = 'object' then v_meta->'avatar_config'
    else '{}'::jsonb
  end;
  v_meta_completed boolean := (lower(trim(coalesce(v_meta->>'profile_completed', ''))) = 'true');
  v_profile_completed boolean := (
    not v_is_oauth
    and v_meta_completed
    and public.is_valid_school_name(v_school)
    and (
      (v_role = 'student' and v_has_explicit_grade)
      or (v_role = 'teacher' and (v_nuptk is not null or v_nip is not null))
    )
  );
begin
  begin
    insert into public.profiles (
      id, email, full_name, school, grade, xp_total,
      role, nip, nuptk, teacher_asn_type,
      verification_status, verification_method, subject_focus,
      avatar_url, avatar_config, profile_completed, created_at, updated_at
    )
    values (
      new.id, v_email, v_full_name, v_school, v_grade, 0,
      v_role, v_nip, v_nuptk, v_asn,
      v_ver_status, v_ver_method, v_subject,
      v_avatar_url, v_avatar_cfg, v_profile_completed, coalesce(new.created_at, now()), now()
    )
    on conflict (id) do update set
      email = coalesce(nullif(excluded.email, ''), public.profiles.email),
      full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
      school = case
        when public.is_valid_school_name(excluded.school) then excluded.school
        else public.profiles.school
      end,
      grade = coalesce(excluded.grade, public.profiles.grade, 11),
      role = coalesce(nullif(public.profiles.role, ''), excluded.role, 'student'),
      nip = coalesce(public.profiles.nip, excluded.nip),
      nuptk = coalesce(public.profiles.nuptk, excluded.nuptk),
      teacher_asn_type = coalesce(public.profiles.teacher_asn_type, excluded.teacher_asn_type),
      verification_status = case
        when public.profiles.verification_status = 'verified' or excluded.verification_status = 'verified' then 'verified'
        else 'pending'
      end,
      verification_method = coalesce(public.profiles.verification_method, excluded.verification_method),
      subject_focus = coalesce(nullif(excluded.subject_focus, ''), public.profiles.subject_focus),
      avatar_url = coalesce(nullif(excluded.avatar_url, ''), public.profiles.avatar_url),
      avatar_config = case
        when excluded.avatar_config is not null and excluded.avatar_config <> '{}'::jsonb then excluded.avatar_config
        else public.profiles.avatar_config
      end,
      profile_completed = (coalesce(public.profiles.profile_completed, false) or excluded.profile_completed),
      updated_at = now();
  exception when unique_violation then
    -- Jangan pernah menggagalkan pembuatan auth.users jika terjadi bentrok nip/nuptk;
    -- bila role guru kehilangan nip/nuptk akibat bentrok, wajib tetap melewati onboarding.
    insert into public.profiles (
      id, email, full_name, school, grade, xp_total,
      role, teacher_asn_type, verification_status, verification_method,
      subject_focus, avatar_url, avatar_config, profile_completed, created_at, updated_at
    )
    values (
      new.id, v_email, v_full_name, v_school, v_grade, 0,
      v_role, case when v_role = 'teacher' then null else v_asn end, v_ver_status, v_ver_method,
      v_subject, v_avatar_url, v_avatar_cfg, case when v_role = 'teacher' then false else v_profile_completed end, coalesce(new.created_at, now()), now()
    )
    on conflict (id) do update set
      email = coalesce(nullif(excluded.email, ''), public.profiles.email),
      full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
      school = case
        when public.is_valid_school_name(excluded.school) then excluded.school
        else public.profiles.school
      end,
      profile_completed = (coalesce(public.profiles.profile_completed, false) or excluded.profile_completed),
      updated_at = now();
  end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Backfill akun lama yang datanya sudah valid.
--    Akun Google lama dengan sekolah kosong/placeholder atau kelas tidak valid tetap false.
update public.profiles
set profile_completed = true
where profile_completed = false
  and public.is_valid_school_name(school)
  and (
    (coalesce(role, 'student') = 'student' and grade in (10, 11, 12))
    or (role = 'teacher' and verification_status = 'verified')
  );

-- 5. RPC non-PII untuk saran nama sekolah (maks. 10 baris DISTINCT valid, urut popularitas & abjad)
create or replace function public.get_school_suggestions(query_text text default '')
returns table (
  school text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_q text := lower(regexp_replace(trim(coalesce(query_text, '')), '\s+', ' ', 'g'));
  v_escaped text := replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_');
  v_like_any text := '%' || v_escaped || '%';
  v_like_prefix text := v_escaped || '%';
begin
  return query
  with cleaned as (
    select
      regexp_replace(trim(p.school), '\s+', ' ', 'g') as clean_school,
      lower(regexp_replace(trim(p.school), '\s+', ' ', 'g')) as school_key
    from public.profiles p
    where p.school is not null
      and public.is_valid_school_name(p.school)
  ),
  filtered as (
    select c.clean_school, c.school_key
    from cleaned c
    where v_q = ''
       or c.school_key like v_like_any escape '\'
  ),
  spelling_counts as (
    select
      f.school_key,
      f.clean_school,
      count(*) as variant_cnt
    from filtered f
    group by f.school_key, f.clean_school
  ),
  grouped as (
    select
      sc.school_key,
      sum(sc.variant_cnt) as total_popularity,
      (
        array_agg(sc.clean_school order by sc.variant_cnt desc, sc.clean_school asc)
      )[1] as canonical_school
    from spelling_counts sc
    group by sc.school_key
  )
  select g.canonical_school as school
  from grouped g
  order by
    case when v_q <> '' and g.school_key like v_like_prefix escape '\' then 0 else 1 end asc,
    g.total_popularity desc,
    g.canonical_school asc
  limit 10;
end;
$$;

revoke all on function public.get_school_suggestions(text) from public;
grant execute on function public.get_school_suggestions(text) to anon, authenticated;

-- 6. Pertahankan proteksi kolom sensitif (role/verification_status/verification_method)
--    terhadap update langsung dari klien, sambil mengizinkan RPC onboarding server-side tervalidasi.
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_jwt_role text := coalesce(auth.role(), '');
  v_rpc_bypass text := coalesce(current_setting('app.ekopuncak_onboarding_rpc', true), '');
  v_auth_email text;
  v_meta_role text;
begin
  -- Izinkan admin / SQL Editor, service_role, serta RPC onboarding server-side yang sudah tervalidasi
  if v_jwt_role = 'service_role'
     or (
       current_user in ('postgres', 'supabase_admin', 'supabase_auth_admin')
       and (
         v_jwt_role not in ('authenticated', 'anon')
         or v_rpc_bypass = '1'
       )
     )
  then
    return new;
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
    select
      lower(trim(coalesce(u.email, ''))),
      lower(trim(coalesce(u.raw_user_meta_data->>'role', 'student')))
      into v_auth_email, v_meta_role
    from auth.users u
    where u.id::text = new.id::text
    limit 1;

    if new.role = 'teacher' and coalesce(v_meta_role, 'student') <> 'teacher' then
      raise exception 'Akses ditolak: pembuatan profil role teacher tidak sesuai metadata pendaftaran.'
        using errcode = '42501';
    end if;

    if new.verification_status = 'verified' then
      if not (coalesce(v_auth_email, '') ~* '^[a-z0-9._%+-]+@(guru|admin)\.[a-z0-9.-]+\.belajar\.id$') then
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

-- 7. RPC onboarding profil tervalidasi (aman RLS untuk Siswa & verifikasi identitas Guru)
create or replace function public.complete_profile_onboarding(
  p_full_name text,
  p_school text,
  p_role text default 'student',
  p_grade int default null,
  p_daily_target int default 200,
  p_nuptk text default null,
  p_nip text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_auth_email text;
  v_auth_created timestamptz;
  v_existing public.profiles%rowtype;
  v_has_existing boolean := false;
  v_name text := regexp_replace(trim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  v_school text := regexp_replace(trim(coalesce(p_school, '')), '\s+', ' ', 'g');
  v_req_role text := case when lower(trim(coalesce(p_role, 'student'))) = 'teacher' then 'teacher' else 'student' end;
  v_target int := case when p_daily_target in (100, 200, 300, 500) then p_daily_target else 200 end;
  v_nuptk text := nullif(regexp_replace(coalesce(p_nuptk, ''), '\D', '', 'g'), '');
  v_nip text := nullif(regexp_replace(coalesce(p_nip, ''), '\D', '', 'g'), '');
  v_final_nuptk text;
  v_final_nip text;
  v_birth_year int;
  v_birth_month int;
  v_birth_day int;
  v_appt_year int;
  v_appt_code text;
  v_gender_digit text;
  v_seq_str text;
  v_cur_year int := extract(year from now())::int;
  v_asn_type text;
  v_ver_status text;
  v_ver_method text;
  v_saved public.profiles%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'code', 'NOT_AUTHENTICATED', 'error', 'Sesi login tidak ditemukan. Silakan masuk kembali.');
  end if;

  select lower(trim(coalesce(u.email, ''))), coalesce(u.created_at, now())
    into v_auth_email, v_auth_created
  from auth.users u
  where u.id = v_uid
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'USER_NOT_FOUND', 'error', 'Akun pengguna tidak ditemukan.');
  end if;

  if length(v_name) < 2 or length(v_name) > 100 then
    return jsonb_build_object('ok', false, 'field', 'full_name', 'error', 'Nama tampilan wajib diisi (2 sampai 100 karakter).');
  end if;

  if not public.is_valid_school_name(v_school) or length(v_school) > 120 then
    return jsonb_build_object('ok', false, 'field', 'school', 'error', 'Masukkan nama sekolah SMA/MA/SMK yang valid (minimal 4 karakter).');
  end if;

  select * into v_existing
  from public.profiles p
  where p.id = v_uid
  limit 1;
  v_has_existing := found;

  -- Cegah akun siswa yang profilnya sudah selesai melakukan eskalasi role ke teacher
  if v_has_existing
     and v_req_role = 'teacher'
     and v_existing.role = 'student'
     and v_existing.profile_completed = true
     and public.is_valid_school_name(v_existing.school)
     and v_existing.grade in (10, 11, 12)
  then
    return jsonb_build_object('ok', false, 'code', 'ROLE_LOCKED', 'error', 'Peran akun yang sudah aktif tidak dapat diubah menjadi Guru dari halaman ini.');
  end if;

  -- Akun guru aktif tidak diturunkan menjadi siswa secara tidak sengaja
  if v_has_existing and v_existing.role = 'teacher' and v_existing.profile_completed = true then
    v_req_role := 'teacher';
  end if;

  if v_req_role = 'student' then
    if p_grade is null or p_grade not in (10, 11, 12) then
      return jsonb_build_object('ok', false, 'field', 'grade', 'error', 'Pilih kelas Ekonomi SMA yang valid (Kelas 10, 11, atau 12).');
    end if;

    perform set_config('app.ekopuncak_onboarding_rpc', '1', true);
    insert into public.profiles (
      id, email, full_name, school, grade, role,
      profile_completed, preferences, created_at, updated_at
    )
    values (
      v_uid, v_auth_email, v_name, v_school, p_grade, 'student',
      true,
      jsonb_build_object('daily_target', v_target, 'daily_xp_target', v_target, 'profile_completed', true),
      v_auth_created, now()
    )
    on conflict (id) do update set
      email = coalesce(nullif(excluded.email, ''), public.profiles.email),
      full_name = excluded.full_name,
      school = excluded.school,
      grade = excluded.grade,
      role = 'student',
      profile_completed = true,
      preferences = coalesce(public.profiles.preferences, '{}'::jsonb)
        || jsonb_build_object('daily_target', v_target, 'daily_xp_target', v_target, 'profile_completed', true),
      updated_at = now()
    returning * into v_saved;
    perform set_config('app.ekopuncak_onboarding_rpc', '0', true);

    return jsonb_build_object('ok', true, 'profile', to_jsonb(v_saved));
  end if;

  -- Jalur verifikasi peran Guru Ekonomi (tidak melewati validasi identitas & email resmi)
  if v_auth_email ~* '^[^\s@]+@(sma|smk|smp|sd|paud|kesetaraan|slb)\.belajar\.id$' then
    return jsonb_build_object(
      'ok', false,
      'field', 'role',
      'code', 'STUDENT_EMAIL_BLOCKED',
      'error', 'Akun email belajar.id khusus Siswa tidak dapat didaftarkan sebagai Guru Ekonomi.'
    );
  end if;

  v_final_nuptk := coalesce(v_nuptk, case when v_has_existing then v_existing.nuptk else null end);
  v_final_nip := coalesce(v_nip, case when v_has_existing then v_existing.nip else null end);

  if v_final_nuptk is null and v_final_nip is null then
    return jsonb_build_object(
      'ok', false,
      'field', 'teacher_identity',
      'error', 'Wajib mengisi minimal NUPTK (16 digit) atau NIP / NI PPPK (18 digit) untuk verifikasi Guru.'
    );
  end if;

  if v_final_nuptk is not null then
    if v_final_nuptk !~ '^[0-9]{16}$' then
      return jsonb_build_object('ok', false, 'field', 'nuptk', 'error', 'NUPTK harus terdiri dari tepat 16 digit angka.');
    end if;
    if v_final_nuptk ~ '^([0-9])\1{15}$'
       or v_final_nuptk ~ '^0000'
       or v_final_nuptk ~ '000000$'
       or v_final_nuptk ~ '^([0-9]{2,4})\1+$'
       or exists (
         select 1
         from generate_series(1, 9) as g(pos)
         where position(substr(v_final_nuptk, g.pos, 8) in '01234567890123456789') > 0
            or position(substr(v_final_nuptk, g.pos, 8) in '98765432109876543210') > 0
       )
    then
      return jsonb_build_object('ok', false, 'field', 'nuptk', 'error', 'Nomor NUPTK tidak valid (terdeteksi pola angka tidak wajar).');
    end if;
    if exists (select 1 from public.profiles p where p.nuptk = v_final_nuptk and p.id <> v_uid) then
      return jsonb_build_object('ok', false, 'field', 'nuptk', 'error', 'NUPTK ini sudah terdaftar pada akun guru lain.');
    end if;
  end if;

  if v_final_nip is not null then
    if v_final_nip !~ '^[0-9]{18}$' then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'NIP / NI PPPK harus terdiri dari tepat 18 digit angka.');
    end if;
    v_birth_year := substr(v_final_nip, 1, 4)::int;
    v_birth_month := substr(v_final_nip, 5, 2)::int;
    v_birth_day := substr(v_final_nip, 7, 2)::int;
    v_appt_year := substr(v_final_nip, 9, 4)::int;
    v_appt_code := substr(v_final_nip, 13, 2);
    v_gender_digit := substr(v_final_nip, 15, 1);
    v_seq_str := substr(v_final_nip, 16, 3);

    if v_birth_year < 1950 or v_birth_year > v_cur_year - 18 then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Tahun lahir pada digit 1-4 NIP tidak wajar.');
    end if;
    begin
      perform make_date(v_birth_year, v_birth_month, v_birth_day);
    exception when others then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Tanggal lahir pada digit 1-8 NIP tidak valid di kalender.');
    end;
    if v_appt_year < v_birth_year + 18 or v_appt_year > v_cur_year then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Tahun pengangkatan pada digit 9-12 NIP tidak valid.');
    end if;
    if not ((v_appt_code ~ '^(0[1-9]|1[0-2])$') or v_appt_code = '21') then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Digit 13-14 NIP harus bulan pengangkatan (01-12) atau 21 untuk PPPK.');
    end if;
    if v_gender_digit not in ('1', '2') then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Digit ke-15 NIP harus 1 (Laki-laki) atau 2 (Perempuan).');
    end if;
    if v_seq_str = '000' then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'Digit ke-16-18 NIP tidak boleh 000.');
    end if;
    if exists (select 1 from public.profiles p where p.nip = v_final_nip and p.id <> v_uid) then
      return jsonb_build_object('ok', false, 'field', 'nip', 'error', 'NIP / NI PPPK ini sudah terdaftar pada akun guru lain.');
    end if;
  end if;

  if v_final_nip is not null then
    v_asn_type := case when substr(v_final_nip, 13, 2) = '21' then 'PPPK' else 'PNS' end;
  else
    v_asn_type := 'Non-ASN';
  end if;

  if v_has_existing and v_existing.verification_status = 'verified' then
    v_ver_status := 'verified';
    v_ver_method := v_existing.verification_method;
  elsif v_auth_email ~* '^[a-z0-9._%+-]+@(guru|admin)\.[a-z0-9.-]+\.belajar\.id$' then
    v_ver_status := 'verified';
    v_ver_method := 'belajar_id';
  else
    v_ver_status := 'pending';
    v_ver_method := null;
  end if;

  perform set_config('app.ekopuncak_onboarding_rpc', '1', true);
  insert into public.profiles (
    id, email, full_name, school, grade, role,
    nuptk, nip, teacher_asn_type,
    verification_status, verification_method, subject_focus,
    profile_completed, preferences, created_at, updated_at
  )
  values (
    v_uid, v_auth_email, v_name, v_school, 11, 'teacher',
    v_final_nuptk, v_final_nip, v_asn_type,
    v_ver_status, v_ver_method, 'Ekonomi SMA',
    true,
    jsonb_build_object('profile_completed', true),
    v_auth_created, now()
  )
  on conflict (id) do update set
    email = coalesce(nullif(excluded.email, ''), public.profiles.email),
    full_name = excluded.full_name,
    school = excluded.school,
    role = 'teacher',
    nuptk = coalesce(excluded.nuptk, public.profiles.nuptk),
    nip = coalesce(excluded.nip, public.profiles.nip),
    teacher_asn_type = coalesce(excluded.teacher_asn_type, public.profiles.teacher_asn_type),
    verification_status = excluded.verification_status,
    verification_method = excluded.verification_method,
    subject_focus = coalesce(nullif(public.profiles.subject_focus, ''), 'Ekonomi SMA'),
    profile_completed = true,
    preferences = coalesce(public.profiles.preferences, '{}'::jsonb)
      || jsonb_build_object('profile_completed', true),
    updated_at = now()
  returning * into v_saved;
  perform set_config('app.ekopuncak_onboarding_rpc', '0', true);

  return jsonb_build_object('ok', true, 'profile', to_jsonb(v_saved));
exception when unique_violation then
  perform set_config('app.ekopuncak_onboarding_rpc', '0', true);
  return jsonb_build_object('ok', false, 'field', 'teacher_identity', 'error', 'NUPTK atau NIP / NI PPPK ini sudah terdaftar pada akun guru lain.');
end;
$$;

revoke all on function public.complete_profile_onboarding(text, text, text, int, int, text, text) from public, anon;
grant execute on function public.complete_profile_onboarding(text, text, text, int, int, text, text) to authenticated;

-- Segarkan schema cache PostgREST agar kolom dan RPC baru langsung aktif
notify pgrst, 'reload schema';
