import type { Metadata } from "next";
import { EmptyState, PageHero, SectionHeading } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { PartnerCard } from "@/components/site/cards";
import { ContactForm } from "@/components/forms/contact-form";
import { Button } from "@/components/ui/button";
import { getPartners } from "@/lib/data";
import type { Partner } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Partners & Sponsors",
  description: "Brands, venues and organisations that partner with BURN IT UP! to grow fitness communities in Nigeria. Sponsorship and collaboration enquiries welcome.",
  alternates: { canonical: "/partners" },
};

const WHY = [
  { title: "Real people, real energy", text: "Your brand in the middle of an engaged fitness community, not on a banner nobody reads." },
  { title: "Live experiences", text: "Activations at community workouts and special edition events." },
  { title: "Shared purpose", text: "Be associated with healthier, stronger, more connected communities." },
];

export default async function PartnersPage() {
  const partners = await getPartners();
  const groups: { key: Partner["tier"]; title: string; intro: string }[] = [
    { key: "sponsor", title: "Sponsors", intro: "Organisations backing the movement." },
    { key: "partner", title: "Partners", intro: "Organisations we work with across events and programmes." },
    { key: "event_partner", title: "Event partners", intro: "Organisations that have presented or hosted BURN IT UP! events." },
  ];

  return (
    <>
      <PageHero
        eyebrow="Partners & sponsors"
        title={<>Build the <span className="text-fire">movement</span> with us.</>}
        intro="BURN IT UP! works with brands, venues and organisations that believe in healthier, more connected communities."
      >
        <Button asChild size="lg"><a href="#enquire">Partnership enquiry</a></Button>
      </PageHero>

      {partners.length === 0 ? (
        <section className="py-20"><div className="container-x"><EmptyState title="Partners announced soon" /></div></section>
      ) : (
        groups.map((g) => {
          const list = partners.filter((p) => p.tier === g.key);
          if (!list.length) return null;
          return (
            <section key={g.key} className="border-b hairline py-20 md:py-24">
              <div className="container-x">
                <SectionHeading eyebrow={g.title} title={g.title} intro={g.intro} className="mb-12" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p, i) => <Reveal key={p.id} delay={i * 0.06}><PartnerCard partner={p} /></Reveal>)}
                </div>
              </div>
            </section>
          );
        })
      )}

      <section className="bg-coal py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Why partner" title="Why partner with BURN IT UP!" className="mb-12" />
          <div className="grid gap-px bg-white/10 md:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06} className="bg-coal p-8">
                <span className="eyebrow text-fire">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl">{w.title}</h3>
                <p className="mt-3 text-bone/60">{w.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-20 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Corporate collaboration" title="Let's work together" intro="Sponsorship, venue partnership, brand activation or event collaboration. Tell us what you have in mind." />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm defaultType="partnership" />
          </div>
        </div>
      </section>
    </>
  );
}
