-- Shared L2 Translation Cache (`public.translation_cache`) — Safe & Anti-Poisoning
-- Stores immutable per-version translations keyed by `(version, target_lang, source_hash)`
-- matching `src/core/translation-cache.js` and `api/translate.js`.
--
-- Security & Quota Design:
--   - RLS enabled; NO direct table SELECT/INSERT/UPDATE/DELETE granted to `anon` or `authenticated`.
--   - Strict 26-language whitelist CHECK constraint (matches EkoPuncak's 27 fixed languages minus `id`).
--   - Zero write-on-read (no timestamp UPDATE on lookups) to protect Supabase free-tier I/O quota.
--   - Batch read RPC `get_translation_cache_batch` (max 100 hashes/call) granted to `anon, authenticated`.
--   - Server-side `api/translate.js` writes directly with `service_role` using `ON CONFLICT DO NOTHING`.
--   - Hardened fallback RPC `put_translation_cache_batch` (max 40 entries/call, `authenticated` only,
--     `ON CONFLICT DO NOTHING` write-once immutable) for environments without `SUPABASE_SERVICE_ROLE_KEY`.
--   - Idempotent: safe to re-run in Supabase SQL Editor.

create table if not exists public.translation_cache (
  version         text        not null,
  target_lang     text        not null,
  source_hash     text        not null,
  translated_text text        not null,
  created_at      timestamptz not null default now(),

  constraint translation_cache_pkey
    primary key (version, target_lang, source_hash),

  constraint translation_cache_target_lang_check
    check (
      target_lang in (
        'ms', 'ja', 'ko', 'zh', 'th', 'vi', 'tl', 'hi', 'ar',
        'en-GB', 'de', 'fr', 'es-ES', 'it', 'nl', 'pt-PT', 'pl', 'tr', 'ru',
        'en-US', 'es-419', 'pt-BR', 'fr-CA',
        'en-AU', 'en-NZ', 'mi'
      )
    ),

  constraint translation_cache_version_len_check
    check (char_length(version) between 1 and 32),

  constraint translation_cache_source_hash_len_check
    check (char_length(source_hash) between 4 and 128),

  constraint translation_cache_translated_text_len_check
    check (char_length(translated_text) between 1 and 5000)
);

-- Aktifkan Row Level Security dan tutup akses langsung tabel dari klien (anon/authenticated).
-- Server (`service_role`) tetap memiliki akses penuh, sementara klien hanya lewat RPC tervalidasi.
alter table public.translation_cache enable row level security;

revoke all on table public.translation_cache from public;
revoke all on table public.translation_cache from anon;
revoke all on table public.translation_cache from authenticated;

-- Hapus policy langsung apa pun jika pernah ada agar tidak ada celah tulis/ubah/hapus dari PostgREST.
drop policy if exists "translation_cache_select_all" on public.translation_cache;
drop policy if exists "translation_cache_insert_auth" on public.translation_cache;
drop policy if exists "translation_cache_update_auth" on public.translation_cache;
drop policy if exists "translation_cache_delete_auth" on public.translation_cache;

-- RPC 1: Pembacaan batch L2 dalam 1 round-trip (maks 100 hash per panggilan, read-only / 0 write amplification).
create or replace function public.get_translation_cache_batch(
  p_version     text,
  p_target_lang text,
  p_hashes      text[]
)
returns table (
  source_hash     text,
  translated_text text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_version     text := btrim(coalesce(p_version, ''));
  v_target_lang text := btrim(coalesce(p_target_lang, ''));
  v_hashes      text[];
begin
  if char_length(v_version) < 1 or char_length(v_version) > 32 then
    return;
  end if;

  if v_target_lang not in (
    'ms', 'ja', 'ko', 'zh', 'th', 'vi', 'tl', 'hi', 'ar',
    'en-GB', 'de', 'fr', 'es-ES', 'it', 'nl', 'pt-PT', 'pl', 'tr', 'ru',
    'en-US', 'es-419', 'pt-BR', 'fr-CA',
    'en-AU', 'en-NZ', 'mi'
  ) then
    return;
  end if;

  if p_hashes is null or coalesce(array_length(p_hashes, 1), 0) = 0 then
    return;
  end if;

  -- Batasi ketat maks 100 hash unik per panggilan dan filter panjang hash 4..128 karakter
  select array_agg(distinct h)
  into v_hashes
  from (
    select btrim(raw_h) as h
    from unnest(p_hashes[1:100]) as raw_h
    where raw_h is not null
      and char_length(btrim(raw_h)) between 4 and 128
  ) sub;

  if v_hashes is null or coalesce(array_length(v_hashes, 1), 0) = 0 then
    return;
  end if;

  return query
  select tc.source_hash, tc.translated_text
  from public.translation_cache tc
  where tc.version = v_version
    and tc.target_lang = v_target_lang
    and tc.source_hash = any(v_hashes);
end;
$$;

revoke all on function public.get_translation_cache_batch(text, text, text[]) from public;
grant execute on function public.get_translation_cache_batch(text, text, text[]) to anon, authenticated;

-- RPC 2 (Fallback Aman): Penulisan batch write-once immutable (ON CONFLICT DO NOTHING).
-- Hanya boleh dipanggil pengguna terautentikasi (`authenticated`), maks 40 item per batch,
-- dan tidak pernah bisa menimpa entri yang sudah ada (anti-poisoning).
create or replace function public.put_translation_cache_batch(
  p_version     text,
  p_target_lang text,
  p_entries     jsonb
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid         uuid := auth.uid();
  v_version     text := btrim(coalesce(p_version, ''));
  v_target_lang text := btrim(coalesce(p_target_lang, ''));
  v_len         integer := 0;
  v_inserted    integer := 0;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED: Login diperlukan untuk menulis cache terjemahan.'
      using errcode = '28000';
  end if;

  if char_length(v_version) < 1 or char_length(v_version) > 32 then
    raise exception 'INVALID_VERSION: Panjang version harus 1..32 karakter.'
      using errcode = '22023';
  end if;

  if v_target_lang not in (
    'ms', 'ja', 'ko', 'zh', 'th', 'vi', 'tl', 'hi', 'ar',
    'en-GB', 'de', 'fr', 'es-ES', 'it', 'nl', 'pt-PT', 'pl', 'tr', 'ru',
    'en-US', 'es-419', 'pt-BR', 'fr-CA',
    'en-AU', 'en-NZ', 'mi'
  ) then
    raise exception 'INVALID_TARGET_LANG: Bahasa target tidak termasuk daftar 26 bahasa resmi.'
      using errcode = '22023';
  end if;

  if p_entries is null or jsonb_typeof(p_entries) <> 'array' then
    raise exception 'INVALID_ENTRIES: p_entries wajib berupa JSON array.'
      using errcode = '22023';
  end if;

  v_len := jsonb_array_length(p_entries);
  if v_len = 0 then
    return jsonb_build_object('ok', true, 'inserted', 0, 'received', 0);
  end if;

  if v_len > 40 then
    raise exception 'BATCH_TOO_LARGE: Maksimal 40 item per batch.'
      using errcode = '22023';
  end if;

  insert into public.translation_cache (version, target_lang, source_hash, translated_text)
  select distinct on (v_hash)
    v_version,
    v_target_lang,
    v_hash,
    v_text
  from (
    select
      btrim(coalesce(elem->>'source_hash', elem->>'hash', '')) as v_hash,
      btrim(coalesce(elem->>'translated_text', elem->>'translated', '')) as v_text
    from jsonb_array_elements(p_entries) as elem
    where jsonb_typeof(elem) = 'object'
  ) cleaned
  where char_length(v_hash) between 4 and 128
    and char_length(v_text) between 1 and 5000
    and position(chr(0) in v_text) = 0
  order by v_hash
  on conflict (version, target_lang, source_hash) do nothing;

  get diagnostics v_inserted = row_count;

  return jsonb_build_object(
    'ok', true,
    'inserted', v_inserted,
    'received', v_len
  );
end;
$$;

revoke all on function public.put_translation_cache_batch(text, text, jsonb) from public;
revoke all on function public.put_translation_cache_batch(text, text, jsonb) from anon;
grant execute on function public.put_translation_cache_batch(text, text, jsonb) to authenticated;

-- Segarkan schema cache PostgREST agar tabel & kedua RPC langsung tersedia
notify pgrst, 'reload schema';
