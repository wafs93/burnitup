import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/brand/bits";
import { FfpMark } from "@/components/brand/ffp-mark";
import { Reveal } from "@/components/brand/reveal";
import { ProgrammeCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getProgrammes, getSettings, orgSettings } from "@/lib/data";
import { FOUNDERS, STORY, VERSE } from "@/lib/official";
import { lines } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "How Fit For Purpose Wellness Initiative began, what we believe, and how we bring faith, fitness and wellness together.",
  alternates: { canonical: "/about" },
};

const ACTIVITIES = [
  { title: "Community fitness events", text: "BURN IT UP!, community walks, outdoor fitness and group cardio sessions that bring people together to move.", href: "/events" },
  { title: "Health and fitness education", text: "Seminars, awareness programmes, expert talks and nutrition education.", href: "/nutrition" },
  { title: "Corporate wellness programmes", text: "Fitness and wellness programmes designed and delivered for organisations and their teams.", href: "/corporate-wellness" },
  { title: "Coaches and experts", text: "Qualified coaches, nutrition experts, wellness professionals and guest speakers.", href: "/coaches" },
];

export default async function AboutPage() {
  const [settings, programmes] = await Promise.all([getSettings(), getProgrammes()]);
  const org = orgSettings(settings);
  const values = lines(org.values);
  const objectives = lines(org.objectives);

  return (
    <>
      <PageHero
        eyebrow={`About ${org.shortName}`}
        title="A body ready for purpose."
        intro={org.overview}
      />

      {/* MISSION + VISION */}
      <section className="py-20 md:py-28" aria-label="Mission and vision">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h2 className="text-lg font-bold text-primary">Our mission</h2>
            <p className="display mt-4 text-[clamp(1.7rem,3.2vw,2.8rem)] [line-height:1.15]">{org.mission}</p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9">
            <h2 className="text-lg font-bold text-primary">Our vision</h2>
            <p className="mt-4 text-xl leading-relaxed">{org.vision}</p>
          </Reveal>
        </div>
      </section>

      {/* THE VERSE */}
      <section className="relative overflow-hidden bg-accent text-ink" aria-label="What we are built on">
        <FfpMark dark="#a3a800" lime="#c4c913" className="absolute -left-[8%] -top-[20%] h-[150%] w-auto max-w-none" />
        <div className="container-x relative grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-8">
            <blockquote>
              <p className="display text-[clamp(2rem,4.8vw,4.2rem)] [line-height:1.06]">&ldquo;{VERSE.text}&rdquo;</p>
              <footer className="mt-6 text-lg font-semibold">{VERSE.ref}</footer>
            </blockquote>
          </Reveal>
          <p className="text-lg font-medium leading-relaxed lg:col-span-4">This is where our name comes from. We see physical health as a vessel for a higher purpose, so we join faith with real, structured exercise.</p>
        </div>
      </section>

      {/* STORY */}
      <section className="py-20 md:py-28" aria-labelledby="story-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="story-title" className="section-title display">How it started</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/80">Fit For Purpose began with two co-founders and one goal: a community where physical health, faith and mental resilience grow together.</p>
            <p className="mt-10 font-bold text-primary">Co-founders</p>
            <ul className="mt-3 space-y-2">
              {FOUNDERS.map((name) => <li key={name} className="display text-2xl">{name}</li>)}
            </ul>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {STORY.map((s) => (
              <li key={s.date} className="relative border-l-2 border-accent pb-12 pl-8 last:pb-0 md:pl-10">
                <span aria-hidden className="absolute -left-[9px] top-1.5 size-4 rounded-full bg-accent" />
                <p className="font-semibold text-primary">{s.date}</p>
                <h3 className="display mt-2 text-3xl md:text-4xl">{s.title}</h3>
                <p className="mt-3 text-lg text-ink/80">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* VALUES + OBJECTIVES */}
      <section className="border-t hairline bg-surface py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="display text-4xl md:text-5xl">What we stand for</h2>
            <ul className="mt-8 border-t-2 border-ink">
              {values.map((v) => <li key={v} className="display border-b hairline py-6 text-3xl text-primary">{v}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="display text-4xl md:text-5xl">What we work towards</h2>
            <ul className="mt-8 border-t-2 border-ink">
              {objectives.map((o) => <li key={o} className="border-b hairline py-6 text-xl">{o}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="border-t hairline py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="What we do" title="Four ways we work" className="mb-14" />
          <ul>
            {ACTIVITIES.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 0.04}>
                <Link href={w.href} className="group grid gap-3 border-t hairline py-8 md:grid-cols-12 md:items-center">
                  <h3 className="display text-3xl transition-colors group-hover:text-primary md:col-span-6 md:text-4xl">{w.title}</h3>
                  <p className="text-ink/75 md:col-span-5">{w.text}</p>
                  <ArrowRight className="hidden size-6 text-ink/40 transition-all group-hover:translate-x-1 group-hover:text-primary md:col-span-1 md:block md:justify-self-end" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* PROGRAMMES */}
      {programmes.length > 0 && (
        <section className="border-t hairline bg-surface py-20 md:py-28">
          <div className="container-x">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Our initiatives" title="Programmes under the initiative" />
              <Button asChild variant="outline"><Link href="/initiatives">All initiatives <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {programmes.slice(0, 3).map((p, i) => <Reveal key={p.id} delay={i * 0.06}><ProgrammeCard programme={p} index={i} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      <section className="py-24 md:py-32">
        <div className="container-x">
          <Reveal className="relative overflow-hidden border hairline bg-surface p-8 md:p-14">
            <div aria-hidden className="glow-primary pointer-events-none absolute -right-20 -top-20 size-96" />
            <p className="eyebrow text-primary">Get involved</p>
            <p className="display relative mt-5 max-w-3xl text-[clamp(2rem,4.5vw,3.8rem)]">Join a session, bring your team, or partner with us.</p>
            <div className="relative mt-10 flex flex-wrap gap-3">
              <Button asChild><Link href="/community#join">Join our community <ArrowRight /></Link></Button>
              <Button asChild variant="outline"><Link href="/partners#enquire">Partner with us</Link></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
