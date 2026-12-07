import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Marquee, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { CoachCard, EventRowCard } from "@/components/site/cards";
import { Hero } from "@/components/site/hero";
import { InstagramSection, JoinCta, PartnerStrip, PhotoMosaic, Testimonials } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { getCoaches, getEvents, getFeaturedEvent, getGallery, getPartners, getSettings, getTestimonials } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/utils";

export const revalidate = 60;

const PILLARS = [
  { n: "01", title: "Connect", text: "Bring fitness enthusiasts together in one place, one session, one energy." },
  { n: "02", title: "Include", text: "Create fitness experiences that welcome every level, from first-timers to athletes." },
  { n: "03", title: "Live well", text: "Promote healthy lifestyles that last beyond the workout." },
  { n: "04", title: "Empower", text: "Back local fitness communities and the coaches who lead them." },
  { n: "05", title: "Make it fun", text: "Keep fitness engaging, social and accessible to all." },
];

const EXPERIENCES = [
  { title: "Events", href: "/events", word: "EVENTS", text: "Community burns, special editions and fitness days that bring the gang together.", key: "events" },
  { title: "Workouts", href: "/workouts", word: "WORKOUTS", text: "Group sessions, strength, cardio and outdoor training for every level.", key: "workouts" },
  { title: "Expert Talks", href: "/experts", word: "TALKS", text: "Coaches, wellness professionals and guest speakers sharing what they know.", key: "talks" },
  { title: "Nutrition", href: "/nutrition", word: "NUTRITION", text: "Practical food and wellness guidance to fuel the work.", key: "nutrition" },
  { title: "Community", href: "/community", word: "COMMUNITY", text: "Your people, your energy, your movement. This is where it lives.", key: "community" },
];

export default async function HomePage() {
  const [settings, featured, upcoming, coaches, partners, community, instagram, testimonials] = await Promise.all([
    getSettings(),
    getFeaturedEvent(),
    getEvents("upcoming"),
    getCoaches(),
    getPartners(),
    getGallery("community"),
    getGallery("instagram"),
    getTestimonials(),
  ]);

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
        eyebrow={settings.hero_eyebrow}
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
                <span className="eyebrow text-fire">02</span>
                <span className="h-px w-8 bg-fire/60" />
                <span className="eyebrow text-bone/60">Introducing BURN IT UP!</span>
              </div>
              <h2 id="intro-title" className="display text-[clamp(2.8rem,7.5vw,6.5rem)]">
                {settings.intro_headline}
              </h2>
              <p className="mt-8 max-w-2xl text-lg leading-relaxed text-bone/70 md:text-xl">{settings.intro_text}</p>
              <Button asChild variant="ghost" className="mt-8 px-0">
                <Link href="/about">Our story <ArrowRight /></Link>
              </Button>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.1} className="relative aspect-[4/5] overflow-hidden">
              <Media src={settings.intro_image || null} alt="BURN IT UP! community training together" word="TOGETHER" variant={1} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
            </Reveal>
          </div>
        </div>
        <div className="container-x mt-20">
          <ol className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
            {PILLARS.map((p, i) => (
              <Reveal as="li" key={p.n} delay={i * 0.06} className="group bg-ink p-7 transition-colors hover:bg-coal">
                <span className="eyebrow text-fire">{p.n}</span>
                <h3 className="display mt-6 text-3xl">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-bone/60">{p.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. OUR EXPERIENCES */}
      <section className="border-t hairline bg-coal py-24 md:py-36" aria-labelledby="exp-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading index="03" eyebrow="Our experiences" title={<span id="exp-title">Five ways to burn</span>} />
          </div>
          <div className="grid gap-3 md:grid-cols-6 md:grid-rows-[repeat(2,minmax(0,22rem))]">
            {EXPERIENCES.map((x, i) => {
              const span = ["md:col-span-4 md:row-span-1", "md:col-span-2 md:row-span-1", "md:col-span-2", "md:col-span-2", "md:col-span-2"][i];
              return (
                <Reveal key={x.key} delay={i * 0.06} className={`group relative min-h-[22rem] overflow-hidden ${span}`}>
                  <Link href={x.href} className="absolute inset-0 z-10" aria-label={`Explore ${x.title}`} />
                  <Media src={expImage(x.key)} alt={x.title} word={x.word} quiet variant={i} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0" imgClassName="group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col p-6 md:p-8">
                    <span className="eyebrow text-fire">0{i + 1}</span>
                    <h3 className="display mt-2 text-5xl md:text-6xl">{x.title}</h3>
                    <p className="mt-3 max-w-sm text-sm text-bone/75">{x.text}</p>
                    <span className="mt-5 inline-flex items-center gap-2 eyebrow text-bone transition-colors group-hover:text-fire">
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
            <SectionHeading index="04" eyebrow="Upcoming events" title={<span id="events-title">Next on the calendar</span>} />
            <Button asChild variant="outline"><Link href="/events">All events <ArrowRight /></Link></Button>
          </div>
          {upcoming.length ? (
            upcoming.slice(0, 3).map((e, i) => <EventRowCard key={e.id} event={e} index={i} />)
          ) : (
            <p className="border-t hairline py-10 text-bone/60">New events are announced on Instagram first. Follow @burnitup_ng and join the newsletter to hear about the next burn.</p>
          )}
        </div>
      </section>

      <PartnerStrip partners={partners} title="Presented with" />

      {/* 5. THE COMMUNITY */}
      <section className="py-24 md:py-36" aria-labelledby="community-title">
        <div className="container-x">
          <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
            <SectionHeading index="05" eyebrow="The community" title={<span id="community-title">{settings.community_headline}</span>} className="md:col-span-8" />
            <div className="md:col-span-4 md:text-right">
              <Button asChild variant="outline"><Link href="/community">Inside the community <ArrowRight /></Link></Button>
            </div>
          </div>
          <PhotoMosaic images={community} />
          <div className="mt-24">
            <Testimonials items={testimonials} />
          </div>
        </div>
      </section>

      {/* 6. EXPERTS & TALKS / COACHES */}
      <section className="border-t hairline bg-coal py-24 md:py-36" aria-labelledby="coaches-title">
        <div className="container-x">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              index="06"
              eyebrow="Experts & talks"
              title={<span id="coaches-title">Meet our coaches</span>}
              intro="The coaches, wellness professionals and guest speakers who lead the movement."
            />
            <Button asChild variant="outline"><Link href="/experts">Experts & talks <ArrowRight /></Link></Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
