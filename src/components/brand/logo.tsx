import Image from "next/image";
import { FfpMark, FfpWord } from "@/components/brand/ffp-mark";
import { cn } from "@/lib/utils";

/**
 * BURN IT UP! logo: the official red emblem beside the official lettering.
 * A file set in Admin > Site content (logo_url) replaces it.
 */
export function Logo({ src, className, size = "md" }: { src?: string | null; className?: string; size?: "sm" | "md" | "lg" }) {
  const h = size === "lg" ? 56 : size === "sm" ? 28 : 36;
  if (src) {
    return (
      <Image
        src={src}
        alt="BURN IT UP!"
        width={h * 4}
        height={h}
        className={cn("w-auto object-contain", className)}
        style={{ height: h }}
        priority
      />
    );
  }
  const [emblem, word] = size === "lg" ? [112, 34] : size === "sm" ? [40, 15] : [60, 22];
  return (
    <span className={cn("inline-flex items-center gap-3", className)} role="img" aria-label="BURN IT UP!">
      <Image src="/brand/burn-it-up-emblem.webp" alt="" width={757} height={910} className="w-auto" style={{ height: emblem }} priority={size !== "lg"} />
      <Image src="/brand/burn-it-up-word.webp" alt="" width={621} height={134} className="w-auto" style={{ height: word }} priority={size !== "lg"} />
    </span>
  );
}

export function Flame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={cn("w-auto animate-flicker", className)} aria-hidden>
      <defs>
        <linearGradient id="flame-g" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e8231a" />
          <stop offset="1" stopColor="#ff5a1f" />
        </linearGradient>
      </defs>
      <path
        d="M12 0c1.2 5.4 7.6 8.6 7.6 15.8 0 1.6-.4 3-1 4.2.2-3.2-1.6-5.6-3.4-7 .6 3.6-1 6.2-3 7.4.6-2.6-.6-4.6-2.4-5.8.2 3-2.4 4.4-2.4 7.6 0 2 1 3.6 2.4 4.8C4.6 26 1 22 1 16.8 1 9.6 9.8 7.4 12 0Z"
        fill="url(#flame-g)"
      />
      <path d="M12.4 21.6c2.2 1.2 3.4 3 3.4 5 0 2.6-1.8 4.6-4 5.2 1-1 1.6-2.2 1.6-3.6 0-2.4-1.6-3.6-1-6.6Z" fill="#f5f2ed" opacity=".9" />
    </svg>
  );
}

/**
 * Fit For Purpose Wellness Initiative logo.
 * The official runner and lettering, set side by side so they stay readable in the header.
 * A file set in Admin > Site content > Organisation (org_logo_url) replaces it.
 */
export function OrgLogo({
  src,
  name = "Fit For Purpose Wellness Initiative",
  className,
  size = "md",
}: {
  src?: string | null;
  name?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const h = size === "lg" ? 60 : size === "sm" ? 32 : 42;
  if (src) {
    return (
      <Image src={src} alt={name} width={h * 4} height={h} className={cn("w-auto object-contain", className)} style={{ height: h }} priority />
    );
  }
  const [mark, word, small] = size === "lg" ? [76, 25, "text-[0.72rem]"] : size === "sm" ? [36, 13, "text-[0.5rem]"] : [50, 17.5, "text-[0.56rem]"];
  return (
    <span className={cn("inline-flex items-center gap-2.5 leading-none", className)} aria-label={name} role="img">
      <span style={{ height: mark }} className="block"><FfpMark className="h-full w-auto" /></span>
      <span aria-hidden className="flex flex-col gap-1.5">
        <span style={{ height: word }} className="block text-[#767704]"><FfpWord className="h-full w-auto" /></span>
        <span className={cn("font-[family-name:var(--font-parent-body)] font-bold uppercase tracking-[0.24em] text-ink/70", small)}>Wellness Initiative</span>
      </span>
    </span>
  );
}
