-- Fit For Purpose Wellness Initiative starting content (fresh install, after schema.sql)
-- Confirmed details come from the BURN IT UP! Christmas Edition promotion.
-- Rows marked is_placeholder = true, and settings starting with [Placeholder, are
-- sample content to replace in the admin dashboard.

-- ---------------------------------------------------------------
-- Programmes and event categories
-- ---------------------------------------------------------------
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

insert into public.event_categories (slug, name, sort_order) values
  ('burnitup-event', 'BURN IT UP! Event', 1),
  ('community-walk', 'Community Walk', 2),
  ('fitness-seminar', 'Fitness Seminar', 3),
  ('group-cardio-class', 'Group Cardio Class', 4),
  ('corporate-wellness-event', 'Corporate Wellness Event', 5),
  ('special-edition', 'Special Edition', 6),
  ('other', 'Other', 7)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------
-- Organisation settings (parent site). [Placeholder ...] values are shown
-- on the site with a visible "Placeholder" label until they are replaced.
-- ---------------------------------------------------------------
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

-- ---------------------------------------------------------------
-- BURN IT UP! programme settings (used on /burnitup)
-- ---------------------------------------------------------------
insert into public.site_settings (key, value) values
  ('logo_url', ''),
  ('brand_description', 'We are a fitness platform, building a fitness community. We empower, connect, and elevate the local fitness communities wherever we go.'),
  ('hero_eyebrow', 'Fitness community platform. Nigeria.'),
  ('hero_headline', 'MORE THAN FITNESS. IT''S A MOVEMENT.'),
  ('hero_text', 'One community. One energy. Endless possibilities. We bring people together through fitness, wellness and experiences that inspire a healthier, stronger lifestyle.'),
  ('hero_image', ''),
  ('intro_headline', 'WE DON''T JUST BUILD BODIES. WE BUILD COMMUNITIES.'),
  ('intro_text', 'BURN IT UP! is a fitness platform built around people. We bring fitness lovers together in shared spaces, create workouts that welcome every level, and back local fitness communities so they can grow wherever we go.'),
  ('intro_image', ''),
  ('community_headline', 'YOUR PEOPLE. YOUR ENERGY. YOUR MOVEMENT.'),
  ('join_headline', 'YOUR FITNESS JOURNEY STARTS WITH COMMUNITY.'),
  ('join_text', 'Whether you''re just starting out or already living an active lifestyle, there''s a place for you here.'),
  ('join_image', ''),
  ('about_image', ''),
  ('instagram_url', 'https://www.instagram.com/burnitup_ng/'),
  ('instagram_handle', '@burnitup_ng'),
  ('tiktok_url', ''),
  ('youtube_url', ''),
  ('x_url', ''),
  ('contact_email', ''),
  ('contact_phone', ''),
  ('whatsapp_number', ''),
  ('address', '')
on conflict (key) do nothing;

-- ---------------------------------------------------------------
-- Coaches (confirmed names, details to be supplied)
-- ---------------------------------------------------------------
insert into public.coaches (name, slug, role_type, sort_order) values
  ('Coach LALERE', 'coach-lalere', 'coach', 1),
  ('Coach GAGZY', 'coach-gagzy', 'coach', 2)
on conflict (slug) do nothing;

-- Placeholder expert and speaker profiles
insert into public.coaches (name, slug, role_type, specialisation, bio, sort_order, is_placeholder) values
  ('Nutrition Expert', 'nutrition-expert-placeholder', 'nutrition_expert', 'Nutrition and healthy eating', 'Placeholder profile. Replace with a confirmed nutrition professional from the admin dashboard.', 10, true),
  ('Wellness Professional', 'wellness-professional-placeholder', 'wellness_professional', 'Wellness and recovery', 'Placeholder profile. Replace with a confirmed wellness professional from the admin dashboard.', 11, true),
  ('Guest Speaker', 'guest-speaker-placeholder', 'speaker', 'Fitness and lifestyle', 'Placeholder profile. Replace with a confirmed guest speaker from the admin dashboard.', 12, true)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------
-- Partners (associated with the Christmas Edition event)
-- ---------------------------------------------------------------
insert into public.partners (name, slug, tier, announcement, sort_order) values
  ('FitForPurpose', 'fitforpurpose', 'event_partner', 'Co-presenting partner, BURN IT UP! Christmas Edition, 19 December 2026.', 1),
  ('Market Square', 'market-square', 'event_partner', 'Co-presenting partner and host venue, BURN IT UP! Christmas Edition, 19 December 2026.', 2)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------
-- Featured event: Christmas Edition
-- ---------------------------------------------------------------
insert into public.events (
  slug, title, presented_by, category, tagline, summary, description,
  starts_at, time_note, venue, city, faqs, registration_open, is_featured,
  programme_id, category_id
) values (
  'christmas-edition-2026',
  'BURN IT UP! CHRISTMAS EDITION',
  'Presented by FitForPurpose and Market Square',
  'Special Edition',
  'Come earn your Christmas feast with one last burn with the gang.',
  'One last burn with the gang before Christmas. Led by Coach LALERE and Coach GAGZY at Market Square, Ota.',
  'Come earn your Christmas feast with one last burn with the gang.

BURN IT UP! closes the year with a Christmas Edition community workout, presented by FitForPurpose and Market Square and led by Coach LALERE and Coach GAGZY.

We start at 8 AM prompt. Register below to secure your spot.',
  '2026-12-19 08:00:00+01',
  '8 AM prompt',
  'Market Square',
  'Ota',
  'When and where is it?
Saturday 19 December 2026, 8 AM prompt, at Market Square, Ota.

Who is leading the session?
Coach LALERE and Coach GAGZY.

Who is presenting the event?
BURN IT UP! in partnership with FitForPurpose and Market Square.

How do I register?
Fill in the registration form on this page. You will get a booking reference on screen straight away.

I need to change or cancel my registration.
Send us a message through the Contact page with your booking reference and we will update it.',
  true,
  true,
  (select id from public.programmes where slug = 'burnitup'),
  (select id from public.event_categories where slug = 'special-edition')
) on conflict (slug) do nothing;

insert into public.event_coaches (event_id, coach_id)
select e.id, c.id from public.events e, public.coaches c
where e.slug = 'christmas-edition-2026' and c.slug in ('coach-lalere','coach-gagzy')
on conflict do nothing;

insert into public.event_partners (event_id, partner_id)
select e.id, p.id from public.events e, public.partners p
where e.slug = 'christmas-edition-2026' and p.slug in ('fitforpurpose','market-square')
on conflict do nothing;

-- ---------------------------------------------------------------
-- Workouts (proposed categories, sample entries)
-- ---------------------------------------------------------------
insert into public.workouts (title, slug, category, description, difficulty, sort_order, is_placeholder) values
  ('Group Workout', 'group-workout', 'Group Workouts', 'High-energy sessions where the whole crew trains together. Sample entry, replace with a confirmed programme.', 'All levels', 1, true),
  ('Strength Training', 'strength-training', 'Strength Training', 'Build real strength with guided compound movements and coached technique. Sample entry, replace with a confirmed programme.', 'Intermediate', 2, true),
  ('Cardio Session', 'cardio-session', 'Cardio', 'Get the heart rate up with intervals, circuits and conditioning. Sample entry, replace with a confirmed programme.', 'All levels', 3, true),
  ('Functional Fitness', 'functional-fitness', 'Functional Fitness', 'Train movements you use every day: pushing, pulling, carrying, squatting. Sample entry, replace with a confirmed programme.', 'Intermediate', 4, true),
  ('Beginner-Friendly Session', 'beginner-friendly-session', 'Beginner-Friendly', 'A welcoming starting point with scaled movements and plenty of coaching. Sample entry, replace with a confirmed programme.', 'Beginner', 5, true),
  ('Outdoor Fitness', 'outdoor-fitness', 'Outdoor Fitness', 'Training in open spaces, together, with the city as the gym. Sample entry, replace with a confirmed programme.', 'All levels', 6, true)
on conflict (slug) do nothing;

-- Workouts belong to the BURN IT UP! programme
update public.workouts set programme_id = (select id from public.programmes where slug = 'burnitup')
where programme_id is null;

-- ---------------------------------------------------------------
-- Corporate wellness services (descriptive sample copy)
-- ---------------------------------------------------------------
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

-- ---------------------------------------------------------------
-- Nutrition articles (sample, general guidance only)
-- ---------------------------------------------------------------
insert into public.articles (title, slug, category, excerpt, body, author_name, is_placeholder) values
  ('Hydration Before an Outdoor Session', 'hydration-before-an-outdoor-session', 'Healthy Lifestyle',
   'Morning workouts in the Nigerian heat call for a simple plan for water.',
   'Outdoor sessions start early, and the heat builds fast. Bring your own water bottle and sip through the session rather than waiting until you feel very thirsty.

How much you need depends on your body, the weather and how hard you train, so there is no single number that suits everyone.

If you have a health condition or take medication, speak to a doctor or a registered dietitian about what is right for you.

This is a sample article. Replace it with content written or reviewed by a qualified professional.',
   'BURN IT UP! Team', true),
  ('Building a Balanced Plate with Local Staples', 'building-a-balanced-plate-with-local-staples', 'Healthy Eating',
   'You do not need imported superfoods. A balanced plate can start with what is already in the market.',
   'Many familiar Nigerian foods can be part of a balanced plate: beans, fish, eggs, vegetables like ugu and efo, fruit, and whole grains.

A simple approach many people use is to include a protein, some vegetables and a carbohydrate at most meals, and adjust portions to their activity level.

Individual needs vary. For a plan built around your goals or health, talk to a registered dietitian.

This is a sample article. Replace it with content written or reviewed by a qualified professional.',
   'BURN IT UP! Team', true),
  ('Eating Around Your Workout', 'eating-around-your-workout', 'Nutrition Basics',
   'Some people train best on an empty stomach, others need a snack first. Learn what works for you.',
   'There is no one right way to eat before training. Some people prefer a light snack an hour or two before, others train first thing in the morning.

Pay attention to how you feel during sessions and adjust. After training, a normal balanced meal helps many people recover.

For personal advice, especially if you have a medical condition, consult a qualified nutrition professional.

This is a sample article. Replace it with content written or reviewed by a qualified professional.',
   'BURN IT UP! Team', true)
on conflict (slug) do nothing;
