"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { CalmArt } from "@/components/brand/media";
import { Button } from "@/components/ui/button";
import type { EventStatus } from "@/lib/types";
import { Countdown } from "./countdown";

export type HeroEvent = {
  slug: string;
  title: string;
  programme: string | null;
  dateLabel: string;
  timeLabel: string;
  place: string;
  startsAt: string;
  endsAt: string | null;
  status: EventStatus;
} | null;

export function FfpHero({ eyebrow, headline, text, image, next }: { eyebrow: string; headline: string; text: string; image?: string; next: HeroEvent }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  const ease = [0.16, 1, 0.3, 1] as const;

  const idx = headline.indexOf(".");
  const lines = idx > 0 && idx < headline.length - 1 ? [headline.slice(0, idx + 1), headline.slice(idx + 1).trim()] : [headline];

  return (
    <section ref={ref} className="relative overflow-hidden pt-28 md:pt-36" aria-label="Introduction">
      <div className="container-x grid gap-10 pb-14 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-20">
        <div className="relative z-10 lg:col-span-7">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="mb-7 flex items-center gap-3"
          >
            <span className="h-px w-10 bg-primary" />
            <span className="eyebrow text-ink/70">{eyebrow}</span>
          </motion.div>

          <h1 className="display text-[clamp(2.9rem,7.2vw,6.6rem)]">
            {lines.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className={i === 1 ? "block text-primary" : "block"}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.12 + i * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45, ease }}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink/75 md:text-xl">{text}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/initiatives">
                  Explore our initiatives <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/events">Upcoming events</Link>
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="relative lg:col-span-5"
          initial={reduce ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease }}
        >
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/11] lg:aspect-[4/5]">
            <motion.div style={{ y }} className="absolute -inset-y-[8%] inset-x-0">
              {image ? (
                <Image src={image} alt="People taking part in a Fit For Purpose wellness session" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              ) : (
                <CalmArt word="Wellness" variant={1} quiet className="block" />
              )}
            </motion.div>
          </div>

          {next && (
            <motion.div
              className="relative -mt-24 ml-4 mr-4 sm:ml-auto sm:mr-6 sm:max-w-sm lg:-ml-16 lg:mr-0"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.65, ease }}
            >
              <Link href={`/events/${next.slug}`} className="group block border hairline bg-paper/95 p-5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)] backdrop-blur transition-colors hover:border-primary md:p-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="eyebrow text-primary">Next event</span>
                  <span className="eyebrow text-ink/55">{next.dateLabel}</span>
                </div>
                {next.programme && <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">{next.programme}</p>}
                <p className="display mt-1 text-2xl transition-colors group-hover:text-primary md:text-3xl">{next.title}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink/70">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  {next.place} · {next.timeLabel}
                </p>
                <Countdown to={next.startsAt} endsAt={next.endsAt} status={next.status} compact className="mt-4" />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
