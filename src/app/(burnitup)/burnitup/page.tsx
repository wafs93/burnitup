import { isOfficialPhoto, nextBurnDate } from "@/lib/official";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Marquee, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { RegistrationForm } from "@/components/forms/registration-form";
import { CoachCard, EventRowCard } from "@/components/site/cards";
import { Hero } from "@/components/site/hero";
import { GalleryGrid, InstagramSection, JoinCta, PartnerStrip, PhotoMosaic, Testimonials } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import {
  getBurnItUpProgramme,
  getCoaches,
  getEvents,
  getFeaturedEvent,
  getGallery,
  getPartners,
  getProgrammeGallery,
  getSettings,
  getTestimonials,
  getWorkouts,
  orgSettings,
} from "@/lib/data";
import { registrationState } from "@/lib/events";
import { dateParts, formatDate, formatTime } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "BURN IT UP! | More Than Fitness. It's a Movement." },
  description:
    "BURN IT UP! is a Fit For Purpose Wellness Initiative programme: high-energy community workouts and special-edition fitness events. One community. One energy. Endless possibilities.",
  alternates: { canonical: "/burnitup" },
  openGraph: { title: "BURN IT UP! | More Than Fitness. It's a Movement.", url: "/burnitup" },
};

const STEPS = [
  { n: "01", title: "Pick your burn", text: "Choose an upcoming BURN IT UP! event below. Registration is free unless an event says otherwise." },
  { n: "02", title: "Register in a minute", text: "Add your name, email and phone. Your booking reference appears on screen straight away." },
  { n: "03", title: "Show up and sweat", text: "Arrive on time with water and comfortable kit. Every fitness level trains together." },
  { n: "04", title: "Stay in the gang", text: "Join the community to hear about the next burn, workouts and special editions first." },
];

const PILLARS = [
  { n: "01", title: "Connect", text: "Bring fitness enthusiasts together in one place, one session, one energy." },
  { n: "02", title: "Include", text: "Create fitness experiences that welcome every level, from first-timers to athletes." },
  { n: "03", title: "Live well", text: "Promote healthy lifestyles that last beyond the workout." },
  { n: "04", title: "Empower", text: "Back local fitness communities and the coaches who lead them." },
  { n: "05", title: "Make it fun", text: "Keep fitness engaging, social and accessible to all." },
];

const EXPERIENCES = [
  { title: "Events", href: "/burnitup/events", word: "EVENTS", text: "Community burns, special editions and fitness days that bring the gang together.", key: "events" },
  { title: "Workouts", href: "/burnitup/workouts", word: "WORKOUTS", text: "Tabata, dance cardio and high-intensity intervals, for every level.", key: "workouts" },
  { title: "Expert Talks", href: "/coaches", word: "TALKS", text: "Coaches, wellness professionals and guest speakers sharing what they know.", key: "talks" },
  { title: "Nutrition", href: "/nutrition", word: "NUTRITION", text: "Practical food and wellness guidance to fuel the work.", key: "nutrition" },
  { title: "Community", href: "/community", word: "COMMUNITY", text: "Your people, your energy, your movement. This is where it lives.", key: "community" },
];

export default async function BurnItUpPage() {
  const programme = await getBurnItUpProgramme();
  if (!programme) notFound();
  const filter = { programmeId: programme.id };

  const [settings, featured, upcoming, past, coaches, partners, taggedCommunity, legacyCommunity, instagram, testimonials, programmeGallery, formats] = await Promise.all([
    getSettings(),
    getFeaturedEvent(filter),
    getEvents("upcoming", filter),
    getEvents("past", filter),
    getCoaches(),
    getPartners(),
    getGallery("community", undefined, programme.id),
    getGallery("community", undefined, "parent"),
    getGallery("instagram"),
    getTestimonials(),
    getProgrammeGallery(programme.id),
    getWorkouts(),
  ]);
  const org = orgSettings(settings);
  // Photos tagged to BURN IT UP!, or untagged community photos added before the restructure
  const community = taggedCommunity.some((g) => !isOfficialPhoto(g)) ? taggedCommunity : [...legacyCommunity, ...taggedCommunity];
  const burnEventIds = new Set([...upcoming, ...past].map((e) => e.id));
  const burnPartners = partners.filter((p) => p.programme_id === programme.id || p.events.some((e) => burnEventIds.has(e.id)));
  const openEvents = upcoming.filter((e) => registrationState(e, null).open);
  // The community mosaic shows the first five photos, the archive shows the rest
  const mosaicIds = new Set(community.slice(0, 5).map((g) => g.id));
  const pastGallery = [...new Map([...programmeGallery, ...community].filter((g) => g.album !== "instagram" && !mosaicIds.has(g.id)).map((g) => [g.id, g])).values()].slice(0, 12);
  const nextDate = nextBurnDate();

  const featuredHero = featured
    ? {
        slug: featured.slug,
        title: featured.title,
        dateLabel: formatDate(featured.starts_at, { day: "numeric", month: "short", year: "numeric" }),
        timeLabel: featured.time_note || formatTime(featured.starts_at),
        place: [featured.venue, featured.city].filter(Boolean).join(", "),
        startsAt: featured.starts_at,
      }
    : null;

  const eventCoaches = featured?.coaches.length ? featured.coaches : coaches.filter((c) => c.role_type === "coach");
  const people = [...eventCoaches, ...coaches.filter((c) => c.role_type !== "coach")].slice(0, 4);
  const expImage = (key: string) => settings[`experience_${key}_image`] || null;

  return (
    <>
      <Hero
        eyebrow={`A ${org.shortName} event, every month`}
        headline={settings.hero_headline}
        text={settings.hero_text}
        image={settings.hero_image || undefined}
        featured={featuredHero}
      />

      <Marquee items={["BURN IT UP!", "STRONGER TOGETHER", "ONE COMMUNITY", "ONE ENERGY", "EMPOWER", "CONNECT", "ELEVATE"]} />

      {/* 2. INTRODUCING BURN IT UP! */}
      <section id="intro" className="py-24 md:py-36" aria-labelledby="intro-title">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-primary/60" />
                <span className="eyebrow text-ink/70">{settings.hero_eyebrow || "Introducing BURN IT UP!"}</span>
              </div>
              <h2 id="intro-title" className="display text-[clamp(2.8rem,7.5vw,6.5rem)]">
                {settings.intro_headline}
              </h2>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink/70 md:text-xl">{settings.intro_text}</p>
              <p className="mt-6 max-w-2xl text-ink/70">
                BURN IT UP! is the flagship monthly event of <Link href="/" className="text-ink underline decoration-primary underline-offset-4 hover:text-primary">{org.name}</Link>, a registered non-profit.
              </p>
              <Button asChild variant="ghost" className="mt-6 px-0">
                <Link href="/about">About {org.shortName} <ArrowRight /></Link>
              </Button>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1} className="relative aspect-[4/5] overflow-hidden">
              <Media src={settings.intro_image || null} alt="BURN IT UP! community training together" word="TOGETHER" quiet emblem variant={1} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
            </Reveal>
          </div>
        </div>
        <div className="container-x mt-20">
          <h3 className="display text-4xl md:text-5xl">What a session is made of</h3>
          <ul className="mt-8 grid gap-3 md:grid-cols-3">
            {formats.slice(0, 3).map((w, i) => (
              <li key={w.id} className={`${i === 1 ? "bg-primary text-on-primary" : "bg-surface"} flex min-h-64 flex-col justify-between p-8`}>
                <p className="display text-4xl md:text-5xl">{w.title}</p>
                <p className="mt-10 text-lg leading-relaxed">{w.description}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="container-x mt-20">
          <ol className="grid gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-5">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.n} delay={i * 0.06} className="group bg-paper p-7 transition-colors hover:bg-surface">
                <span className="eyebrow text-primary">{p.n}</span>
                <h3 className="display mt-6 text-3xl">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. OUR EXPERIENCES */}
      <section className="border-t hairline bg-surface py-24 md:py-36" aria-labelledby="exp-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Our experiences" title={<span id="exp-title">Five ways to burn</span>} />
          </div>
          <div className="grid gap-3 md:grid-cols-6 md:grid-rows-[repeat(2,minmax(0,22rem))]">
            {EXPERIENCES.map((x, i) => {
              const span = ["md:col-span-4 md:row-span-1", "md:col-span-2 md:row-span-1", "md:col-span-2", "md:col-span-2", "md:col-span-2"][i];
              return (
                <Reveal key={x.key} delay={i * 0.06} className={`group relative min-h-[22rem] overflow-hidden ${span}`}>
                  <Link href={x.href} className="absolute inset-0 z-10" aria-label={`Explore ${x.title}`} />
                  <Media src={expImage(x.key)} alt={x.title} word={x.word} quiet variant={i} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0" imgClassName="group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col p-6 md:p-8">
                    <span className="eyebrow text-primary">0{i + 1}</span>
                    <h3 className="display mt-2 text-5xl md:text-6xl">{x.title}</h3>
                    <p className="mt-3 max-w-sm text-sm text-ink/75">{x.text}</p>
                    <span className="mt-5 inline-flex items-center gap-2 eyebrow text-ink transition-colors group-hover:text-primary">
                      Explore <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS */}
      <section className="py-24 md:py-36" aria-labelledby="events-title">
        <div className="container-x">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Upcoming events" title={<span id="events-title">Next on the calendar</span>} />
            <Button asChild variant="outline"><Link href="/burnitup/events">All BURN IT UP! events <ArrowRight /></Link></Button>
          </div>
          {upcoming.length ? (
            upcoming.slice(0, 3).map((e, i) => <EventRowCard key={e.id} event={e} index={i} showProgramme={false} />)
          ) : (
            <div className="flex flex-col gap-8 border-t hairline pt-10 md:flex-row md:items-center md:justify-between">
              <p className="max-w-xl text-xl leading-relaxed text-ink/80">{nextDate ? <>The next BURN IT UP! is on <strong className="text-ink">{nextDate}</strong>. Join the community and we&apos;ll send you the details first.</> : <>BURN IT UP! happens every month. The next date is announced here and on Instagram. Join the community and we&apos;ll tell you first.</>}</p>
              <Button asChild size="lg" className="shrink-0"><Link href="/community#join">{nextDate ? "Keep me posted" : "Tell me the next date"} <ArrowRight /></Link></Button>
            </div>
          )}
        </div>
      </section>

      {/* REGISTRATION + HOW TO TAKE PART */}
      {openEvents.length > 0 && (
      <section id="register" className="scroll-mt-28 border-y hairline bg-surface py-24 md:py-32" aria-labelledby="register-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Take part" title={<span id="register-title">Lock in your spot</span>} intro="Free to register. Pick your burn, add your details and you're in." />
            <ol className="mt-10 space-y-6">
              {STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-3">
                  <span className="eyebrow pt-1 text-primary">{s.n}</span>
                  <div>
                    <p className="display text-2xl">{s.title}</p>
                    <p className="mt-1 text-sm text-ink/75">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <RegistrationForm
              events={openEvents.map((e) => ({ id: e.id, slug: e.slug, title: e.title, dateLabel: formatDate(e.starts_at, { day: "numeric", month: "short", year: "numeric" }) }))}
            />
          </div>
        </div>
      </section>
      )}

      <PartnerStrip partners={burnPartners} title="Presented with" />

      {/* PAST EVENTS */}
      {(past.length > 0 || pastGallery.length > 0) && (
        <section className="py-24 md:py-32" aria-labelledby="past-title">
          <div className="container-x">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Past burns" title={<span id="past-title">From the archive</span>} />
              <Button asChild variant="outline"><Link href="/burnitup/events#archive">Event archive <ArrowRight /></Link></Button>
            </div>
            {past.length > 0 && (
              <ul className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {past.slice(0, 3).map((e, i) => {
                  const d = dateParts(e.starts_at);
                  return (
                    <li key={e.id}>
                      <Link href={`/events/${e.slug}`} className="group block">
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <Media src={e.cover_image} alt={e.title} word={e.title.replace("BURN IT UP!", "").trim()} variant={i} sizes="(min-width: 1024px) 33vw, 50vw" className="absolute inset-0" imgClassName="grayscale transition-all group-hover:scale-105 group-hover:grayscale-0" />
                          <span className="absolute left-4 top-4 bg-paper/80 px-2 py-1 eyebrow text-[0.6rem] backdrop-blur">{d.day} {d.month} {d.year}</span>
                        </div>
                        <h3 className="display mt-4 text-3xl transition-colors group-hover:text-primary">{e.title}</h3>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {pastGallery.length > 0 && <GalleryGrid images={pastGallery} />}
          </div>
        </section>
      )}

      {/* 5. THE COMMUNITY */}
      <section className="py-24 md:py-36" aria-labelledby="community-title">
        <div className="container-x">
          <div className="mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
            <SectionHeading eyebrow="The community" title={<span id="community-title">{settings.community_headline}</span>} className="lg:col-span-8" />
            <div className="lg:col-span-4 lg:text-right">
              <Button asChild variant="outline"><Link href="/community">Inside the community <ArrowRight /></Link></Button>
            </div>
          </div>
          {community.length > 0 && <PhotoMosaic images={community} />}
          <div className={community.length ? "mt-24" : ""}>
            <Testimonials items={testimonials} emptyText="Member experiences appear here once they are shared and approved by the team. Been to a BURN IT UP! session? Tell us how it went." />
          </div>
        </div>
      </section>

      {/* 6. EXPERTS & TALKS / COACHES */}
      <section className="border-t hairline bg-surface py-24 md:py-36" aria-labelledby="coaches-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
             
              eyebrow="Experts & talks"
              title={<span id="coaches-title">Meet our coaches</span>}
              intro="The coaches, wellness professionals and guest speakers who lead the movement."
            />
            <Button asChild variant="outline"><Link href="/coaches">Coaches & experts <ArrowRight /></Link></Button>
          </div>
          <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${people.length > 2 ? "lg:grid-cols-4" : "max-w-4xl"}`}>
            {people.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.06}>
                <CoachCard coach={c} index={i} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. JOIN */}
      <JoinCta settings={settings} />

      {/* 8. INSTAGRAM */}
      <InstagramSection images={instagram} settings={settings} />
    </>
  );
}
