import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero, PlaceholderBlock, SectionHeading, SettingText } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { ProgrammeCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getProgrammes, getSettings, orgSettings } from "@/lib/data";
import { isPlaceholder, lines, placeholderText } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Fit For Purpose Wellness Initiative is a not-for-profit wellness initiative: community fitness events, health and fitness education, corporate wellness programmes, and coaches and experts.",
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
        title={<>A not-for-profit wellness initiative.</>}
        intro={
          org.tagline && !isPlaceholder(org.tagline)
            ? org.tagline
            : `${org.name} brings people together through community fitness, health education, corporate wellness and expert coaching.`
        }
      />

      {/* OVERVIEW */}
      <section className="py-20 md:py-28" aria-labelledby="overview-title">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <Reveal className="relative aspect-[4/5] overflow-hidden lg:col-span-5">
            <Media src={settings.about_image || null} alt={`${org.name} community`} word="WELLNESS" variant={2} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHeading eyebrow="Overview" title={<span id="overview-title">Who we are</span>} />
            <Reveal delay={0.1} className="mt-8 text-lg leading-relaxed text-ink/75">
              <SettingText value={org.overview} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* MISSION + VISION */}
      <section className="border-y hairline bg-surface" aria-label="Mission and vision">
        <div className="container-x grid md:grid-cols-2">
          {[
            { label: "Our mission", value: org.mission },
            { label: "Our vision", value: org.vision },
          ].map((b, i) => (
            <Reveal key={b.label} delay={i * 0.08} className={`py-14 md:py-20 ${i ? "border-t hairline md:border-l md:border-t-0 md:pl-12" : "md:pr-12"}`}>
              <p className="eyebrow text-primary">{b.label}</p>
              <SettingText value={b.value} className="display mt-5 text-[clamp(1.8rem,3.4vw,2.8rem)]" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* VALUES + OBJECTIVES */}
      <section className="py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Values" title="What we stand for" className="mb-10" />
            <ol className="border-t hairline">
              {values.map((v, i) => (
                <li key={i} className="grid grid-cols-[3rem_1fr] gap-4 border-b hairline py-6">
                  <span className="eyebrow pt-2 text-primary">{String(i + 1).padStart(2, "0")}</span>
                  {isPlaceholder(v) ? <PlaceholderBlock text={placeholderText(v)} /> : <p className="display text-3xl">{v}</p>}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHeading eyebrow="Objectives" title="What we work towards" className="mb-10" />
            <ol className="border-t hairline">
              {objectives.map((o, i) => (
                <li key={i} className="grid grid-cols-[3rem_1fr] gap-4 border-b hairline py-6">
                  <span className="eyebrow pt-2 text-primary">{String(i + 1).padStart(2, "0")}</span>
                  {isPlaceholder(o) ? <PlaceholderBlock text={placeholderText(o)} /> : <p className="text-lg text-ink/80">{o}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="border-t hairline bg-surface py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="What we do" title="Four ways we work" className="mb-14" />
          <ul>
            {ACTIVITIES.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 0.04}>
                <Link href={w.href} className="group grid gap-3 border-t hairline py-8 md:grid-cols-12 md:items-center">
                  <span className="eyebrow text-ink/45 md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="display text-3xl transition-colors group-hover:text-primary md:col-span-5 md:text-4xl">{w.title}</h3>
                  <p className="text-ink/65 md:col-span-5">{w.text}</p>
                  <ArrowRight className="hidden size-6 text-ink/40 transition-all group-hover:translate-x-1 group-hover:text-primary md:col-span-1 md:block md:justify-self-end" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* PROGRAMMES */}
      {programmes.length > 0 && (
        <section className="py-20 md:py-28">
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

      <section className="pb-24 md:pb-32">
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
