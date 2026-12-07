/**
 * Preview content used only when Supabase environment variables are not set.
 * It mirrors supabase/seed.sql so the site can be previewed before the database is connected.
 */
import type { Article, Coach, CorporateService, EventCategory, EventWithRelations, Partner, Programme, Settings, Workout } from "./types";

export const fallbackSettings: Settings = {
  // Organisation (parent site)
  org_name: "Fit For Purpose Wellness Initiative",
  org_short_name: "Fit For Purpose",
  org_logo_url: "",
  org_tagline: "[Placeholder: official tagline to be supplied]",
  org_overview: "[Placeholder: official overview of Fit For Purpose Wellness Initiative to be supplied]",
  org_mission: "[Placeholder: official mission to be supplied]",
  org_vision: "[Placeholder: official vision to be supplied]",
  org_values: "[Placeholder: value 1 to be supplied]\n[Placeholder: value 2 to be supplied]\n[Placeholder: value 3 to be supplied]",
  org_objectives: "[Placeholder: objective 1 to be supplied]\n[Placeholder: objective 2 to be supplied]\n[Placeholder: objective 3 to be supplied]",
  home_hero_headline: "BUILDING HEALTHIER PEOPLE. STRONGER COMMUNITIES.",
  home_hero_text:
    "Fit For Purpose Wellness Initiative is a not-for-profit bringing people together through community fitness events, health and fitness education, corporate wellness programmes and expert coaching.",
  home_hero_image: "",
  corporate_headline: "HEALTHIER TEAMS. STRONGER ORGANISATIONS.",
  corporate_intro:
    "We design and deliver fitness and wellness programmes for organisations: group fitness, cardio sessions, wellness activities, seminars and events that help teams feel and work better.",
  corporate_hero_image: "",
  corporate_faqs:
    "[Placeholder: question 1]\n[Placeholder: answer to be supplied by the organisation]\n\n[Placeholder: question 2]\n[Placeholder: answer to be supplied by the organisation]",
  final_cta_headline: "YOUR WELLNESS JOURNEY STARTS HERE.",
  brand_primary: "",
  brand_accent: "",
  brand_ink: "",
  brand_paper: "",

  // BURN IT UP! programme
  logo_url: "",
  brand_description:
    "We are a fitness platform, building a fitness community. We empower, connect, and elevate the local fitness communities wherever we go.",
  hero_eyebrow: "Fitness community platform. Nigeria.",
  hero_headline: "MORE THAN FITNESS. IT'S A MOVEMENT.",
  hero_text:
    "One community. One energy. Endless possibilities. We bring people together through fitness, wellness and experiences that inspire a healthier, stronger lifestyle.",
  hero_image: "",
  intro_headline: "WE DON'T JUST BUILD BODIES. WE BUILD COMMUNITIES.",
  intro_text:
    "BURN IT UP! is a fitness platform built around people. We bring fitness lovers together in shared spaces, create workouts that welcome every level, and back local fitness communities so they can grow wherever we go.",
  intro_image: "",
  community_headline: "YOUR PEOPLE. YOUR ENERGY. YOUR MOVEMENT.",
  join_headline: "YOUR FITNESS JOURNEY STARTS WITH COMMUNITY.",
  join_text:
    "Whether you're just starting out or already living an active lifestyle, there's a place for you here.",
  join_image: "",
  about_image: "",
  instagram_url: "https://www.instagram.com/burnitup_ng/",
  instagram_handle: "@burnitup_ng",
  tiktok_url: "",
  youtube_url: "",
  x_url: "",
  contact_email: "",
  contact_phone: "",
  whatsapp_number: "",
  address: "",
};

const coach = (id: string, name: string, slug: string, extra: Partial<Coach> = {}): Coach => ({
  id,
  name,
  slug,
  role_type: "coach",
  photo: null,
  bio: null,
  specialisation: null,
  certifications: null,
  instagram: null,
  other_link: null,
  sort_order: 0,
  published: true,
  is_placeholder: false,
  ...extra,
});

export const fallbackCoaches: Coach[] = [
  coach("c1", "Coach LALERE", "coach-lalere", { sort_order: 1 }),
  coach("c2", "Coach GAGZY", "coach-gagzy", { sort_order: 2 }),
  coach("c3", "Nutrition Expert", "nutrition-expert-placeholder", {
    role_type: "nutrition_expert",
    specialisation: "Nutrition and healthy eating",
    bio: "Placeholder profile. Replace with a confirmed nutrition professional from the admin dashboard.",
    is_placeholder: true,
    sort_order: 10,
  }),
  coach("c4", "Wellness Professional", "wellness-professional-placeholder", {
    role_type: "wellness_professional",
    specialisation: "Wellness and recovery",
    bio: "Placeholder profile. Replace with a confirmed wellness professional from the admin dashboard.",
    is_placeholder: true,
    sort_order: 11,
  }),
  coach("c5", "Guest Speaker", "guest-speaker-placeholder", {
    role_type: "speaker",
    specialisation: "Fitness and lifestyle",
    bio: "Placeholder profile. Replace with a confirmed guest speaker from the admin dashboard.",
    is_placeholder: true,
    sort_order: 12,
  }),
];

const programme = (id: string, slug: string, name: string, tagline: string, summary: string, description: string, sort: number, extra: Partial<Programme> = {}): Programme => ({
  id,
  slug,
  name,
  tagline,
  summary,
  description,
  hero_image: null,
  logo: null,
  accent_color: null,
  theme: "custom",
  has_dedicated_page: false,
  sort_order: sort,
  published: true,
  is_placeholder: true,
  ...extra,
});

export const fallbackProgrammes: Programme[] = [
  programme(
    "pr1",
    "burnitup",
    "BURN IT UP!",
    "More than fitness. It's a movement.",
    "High-energy community workouts and special-edition fitness events that bring people together to train.",
    "BURN IT UP! is a fitness platform built around people. We bring fitness lovers together in shared spaces, create workouts that welcome every level, and back local fitness communities so they can grow wherever we go.",
    1,
    { theme: "burnitup", has_dedicated_page: true, is_placeholder: false, accent_color: "#e8231a" }
  ),
  programme("pr2", "community-walks", "Community Walks", "Walk together, start together.", "Organised group walks open to every fitness level.", "Community walks are organised group walks that make it easy for anyone to get moving. Placeholder description: replace with confirmed programme details from the admin dashboard.", 2),
  programme("pr3", "health-fitness-seminars", "Health & Fitness Seminars", "Learn from people who know.", "Seminars, awareness programmes and expert talks on health and fitness.", "Health and fitness seminars bring qualified speakers and the community together to learn about exercise, health and wellbeing. Placeholder description: replace with confirmed programme details from the admin dashboard.", 3),
  programme("pr4", "group-cardio-classes", "Group Cardio Classes", "Raise your heart rate with the group.", "Coach-led group cardio sessions for all levels.", "Group cardio classes are coach-led sessions where people train together at their own pace. Placeholder description: replace with confirmed programme details from the admin dashboard.", 4),
  programme("pr5", "corporate-wellness", "Corporate Wellness Programmes", "Wellness that works at work.", "Fitness and wellness programmes delivered for organisations and their teams.", "Corporate wellness programmes bring group fitness, wellness activities and health education into the workplace. Placeholder description: replace with confirmed programme details from the admin dashboard.", 5),
  programme("pr6", "nutrition-wellness-education", "Nutrition & Wellness Education", "Practical knowledge for everyday health.", "Education on healthy eating and wellbeing, shared by qualified professionals.", "Nutrition and wellness education shares practical, general guidance on healthy eating and wellbeing. Placeholder description: replace with confirmed programme details from the admin dashboard.", 6),
];

export const fallbackCategories: EventCategory[] = [
  ["burnitup-event", "BURN IT UP! Event"],
  ["community-walk", "Community Walk"],
  ["fitness-seminar", "Fitness Seminar"],
  ["group-cardio-class", "Group Cardio Class"],
  ["corporate-wellness-event", "Corporate Wellness Event"],
  ["special-edition", "Special Edition"],
  ["other", "Other"],
].map(([slug, name], i) => ({ id: `cat${i + 1}`, slug, name, sort_order: i + 1 }));

export const fallbackCorporateServices: CorporateService[] = [
  ["Corporate group fitness", "Coach-led group fitness sessions for teams, at your workplace or a venue nearby."],
  ["Employee cardio sessions", "Energising cardio sessions that colleagues can join whatever their fitness level."],
  ["Workplace wellness activities", "Activities that encourage movement, rest and healthier habits during the working week."],
  ["Organised fitness events", "Planned and delivered fitness events for staff, from team days to company-wide challenges."],
  ["Health and fitness seminars", "Talks and seminars from qualified professionals on fitness, nutrition and wellbeing."],
  ["Corporate wellness engagement programmes", "Ongoing programmes that keep teams engaged with their health over weeks or months."],
].map(([title, description], i) => ({ id: `cs${i + 1}`, title, description, image: null, sort_order: i + 1, published: true, is_placeholder: true }));

export const fallbackPartners: Partner[] = [
  {
    id: "p1",
    name: "FitForPurpose",
    slug: "fitforpurpose",
    tier: "event_partner",
    logo: null,
    description: null,
    announcement: "Co-presenting partner, BURN IT UP! Christmas Edition, 19 December 2026.",
    website: null,
    instagram: null,
    sort_order: 1,
    published: true,
  },
  {
    id: "p2",
    name: "Market Square",
    slug: "market-square",
    tier: "event_partner",
    logo: null,
    description: null,
    announcement: "Co-presenting partner and host venue, BURN IT UP! Christmas Edition, 19 December 2026.",
    website: null,
    instagram: null,
    sort_order: 2,
    published: true,
  },
];

export const fallbackEvents: EventWithRelations[] = [
  {
    id: "e1",
    slug: "christmas-edition-2026",
    title: "BURN IT UP! CHRISTMAS EDITION",
    presented_by: "Presented by FitForPurpose and Market Square",
    category: "Special Edition",
    tagline: "Come earn your Christmas feast with one last burn with the gang.",
    summary:
      "One last burn with the gang before Christmas. Led by Coach LALERE and Coach GAGZY at Market Square, Ota.",
    description:
      "Come earn your Christmas feast with one last burn with the gang.\n\nBURN IT UP! closes the year with a Christmas Edition community workout, presented by FitForPurpose and Market Square and led by Coach LALERE and Coach GAGZY.\n\nWe start at 8 AM prompt. Register below to secure your spot.",
    starts_at: "2026-12-19T07:00:00Z",
    ends_at: null,
    time_note: "8 AM prompt",
    venue: "Market Square",
    city: "Ota",
    cover_image: null,
    video_url: null,
    schedule: null,
    faqs:
      "When and where is it?\nSaturday 19 December 2026, 8 AM prompt, at Market Square, Ota.\n\nWho is leading the session?\nCoach LALERE and Coach GAGZY.\n\nWho is presenting the event?\nBURN IT UP! in partnership with FitForPurpose and Market Square.\n\nHow do I register?\nFill in the registration form on this page. You will get a booking reference on screen straight away.\n\nI need to change or cancel my registration.\nSend us a message through the Contact page with your booking reference and we will update it.",
    capacity: null,
    registration_open: true,
    is_featured: true,
    published: true,
    is_placeholder: false,
    programme_id: "pr1",
    category_id: "cat6",
    status: "scheduled",
    registration_info: null,
    is_paid: false,
    coaches: [fallbackCoaches[0], fallbackCoaches[1]],
    partners: fallbackPartners,
    programme: fallbackProgrammes[0],
    category_ref: fallbackCategories[5],
  },
];

const workout = (id: string, title: string, slug: string, category: string, description: string, difficulty: string, sort: number): Workout => ({
  id,
  title,
  slug,
  category,
  description: `${description} Sample entry, replace with a confirmed programme.`,
  image: null,
  difficulty,
  duration: null,
  schedule: null,
  sort_order: sort,
  published: true,
  is_placeholder: true,
  programme_id: "pr1",
});

export const fallbackWorkouts: Workout[] = [
  workout("w1", "Group Workout", "group-workout", "Group Workouts", "High-energy sessions where the whole crew trains together.", "All levels", 1),
  workout("w2", "Strength Training", "strength-training", "Strength Training", "Build real strength with guided compound movements and coached technique.", "Intermediate", 2),
  workout("w3", "Cardio Session", "cardio-session", "Cardio", "Get the heart rate up with intervals, circuits and conditioning.", "All levels", 3),
  workout("w4", "Functional Fitness", "functional-fitness", "Functional Fitness", "Train movements you use every day: pushing, pulling, carrying, squatting.", "Intermediate", 4),
  workout("w5", "Beginner-Friendly Session", "beginner-friendly-session", "Beginner-Friendly", "A welcoming starting point with scaled movements and plenty of coaching.", "Beginner", 5),
  workout("w6", "Outdoor Fitness", "outdoor-fitness", "Outdoor Fitness", "Training in open spaces, together, with the city as the gym.", "All levels", 6),
];

const article = (id: string, title: string, slug: string, category: string, excerpt: string, body: string): Article => ({
  id,
  title,
  slug,
  category,
  excerpt,
  body: `${body}\n\nThis is a sample article. Replace it with content written or reviewed by a qualified professional.`,
  cover_image: null,
  author_id: null,
  author_name: "BURN IT UP! Team",
  published_at: "2026-12-01T09:00:00Z",
  published: true,
  is_placeholder: true,
});

export const fallbackArticles: Article[] = [
  article(
    "a1",
    "Hydration Before an Outdoor Session",
    "hydration-before-an-outdoor-session",
    "Healthy Lifestyle",
    "Morning workouts in the Nigerian heat call for a simple plan for water.",
    "Outdoor sessions start early, and the heat builds fast. Bring your own water bottle and sip through the session rather than waiting until you feel very thirsty.\n\nHow much you need depends on your body, the weather and how hard you train, so there is no single number that suits everyone.\n\nIf you have a health condition or take medication, speak to a doctor or a registered dietitian about what is right for you."
  ),
  article(
    "a2",
    "Building a Balanced Plate with Local Staples",
    "building-a-balanced-plate-with-local-staples",
    "Healthy Eating",
    "You do not need imported superfoods. A balanced plate can start with what is already in the market.",
    "Many familiar Nigerian foods can be part of a balanced plate: beans, fish, eggs, vegetables like ugu and efo, fruit, and whole grains.\n\nA simple approach many people use is to include a protein, some vegetables and a carbohydrate at most meals, and adjust portions to their activity level.\n\nIndividual needs vary. For a plan built around your goals or health, talk to a registered dietitian."
  ),
  article(
    "a3",
    "Eating Around Your Workout",
    "eating-around-your-workout",
    "Nutrition Basics",
    "Some people train best on an empty stomach, others need a snack first. Learn what works for you.",
    "There is no one right way to eat before training. Some people prefer a light snack an hour or two before, others train first thing in the morning.\n\nPay attention to how you feel during sessions and adjust. After training, a normal balanced meal helps many people recover.\n\nFor personal advice, especially if you have a medical condition, consult a qualified nutrition professional."
  ),
];
