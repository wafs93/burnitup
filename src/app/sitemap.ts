import type { MetadataRoute } from "next";
import { getArticles, getEvents, getProgrammes, programmeHref } from "@/lib/data";
import { SITE_URL } from "@/lib/utils";

export const revalidate = 3600;

const PAGES: { path: string; freq: "daily" | "weekly" | "monthly"; priority: number }[] = [
  { path: "", freq: "daily", priority: 1 },
  { path: "/about", freq: "monthly", priority: 0.7 },
  { path: "/initiatives", freq: "weekly", priority: 0.8 },
  { path: "/events", freq: "daily", priority: 0.9 },
  { path: "/corporate-wellness", freq: "monthly", priority: 0.8 },
  { path: "/coaches", freq: "weekly", priority: 0.7 },
  { path: "/nutrition", freq: "weekly", priority: 0.7 },
  { path: "/community", freq: "weekly", priority: 0.7 },
  { path: "/volunteer", freq: "monthly", priority: 0.7 },
  { path: "/partners", freq: "monthly", priority: 0.6 },
  { path: "/contact", freq: "monthly", priority: 0.5 },
  { path: "/burnitup", freq: "daily", priority: 0.9 },
  { path: "/burnitup/events", freq: "daily", priority: 0.8 },
  { path: "/burnitup/workouts", freq: "weekly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, articles, programmes] = await Promise.all([getEvents("all"), getArticles(), getProgrammes()]);
  const now = new Date();
  const programmePages = programmes.map((p) => programmeHref(p)).filter((href) => !PAGES.some((pg) => pg.path === href));
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: now, changeFrequency: p.freq, priority: p.priority })),
    ...programmePages.map((href) => ({ url: `${SITE_URL}${href}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...events.map((e) => ({ url: `${SITE_URL}/events/${e.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: `${SITE_URL}/nutrition/${a.slug}`, lastModified: new Date(a.published_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
