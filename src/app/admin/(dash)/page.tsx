import Link from "next/link";
import { ArrowRight, CalendarPlus, ImagePlus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function AdminHome() {
  const supabase = await createClient();
  const nowIso = new Date(Date.now() - 6 * 3600_000).toISOString();

  const count = (table: string, build?: (q: any) => any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from(table).select("id", { count: "exact", head: true });
    if (build) q = build(q);
    return q.then((r: { count: number | null }) => r.count ?? 0);
  };

  const [upcomingEvents, registrations, members, subscribers, newMessages, pendingTestimonials, newEnquiries, nextEventRes, recentRes, messagesRes, upcomingRes, enquiriesRes] = await Promise.all([
    count("events", (q) => q.gte("starts_at", nowIso).in("status", ["scheduled", "postponed"])),
    count("event_registrations", (q) => q.neq("status", "cancelled")),
    count("members"),
    count("newsletter_subscribers"),
    count("contact_messages", (q) => q.eq("status", "new")),
    count("testimonials", (q) => q.eq("approved", false)),
    count("corporate_enquiries", (q) => q.eq("status", "new")),
    supabase.from("events").select("id,title,starts_at,venue,city,capacity").gte("starts_at", nowIso).eq("status", "scheduled").order("starts_at").limit(1).maybeSingle(),
    supabase.from("event_registrations").select("id,full_name,reference,created_at,events(title)").order("created_at", { ascending: false }).limit(8),
    supabase.from("contact_messages").select("id,name,enquiry_type,message,created_at,status").order("created_at", { ascending: false }).limit(5),
    supabase.from("events").select("id,title,starts_at,status,published,programmes(name)").gte("starts_at", nowIso).order("starts_at").limit(8),
    supabase.from("corporate_enquiries").select("id,organisation_name,contact_name,programme_type,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const nextEvent = nextEventRes.data;
  const nextCount = nextEvent ? await count("event_registrations", (q) => q.eq("event_id", nextEvent.id).neq("status", "cancelled")) : 0;

  const stats = [
    { label: "Upcoming events", value: upcomingEvents, href: "/admin/events" },
    { label: "Registrations", value: registrations, href: "/admin/registrations" },
    { label: "Members", value: members, href: "/admin/members" },
    { label: "Newsletter", value: subscribers, href: "/admin/subscribers" },
    { label: "New corporate enquiries", value: newEnquiries, href: "/admin/corporate-enquiries?status=new", hot: newEnquiries > 0 },
    { label: "New messages", value: newMessages, href: "/admin/messages", hot: newMessages > 0 },
    { label: "Testimonials to review", value: pendingTestimonials, href: "/admin/testimonials", hot: pendingTestimonials > 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-primary">Dashboard</p>
          <h1 className="display mt-2 text-5xl md:text-6xl">Welcome back</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm"><Link href="/admin/events/new"><CalendarPlus /> New event</Link></Button>
          <Button asChild size="sm" variant="subtle"><Link href="/admin/gallery"><ImagePlus /> Upload photos</Link></Button>
          <Button asChild size="sm" variant="subtle"><Link href="/admin/coaches/new"><UserPlus /> Add coach</Link></Button>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-px bg-ink/10 md:grid-cols-4 xl:grid-cols-7">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group bg-surface p-5 transition-colors hover:bg-surface-2">
            <p className={`display text-5xl ${s.hot ? "text-primary" : ""}`}>{s.value}</p>
            <p className="mt-2 text-xs text-ink/55 group-hover:text-ink">{s.label}</p>
          </Link>
        ))}
      </div>

      {nextEvent && (
        <div className="mt-8 flex flex-col justify-between gap-6 border border-primary/30 bg-primary/[0.06] p-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow text-primary">Next event</p>
            <p className="display mt-2 text-4xl">{nextEvent.title}</p>
            <p className="mt-1 text-sm text-ink/60">
              {formatDate(nextEvent.starts_at)}, {formatTime(nextEvent.starts_at)} · {[nextEvent.venue, nextEvent.city].filter(Boolean).join(", ")}
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="display text-6xl">{nextCount}{nextEvent.capacity ? <span className="text-2xl text-ink/40">/{nextEvent.capacity}</span> : null}</p>
              <p className="text-xs text-ink/55">registered</p>
            </div>
            <Button asChild variant="outline" size="sm"><Link href={`/admin/registrations?event=${nextEvent.id}`}>View list <ArrowRight /></Link></Button>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming events" href="/admin/events">
          {(upcomingRes.data ?? []).length ? (
            <ul className="divide-y divide-ink/10">
              {(upcomingRes.data ?? []).map((e) => {
                const prog = e.programmes as unknown as { name: string } | null;
                return (
                  <li key={e.id}>
                    <Link href={`/admin/events/${e.id}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-primary">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{e.title}</p>
                        <p className="truncate text-xs text-ink/45">{prog?.name ?? "No programme"}{!e.published && " · Draft"}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-xs text-ink/70">{formatDate(e.starts_at, { month: "short" })}</p>
                        {e.status !== "scheduled" && <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-primary">{e.status}</p>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink/50">No upcoming events. <Link href="/admin/events/new" className="text-primary underline underline-offset-4">Create one</Link>.</p>
          )}
        </Panel>
        <Panel title="Corporate enquiries" href="/admin/corporate-enquiries">
          {(enquiriesRes.data ?? []).length ? (
            <ul className="divide-y divide-ink/10">
              {(enquiriesRes.data ?? []).map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/corporate-enquiries/${q.id}`} className="block py-3 text-sm hover:text-primary">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate font-semibold">{q.organisation_name}</p>
                      <span className={`eyebrow text-[0.58rem] ${q.status === "new" ? "text-primary" : "text-ink/45"}`}>{q.status.replaceAll("_", " ")}</span>
                    </div>
                    <p className="mt-1 truncate text-ink/55">{q.contact_name}{q.programme_type ? ` · ${q.programme_type}` : ""}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink/50">No corporate enquiries yet.</p>
          )}
        </Panel>
        <Panel title="Latest registrations" href="/admin/registrations">
          {(recentRes.data ?? []).length ? (
            <ul className="divide-y divide-ink/10">
              {(recentRes.data ?? []).map((r) => {
                const ev = r.events as unknown as { title: string } | null;
                return (
                  <li key={r.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{r.full_name}</p>
                      <p className="truncate text-xs text-ink/45">{ev?.title}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs text-primary">{r.reference}</p>
                      <p className="text-xs text-ink/40">{formatDate(r.created_at, { day: "numeric", month: "short", year: undefined })}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink/50">No registrations yet.</p>
          )}
        </Panel>
        <Panel title="Latest messages" href="/admin/messages">
          {(messagesRes.data ?? []).length ? (
            <ul className="divide-y divide-ink/10">
              {(messagesRes.data ?? []).map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages/${m.id}`} className="block py-3 text-sm hover:text-primary">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{m.name}</p>
                      <span className="eyebrow text-[0.58rem] text-ink/45">{m.enquiry_type.replaceAll("_", " ")}</span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-ink/55">{m.message}</p>
                    {m.status === "new" && <span className="mt-1 inline-block bg-primary px-1.5 text-[0.6rem] font-bold uppercase text-on-primary">New</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-sm text-ink/50">No messages yet.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="border hairline bg-surface p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="display text-2xl">{title}</h2>
        <Link href={href} className="eyebrow text-[0.62rem] text-ink/50 hover:text-primary">View all</Link>
      </div>
      {children}
    </section>
  );
}
