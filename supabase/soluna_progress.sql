-- Soluna Hybrid Cloud Sync migration (idempotent)
-- Menyimpan progres 6 stat, Memori belajar, riwayat Mode Drill, dan unlock kostum
-- per akun auth.users dengan Row Level Security ketat (auth.uid() = user_id).

create table if not exists public.soluna_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_soluna_progress_updated_at
  on public.soluna_progress (updated_at desc);

-- Trigger otomatis memperbarui updated_at setiap baris diubah
create or replace function public.soluna_progress_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_soluna_progress_updated_at on public.soluna_progress;

create trigger trg_soluna_progress_updated_at
  before update on public.soluna_progress
  for each row
  execute function public.soluna_progress_set_updated_at();

-- Aktifkan Row Level Security & batasi hak akses hanya untuk user terautentikasi
alter table public.soluna_progress enable row level security;

revoke all on table public.soluna_progress from public, anon;
grant select, insert, update on table public.soluna_progress to authenticated;
grant all on table public.soluna_progress to service_role;

drop policy if exists "soluna_progress_select_own" on public.soluna_progress;
drop policy if exists "soluna_progress_insert_own" on public.soluna_progress;
drop policy if exists "soluna_progress_update_own" on public.soluna_progress;

create policy "soluna_progress_select_own"
  on public.soluna_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "soluna_progress_insert_own"
  on public.soluna_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "soluna_progress_update_own"
  on public.soluna_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
