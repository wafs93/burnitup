import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import { Media } from "@/components/brand/media";
import { PlaceholderTag } from "@/components/brand/bits";
import { InstagramIcon } from "@/components/brand/social-icons";
import { Button } from "@/components/ui/button";
import type { Article, Coach, EventWithRelations, Partner, Workout } from "@/lib/types";
import { cn, dateParts, formatDate, formatTime, instagramUrl } from "@/lib/utils";

/* ---------------------------------------------------------------- */
/* Events                                                            */
/* ---------------------------------------------------------------- */

export function EventRowCard({ event, index = 0, past = false }: { event: EventWithRelations; index?: number; past?: boolean }) {
  const d = dateParts(event.starts_at);
  const href = `/events/${event.slug}`;
  return (
    <article className="group grid gap-6 border-t hairline py-10 md:grid-cols-12 md:gap-8">
      <div className="flex items-start gap-5 md:col-span-3 md:flex-col md:gap-2">
        <div className="display text-[5.5rem] leading-[0.8] text-bone md:text-[7rem]">{d.day}</div>
        <div className="pt-1 md:pt-0">
          <div className="display text-2xl text-fire">{d.month} {d.year}</div>
          <div className="eyebrow mt-1 text-bone/45">{d.weekday}</div>
        </div>
      </div>
      <Link href={href} className="relative aspect-[4/3] overflow-hidden md:col-span-4" tabIndex={-1} aria-hidden>
        <Media
          src={event.cover_image}
          alt={event.title}
          word={event.title.replace("BURN IT UP!", "").trim() || "BURN"}
          variant={index}
          sizes="(min-width: 768px) 33vw, 100vw"
          className="absolute inset-0"
          imgClassName={cn("group-hover:scale-105", past && "grayscale group-hover:grayscale-0")}
        />
      </Link>
      <div className="flex flex-col md:col-span-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="eyebrow text-fire">{event.category}</span>
          <PlaceholderTag show={event.is_placeholder} />
        </div>
        <h3 className="display text-4xl md:text-5xl">
          <Link href={href} className="transition-colors hover:text-fire">{event.title}</Link>
        </h3>
        {event.presented_by && <p className="mt-2 text-sm text-bone/50">{event.presented_by}</p>}
        <ul className="mt-5 space-y-2 text-sm text-bone/75">
          <li className="flex items-center gap-2"><Clock className="size-4 text-fire" />{event.time_note || formatTime(event.starts_at)}</li>
          {(event.venue || event.city) && (
            <li className="flex items-center gap-2"><MapPin className="size-4 text-fire" />{[event.venue, event.city].filter(Boolean).join(", ")}</li>
          )}
        </ul>
        {event.summary && <p className="mt-5 max-w-lg text-bone/60">{event.summary}</p>}
        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          {past ? (
            <Button asChild variant="outline" size="sm"><Link href={href}>View highlights <ArrowRight /></Link></Button>
          ) : (
            <>
              {event.registration_open && (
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

/* ---------------------------------------------------------------- */
/* People                                                            */
/* ---------------------------------------------------------------- */

export function CoachCard({ coach, index = 0, compact = false }: { coach: Coach; index?: number; compact?: boolean }) {
  const ig = instagramUrl(coach.instagram);
  const roleLabel = coach.role_type === "coach" ? "Coach" : coach.role_type === "expert" ? "Expert" : "Guest speaker";
  return (
    <article className="group relative">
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
          <span className="bg-ink/70 px-2 py-1 eyebrow text-[0.6rem] text-bone backdrop-blur">{roleLabel}</span>
          <PlaceholderTag show={coach.is_placeholder} className="bg-ink/70 backdrop-blur" />
        </div>
      </div>
      <div className="border-x border-b hairline p-5">
        <h3 className="display text-3xl">{coach.name}</h3>
        {coach.specialisation && <p className="mt-1 text-sm font-semibold text-fire">{coach.specialisation}</p>}
        {!compact && coach.bio && <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-bone/60">{coach.bio}</p>}
        {!compact && coach.certifications && (
          <p className="mt-3 text-xs text-bone/45"><span className="eyebrow text-[0.6rem] text-bone/55">Certified: </span>{coach.certifications}</p>
        )}
        {!coach.bio && !coach.is_placeholder && !compact && (
          <p className="mt-3 text-sm text-bone/40">Full profile coming soon.</p>
        )}
        {(ig || coach.other_link) && (
          <div className="mt-4 flex gap-3">
            {ig && (
              <a href={ig} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-bone/60 hover:text-fire" aria-label={`${coach.name} on Instagram`}>
                <InstagramIcon className="size-3.5" /> Instagram
              </a>
            )}
            {coach.other_link && (
              <a href={coach.other_link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-bone/60 hover:text-fire">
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

const tierLabel: Record<Partner["tier"], string> = {
  event_partner: "Event partner",
  sponsor: "Sponsor",
  partner: "Partner",
};

export function PartnerCard({ partner }: { partner: Partner }) {
  const ig = instagramUrl(partner.instagram);
  return (
    <article className="group flex h-full flex-col border hairline bg-coal p-7 transition-colors hover:border-fire/50">
      <div className="flex h-24 items-center">
        {partner.logo ? (
          <Image src={partner.logo} alt={`${partner.name} logo`} width={200} height={80} className="h-16 w-auto object-contain opacity-90 transition-opacity group-hover:opacity-100" />
        ) : (
          <span className="display text-4xl text-bone/90">{partner.name}</span>
        )}
      </div>
      <p className="eyebrow mt-6 text-fire">{tierLabel[partner.tier]}</p>
      {partner.logo && <h3 className="mt-2 text-xl font-bold">{partner.name}</h3>}
      {partner.description && <p className="mt-3 text-sm leading-relaxed text-bone/60">{partner.description}</p>}
      {partner.announcement && <p className="mt-3 border-l-2 border-fire pl-3 text-sm text-bone/75">{partner.announcement}</p>}
      {(partner.website || ig) && (
        <div className="mt-auto flex gap-4 pt-6 text-xs">
          {partner.website && (
            <a href={partner.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-bone/60 hover:text-fire">Website <ArrowUpRight className="size-3" /></a>
          )}
          {ig && (
            <a href={ig} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-bone/60 hover:text-fire"><InstagramIcon className="size-3.5" /> Instagram</a>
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
    <article className="group flex h-full flex-col bg-coal">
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
        <span className="absolute bottom-4 left-4 bg-fire px-2.5 py-1 eyebrow text-[0.6rem] text-white">{workout.difficulty}</span>
      </div>
      <div className="flex flex-1 flex-col border-x border-b hairline p-6">
        <div className="mb-2 flex items-center gap-2">
          <span className="eyebrow text-bone/45">{workout.category}</span>
          <PlaceholderTag show={workout.is_placeholder} />
        </div>
        <h3 className="display text-3xl">{workout.title}</h3>
        {workout.description && <p className="mt-3 text-sm leading-relaxed text-bone/60">{workout.description}</p>}
        {(workout.duration || workout.schedule) && (
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t hairline pt-4 text-sm">
            {workout.duration && (<div><dt className="eyebrow text-[0.6rem] text-bone/40">Duration</dt><dd className="mt-1">{workout.duration}</dd></div>)}
            {workout.schedule && (<div><dt className="eyebrow text-[0.6rem] text-bone/40">Schedule</dt><dd className="mt-1">{workout.schedule}</dd></div>)}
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
            <span className="eyebrow text-fire">{article.category}</span>
            <span className="text-xs text-bone/40">{formatDate(article.published_at)}</span>
            <PlaceholderTag show={article.is_placeholder} />
          </div>
          <h3 className={cn("display transition-colors group-hover:text-fire", large ? "text-5xl md:text-6xl" : "text-3xl")}>{article.title}</h3>
          {article.excerpt && <p className="mt-3 max-w-xl text-bone/60">{article.excerpt}</p>}
          <span className="mt-4 inline-flex items-center gap-2 eyebrow text-bone/70 group-hover:text-fire">
            Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}
