import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHero } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { WorkoutCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getBurnItUpProgramme, getWorkouts } from "@/lib/data";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Workouts",
  description: "Group workouts, strength training, cardio, functional fitness, beginner-friendly and outdoor sessions with the BURN IT UP! community.",
  alternates: { canonical: "/burnitup/workouts" },
};

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];

export default async function WorkoutsPage({ searchParams }: { searchParams: Promise<{ category?: string; level?: string }> }) {
  const { category, level } = await searchParams;
  const programme = await getBurnItUpProgramme();
  const all = await getWorkouts(programme?.id);
  const categories = Array.from(new Set(all.map((w) => w.category)));
  const workouts = all.filter((w) => (!category || w.category === category) && (!level || w.difficulty === level));

  const href = (c?: string, l?: string) => {
    const p = new URLSearchParams();
    if (c) p.set("category", c);
    if (l) p.set("level", l);
    const s = p.toString();
    return s ? `/burnitup/workouts?${s}` : "/burnitup/workouts";
  };

  return (
    <>
      <PageHero
        eyebrow="Workouts"
        title={<>Find your <span className="text-primary">burn.</span></>}
        intro="From your very first session to your hundredth, there's a workout built for where you are. Train with coaches, train with the crew."
      />

      <section className="py-16 md:py-24">
        <div className="container-x">
          <div className="mb-12 space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              <FilterChip href={href(undefined, level)} active={!category}>All workouts</FilterChip>
              {categories.map((c) => (
                <FilterChip key={c} href={href(c, level)} active={category === c}>{c}</FilterChip>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by level">
              <span className="eyebrow mr-2 text-ink/40">Level</span>
              <FilterChip small href={href(category)} active={!level}>Any</FilterChip>
              {LEVELS.map((l) => (
                <FilterChip small key={l} href={href(category, l)} active={level === l}>{l}</FilterChip>
              ))}
            </div>
          </div>

          {workouts.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workouts.map((w, i) => (
                <Reveal key={w.id} delay={(i % 3) * 0.06}><WorkoutCard workout={w} index={i} /></Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="No workouts match" text="Try a different category or level.">
              <Button asChild variant="outline"><Link href="/burnitup/workouts">Clear filters</Link></Button>
            </EmptyState>
          )}
        </div>
      </section>

      <section className="border-t hairline bg-surface py-20">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="display text-[clamp(2.2rem,5vw,4rem)]">Not sure where to start?</p>
            <p className="mt-3 max-w-xl text-ink/65">Join the community, tell us your level and what you&apos;re into, and we&apos;ll point you to the right session.</p>
          </div>
          <Button asChild size="lg"><Link href="/community#join">Join the movement <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}

function FilterChip({ href, active, small, children }: { href: string; active: boolean; small?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "border font-bold uppercase tracking-[0.14em] transition-colors",
        small ? "px-3 py-1.5 text-[0.62rem]" : "px-4 py-2.5 text-xs",
        active ? "border-primary bg-primary text-on-primary" : "hairline text-ink/65 hover:border-ink/40 hover:text-ink"
      )}
    >
      {children}
    </Link>
  );
}
