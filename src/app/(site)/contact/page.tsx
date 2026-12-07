import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/brand/bits";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/social-icons";
import { ContactForm } from "@/components/forms/contact-form";
import { ENQUIRY_OPTIONS } from "@/lib/constants";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with BURN IT UP! for general enquiries, partnerships, sponsorship and event collaborations.",
  alternates: { canonical: "/contact" },
};

const TOPICS = [
  { title: "General enquiries", text: "Questions about events, workouts or joining the community." },
  { title: "Partnerships and sponsorship", text: "Brands and organisations who want to back the movement." },
  { title: "Event collaboration", text: "Venues, coaches and organisers who want to host a burn." },
];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const settings = await getSettings();
  const defaultType = ENQUIRY_OPTIONS.some((o) => o.value === type) ? type! : "general";

  const channels = [
    { href: settings.instagram_url, label: "Instagram", value: settings.instagram_handle || "@burnitup_ng", Icon: InstagramIcon },
    settings.whatsapp_number && { href: whatsappLink(settings.whatsapp_number, "Hi BURN IT UP!"), label: "WhatsApp", value: "Chat with us", Icon: WhatsAppIcon },
    settings.contact_email && { href: `mailto:${settings.contact_email}`, label: "Email", value: settings.contact_email, Icon: Mail },
    settings.contact_phone && { href: `tel:${settings.contact_phone}`, label: "Phone", value: settings.contact_phone, Icon: Phone },
  ].filter(Boolean) as { href: string; label: string; value: string; Icon: React.ComponentType<{ className?: string }> }[];

  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let&apos;s <span className="text-fire">talk.</span></>} intro="Questions, ideas, partnerships or just want to know when the next burn is? Send us a message." />

      <section className="py-20 md:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-6 text-bone/50">Reach us directly</p>
            <ul className="border-t hairline">
              {channels.map(({ href, label, value, Icon }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group flex items-center gap-4 border-b hairline py-5">
                    <span className="flex size-11 items-center justify-center border hairline text-fire transition-colors group-hover:bg-fire group-hover:text-white"><Icon className="size-5" /></span>
                    <span className="flex-1">
                      <span className="eyebrow block text-[0.6rem] text-bone/45">{label}</span>
                      <span className="mt-0.5 block font-semibold">{value}</span>
                    </span>
                    <ArrowUpRight className="size-5 text-bone/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fire" />
                  </a>
                </li>
              ))}
              {settings.address && (
                <li className="flex items-center gap-4 border-b hairline py-5">
                  <span className="flex size-11 items-center justify-center border hairline text-fire"><MapPin className="size-5" /></span>
                  <span><span className="eyebrow block text-[0.6rem] text-bone/45">Address</span><span className="mt-0.5 block font-semibold">{settings.address}</span></span>
                </li>
              )}
            </ul>

            <div className="mt-12 space-y-6">
              {TOPICS.map((t) => (
                <div key={t.title}>
                  <h2 className="display text-2xl">{t.title}</h2>
                  <p className="mt-1 text-sm text-bone/55">{t.text}</p>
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
