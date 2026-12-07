import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, PlayCircle } from "lucide-react";
import { EmptyState, PageHero, PlaceholderTag, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { CoachCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getCoaches, getTalks } from "@/lib/data";
import type { Talk } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Experts & Talks",
  description: "Meet the BURN IT UP! coaches, wellness professionals, nutrition experts and guest speakers. Upcoming talks and past highlights.",
  alternates: { canonical: "/experts" },
};

export default async function ExpertsPage() {
  const [people, talks] = await Promise.all([getCoaches(), getTalks()]);
  const coaches = people.filter((p) => p.role_type === "coach");
  const experts = people.filter((p) => p.role_type !== "coach");
  const now = Date.now();
  const upcomingTalks = talks.filter((t) => t.starts_at && new Date(t.starts_at).getTime() >= now);
  const pastTalks = talks.filter((t) => !t.starts_at || new Date(t.starts_at).getTime() < now).reverse();

  return (
    <>
      <PageHero
        eyebrow="Experts & talks"
        title={<>Learn from <span className="text-fire">the best.</span></>}
        intro="Fitness education and real conversations with the coaches, wellness professionals, nutrition experts and guest speakers behind the movement."
      >
        <Button asChild variant="outline" size="lg"><Link href="/contact?type=coach">Become a BURN IT UP! expert <ArrowRight /></Link></Button>
      </PageHero>

      <section className="py-20 md:py-28" aria-labelledby="coaches-title">
        <div className="container-x">
          <SectionHeading eyebrow="Meet our coaches" title={<span id="coaches-title">The coaches</span>} className="mb-12" />
          {coaches.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {coaches.map((c, i) => <Reveal key={c.id} delay={i * 0.05}><CoachCard coach={c} index={i} /></Reveal>)}
            </div>
          ) : (
            <EmptyState title="Coach profiles coming soon" />
          )}
        </div>
      </section>

      <section className="border-t hairline bg-coal py-20 md:py-28" aria-labelledby="experts-title">
        <div className="container-x">
          <SectionHeading eyebrow="Experts & guest speakers" title={<span id="experts-title">Wellness, nutrition, knowledge</span>} className="mb-12" />
          {experts.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {experts.map((c, i) => <Reveal key={c.id} delay={i * 0.05}><CoachCard coach={c} index={i + 2} /></Reveal>)}
            </div>
          ) : (
            <EmptyState title="Experts announced soon" text="Wellness professionals and guest speakers will be introduced here." />
          )}
        </div>
      </section>

      <section className="py-20 md:py-28" aria-labelledby="talks-title">
        <div className="container-x">
          <SectionHeading eyebrow="Upcoming talks" title={<span id="talks-title">Talks and discussions</span>} className="mb-12" />
          {upcomingTalks.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingTalks.map((t, i) => <TalkCard key={t.id} talk={t} index={i} />)}
            </div>
          ) : (
            <EmptyState title="No talks scheduled yet" text="The next fitness conversation is being lined up. Join the community and we'll let you know.">
              <Button asChild variant="outline"><Link href="/community#join">Get notified</Link></Button>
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

function TalkCard({ talk, index, past }: { talk: Talk; index: number; past?: boolean }) {
  return (
    <Reveal delay={index * 0.05} as="article" className="group flex flex-col border hairline bg-coal md:flex-row">
      <div className="relative aspect-video md:aspect-auto md:w-2/5">
        <Media src={talk.cover_image} alt={talk.title} word="TALK" variant={index} sizes="(min-width: 768px) 20vw, 100vw" className="absolute inset-0" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <PlaceholderTag show={talk.is_placeholder} className="mb-3 self-start" />
        <h3 className="display text-3xl">{talk.title}</h3>
        {talk.speaker && <p className="mt-1 text-sm font-semibold text-fire">{talk.speaker.name}</p>}
        {talk.description && <p className="mt-3 text-sm text-bone/60">{talk.description}</p>}
        <ul className="mt-4 space-y-1.5 text-sm text-bone/70">
          {talk.starts_at && <li className="flex items-center gap-2"><CalendarDays className="size-4 text-fire" />{formatDate(talk.starts_at)}, {formatTime(talk.starts_at)}</li>}
          {talk.venue && <li className="flex items-center gap-2"><MapPin className="size-4 text-fire" />{talk.venue}</li>}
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
