import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

const anton = localFont({
  src: "../fonts/anton.woff2",
  variable: "--font-anton",
  display: "swap",
  weight: "400",
});

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--font-archivo",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BURN IT UP! | More Than Fitness. It's a Movement.",
    template: "%s | BURN IT UP!",
  },
  description:
    "BURN IT UP! is a Nigerian fitness community platform. We empower, connect and elevate local fitness communities through events, workouts, expert talks, nutrition and community.",
  keywords: ["BURN IT UP", "burnitup_ng", "fitness community Nigeria", "Ota fitness events", "group workouts Nigeria", "Ogun State fitness"],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "BURN IT UP!",
    url: SITE_URL,
    title: "BURN IT UP! | More Than Fitness. It's a Movement.",
    description: "One community. One energy. Endless possibilities. Fitness events, workouts and community across Nigeria.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BURN IT UP! | More Than Fitness. It's a Movement.",
    description: "One community. One energy. Endless possibilities.",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${anton.variable} ${archivo.variable}`}>
      <body>
        {children}
        <Toaster
          theme="dark"
          position="bottom-center"
          toastOptions={{
            style: { background: "#161616", border: "1px solid rgba(255,255,255,0.1)", color: "#f5f2ed", borderRadius: 2 },
          }}
        />
      </body>
    </html>
  );
}
