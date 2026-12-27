import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/brand/bits";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/social-icons";
import { ContactForm } from "@/components/forms/contact-form";
import { ENQUIRY_OPTIONS } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Fit For Purpose Wellness Initiative for general enquiries, partnerships, sponsorship, event collaborations and corporate wellness.",
  alternates: { canonical: "/contact" },
};

const TOPICS = [
  { title: "General enquiries", text: "Questions about events, programmes or joining the community." },
  { title: "Partnerships and sponsorship", text: "Organisations who want to support our programmes." },
  { title: "Event collaboration", text: "Venues, coaches and organisers who want to host an event with us." },
];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const settings = await getSettings();
  const defaultType = ENQUIRY_OPTIONS.some((o) => o.value === type) ? type! : "general";

  const channels = [
    { href: settings.instagram_url, label: "Instagram", value: settings.instagram_handle || "@burnitup_ng", Icon: InstagramIcon },
    settings.whatsapp_number && { href: whatsappLink(settings.whatsapp_number, "Hello Fit For Purpose"), label: "WhatsApp", value: "Chat with us", Icon: WhatsAppIcon },
    settings.contact_email && { href: `mailto:${settings.contact_email}`, label: "Email", value: settings.contact_email, Icon: Mail },
    settings.contact_phone && { href: `tel:${settings.contact_phone}`, label: "Phone", value: settings.contact_phone, Icon: Phone },
  ].filter(Boolean) as { href: string; label: string; value: string; Icon: React.ComponentType<{ className?: string }> }[];

  return (
    <>
      <PageHero eyebrow="Contact us" title={<>Let&apos;s <span className="text-primary">talk.</span></>} intro="Questions, ideas, partnerships, or want to know when the next event is? Send us a message." />

      <section className="py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-6 text-ink/70">Reach us directly</p>
            <ul className="border-t hairline">
              {channels.map(({ href, label, value, Icon }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-center gap-4 border-b hairline py-5">
                    <span className="flex size-11 items-center justify-center border hairline text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary"><Icon className="size-5" /></span>
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <span className="eyebrow block text-[0.6rem] text-ink/70">{label}</span>
                      <span className="mt-0.5 block font-semibold">{value}</span>
                    </span>
                    <ArrowUpRight className="size-5 text-ink/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </a>
                </li>
              ))}
              {settings.address && (
                <li className="flex items-center gap-4 border-b hairline py-5">
                  <span className="flex size-11 items-center justify-center border hairline text-primary"><MapPin className="size-5" /></span>
                  <span><span className="eyebrow block text-[0.6rem] text-ink/70">Address</span><span className="mt-0.5 block font-semibold">{settings.address}</span></span>
                </li>
              )}
            </ul>

            <Link href="/corporate-wellness#enquire" className="group mt-10 flex items-start gap-4 border hairline bg-surface p-5 transition-colors hover:border-primary">
              <Building2 className="mt-0.5 size-5 shrink-0 text-primary" />
              <span className="flex-1">
                <span className="block font-semibold">Corporate wellness enquiry</span>
                <span className="mt-1 block text-sm text-ink/75">Planning a programme for your organisation? Use the dedicated form so the right team picks it up.</span>
              </span>
              <ArrowRight className="mt-0.5 size-5 text-ink/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>

            <div className="mt-12 space-y-6">
              {TOPICS.map((t) => (
                <div key={t.title}>
                  <h2 className="display text-2xl">{t.title}</h2>
                  <p className="mt-1 text-sm text-ink/70">{t.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm defaultType={defaultType} />
          </div>
        </div>
      </section>
    </>
  );
}
