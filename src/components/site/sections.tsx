import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import { BrandArt, Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { SectionHeading } from "@/components/brand/bits";
import { InstagramIcon } from "@/components/brand/social-icons";
import { TestimonialForm } from "@/components/forms/testimonial-form";
import { Button } from "@/components/ui/button";
import type { GalleryImage, Partner, PartnerWithEvents, Settings, Testimonial } from "@/lib/types";
import { cn } from "@/lib/utils";

/* Editorial photo mosaic. Falls back to branded slots until photos are uploaded. */
export function PhotoMosaic({ images, words = ["TOGETHER", "ENERGY", "COMMUNITY", "SWEAT", "MOVEMENT"] }: { images: GalleryImage[]; words?: string[] }) {
  const slots = images.length ? images.slice(0, 5) : words.map((w, i) => ({ id: `s${i}`, image_url: "", caption: w } as GalleryImage));
  const layout = [
    "col-span-2 row-span-2 md:col-span-3 md:row-span-2",
    "col-span-1 row-span-1 md:col-span-2",
    "col-span-1 row-span-1 md:col-span-1",
    "col-span-1 row-span-1 md:col-span-1",
    "col-span-1 row-span-1 md:col-span-2",
  ];
  return (
    <div className="grid auto-rows-[38vw] grid-cols-2 gap-2 md:auto-rows-[15vw] md:grid-cols-6 md:gap-3">
      {slots.map((img, i) => (
        <Reveal key={img.id} delay={i * 0.06} className={cn("group relative overflow-hidden", layout[i % layout.length])}>
          <Media
            src={img.image_url || null}
            alt={img.caption || "Community photo"}
            word={img.caption || words[i % words.length]}
            variant={i}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="absolute inset-0"
            imgClassName="group-hover:scale-105"
          />
          {img.image_url && img.caption && (
            <p className="absolute bottom-3 left-3 right-3 text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100">{img.caption}</p>
          )}
        </Reveal>
      ))}
    </div>
  );
}

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  return (
    <ul className="columns-2 gap-2 md:columns-3 md:gap-3 lg:columns-4">
      {images.map((img) => (
        <li key={img.id} className="group relative mb-2 break-inside-avoid overflow-hidden md:mb-3">
          <Image
            src={img.image_url}
            alt={img.caption || "Event photo"}
            width={800}
            height={1000}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
          />
          {img.caption && (
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-paper to-transparent p-3 pt-10 text-xs opacity-0 transition-opacity group-hover:opacity-100">{img.caption}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Testimonials({ items, showForm = true, emptyText }: { items: Testimonial[]; showForm?: boolean; emptyText?: string }) {
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        {items.length ? (
          <ul className="grid gap-px bg-ink/10 sm:grid-cols-2">
            {items.slice(0, 6).map((t) => (
              <li key={t.id} className="flex flex-col bg-paper p-7">
                <Quote className="size-7 text-primary" />
                <blockquote className="mt-4 flex-1 text-lg leading-relaxed text-ink/85">{t.quote}</blockquote>
                <footer className="mt-6 flex items-center gap-3">
                  {t.photo && <Image src={t.photo} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />}
                  <div>
                    <p className="font-bold">{t.name}</p>
                    {t.context && <p className="text-xs text-ink/50">{t.context}</p>}
                  </div>
                </footer>
              </li>
            ))}
          </ul>
        ) : (
          <div className="border border-dashed border-ink/15 p-8 md:p-12">
            <Quote className="size-9 text-primary" />
            <p className="display mt-6 text-4xl md:text-5xl">Your story belongs here.</p>
            <p className="mt-4 max-w-md text-ink/60">
              {emptyText ?? "Member experiences appear here once they are shared and approved by the team. Been to one of our sessions? Tell us how it went."}
            </p>
          </div>
        )}
      </div>
      {showForm && (
        <div className="lg:col-span-5">
          <p className="eyebrow mb-6 text-ink/55">Share your experience</p>
          <TestimonialForm />
        </div>
      )}
    </div>
  );
}

export function InstagramSection({ images, settings }: { images: GalleryImage[]; settings: Settings }) {
  const url = settings.instagram_url || "https://www.instagram.com/burnitup_ng/";
  const handle = settings.instagram_handle || "@burnitup_ng";
  const tiles: Pick<GalleryImage, "id" | "image_url" | "caption" | "link_url">[] = images.length
    ? images.slice(0, 6)
    : Array.from({ length: 6 }, (_, i) => ({ id: `ig${i}`, image_url: "", caption: null, link_url: null }));
  return (
    <section className="py-24 md:py-32" aria-labelledby="ig-title">
      <div className="container-x">
        <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal>
            <div className="mb-5 flex items-center gap-3">
              <InstagramIcon className="size-4 text-primary" />
              <span className="eyebrow text-ink/60">On the gram</span>
            </div>
            <h2 id="ig-title" className="display text-[clamp(2.6rem,7vw,6rem)]">
              {handle}
            </h2>
          </Reveal>
          <Button asChild size="lg">
            <a href={url} target="_blank" rel="noopener noreferrer">
              Follow us on Instagram <ArrowUpRight />
            </a>
          </Button>
        </div>
        <ul className="grid grid-cols-3 gap-1.5 md:grid-cols-6 md:gap-2">
          {tiles.map((img, i) => (
            <li key={img.id} className="group relative aspect-square overflow-hidden">
              <a href={img.link_url || url} target="_blank" rel="noopener noreferrer" aria-label={img.caption || `Open ${handle} on Instagram`} className="absolute inset-0">
                {img.image_url ? (
                  <Image src={img.image_url} alt={img.caption || "BURN IT UP! on Instagram"} fill sizes="(min-width: 768px) 16vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <BrandArt word={["BURN", "IT", "UP", "GANG", "SWEAT", "OTA"][i]} variant={i} />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-primary/0 transition-colors group-hover:bg-primary/60">
                  <InstagramIcon className="size-7 text-on-primary opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PartnerStrip({ partners, title = "Partners" }: { partners: (Partner | PartnerWithEvents)[]; title?: string }) {
  if (!partners.length) return null;
  return (
    <div className="border-y hairline">
      <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:gap-12">
        <p className="eyebrow shrink-0 text-ink/50">{title}</p>
        <ul className="flex flex-wrap items-center gap-x-12 gap-y-6">
          {partners.map((p) => (
            <li key={p.id}>
              <Link href="/partners" className="block opacity-80 transition-opacity hover:opacity-100">
                {p.logo ? (
                  <Image src={p.logo} alt={p.name} width={160} height={56} className="h-10 w-auto object-contain" />
                ) : (
                  <span className="display text-3xl md:text-4xl">{p.name}</span>
                )}
                {p.tier === "event_partner" && "events" in p && p.events[0] && (
                  <span className="mt-1 block text-xs text-ink/55">Event partner, {p.events[0].title}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function JoinCta({ settings }: { settings: Settings }) {
  return (
    <section className="relative overflow-hidden" aria-labelledby="join-title">
      <div className="absolute inset-0">
        <Media src={settings.join_image || null} alt="" word="JOIN" quiet variant={0} className="absolute inset-0" overlay={false} />
        <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/85 to-paper/30" />
      </div>
      <div className="container-x relative py-28 md:py-40">
        <Reveal className="max-w-3xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-primary" />
            <span className="eyebrow text-ink/70">Join the movement</span>
          </div>
          <h2 id="join-title" className="display text-[clamp(2.8rem,8vw,7rem)]">{settings.join_headline}</h2>
          <p className="mt-6 max-w-xl text-lg text-ink/75 md:text-xl">{settings.join_text}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/community#join">Become part of the community <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/burnitup/events">See upcoming events</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export { SectionHeading };
