"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  ExternalLink,
  FolderOpen,
  Handshake,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Mic,
  Newspaper,
  Settings2,
  ShieldCheck,
  Sparkles,
  Tags,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { OrgLogo } from "@/components/brand/logo";
import { signOut } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: string; ownerOnly?: boolean };

const GROUPS: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Organisation",
    items: [
      { href: "/admin/content?tab=organisation", label: "About & brand", icon: Building2 },
      { href: "/admin/content?tab=home", label: "Parent homepage", icon: Layers },
    ],
  },
  {
    title: "Events",
    items: [
      { href: "/admin/events", label: "Events", icon: CalendarDays },
      { href: "/admin/registrations", label: "Registrations", icon: ClipboardList },
      { href: "/admin/event-categories", label: "Event categories", icon: Tags },
    ],
  },
  {
    title: "Programmes",
    items: [
      { href: "/admin/programmes", label: "Programmes", icon: Sparkles },
      { href: "/admin/content?tab=burnitup", label: "BURN IT UP! page", icon: Layers },
      { href: "/admin/workouts", label: "Workouts", icon: Dumbbell },
    ],
  },
  {
    title: "Corporate",
    items: [
      { href: "/admin/corporate-enquiries", label: "Corporate enquiries", icon: Inbox, badge: "enquiries" },
      { href: "/admin/corporate-services", label: "Corporate services", icon: Briefcase },
      { href: "/admin/corporate-clients", label: "Confirmed clients", icon: ShieldCheck },
      { href: "/admin/content?tab=corporate", label: "Corporate page", icon: Layers },
    ],
  },
  {
    title: "People",
    items: [
      { href: "/admin/coaches", label: "Coaches & experts", icon: UserRound },
      { href: "/admin/talks", label: "Talks", icon: Mic },
      { href: "/admin/partners", label: "Partners", icon: Handshake },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/articles", label: "Nutrition & wellness", icon: Newspaper },
      { href: "/admin/media", label: "Media library", icon: FolderOpen },
    ],
  },
  {
    title: "Community",
    items: [
      { href: "/admin/members", label: "Members", icon: Users },
      { href: "/admin/stories", label: "Community stories", icon: Sparkles },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote, badge: "testimonials" },
      { href: "/admin/gallery", label: "Photo gallery", icon: ImageIcon },
    ],
  },
  {
    title: "Inbox",
    items: [
      { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" },
      { href: "/admin/subscribers", label: "Newsletter", icon: Newspaper },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/content?tab=contact", label: "Contact & social", icon: Settings2 },
      { href: "/admin/admins", label: "Admins", icon: ShieldCheck, ownerOnly: true },
    ],
  },
];

export function AdminShell({ children, email, isOwner, badges }: { children: React.ReactNode; email: string; isOwner: boolean; badges: Record<string, number> }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname, search]);

  const active = (href: string) => {
    const [path, query] = href.split("?");
    if (query) return pathname === path && `tab=${search.get("tab") ?? "organisation"}` === query;
    return path === "/admin" ? pathname === "/admin" : pathname === path || pathname.startsWith(path + "/");
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-7 overflow-y-auto px-4 py-6" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-2 px-3 text-[0.6rem] text-ink/35">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.filter((item) => !item.ownerOnly || isOwner).map((item) => {
              const Icon = item.icon;
              const count = item.badge ? badges[item.badge] ?? 0 : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-sm transition-colors",
                      active(item.href) ? "bg-primary/15 text-ink [&_svg]:text-primary" : "text-ink/60 hover:bg-ink/5 hover:text-ink"
                    )}
                  >
                    <Icon className="size-4" />
                    <span className="flex-1">{item.label}</span>
                    {count > 0 && <span className="min-w-5 bg-primary px-1.5 text-center text-[0.65rem] font-bold leading-5 text-on-primary">{count}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t hairline p-4">
      <Link href="/" target="_blank" className="flex items-center gap-2 px-3 py-2 text-sm text-ink/60 hover:text-ink">
        <ExternalLink className="size-4" /> View website
      </Link>
      <p className="truncate px-3 pt-2 text-xs text-ink/40">{email}</p>
      <p className="px-3 text-[0.65rem] uppercase tracking-wider text-ink/35">{isOwner ? "Owner" : "Editor"}</p>
      <form action={signOut}>
        <button className="mt-1 flex w-full items-center gap-2 px-3 py-2 text-sm text-ink/60 hover:text-primary">
          <LogOut className="size-4" /> Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div data-brand="ffp" className="min-h-[100svh] bg-paper text-ink lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-[100svh] flex-col border-r hairline bg-surface lg:flex">
        <div className="border-b hairline px-6 py-5"><Link href="/admin" aria-label="Dashboard"><OrgLogo size="sm" /></Link></div>
        {nav}
        {footer}
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b hairline bg-surface/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" aria-label="Dashboard"><OrgLogo size="sm" /></Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="flex size-10 items-center justify-center"><Menu className="size-5" /></button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface">
            <div className="flex items-center justify-between border-b hairline px-5 py-4">
              <OrgLogo size="sm" />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-10 items-center justify-center"><X className="size-5" /></button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
