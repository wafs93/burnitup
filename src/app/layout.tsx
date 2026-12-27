import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { ORG_NAME, SITE_URL } from "@/lib/utils";
import { fontVariables } from "./fonts";
import "./globals.css";

const description =
  "Fit For Purpose Wellness Initiative brings faith, fitness and wellness together in Nigeria through community workouts, wellness seminars and sports events. Home of BURN IT UP!";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${ORG_NAME} | Building healthier people. Stronger communities.`,
    template: `%s | ${ORG_NAME}`,
  },
  description,
  keywords: ["Fit For Purpose Wellness Initiative", "wellness Nigeria", "community fitness Nigeria", "corporate wellness Nigeria", "BURN IT UP", "fitness events Ota", "health and fitness seminars"],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: ORG_NAME,
    url: SITE_URL,
    title: `${ORG_NAME} | Building healthier people. Stronger communities.`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: ORG_NAME,
    description: "Building healthier people. Stronger communities.",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfef1" },
    { media: "(prefers-color-scheme: dark)", color: "#070707" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={fontVariables}>
      <body>
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: { background: "#161616", border: "1px solid rgba(255,255,255,0.1)", color: "#f5f2ed", borderRadius: 2 },
          }}
        />
      </body>
    </html>
  );
}
