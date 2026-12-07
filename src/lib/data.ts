import { cache } from "react";
import { createPublicClient, supabaseConfigured } from "./supabase/server";
import {
  fallbackArticles,
  fallbackCoaches,
  fallbackEvents,
  fallbackPartners,
  fallbackSettings,
  fallbackWorkouts,
} from "./fallback";
import type {
  Article,
  Coach,
  EventRow,
  EventWithRelations,
  GalleryImage,
  Partner,
  Settings,
  Story,
  Talk,
  Testimonial,
  Workout,
} from "./types";

const PAST_GRACE_MS = 6 * 60 * 60 * 1000;

function db() {
  return createPublicClient();
}

function logError(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error);
}

export const getSettings = cache(async (): Promise<Settings> => {
  if (!supabaseConfigured) return fallbackSettings;
  const { data, error } = await db().from("site_settings").select("key,value");
  if (error) {
    logError("settings", error);
    return fallbackSettings;
  }
  const settings: Settings = { ...fallbackSettings };
  for (const row of data ?? []) settings[row.key] = row.value ?? "";
  return settings;
});

type RawEvent = EventRow & {
  event_coaches?: { coaches: Coach | null }[];
  event_partners?: { partners: Partner | null }[];
};

function shapeEvent(raw: RawEvent): EventWithRelations {
  const { event_coaches, event_partners, ...rest } = raw;
  return {
    ...rest,
    coaches: (event_coaches ?? [])
      .map((r) => r.coaches)
      .filter((c): c is Coach => Boolean(c && c.published))
      .sort((a, b) => a.sort_order - b.sort_order),
    partners: (event_partners ?? [])
      .map((r) => r.partners)
      .filter((p): p is Partner => Boolean(p && p.published))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

const EVENT_SELECT = "*, event_coaches(coaches(*)), event_partners(partners(*))";

export function isUpcoming(event: Pick<EventRow, "starts_at">) {
  return new Date(event.starts_at).getTime() >= Date.now() - PAST_GRACE_MS;
}

export const getEvents = cache(async (scope: "upcoming" | "past" | "all" = "all"): Promise<EventWithRelations[]> => {
  let events: EventWithRelations[];
  if (!supabaseConfigured) {
    events = fallbackEvents;
  } else {
    const { data, error } = await db().from("events").select(EVENT_SELECT).eq("published", true).order("starts_at", { ascending: true });
    if (error) {
      logError("events", error);
      return [];
    }
    events = (data as RawEvent[]).map(shapeEvent);
  }
  if (scope === "upcoming") return events.filter(isUpcoming);
  if (scope === "past") return events.filter((e) => !isUpcoming(e)).reverse();
  return events;
});

export const getEventBySlug = cache(async (slug: string): Promise<EventWithRelations | null> => {
  if (!supabaseConfigured) return fallbackEvents.find((e) => e.slug === slug) ?? null;
  const { data, error } = await db().from("events").select(EVENT_SELECT).eq("slug", slug).eq("published", true).maybeSingle();
  if (error) logError("event", error);
  return data ? shapeEvent(data as RawEvent) : null;
});

export async function getFeaturedEvent(): Promise<EventWithRelations | null> {
  const upcoming = await getEvents("upcoming");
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

export const getCoaches = cache(async (role?: Coach["role_type"]): Promise<Coach[]> => {
  if (!supabaseConfigured) return fallbackCoaches.filter((c) => !role || c.role_type === role);
  let q = db().from("coaches").select("*").eq("published", true).order("sort_order").order("name");
  if (role) q = q.eq("role_type", role);
  const { data, error } = await q;
  if (error) logError("coaches", error);
  return (data as Coach[]) ?? [];
});

export const getPartners = cache(async (): Promise<Partner[]> => {
  if (!supabaseConfigured) return fallbackPartners;
  const { data, error } = await db().from("partners").select("*").eq("published", true).order("sort_order").order("name");
  if (error) logError("partners", error);
  return (data as Partner[]) ?? [];
});

export const getWorkouts = cache(async (): Promise<Workout[]> => {
  if (!supabaseConfigured) return fallbackWorkouts;
  const { data, error } = await db().from("workouts").select("*").eq("published", true).order("sort_order").order("title");
  if (error) logError("workouts", error);
  return (data as Workout[]) ?? [];
});

export const getArticles = cache(async (): Promise<Article[]> => {
  if (!supabaseConfigured) return fallbackArticles;
  const { data, error } = await db().from("articles").select("*").eq("published", true).order("published_at", { ascending: false });
  if (error) logError("articles", error);
  return (data as Article[]) ?? [];
});

export const getArticleBySlug = cache(async (slug: string): Promise<Article | null> => {
  if (!supabaseConfigured) return fallbackArticles.find((a) => a.slug === slug) ?? null;
  const { data, error } = await db().from("articles").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) logError("article", error);
  return (data as Article) ?? null;
});

export const getTalks = cache(async (): Promise<Talk[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("talks").select("*, speaker:coaches(*)").eq("published", true).order("starts_at", { ascending: true, nullsFirst: false });
  if (error) logError("talks", error);
  return (data as Talk[]) ?? [];
});

export const getStories = cache(async (): Promise<Story[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("community_stories").select("*").eq("published", true).order("created_at", { ascending: false });
  if (error) logError("stories", error);
  return (data as Story[]) ?? [];
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("testimonials").select("*").eq("approved", true).order("created_at", { ascending: false });
  if (error) logError("testimonials", error);
  return (data as Testimonial[]) ?? [];
});

export const getGallery = cache(async (album: GalleryImage["album"], eventId?: string): Promise<GalleryImage[]> => {
  if (!supabaseConfigured) return [];
  let q = db().from("gallery_images").select("*").eq("album", album).order("sort_order").order("created_at", { ascending: false });
  if (eventId) q = q.eq("event_id", eventId);
  const { data, error } = await q;
  if (error) logError("gallery", error);
  return (data as GalleryImage[]) ?? [];
});

export const getEventGallery = cache(async (eventId: string): Promise<GalleryImage[]> => {
  if (!supabaseConfigured) return [];
  const { data, error } = await db().from("gallery_images").select("*").eq("event_id", eventId).order("sort_order");
  if (error) logError("event_gallery", error);
  return (data as GalleryImage[]) ?? [];
});
