import { cache } from "react";
import { createPublicClient, supabaseConfigured } from "./supabase/server";
import {
  fallbackArticles,
  fallbackCategories,
  fallbackCoaches,
  fallbackCorporateServices,
  fallbackEvents,
  fallbackPartners,
  fallbackProgrammes,
  fallbackSettings,
} from "./fallback";
import { eventPhase, isUpcoming } from "./events";
import { OFFICIAL_GALLERY, OFFICIAL_WORKOUTS, isSelf, real, withCoachPhoto, withOfficialCoaches, withOfficialProgramme, withOfficialSettings } from "./official";
import type {
  Article,
  Coach,
  CorporateClient,
  CorporateService,
  EventCategory,
  EventRow,
  EventStatus,
  EventWithRelations,
  GalleryImage,
  Partner,
  PartnerWithEvents,
  Programme,
  Settings,
  Story,
  Talk,
  Testimonial,
  Workout,
} from "./types";
import { ORG_NAME, ORG_SHORT_NAME, sentenceCase } from "./utils";

export { isUpcoming } from "./events";

function db() {
  return createPublicClient();
}

function logError(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error);
}

/** Content owner filter: undefined = everything, "parent" = Fit For Purpose itself, otherwise a programme id. */
export type OwnerFilter = undefined | "parent" | string;

// ---------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------
export const getSettings = cache(async (): Promise<Settings> => {
  if (!supabaseConfigured) return withOfficialSettings(fallbackSettings);
  const { data, error } = await db().from("site_settings").select("key,value");
  if (error) {
    logError("settings", error);
    return withOfficialSettings(fallbackSettings);
  }
  const settings: Settings = { ...fallbackSettings };
  for (const row of data ?? []) settings[row.key] = row.value ?? "";
  return withOfficialSettings(settings);
});

/** Organisation-level settings with safe defaults. */
export function orgSettings(s: Settings) {
  return {
    name: s.org_name || ORG_NAME,
    shortName: s.org_short_name || ORG_SHORT_NAME,
    logoUrl: s.org_logo_url || "",
    tagline: s.org_tagline || "",
    overview: s.org_overview || "",
    mission: s.org_mission || "",
    vision: s.org_vision || "",
    values: s.org_values || "",
    objectives: s.org_objectives || "",
    heroHeadline: sentenceCase(s.home_hero_headline || "BUILDING HEALTHIER PEOPLE. STRONGER COMMUNITIES."),
    heroText: s.home_hero_text || "",
    heroImage: s.home_hero_image || "",
    corporateHeadline: sentenceCase(s.corporate_headline || "HEALTHIER TEAMS. STRONGER ORGANISATIONS."),
    corporateIntro: s.corporate_intro || "",
    corporateHeroImage: s.corporate_hero_image || "",
    corporateFaqs: s.corporate_faqs || "",
    finalCtaHeadline: sentenceCase(s.final_cta_headline || "YOUR WELLNESS JOURNEY STARTS HERE."),
    brand: { primary: s.brand_primary, accent: s.brand_accent, ink: s.brand_ink, paper: s.brand_paper },
  };
}

// ---------------------------------------------------------------------
// Programmes and categories
// ---------------------------------------------------------------------
export const getProgrammes = cache(async (): Promise<Programme[]> => {
  if (!supabaseConfigured) return fallbackProgrammes.map(withOfficialProgramme);
  const { data, error } = await db().from("programmes").select("*").eq("published", true).order("sort_order").order("name");
  if (error) {
    logError("programmes", error);
    return [];
  }
  return ((data as Programme[]) ?? []).map(withOfficialProgramme);
});

export const getProgrammeBySlug = cache(async (slug: string): Promise<Programme | null> => {
  const all = await getProgrammes();
  return all.find((p) => p.slug === slug) ?? null;
});

export const getBurnItUpProgramme = cache(async (): Promise<Programme | null> => getProgrammeBySlug("burnitup"));

/** Where a programme lives on the site. Programmes with their own page (BURN IT UP!) use it. */
export function programmeHref(p: Pick<Programme, "slug" | "has_dedicated_page">) {
  if (p.has_dedicated_page && p.slug === "burnitup") return "/burnitup";
  return `/initiatives/${p.slug}`;
}

export const getCategories = cache(async (): Promise<EventCategory[]> => {
  if (!supabaseConfigured) return fallbackCategories;
  const { data, error } = await db().from("event_categories").select("*").order("sort_order").order("name");
  if (error) {
    logError("categories", error);
    return [];
  }
  return (data as EventCategory[]) ?? [];
});

// ---------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------
type RawEvent = EventRow & {
  event_coaches?: { coaches: Coach | null }[];
  event_partners?: { partners: Partner | null }[];
  programme?: Programme | null;
  category_ref?: EventCategory | null;
};

function shapeEvent(raw: RawEvent): EventWithRelations {
  const { event_coaches, event_partners, programme, category_ref, ...rest } = raw;
  return {
    ...rest,
    status: rest.status ?? "scheduled",
    is_paid: rest.is_paid ?? false,
    programme: programme && programme.published ? programme : null,
    category_ref: category_ref ?? null,
    coaches: (event_coaches ?? [])
      .map((r) => r.coaches)
      .filter((c): c is Coach => Boolean(c && c.published))
      .sort((a, b) => a.sort_order - b.sort_order).map(withCoachPhoto),
    partners: (event_partners ?? [])
      .map((r) => r.partners)
      .filter((p): p is Partner => Boolean(p && p.published))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

const EVENT_SELECT =
  "*, event_coaches(coaches(*)), event_partners(partners(*)), programme:programmes(*), category_ref:event_categories(*)";

const getAllEvents = cache(async (): Promise<EventWithRelations[]> => {
  if (!supabaseConfigured) return fallbackEvents;
  const { data, error } = await db().from("events").select(EVENT_SELECT).eq("published", true).order("starts_at", { ascending: true });
  if (error) {
    logError("events", error);
    return [];
  }
  return (data as RawEvent[]).map(shapeEvent);
});

export type EventFilter = {
  /** Programme id */
  programmeId?: string;
  /** Category id */
  categoryId?: string;
  status?: EventStatus;
};

export async function getEvents(scope: "upcoming" | "past" | "all" = "all", filter: EventFilter = {}): Promise<EventWithRelations[]> {
  const now = Date.now();
  let events = await getAllEvents();
  if (filter.programmeId) events = events.filter((e) => e.programme_id === filter.programmeId);
  if (filter.categoryId) events = events.filter((e) => e.category_id === filter.categoryId);
  if (filter.status) events = events.filter((e) => e.status === filter.status);
  if (scope === "upcoming") return events.filter((e) => isUpcoming(e, now));
  if (scope === "past") return events.filter((e) => !isUpcoming(e, now)).reverse();
  return events;
}

export const getEventBySlug = cache(async (slug: string): Promise<EventWithRelations | null> => {
  if (!supabaseConfigured) return fallbackEvents.find((e) => e.slug === slug) ?? null;
  const { data, error } = await db().from("events").select(EVENT_SELECT).eq("slug", slug).eq("published", true).maybeSingle();
  if (error) logError("event", error);
  return data ? shapeEvent(data as RawEvent) : null;
});

/** Next event worth a countdown: scheduled, not finished. Prefers featured events. */
export async function getFeaturedEvent(filter: EventFilter = {}): Promise<EventWithRelations | null> {
  const upcoming = (await getEvents("upcoming", filter)).filter((e) => e.status === "scheduled" && eventPhase(e) !== "completed");
  return upcoming.find((e) => e.is_featured) ?? upcoming[0] ?? null;
}

export async function getRegistrationCount(eventId: string): Promise<number> {
  if (!supabaseConfigured) return 0;
  const { data, error } = await db().rpc("event_registration_count", { p_event_id: eventId });
  if (error) {
    logError("registration_count", error);
    return 0;
  }
  return (data as number) ?? 0;
}

// ---------------------------------------------------------------------
// People and partners
// ---------------------------------------------------------------------
export const getCoaches = cache(async (role?: Coach["role_type"]): Promise<Coach[]> => {
  if (!supabaseConfigured) return withOfficialCoaches(real(fallbackCoaches).filter((c) => !role || c.role_type === role), role);
  let q = db().from("coaches").select("*").eq("published", true).order("sort_order").order("name");
  if (role) q = q.eq("role_type", role);
  const { data, error } = await q;
  if (error) logError("coaches", error);
  return withOfficialCoaches(real((data as Coach[]) ?? []), role);
});

type RawPartner = Partner & { event_partners?: { events: (Pick<EventRow, "id" | "slug" | "title" | "starts_at"> & { published: boolean }) | null }[] };

export const getPartners = cache(async (): Promise<PartnerWithEvents[]> => {
  if (!supabaseConfigured) {
    const xmas = fallbackEvents[0];
    return fallbackPartners.filter((p) => !isSelf(p)).map((p) => ({ ...p, events: [{ id: xmas.id, slug: xmas.slug, title: xmas.title, starts_at: xmas.starts_at }] }));
  }
  const { data, error } = await db()
    .from("partners")
    .select("*, event_partners(events(id,slug,title,starts_at,published))")
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) {
    logError("partners", error);
    return [];
  }
  return ((data as RawPartner[]) ?? []).filter((p) => !isSelf(p)).map(({ event_partners, ...p }) => ({
    ...p,
    events: (event_partners ?? [])
      .map((r) => r.events)
      .filter((e): e is NonNullable<typeof e> => Boolean(e && e.published))
      .map(({ id, slug, title, starts_at }) => ({ id, slug, title, starts_at }))
      .sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
  }));
});

// ---------------------------------------------------------------------
// Corporate wellness
// ---------------------------------------------------------------------
export const getCorporateServices = cache(async (): Promise<CorporateService[]> => {
  if (!supabaseConfigured) return fallbackCorporateServices;
  const { data, error } = await db().from("corporate_services").select("*").eq("published", true).order("sort_order").order("title");
  if (error) {
    logError("corporate_services", error);
    return [];
  }
  return (data as CorporateService[]) ?? [];
});

/** Only clients marked confirmed AND published. Empty until the team adds real records. */
export const getConfirmedClients = cache(async (): Promise<CorporateClient[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db()
    .from("corporate_clients")
    .select("*")
    .eq("confirmed", true)
    .eq("published", true)
    .order("sort_order")
    .order("name");
  if (error) {
    logError("corporate_clients", error);
    return [];
  }
  return (data as CorporateClient[]) ?? [];
});

// ---------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function byOwner(q: any, owner: OwnerFilter) {
  if (owner === "parent") return q.is("programme_id", null);
  if (owner) return q.eq("programme_id", owner);
  return q;
}

function matchesOwner(programmeId: string | null | undefined, owner: OwnerFilter) {
  if (owner === "parent") return !programmeId;
  if (owner) return programmeId === owner;
  return true;
}

export const getWorkouts = cache(async (owner?: OwnerFilter): Promise<Workout[]> => {
  if (!supabaseConfigured) return OFFICIAL_WORKOUTS;
  const { data, error } = await byOwner(db().from("workouts").select("*").eq("published", true), owner).order("sort_order").order("title");
  if (error) logError("workouts", error);
  const rows = real((data as Workout[]) ?? []);
  return rows.length ? rows : OFFICIAL_WORKOUTS;
});

export const getArticles = cache(async (): Promise<Article[]> => {
  if (!supabaseConfigured) return real(fallbackArticles);
  const { data, error } = await db().from("articles").select("*").eq("published", true).order("published_at", { ascending: false });
  if (error) logError("articles", error);
  return real((data as Article[]) ?? []);
});

export const getArticleBySlug = cache(async (slug: string): Promise<Article | null> => {
  if (!supabaseConfigured) return real(fallbackArticles).find((a) => a.slug === slug) ?? null;
  const { data, error } = await db().from("articles").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) logError("article", error);
  return data && !(data as Article).is_placeholder ? (data as Article) : null;
});

export const getTalks = cache(async (): Promise<Talk[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("talks").select("*, speaker:coaches(*)").eq("published", true).order("starts_at", { ascending: true, nullsFirst: false });
  if (error) logError("talks", error);
  return real((data as Talk[]) ?? []);
});

export const getStories = cache(async (owner?: OwnerFilter): Promise<Story[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await byOwner(db().from("community_stories").select("*").eq("published", true), owner).order("created_at", { ascending: false });
  if (error) logError("stories", error);
  return (data as Story[]) ?? [];
});

export const getTestimonials = cache(async (owner?: OwnerFilter): Promise<Testimonial[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await byOwner(db().from("testimonials").select("*").eq("approved", true), owner).order("created_at", { ascending: false });
  if (error) logError("testimonials", error);
  return (data as Testimonial[]) ?? [];
});

export const getGallery = cache(async (album: GalleryImage["album"], eventId?: string, owner?: OwnerFilter): Promise<GalleryImage[]> => {
  // The supplied photos belong to BURN IT UP!, so they show there and in the unfiltered community gallery
  const showOfficial = album === "community" && !eventId && (!owner || owner === (await getBurnItUpProgramme())?.id);
  const official = showOfficial ? OFFICIAL_GALLERY : [];
  if (!supabaseConfigured) return official;
  let q = db().from("gallery_images").select("*").eq("album", album);
  if (eventId) q = q.eq("event_id", eventId);
  q = byOwner(q, owner);
  const { data, error } = await q.order("sort_order").order("created_at", { ascending: false });
  if (error) logError("gallery", error);
  return [...((data as GalleryImage[]) ?? []), ...official];
});

export const getEventGallery = cache(async (eventId: string): Promise<GalleryImage[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("gallery_images").select("*").eq("event_id", eventId).order("sort_order");
  if (error) logError("event_gallery", error);
  return (data as GalleryImage[]) ?? [];
});

/** All photos for a programme: tagged to it directly, or from its events. */
export const getProgrammeGallery = cache(async (programmeId: string): Promise<GalleryImage[]> => {
  if (!supabaseConfigured) return [];
  const eventIds = (await getEvents("all", { programmeId })).map((e) => e.id);
  let q = db().from("gallery_images").select("*");
  q = eventIds.length ? q.or(`programme_id.eq.${programmeId},event_id.in.(${eventIds.join(",")})`) : q.eq("programme_id", programmeId);
  const { data, error } = await q.order("sort_order").order("created_at", { ascending: false }).limit(24);
  if (error) logError("programme_gallery", error);
  return (data as GalleryImage[]) ?? [];
});
