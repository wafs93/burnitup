/** Fit For Purpose (parent) main navigation. */
export const FFP_NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/initiatives", label: "Our Initiatives" },
  { href: "/events", label: "Events" },
  { href: "/corporate-wellness", label: "Corporate Wellness" },
  { href: "/coaches", label: "Coaches & Experts" },
  { href: "/nutrition", label: "Nutrition & Wellness" },
  { href: "/community", label: "Community" },
  { href: "/contact", label: "Contact Us" },
] as const;

export const FFP_CTA = { href: "/community#join", label: "Join our community" } as const;
export const FFP_SECONDARY_CTA = { href: "/partners#enquire", label: "Partner with us" } as const;

/** BURN IT UP! programme navigation. Shared pages (coaches, community, contact) live on the parent site. */
export const BURN_NAV = [
  { href: "/burnitup", label: "BURN IT UP!" },
  { href: "/burnitup/events", label: "Events" },
  { href: "/burnitup/workouts", label: "Workouts" },
  { href: "/coaches", label: "Coaches" },
  { href: "/community", label: "Community" },
  { href: "/contact", label: "Contact" },
] as const;

/** Kept for older imports. */
export const NAV = FFP_NAV;
