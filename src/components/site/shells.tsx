import { Logo, OrgLogo } from "@/components/brand/logo";
import { BurnFooter, FfpFooter } from "@/components/site/footer";
import { BurnHeader, FfpHeader } from "@/components/site/header";
import { getProgrammes, getSettings, orgSettings } from "@/lib/data";
import { BURN_NAV, FFP_CTA, FFP_NAV, FFP_SECONDARY_CTA } from "@/lib/nav";
import { FOUNDERS } from "@/lib/official";
import { SITE_URL, safeColor } from "@/lib/utils";

/** Brand colours set in the dashboard override the temporary parent palette. */
function brandStyle(settings: Record<string, string>) {
  const vars: Record<string, string> = {};
  const map = { brand_primary: "--brand-primary", brand_accent: "--brand-accent", brand_ink: "--brand-ink", brand_paper: "--brand-paper" } as const;
  for (const [key, cssVar] of Object.entries(map)) {
    const v = safeColor(settings[key]);
    if (v) vars[cssVar] = v;
  }
  return vars;
}

export async function FfpShell({ children }: { children: React.ReactNode }) {
  const [settings, programmes] = await Promise.all([getSettings(), getProgrammes()]);
  const org = orgSettings(settings);
  const vars = brandStyle(settings);
  const paper = vars["--brand-paper"];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: org.name,
    alternateName: org.shortName,
    url: SITE_URL,
    description: "A registered community wellness organisation in Nigeria that brings faith, fitness and wellness together through community workouts, wellness seminars and sports events.",
    foundingDate: "2024-08",
    founder: FOUNDERS.map((name) => ({ "@type": "Person", name })),
    areaServed: "Nigeria",
    logo: org.logoUrl || `${SITE_URL}/brand/fit-for-purpose.svg`,
    ...(settings.contact_email ? { email: settings.contact_email } : {}),
    ...(settings.contact_phone ? { telephone: settings.contact_phone } : {}),
    sameAs: [settings.instagram_url, settings.tiktok_url, settings.youtube_url, settings.x_url].filter(Boolean),
    subOrganization: programmes.filter((p) => p.slug === "burnitup").map((p) => ({ "@type": "SportsOrganization", name: p.name, url: `${SITE_URL}/burnitup` })),
  };

  return (
    <div data-brand="ffp" style={vars as React.CSSProperties} className="flex min-h-dvh flex-col">
      {paper && <style>{`html{--ffp-paper:${paper}}`}</style>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <FfpHeader
        logo={<OrgLogo src={org.logoUrl} name={org.name} />}
        nav={FFP_NAV}
        cta={FFP_CTA}
        secondary={FFP_SECONDARY_CTA}
        strapline="Faith, fitness and wellness, together"
      />
      <main id="main" className="flex-1">{children}</main>
      <FfpFooter settings={settings} programmes={programmes} />
    </div>
  );
}

export async function BurnShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const org = orgSettings(settings);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "BURN IT UP!",
    alternateName: "BURNITUP NG",
    url: `${SITE_URL}/burnitup`,
    description: settings.brand_description,
    sport: "Fitness",
    areaServed: "Nigeria",
    parentOrganization: { "@type": "NGO", name: org.name, url: SITE_URL },
    sameAs: [settings.instagram_url].filter(Boolean),
  };

  return (
    <div data-brand="burnitup" className="flex min-h-dvh flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BurnHeader
        logo={<Logo src={settings.logo_url} />}
        nav={BURN_NAV}
        instagramUrl={settings.instagram_url || "https://www.instagram.com/burnitup_ng/"}
        instagramHandle={settings.instagram_handle || "@burnitup_ng"}
        parentName={org.name}
      />
      <main id="main" className="flex-1">{children}</main>
      <BurnFooter settings={settings} />
    </div>
  );
}
