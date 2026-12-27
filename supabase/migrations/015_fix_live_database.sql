-- ============================================================================
-- 015_fix_live_database.sql
--
-- HOW TO USE: Supabase Dashboard > SQL Editor > New query > paste this whole
-- file > Run. The last result is a checklist; every row should say OK.
--
-- SAFE FOR EXISTING DATA: no table, column or row is deleted. It only adds or
-- replaces access rules, adds helper functions, creates missing profile rows,
-- and raises the member count to 700 if that stat already exists.
-- Safe to run more than once. Expects migrations 001-014 to be in place.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Helper: may the signed-in user manage this chapter's events?
--    Core team and super admins: any chapter, and global events (null).
--    Others: only a chapter they lead, or are chapter_admin of.
-- ----------------------------------------------------------------------------
create or replace function public.can_manage_chapter(p_chapter_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select public.has_role('core_team'::public.user_role)
    or exists (
      select 1 from public.chapters c
      where c.id = p_chapter_id and c.lead_id = auth.uid()
    )
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role = 'chapter_admin'::public.user_role
        and p.chapter_id = p_chapter_id
    );
$$;

revoke all on function public.can_manage_chapter(uuid) from public, anon;
grant execute on function public.can_manage_chapter(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 2. Events: chapter leads could not create or edit (there was no write rule)
-- ----------------------------------------------------------------------------
alter table public.events enable row level security;
grant select on public.events to anon, authenticated;
grant insert, update on public.events to authenticated;

drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events
  for select using (true);

drop policy if exists "chapter staff create events" on public.events;
create policy "chapter staff create events" on public.events
  for insert to authenticated
  with check (created_by = (select auth.uid()) and public.can_manage_chapter(chapter_id));

drop policy if exists "chapter staff update events" on public.events;
create policy "chapter staff update events" on public.events
  for update to authenticated
  using (public.can_manage_chapter(chapter_id))
  with check (public.can_manage_chapter(chapter_id));

-- ----------------------------------------------------------------------------
-- 3. Event registrations: staff can read their own events' registrations
-- ----------------------------------------------------------------------------
drop policy if exists "authorized staff read event registrations" on public.event_registrations;
create policy "authorized staff read event registrations" on public.event_registrations
  for select to authenticated
  using (exists (
    select 1 from public.events e
    where e.id = event_registrations.event_id
      and public.can_manage_chapter(e.chapter_id)
  ));

-- ----------------------------------------------------------------------------
-- 4. Profiles: the rules above trust role and chapter_id, so members must not
--    be able to change either one on their own row.
-- ----------------------------------------------------------------------------
revoke insert, update on public.profiles from anon, authenticated;
grant update (username, full_name, avatar_url, bio, github_url, linkedin_url,
              twitter_url, website_url, updated_at)
  on public.profiles to authenticated;

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

-- Needed for the chapter roster and the admin registrations list.
drop policy if exists "staff read managed profiles" on public.profiles;
create policy "staff read managed profiles" on public.profiles
  for select to authenticated using (public.can_manage_chapter(chapter_id));

-- ----------------------------------------------------------------------------
-- 5. Tables that schema.sql created without row level security. With it off,
--    anyone holding the public key can edit them. Reading stays open.
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['site_stats','testimonials','team_members','sponsors','badges','user_badges']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('drop policy if exists %I on public.%I', 'public read ' || t, t);
    execute format('create policy %I on public.%I for select using (true)', 'public read ' || t, t);
  end loop;
end $$;

-- Announcements: public ones for everyone, the rest only for their audience.
alter table public.announcements enable row level security;
grant select on public.announcements to anon, authenticated;

drop policy if exists "read public announcements" on public.announcements;
create policy "read public announcements" on public.announcements
  for select using (audience = 'all');

drop policy if exists "read own audience announcements" on public.announcements;
create policy "read own audience announcements" on public.announcements
  for select to authenticated
  using (
    (select public.has_role('core_team'::public.user_role))
    or (audience = 'chapter' and (
      public.can_manage_chapter(chapter_id)
      or chapter_id = (select p.chapter_id from public.profiles p where p.id = (select auth.uid()))
    ))
  );

-- ----------------------------------------------------------------------------
-- 6. Forms: accept chapter join requests if this database does not yet
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.form_submissions'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%chapter_member%'
  ) then
    alter table public.form_submissions drop constraint if exists form_submissions_form_type_check;
    alter table public.form_submissions add constraint form_submissions_form_type_check
      check (form_type in ('volunteer','speaker','mentor','partnership','sponsor',
                           'chapter_lead','ambassador','contact','chapter_member'));
  end if;
end $$;

grant insert on public.form_submissions to anon, authenticated;
drop policy if exists "users submit forms" on public.form_submissions;
create policy "users submit forms" on public.form_submissions
  for insert with check (submitted_by is null or submitted_by = (select auth.uid()));

-- ----------------------------------------------------------------------------
-- 7. Member count. Only updates an existing row: the home page uses its own
--    built-in numbers (already 700) while this table is empty.
-- ----------------------------------------------------------------------------
update public.site_stats set value = 700 where key = 'members_count' and value < 700;

commit;

-- ----------------------------------------------------------------------------
-- 8. Sign-up: every account needs a profile row, or registering for events
--    fails. An existing sign-up trigger is left as it is.
--    Sections 8 and 9 touch Supabase-owned tables, so each is separate: if
--    one is not permitted you get a notice and everything above is kept.
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regprocedure('public.handle_new_user()') is null then
    raise notice 'handle_new_user() is missing: run 002_handle_new_user_trigger.sql';
  elsif not exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass and tgfoid = 'public.handle_new_user()'::regprocedure
  ) then
    create trigger on_auth_user_created after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;

  insert into public.profiles (id, username, full_name, avatar_url, role)
  select u.id,
         coalesce(nullif(split_part(u.email, '@', 1), ''), 'member') || '_' || substr(u.id::text, 1, 8),
         u.raw_user_meta_data->>'full_name',
         u.raw_user_meta_data->>'avatar_url',
         'member'
  from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id)
  on conflict do nothing;
exception when insufficient_privilege then
  raise notice 'Sign-up section skipped: %', sqlerrm;
end $$;

-- ----------------------------------------------------------------------------
-- 9. Image uploads: avatars and event banners
-- ----------------------------------------------------------------------------
do $$
begin
  insert into storage.buckets (id, name, public)
  values ('avatars', 'avatars', true), ('event-banners', 'event-banners', true)
  on conflict (id) do update set public = true;

  drop policy if exists "users upload own avatars" on storage.objects;
  create policy "users upload own avatars" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'avatars'
      and (storage.foldername(name))[1] = (select auth.uid()::text));

  drop policy if exists "chapter leads upload event banners" on storage.objects;
  create policy "chapter leads upload event banners" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'event-banners'
      and (storage.foldername(name))[1] = (select auth.uid()::text)
      and (
        (select public.has_role('core_team'::public.user_role))
        or exists (select 1 from public.chapters c where c.lead_id = (select auth.uid()))
        or exists (select 1 from public.profiles p
                   where p.id = (select auth.uid())
                     and p.role = 'chapter_admin'::public.user_role
                     and p.chapter_id is not null)
      ));
exception when insufficient_privilege then
  raise notice 'Storage section skipped: %', sqlerrm;
end $$;

-- Make the API pick up the changes straight away.
notify pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- 10. Checklist
-- ----------------------------------------------------------------------------
select item, case when passed then 'OK' else 'NEEDS ATTENTION' end as result
from (values
  ('Chapter leads can create events', exists (select 1 from pg_policies
     where schemaname = 'public' and tablename = 'events' and policyname = 'chapter staff create events')),
  ('Chapter leads can edit events', exists (select 1 from pg_policies
     where schemaname = 'public' and tablename = 'events' and policyname = 'chapter staff update events')),
  ('Members cannot change their own role or chapter',
     not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE')
     and not has_column_privilege('authenticated', 'public.profiles', 'chapter_id', 'UPDATE')),
  ('Row security is on for every public table', not exists (select 1 from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity)),
  ('New sign-ups get a profile', exists (select 1 from pg_trigger
     where tgrelid = 'auth.users'::regclass and not tgisinternal and tgenabled <> 'D')),
  ('Every account has a profile', not exists (select 1 from auth.users u
     where not exists (select 1 from public.profiles p where p.id = u.id))),
  ('Image buckets are public', (select count(*) = 2 from storage.buckets
     where id in ('avatars', 'event-banners') and public)),
  ('Challenge submissions function exists',
     to_regprocedure('public.submit_challenge_entry(uuid,text)') is not null)
) as checks(item, passed);
