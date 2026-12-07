-- BURN IT UP! starting content
-- Confirmed details come from the BURN IT UP! Christmas Edition promotion.
-- Rows marked is_placeholder = true are sample content to replace in the admin dashboard.

-- ---------------------------------------------------------------
-- Site settings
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
  ('Nutrition Expert', 'nutrition-expert-placeholder', 'expert', 'Nutrition and healthy eating', 'Placeholder profile. Replace with a confirmed nutrition professional from the admin dashboard.', 10, true),
  ('Wellness Professional', 'wellness-professional-placeholder', 'expert', 'Wellness and recovery', 'Placeholder profile. Replace with a confirmed wellness professional from the admin dashboard.', 11, true),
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
  starts_at, time_note, venue, city, faqs, registration_open, is_featured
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
  true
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
