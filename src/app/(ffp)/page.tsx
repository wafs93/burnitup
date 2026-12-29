import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { SectionHeading } from "@/components/brand/bits";
import { FfpMark } from "@/components/brand/ffp-mark";
import { Reveal } from "@/components/brand/reveal";
import { ArticleCard, CoachCard, EventCard, PartnerCard } from "@/components/site/cards";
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
  programmeHref,
} from "@/lib/data";
import { FAQS, OFFICIAL_WORKOUTS, PILLARS } from "@/lib/official";
import { formatDate, formatTime } from "@/lib/utils";

export const revalidate = 60;

const WAYS_IN = [
  { title: "Come and train", text: "Join BURN IT UP!, a seminar or a sports day. All ages and all levels are welcome.", href: "/community#join", action: "Join the community", tone: "bg-accent text-ink" },
  { title: "Volunteer", text: "Give your time on event days, or use a skill you already have to help others.", href: "/volunteer", action: "Offer to help", tone: "bg-primary text-on-primary" },
  { title: "Partner with us", text: "Churches, companies, schools and venues can host, sponsor or support our work.", href: "/partners#enquire", action: "Start a conversation", tone: "bg-ink text-paper" },
];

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
    ...coaches.filter((c) => c.role_type === "coach").slice(0, Math.max(2, 4 - coaches.filter((c) => c.role_type !== "coach").length)),
    ...coaches.filter((c) => c.role_type !== "coach").slice(0, 2),
  ];
  const story = stories[0];
  const quote = testimonials[0];

  return (
    <>
      {/* 1. HERO */}
      <FfpHero headline={org.heroHeadline} text={org.heroText} image={org.heroImage || undefined} next={heroEvent} />

      {/* 2. ABOUT */}
      <section className="py-24 md:py-32" aria-labelledby="about-title">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <h2 id="about-title" className="section-title display">Keeping the body fit for the Master&rsquo;s use.</h2>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <p className="text-lg leading-relaxed text-ink/80">{org.overview}</p>
              <Button asChild variant="ghost" className="mt-6 px-0">
                <Link href="/about">Our story <ArrowRight /></Link>
              </Button>
            </Reveal>
          </div>
          <ul className="mt-16 grid border-t-2 border-ink md:grid-cols-3">
            {PILLARS.map((p, i) => (
              <li key={p.title} className={`border-b hairline py-8 md:border-b-0 md:py-10 ${i ? "md:border-l md:pl-8" : ""} md:pr-8`}>
                <h3 className="display text-4xl text-primary md:text-5xl">{p.title}</h3>
                <p className="mt-4 text-lg text-ink/80">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. FLAGSHIP: BURN IT UP! */}
      <section data-brand="burnitup" className="bg-paper text-ink" aria-label="BURN IT UP!, our flagship event">
        <div className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-5">
            <Image src="/brand/burn-it-up.webp" alt="BURN IT UP! logo" width={766} height={1117} sizes="(min-width: 1024px) 26rem, 60vw" className="mx-auto h-auto w-[62%] max-w-[24rem] lg:w-[80%]" />
          </Reveal>
          <div className="lg:col-span-7">
            <h2 className="display text-[clamp(2.8rem,6.4vw,5.6rem)]">Once a month, we burn it up.</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">Our flagship monthly event is a high-energy group workout for all ages. Three formats, one energy, everyone moving together.</p>
            <ul className="mt-10 border-t hairline">
              {OFFICIAL_WORKOUTS.map((w) => (
                <li key={w.id} className="grid gap-1 border-b hairline py-5 sm:grid-cols-[15rem_1fr] sm:gap-6">
                  <h3 className="display text-2xl">{w.title}</h3>
                  <p className="text-ink/75">{w.description}</p>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/burnitup">Explore BURN IT UP! <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><a href={settings.instagram_url || "https://instagram.com/burnitup_ng"} target="_blank" rel="noopener noreferrer">Follow @burnitup_ng</a></Button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS (only when there are some) */}
      {upcoming.length > 0 && (
        <section className="border-b hairline bg-surface py-24 md:py-32" aria-labelledby="events-title">
          <div className="container-x">
            <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Upcoming events" title={<span id="events-title">Come and take part.</span>} intro="Registration is free unless an event says otherwise." />
              <Button asChild variant="outline"><Link href="/events">All events <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((e, i) => (
                <Reveal key={e.id} delay={i * 0.06}><EventCard event={e} index={i} /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. GET INVOLVED */}
      <section className="py-24 md:py-32" aria-labelledby="involved-title">
        <div className="container-x">
          <SectionHeading eyebrow="Get involved" title={<span id="involved-title">Three ways to start</span>} className="mb-12" />
          <ul className="grid gap-4 lg:grid-cols-3">
            {WAYS_IN.map((w) => (
              <li key={w.title}>
                <Link href={w.href} className={`group flex h-full min-h-72 flex-col p-8 md:min-h-80 md:p-10 ${w.tone}`}>
                  <h3 className="display text-4xl md:text-5xl">{w.title}</h3>
                  <p className="mt-5 text-lg leading-relaxed">{w.text}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-10 text-lg font-bold underline decoration-2 underline-offset-8">
                    {w.action} <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. INITIATIVES */}
      <section className="border-y hairline bg-surface py-24 md:py-32" aria-labelledby="initiatives-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Our initiatives" title={<span id="initiatives-title">Many ways to move, learn and belong</span>} />
            <Button asChild variant="outline" className="mt-8"><Link href="/initiatives">All initiatives <ArrowRight /></Link></Button>
          </div>
          <ul className="border-t-2 border-ink lg:col-span-7">
            {programmes.filter((p) => p.theme !== "burnitup").map((p) => (
              <li key={p.id} className="border-b hairline">
                <Link href={programmeHref(p)} className="group grid grid-cols-[1fr_auto] items-start gap-6 py-7">
                  <span>
                    <span className="display block text-2xl transition-colors group-hover:text-primary md:text-3xl">{p.name}</span>
                    {p.summary && <span className="mt-2 block max-w-xl text-ink/75">{p.summary}</span>}
                  </span>
                  <ArrowUpRight className="mt-1 size-6 text-primary transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. CORPORATE WELLNESS */}
      <section className="relative overflow-hidden py-24 md:py-32" aria-labelledby="corporate-title">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Corporate wellness" title={<span id="corporate-title">{org.corporateHeadline}</span>} intro={org.corporateIntro} />
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/corporate-wellness#enquire">Plan a programme <ArrowRight /></Link></Button>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ul className="border-t hairline">
              {services.map((s, i) => (
                <Reveal as="li" key={s.id} delay={i * 0.04}>
                  <Link href="/corporate-wellness#services" className="group grid grid-cols-[1fr_auto] items-baseline gap-3 border-b hairline py-5">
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
          <div className={people.length > 2 ? "container-x" : "container-x grid gap-12 lg:grid-cols-[5fr_7fr]"}>
            <div className={people.length > 2 ? "mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end" : "flex flex-col items-start gap-8"}>
              <SectionHeading eyebrow="Coaches & experts" title={<span id="coaches-title">The people who lead.</span>} intro="Coaches, nutrition experts, wellness professionals and guest speakers." />
              <Button asChild variant="outline"><Link href="/coaches">Meet everyone <ArrowRight /></Link></Button>
            </div>
            <div className={"grid grid-cols-1 gap-4 sm:grid-cols-2 " + (people.length > 2 ? "lg:grid-cols-4" : "")}>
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

      {/* 8. COMMUNITY (appears once photos, stories or quotes are added) */}
      {(community.length > 0 || story || quote) && (
      <section className="border-t hairline bg-surface py-24 md:py-32" aria-labelledby="community-title">
        <div className="container-x">
          <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
            <SectionHeading eyebrow="Community" title={<span id="community-title">Healthier together.</span>} intro="Walks, workouts, seminars and conversations. Everyone is welcome, whatever their starting point." className="md:col-span-8" />
            <div className="flex gap-3 md:col-span-4 md:justify-end">
              <Button asChild><Link href="/community#join">Join our community</Link></Button>
            </div>
          </div>
          {community.length > 0 && <PhotoMosaic images={community} />}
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
                  <footer className="mt-4 text-sm font-semibold">{quote.name}{quote.context && <span className="font-normal text-ink/70"> · {quote.context}</span>}</footer>
                </blockquote>
              )}
            </div>
          )}
        </div>
      </section>

      )}

      {/* 9. PARTNERS (hidden when there are none) */}
      {partners.length > 0 && (
        <section className="py-24 md:py-32" aria-labelledby="partners-title">
          <div className="container-x grid gap-12 lg:grid-cols-[5fr_7fr]">
            <div className="flex flex-col items-start gap-8">
              <SectionHeading eyebrow="Partners & collaborations" title={<span id="partners-title">Who we work with</span>} />
              <Button asChild variant="outline"><Link href="/partners">Partners <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {partners.slice(0, 6).map((p, i) => <Reveal key={p.id} delay={i * 0.05}><PartnerCard partner={p} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* 10. QUESTIONS */}
      <section className="border-t hairline py-24 md:py-32" aria-labelledby="faq-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 id="faq-title" className="section-title display">Good to know</h2>
            <p className="mt-6 max-w-sm text-lg text-ink/75">
              Something else on your mind? Write to{" "}
              <a href={`mailto:${settings.contact_email}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 [overflow-wrap:anywhere]">{settings.contact_email}</a>
            </p>
          </Reveal>
          <div className="border-t-2 border-ink lg:col-span-7">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-b hairline [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold md:text-xl">
                  {f.q}
                  <Plus className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
                </summary>
                <p className="max-w-2xl pb-7 text-lg text-ink/80">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 11. FINAL CTA */}
      <section className="relative overflow-hidden bg-primary text-on-primary" aria-labelledby="cta-title">
        <FfpMark dark="#525302" lime="#777905" className="absolute -right-[10%] -top-[12%] h-[150%] w-auto max-w-none" />
        <div className="container-x relative py-24 md:py-36">
          <h2 id="cta-title" className="display max-w-4xl text-[clamp(2.6rem,6.4vw,5.6rem)]">{org.finalCtaHeadline}</h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-accent text-ink hover:bg-paper">
              <Link href="/community#join">Join the community <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-on-primary/60 text-on-primary hover:border-on-primary hover:bg-on-primary hover:text-primary">
              <Link href="/volunteer">Volunteer</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
