"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Dumbbell,
  ExternalLink,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Mic,
  Newspaper,
  Settings2,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { signOut } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/content", label: "Site content", icon: Settings2 },
    ],
  },
  {
    title: "Events",
    items: [
      { href: "/admin/events", label: "Events", icon: CalendarDays },
      { href: "/admin/registrations", label: "Registrations", icon: ClipboardList },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/workouts", label: "Workouts", icon: Dumbbell },
      { href: "/admin/talks", label: "Talks", icon: Mic },
      { href: "/admin/articles", label: "Nutrition articles", icon: Newspaper },
      { href: "/admin/stories", label: "Community stories", icon: Sparkles },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote, badge: "testimonials" },
      { href: "/admin/gallery", label: "Photo gallery", icon: ImageIcon },
    ],
  },
  {
    title: "People",
    items: [
      { href: "/admin/coaches", label: "Coaches & experts", icon: UserRound },
      { href: "/admin/partners", label: "Partners & sponsors", icon: Handshake },
      { href: "/admin/members", label: "Members", icon: Users },
    ],
  },
  {
    title: "Inbox",
    items: [
      { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" },
      { href: "/admin/subscribers", label: "Newsletter", icon: Newspaper },
    ],
  },
] as const;

export function AdminShell({ children, email, badges }: { children: React.ReactNode; email: string; badges: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));

  const nav = (
    <nav className="flex flex-1 flex-col gap-7 overflow-y-auto px-4 py-6" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-2 px-3 text-[0.6rem] text-ink/35">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const Icon = item.icon;
              const count = "badge" in item ? badges[item.badge] : 0;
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
      <form action={signOut}>
        <button className="mt-1 flex w-full items-center gap-2 px-3 py-2 text-sm text-ink/60 hover:text-primary">
          <LogOut className="size-4" /> Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-[100svh] bg-paper lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-[100svh] flex-col border-r hairline bg-surface lg:flex">
        <div className="border-b hairline px-6 py-5"><Link href="/admin"><Logo size="sm" /></Link></div>
        {nav}
        {footer}
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b hairline bg-surface/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin"><Logo size="sm" /></Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="flex size-10 items-center justify-center"><Menu className="size-5" /></button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface">
            <div className="flex items-center justify-between border-b hairline px-5 py-4">
              <Logo size="sm" />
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
