import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHero, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { EventRowCard } from "@/components/site/cards";
import { RegistrationForm } from "@/components/forms/registration-form";
import { Button } from "@/components/ui/button";
import { getEvents } from "@/lib/data";
import { cn, dateParts, formatDate } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming BURN IT UP! fitness events, community workouts and special editions. Register free, and explore the archive of past burns.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [upcomingAll, past] = await Promise.all([getEvents("upcoming"), getEvents("past")]);
  const categories = Array.from(new Set([...upcomingAll, ...past].map((e) => e.category))).sort();
  const upcoming = category ? upcomingAll.filter((e) => e.category === category) : upcomingAll;
  const pastFiltered = category ? past.filter((e) => e.category === category) : past;
  const openEvents = upcomingAll.filter((e) => e.registration_open);

  return (
    <>
      <PageHero
        eyebrow="Events"
        title={<>Show up. <span className="text-fire">Burn it up.</span></>}
        intro="Community workouts, special editions and fitness days where the whole gang trains together. Find your next burn and lock in your spot."
      >
        <Button asChild size="lg"><a href="#register">Register for an event <ArrowRight /></a></Button>
        <Button asChild size="lg" variant="outline"><a href="#archive">Event archive</a></Button>
      </PageHero>

      {categories.length > 1 && (
        <nav aria-label="Event categories" className="sticky top-[72px] z-30 border-b hairline bg-ink/90 backdrop-blur">
          <div className="container-x flex gap-2 overflow-x-auto py-4">
            <Chip href="/events" active={!category}>All</Chip>
            {categories.map((c) => (
              <Chip key={c} href={`/events?category=${encodeURIComponent(c)}`} active={category === c}>{c}</Chip>
            ))}
          </div>
        </nav>
      )}

      <section className="py-20 md:py-28" aria-labelledby="upcoming-title">
        <div className="container-x">
          <SectionHeading eyebrow="Upcoming" title={<span id="upcoming-title">On the calendar</span>} className="mb-10" />
          {upcoming.length ? (
            upcoming.map((e, i) => <EventRowCard key={e.id} event={e} index={i} />)
          ) : (
            <EmptyState title="No upcoming events yet" text="The next burn is being planned. Join the newsletter or follow @burnitup_ng to hear first.">
              <Button asChild variant="outline"><Link href="/community#join">Join the community</Link></Button>
            </EmptyState>
          )}
        </div>
      </section>

      <section id="register" className="scroll-mt-24 border-y hairline bg-coal py-20 md:py-28" aria-labelledby="register-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Registration" title={<span id="register-title">Lock in your spot</span>} intro="Pick your event, add your details and you're in. You will get a booking reference straight away." />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <RegistrationForm
              events={openEvents.map((e) => ({ id: e.id, slug: e.slug, title: e.title, dateLabel: formatDate(e.starts_at, { day: "numeric", month: "short", year: "numeric" }) }))}
            />
          </div>
        </div>
      </section>

      <section id="archive" className="scroll-mt-24 py-20 md:py-28" aria-labelledby="archive-title">
        <div className="container-x">
          <SectionHeading eyebrow="Event archive" title={<span id="archive-title">Past burns</span>} intro="Photos, videos, coaches and partners from previous BURN IT UP! events." className="mb-12" />
          {pastFiltered.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pastFiltered.map((e, i) => {
                const d = dateParts(e.starts_at);
                return (
                  <Reveal as="li" key={e.id} delay={i * 0.05}>
                    <Link href={`/events/${e.slug}`} className="group block">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Media src={e.cover_image} alt={e.title} word={e.title.replace("BURN IT UP!", "").trim()} variant={i} sizes="(min-width: 1024px) 33vw, 50vw" className="absolute inset-0" imgClassName="grayscale transition-all group-hover:scale-105 group-hover:grayscale-0" />
                        <span className="absolute left-4 top-4 bg-ink/80 px-2 py-1 eyebrow text-[0.6rem] backdrop-blur">{d.day} {d.month} {d.year}</span>
                      </div>
                      <h3 className="display mt-4 text-3xl transition-colors group-hover:text-fire">{e.title}</h3>
                      <p className="mt-1 text-sm text-bone/50">{[e.venue, e.city].filter(Boolean).join(", ")}</p>
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="The archive is being built" text="Highlights from past events will appear here as the team adds photos and videos." />
          )}
        </div>
      </section>
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={cn(
        "shrink-0 border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors",
        active ? "border-fire bg-fire text-white" : "hairline text-bone/65 hover:border-bone/40 hover:text-bone"
      )}
    >
      {children}
    </Link>
  );
}
