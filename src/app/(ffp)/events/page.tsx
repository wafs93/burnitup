import { nextBurnDate } from "@/lib/official";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/brand/bits";
import { EventsListing, parseStatus, type EventsSearch } from "@/components/site/events-listing";
import { Button } from "@/components/ui/button";
import { getCategories, getEvents, getProgrammes } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming events from every Fit For Purpose Wellness Initiative programme: BURN IT UP! workouts, community walks, seminars, group cardio and corporate wellness events. Register free and explore past events.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage({ searchParams }: { searchParams: Promise<EventsSearch> }) {
  const search = await searchParams;
  const [programmes, categories] = await Promise.all([getProgrammes(), getCategories()]);
  const programme = programmes.find((p) => p.slug === search.programme);
  const category = categories.find((c) => c.slug === search.category);
  const filter = { programmeId: programme?.id, categoryId: category?.id, status: parseStatus(search.status) };
  const [upcoming, past] = await Promise.all([getEvents("upcoming", filter), getEvents("past", filter)]);
  const nextDate = nextBurnDate();

  return (
    <>
      <PageHero
        eyebrow="Events"
        title={<>Come and take part.</>}
        intro="Community workouts, walks, seminars and wellness events across all our programmes. Find an event, register free and bring a friend."
      >
        {upcoming.length > 0 ? (
          <Button asChild size="lg"><a href="#register">Register for an event <ArrowRight /></a></Button>
        ) : (
          <Button asChild size="lg"><Link href="/community#join">{nextDate ? "Keep me posted" : "Tell me the next date"} <ArrowRight /></Link></Button>
        )}
        <Button asChild size="lg" variant="outline"><a href="#archive">Past events</a></Button>
      </PageHero>
      <EventsListing
        basePath="/events"
        search={{ programme: programme?.slug, category: category?.slug, status: filter.status }}
        upcoming={upcoming}
        past={past}
        programmes={programmes}
        categories={categories}
        showProgrammeFilter
        emptyText={nextDate ? `The next BURN IT UP! is on ${nextDate}. Join the community or the newsletter for the details.` : "New events are being planned. Join the community or the newsletter to hear first."}
        archiveIntro="Photos, videos, coaches and partners from previous events across all programmes."
      />
    </>
  );
}
