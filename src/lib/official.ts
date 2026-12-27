/**
 * Official content supplied by Fit For Purpose Wellness Initiative (December 2026).
 *
 * The database may still hold the "[Placeholder ...]" text it was seeded with, or
 * sample records. The functions below swap those for the official content, so the
 * public site never shows placeholder text. Anything a team member writes in the
 * dashboard is always used as it is.
 */
import type { Programme, Settings, Workout } from "./types";
import { isPlaceholder } from "./utils";

export const OFFICIAL_SETTINGS: Settings = {
  org_tagline: "Faith, fitness and wellness, together.",
  org_overview:
    "Fit For Purpose is a registered non-governmental community wellness organisation dedicated to holistic health and lifestyle transformation. We run high-impact fitness programmes, interactive wellness workshops and community sports events that bring people from every background together to celebrate active living.",
  org_mission:
    "To inspire holistic transformation by integrating faith, fitness, and wellness, while empowering individuals and communities to promote physical, mental, and spiritual growth.",
  org_vision: "A community that is always prepared for service, through resilience, discipline and spiritual readiness.",
  org_values: "Resilience\nDiscipline\nSpiritual readiness",
  org_objectives:
    "Make fitness education accessible to everyone.\nEquip people with practical tools for managing stress.\nEmpower grassroots community networks.",
  home_hero_text:
    "Fit For Purpose Wellness Initiative brings faith, fitness and wellness together. We run community workouts, wellness seminars and sports events for people of every age and starting point.",
  corporate_faqs: "",
  contact_email: "fitforpurposewi@gmail.com",
};

/** Text the site was first seeded with, now replaced by the official wording above. */
const SUPERSEDED: Record<string, string> = {
  home_hero_text:
    "Fit For Purpose Wellness Initiative is a not-for-profit bringing people together through community fitness events, health and fitness education, corporate wellness programmes and expert coaching.",
};

export function withOfficialSettings(settings: Settings): Settings {
  const out: Settings = { ...settings };
  for (const [key, value] of Object.entries(out)) {
    if (isPlaceholder(value) || (SUPERSEDED[key] && value.trim() === SUPERSEDED[key])) out[key] = OFFICIAL_SETTINGS[key] ?? "";
  }
  if (!out.contact_email) out.contact_email = OFFICIAL_SETTINGS.contact_email;
  return out;
}

const PROGRAMMES: Record<string, Pick<Programme, "summary" | "description">> = {
  burnitup: {
    summary: "Our flagship monthly event: a high-energy group workout with Tabata, dance cardio and interval training, for all ages.",
    description:
      "BURN IT UP! is the flagship monthly event of Fit For Purpose Wellness Initiative. It is a dynamic group fitness programme featuring Tabata, dance cardio and high-intensity interval training, tailored for all ages.",
  },
  "health-fitness-seminars": {
    summary: "Specialised wellness seminars with practical tools for mental fortitude and nutritional health.",
    description: "Our wellness seminars equip people with practical tools for mental fortitude and nutritional health. They bring speakers and the community together to learn, ask questions and leave with something to use.",
  },
};

export function withOfficialProgramme(p: Programme): Programme {
  const seeded = /placeholder description/i.test(p.description ?? "") || (p.slug === "burnitup" && /^BURN IT UP! is a fitness platform built around people/.test(p.description ?? ""));
  if (!seeded) return p;
  const official = PROGRAMMES[p.slug];
  return {
    ...p,
    ...(official ?? { description: (p.description ?? "").replace(/\s*Placeholder description:[\s\S]*$/i, "").trim() }),
    is_placeholder: false,
  };
}

const workout = (id: string, title: string, category: string, description: string, sort: number): Workout => ({
  id,
  title,
  slug: id,
  category,
  description,
  image: null,
  difficulty: "All ages",
  duration: null,
  schedule: null,
  sort_order: sort,
  published: true,
  is_placeholder: false,
  programme_id: null,
});

/** The three formats that make up BURN IT UP!. Shown until the team adds its own workouts. */
export const OFFICIAL_WORKOUTS: Workout[] = [
  workout("tabata", "Tabata", "Intervals", "Short, hard rounds with a brief rest between each one. Simple moves, full effort, done together.", 1),
  workout("dance-cardio", "Dance cardio", "Cardio", "Follow the coach, follow the music. A workout that feels like a party and still raises your heart rate.", 2),
  workout("hiit", "High-intensity interval training", "Intervals", "Bursts of strength and cardio work with recovery built in. Go at the level that suits you.", 3),
];

/** Sample records created for the first preview are never shown to visitors. */
export const real = <T extends { is_placeholder?: boolean | null }>(rows: T[]) => rows.filter((r) => !r.is_placeholder);

/** Fit For Purpose is the host organisation, so it is not listed as its own partner. */
export const isSelf = (p: { slug: string }) => p.slug === "fitforpurpose";

export const STORY = [
  { date: "April 2024", title: "The idea", text: "Ogagaoghene Emmanuel Odokuma and Olalere John Odeyemi plan a community movement that spreads the gospel of fitness." },
  { date: "August 2024", title: "The launch", text: "Fit For Purpose officially launches as a space where physical health meets faith and mental resilience." },
  { date: "November 2026", title: "Registered", text: "The initiative is registered as a non-profit organisation." },
];

export const FOUNDERS = ["Ogagaoghene Emmanuel Odokuma", "Olalere John Odeyemi"];

export const PILLARS = [
  { title: "Faith", text: "We look after our bodies because they serve a higher purpose." },
  { title: "Fitness", text: "We train together, at every age and every level." },
  { title: "Wellness", text: "We learn to manage stress, eat well and stay strong in mind." },
];

export const VERSE = { text: "Sanctified, and meet for the master’s use, and prepared unto every good work.", ref: "2 Timothy 2:21, KJV" };

export const FAQS = [
  { q: "What is Fit For Purpose?", a: "A registered community wellness organisation in Nigeria. We bring faith, fitness and wellness together through workouts, seminars and community sports events." },
  { q: "What is BURN IT UP!?", a: "Our flagship monthly event. It is a group workout with Tabata, dance cardio and high-intensity interval training, led by our coaches." },
  { q: "Do I need to be fit to join?", a: "No. Sessions are designed for all ages and starting points. Go at your own pace, and speak to a doctor first if you have a health condition." },
  { q: "How do I hear about the next event?", a: "Join the community or the newsletter on this site, or follow @burnitup_ng on Instagram." },
  { q: "Can my church, company or school work with you?", a: "Yes. Use the partner form or the corporate wellness form and tell us what you have in mind." },
];
