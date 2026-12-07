import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Marquee, PageHero, SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { JoinForm } from "@/components/forms/join-form";
import { INTERESTS } from "@/lib/constants";
import { GalleryGrid, PhotoMosaic, Testimonials } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { getEvents, getGallery, getProgrammes, getStories, getTestimonials, type OwnerFilter } from "@/lib/data";
import { cn, paragraphs, youtubeEmbed } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Community",
  description: "Healthier together. Join the Fit For Purpose community: events, walks, workouts, seminars, member stories and photo highlights from every programme.",
  alternates: { canonical: "/community" },
};

const ACTIVITIES = [
  { title: "Community fitness", text: "BURN IT UP! workouts, community walks, outdoor fitness and group cardio, open to every level." },
  { title: "Special editions", text: "Themed events that turn a workout into an occasion, like the BURN IT UP! Christmas Edition." },
  { title: "Talks and learning", text: "Seminars and expert talks on training, nutrition and wellness." },
  { title: "Partner experiences", text: "Activities with organisations and venues that back healthier communities." },
];

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ interest?: string; programme?: string }> }) {
  const { interest, programme: programmeSlug } = await searchParams;
  const programmes = await getProgrammes();
  const selected = programmes.find((p) => p.slug === programmeSlug);
  const owner: OwnerFilter = programmeSlug === "fit-for-purpose" ? "parent" : selected?.id;
  const [gallery, stories, testimonials, past] = await Promise.all([getGallery("community", undefined, owner), getStories(owner), getTestimonials(owner), getEvents("past")]);
  const filters = [{ slug: undefined as string | undefined, name: "Everyone" }, { slug: "fit-for-purpose", name: "Fit For Purpose" }, ...programmes.map((p) => ({ slug: p.slug, name: p.name }))];
  const defaultInterest = interest && INTERESTS.includes(interest) ? interest : undefined;
  const mosaicImages = gallery.slice(0, 5);
  const moreImages = gallery.slice(5);

  return (
    <>
      <PageHero
        eyebrow="The community"
        title={<>Healthier <span className="text-primary">together.</span></>}
        intro="People who show up for each other: on walks, at workouts, in seminars and at every event. Whatever your starting point, there is a place for you here."
      >
        <Button asChild size="lg"><a href="#join">Join our community <ArrowRight /></a></Button>
      </PageHero>

      <nav aria-label="Filter community content by programme" className="border-b hairline bg-surface">
        <div className="container-x flex items-center gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
          <span className="eyebrow mr-2 shrink-0 text-[0.62rem] text-ink/50">Show</span>
          {filters.map((f) => {
            const active = (f.slug ?? "") === (programmeSlug && (selected || programmeSlug === "fit-for-purpose") ? programmeSlug : "");
            return (
              <Link
                key={f.name}
                href={f.slug ? `/community?programme=${f.slug}` : "/community"}
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap border px-3.5 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors",
                  active ? "border-primary bg-primary text-on-primary" : "hairline text-ink/70 hover:border-ink/40 hover:text-ink"
                )}
              >
                {f.name}
              </Link>
            );
          })}
        </div>
      </nav>

      <section className="py-20 md:py-28">
        <div className="container-x">
          <PhotoMosaic images={mosaicImages} words={["TOGETHER", "WELLNESS", "COMMUNITY", "MOVEMENT", "HEALTH"]} />
        </div>
      </section>

      <Marquee items={["HEALTHIER PEOPLE", "STRONGER COMMUNITIES", "MOVE TOGETHER", "LEARN TOGETHER"]} />

      <section className="py-20 md:py-28" aria-labelledby="activities-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Community activities" title={<span id="activities-title">What we get up to</span>} />
          </div>
          <ol className="grid gap-px bg-ink/10 sm:grid-cols-2 lg:col-span-7">
            {ACTIVITIES.map((a, i) => (
              <Reveal as="li" key={a.title} delay={i * 0.06} className="bg-paper p-7">
                <span className="eyebrow text-primary">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl">{a.title}</h3>
                <p className="mt-3 text-sm text-ink/60">{a.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {stories.length > 0 && (
        <section id="stories" className="scroll-mt-28 border-t hairline bg-surface py-20 md:py-28" aria-labelledby="stories-title">
          <div className="container-x">
            <SectionHeading eyebrow="Community stories" title={<span id="stories-title">Stories from the community</span>} className="mb-12" />
            <div className="grid gap-10 md:grid-cols-2">
              {stories.map((s, i) => {
                const video = youtubeEmbed(s.video_url);
                return (
                  <Reveal as="article" key={s.id} delay={(i % 2) * 0.06}>
                    <div className="relative aspect-video overflow-hidden">
                      {video ? (
                        <iframe src={video} title={s.title} className="absolute inset-0 size-full" loading="lazy" allowFullScreen />
                      ) : (
                        <Media src={s.image} alt={s.title} word="STORY" variant={i} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0" />
                      )}
                    </div>
                    <h3 className="display mt-6 text-4xl">{s.title}</h3>
                    <div className="mt-3 space-y-3 text-ink/65">{paragraphs(s.body).map((p, j) => <p key={j}>{p}</p>)}</div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="border-t hairline py-20 md:py-28" aria-labelledby="experiences-title">
        <div className="container-x">
          <SectionHeading eyebrow="Member experiences" title={<span id="experiences-title">In their words</span>} className="mb-12" />
          <Testimonials items={testimonials} />
        </div>
      </section>

      {(moreImages.length > 0 || past.length > 0) && (
        <section className="border-t hairline py-20 md:py-28">
          <div className="container-x">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading eyebrow="Photo and video highlights" title="The gallery" />
              {past.length > 0 && <Button asChild variant="outline"><Link href="/events#archive">Past events <ArrowRight /></Link></Button>}
            </div>
            {moreImages.length > 0 && <GalleryGrid images={moreImages} />}
          </div>
        </section>
      )}

      <section id="join" className="scroll-mt-20 border-t hairline bg-surface py-20 md:py-28" aria-labelledby="join-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Membership"
              title={<span id="join-title">Become part of the community</span>}
              intro="Free to join. Tell us a little about you and we'll keep you in the loop on events, programmes and everything the community gets up to."
            />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <JoinForm defaultInterest={defaultInterest} />
          </div>
        </div>
      </section>
    </>
  );
}
