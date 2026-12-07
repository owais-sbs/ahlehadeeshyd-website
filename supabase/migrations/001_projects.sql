-- Projects and progress updates for the website.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to run again: everything uses IF NOT EXISTS / OR REPLACE.

-- ─── Admins ──────────────────────────────────────────────────────────────
-- Only emails listed here can create or change projects.
-- Add an admin:   insert into public.admins (email) values ('name@example.com');
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- No policies: nobody can read or change this table from the website.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── Projects ────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  type text not null check (type in ('Land Purchase', 'New Construction', 'Extension')),
  location text not null default '',
  description text not null default '',
  cover_photo_url text,
  target_amount bigint check (target_amount is null or target_amount >= 0),
  status text not null default 'Planning' check (status in ('Planning', 'In Progress', 'Completed')),
  is_published boolean not null default true,
  -- Filled automatically from the latest update (see trigger below)
  raised_amount bigint,
  progress_percent int,
  last_update_date date,
  last_update_headline text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Progress updates ────────────────────────────────────────────────────
create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  update_date date not null default current_date,
  headline text not null check (length(trim(headline)) > 0),
  details text not null default '',
  raised_amount bigint check (raised_amount is null or raised_amount >= 0),
  progress_percent int check (progress_percent is null or progress_percent between 0 and 100),
  photo_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists project_updates_project_idx
  on public.project_updates (project_id, update_date desc, created_at desc);

-- Keep the project's raised amount, progress and "last update" in step
-- with its newest update, whenever an update is added, edited or deleted.
create or replace function public.refresh_project_progress()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pid uuid := coalesce(new.project_id, old.project_id);
begin
  update public.projects p set
    raised_amount = (
      select u.raised_amount from public.project_updates u
      where u.project_id = pid and u.raised_amount is not null
      order by u.update_date desc, u.created_at desc limit 1),
    progress_percent = (
      select u.progress_percent from public.project_updates u
      where u.project_id = pid and u.progress_percent is not null
      order by u.update_date desc, u.created_at desc limit 1),
    last_update_date = (
      select max(u.update_date) from public.project_updates u where u.project_id = pid),
    last_update_headline = (
      select u.headline from public.project_updates u
      where u.project_id = pid
      order by u.update_date desc, u.created_at desc limit 1),
    updated_at = now()
  where p.id = pid;
  return null;
end;
$$;

drop trigger if exists project_updates_refresh on public.project_updates;
create trigger project_updates_refresh
  after insert or update or delete on public.project_updates
  for each row execute function public.refresh_project_progress();

-- ─── Who can do what ─────────────────────────────────────────────────────
alter table public.projects enable row level security;
alter table public.project_updates enable row level security;

drop policy if exists "Anyone reads published projects" on public.projects;
create policy "Anyone reads published projects" on public.projects
  for select using (is_published or public.is_admin());

drop policy if exists "Admins add projects" on public.projects;
create policy "Admins add projects" on public.projects
  for insert with check (public.is_admin());

drop policy if exists "Admins change projects" on public.projects;
create policy "Admins change projects" on public.projects
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete projects" on public.projects;
create policy "Admins delete projects" on public.projects
  for delete using (public.is_admin());

drop policy if exists "Anyone reads updates of published projects" on public.project_updates;
create policy "Anyone reads updates of published projects" on public.project_updates
  for select using (
    public.is_admin() or exists (
      select 1 from public.projects p where p.id = project_id and p.is_published));

drop policy if exists "Admins add updates" on public.project_updates;
create policy "Admins add updates" on public.project_updates
  for insert with check (public.is_admin());

drop policy if exists "Admins change updates" on public.project_updates;
create policy "Admins change updates" on public.project_updates
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete updates" on public.project_updates;
create policy "Admins delete updates" on public.project_updates
  for delete using (public.is_admin());

-- ─── Photo storage ───────────────────────────────────────────────────────
-- Public bucket: anyone can view photos, only admins can upload or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-photos', 'project-photos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Admins upload project photos" on storage.objects;
create policy "Admins upload project photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-photos' and public.is_admin());

drop policy if exists "Admins delete project photos" on storage.objects;
create policy "Admins delete project photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-photos' and public.is_admin());
