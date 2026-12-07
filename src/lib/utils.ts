import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://burnitup.ng").replace(/\/$/, "");
export const TIMEZONE = "Africa/Lagos";

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(new Date(iso));
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .replace(":00", "")
    .toUpperCase();
}

export function dateParts(iso: string) {
  const d = new Date(iso);
  const get = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, ...o }).format(d);
  return {
    day: get({ day: "2-digit" }),
    month: get({ month: "short" }).toUpperCase(),
    weekday: get({ weekday: "long" }),
    year: get({ year: "numeric" }),
  };
}

/** Split text into paragraphs on blank lines. */
export function paragraphs(text: string | null | undefined) {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** FAQ text: blocks separated by a blank line, first line is the question. */
export function parseFaqs(text: string | null | undefined) {
  return paragraphs(text)
    .map((block) => {
      const [q, ...rest] = block.split("\n");
      return { q: q.trim(), a: rest.join(" ").trim() };
    })
    .filter((f) => f.q && f.a);
}

/** Schedule text: one item per line, "08:00 | Warm up". */
export function parseSchedule(text: string | null | undefined) {
  return (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [time, ...rest] = line.split("|");
      return rest.length ? { time: time.trim(), item: rest.join("|").trim() } : { time: "", item: time.trim() };
    });
}

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/[^\d]/g, "");
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function instagramUrl(handleOrUrl: string | null | undefined) {
  if (!handleOrUrl) return null;
  if (handleOrUrl.startsWith("http")) return handleOrUrl;
  return `https://www.instagram.com/${handleOrUrl.replace(/^@/, "")}/`;
}

export function youtubeEmbed(url: string | null | undefined) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}
