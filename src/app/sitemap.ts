import type { MetadataRoute } from "next";
import { getArticles, getEvents } from "@/lib/data";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, articles] = await Promise.all([getEvents("all"), getArticles()]);
  const now = new Date();
  const pages = ["", "/about", "/events", "/workouts", "/experts", "/nutrition", "/community", "/partners", "/contact"].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: (p === "" || p === "/events" ? "daily" : "weekly") as "daily" | "weekly",
    priority: p === "" ? 1 : p === "/events" ? 0.9 : 0.7,
  }));
  return [
    ...pages,
    ...events.map((e) => ({ url: `${SITE_URL}/events/${e.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: `${SITE_URL}/nutrition/${a.slug}`, lastModified: new Date(a.published_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
