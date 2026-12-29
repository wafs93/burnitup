import { nextBurnDate } from "@/lib/official";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/brand/bits";
import { EventsListing, parseStatus, type EventsSearch } from "@/components/site/events-listing";
import { Button } from "@/components/ui/button";
import { getBurnItUpProgramme, getCategories, getEvents } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming BURN IT UP! community workouts and special editions. Register free, and explore the archive of past burns.",
  alternates: { canonical: "/burnitup/events" },
};

export default async function BurnEventsPage({ searchParams }: { searchParams: Promise<EventsSearch> }) {
  const search = await searchParams;
  const [programme, categories] = await Promise.all([getBurnItUpProgramme(), getCategories()]);
  if (!programme) notFound();
  const category = categories.find((c) => c.slug === search.category);
  const filter = { programmeId: programme.id, categoryId: category?.id, status: parseStatus(search.status) };
  const [upcoming, past] = await Promise.all([getEvents("upcoming", filter), getEvents("past", filter)]);
  const nextDate = nextBurnDate();

  return (
    <>
      <PageHero
        eyebrow="BURN IT UP! events"
        title={<>Show up. <span className="text-primary">Burn it up.</span></>}
        intro="Community workouts, special editions and fitness days where the whole gang trains together. Find your next burn and lock in your spot."
      >
        {upcoming.length > 0 ? (
          <Button asChild size="lg"><a href="#register">Register for an event <ArrowRight /></a></Button>
        ) : (
          <Button asChild size="lg"><Link href="/community#join">{nextDate ? "Keep me posted" : "Tell me the next date"} <ArrowRight /></Link></Button>
        )}
        <Button asChild size="lg" variant="outline"><a href="#archive">Event archive</a></Button>
      </PageHero>
      <EventsListing
        basePath="/burnitup/events"
        search={{ category: category?.slug, status: filter.status }}
        upcoming={upcoming}
        past={past}
        categories={categories}
        showProgrammeFilter={false}
        emptyText={nextDate ? `The next burn is on ${nextDate}. Join the newsletter or follow @burnitup_ng for the details.` : "The next burn is being planned. Join the newsletter or follow @burnitup_ng to hear first."}
        archiveIntro="Photos, videos, coaches and partners from previous BURN IT UP! events."
      />
    </>
  );
}
