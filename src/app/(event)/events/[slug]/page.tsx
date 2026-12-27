import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { SectionHeading } from "@/components/brand/bits";
import { Media } from "@/components/brand/media";
import { Reveal } from "@/components/brand/reveal";
import { CoachCard, PartnerCard, eventCategoryName } from "@/components/site/cards";
import { Countdown, PhaseBadge } from "@/components/site/countdown";
import { GalleryGrid } from "@/components/site/sections";
import { RegistrationForm } from "@/components/forms/registration-form";
import { Button } from "@/components/ui/button";
import { getEventBySlug, getEventGallery, getEvents, getRegistrationCount, getSettings, isUpcoming, orgSettings, programmeHref } from "@/lib/data";
import { eventPhase, registrationState, schemaEventStatus } from "@/lib/events";
import { SITE_URL, dateParts, formatDate, formatTime, paragraphs, parseFaqs, parseSchedule, youtubeEmbed } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event not found" };
  const description = event.summary || event.tagline || `${event.title}, ${formatDate(event.starts_at)} at ${[event.venue, event.city].filter(Boolean).join(", ")}.`;
  return {
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: event.title,
      description,
      type: "website",
      images: event.cover_image ? [{ url: event.cover_image }] : undefined,
    },
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const [gallery, count, upcoming, settings] = await Promise.all([getEventGallery(event.id), getRegistrationCount(event.id), getEvents("upcoming"), getSettings()]);
  const org = orgSettings(settings);
  const live = isUpcoming(event);
  const phase = eventPhase(event);
  const d = dateParts(event.starts_at);
  const place = [event.venue, event.city].filter(Boolean).join(", ");
  const time = event.time_note || formatTime(event.starts_at);
  const schedule = parseSchedule(event.schedule);
  const faqs = parseFaqs(event.faqs);
  const video = youtubeEmbed(event.video_url);
  const spotsLeft = event.capacity ? Math.max(0, event.capacity - count) : null;
  const reg = registrationState(event, spotsLeft);
  const canRegister = reg.open;
  const isBurn = event.programme?.theme === "burnitup";
  const backHref = isBurn ? "/burnitup/events" : "/events";

  const titleParts = event.title.match(/^(BURN IT UP!)\s*(.*)$/i);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.summary || event.tagline || undefined,
    startDate: event.starts_at,
    ...(event.ends_at ? { endDate: event.ends_at } : {}),
    eventStatus: schemaEventStatus(event),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: event.venue || place, address: { "@type": "PostalAddress", addressLocality: event.city || undefined, addressCountry: "NG" } },
    image: event.cover_image ? [event.cover_image] : undefined,
    organizer: event.programme
      ? { "@type": "Organization", name: event.programme.name, url: `${SITE_URL}${programmeHref(event.programme)}`, parentOrganization: { "@type": "NGO", name: org.name, url: SITE_URL } }
      : { "@type": "NGO", name: org.name, url: SITE_URL },
    performer: event.coaches.map((c) => ({ "@type": "Person", name: c.name })),
    sponsor: event.partners.map((p) => ({ "@type": "Organization", name: p.name })),
    url: `${SITE_URL}/events/${event.slug}`,
    isAccessibleForFree: !event.is_paid,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative flex min-h-[92svh] flex-col overflow-hidden">
        <Media src={event.cover_image} alt={event.title} word={titleParts?.[2] || event.title} variant={0} quiet priority className="absolute inset-0" overlay={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/60 to-paper/20" />
        <div className="container-x relative z-10 flex flex-1 flex-col justify-end pb-12 pt-32">
          <Reveal>
            <Link href={backHref} className="mb-8 inline-flex items-center gap-2 eyebrow text-ink/70 hover:text-ink">
              <ArrowLeft className="size-3.5" /> {isBurn ? "BURN IT UP! events" : "All events"}
            </Link>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              {event.programme && !isBurn && (
                <Link href={programmeHref(event.programme)} className="border hairline px-2.5 py-1 eyebrow text-[0.62rem] text-ink/80 hover:border-primary">{event.programme.name}</Link>
              )}
              <span className="bg-primary px-2.5 py-1 eyebrow text-[0.62rem] text-on-primary">{eventCategoryName(event)}</span>
              {phase !== "upcoming" && <PhaseBadge phase={phase} />}
              {event.is_paid && <span className="border hairline px-2.5 py-1 eyebrow text-[0.62rem] text-ink/70">Paid event</span>}
            </div>
            {event.presented_by && <p className="eyebrow mb-4 text-ink/70">{event.presented_by}</p>}
            <h1 className="display text-[clamp(3.4rem,12vw,11rem)]">
              {titleParts ? (
                <>
                  <span className="block">{titleParts[1]}</span>
                  {titleParts[2] && <span className="block text-primary">{titleParts[2]}</span>}
                </>
              ) : (
                event.title
              )}
            </h1>
            {event.tagline && <p className="mt-6 max-w-2xl text-xl leading-snug text-ink/85 md:text-2xl">&ldquo;{event.tagline}&rdquo;</p>}
          </Reveal>

          <Reveal delay={0.15} className="mt-10 grid border hairline bg-paper/60 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
            <Fact icon={<CalendarDays />} label="Date" value={`${d.weekday}, ${formatDate(event.starts_at)}`} />
            <Fact icon={<Clock />} label="Time" value={time} />
            <Fact icon={<MapPin />} label="Venue" value={place || "To be announced"} />
            <div className="border-t hairline p-5 sm:border-l lg:border-t-0">
              {live && canRegister ? (
                <Button asChild size="lg" className="w-full"><a href="#register">Register now <ArrowRight /></a></Button>
              ) : live && event.is_paid && phase !== "cancelled" && phase !== "postponed" ? (
                <Button asChild size="lg" variant="outline" className="w-full"><a href="#register">Registration details</a></Button>
              ) : live ? (
                <p className="eyebrow pt-3 text-center text-ink/70">
                  {phase === "cancelled" ? "Event cancelled" : phase === "postponed" ? "Event postponed" : spotsLeft === 0 ? "Fully booked" : "Registration closed"}
                </p>
              ) : gallery.length > 0 || video ? (
                <Button asChild size="lg" variant="outline" className="w-full"><a href="#highlights">See highlights</a></Button>
              ) : (
                <p className="eyebrow pt-3 text-center text-ink/70">This event has taken place</p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ABOUT + COUNTDOWN */}
      <section className="py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="About this event" title={isBurn ? "The burn" : "About the event"} className="mb-8" />
            <div className="prose-burn max-w-2xl text-lg">
              {paragraphs(event.description || event.summary).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            {live && (
              <div className="border hairline p-6">
                <p className="eyebrow mb-4 text-primary">{phase === "upcoming" ? "Countdown" : "Status"}</p>
                <Countdown to={event.starts_at} endsAt={event.ends_at} status={event.status} />
                {spotsLeft !== null && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-ink/70"><Users className="size-4 text-primary" /> {spotsLeft} of {event.capacity} spots left</p>
                )}
              </div>
            )}
            <div className="mt-4 border hairline p-6">
              <p className="eyebrow mb-4 text-ink/70">Date and place</p>
              <div className="flex items-end gap-4">
                <span className="display text-7xl leading-[0.8]">{d.day}</span>
                <span className="display text-3xl text-primary">{d.month}<br />{d.year}</span>
              </div>
              <p className="mt-4 text-ink/75">{time}</p>
              {place && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place + ", Nigeria")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 text-ink/75 underline decoration-primary underline-offset-4 hover:text-primary"
                >
                  <MapPin className="size-4" /> {place}
                </a>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* SCHEDULE */}
      {schedule.length > 0 && (
        <section className="border-t hairline py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Schedule" title="How the day runs" className="mb-10" />
            <ol>
              {schedule.map((s, i) => (
                <li key={i} className="grid grid-cols-[6rem_1fr] gap-6 border-t hairline py-5 md:grid-cols-[10rem_1fr]">
                  <span className="display text-2xl text-primary md:text-3xl">{s.time}</span>
                  <span className="text-lg">{s.item}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* COACHES */}
      {event.coaches.length > 0 && (
        <section className="border-t hairline bg-surface py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Featured coaches" title={isBurn ? "Leading the burn" : "Who's leading"} className="mb-12" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {event.coaches.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.06}><CoachCard coach={c} index={i} /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PARTNERS */}
      {event.partners.length > 0 && (
        <section className="border-t hairline py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Presented with" title="Event partners" className="mb-12" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {event.partners.map((p) => <PartnerCard key={p.id} partner={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* GALLERY + VIDEO */}
      {(gallery.length > 0 || video) && (
        <section id="highlights" className="scroll-mt-24 border-t hairline py-20 md:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Highlights" title="From the floor" className="mb-12" />
            {video && (
              <div className="relative mb-6 aspect-video overflow-hidden border hairline">
                <iframe src={video} title={`${event.title} video`} className="absolute inset-0 size-full" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            )}
            {gallery.length > 0 && <GalleryGrid images={gallery} />}
          </div>
        </section>
      )}

      {/* REGISTER */}
      {live && (
        <section id="register" className="scroll-mt-24 border-t hairline bg-surface py-20 md:py-28">
          <div className="container-x grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="Registration" title={isBurn ? "Lock in your spot" : "Register"} intro={canRegister ? "Four quick details and you're in. Your booking reference appears straight away." : reg.reason ?? "Registration for this event is not open right now."} />
              {event.registration_info && <div className="prose-burn mt-8 max-w-lg">{paragraphs(event.registration_info).map((p, i) => <p key={i}>{p}</p>)}</div>}
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              {canRegister ? (
                <RegistrationForm
                  defaultEventId={event.id}
                  events={upcoming
                    .filter((e) => e.id === event.id || (e.programme_id === event.programme_id && registrationState(e, null).open))
                    .map((e) => ({ id: e.id, slug: e.slug, title: e.title, dateLabel: formatDate(e.starts_at, { day: "numeric", month: "short", year: "numeric" }) }))}
                />
              ) : event.is_paid && phase !== "cancelled" && phase !== "postponed" ? (
                <Button asChild variant="outline"><Link href={`/contact?event=${encodeURIComponent(event.title)}`}>Ask about tickets</Link></Button>
              ) : (
                <Button asChild variant="outline"><Link href="/community#join">Join the community for updates</Link></Button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="border-t hairline py-20 md:py-28">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="FAQ" title="Good to know" />
            </div>
            <div className="lg:col-span-8">
              {faqs.map((f, i) => (
                <details key={i} className="group border-t hairline py-6 last:border-b [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-bold md:text-xl">
                    {f.q}
                    <span className="relative size-4 shrink-0">
                      <span className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-primary" />
                      <span className="absolute left-1/2 h-full w-0.5 -translate-x-1/2 bg-primary transition-transform group-open:rotate-90 group-open:opacity-0" />
                    </span>
                  </summary>
                  <p className="mt-4 max-w-2xl text-ink/75">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 border-t hairline p-5 first:border-t-0 sm:[&:nth-child(2)]:border-l sm:[&:nth-child(2)]:border-t-0 lg:border-l lg:border-t-0 lg:first:border-l-0">
      <span className="mt-0.5 text-primary [&_svg]:size-5">{icon}</span>
      <div>
        <p className="eyebrow text-[0.6rem] text-ink/70">{label}</p>
        <p className="mt-1 font-semibold">{value}</p>
      </div>
    </div>
  );
}
