import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState, PageHero } from "@/components/brand/bits";
import { Reveal } from "@/components/brand/reveal";
import { ProgrammeCard } from "@/components/site/cards";
import { Button } from "@/components/ui/button";
import { getProgrammes } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Initiatives",
  description: "BURN IT UP!, community walks, health and fitness seminars, group cardio, corporate wellness and nutrition education: the programmes of Fit For Purpose Wellness Initiative.",
  alternates: { canonical: "/initiatives" },
};

export default async function InitiativesPage() {
  const programmes = await getProgrammes();
  const [lead, ...rest] = programmes;

  return (
    <>
      <PageHero
        eyebrow="Our initiatives"
        title={<>Many ways in. One purpose.</>}
        intro="Each programme is a different way to get moving, learn and stay well, together. Find the one that suits you, or try them all."
      >
        <Button asChild size="lg"><Link href="/events">See upcoming events <ArrowRight /></Link></Button>
      </PageHero>

      <section className="py-16 md:py-24">
        <div className="container-x">
          {lead ? (
            <div className="grid gap-4 lg:grid-cols-3">
              <Reveal className="lg:col-span-2 lg:row-span-2">
                <ProgrammeCard programme={lead} index={0} large />
              </Reveal>
              {rest.map((p, i) => (
                <Reveal key={p.id} delay={((i + 1) % 3) * 0.06}>
                  <ProgrammeCard programme={p} index={i + 1} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="Initiatives coming soon" />
          )}
        </div>
      </section>

      <section className="border-t hairline bg-surface py-20">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="display text-[clamp(2rem,4.5vw,3.4rem)]">Bringing a programme to your organisation?</p>
            <p className="mt-3 max-w-xl text-ink/65">We design corporate wellness experiences for teams of every size.</p>
          </div>
          <Button asChild size="lg"><Link href="/corporate-wellness#enquire">Plan a corporate wellness experience <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
