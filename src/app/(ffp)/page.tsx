import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeading, SettingText } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { ArticleCard, CoachCard, EventCard, PartnerCard, ProgrammeCard } from "@/components/site/cards";
import { FfpHero } from "@/components/site/ffp-hero";
import { PhotoMosaic } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import {
  getArticles,
  getCoaches,
  getCorporateServices,
  getEvents,
  getFeaturedEvent,
  getGallery,
  getPartners,
  getProgrammes,
  getSettings,
  getStories,
  getTestimonials,
  orgSettings,
} from "@/lib/data";
import { formatDate, formatTime, isPlaceholder } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, programmes, next, upcoming, services, coaches, articles, community, stories, testimonials, partners] = await Promise.all([
    getSettings(),
    getProgrammes(),
    getFeaturedEvent(),
    getEvents("upcoming"),
    getCorporateServices(),
    getCoaches(),
    getArticles(),
    getGallery("community"),
    getStories(),
    getTestimonials(),
    getPartners(),
  ]);
  const org = orgSettings(settings);

  const heroEvent = next
    ? {
        slug: next.slug,
        title: next.title,
        programme: next.programme?.name ?? null,
        dateLabel: formatDate(next.starts_at, { day: "numeric", month: "short", year: "numeric" }),
        timeLabel: next.time_note || formatTime(next.starts_at),
        place: [next.venue, next.city].filter(Boolean).join(", "),
        startsAt: next.starts_at,
        endsAt: next.ends_at,
        status: next.status,
      }
    : null;

  // Coaches first, then one of each expert type
  const people = [
    ...coaches.filter((c) => c.role_type === "coach").slice(0, 2),
    ...coaches.filter((c) => c.role_type !== "coach").slice(0, 2),
  ];
  const story = stories[0];
  const quote = testimonials[0];

  return (
    <>
      {/* 1. HERO */}
      <FfpHero eyebrow={org.name} headline={org.heroHeadline} text={org.heroText} image={org.heroImage || undefined} next={heroEvent} />

      {/* 2. ABOUT */}
      <section className="border-y hairline bg-surface py-24 md:py-32" aria-labelledby="about-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow={`About ${org.shortName}`} title={<span id="about-title">A not-for-profit wellness initiative.</span>} />
            <Reveal delay={0.1} className="mt-8 text-lg leading-relaxed text-ink/75">
              <SettingText value={org.overview} />
            </Reveal>
            <Button asChild variant="ghost" className="mt-8 px-0">
              <Link href="/about">More about us <ArrowRight /></Link>
            </Button>
          </div>
          <div className="grid gap-px self-start border hairline bg-line sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {[
              { label: "Mission", value: org.mission },
              { label: "Vision", value: org.vision },
            ].map((b, i) => (
              <Reveal key={b.label} delay={i * 0.08} className="bg-paper p-7 md:p-8">
                <p className="eyebrow text-primary">{b.label}</p>
                <SettingText value={b.value} className={isPlaceholder(b.value) ? "mt-4" : "display mt-4 text-2xl md:text-3xl"} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INITIATIVES */}
      <section className="py-24 md:py-32" aria-labelledby="initiatives-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Our initiatives" title={<span id="initiatives-title">Many ways to move, learn and belong.</span>} />
            <Button asChild variant="outline"><Link href="/initiatives">All initiatives <ArrowRight /></Link></Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {programmes.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.06} className={p.theme === "burnitup" ? "md:col-span-2 lg:col-span-2" : undefined}>
                <ProgrammeCard programme={p} index={i} large={p.theme === "burnitup"} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS */}
      <section className="border-t hairline bg-surface py-24 md:py-32" aria-labelledby="events-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Upcoming events" title={<span id="events-title">Come and take part.</span>} intro="Events from every programme. Registration is free unless an event says otherwise." />
            <Button asChild variant="outline"><Link href="/events">All events <ArrowRight /></Link></Button>
          </div>
          {upcoming.length ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((e, i) => (
                <Reveal key={e.id} delay={i * 0.06}><EventCard event={e} index={i} /></Reveal>
              ))}
            </div>
          ) : (
            <p className="border-t hairline py-10 text-ink/65">New events are being planned. Join the community or the newsletter to hear first.</p>
          )}
        </div>
      </section>

      {/* 5. CORPORATE WELLNESS */}
      <section className="relative overflow-hidden py-24 md:py-32" aria-labelledby="corporate-title">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Corporate wellness" title={<span id="corporate-title">{org.corporateHeadline}</span>} intro={org.corporateIntro} />
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/corporate-wellness#enquire">Plan a corporate wellness experience <ArrowRight /></Link></Button>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t hairline">
              {services.map((s, i) => (
                <Reveal as="li" key={s.id} delay={i * 0.04}>
                  <Link href="/corporate-wellness#services" className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b hairline py-5">
                    <span className="eyebrow text-ink/45">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-2xl transition-colors group-hover:text-primary md:text-3xl">{s.title}</span>
                    <ArrowUpRight className="size-4 text-ink/40 transition-colors group-hover:text-primary" />
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. COACHES & EXPERTS */}
      {people.length > 0 && (
        <section className="border-t hairline bg-surface py-24 md:py-32" aria-labelledby="coaches-title">
          <div className="container-x">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Coaches & experts" title={<span id="coaches-title">The people who lead.</span>} intro="Coaches, nutrition experts, wellness professionals and guest speakers." />
              <Button asChild variant="outline"><Link href="/coaches">Meet everyone <ArrowRight /></Link></Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {people.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.06}><CoachCard coach={c} index={i} compact /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. NUTRITION & WELLNESS */}
      {articles.length > 0 && (
        <section className="py-24 md:py-32" aria-labelledby="nutrition-title">
          <div className="container-x">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Nutrition & wellness" title={<span id="nutrition-title">Practical knowledge for everyday health.</span>} />
              <Button asChild variant="outline"><Link href="/nutrition">All articles <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-10 md:grid-cols-3">
              {articles.slice(0, 3).map((a, i) => <Reveal key={a.id} delay={i * 0.06}><ArticleCard article={a} index={i} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* 8. COMMUNITY */}
      <section className="border-t hairline bg-surface py-24 md:py-32" aria-labelledby="community-title">
        <div className="container-x">
          <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
            <SectionHeading eyebrow="Community" title={<span id="community-title">Healthier together.</span>} intro="Walks, workouts, seminars and conversations. Everyone is welcome, whatever their starting point." className="md:col-span-8" />
            <div className="flex gap-3 md:col-span-4 md:justify-end">
              <Button asChild><Link href="/community#join">Join our community</Link></Button>
            </div>
          </div>
          <PhotoMosaic images={community} words={["TOGETHER", "WELLNESS", "COMMUNITY", "MOVEMENT", "HEALTH"]} />
          {(story || quote) && (
            <div className="mt-14 grid gap-4 md:grid-cols-2">
              {story && (
                <Link href="/community#stories" className="group border hairline bg-paper p-7 transition-colors hover:border-primary">
                  <p className="eyebrow text-primary">Community story</p>
                  <p className="display mt-3 text-3xl transition-colors group-hover:text-primary">{story.title}</p>
                  {story.body && <p className="mt-3 line-clamp-3 text-ink/70">{story.body}</p>}
                </Link>
              )}
              {quote && (
                <blockquote className="border hairline bg-paper p-7">
                  <p className="eyebrow text-primary">In their words</p>
                  <p className="mt-3 text-xl leading-relaxed text-ink/85">&ldquo;{quote.quote}&rdquo;</p>
                  <footer className="mt-4 text-sm font-semibold">{quote.name}{quote.context && <span className="font-normal text-ink/60"> · {quote.context}</span>}</footer>
                </blockquote>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 9. PARTNERS (hidden when there are none) */}
      {partners.length > 0 && (
        <section className="py-24 md:py-32" aria-labelledby="partners-title">
          <div className="container-x">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Partners & collaborations" title={<span id="partners-title">Working together.</span>} />
              <Button asChild variant="outline"><Link href="/partners">Partners <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {partners.slice(0, 6).map((p, i) => <Reveal key={p.id} delay={i * 0.05}><PartnerCard partner={p} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* 10. FINAL CTA */}
      <section className="relative overflow-hidden border-t hairline bg-primary text-on-primary" aria-labelledby="cta-title">
        <svg aria-hidden className="absolute inset-0 size-full text-on-primary/15" preserveAspectRatio="xMidYMid slice" viewBox="0 0 100 60">
          {[8, 16, 25, 35, 46, 58, 71].map((r) => (
            <circle key={r} cx="88" cy="48" r={r} fill="none" stroke="currentColor" strokeWidth="0.15" />
          ))}
        </svg>
        <div className="container-x relative py-24 md:py-36">
          <Reveal className="max-w-4xl">
            <p className="eyebrow text-on-primary/75">Get involved</p>
            <h2 id="cta-title" className="display mt-5 text-[clamp(2.6rem,7vw,6rem)]">{org.finalCtaHeadline}</h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="light" className="bg-on-primary text-primary hover:bg-on-primary/90">
                <Link href="/community#join">Get involved <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-on-primary/40 text-on-primary hover:border-on-primary hover:bg-on-primary hover:text-primary">
                <Link href="/partners#enquire">Partner with us</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
