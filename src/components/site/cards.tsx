import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { Media } from "@/components/brand/media";
import { PlaceholderTag } from "@/components/brand/bits";
import { Logo } from "@/components/brand/logo";
import { InstagramIcon } from "@/components/brand/social-icons";
import { Countdown, PhaseBadge } from "@/components/site/countdown";
import { Button } from "@/components/ui/button";
import { eventPhase, registrationState } from "@/lib/events";
import { programmeHref } from "@/lib/data";
import type { Article, Coach, CorporateClient, CorporateService, EventWithRelations, Partner, PartnerWithEvents, Programme, Workout } from "@/lib/types";
import { cn, dateParts, formatDate, formatTime, instagramUrl } from "@/lib/utils";

/* ---------------------------------------------------------------- */
/* Events                                                            */
/* ---------------------------------------------------------------- */

export function eventCategoryName(e: EventWithRelations) {
  return e.category_ref?.name ?? e.category;
}

function artWord(e: EventWithRelations) {
  return e.title.replace(/BURN IT UP!/i, "").trim() || (e.programme?.name ?? "EVENT");
}

/** Editorial row used on the events listings. */
export function EventRowCard({ event, index = 0, past = false, showProgramme = true }: { event: EventWithRelations; index?: number; past?: boolean; showProgramme?: boolean }) {
  const d = dateParts(event.starts_at);
  const href = `/events/${event.slug}`;
  const phase = eventPhase(event);
  const reg = registrationState(event, null);
  return (
    <article className="group grid gap-6 border-t hairline py-10 md:grid-cols-12 md:gap-8">
      <div className="flex items-start gap-5 md:col-span-3 md:flex-col md:gap-2">
        <div className="display text-[5.5rem] leading-[0.8] text-ink md:text-[7rem]">{d.day}</div>
        <div className="pt-1 md:pt-0">
          <div className="display text-2xl text-primary">{d.month} {d.year}</div>
          <div className="eyebrow mt-1 text-ink/50">{d.weekday}</div>
        </div>
      </div>
      <Link href={href} className="relative aspect-[4/3] overflow-hidden md:col-span-4" tabIndex={-1} aria-hidden>
        <Media
          src={event.cover_image}
          alt={event.title}
          word={artWord(event)}
          variant={index}
          sizes="(min-width: 768px) 33vw, 100vw"
          className="absolute inset-0"
          imgClassName={cn("group-hover:scale-105", past && "grayscale group-hover:grayscale-0")}
        />
      </Link>
      <div className="flex flex-col md:col-span-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {showProgramme && event.programme && <span className="eyebrow text-ink/55">{event.programme.name}</span>}
          {showProgramme && event.programme && <span aria-hidden className="text-ink/30">/</span>}
          <span className="eyebrow text-primary">{eventCategoryName(event)}</span>
          {phase !== "upcoming" && <PhaseBadge phase={phase} />}
          {event.is_paid && <span className="border hairline px-2 py-0.5 eyebrow text-[0.6rem] text-ink/70">Paid event</span>}
          <PlaceholderTag show={event.is_placeholder} />
        </div>
        <h3 className="display text-4xl md:text-5xl">
          <Link href={href} className="transition-colors hover:text-primary">{event.title}</Link>
        </h3>
        {event.presented_by && <p className="mt-2 text-sm text-ink/55">{event.presented_by}</p>}
        <ul className="mt-5 space-y-2 text-sm text-ink/75">
          <li className="flex items-center gap-2"><Clock className="size-4 text-primary" />{event.time_note || formatTime(event.starts_at)}</li>
          {(event.venue || event.city) && (
            <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" />{[event.venue, event.city].filter(Boolean).join(", ")}</li>
          )}
        </ul>
        {event.summary && <p className="mt-5 max-w-lg text-ink/65">{event.summary}</p>}
        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          {past ? (
            <Button asChild variant="outline" size="sm"><Link href={href}>View highlights <ArrowRight /></Link></Button>
          ) : (
            <>
              {reg.open && (
                <Button asChild size="sm"><Link href={`${href}#register`}>Register now <ArrowRight /></Link></Button>
              )}
              <Button asChild variant="outline" size="sm"><Link href={href}>Event details</Link></Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/** Card with image, date, time, place, countdown and register CTA. Takes its programme's look. */
export function EventCard({ event, index = 0 }: { event: EventWithRelations; index?: number }) {
  const href = `/events/${event.slug}`;
  const d = dateParts(event.starts_at);
  const phase = eventPhase(event);
  const reg = registrationState(event, null);
  const brand = event.programme?.theme === "burnitup" ? "burnitup" : undefined;
  return (
    <article data-brand={brand} className="group flex h-full flex-col overflow-hidden border hairline bg-paper text-ink">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden" tabIndex={-1} aria-hidden>
        <Media src={event.cover_image} alt={event.title} word={artWord(event)} variant={index} sizes="(min-width: 1024px) 33vw, 100vw" className="absolute inset-0" imgClassName="group-hover:scale-105" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {event.programme && <span className="bg-paper/85 px-2.5 py-1 eyebrow text-[0.6rem] text-ink backdrop-blur">{event.programme.name}</span>}
          {phase !== "upcoming" && <PhaseBadge phase={phase} />}
        </div>
        <div className="absolute bottom-4 left-4 bg-paper/90 px-3 py-2 text-center backdrop-blur">
          <div className="display text-3xl leading-none">{d.day}</div>
          <div className="eyebrow mt-1 text-[0.58rem] text-primary">{d.month}</div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-primary">{eventCategoryName(event)}</p>
        <h3 className="display mt-2 text-3xl md:text-[2.1rem]">
          <Link href={href} className="transition-colors hover:text-primary">{event.title}</Link>
        </h3>
        <ul className="mt-4 space-y-1.5 text-sm text-ink/75">
          <li className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0 text-primary" />{d.weekday}, {formatDate(event.starts_at)}</li>
          <li className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-primary" />{event.time_note || formatTime(event.starts_at)}</li>
          {(event.venue || event.city) && <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0 text-primary" />{[event.venue, event.city].filter(Boolean).join(", ")}</li>}
        </ul>
        {(event.summary || event.tagline) && <p className="mt-4 line-clamp-3 text-sm text-ink/65">{event.summary || event.tagline}</p>}
        <Countdown to={event.starts_at} endsAt={event.ends_at} status={event.status} compact className="mt-5" />
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          {reg.open ? (
            <Button asChild size="sm"><Link href={`${href}#register`}>Register <ArrowRight /></Link></Button>
          ) : null}
          <Button asChild size="sm" variant="outline"><Link href={href}>Details</Link></Button>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* Programmes                                                        */
/* ---------------------------------------------------------------- */

export function ProgrammeCard({ programme, index = 0, large = false }: { programme: Programme; index?: number; large?: boolean }) {
  const href = programmeHref(programme);
  const isBurn = programme.theme === "burnitup";
  return (
    <article
      data-brand={isBurn ? "burnitup" : undefined}
      className={cn("group relative flex h-full flex-col overflow-hidden border hairline", isBurn ? "bg-paper text-ink" : "bg-surface")}
    >
      <Link href={href} className="absolute inset-0 z-10" aria-label={`Explore ${programme.name}`} />
      <div className={cn("relative overflow-hidden", large ? "aspect-[16/10] md:aspect-[16/9]" : "aspect-[16/10]")}>
        <Media
          src={programme.hero_image}
          alt={programme.name}
          word={isBurn ? "BURN IT UP" : programme.name}
          variant={index}
          quiet={isBurn && !programme.hero_image}
          sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
          className="absolute inset-0"
          imgClassName="group-hover:scale-105"
        />
        {isBurn && !programme.hero_image && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Logo size="lg" className="scale-125 md:scale-150" />
          </div>
        )}
        {programme.logo && (
          <div className="absolute bottom-4 left-4 bg-paper/85 p-2 backdrop-blur">
            <Image src={programme.logo} alt="" width={120} height={40} className="h-8 w-auto object-contain" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="mb-3 flex items-center gap-2">
          <span className="eyebrow text-ink/50">{String(index + 1).padStart(2, "0")}</span>
          <PlaceholderTag show={programme.is_placeholder} />
        </div>
        <h3 className={cn("display transition-colors group-hover:text-primary", large ? "text-5xl md:text-6xl" : "text-3xl md:text-4xl")}>{programme.name}</h3>
        {programme.tagline && <p className="mt-2 font-semibold text-primary">{programme.tagline}</p>}
        {programme.summary && <p className="mt-3 text-ink/70">{programme.summary}</p>}
        <span className="mt-auto inline-flex items-center gap-2 pt-6 eyebrow text-ink transition-colors group-hover:text-primary">
          Explore {isBurn ? "BURN IT UP!" : "initiative"} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}

export function ServiceCard({ service, index = 0 }: { service: CorporateService; index?: number }) {
  return (
    <article className="flex h-full flex-col bg-paper p-7">
      {service.image ? (
        <div className="relative mb-6 aspect-[16/10] overflow-hidden">
          <Media src={service.image} alt={service.title} word={service.title} variant={index} sizes="(min-width: 1024px) 33vw, 100vw" className="absolute inset-0" />
        </div>
      ) : (
        <span className="eyebrow text-primary">{String(index + 1).padStart(2, "0")}</span>
      )}
      <h3 className="display mt-4 text-2xl md:text-3xl">{service.title}</h3>
      {service.description && <p className="mt-3 text-ink/70">{service.description}</p>}
    </article>
  );
}

export function ClientCard({ client }: { client: CorporateClient }) {
  const body = (
    <>
      <div className="flex h-20 items-center">
        {client.logo ? (
          <Image src={client.logo} alt={`${client.name} logo`} width={180} height={64} className="h-14 w-auto object-contain" />
        ) : (
          <span className="display text-3xl">{client.name}</span>
        )}
      </div>
      {client.logo && <p className="mt-4 font-semibold">{client.name}</p>}
      {client.description && <p className="mt-2 text-sm text-ink/65">{client.description}</p>}
    </>
  );
  return client.website ? (
    <a href={client.website} target="_blank" rel="noopener noreferrer" className="block h-full border hairline bg-paper p-6 transition-colors hover:border-primary">{body}</a>
  ) : (
    <div className="h-full border hairline bg-paper p-6">{body}</div>
  );
}

/* ---------------------------------------------------------------- */
/* People                                                            */
/* ---------------------------------------------------------------- */

export const ROLE_LABEL: Record<Coach["role_type"], string> = {
  coach: "Coach",
  nutrition_expert: "Nutrition expert",
  wellness_professional: "Wellness professional",
  speaker: "Guest speaker",
  expert: "Expert",
};

export function CoachCard({ coach, index = 0, compact = false }: { coach: Coach; index?: number; compact?: boolean }) {
  const ig = instagramUrl(coach.instagram);
  return (
    <article className="group relative flex h-full flex-col">
      <div className={cn("relative overflow-hidden", compact ? "aspect-[4/3] sm:aspect-[4/5]" : "aspect-[4/3] sm:aspect-[3/4]")}>
        <Media
          src={coach.photo}
          alt={coach.name}
          word={coach.name.replace(/^Coach\s+/i, "")}
          variant={index + 1}
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="absolute inset-0"
          imgClassName="group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex gap-2">
          <span className="bg-paper/80 px-2 py-1 eyebrow text-[0.6rem] text-ink backdrop-blur">{ROLE_LABEL[coach.role_type] ?? "Expert"}</span>
          <PlaceholderTag show={coach.is_placeholder} className="bg-paper/80 backdrop-blur" />
        </div>
      </div>
      <div className="flex flex-1 flex-col border-x border-b hairline p-5">
        <h3 className="display text-3xl">{coach.name}</h3>
        {coach.specialisation && <p className="mt-1 text-sm font-semibold text-primary">{coach.specialisation}</p>}
        {!compact && coach.bio && <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-ink/65">{coach.bio}</p>}
        {!compact && coach.certifications && (
          <p className="mt-3 text-xs text-ink/55"><span className="eyebrow text-[0.6rem] text-ink/60">Certified: </span>{coach.certifications}</p>
        )}
        {!coach.bio && !coach.is_placeholder && !compact && <p className="mt-3 text-sm text-ink/45">Full profile coming soon.</p>}
        {(ig || coach.other_link) && (
          <div className="mt-auto flex gap-3 pt-4">
            {ig && (
              <a href={ig} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-ink/65 hover:text-primary" aria-label={`${coach.name} on Instagram`}>
                <InstagramIcon className="size-3.5" /> Instagram
              </a>
            )}
            {coach.other_link && (
              <a href={coach.other_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ink/65 hover:text-primary">
                Website <ArrowUpRight className="size-3" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* Partners                                                          */
/* ---------------------------------------------------------------- */

export const TIER_LABEL: Record<Partner["tier"], string> = {
  event_partner: "Event partner",
  sponsor: "Sponsor",
  partner: "Partner",
  corporate_partner: "Corporate partner",
  community_partner: "Community partner",
  wellness_collaboration: "Wellness collaboration",
};

export function PartnerCard({ partner }: { partner: Partner | PartnerWithEvents }) {
  const ig = instagramUrl(partner.instagram);
  const events = "events" in partner ? partner.events : [];
  return (
    <article className="group flex h-full flex-col border hairline bg-surface p-7 transition-colors hover:border-primary/50">
      <div className="flex h-24 items-center">
        {partner.logo ? (
          <Image src={partner.logo} alt={`${partner.name} logo`} width={200} height={80} className="h-16 w-auto object-contain opacity-90 transition-opacity group-hover:opacity-100" />
        ) : (
          <span className="display text-4xl text-ink/90">{partner.name}</span>
        )}
      </div>
      <p className="eyebrow mt-6 text-primary">{TIER_LABEL[partner.tier] ?? "Partner"}</p>
      {partner.tier === "event_partner" && events.length > 0 && (
        <p className="mt-2 text-sm text-ink/70">
          {events.map((e, i) => (
            <span key={e.id}>
              {i > 0 && ", "}
              <Link href={`/events/${e.slug}`} className="underline decoration-primary/40 underline-offset-4 hover:text-primary">{e.title}</Link>
            </span>
          ))}
        </p>
      )}
      {partner.logo && <h3 className="mt-2 text-xl font-bold">{partner.name}</h3>}
      {partner.description && <p className="mt-3 text-sm leading-relaxed text-ink/65">{partner.description}</p>}
      {partner.announcement && <p className="mt-3 border-l-2 border-primary pl-3 text-sm text-ink/75">{partner.announcement}</p>}
      {(partner.website || ig) && (
        <div className="mt-auto flex gap-4 pt-6 text-xs">
          {partner.website && (
            <a href={partner.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink/65 hover:text-primary">Website <ArrowUpRight className="size-3" /></a>
          )}
          {ig && (
            <a href={ig} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink/65 hover:text-primary"><InstagramIcon className="size-3.5" /> Instagram</a>
          )}
        </div>
      )}
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* Workouts                                                          */
/* ---------------------------------------------------------------- */

export function WorkoutCard({ workout, index = 0 }: { workout: Workout; index?: number }) {
  return (
    <article className="group flex h-full flex-col bg-surface">
      <div className="relative aspect-[16/11] overflow-hidden">
        <Media
          src={workout.image}
          alt={workout.title}
          word={workout.category}
          variant={index + 2}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="absolute inset-0"
          imgClassName="group-hover:scale-105"
        />
        <span className="absolute bottom-4 left-4 bg-primary px-2.5 py-1 eyebrow text-[0.6rem] text-on-primary">{workout.difficulty}</span>
      </div>
      <div className="flex flex-1 flex-col border-x border-b hairline p-6">
        <div className="mb-2 flex items-center gap-2">
          <span className="eyebrow text-ink/50">{workout.category}</span>
          <PlaceholderTag show={workout.is_placeholder} />
        </div>
        <h3 className="display text-3xl">{workout.title}</h3>
        {workout.description && <p className="mt-3 text-sm leading-relaxed text-ink/65">{workout.description}</p>}
        {(workout.duration || workout.schedule) && (
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t hairline pt-4 text-sm">
            {workout.duration && (<div><dt className="eyebrow text-[0.6rem] text-ink/45">Duration</dt><dd className="mt-1">{workout.duration}</dd></div>)}
            {workout.schedule && (<div><dt className="eyebrow text-[0.6rem] text-ink/45">Schedule</dt><dd className="mt-1">{workout.schedule}</dd></div>)}
          </dl>
        )}
        <div className="mt-auto pt-6">
          <Button asChild variant="outline" size="sm">
            <Link href={`/community?interest=${encodeURIComponent(workout.category)}#join`}>I want in <ArrowRight /></Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* Articles                                                          */
/* ---------------------------------------------------------------- */

export function ArticleCard({ article, index = 0, large = false }: { article: Article; index?: number; large?: boolean }) {
  const href = `/nutrition/${article.slug}`;
  return (
    <article className="group">
      <Link href={href} className="block">
        <div className={cn("relative overflow-hidden", large ? "aspect-[16/10]" : "aspect-[4/3]")}>
          <Media
            src={article.cover_image}
            alt={article.title}
            word={article.category}
            variant={index + 3}
            sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
            className="absolute inset-0"
            imgClassName="group-hover:scale-105"
          />
        </div>
        <div className="pt-5">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-primary">{article.category}</span>
            <span className="text-xs text-ink/50">{formatDate(article.published_at)}</span>
            <PlaceholderTag show={article.is_placeholder} />
          </div>
          <h3 className={cn("display transition-colors group-hover:text-primary", large ? "text-5xl md:text-6xl" : "text-3xl")}>{article.title}</h3>
          {article.excerpt && <p className="mt-3 max-w-xl text-ink/65">{article.excerpt}</p>}
          <span className="mt-4 inline-flex items-center gap-2 eyebrow text-ink/70 group-hover:text-primary">
            Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}
