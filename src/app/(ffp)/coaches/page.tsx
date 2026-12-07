import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, PlayCircle } from "lucide-react";
import { EmptyState, PageHero, PlaceholderTag, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { CoachCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getCoaches, getTalks } from "@/lib/data";
import type { Coach, Talk } from "@/lib/types";
import { cn, formatDate, formatTime } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Coaches & Experts",
  description:
    "Meet the coaches, nutrition experts, wellness professionals and guest speakers behind Fit For Purpose Wellness Initiative and BURN IT UP!. Upcoming talks and past highlights.",
  alternates: { canonical: "/coaches" },
};

const FILTERS: { key: string; label: string; roles: Coach["role_type"][] }[] = [
  { key: "coaches", label: "Coaches", roles: ["coach"] },
  { key: "nutrition", label: "Nutrition experts", roles: ["nutrition_expert"] },
  { key: "wellness", label: "Wellness professionals", roles: ["wellness_professional"] },
  { key: "speakers", label: "Guest speakers", roles: ["speaker"] },
  { key: "experts", label: "Other experts", roles: ["expert"] },
];

export default async function CoachesPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  const [people, talks] = await Promise.all([getCoaches(), getTalks()]);
  const filters = FILTERS.filter((f) => f.key !== "experts" || people.some((p) => p.role_type === "expert"));
  const active = filters.find((f) => f.key === role);
  const shown = active ? people.filter((p) => active.roles.includes(p.role_type)) : people;
  const groups = (active ? [active] : filters).map((f) => ({ ...f, people: shown.filter((p) => f.roles.includes(p.role_type)) }));

  const now = Date.now();
  const upcomingTalks = talks.filter((t) => t.starts_at && new Date(t.starts_at).getTime() >= now);
  const pastTalks = talks.filter((t) => !t.starts_at || new Date(t.starts_at).getTime() < now).reverse();

  return (
    <>
      <PageHero
        eyebrow="Coaches & experts"
        title={<>Learn from people who know.</>}
        intro="The coaches, nutrition experts, wellness professionals and guest speakers who lead our sessions, seminars and talks."
      >
        <Button asChild variant="outline" size="lg"><Link href="/contact?type=coach">Join as a coach or expert <ArrowRight /></Link></Button>
      </PageHero>

      <nav aria-label="Filter by role" className="border-b hairline bg-surface">
        <div className="container-x flex gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
          <Chip href="/coaches" active={!active}>Everyone</Chip>
          {filters.map((f) => (
            <Chip key={f.key} href={`/coaches?role=${f.key}`} active={active?.key === f.key}>{f.label}</Chip>
          ))}
        </div>
      </nav>

      {groups.map((g, gi) =>
        g.people.length || active ? (
          <section key={g.key} className={cn("py-16 md:py-24", gi % 2 === 1 && "border-y hairline bg-surface")} aria-labelledby={`${g.key}-title`}>
            <div className="container-x">
              <SectionHeading eyebrow={g.label} title={<span id={`${g.key}-title`}>{g.label}</span>} className="mb-12" />
              {g.people.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {g.people.map((c, i) => <Reveal key={c.id} delay={(i % 4) * 0.05}><CoachCard coach={c} index={i + gi} /></Reveal>)}
                </div>
              ) : (
                <EmptyState title="Profiles coming soon" text="New profiles are added as soon as they are confirmed." />
              )}
            </div>
          </section>
        ) : null
      )}

      <section className="border-t hairline py-20 md:py-28" aria-labelledby="talks-title">
        <div className="container-x">
          <SectionHeading eyebrow="Upcoming talks" title={<span id="talks-title">Talks and seminars</span>} className="mb-12" />
          {upcomingTalks.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingTalks.map((t, i) => <TalkCard key={t.id} talk={t} index={i} />)}
            </div>
          ) : (
            <EmptyState title="No talks scheduled yet" text="The next talk is being lined up. Join the community and we'll let you know.">
              <Button asChild variant="outline"><Link href="/community?interest=Expert%20Talks#join">Get notified</Link></Button>
            </EmptyState>
          )}
        </div>
      </section>

      {pastTalks.length > 0 && (
        <section className="border-t hairline py-20 md:py-28" aria-labelledby="past-talks-title">
          <div className="container-x">
            <SectionHeading eyebrow="Past talks and highlights" title={<span id="past-talks-title">Catch up</span>} className="mb-12" />
            <div className="grid gap-4 md:grid-cols-3">
              {pastTalks.map((t, i) => <TalkCard key={t.id} talk={t} index={i} past />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "shrink-0 whitespace-nowrap border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
        active ? "border-primary bg-primary text-on-primary" : "hairline text-ink/70 hover:border-ink/40 hover:text-ink"
      )}
    >
      {children}
    </Link>
  );
}

function TalkCard({ talk, index, past }: { talk: Talk; index: number; past?: boolean }) {
  return (
    <Reveal delay={index * 0.05} as="article" className="group flex flex-col border hairline bg-surface md:flex-row">
      <div className="relative aspect-video md:aspect-auto md:w-2/5">
        <Media src={talk.cover_image} alt={talk.title} word="TALK" variant={index} sizes="(min-width: 768px) 20vw, 100vw" className="absolute inset-0" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <PlaceholderTag show={talk.is_placeholder} className="mb-3 self-start" />
        <h3 className="display text-3xl">{talk.title}</h3>
        {talk.speaker && <p className="mt-1 text-sm font-semibold text-primary">{talk.speaker.name}</p>}
        {talk.description && <p className="mt-3 text-sm text-ink/60">{talk.description}</p>}
        <ul className="mt-4 space-y-1.5 text-sm text-ink/70">
          {talk.starts_at && <li className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{formatDate(talk.starts_at)}, {formatTime(talk.starts_at)}</li>}
          {talk.venue && <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" />{talk.venue}</li>}
        </ul>
        <div className="mt-auto pt-5">
          {past && talk.recording_url ? (
            <Button asChild size="sm" variant="outline"><a href={talk.recording_url} target="_blank" rel="noopener noreferrer"><PlayCircle /> Watch</a></Button>
          ) : !past ? (
            <Button asChild size="sm"><Link href={`/community?interest=Expert%20Talks#join`}>Count me in <ArrowRight /></Link></Button>
          ) : null}
        </div>
      </div>
    </Reveal>
  );
}
