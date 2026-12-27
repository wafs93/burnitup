"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { FfpMark } from "@/components/brand/ffp-mark";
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

export function FfpHero({ headline, text, image, next }: { headline: string; text: string; image?: string; next: HeroEvent }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  const ease = [0.16, 1, 0.3, 1] as const;

  const idx = headline.indexOf(".");
  const lines = idx > 0 && idx < headline.length - 1 ? [headline.slice(0, idx + 1), headline.slice(idx + 1).trim()] : [headline];

  return (
    <section ref={ref} className="relative overflow-hidden bg-accent pt-[7.5rem] text-ink md:pt-[8.5rem]" aria-label="Introduction">
      {image ? (
        <motion.div style={{ y }} className="absolute inset-y-0 right-0 hidden w-[46%] lg:block">
          <Image src={image} alt="People taking part in a Fit For Purpose session" fill priority sizes="46vw" className="object-cover" />
        </motion.div>
      ) : (
        <motion.div aria-hidden style={{ y }} className="pointer-events-none absolute inset-0">
          <FfpMark
            dark="#626303"
            lime="#fdfef1"
            className="animate-run-in absolute right-[-3%] top-[5.75rem] h-[17.5rem] w-auto sm:right-[2%] lg:right-[2%] lg:top-[14%] lg:h-[84%]"
          />
        </motion.div>
      )}
      <div className="container-x relative flex min-h-[calc(100svh-3rem)] flex-col justify-end pb-12 pt-[16.5rem] md:pb-16 lg:min-h-[42rem] lg:justify-center lg:pt-10">
        <h1 className="display max-w-[11ch] text-[clamp(2.9rem,5.9vw,6.2rem)]">
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.12em]">
              <motion.span
                className="block"
                initial={{ y: "115%" }}
                animate={{ y: 0 }}
                transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : 0.1 + i * 0.12, ease }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-xl text-lg font-medium leading-relaxed md:text-xl">{text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="light">
            <Link href="/community#join">
              Join the community <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-ink/60">
            <Link href="/burnitup">See BURN IT UP!</Link>
          </Button>
        </div>

        {next && (
          <Link href={`/events/${next.slug}`} className="group mt-10 block max-w-md bg-paper p-5 md:p-6">
            <div className="flex items-center justify-between gap-4 text-sm font-semibold">
              <span className="text-primary">Next event</span>
              <span>{next.dateLabel}</span>
            </div>
            <p className="display mt-2 text-2xl transition-colors group-hover:text-primary md:text-3xl">{next.title}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink/75">
              <MapPin className="size-4 shrink-0 text-primary" />
              {next.place} · {next.timeLabel}
            </p>
            <Countdown to={next.startsAt} endsAt={next.endsAt} status={next.status} compact className="mt-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
