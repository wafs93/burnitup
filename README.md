# BURN IT UP! Website

Fitness community platform for BURN IT UP! (@burnitup_ng).
Next.js 15, TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage), Framer Motion. Deploys to Vercel.

## 1. Install and run locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase keys
npm run dev
```

Without Supabase keys the public site still runs with the confirmed starting content (preview mode). Forms and the dashboard need Supabase.

## 2. Set up Supabase

1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. New query > paste `supabase/seed.sql` > Run.
4. Project Settings > API: copy the Project URL and anon key into `.env.local`.

## 3. Create the first admin

1. Supabase > Authentication > Users > Add user (email and password, auto confirm).
2. SQL Editor, run (with the real email):

```sql
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'admin@example.com';
```

3. Sign in at `/admin/login`.

To add more admins later, create the user and run the same insert.

## 4. Deploy to Vercel

```bash
npx vercel
```

Add these environment variables in Vercel (Settings > Environment Variables):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (the live domain, e.g. https://burnitup.ng)

In Supabase > Authentication > URL Configuration, set the Site URL to the live domain.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero, intro, experiences, upcoming events, partners, community, coaches, join, Instagram |
| `/about` | Philosophy, values, what we do |
| `/events` | Upcoming events, category filter, registration, event archive |
| `/events/[slug]` | Event detail: date, venue, coaches, partners, schedule, gallery, video, registration, FAQ |
| `/events/[slug]/confirmed` | Registration confirmation with booking reference and calendar link |
| `/workouts` | Programme directory with category and level filters |
| `/experts` | Coaches, experts, guest speakers, upcoming and past talks |
| `/nutrition`, `/nutrition/[slug]` | Articles and wellness resources |
| `/community` | Community story, gallery, testimonials, membership registration |
| `/partners` | Partners and sponsors, corporate enquiry form |
| `/contact` | Contact form with enquiry types, Instagram and WhatsApp |
| `/admin` | Team dashboard |

## Admin dashboard

- Dashboard overview: upcoming events, registrations, members, subscribers, new messages, testimonials to review
- Events: create, edit, delete; coaches and partners per event; capacity; open or close registration; featured event
- Registrations: search, filter by event, mark attended or cancelled, export CSV
- Workouts, Talks, Nutrition articles, Community stories
- Coaches & experts: name, photo, biography, specialisation, certifications, social links
- Partners & sponsors: logo, description, announcement, type
- Testimonials: visitors submit from the site, nothing shows until approved
- Photo gallery: bulk upload into Community, Event or Instagram albums
- Site content: official logo, homepage text and photos, contact details, social links, WhatsApp number
- Messages, Members, Newsletter: view, search, export CSV

## Content to confirm with BURN IT UP!

Content not confirmed by the business is either left out or marked as sample.

| Item | Status |
| --- | --- |
| Official logo | Upload in Admin > Site content. A temporary wordmark shows until then. |
| Photography | Image slots show a branded "Photo slot" panel until real photos are uploaded. |
| Christmas Edition event | Confirmed details loaded. Add the promo flyer as the event cover image. |
| Coach LALERE, Coach GAGZY | Names confirmed. Add photos, bios, specialisations and certifications. |
| FitForPurpose, Market Square | Shown as event partners of the Christmas Edition only. Add logos. |
| Workouts | Six proposed categories, marked "Sample". Replace with confirmed programmes. |
| Expert and speaker profiles | Three placeholder profiles, marked "Sample". |
| Nutrition articles | Three general sample articles, marked "Sample". Replace with expert-reviewed content. |
| Testimonials, community stories, talks | Empty until real content is added. |
| Email, phone, WhatsApp, address | Blank and hidden. Add in Admin > Site content when confirmed. |
| Event pricing | Registration is free. No payment flow was built. |

Untick "Mark as sample content" on any item once it has been replaced with real information.

## Security

- Row Level Security on every table. The public can read published content and submit forms only.
- Event registration goes through a database function that checks the event is published, open, upcoming and not full, and blocks duplicate emails.
- Admin access requires a Supabase login and a row in `public.admins`. Storage uploads are admin only.
- Forms are validated on the server with Zod and include a honeypot field against bots.
- CSV exports guard against spreadsheet formula injection.

## Project structure

```
src/app/(site)/        public pages
src/app/admin/         login, dashboard, generic CRUD pages, server actions
src/app/actions.ts     public form actions
src/components/        brand, site, forms, admin, ui components
src/lib/data.ts        public data access (Supabase, with preview fallback)
src/lib/admin/resources.ts   dashboard content types and fields
supabase/schema.sql    tables, policies, functions, storage bucket
supabase/seed.sql      confirmed starting content
```

To add a new field to a content type: add the column in Supabase, then add the field to `src/lib/admin/resources.ts`. The dashboard form, saving and listing pick it up automatically.
