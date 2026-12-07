-- Fit For Purpose Wellness Initiative database schema (includes the BURN IT UP! programme)
-- Fresh install: run this once in Supabase: SQL Editor > New query > paste > Run.
-- Then run seed.sql for the confirmed starting content.
-- Existing databases created before the restructure: run migrations/002_fit_for_purpose.sql instead.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'owner' constraint admins_role_check check (role in ('owner','editor')),
  created_at timestamptz not null default now()
);

-- Any admin (owner or editor)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Owners manage admins and can delete inbound submissions and media files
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

-- ---------------------------------------------------------------
-- Programmes (BURN IT UP! and the other initiatives)
-- ---------------------------------------------------------------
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

create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Site settings (homepage copy, contact details, socials)
-- ---------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- People: coaches, experts, guest speakers
-- ---------------------------------------------------------------
create table if not exists public.coaches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  role_type text not null default 'coach' constraint coaches_role_type_check check (role_type in ('coach','expert','speaker','nutrition_expert','wellness_professional')),
  photo text,
  bio text,
  specialisation text,
  certifications text,
  instagram text,
  other_link text,
  sort_order int not null default 0,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Partners and sponsors
-- ---------------------------------------------------------------
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tier text not null default 'event_partner' constraint partners_tier_check check (tier in ('event_partner','sponsor','partner','corporate_partner','community_partner','wellness_collaboration')),
  logo text,
  description text,
  announcement text,
  website text,
  instagram text,
  sort_order int not null default 0,
  published boolean not null default true,
  programme_id uuid references public.programmes(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  presented_by text,
  category text not null default 'Community Workout',
  tagline text,
  summary text,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  time_note text,
  venue text,
  city text,
  cover_image text,
  video_url text,
  schedule text,
  faqs text,
  capacity int,
  registration_open boolean not null default true,
  is_featured boolean not null default false,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  programme_id uuid references public.programmes(id) on delete set null,
  category_id uuid references public.event_categories(id) on delete set null,
  status text not null default 'scheduled' constraint events_status_check check (status in ('scheduled','postponed','cancelled','completed')),
  registration_info text,
  is_paid boolean not null default false,
  created_at timestamptz not null default now()
);

-- Keep the legacy text column "category" in step with category_id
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

create table if not exists public.event_coaches (
  event_id uuid references public.events(id) on delete cascade,
  coach_id uuid references public.coaches(id) on delete cascade,
  primary key (event_id, coach_id)
);

create table if not exists public.event_partners (
  event_id uuid references public.events(id) on delete cascade,
  partner_id uuid references public.partners(id) on delete cascade,
  primary key (event_id, partner_id)
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  phone text not null check (char_length(phone) between 7 and 30),
  reference text not null unique,
  status text not null default 'registered' check (status in ('registered','attended','cancelled')),
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

-- ---------------------------------------------------------------
-- Talks
-- ---------------------------------------------------------------
create table if not exists public.talks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  speaker_id uuid references public.coaches(id) on delete set null,
  description text,
  starts_at timestamptz,
  venue text,
  cover_image text,
  recording_url text,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Workouts
-- ---------------------------------------------------------------
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,
  description text,
  image text,
  difficulty text not null default 'All levels' check (difficulty in ('All levels','Beginner','Intermediate','Advanced')),
  duration text,
  schedule text,
  sort_order int not null default 0,
  published boolean not null default true,
  is_placeholder boolean not null default false,
  programme_id uuid references public.programmes(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Nutrition articles
-- ---------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Healthy Eating',
  excerpt text,
  body text,
  cover_image text,
  author_id uuid references public.coaches(id) on delete set null,
  author_name text,
  published_at timestamptz not null default now(),
  published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Community
-- ---------------------------------------------------------------
create table if not exists public.community_stories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  image text,
  video_url text,
  published boolean not null default true,
  programme_id uuid references public.programmes(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  quote text not null check (char_length(quote) between 10 and 600),
  context text,
  photo text,
  approved boolean not null default false,
  programme_id uuid references public.programmes(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  album text not null default 'community' check (album in ('community','instagram','event')),
  event_id uuid references public.events(id) on delete set null,
  link_url text,
  sort_order int not null default 0,
  programme_id uuid references public.programmes(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Inbound: contact, newsletter, members
-- ---------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  phone text,
  organisation text,
  enquiry_type text not null default 'general' check (enquiry_type in ('general','partnership','sponsorship','event_collaboration','coach','media')),
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'new' check (status in ('new','read','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 200),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null unique check (char_length(email) between 5 and 200),
  phone text,
  city text,
  fitness_level text,
  interests text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Corporate wellness
-- ---------------------------------------------------------------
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

-- Confirmed clients only. Hidden on the site until confirmed and published.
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

-- ---------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------
create index if not exists events_starts_at_idx on public.events (starts_at);
create index if not exists registrations_event_idx on public.event_registrations (event_id);
create index if not exists gallery_album_idx on public.gallery_images (album, sort_order);
create index if not exists articles_published_idx on public.articles (published_at desc);
create index if not exists events_programme_idx on public.events (programme_id);
create index if not exists events_status_idx on public.events (status);
create index if not exists corporate_enquiries_created_idx on public.corporate_enquiries (created_at desc);

-- ---------------------------------------------------------------
-- Event registration function (checks event state and capacity)
-- ---------------------------------------------------------------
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

-- Public count of registrations (spots left), without exposing personal data
create or replace function public.event_registration_count(p_event_id uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from public.event_registrations
  where event_id = p_event_id and status <> 'cancelled';
$$;

grant execute on function public.event_registration_count(uuid) to anon, authenticated;

-- ---------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.site_settings enable row level security;
alter table public.coaches enable row level security;
alter table public.partners enable row level security;
alter table public.events enable row level security;
alter table public.event_coaches enable row level security;
alter table public.event_partners enable row level security;
alter table public.event_registrations enable row level security;
alter table public.talks enable row level security;
alter table public.workouts enable row level security;
alter table public.articles enable row level security;
alter table public.community_stories enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery_images enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.members enable row level security;
alter table public.programmes enable row level security;
alter table public.event_categories enable row level security;
alter table public.corporate_enquiries enable row level security;
alter table public.corporate_services enable row level security;
alter table public.corporate_clients enable row level security;

-- Admins table: admins can see the list; only owners change roles or remove admins.
-- New admins are added with SQL (see README).
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select using (public.is_admin());
drop policy if exists "owners update admins" on public.admins;
create policy "owners update admins" on public.admins for update using (public.is_owner()) with check (public.is_owner());
drop policy if exists "owners delete admins" on public.admins;
create policy "owners delete admins" on public.admins for delete using (public.is_owner());

-- Public read of published content, admin full access
do $$
declare t text;
begin
  foreach t in array array['coaches','partners','events','talks','workouts','articles','community_stories','programmes','corporate_services'] loop
    execute format('drop policy if exists "public read %1$s" on public.%1$I', t);
    execute format('create policy "public read %1$s" on public.%1$I for select using (published = true or public.is_admin())', t);
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format('create policy "admin write %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  foreach t in array array['site_settings','event_coaches','event_partners','gallery_images','event_categories'] loop
    execute format('drop policy if exists "public read %1$s" on public.%1$I', t);
    execute format('create policy "public read %1$s" on public.%1$I for select using (true)', t);
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format('create policy "admin write %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  -- Inbound tables: public may insert; admins read and update; only owners delete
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

-- Confirmed clients: public sees only confirmed and published records
drop policy if exists "public read corporate_clients" on public.corporate_clients;
create policy "public read corporate_clients" on public.corporate_clients
  for select using ((confirmed = true and published = true) or public.is_admin());
drop policy if exists "admin write corporate_clients" on public.corporate_clients;
create policy "admin write corporate_clients" on public.corporate_clients
  for all using (public.is_admin()) with check (public.is_admin());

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

-- Testimonials: public reads approved, public submits unapproved, admin manages
drop policy if exists "public read testimonials" on public.testimonials;
create policy "public read testimonials" on public.testimonials
  for select using (approved = true or public.is_admin());
drop policy if exists "public submit testimonials" on public.testimonials;
create policy "public submit testimonials" on public.testimonials
  for insert with check (approved = false);
drop policy if exists "admin manage testimonials" on public.testimonials;
create policy "admin manage testimonials" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------
-- Storage bucket for images
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete using (bucket_id = 'media' and public.is_owner());
