import type { Metadata } from "next";
import { BurnShell } from "@/components/site/shells";

export const metadata: Metadata = {
  title: {
    default: "BURN IT UP! | A Fit For Purpose Wellness Initiative",
    template: "%s | BURN IT UP!",
  },
  description:
    "BURN IT UP! is a community fitness programme of Fit For Purpose Wellness Initiative: high-energy group workouts and special-edition fitness events in Nigeria.",
  openGraph: { siteName: "BURN IT UP!" },
};

export default function BurnLayout({ children }: { children: React.ReactNode }) {
  return <BurnShell>{children}</BurnShell>;
}
