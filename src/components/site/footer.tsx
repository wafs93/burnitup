import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo, OrgLogo } from "@/components/brand/logo";
import { InstagramIcon, TikTokIcon, WhatsAppIcon, XIcon, YouTubeIcon } from "@/components/brand/social-icons";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { orgSettings } from "@/lib/data";
import { BURN_NAV, FFP_NAV } from "@/lib/nav";
import { REG_NUMBER } from "@/lib/official";
import type { Programme, Settings } from "@/lib/types";
import { isPlaceholder, whatsappLink } from "@/lib/utils";

function Credit() {
  return (
    <p>
      Designed by{" "}
      <a href="https://wafstech.com" target="_blank" rel="noopener" className="font-semibold underline underline-offset-4 hover:text-primary">Wafs Tech</a>
    </p>
  );
}

export function socialLinks(s: Settings) {
  return [
    { href: s.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: s.tiktok_url, label: "TikTok", Icon: TikTokIcon },
    { href: s.youtube_url, label: "YouTube", Icon: YouTubeIcon },
    { href: s.x_url, label: "X", Icon: XIcon },
    { href: s.whatsapp_number ? whatsappLink(s.whatsapp_number) : "", label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((l) => Boolean(l.href));
}

function ContactList({ settings }: { settings: Settings }) {
  const hasContact = settings.contact_email || settings.contact_phone || settings.address;
  if (!hasContact) {
    return (
      <Link href="/contact" className="text-sm text-ink/70 underline decoration-primary underline-offset-4 hover:text-primary">
        Send us a message
      </Link>
    );
  }
  return (
    <ul className="space-y-3 text-sm text-ink/70">
      {settings.contact_email && (
        <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-primary" /><a href={`mailto:${settings.contact_email}`} className="min-w-0 [overflow-wrap:anywhere] hover:text-primary">{settings.contact_email.split("@")[0]}<wbr />@{settings.contact_email.split("@")[1]}</a></li>
      )}
      {settings.contact_phone && (
        <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-primary" /><a href={`tel:${settings.contact_phone}`} className="hover:text-primary">{settings.contact_phone}</a></li>
      )}
      {settings.address && (
        <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" />{settings.address}</li>
      )}
    </ul>
  );
}

function Socials({ settings, square = true }: { settings: Settings; square?: boolean }) {
  const socials = socialLinks(settings);
  if (!socials.length) return null;
  return (
    <ul className="mb-6 flex flex-wrap gap-2">
      {socials.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={`flex h-10 w-10 items-center justify-center border hairline text-ink/70 transition-colors hover:border-primary hover:bg-primary hover:text-on-primary ${square ? "" : "rounded-full"}`}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ---------------------------------------------------------------- */
/* Fit For Purpose (parent)                                          */
/* ---------------------------------------------------------------- */

export function FfpFooter({ settings, programmes }: { settings: Settings; programmes: Programme[] }) {
  const org = orgSettings(settings);
  const year = new Date().getFullYear();
  const blurb = org.overview && !isPlaceholder(org.overview) ? org.overview : "A not-for-profit wellness initiative building healthier people and stronger communities.";

  return (
    <footer className="relative overflow-hidden border-t hairline bg-surface">
      <div className="container-x grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <OrgLogo src={org.logoUrl} name={org.name} size="lg" />
          <p className="mt-6 max-w-sm text-ink/75">{blurb}</p>
          <div className="mt-10">
            <p className="eyebrow mb-3 text-ink/70">Newsletter</p>
            <p className="mb-5 max-w-sm text-sm text-ink/70">Events, programmes and wellness news from across the initiative.</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8 lg:pl-10">
          <div>
            <p className="eyebrow mb-5 text-ink/70">Explore</p>
            <ul className="space-y-3 text-sm">
              {FFP_NAV.map((n) => (
                <li key={n.href}><Link href={n.href} className="text-ink/75 transition-colors hover:text-primary">{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-ink/70">Initiatives</p>
            <ul className="space-y-3 text-sm">
              {programmes.map((p) => (
                <li key={p.id}>
                  <Link href={p.slug === "burnitup" && p.has_dedicated_page ? "/burnitup" : `/initiatives/${p.slug}`} className="text-ink/75 transition-colors hover:text-primary">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-ink/70">Get involved</p>
            <ul className="space-y-3 text-sm">
              <li><Link href="/events" className="text-ink/75 hover:text-primary">Upcoming events</Link></li>
              <li><Link href="/community#join" className="text-ink/75 hover:text-primary">Join our community</Link></li>
              <li><Link href="/volunteer" className="text-ink/75 hover:text-primary">Volunteer</Link></li>
              <li><Link href="/nutrition" className="text-ink/75 hover:text-primary">Nutrition & wellness</Link></li>
              <li><Link href="/corporate-wellness#enquire" className="text-ink/75 hover:text-primary">Corporate wellness enquiry</Link></li>
              <li><Link href="/partners#enquire" className="text-ink/75 hover:text-primary">Partner with us</Link></li>
              <li><Link href="/partners" className="text-ink/75 hover:text-primary">Partners</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-5 text-ink/70">Connect</p>
            <Socials settings={settings} />
            <ContactList settings={settings} />
          </div>
        </div>
      </div>

      <div className="border-t hairline">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-ink/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {org.name}. All rights reserved.</p>
          <p>A registered non-profit organisation. Reg. No. {REG_NUMBER}</p>
          <Credit />
        </div>
      </div>
    </footer>
  );
}

/* ---------------------------------------------------------------- */
/* BURN IT UP! (programme)                                           */
/* ---------------------------------------------------------------- */

export function BurnFooter({ settings }: { settings: Settings }) {
  const org = orgSettings(settings);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t hairline bg-surface">
      <div className="container-x relative grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo src={settings.logo_url} size="lg" />
          <p className="mt-6 max-w-md text-ink/70">{settings.brand_description}</p>
          <div className="mt-10">
            <p className="eyebrow mb-4 text-ink/70">Stay in the loop</p>
            <p className="mb-5 max-w-md text-sm text-ink/70">New events, workouts and community news, straight to your inbox.</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
          <div>
            <p className="eyebrow mb-5 text-ink/70">BURN IT UP!</p>
            <ul className="space-y-3">
              {BURN_NAV.map((n) => (
                <li key={n.href}><Link href={n.href} className="text-ink/75 transition-colors hover:text-primary">{n.label === "BURN IT UP!" ? "Programme home" : n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-ink/70">Take part</p>
            <ul className="space-y-3">
              <li><Link href="/burnitup/events" className="text-ink/75 hover:text-primary">Upcoming events</Link></li>
              <li><Link href="/community#join" className="text-ink/75 hover:text-primary">Become a member</Link></li>
              <li><Link href="/partners#enquire" className="text-ink/75 hover:text-primary">Partner with us</Link></li>
              <li><Link href="/burnitup/events#archive" className="text-ink/75 hover:text-primary">Event archive</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-5 text-ink/70">Connect</p>
            <Socials settings={settings} />
            <ContactList settings={settings} />
          </div>
        </div>
      </div>

      <div className="container-x relative overflow-hidden">
        <p aria-hidden className="display select-none whitespace-nowrap text-center text-[21vw] leading-[0.75] text-outline opacity-40 md:text-[19vw]">
          BURN IT UP!
        </p>
      </div>

      <div className="border-t hairline">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-ink/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {org.name}. BURN IT UP! is a programme of {org.name}.</p>
          <Credit />
          <Link href="/" className="inline-flex items-center gap-1 text-ink/70 hover:text-primary">
            Visit {org.shortName} <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
