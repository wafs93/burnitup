import Link from "next/link";
import { EmptyState, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { RegistrationForm } from "@/components/forms/registration-form";
import { EventRowCard } from "@/components/site/cards";
import { PhaseBadge } from "@/components/site/countdown";
import { Button } from "@/components/ui/button";
import { eventPhase, registrationState } from "@/lib/events";
import type { EventCategory, EventStatus, EventWithRelations, Programme } from "@/lib/types";
import { cn, dateParts, formatDate } from "@/lib/utils";

export type EventsSearch = { programme?: string; category?: string; status?: string };

const STATUSES: { value: EventStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

export function parseStatus(v?: string): EventStatus | undefined {
  return STATUSES.some((s) => s.value === v) ? (v as EventStatus) : undefined;
}

export function EventsListing({
  basePath,
  search,
  upcoming,
  past,
  programmes,
  categories,
  showProgrammeFilter,
  emptyText,
  archiveIntro,
}: {
  basePath: string;
  search: EventsSearch;
  upcoming: EventWithRelations[];
  past: EventWithRelations[];
  programmes?: Programme[];
  categories: EventCategory[];
  showProgrammeFilter: boolean;
  emptyText: string;
  archiveIntro: string;
}) {
  const href = (patch: Partial<EventsSearch>) => {
    const next = { ...search, ...patch };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const usedCategories = categories.filter((c) => [...upcoming, ...past].some((e) => e.category_id === c.id) || c.slug === search.category);
  const openEvents = upcoming.filter((e) => registrationState(e, null).open);
  const filtered = Boolean(search.programme || search.category || search.status);

  return (
    <>
      <nav aria-label="Filter events" className="border-b hairline bg-surface">
        <div className="container-x space-y-3 py-5">
          {showProgrammeFilter && programmes && programmes.length > 0 && (
            <ChipRow label="Programme">
              <Chip href={href({ programme: undefined })} active={!search.programme}>All</Chip>
              {programmes.map((p) => (
                <Chip key={p.id} href={href({ programme: p.slug })} active={search.programme === p.slug}>{p.name}</Chip>
              ))}
            </ChipRow>
          )}
          {usedCategories.length > 0 && (
            <ChipRow label="Category">
              <Chip href={href({ category: undefined })} active={!search.category}>All</Chip>
              {usedCategories.map((c) => (
                <Chip key={c.id} href={href({ category: c.slug })} active={search.category === c.slug}>{c.name}</Chip>
              ))}
            </ChipRow>
          )}
          <ChipRow label="Status">
            <Chip href={href({ status: undefined })} active={!search.status}>Any</Chip>
            {STATUSES.map((s) => (
              <Chip key={s.value} href={href({ status: s.value })} active={search.status === s.value}>{s.label}</Chip>
            ))}
          </ChipRow>
          {filtered && (
            <Link href={basePath} scroll={false} className="inline-block text-xs text-ink/70 underline decoration-primary underline-offset-4 hover:text-primary">
              Clear filters
            </Link>
          )}
        </div>
      </nav>

      <section className="py-20 md:py-28" aria-labelledby="upcoming-title">
        <div className="container-x">
          <SectionHeading eyebrow="Upcoming" title={<span id="upcoming-title">On the calendar</span>} className="mb-10" />
          {upcoming.length ? (
            upcoming.map((e, i) => <EventRowCard key={e.id} event={e} index={i} showProgramme={showProgrammeFilter} />)
          ) : (
            <EmptyState title={filtered ? "No upcoming events match" : "No upcoming events yet"} text={filtered ? "Try a different filter." : emptyText}>
              {filtered ? (
                <Button asChild variant="outline"><Link href={basePath}>Clear filters</Link></Button>
              ) : (
                <Button asChild variant="outline"><Link href="/community#join">Join the community</Link></Button>
              )}
            </EmptyState>
          )}
        </div>
      </section>

      {upcoming.length > 0 && (
      <section id="register" className="scroll-mt-28 border-y hairline bg-surface py-20 md:py-28" aria-labelledby="register-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Registration" title={<span id="register-title">Register for an event</span>} intro="Pick your event, add your details and you're in. You will get a booking reference straight away. Registration is free." />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <RegistrationForm
              events={openEvents.map((e) => ({ id: e.id, slug: e.slug, title: e.title, dateLabel: formatDate(e.starts_at, { day: "numeric", month: "short", year: "numeric" }) }))}
            />
          </div>
        </div>
      </section>
      )}

      <section id="archive" className="scroll-mt-28 py-20 md:py-28" aria-labelledby="archive-title">
        <div className="container-x">
          <SectionHeading eyebrow="Event archive" title={<span id="archive-title">Past events</span>} intro={archiveIntro} className="mb-12" />
          {past.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e, i) => {
                const d = dateParts(e.starts_at);
                const phase = eventPhase(e);
                return (
                  <Reveal as="li" key={e.id} delay={(i % 3) * 0.05}>
                    <Link href={`/events/${e.slug}`} className="group block">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Media src={e.cover_image} alt={e.title} word={e.title.replace("BURN IT UP!", "").trim() || e.title} variant={i} sizes="(min-width: 1024px) 33vw, 50vw" className="absolute inset-0" imgClassName="grayscale transition-all group-hover:scale-105 group-hover:grayscale-0" />
                        <span className="absolute left-4 top-4 bg-paper/85 px-2 py-1 eyebrow text-[0.6rem] text-ink backdrop-blur">{d.day} {d.month} {d.year}</span>
                        {phase === "cancelled" && <PhaseBadge phase={phase} className="absolute right-4 top-4" />}
                      </div>
                      {showProgrammeFilter && e.programme && <p className="eyebrow mt-4 text-ink/70">{e.programme.name}</p>}
                      <h3 className={cn("display text-3xl transition-colors group-hover:text-primary", showProgrammeFilter && e.programme ? "mt-1" : "mt-4")}>{e.title}</h3>
                      <p className="mt-1 text-sm text-ink/70">{[e.venue, e.city].filter(Boolean).join(", ")}</p>
                    </Link>
                  </Reveal>
                );
              })}
            </ul>
          ) : (
            <EmptyState title={filtered ? "No past events match" : "The archive is being built"} text="Highlights from past events will appear here as the team adds photos and videos." />
          )}
        </div>
      </section>
    </>
  );
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="eyebrow w-20 shrink-0 text-[0.62rem] text-ink/70">{label}</span>
      <div className="-my-1 flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible">{children}</div>
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "shrink-0 whitespace-nowrap border px-3.5 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors",
        active ? "border-primary bg-primary text-on-primary" : "hairline text-ink/70 hover:border-ink/40 hover:text-ink"
      )}
    >
      {children}
    </Link>
  );
}
