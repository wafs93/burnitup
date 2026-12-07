-- =====================================================================
-- 002_fit_for_purpose.sql
-- Restructures the site as Fit For Purpose Wellness Initiative, with
-- BURN IT UP! as one of its programmes.
--
-- BEFORE YOU RUN THIS:
--   1. Take a backup. Supabase > Database > Backups (download the latest),
--      or from a terminal:
--        pg_dump "postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres" \
--          --no-owner --format=custom --file=backup-before-002.dump
--   2. Run this whole file in Supabase > SQL Editor > New query > Run.
--
-- SAFETY:
--   * Additive and idempotent. Safe to run more than once.
--   * No tables or columns are dropped. Existing rows are not deleted.
--   * Existing rows are only touched to fill NEW columns where they are
--     still empty (programme_id, category_id, admins.role), and to move
--     the two seeded SAMPLE expert profiles to the new role types.
--   * Policies are dropped and recreated by name (the same pattern as
--     schema.sql), which does not affect any data.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Admin roles: owner | editor
-- ---------------------------------------------------------------------
alter table public.admins add column if not exists role text not null default 'owner';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'admins_role_check') then
    alter table public.admins add constraint admins_role_check check (role in ('owner','editor'));
  end if;
end $$;

-- is_admin() keeps its meaning: any admin (owner or editor)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Programmes (also powers "Our Initiatives")
-- ---------------------------------------------------------------------
create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text,
  summary text,
  description text,
  hero_image text,
  logo text,
  accent_color text,
  theme text not null default 'custom' check (theme in ('parent','burnitup','custom')),
  has_dedicated_page boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.programmes (slug, name, tagline, summary, description, accent_color, theme, has_dedicated_page, sort_order, is_placeholder) values
  ('burnitup', 'BURN IT UP!', 'More than fitness. It''s a movement.',
   'High-energy community workouts and special-edition fitness events that bring people together to train.',
   'BURN IT UP! is a fitness platform built around people. We bring fitness lovers together in shared spaces, create workouts that welcome every level, and back local fitness communities so they can grow wherever we go.',
   '#e8231a', 'burnitup', true, 1, false),
  ('community-walks', 'Community Walks', 'Walk together, start together.',
   'Organised group walks open to every fitness level.',
   'Community walks are organised group walks that make it easy for anyone to get moving. Placeholder description: replace with confirmed programme details from the admin dashboard.',
   null, 'custom', false, 2, true),
  ('health-fitness-seminars', 'Health & Fitness Seminars', 'Learn from people who know.',
   'Seminars, awareness programmes and expert talks on health and fitness.',
   'Health and fitness seminars bring qualified speakers and the community together to learn about exercise, health and wellbeing. Placeholder description: replace with confirmed programme details from the admin dashboard.',
   null, 'custom', false, 3, true),
  ('group-cardio-classes', 'Group Cardio Classes', 'Raise your heart rate with the group.',
   'Coach-led group cardio sessions for all levels.',
   'Group cardio classes are coach-led sessions where people train together at their own pace. Placeholder description: replace with confirmed programme details from the admin dashboard.',
   null, 'custom', false, 4, true),
  ('corporate-wellness', 'Corporate Wellness Programmes', 'Wellness that works at work.',
   'Fitness and wellness programmes delivered for organisations and their teams.',
   'Corporate wellness programmes bring group fitness, wellness activities and health education into the workplace. Placeholder description: replace with confirmed programme details from the admin dashboard.',
   null, 'custom', false, 5, true),
  ('nutrition-wellness-education', 'Nutrition & Wellness Education', 'Practical knowledge for everyday health.',
   'Education on healthy eating and wellbeing, shared by qualified professionals.',
   'Nutrition and wellness education shares practical, general guidance on healthy eating and wellbeing. Placeholder description: replace with confirmed programme details from the admin dashboard.',
   null, 'custom', false, 6, true)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 3. Event categories
-- ---------------------------------------------------------------------
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.event_categories (slug, name, sort_order) values
  ('burnitup-event', 'BURN IT UP! Event', 1),
  ('community-walk', 'Community Walk', 2),
  ('fitness-seminar', 'Fitness Seminar', 3),
  ('group-cardio-class', 'Group Cardio Class', 4),
  ('corporate-wellness-event', 'Corporate Wellness Event', 5),
  ('special-edition', 'Special Edition', 6),
  ('other', 'Other', 7)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 4. Events: programme, category, status, registration info, paid flag
-- ---------------------------------------------------------------------
alter table public.events add column if not exists programme_id uuid references public.programmes(id) on delete set null;
alter table public.events add column if not exists category_id uuid references public.event_categories(id) on delete set null;
alter table public.events add column if not exists status text not null default 'scheduled';
alter table public.events add column if not exists registration_info text;
alter table public.events add column if not exists is_paid boolean not null default false;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'events_status_check') then
    alter table public.events add constraint events_status_check check (status in ('scheduled','postponed','cancelled','completed'));
  end if;
end $$;

create index if not exists events_programme_idx on public.events (programme_id);
create index if not exists events_status_idx on public.events (status);

-- Backfill: every existing event belongs to BURN IT UP! (only where not yet set)
update public.events
set programme_id = (select id from public.programmes where slug = 'burnitup')
where programme_id is null;

-- Backfill category_id from the legacy text column (only where not yet set)
update public.events e
set category_id = c.id
from public.event_categories c
where e.category_id is null and lower(trim(e.category)) = lower(c.name);

update public.events
set category_id = (select id from public.event_categories where slug = 'burnitup-event')
where category_id is null and lower(trim(category)) = 'community workout';

update public.events
set category_id = (select id from public.event_categories where slug = 'other')
where category_id is null;

-- Keep the legacy text column in step with category_id for backward compatibility
create or replace function public.events_sync_category()
returns trigger language plpgsql set search_path = public
as $$
begin
  if new.category_id is not null then
    select name into new.category from public.event_categories where id = new.category_id;
    if new.category is null then new.category := 'Other'; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists events_sync_category on public.events;
create trigger events_sync_category
  before insert or update of category_id on public.events
  for each row execute function public.events_sync_category();

-- ---------------------------------------------------------------------
-- 5. Registration: also reject cancelled and completed events.
--    Same signature and existing error codes; adds EVENT_CANCELLED. Postponed and paid events are closed to free registration.
-- ---------------------------------------------------------------------
create or replace function public.register_for_event(
  p_event_id uuid,
  p_full_name text,
  p_email text,
  p_phone text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_count int;
  v_ref text;
begin
  select * into v_event from public.events where id = p_event_id and published = true;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  if v_event.status = 'cancelled' then raise exception 'EVENT_CANCELLED'; end if;
  if v_event.status = 'completed' then raise exception 'EVENT_PASSED'; end if;
  if v_event.status = 'postponed' or v_event.is_paid or not v_event.registration_open then raise exception 'REGISTRATION_CLOSED'; end if;
  if v_event.starts_at < now() - interval '6 hours' then raise exception 'EVENT_PASSED'; end if;

  if v_event.capacity is not null then
    select count(*) into v_count from public.event_registrations
      where event_id = p_event_id and status <> 'cancelled';
    if v_count >= v_event.capacity then raise exception 'EVENT_FULL'; end if;
  end if;

  select reference into v_ref from public.event_registrations
    where event_id = p_event_id and lower(email) = lower(trim(p_email));
  if found then raise exception 'ALREADY_REGISTERED:%', v_ref; end if;

  v_ref := 'BIU-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.event_registrations (event_id, full_name, email, phone, reference)
  values (p_event_id, trim(p_full_name), lower(trim(p_email)), trim(p_phone), v_ref);

  return v_ref;
end;
$$;

grant execute on function public.register_for_event(uuid, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. Corporate enquiries, services and confirmed clients
-- ---------------------------------------------------------------------
create table if not exists public.corporate_enquiries (
  id uuid primary key default gen_random_uuid(),
  organisation_name text not null check (char_length(organisation_name) between 2 and 160),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  phone text check (phone is null or char_length(phone) between 7 and 30),
  programme_type text check (programme_type is null or char_length(programme_type) <= 160),
  team_size text check (team_size is null or char_length(team_size) <= 40),
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'new' check (status in ('new','contacted','proposal_sent','confirmed','closed')),
  admin_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.corporate_services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image text,
  sort_order int not null default 0,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- Seed services once (only if the table is empty, so edits are never duplicated)
insert into public.corporate_services (title, description, sort_order, is_placeholder)
select * from (values
  ('Corporate group fitness', 'Coach-led group fitness sessions for teams, at your workplace or a venue nearby.', 1, true),
  ('Employee cardio sessions', 'Energising cardio sessions that colleagues can join whatever their fitness level.', 2, true),
  ('Workplace wellness activities', 'Activities that encourage movement, rest and healthier habits during the working week.', 3, true),
  ('Organised fitness events', 'Planned and delivered fitness events for staff, from team days to company-wide challenges.', 4, true),
  ('Health and fitness seminars', 'Talks and seminars from qualified professionals on fitness, nutrition and wellbeing.', 5, true),
  ('Corporate wellness engagement programmes', 'Ongoing programmes that keep teams engaged with their health over weeks or months.', 6, true)
) as v(title, description, sort_order, is_placeholder)
where not exists (select 1 from public.corporate_services);

create table if not exists public.corporate_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo text,
  description text,
  website text,
  confirmed boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists corporate_enquiries_created_idx on public.corporate_enquiries (created_at desc);

-- ---------------------------------------------------------------------
-- 7. Content can belong to the parent (null) or to a programme
-- ---------------------------------------------------------------------
alter table public.gallery_images add column if not exists programme_id uuid references public.programmes(id) on delete set null;
alter table public.community_stories add column if not exists programme_id uuid references public.programmes(id) on delete set null;
alter table public.workouts add column if not exists programme_id uuid references public.programmes(id) on delete set null;
alter table public.testimonials add column if not exists programme_id uuid references public.programmes(id) on delete set null;
alter table public.partners add column if not exists programme_id uuid references public.programmes(id) on delete set null;

update public.workouts
set programme_id = (select id from public.programmes where slug = 'burnitup')
where programme_id is null;

-- ---------------------------------------------------------------------
-- 8. Extend check constraints (old values kept)
-- ---------------------------------------------------------------------
alter table public.partners drop constraint if exists partners_tier_check;
alter table public.partners add constraint partners_tier_check
  check (tier in ('event_partner','sponsor','partner','corporate_partner','community_partner','wellness_collaboration'));

alter table public.coaches drop constraint if exists coaches_role_type_check;
alter table public.coaches add constraint coaches_role_type_check
  check (role_type in ('coach','expert','speaker','nutrition_expert','wellness_professional'));

-- Move only the two seeded SAMPLE profiles to the new, more specific roles
update public.coaches set role_type = 'nutrition_expert'
where slug = 'nutrition-expert-placeholder' and role_type = 'expert' and is_placeholder = true;
update public.coaches set role_type = 'wellness_professional'
where slug = 'wellness-professional-placeholder' and role_type = 'expert' and is_placeholder = true;

-- ---------------------------------------------------------------------
-- 9. Site settings: organisation keys (existing keys are never changed)
-- ---------------------------------------------------------------------
insert into public.site_settings (key, value) values
  ('org_name', 'Fit For Purpose Wellness Initiative'),
  ('org_short_name', 'Fit For Purpose'),
  ('org_logo_url', ''),
  ('org_tagline', '[Placeholder: official tagline to be supplied]'),
  ('org_overview', '[Placeholder: official overview of Fit For Purpose Wellness Initiative to be supplied]'),
  ('org_mission', '[Placeholder: official mission to be supplied]'),
  ('org_vision', '[Placeholder: official vision to be supplied]'),
  ('org_values', '[Placeholder: value 1 to be supplied]
[Placeholder: value 2 to be supplied]
[Placeholder: value 3 to be supplied]'),
  ('org_objectives', '[Placeholder: objective 1 to be supplied]
[Placeholder: objective 2 to be supplied]
[Placeholder: objective 3 to be supplied]'),
  ('home_hero_headline', 'BUILDING HEALTHIER PEOPLE. STRONGER COMMUNITIES.'),
  ('home_hero_text', 'Fit For Purpose Wellness Initiative is a not-for-profit bringing people together through community fitness events, health and fitness education, corporate wellness programmes and expert coaching.'),
  ('home_hero_image', ''),
  ('corporate_headline', 'HEALTHIER TEAMS. STRONGER ORGANISATIONS.'),
  ('corporate_intro', 'We design and deliver fitness and wellness programmes for organisations: group fitness, cardio sessions, wellness activities, seminars and events that help teams feel and work better.'),
  ('corporate_hero_image', ''),
  ('corporate_faqs', '[Placeholder: question 1]
[Placeholder: answer to be supplied by the organisation]

[Placeholder: question 2]
[Placeholder: answer to be supplied by the organisation]'),
  ('final_cta_headline', 'YOUR WELLNESS JOURNEY STARTS HERE.'),
  ('brand_primary', ''),
  ('brand_accent', ''),
  ('brand_ink', ''),
  ('brand_paper', '')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 10. Row Level Security for new tables (same pattern as schema.sql)
-- ---------------------------------------------------------------------
alter table public.programmes enable row level security;
alter table public.event_categories enable row level security;
alter table public.corporate_enquiries enable row level security;
alter table public.corporate_services enable row level security;
alter table public.corporate_clients enable row level security;

do $$
declare t text;
begin
  -- Published content: public reads published rows, admins (owners and editors) manage
  foreach t in array array['programmes','corporate_services'] loop
    execute format('drop policy if exists "public read %1$s" on public.%1$I', t);
    execute format('create policy "public read %1$s" on public.%1$I for select using (published = true or public.is_admin())', t);
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format('create policy "admin write %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  -- Lookup tables: public reads all
  execute 'drop policy if exists "public read event_categories" on public.event_categories';
  execute 'create policy "public read event_categories" on public.event_categories for select using (true)';
  execute 'drop policy if exists "admin write event_categories" on public.event_categories';
  execute 'create policy "admin write event_categories" on public.event_categories for all using (public.is_admin()) with check (public.is_admin())';

  -- Inbound submissions: public may insert; admins read and update; only owners delete
  foreach t in array array['contact_messages','newsletter_subscribers','members','corporate_enquiries'] loop
    execute format('drop policy if exists "public insert %1$s" on public.%1$I', t);
    execute format('create policy "public insert %1$s" on public.%1$I for insert with check (true)', t);
    execute format('drop policy if exists "admin manage %1$s" on public.%1$I', t);
    execute format('drop policy if exists "admin read %1$s" on public.%1$I', t);
    execute format('create policy "admin read %1$s" on public.%1$I for select using (public.is_admin())', t);
    execute format('drop policy if exists "admin update %1$s" on public.%1$I', t);
    execute format('create policy "admin update %1$s" on public.%1$I for update using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop policy if exists "owner delete %1$s" on public.%1$I', t);
    execute format('create policy "owner delete %1$s" on public.%1$I for delete using (public.is_owner())', t);
  end loop;
end $$;

-- Corporate enquiries: new submissions always start as "new" with no admin notes
drop policy if exists "public insert corporate_enquiries" on public.corporate_enquiries;
create policy "public insert corporate_enquiries" on public.corporate_enquiries
  for insert with check (status = 'new' and admin_notes is null);

-- Registrations: inserted only through register_for_event(); admins read and update; owners delete
drop policy if exists "admin manage registrations" on public.event_registrations;
drop policy if exists "admin read registrations" on public.event_registrations;
create policy "admin read registrations" on public.event_registrations for select using (public.is_admin());
drop policy if exists "admin update registrations" on public.event_registrations;
create policy "admin update registrations" on public.event_registrations for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin insert registrations" on public.event_registrations;
create policy "admin insert registrations" on public.event_registrations for insert with check (public.is_admin());
drop policy if exists "owner delete registrations" on public.event_registrations;
create policy "owner delete registrations" on public.event_registrations for delete using (public.is_owner());

-- Confirmed clients: public sees only confirmed and published records
drop policy if exists "public read corporate_clients" on public.corporate_clients;
create policy "public read corporate_clients" on public.corporate_clients
  for select using ((confirmed = true and published = true) or public.is_admin());
drop policy if exists "admin write corporate_clients" on public.corporate_clients;
create policy "admin write corporate_clients" on public.corporate_clients
  for all using (public.is_admin()) with check (public.is_admin());

-- Admins: any admin can see the list; only owners change roles or remove admins
drop policy if exists "owners update admins" on public.admins;
create policy "owners update admins" on public.admins for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owners delete admins" on public.admins;
create policy "owners delete admins" on public.admins for delete using (public.is_owner());

-- Media: any admin uploads, only owners delete files
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete using (bucket_id = 'media' and public.is_owner());

-- Done. Check with:
--   select e.title, p.name as programme, c.name as category, e.status
--   from public.events e
--   left join public.programmes p on p.id = e.programme_id
--   left join public.event_categories c on c.id = e.category_id;
