import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHero, SectionHeading } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { PartnerCard } from "@/components/site/cards";
import { ContactForm } from "@/components/forms/contact-form";
import { Button } from "@/components/ui/button";
import { getPartners } from "@/lib/data";
import type { Partner } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Partners & Collaborations",
  description:
    "Organisations, venues and wellness professionals that work with Fit For Purpose Wellness Initiative and its programmes. Partnership, sponsorship and collaboration enquiries welcome.",
  alternates: { canonical: "/partners" },
};

const GROUPS: { key: Partner["tier"]; title: string; intro: string }[] = [
  { key: "sponsor", title: "Sponsors", intro: "Organisations supporting our programmes." },
  { key: "partner", title: "Partners", intro: "Organisations we work with across events and programmes." },
  { key: "corporate_partner", title: "Corporate partners", intro: "Organisations working with us on workplace wellness." },
  { key: "community_partner", title: "Community partners", intro: "Local organisations and groups we work with in the community." },
  { key: "wellness_collaboration", title: "Wellness collaborations", intro: "Health and wellness professionals and organisations we collaborate with." },
  { key: "event_partner", title: "Event partners", intro: "Organisations that have presented or hosted a specific event. Each is listed with its event." },
];

const WHY = [
  { title: "Real community", text: "Be part of events where people come together to move, learn and look after their health." },
  { title: "Live experiences", text: "Collaborate on community workouts, walks, seminars and special-edition events." },
  { title: "Shared purpose", text: "Work alongside a not-for-profit focused on healthier people and stronger communities." },
];

export default async function PartnersPage() {
  const partners = await getPartners();

  return (
    <>
      <PageHero
        eyebrow="Partners & collaborations"
        title={<>Build healthier communities with us.</>}
        intro="We work with organisations, venues and wellness professionals who share our purpose. Partnerships are listed here once they are confirmed."
      >
        <Button asChild size="lg"><a href="#enquire">Partnership enquiry <ArrowRight /></a></Button>
        <Button asChild size="lg" variant="outline"><Link href="/corporate-wellness">Corporate wellness</Link></Button>
      </PageHero>

      {partners.length === 0 ? (
        <section className="py-20"><div className="container-x"><EmptyState title="Partners announced soon" /></div></section>
      ) : (
        GROUPS.map((g) => {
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

      <section className="bg-surface py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Why partner" title="Why partner with us" className="mb-12" />
          <div className="grid gap-px border hairline bg-line md:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06} className="bg-surface p-8">
                <span className="eyebrow text-primary">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl">{w.title}</h3>
                <p className="mt-3 text-ink/65">{w.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-28 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Partner with us" title="Let's work together" intro="Sponsorship, venue partnership, community collaboration or event partnership. Tell us what you have in mind." />
            <p className="mt-8 text-sm text-ink/65">
              Planning wellness for your staff?{" "}
              <Link href="/corporate-wellness#enquire" className="text-ink underline decoration-primary underline-offset-4 hover:text-primary">Use the corporate wellness form</Link>.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm defaultType="partnership" />
          </div>
        </div>
      </section>
    </>
  );
}
