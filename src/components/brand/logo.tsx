import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * BURN IT UP! logo.
 * Upload the official logo in Admin > Site content (logo_url) and it replaces this wordmark everywhere.
 * The wordmark below is a temporary stand-in until the official file is supplied.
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
  const text = size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl";
  return (
    <span className={cn("inline-flex items-center gap-2 leading-none", className)} aria-label="BURN IT UP!">
      <Flame className={size === "lg" ? "h-10" : size === "sm" ? "h-5" : "h-7"} />
      <span className={cn("display tracking-tight", text)}>
        BURN IT UP<span className="text-primary">!</span>
      </span>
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
 * Shows the official logo (Admin > Site content > Organisation > org_logo_url) when set,
 * otherwise a plain text lockup. No logo mark is designed here on purpose.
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
  const top = size === "lg" ? "text-[1.9rem]" : size === "sm" ? "text-[1.05rem]" : "text-[1.35rem]";
  const bottom = size === "lg" ? "text-[0.7rem]" : size === "sm" ? "text-[0.5rem]" : "text-[0.58rem]";
  return (
    <span className={cn("inline-flex flex-col leading-none", className)} aria-label={name} role="img">
      <span aria-hidden className={cn("font-[family-name:var(--font-parent-display)] font-medium tracking-[-0.01em] uppercase", top)}>
        Fit For Purpose
      </span>
      <span aria-hidden className={cn("mt-1 font-[family-name:var(--font-parent-body)] font-semibold uppercase tracking-[0.32em] opacity-70", bottom)}>
        Wellness Initiative
      </span>
    </span>
  );
}
