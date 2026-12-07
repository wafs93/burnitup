import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PlaceholderBlock, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { CorporateForm } from "@/components/forms/corporate-form";
import { ClientCard, ServiceCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getConfirmedClients, getCorporateServices, getSettings, orgSettings } from "@/lib/data";
import { SITE_URL, isPlaceholder, parseFaqs, placeholderText } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Corporate Wellness",
  description:
    "Corporate wellness programmes for organisations in Nigeria: group fitness, employee cardio sessions, workplace wellness activities, organised fitness events and health seminars. Plan a corporate wellness experience.",
  alternates: { canonical: "/corporate-wellness" },
};

/* General, uncited reasons phrased carefully. No statistics. */
const WHY = [
  { title: "Energy at work", text: "Regular movement is widely associated with better energy and mood, which many teams notice in their working day." },
  { title: "Connection", text: "Training together outside the usual meeting room gives colleagues a shared, low-pressure way to connect." },
  { title: "Healthy habits", text: "Practical sessions and expert talks make it easier for employees to build habits they can keep." },
  { title: "A visible commitment", text: "A wellness programme shows staff that their health matters to the organisation." },
];

const STEPS = [
  { title: "Enquiry", text: "Tell us about your organisation, your team and what you want to achieve." },
  { title: "Planning", text: "We agree the format, schedule, location and the coaches or experts involved." },
  { title: "Delivery", text: "Our team runs the sessions, events or seminars for your people." },
  { title: "Follow-up", text: "We review how it went with you and recommend what could come next." },
];

const FORMATS = [
  { title: "One-off event", text: "A single wellness day, team workout or fitness event." },
  { title: "Recurring sessions", text: "Weekly or monthly group fitness or cardio sessions." },
  { title: "Seminar", text: "Talks and workshops on fitness, nutrition and wellbeing." },
  { title: "Challenge", text: "A team-based wellness challenge over a set number of weeks." },
];

export default async function CorporateWellnessPage() {
  const [settings, services, clients] = await Promise.all([getSettings(), getCorporateServices(), getConfirmedClients()]);
  const org = orgSettings(settings);
  const faqs = parseFaqs(org.corporateFaqs);
  const idx = org.corporateHeadline.indexOf(".");
  const headline = idx > 0 && idx < org.corporateHeadline.length - 1 ? [org.corporateHeadline.slice(0, idx + 1), org.corporateHeadline.slice(idx + 1).trim()] : [org.corporateHeadline];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Corporate wellness programmes",
    name: `${org.name} corporate wellness`,
    provider: { "@type": "NGO", name: org.name, url: SITE_URL },
    areaServed: "Nigeria",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Corporate wellness services",
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.description } })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative overflow-hidden pt-36 pb-16 md:pt-48 md:pb-24">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-primary" />
              <span className="eyebrow text-ink/60">Corporate wellness</span>
            </div>
            <h1 className="display text-[clamp(2.8rem,7vw,6.2rem)]">
              {headline.map((l, i) => (
                <span key={i} className={i ? "block text-primary" : "block"}>{l}</span>
              ))}
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/75 md:text-xl">{org.corporateIntro}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#enquire">Plan a corporate wellness experience <ArrowRight /></a></Button>
              <Button asChild size="lg" variant="outline"><a href="#services">Our services</a></Button>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative aspect-[4/5] overflow-hidden lg:col-span-5">
            <Media src={org.corporateHeroImage || null} alt="Colleagues taking part in a group fitness session" word="TEAMS" priority sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" />
          </Reveal>
        </div>
      </section>

      {/* WHY */}
      <section className="border-y hairline bg-surface py-20 md:py-28" aria-labelledby="why-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Why it matters" title={<span id="why-title">Why employee wellness matters</span>} />
          </div>
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:col-span-8">
            {WHY.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 0.05} className="bg-surface p-7">
                <Check className="size-5 text-primary" />
                <h3 className="display mt-4 text-2xl">{w.title}</h3>
                <p className="mt-2 text-ink/70">{w.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-28 py-20 md:py-28" aria-labelledby="services-title">
        <div className="container-x">
          <SectionHeading eyebrow="Services" title={<span id="services-title">What we deliver</span>} intro="Every programme is planned around your organisation, your people and your calendar." className="mb-12" />
          <ul className="grid gap-px border hairline bg-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal as="li" key={s.id} delay={(i % 3) * 0.05}>
                <ServiceCard service={s} index={i} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y hairline bg-surface py-20 md:py-28" aria-labelledby="how-title">
        <div className="container-x">
          <SectionHeading eyebrow="How it works" title={<span id="how-title">From first call to follow-up</span>} className="mb-12" />
          <ol className="grid gap-8 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.06} className="border-t-2 border-primary pt-6">
                <span className="eyebrow text-primary">Step {i + 1}</span>
                <h3 className="display mt-3 text-3xl">{s.title}</h3>
                <p className="mt-2 text-ink/70">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FORMATS */}
      <section className="py-20 md:py-28" aria-labelledby="formats-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Formats" title={<span id="formats-title">Choose a format</span>} />
          </div>
          <ul className="lg:col-span-8">
            {FORMATS.map((f, i) => (
              <li key={f.title} className="grid gap-2 border-t hairline py-6 last:border-b md:grid-cols-12 md:items-baseline">
                <span className="eyebrow text-ink/45 md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display text-3xl md:col-span-5">{f.title}</h3>
                <p className="text-ink/70 md:col-span-6">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CONFIRMED CLIENTS: hidden until real, confirmed records are published */}
      {clients.length > 0 && (
        <section className="border-t hairline bg-surface py-20 md:py-28" aria-labelledby="clients-title">
          <div className="container-x">
            <SectionHeading eyebrow="Organisations we have worked with" title={<span id="clients-title">Our clients</span>} className="mb-12" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {clients.map((c) => <ClientCard key={c.id} client={c} />)}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="border-t hairline py-20 md:py-28" aria-labelledby="faq-title">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="FAQ" title={<span id="faq-title">Questions from HR teams</span>} />
            </div>
            <div className="lg:col-span-8">
              {faqs.map((f, i) => (
                <details key={i} className="group border-t hairline py-6 last:border-b [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold md:text-xl">
                    {isPlaceholder(f.q) ? <span className="text-ink/60">Placeholder question: {placeholderText(f.q)}</span> : f.q}
                    <span className="relative size-4 shrink-0">
                      <span className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-primary" />
                      <span className="absolute left-1/2 h-full w-0.5 -translate-x-1/2 bg-primary transition-transform group-open:rotate-90 group-open:opacity-0" />
                    </span>
                  </summary>
                  <div className="mt-4 max-w-2xl text-ink/70">{isPlaceholder(f.a) ? <PlaceholderBlock text={placeholderText(f.a)} /> : f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ENQUIRY */}
      <section id="enquire" className="scroll-mt-28 border-t hairline bg-surface py-20 md:py-28" aria-labelledby="enquire-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Enquiry"
              title={<span id="enquire-title">Plan a corporate wellness experience</span>}
              intro="Tell us a little about your organisation. We will get back to you to talk through options."
            />
            <p className="mt-8 text-sm text-ink/60">
              Prefer to talk first? <Link href="/contact" className="text-ink underline decoration-primary underline-offset-4 hover:text-primary">Contact us</Link>.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <CorporateForm programmeTypes={services.map((s) => s.title)} />
          </div>
        </div>
      </section>
    </>
  );
}
