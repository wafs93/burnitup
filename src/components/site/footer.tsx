import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { InstagramIcon, TikTokIcon, WhatsAppIcon, XIcon, YouTubeIcon } from "@/components/brand/social-icons";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { NAV } from "@/lib/nav";
import type { Settings } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";

export function socialLinks(s: Settings) {
  return [
    { href: s.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: s.tiktok_url, label: "TikTok", Icon: TikTokIcon },
    { href: s.youtube_url, label: "YouTube", Icon: YouTubeIcon },
    { href: s.x_url, label: "X", Icon: XIcon },
    { href: s.whatsapp_number ? whatsappLink(s.whatsapp_number) : "", label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((l) => Boolean(l.href));
}

export function SiteFooter({ settings }: { settings: Settings }) {
  const socials = socialLinks(settings);
  const year = new Date().getFullYear();
  const hasContact = settings.contact_email || settings.contact_phone || settings.address;

  return (
    <footer className="relative overflow-hidden border-t hairline bg-coal">
      <div className="container-x relative grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo src={settings.logo_url} size="lg" />
          <p className="mt-6 max-w-md text-bone/60">{settings.brand_description}</p>
          <div className="mt-10">
            <p className="eyebrow mb-4 text-bone/50">Stay in the loop</p>
            <p className="mb-5 max-w-md text-sm text-bone/50">New events, workouts and community news, straight to your inbox.</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
          <div>
            <p className="eyebrow mb-5 text-bone/50">Explore</p>
            <ul className="space-y-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-bone/75 transition-colors hover:text-fire">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5 text-bone/50">Take part</p>
            <ul className="space-y-3">
              <li><Link href="/events" className="text-bone/75 hover:text-fire">Upcoming events</Link></li>
              <li><Link href="/community#join" className="text-bone/75 hover:text-fire">Become a member</Link></li>
              <li><Link href="/partners#enquire" className="text-bone/75 hover:text-fire">Partner with us</Link></li>
              <li><Link href="/events#archive" className="text-bone/75 hover:text-fire">Event archive</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-5 text-bone/50">Connect</p>
            {socials.length > 0 && (
              <ul className="mb-6 flex flex-wrap gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-10 w-10 items-center justify-center border hairline text-bone/70 transition-colors hover:border-fire hover:bg-fire hover:text-white"
                    >
                      <Icon />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {hasContact ? (
              <ul className="space-y-3 text-sm text-bone/70">
                {settings.contact_email && (
                  <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-fire" /><a href={`mailto:${settings.contact_email}`} className="hover:text-fire">{settings.contact_email}</a></li>
                )}
                {settings.contact_phone && (
                  <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-fire" /><a href={`tel:${settings.contact_phone}`} className="hover:text-fire">{settings.contact_phone}</a></li>
                )}
                {settings.address && (
                  <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-fire" />{settings.address}</li>
                )}
              </ul>
            ) : (
              <Link href="/contact" className="text-sm text-bone/70 underline decoration-fire underline-offset-4 hover:text-fire">
                Send us a message
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container-x relative overflow-hidden">
        <p aria-hidden className="display select-none whitespace-nowrap text-center text-[21vw] md:text-[19vw] leading-[0.75] text-outline opacity-40">
          BURN IT UP!
        </p>
      </div>

      <div className="border-t hairline">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-bone/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} BURN IT UP! All rights reserved.</p>
          <p>Empower. Connect. Elevate.</p>
        </div>
      </div>
    </footer>
  );
}
