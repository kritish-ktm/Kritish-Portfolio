-- New portfolio database. Owner enrollment is a privileged SQL operation.
begin;
create schema if not exists private;
create table private.owner (
  singleton boolean primary key default true check(singleton),
  user_id uuid unique not null references auth.users(id) on delete cascade
);
alter table private.owner enable row level security;
revoke all on private.owner from public, anon, authenticated;
create function private.is_owner() returns boolean language sql stable security definer
set search_path = '' as $$
 select exists(select 1 from private.owner where user_id = auth.uid())
$$;
revoke all on function private.is_owner() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;

create table public.sections (
  slug text primary key check(slug in ('profile','about','education','experience','skills','interests','socials','contact','card','portfolio','hero')),
  content jsonb not null
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, tools text[] default '{}',
  live_url text, github_url text, category text, screenshot text,
  featured boolean not null default false, position integer not null default 0,
  published boolean not null default false
);
create table public.posts (
  id uuid primary key default gen_random_uuid(), slug text unique not null,
  title text not null, body jsonb not null, cover text,
  published boolean not null default false, publish_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  name text not null check(length(trim(name)) between 1 and 80),
  message text not null check(length(trim(message)) between 1 and 3000),
  approved boolean not null default false, created_at timestamptz not null default now()
);
create index comments_post on public.comments(post_id,approved);
create table public.messages (
  id uuid primary key default gen_random_uuid(), name text not null,
  email text not null, subject text not null, message text not null,
  created_at timestamptz not null default now()
);
do $$
declare t text;
begin
  foreach t in array array['sections','projects','posts','comments','messages'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to authenticated',t);
    execute format('create policy owner_access on public.%I for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()))',t);
  end loop;
end $$;
grant select on public.sections, public.projects, public.posts, public.comments to anon;
create policy public_sections on public.sections for select using (true);
create policy published_projects on public.projects for select using (published);
create policy published_posts on public.posts for select using (published and publish_at <= now());
create policy approved_comments on public.comments for select using
(approved and exists(select 1 from public.posts where id=post_id and published and publish_at <= now()));
insert into storage.buckets(id,name,public) values ('originals','originals',false),('renditions','renditions',false);
create policy owner_media on storage.objects for all to authenticated
using (bucket_id in ('originals','renditions') and (select private.is_owner()))
with check (bucket_id in ('originals','renditions') and (select private.is_owner()));
commit;
