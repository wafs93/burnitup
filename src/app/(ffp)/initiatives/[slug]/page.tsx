import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EmptyState, PlaceholderTag, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { EventCard, ProgrammeCard } from "@/components/site/cards";
import { GalleryGrid } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { getEvents, getProgrammeBySlug, getProgrammeGallery, getProgrammes, programmeHref } from "@/lib/data";
import { SITE_URL, paragraphs, safeColor } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProgrammeBySlug(slug);
  if (!p) return { title: "Initiative not found" };
  return {
    title: p.name,
    description: p.summary || p.tagline || undefined,
    alternates: { canonical: programmeHref(p) },
    openGraph: { title: p.name, description: p.summary || undefined, images: p.hero_image ? [{ url: p.hero_image }] : undefined },
  };
}

export default async function ProgrammePage({ params }: Props) {
  const { slug } = await params;
  const programme = await getProgrammeBySlug(slug);
  if (!programme) notFound();
  if (programme.has_dedicated_page && programmeHref(programme) !== `/initiatives/${programme.slug}`) permanentRedirect(programmeHref(programme));

  const [upcoming, past, gallery, all] = await Promise.all([
    getEvents("upcoming", { programmeId: programme.id }),
    getEvents("past", { programmeId: programme.id }),
    getProgrammeGallery(programme.id),
    getProgrammes(),
  ]);
  const others = all.filter((p) => p.id !== programme.id).slice(0, 3);
  const accent = safeColor(programme.accent_color);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: programme.name,
    description: programme.summary,
    provider: { "@type": "NGO", name: "Fit For Purpose Wellness Initiative", url: SITE_URL },
    areaServed: "Nigeria",
    url: `${SITE_URL}/initiatives/${programme.slug}`,
  };

  return (
    <div style={accent ? ({ "--brand-primary": accent } as React.CSSProperties) : undefined}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="relative overflow-hidden pt-36 md:pt-44">
        <div className="container-x">
          <Reveal>
            <Link href="/initiatives" className="mb-8 inline-flex items-center gap-2 eyebrow text-ink/60 hover:text-ink">
              <ArrowLeft className="size-3.5" /> Our initiatives
            </Link>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-primary" />
              <span className="eyebrow text-ink/60">A Fit For Purpose initiative</span>
              <PlaceholderTag show={programme.is_placeholder} />
            </div>
            <h1 className="display max-w-5xl text-[clamp(3rem,8vw,7rem)]">{programme.name}</h1>
            {programme.tagline && <p className="mt-6 max-w-2xl text-xl text-primary md:text-2xl">{programme.tagline}</p>}
          </Reveal>
        </div>
        <div className="container-x mt-12 md:mt-16">
          <Reveal delay={0.1} className="relative aspect-[16/9] overflow-hidden md:aspect-[21/9]">
            <Media src={programme.hero_image} alt={programme.name} word={programme.name} variant={programme.sort_order} priority sizes="100vw" className="absolute inset-0" />
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="About the programme" title="What it is" />
          </div>
          <div className="prose-burn text-lg lg:col-span-7 lg:col-start-6">
            {paragraphs(programme.description || programme.summary).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </section>

      <section className="border-t hairline bg-surface py-20 md:py-28" aria-labelledby="events-title">
        <div className="container-x">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="Events" title={<span id="events-title">Upcoming sessions</span>} />
            <Button asChild variant="outline"><Link href={`/events?programme=${programme.slug}`}>All {programme.name} events <ArrowRight /></Link></Button>
          </div>
          {upcoming.length ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((e, i) => <Reveal key={e.id} delay={(i % 3) * 0.06}><EventCard event={e} index={i} /></Reveal>)}
            </div>
          ) : (
            <EmptyState title="No sessions announced yet" text="Join the community and we'll let you know when the next one is scheduled.">
              <Button asChild variant="outline"><Link href="/community#join">Get notified</Link></Button>
            </EmptyState>
          )}
          {past.length > 0 && (
            <p className="mt-8 text-sm text-ink/60">
              {past.length} past {past.length === 1 ? "event" : "events"} in the <Link href={`/events?programme=${programme.slug}#archive`} className="underline decoration-primary underline-offset-4 hover:text-primary">archive</Link>.
            </p>
          )}
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Gallery" title="Moments from the programme" className="mb-12" />
            <GalleryGrid images={gallery} />
          </div>
        </section>
      )}

      <section className="border-t hairline py-20 md:py-28">
        <div className="container-x">
          <Reveal className="relative overflow-hidden border hairline bg-surface p-8 md:p-14">
            <div aria-hidden className="glow-primary pointer-events-none absolute -right-20 -top-20 size-96" />
            <p className="eyebrow relative text-primary">Take part</p>
            <p className="display relative mt-5 max-w-3xl text-[clamp(2rem,4.5vw,3.8rem)]">Be first to hear about the next {programme.name} session.</p>
            <div className="relative mt-10 flex flex-wrap gap-3">
              <Button asChild><Link href="/community#join">Join our community <ArrowRight /></Link></Button>
              <Button asChild variant="outline"><Link href="/contact">Ask a question</Link></Button>
            </div>
          </Reveal>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t hairline bg-surface py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="More initiatives" title="Explore other programmes" className="mb-12" />
            <div className="grid gap-4 md:grid-cols-3">
              {others.map((p, i) => <ProgrammeCard key={p.id} programme={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
