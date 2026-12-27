-- ============================================================================
-- 016_team_and_social_links.sql
--
-- Lets admins edit the Team page and the social links from the admin panel.
--
-- HOW TO USE: Supabase Dashboard > SQL Editor > New query > paste this whole
-- file > Run. The last result shows how many rows each table has.
--
-- Deletes nothing and is safe to run more than once: the starting content is
-- only added while a table is empty, so later edits are never overwritten.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Team members: free-text role and section, plus each person's own links
-- ----------------------------------------------------------------------------
alter table public.team_members
  add column if not exists role text not null default '',
  add column if not exists section text not null default 'Community',
  add column if not exists links jsonb not null default '[]'::jsonb;

-- The old fixed list of titles is replaced by role and section.
alter table public.team_members alter column title drop not null;

comment on column public.team_members.links is
  'Array of { platform: string, url: string }. Platforms: lib/social-platforms.ts';

-- ----------------------------------------------------------------------------
-- 2. The community's own social links (Social page and footer)
-- ----------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  url text not null,
  description text,
  sort_order int not null default 0
);

-- ----------------------------------------------------------------------------
-- 3. Everyone can read. Only the server writes, after checking for an admin.
-- ----------------------------------------------------------------------------
alter table public.team_members enable row level security;
alter table public.social_links enable row level security;

drop policy if exists "public read team_members" on public.team_members;
create policy "public read team_members" on public.team_members for select using (true);
drop policy if exists "public read social_links" on public.social_links;
create policy "public read social_links" on public.social_links for select using (true);

revoke insert, update, delete on public.team_members, public.social_links from anon, authenticated;
grant select on public.team_members, public.social_links to anon, authenticated;
grant select, insert, update, delete on public.team_members, public.social_links to service_role;

-- ----------------------------------------------------------------------------
-- 4. Starting content: what the site shows today
-- ----------------------------------------------------------------------------
insert into public.team_members (display_name, role, section, bio, links, sort_order)
select * from (values
    ('Rohan Chand M.', 'Founder', 'Founders', 'Co-drives Heapify''s community strategy, events, and growth.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/rohan-chand-m-ab184832a/"}]'::jsonb, 1),
    ('Venkatesh Reddy K.', 'Founder', 'Founders', 'Leads the vision and direction of Heapify Global Community.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/venkatesh-reddy-k-6aba34333?utm_source=share_via&utm_content=profile&utm_medium=member_android"}]'::jsonb, 2),
    ('Avishkar More', 'Co-Founder & Tech Lead', 'Co-Founders', 'Co-founder of Heapify Global Community, leading the technical architecture and platform development.',
     '[{"platform": "github", "url": "https://github.com/Avi007-debug"}, {"platform": "linkedin", "url": "https://www.linkedin.com/in/avishkarmore/"}]'::jsonb, 3),
    ('Junaid Mollah', 'Co-Founder', 'Co-Founders', 'Contributes to community operations and builder initiatives.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/junaid-mollah-a59150319"}]'::jsonb, 4),
    ('Karthik', 'Co-Founder', 'Co-Founders', 'Drives community growth, partnerships, and builder programs.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/karthik-280b84331/"}]'::jsonb, 5),
    ('Madhusudan LS', 'Community Admin', 'Community', 'Keeps the community running smoothly day-to-day.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/madhusudanls/"}]'::jsonb, 6),
    ('Aahana Mohanty', 'Community Lead', 'Community', 'Co-drives community operations, events, and builder engagement.',
     '[{"platform": "linkedin", "url": "https://www.linkedin.com/in/aahana-mohanty-9a151a30b/"}]'::jsonb, 7),
    ('Stavan Rahul Khobare', 'Tech Lead', 'Technology', 'Platform engineer focused on backend systems and developer experience.',
     '[{"platform": "github", "url": "https://github.com/StavanRKhobare"}, {"platform": "linkedin", "url": "https://www.linkedin.com/in/stavan-rahul-khobare-463231386/"}]'::jsonb, 8),
    ('Mohammed Oveaz Khan', 'Tech Lead', 'Technology', 'Owns the database schema, access control, and platform security - keeping Heapify''s backend robust and reliable.',
     '[{"platform": "github", "url": "https://github.com/mddragon18"}, {"platform": "linkedin", "url": "https://www.linkedin.com/in/mohammed-oveaz-khan-8a020030a/"}]'::jsonb, 9),
    ('Harshith Gowda G S', 'Technology', 'Technology', 'Frontend developer shaping the interfaces and interactions that bring Heapify to life.',
     '[{"platform": "github", "url": "https://github.com/harshithGowda735"}, {"platform": "linkedin", "url": "https://www.linkedin.com/in/harshith-gowda-g-s-834b64377/"}]'::jsonb, 10),
    ('Swati Shinde', 'Technology', 'Technology', 'Builds and maintains core features of the Heapify platform.',
     '[{"platform": "github", "url": "https://github.com/swati0602"}, {"platform": "linkedin", "url": "https://www.linkedin.com/in/swati-shinde-tech/"}]'::jsonb, 11),
    ('Kishore', 'Tech Lead', 'Technology', 'Frontend engineer crafting the community''s digital experience.',
     '[{"platform": "github", "url": "https://github.com/KISHOR-glitch"}]'::jsonb, 12)
) as starting(display_name, role, section, bio, links, sort_order)
where not exists (select 1 from public.team_members);

insert into public.social_links (platform, url, description, sort_order)
select * from (values
    ('whatsapp', 'https://chat.whatsapp.com/EiPms0OwtDY87nkjuplDiZ',
     'Join the Heapify builder group on WhatsApp - quick updates, event reminders, and community check-ins.', 1),
    ('instagram', 'https://www.instagram.com/heapify_',
     'Event recaps, behind-the-scenes moments, and highlights from the Heapify builder community.', 2),
    ('x', 'https://x.com/Heapifyy',
     'Real-time announcements, event drops, and updates straight from the Heapify team.', 3),
    ('linkedin', 'https://www.linkedin.com/in/heapify-global-community-7bb767414/',
     'Community milestones, partner updates, and professional opportunities for builders.', 4),
    ('github', 'https://github.com/HeapifyGlobalCommunityy',
     'The code behind Heapify, including this website.', 5)
) as starting(platform, url, description, sort_order)
where not exists (select 1 from public.social_links);

commit;

notify pgrst, 'reload schema';

select 'Team members' as item, count(*) as rows from public.team_members
union all
select 'Social links', count(*) from public.social_links;
