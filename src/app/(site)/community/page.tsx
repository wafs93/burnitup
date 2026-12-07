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
import { getEvents, getGallery, getStories, getTestimonials } from "@/lib/data";
import { paragraphs, youtubeEmbed } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Community",
  description: "Stronger together. Join the BURN IT UP! fitness community: events, group workouts, member stories and photo highlights.",
  alternates: { canonical: "/community" },
};

const ACTIVITIES = [
  { title: "Community burns", text: "Organised group workouts where everyone trains together, whatever their level." },
  { title: "Special editions", text: "Themed events that turn a workout into an occasion, like the Christmas Edition." },
  { title: "Talks and learning", text: "Sessions with coaches and experts on training, nutrition and wellness." },
  { title: "Partner experiences", text: "Activities with brands and venues that back healthier communities." },
];

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest } = await searchParams;
  const [gallery, stories, testimonials, past] = await Promise.all([getGallery("community"), getStories(), getTestimonials(), getEvents("past")]);
  const defaultInterest = interest && INTERESTS.includes(interest) ? interest : undefined;
  const mosaicImages = gallery.slice(0, 5);
  const moreImages = gallery.slice(5);

  return (
    <>
      <PageHero
        eyebrow="The community"
        title={<>Stronger <span className="text-fire">together.</span></>}
        intro="This isn't a gym membership. It's a crew. People who show up for each other, sweat together and leave every session a little stronger than they came."
      >
        <Button asChild size="lg"><a href="#join">Join the movement <ArrowRight /></a></Button>
      </PageHero>

      <section className="py-20 md:py-28">
        <div className="container-x">
          <PhotoMosaic images={mosaicImages} words={["STRONGER", "TOGETHER", "THE GANG", "SWEAT", "ENERGY"]} />
        </div>
      </section>

      <Marquee items={["YOUR PEOPLE", "YOUR ENERGY", "YOUR MOVEMENT", "STRONGER TOGETHER"]} />

      <section className="py-20 md:py-28" aria-labelledby="activities-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Community activities" title={<span id="activities-title">What we get up to</span>} />
          </div>
          <ol className="grid gap-px bg-white/10 sm:grid-cols-2 lg:col-span-7">
            {ACTIVITIES.map((a, i) => (
              <Reveal as="li" key={a.title} delay={i * 0.06} className="bg-ink p-7">
                <span className="eyebrow text-fire">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl">{a.title}</h3>
                <p className="mt-3 text-sm text-bone/60">{a.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {stories.length > 0 && (
        <section className="border-t hairline bg-coal py-20 md:py-28" aria-labelledby="stories-title">
          <div className="container-x">
            <SectionHeading eyebrow="Community stories" title={<span id="stories-title">From the crew</span>} className="mb-12" />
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
                    <div className="mt-3 space-y-3 text-bone/65">{paragraphs(s.body).map((p, j) => <p key={j}>{p}</p>)}</div>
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
              {past.length > 0 && <Button asChild variant="outline"><Link href="/events#archive">Event archive <ArrowRight /></Link></Button>}
            </div>
            {moreImages.length > 0 && <GalleryGrid images={moreImages} />}
          </div>
        </section>
      )}

      <section id="join" className="scroll-mt-20 border-t hairline bg-coal py-20 md:py-28" aria-labelledby="join-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Membership"
              title={<span id="join-title">Become part of the community</span>}
              intro="Free to join. Tell us a little about you and we'll keep you in the loop on events, workouts and everything the movement gets up to."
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
