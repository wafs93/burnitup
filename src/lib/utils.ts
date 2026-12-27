import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Public site URL. Set NEXT_PUBLIC_SITE_URL in the environment (e.g. the official
 * domain). Nothing else in the code names a domain, so moving domains only needs
 * this one variable to change. Without it, Vercel deployments use their own deployment
 * URL (server side only) and local development uses localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
export const TIMEZONE = "Africa/Lagos";

/** Default organisation name, used where settings are not available (metadata, OG images). */
export const ORG_NAME = "Fit For Purpose Wellness Initiative";
export const ORG_SHORT_NAME = "Fit For Purpose";

/** Settings values that start with "[Placeholder" are shown with a visible label until replaced. */
export function isPlaceholder(value: string | null | undefined) {
  return /^\s*\[placeholder/i.test(value ?? "");
}

/** Strip the "[Placeholder: ...]" wrapper for display inside a labelled placeholder box. */
export function placeholderText(value: string) {
  return value.replace(/^\s*\[placeholder:?\s*/i, "").replace(/\]\s*$/, "");
}

/** Parent-brand headlines are set in sentence case. Text already in mixed case is left alone. */
export function sentenceCase(text: string) {
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
}

/** One item per line (values, objectives). */
export function lines(text: string | null | undefined) {
  return (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Accept only plain colour values from settings before injecting them as CSS variables. */
export function safeColor(value: string | null | undefined) {
  const v = (value ?? "").trim();
  if (/^#[0-9a-f]{3,8}$/i.test(v)) return v;
  if (/^(rgb|rgba|hsl|hsla|oklch|oklab)\([\d\s.,%/+-]+\)$/i.test(v)) return v;
  return null;
}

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
