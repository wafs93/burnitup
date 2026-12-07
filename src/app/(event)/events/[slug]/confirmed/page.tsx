import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, Check, Clock, MapPin } from "lucide-react";
import { InstagramIcon } from "@/components/brand/social-icons";
import { Button } from "@/components/ui/button";
import { getEventBySlug, getSettings } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Registration confirmed",
  robots: { index: false, follow: false },
};

function googleCalendarUrl(title: string, startIso: string, place: string, details: string) {
  const start = new Date(startIso);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${fmt(start)}/${fmt(end)}`, location: place, details });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export default async function ConfirmedPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string; name?: string; already?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [event, settings] = await Promise.all([getEventBySlug(slug), getSettings()]);
  if (!event) notFound();

  const ref = (sp.ref || "").replace(/[^A-Z0-9-]/gi, "").slice(0, 20);
  const firstName = (sp.name || "").split(" ")[0].slice(0, 40);
  const place = [event.venue, event.city].filter(Boolean).join(", ");
  const time = event.time_note || formatTime(event.starts_at);

  return (
    <section className="grain relative overflow-hidden pt-36 pb-24 md:pt-44 md:pb-32">
      <div aria-hidden className="pointer-events-none absolute -top-1/3 left-1/2 h-[80vh] w-[80vw] -translate-x-1/2" style={{ background: "radial-gradient(40% 40% at 50% 50%, color-mix(in srgb, var(--brand-primary) calc(35% * var(--glow-strength)), transparent), transparent 70%)" }} />
      <div className="container-x relative max-w-3xl text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary">
          <Check className="size-10 text-on-primary" strokeWidth={3} />
        </div>
        <p className="eyebrow mt-8 text-primary">{sp.already ? "Already registered" : "Registration confirmed"}</p>
        <h1 className="display mt-4 text-[clamp(3rem,10vw,7rem)]">
          {firstName ? <>See you there, {firstName}.</> : <>You&apos;re in.</>}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-ink/70">
          Your place at <strong className="text-ink">{event.title}</strong> is saved. Keep your booking reference handy.
        </p>

        {ref && (
          <div className="mx-auto mt-10 inline-block border border-dashed border-primary/60 px-8 py-5">
            <p className="eyebrow text-ink/50">Booking reference</p>
            <p className="display mt-2 text-5xl tracking-wide">{ref}</p>
          </div>
        )}

        <div className="mx-auto mt-10 grid max-w-xl gap-px bg-ink/10 text-left sm:grid-cols-2">
          <div className="flex gap-3 bg-paper p-5"><Clock className="size-5 text-primary" /><div><p className="eyebrow text-[0.6rem] text-ink/45">When</p><p className="mt-1">{formatDate(event.starts_at)}, {time}</p></div></div>
          <div className="flex gap-3 bg-paper p-5"><MapPin className="size-5 text-primary" /><div><p className="eyebrow text-[0.6rem] text-ink/45">Where</p><p className="mt-1">{place || "To be announced"}</p></div></div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <a href={googleCalendarUrl(event.title, event.starts_at, place, `${event.tagline ?? ""}\nBooking reference: ${ref}`)} target="_blank" rel="noopener noreferrer">
              <CalendarPlus /> Add to calendar
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer"><InstagramIcon /> Follow for updates</a>
          </Button>
        </div>
        <p className="mt-10 text-sm text-ink/45">
          Need to change something? <Link href="/contact" className="underline decoration-primary underline-offset-4 hover:text-ink">Contact us</Link> with your reference.
        </p>
      </div>
    </section>
  );
}
