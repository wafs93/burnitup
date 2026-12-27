# Fit For Purpose Wellness Initiative

Official website of the Fit For Purpose Wellness Initiative, a not-for-profit wellness organisation, and home of its programmes, including BURN IT UP! (@burnitup_ng).
Next.js 15, TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage), Framer Motion. Deploys to Vercel.

## 1. Install and run locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase keys
npm run dev
```

Without Supabase keys the public site still runs with the starting content (preview mode). Forms and the dashboard need Supabase.

## 2. Set up Supabase

### New project

1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. New query > paste `supabase/seed.sql` > Run.
4. Project Settings > API: copy the Project URL and anon key into `.env.local`.

`schema.sql` already includes everything in the migrations. Do not run the migrations on a new project.

### Existing BURN IT UP! project (upgrade)

The live database was created from the original `schema.sql`. Upgrade it with the migration, which only adds tables, columns, policies and settings. It never drops or overwrites existing content.

1. Back up first: Supabase > Database > Backups (download or confirm a recent backup), or run
   `pg_dump "$DATABASE_URL" --no-owner --format=custom --file=backup-before-002.dump`.
2. SQL Editor > New query > paste `supabase/migrations/002_fit_for_purpose.sql` > Run.
3. Check: `select slug, name from public.programmes;` returns six programmes, and the Christmas Edition event has a programme and category.

The migration is safe to run more than once.

## 3. Admin access

Admins have a role:

- **Owner**: everything, including changing admin roles, deleting submissions (messages, enquiries, registrations, members, subscribers) and deleting media files.
- **Editor**: manages content, events, programmes and enquiries, but cannot delete submissions or media, or manage admins.

Existing admins become owners when the migration runs.

To add an admin:

1. Supabase > Authentication > Users > Invite user (or Add user with auto confirm).
2. SQL Editor, run (with the real email and role):

```sql
insert into public.admins (user_id, email, role)
select id, email, 'editor' from auth.users where email = 'admin@example.com'
on conflict (user_id) do update set role = excluded.role;
```

3. They sign in at `/admin/login`. Owners can change roles later in Admin > Settings > Admins.

## 4. Deploy to Vercel

Environment variables (Vercel > Settings > Environment Variables):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`: the live domain, e.g. `https://example.org`. Used for canonical URLs, the sitemap, Open Graph and structured data. There is no hard-coded domain.

In Supabase > Authentication > URL Configuration, set the Site URL to the live domain.

## Pages

### Fit For Purpose (parent organisation)

| Route | Purpose |
| --- | --- |
| `/` | Homepage: hero, about, initiatives, upcoming events, corporate wellness, coaches, nutrition, community, partners, call to action |
| `/about` | Overview, mission, vision, values, objectives (from Admin > Organisation) |
| `/initiatives` | All programmes |
| `/initiatives/[slug]` | Programme page (BURN IT UP! redirects to `/burnitup`) |
| `/events` | Events across all programmes, filter by programme, category and status |
| `/events/[slug]` | Event detail. BURN IT UP! events use the BURN IT UP! look, others use the parent look |
| `/events/[slug]/confirmed` | Registration confirmation |
| `/corporate-wellness` | Corporate services, how it works, formats, FAQ, enquiry form |
| `/coaches` | Coaches, nutrition experts, wellness professionals, guest speakers, talks |
| `/nutrition`, `/nutrition/[slug]` | Articles and wellness resources |
| `/community` | Stories, gallery, testimonials, membership |
| `/partners` | Partners, sponsors, collaborations, partnership enquiry |
| `/contact` | Contact form |

### BURN IT UP! (programme)

| Route | Purpose |
| --- | --- |
| `/burnitup` | Programme page: hero, upcoming burns, how to register, workouts, coaches, partners, past burns |
| `/burnitup/events` | BURN IT UP! events only |
| `/burnitup/workouts` | Workout directory |

Redirects: `/experts` > `/coaches`, `/workouts` > `/burnitup/workouts`, `/initiatives/burnitup` > `/burnitup`.

## Admin dashboard (`/admin`)

- **Overview**: upcoming events across programmes, registrations, new corporate enquiries, new messages, members, subscribers, testimonials to review
- **Organisation**: name, logo, overview, mission, vision, values, objectives, brand colours; parent homepage text and photos
- **Events**: events (programme, category, status, registration information, paid flag; filter by programme and status), registrations (filter by event or programme, CSV), event categories
- **Programmes**: programmes, BURN IT UP! page content, workouts
- **Corporate**: enquiries (status, internal notes, CSV, new-count badge), services, confirmed clients, corporate page content
- **People**: coaches and experts, talks, partners
- **Content**: nutrition and wellness articles, media library (copy URLs; owners can delete)
- **Community**: members, stories, testimonials, photo gallery
- **Inbox**: messages, newsletter
- **Settings**: contact and social links, admins (owners only)

Gallery photos, stories, testimonials, workouts and partners can belong to a programme or to Fit For Purpose as a whole.

## Brand

- The parent site uses `data-brand="ffp"`, BURN IT UP! uses `data-brand="burnitup"`. Colours and fonts are CSS variables in `src/app/globals.css` (`--brand-ink`, `--brand-paper`, `--brand-primary`, `--brand-accent`, `--brand-muted`, `--font-display`, `--font-body`).
- The parent palette comes from the official logo (olive and lime) and the display font is Rubik. Override colours in Admin > Organisation > Brand colours, or change the `[data-brand="ffp"]` block. Fonts are loaded in `src/app/fonts.ts`.
- The official logos are built in (`src/components/brand/ffp-mark.tsx`, `public/brand`). A logo uploaded in the dashboard replaces them.

## Content to confirm

Nothing about the organisation has been invented. Official content supplied in December 2026 lives in `src/lib/official.ts`. It is shown wherever the dashboard still holds "[Placeholder ...]" text; anything typed in the dashboard replaces it. Sample coaches, articles and workouts are hidden from the public site.

| Item | Where to add it |
| --- | --- |
| Official logo, brand colours | Admin > Organisation |
| Overview, mission, vision, values, objectives | Admin > Organisation |
| Homepage hero text and photo | Admin > Organisation > Parent homepage |
| Corporate wellness intro, FAQ answers, photo | Admin > Corporate > Corporate page |
| Programme descriptions (other than BURN IT UP!) | Admin > Programmes (marked "Sample") |
| Email, phone, WhatsApp, address, social links | Admin > Settings > Contact and social |
| Photography | Every image slot shows a branded panel until a photo is uploaded |
| Confirmed corporate clients | Admin > Corporate > Confirmed clients. Nothing shows until a record is confirmed and published |
| Coach photos, bios, certifications | Admin > People > Coaches & experts |

No payments are taken on the site. A paid event shows its registration information instead of the free registration form.

## Security

- Row Level Security on every table. The public can read published content and submit forms only.
- Event registration goes through a database function that checks the event is published, scheduled, open, upcoming, free and not full, and blocks duplicate emails.
- Admin access requires a Supabase login and a row in `public.admins`. Deleting submissions and media is limited to owners in the database policies, not only in the interface.
- Forms are validated on the server with Zod and include a honeypot field against bots.
- CSV exports guard against spreadsheet formula injection.

## Project structure

```
src/app/(ffp)/          parent organisation pages
src/app/(burnitup)/     BURN IT UP! programme pages
src/app/(event)/        event detail (themed by programme)
src/app/admin/          login, dashboard, generic CRUD pages, server actions
src/app/actions.ts      public form actions
src/components/         brand, site, forms, admin, ui components
src/lib/data.ts         public data access (Supabase, with preview fallback)
src/lib/events.ts       event status, countdown and registration rules
src/lib/admin/resources.ts   dashboard content types, fields and site content tabs
supabase/schema.sql     full schema for a new project
supabase/seed.sql       starting content
supabase/migrations/    upgrades for an existing project
```

To add a field to a content type: add the column with a migration, then add the field to `src/lib/admin/resources.ts`. The dashboard form, saving and listing pick it up automatically.
