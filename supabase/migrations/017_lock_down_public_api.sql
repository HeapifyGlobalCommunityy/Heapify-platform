-- ============================================================================
-- 017_lock_down_public_api.sql
--
-- RUN THIS AFTER the matching website version is live. The older version reads
-- every column of events, which this file stops allowing.
--
-- HOW TO USE: Supabase Dashboard > SQL Editor > New query > paste this whole
-- file > Run. The last result is a checklist; every row should say OK.
--
-- SAFE FOR EXISTING DATA: only access rules change. No row, column or table is
-- changed or deleted. Safe to run more than once. Expects 001-016.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Visitors can never write to the database directly. Public forms are saved
--    by the website's server, after its captcha check.
-- ----------------------------------------------------------------------------
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public
  revoke insert, update, delete, truncate, references, trigger on tables from anon;

revoke insert on public.form_submissions from authenticated;

-- ----------------------------------------------------------------------------
-- 2. Registrations are saved by the server, which checks capacity and dates.
--    Members could otherwise skip those checks or mark themselves as attended.
-- ----------------------------------------------------------------------------
revoke insert, update, delete on public.event_registrations from authenticated;

-- ----------------------------------------------------------------------------
-- 3. Hide private columns on tables that everyone can read. A column added to
--    one of these tables later stays hidden until it is granted here.
-- ----------------------------------------------------------------------------
do $$
declare
  rule record;
  visible text;
begin
  for rule in
    select * from (values
      ('events',       array['meeting_url', 'created_by'], 'anon, authenticated'),
      ('resources',    array['added_by'],                  'anon, authenticated'),
      ('team_members', array['profile_id'],                'anon, authenticated'),
      ('chapters',     array['lead_id'],                   'anon')
    ) as rules(tbl, hidden, roles)
  loop
    select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into visible
    from information_schema.columns
    where table_schema = 'public' and table_name = rule.tbl and column_name <> all (rule.hidden);

    execute format('revoke select on public.%I from %s', rule.tbl, rule.roles);
    execute format('grant select (%s) on public.%I to %s', visible, rule.tbl, rule.roles);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 4. Member profiles: only the member and the staff who manage them. Drops the
--    open rule from schema.sql in case this database still has it.
-- ----------------------------------------------------------------------------
drop policy if exists "public read profiles" on public.profiles;

commit;

-- Make the API pick up the changes straight away.
notify pgrst, 'reload schema';

-- ----------------------------------------------------------------------------
-- 5. Checklist
-- ----------------------------------------------------------------------------
select item, case when passed then 'OK' else 'NEEDS ATTENTION' end as result
from (values
  ('Meeting links are private',
     not has_column_privilege('anon', 'public.events', 'meeting_url', 'SELECT')
     and not has_column_privilege('authenticated', 'public.events', 'meeting_url', 'SELECT')),
  ('Events are still public', has_column_privilege('anon', 'public.events', 'title', 'SELECT')),
  ('Visitors cannot write to any table', not exists (
     select 1 from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
       and (has_table_privilege('anon', c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE')
            or has_any_column_privilege('anon', c.oid, 'INSERT, UPDATE')))),
  ('Members cannot write registrations directly',
     not has_table_privilege('authenticated', 'public.event_registrations', 'INSERT, UPDATE, DELETE')
     and not has_any_column_privilege('authenticated', 'public.event_registrations', 'INSERT, UPDATE')),
  ('Form submissions go through the website',
     not has_any_column_privilege('authenticated', 'public.form_submissions', 'INSERT')),
  ('Profiles are not public', not exists (select 1 from pg_policies
     where schemaname = 'public' and tablename = 'profiles' and cmd in ('SELECT', 'ALL')
       and roles && array['public', 'anon']::name[] and qual = 'true')),
  ('Row security is on for every public table', not exists (select 1 from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity))
) as checks(item, passed);
