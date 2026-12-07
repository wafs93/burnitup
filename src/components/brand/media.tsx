import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Image slot. Shows the uploaded photo when there is one, otherwise a branded
 * "fire" composition so layouts never look empty while real BURN IT UP! photos are added.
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
}) {
  return (
    <div className={cn("relative overflow-hidden bg-char", className)}>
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
          {overlay && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />}
        </>
      ) : (
        <FireArt word={word ?? alt} variant={variant} quiet={quiet} />
      )}
    </div>
  );
}

const palettes = [
  { a: "60% 75%", b: "15% 20%", angle: -12 },
  { a: "25% 70%", b: "85% 15%", angle: 8 },
  { a: "80% 40%", b: "20% 85%", angle: -4 },
  { a: "45% 90%", b: "70% 10%", angle: 14 },
  { a: "10% 50%", b: "90% 60%", angle: -18 },
];

export function FireArt({ word, variant = 0, className, quiet = false }: { word: string; variant?: number; className?: string; quiet?: boolean }) {
  const p = palettes[Math.abs(variant) % palettes.length];
  const words = word.split(" ").filter(Boolean).slice(0, 2);
  const longest = Math.max(4, ...words.map((w) => w.length));
  const fontSize = `min(9rem, ${(88 / (longest * 0.5)).toFixed(1)}cqw)`;
  return (
    <div role="img" aria-label={word} className={cn("grain absolute inset-0 overflow-hidden bg-coal", className)}>
      <div
        className="animate-drift absolute -inset-[15%]"
        style={{
          background: `radial-gradient(40% 45% at ${p.a}, rgba(232,35,26,0.55), transparent 70%), radial-gradient(35% 35% at ${p.b}, rgba(255,90,31,0.22), transparent 70%), radial-gradient(80% 60% at 50% 120%, rgba(143,18,13,0.6), transparent 70%)`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 h-[180%] w-[14%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-fire/35 to-transparent blur-2xl"
        style={{ transform: `translate(-50%,-50%) rotate(${p.angle + 24}deg)` }}
      />
      {!quiet && (
        <>
          <div className="@container absolute inset-0 flex items-end p-5">
            <span className="display text-outline select-none leading-[0.82] opacity-70" style={{ fontSize }}>
              {words.map((w, i) => (
                <span key={i} className="block">{w}</span>
              ))}
            </span>
          </div>
          <div className="absolute right-4 top-4 eyebrow text-[0.6rem] text-bone/35">Photo slot</div>
        </>
      )}
    </div>
  );
}
