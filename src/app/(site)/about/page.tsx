import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { JoinCta } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description: "BURN IT UP! is a fitness platform building a fitness community. We empower, connect and elevate local fitness communities wherever we go.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { word: "Empower", text: "We give people the push, the coaching and the confidence to show up for themselves, whatever their starting point." },
  { word: "Connect", text: "Fitness is better together. We bring strangers into the same session and send them home as a crew." },
  { word: "Elevate", text: "We lift local fitness communities, their coaches and their partners, and help them grow wherever we go." },
];

const WHAT_WE_DO = [
  { title: "Fitness events", text: "Organised community workouts and special editions that turn a morning session into an occasion.", href: "/events" },
  { title: "Workouts", text: "Group, strength, cardio, functional and outdoor sessions designed for every level.", href: "/workouts" },
  { title: "Expert knowledge", text: "Coaches, wellness professionals and guest speakers sharing what they know.", href: "/experts" },
  { title: "Nutrition and wellness", text: "Practical guidance that supports the work you put in.", href: "/nutrition" },
  { title: "Partnerships", text: "Working with brands and venues that believe in healthier, stronger communities.", href: "/partners" },
];

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="About BURN IT UP!"
        title={<>We don&apos;t do gyms. <span className="text-fire">We do movements.</span></>}
        intro={settings.brand_description}
      />

      <section className="py-24 md:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center">
          <Reveal className="relative aspect-[4/5] overflow-hidden lg:col-span-5">
            <Media src={settings.about_image || null} alt="BURN IT UP! community" word="THE GANG" variant={2} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHeading eyebrow="Our philosophy" title="More than exercise" />
            <Reveal delay={0.1} className="prose-burn mt-8 text-lg">
              <p>BURN IT UP! is a fitness platform, and more than that, a fitness community. We exist to bring people together through fitness, wellness, community activities, expert knowledge, nutrition and organised fitness events.</p>
              <p>We believe the hardest part of getting fit is doing it alone. So we make it social. We build sessions where beginners and regulars train side by side, where coaches know your name, and where finishing the workout is something you celebrate together.</p>
              <p>Wherever we go, we work with local coaches, venues and partners to grow the fitness community that is already there.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-y hairline bg-coal">
        <div className="container-x grid md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.word} delay={i * 0.08} className={`py-14 md:px-10 md:py-20 ${i ? "border-t hairline md:border-l md:border-t-0" : ""} ${i === 0 ? "md:pl-0" : ""}`}>
              <span className="eyebrow text-fire">0{i + 1}</span>
              <h2 className="display mt-4 text-6xl md:text-7xl">{v.word}</h2>
              <p className="mt-5 max-w-sm text-bone/65">{v.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="What we do" title="Fitness. Community. Experiences." className="mb-14" />
          <ul>
            {WHAT_WE_DO.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 0.04}>
                <Link href={w.href} className="group grid gap-3 border-t hairline py-8 md:grid-cols-12 md:items-center">
                  <span className="eyebrow text-bone/40 md:col-span-1">0{i + 1}</span>
                  <h3 className="display text-4xl transition-colors group-hover:text-fire md:col-span-5 md:text-5xl">{w.title}</h3>
                  <p className="text-bone/60 md:col-span-5">{w.text}</p>
                  <ArrowRight className="hidden size-6 text-bone/40 transition-all group-hover:translate-x-1 group-hover:text-fire md:col-span-1 md:block md:justify-self-end" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <Reveal className="relative overflow-hidden border hairline p-8 md:p-14">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-fire/20 blur-3xl" />
            <p className="eyebrow text-fire">The vision</p>
            <p className="display mt-5 max-w-4xl text-[clamp(2.2rem,5vw,4.5rem)]">
              One movement. More cities. Thousands of people burning it up together.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild><Link href="/partners#enquire">Partner with us <ArrowRight /></Link></Button>
              <Button asChild variant="outline"><Link href="/contact">Bring BURN IT UP! to your city</Link></Button>
            </div>
          </Reveal>
        </div>
      </section>

      <JoinCta settings={settings} />
    </>
  );
}
