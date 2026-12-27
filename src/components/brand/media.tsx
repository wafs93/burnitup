import Image from "next/image";
import { FfpMark } from "@/components/brand/ffp-mark";
import { cn } from "@/lib/utils";

/**
 * Image slot. Shows the uploaded photo when there is one, otherwise a branded
 * panel so layouts never look empty while real photos are added.
 * The panel follows the nearest data-brand: a fiery composition for BURN IT UP!
 * and a calm one for Fit For Purpose (switched in CSS via --art-fire / --art-calm).
 */
export function Media({
  src,
  alt,
  word,
  variant = 0,
  priority,
  sizes = "100vw",
  className,
  imgClassName,
  overlay = true,
  quiet = false,
  emblem = false,
}: {
  src?: string | null;
  alt: string;
  word?: string;
  variant?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  overlay?: boolean;
  /** Hide the outlined word and label, for slots with text laid over them */
  quiet?: boolean;
  /** Show the BURN IT UP! emblem in the fiery panel */
  emblem?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-surface-2", className)}>
      {src ? (
        <>
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className={cn("object-cover transition-transform duration-[1.2s] ease-out-expo", imgClassName)}
          />
          {overlay && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />}
        </>
      ) : (
        <BrandArt word={word ?? alt} variant={variant} quiet={quiet} emblem={emblem} />
      )}
    </div>
  );
}

/** Both panels are rendered; CSS shows the one that matches the theme. */
export function BrandArt({ word, variant = 0, className, quiet = false, emblem = false }: { word: string; variant?: number; className?: string; quiet?: boolean; emblem?: boolean }) {
  return (
    <>
      <FireArt word={word} variant={variant} quiet={quiet} emblem={emblem} className={cn("art-fire", className)} />
      <CalmArt word={word} variant={variant} quiet={quiet} className={cn("art-calm", className)} />
    </>
  );
}

const palettes = [
  { a: "60% 75%", b: "15% 20%", angle: -12 },
  { a: "25% 70%", b: "85% 15%", angle: 8 },
  { a: "80% 40%", b: "20% 85%", angle: -4 },
  { a: "45% 90%", b: "70% 10%", angle: 14 },
  { a: "10% 50%", b: "90% 60%", angle: -18 },
];

function wordStyle(word: string) {
  const words = word.split(" ").filter(Boolean).slice(0, 2);
  const longest = Math.max(4, ...words.map((w) => w.length));
  return { words, fontSize: `min(9rem, ${(88 / (longest * 0.5)).toFixed(1)}cqw)` };
}

export function FireArt({ word, variant = 0, className, quiet = false, emblem = false }: { word: string; variant?: number; className?: string; quiet?: boolean; emblem?: boolean }) {
  const p = palettes[Math.abs(variant) % palettes.length];
  const { words, fontSize } = wordStyle(word);
  return (
    <div role="img" aria-label={word} className={cn("grain absolute inset-0 overflow-hidden bg-surface", className)}>
      <div
        className="animate-drift absolute -inset-[15%]"
        style={{
          background: `radial-gradient(40% 45% at ${p.a}, color-mix(in srgb, var(--brand-primary) 55%, transparent), transparent 70%), radial-gradient(35% 35% at ${p.b}, color-mix(in srgb, var(--brand-accent) 22%, transparent), transparent 70%), radial-gradient(80% 60% at 50% 120%, color-mix(in srgb, var(--brand-deep) 60%, transparent), transparent 70%)`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 h-[180%] w-[14%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-primary/35 to-transparent blur-2xl"
        style={{ transform: `translate(-50%,-50%) rotate(${p.angle + 24}deg)` }}
      />
      {emblem && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/burn-it-up-emblem.webp" alt="" className="absolute left-1/2 top-[46%] h-[72%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 opacity-90" />
      )}
      {!quiet && (
        <>
          <div className="@container absolute inset-0 flex items-end p-5">
            <span className="display text-outline select-none leading-[0.82] opacity-70" style={{ fontSize }}>
              {words.map((w, i) => (
                <span key={i} className="block">{w}</span>
              ))}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/** Parent-theme panels: flat brand colour with a large crop of the runner. Used wherever a photo has not been added. */
const FIELDS = [
  { bg: "#b5ba00", dark: "#767704", lime: "#cdd22e", text: "#1b1c0a", pos: "right-[-18%] top-[-6%] h-[135%]" },
  { bg: "#626303", dark: "#4c4d02", lime: "#b5ba00", text: "#fdfef1", pos: "left-[-12%] top-[8%] h-[120%]" },
  { bg: "#e9ecb0", dark: "#767704", lime: "#b5ba00", text: "#1b1c0a", pos: "right-[-6%] top-[10%] h-[105%]" },
  { bg: "#1b1c0a", dark: "#626303", lime: "#b5ba00", text: "#fdfef1", pos: "right-[-24%] top-[-20%] h-[165%]" },
  { bg: "#cdd22e", dark: "#767704", lime: "#b5ba00", text: "#1b1c0a", pos: "left-[-26%] top-[-24%] h-[170%]" },
];

export function CalmArt({ word, variant = 0, className, quiet = false }: { word: string; variant?: number; className?: string; quiet?: boolean }) {
  const f = FIELDS[Math.abs(variant) % FIELDS.length];
  const { words, fontSize } = wordStyle(word);
  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden", className)} style={{ background: f.bg }}>
      <FfpMark dark={f.dark} lime={f.lime} className={cn("absolute w-auto max-w-none", f.pos)} />
      {!quiet && (
        <div className="@container absolute inset-0 flex items-end p-5">
          <span className="display select-none leading-[0.9]" style={{ fontSize: `calc(${fontSize} * 0.52)`, color: f.text }}>
            {words.map((w, i) => (
              <span key={i} className="block">{w.charAt(0) + w.slice(1).toLowerCase()}</span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
