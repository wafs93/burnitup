import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/utils";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "BURN IT UP!",
    alternateName: "BURNITUP NG",
    url: SITE_URL,
    description: settings.brand_description,
    sport: "Fitness",
    areaServed: "Nigeria",
    sameAs: [settings.instagram_url, settings.tiktok_url, settings.youtube_url, settings.x_url].filter(Boolean),
    ...(settings.contact_email ? { email: settings.contact_email } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <SiteHeader logoUrl={settings.logo_url} instagramUrl={settings.instagram_url} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
    </>
  );
}
