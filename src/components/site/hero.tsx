"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, ArrowDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Countdown } from "./countdown";

type Featured = { slug: string; title: string; dateLabel: string; timeLabel: string; place: string; startsAt: string } | null;

export function Hero({
  eyebrow,
  headline,
  text,
  image,
  featured,
}: {
  eyebrow: string;
  headline: string;
  text: string;
  image?: string;
  featured: Featured;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // "MORE THAN FITNESS. IT'S A MOVEMENT." -> two lines split on the first full stop
  const idx = headline.indexOf(".");
  const lines = idx > 0 && idx < headline.length - 1 ? [headline.slice(0, idx + 1), headline.slice(idx + 1).trim()] : [headline];

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-paper" aria-label="Introduction">
      <motion.div style={{ y }} className="absolute inset-0">
        {image ? (
          <>
            <Image src={image} alt="BURN IT UP! community workout" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/55 to-paper/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-paper/80 via-transparent to-transparent" />
          </>
        ) : (
          <div className="grain absolute inset-0">
            <div
              className="animate-drift absolute -inset-[20%]"
              style={{
                background:
                  "radial-gradient(38% 42% at 72% 58%, color-mix(in srgb, var(--brand-primary) calc(55% * var(--glow-strength)), transparent), transparent 70%), radial-gradient(28% 30% at 85% 25%, color-mix(in srgb, var(--brand-accent) calc(25% * var(--glow-strength)), transparent), transparent 70%), radial-gradient(60% 50% at 50% 115%, color-mix(in srgb, var(--brand-deep) calc(75% * var(--glow-strength)), transparent), transparent 70%)",
              }}
            />
            <div className="absolute right-[12%] top-1/2 h-[160%] w-40 -translate-y-1/2 rotate-[22deg] bg-gradient-to-b from-transparent via-primary/40 to-transparent blur-3xl" />
            <p aria-hidden className="display absolute -right-[3vw] bottom-[8vh] select-none text-[34vw] leading-[0.7] text-outline opacity-25 md:text-[26vw]">
              BURN
            </p>
          </div>
        )}
      </motion.div>

      <motion.div style={{ opacity: fade }} className="container-x relative z-10 flex flex-1 flex-col justify-end pb-10 pt-32 md:pb-14">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="mb-6 flex items-center gap-3"
        >
          <span className="h-px w-10 bg-primary" />
          <span className="eyebrow text-ink/75">{eyebrow}</span>
        </motion.div>

        <h1 className="display max-w-[14ch] text-[clamp(3.6rem,13vw,12.5rem)]">
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.04em]">
              <motion.span
                className={i === 1 ? "block text-primary" : "block"}
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <motion.div
            className="lg:col-span-6"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease }}
          >
            <p className="max-w-xl text-lg leading-relaxed text-ink/80 md:text-xl">{text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/community#join">
                  Join the movement <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/burnitup/events">Explore events</Link>
              </Button>
            </div>
          </motion.div>

          {featured && (
            <motion.div
              className="lg:col-span-5 lg:col-start-8"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.7, ease }}
            >
              <Link
                href={`/events/${featured.slug}`}
                className="group block border border-ink/15 bg-paper/60 p-5 backdrop-blur-xl transition-colors hover:border-primary md:p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 eyebrow text-primary">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-primary" />
                    </span>
                    Next burn
                  </span>
                  <span className="eyebrow text-ink/50">{featured.dateLabel}</span>
                </div>
                <p className="display mt-4 text-3xl transition-colors group-hover:text-primary md:text-4xl">{featured.title}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink/65">
                  <MapPin className="size-4 text-primary" />
                  {featured.place} · {featured.timeLabel}
                </p>
                <Countdown to={featured.startsAt} className="mt-5" />
              </Link>
            </motion.div>
          )}
        </div>
      </motion.div>

      <div className="container-x relative z-10 hidden pb-6 md:block">
        <a href="#intro" className="inline-flex items-center gap-2 eyebrow text-ink/45 hover:text-ink">
          <ArrowDown className="size-3.5 animate-bounce" /> Scroll
        </a>
      </div>
    </section>
  );
}
