import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
  align = "left",
  className,
  as: Tag = "h2",
}: {
  index?: string;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal className={cn("max-w-4xl", align === "center" && "mx-auto text-center", className)}>
      <div className={cn("mb-5 flex items-center gap-3", align === "center" && "justify-center")}>
        {index && <span className="eyebrow text-primary">{index}</span>}
        <span className="h-px w-8 bg-primary/60" />
        <span className="eyebrow text-ink/70">{eyebrow}</span>
      </div>
      <Tag className="section-title display text-[clamp(2.6rem,7vw,6rem)]">{title}</Tag>
      {intro && <p className={cn("mt-6 max-w-2xl text-lg leading-relaxed text-ink/75", align === "center" && "mx-auto")}>{intro}</p>}
    </Reveal>
  );
}

export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={cn("relative overflow-hidden border-y hairline bg-surface py-5", className)} aria-hidden>
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="display flex items-center gap-10 text-3xl md:text-4xl">
            <span className={i % 2 ? "text-outline" : "text-ink"}>{t}</span>
            <span className="text-primary">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-ink/15 px-6 py-14 text-center">
      <p className="display text-3xl">{title}</p>
      {text && <p className="mx-auto mt-3 max-w-md text-ink/70">{text}</p>}
      {children && <div className="mt-6 flex justify-center gap-3">{children}</div>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="grain relative overflow-hidden border-b hairline pt-36 pb-16 md:pt-48 md:pb-24">
      <div aria-hidden className="glow-primary animate-drift pointer-events-none absolute -right-1/4 -top-1/3 h-[140%] w-[90%] opacity-80" />
      <div className="container-x relative">
        <Reveal>
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-primary" />
            <span className="eyebrow text-ink/70">{eyebrow}</span>
          </div>
          <h1 className="page-title display max-w-6xl text-[clamp(3.2rem,11vw,10rem)]">{title}</h1>
          {intro && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink/75 md:text-xl">{intro}</p>}
          {children && <div className="mt-10 flex flex-wrap gap-3">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: "neutral" | "primary" | "warning" | "muted"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 eyebrow text-[0.6rem]",
        tone === "primary" && "bg-primary text-on-primary",
        tone === "warning" && "bg-accent text-[#1b1c0a]",
        tone === "muted" && "border hairline text-ink/70",
        tone === "neutral" && "bg-ink/10 text-ink",
        className
      )}
    >
      {children}
    </span>
  );
}
