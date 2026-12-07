"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "@/components/brand/social-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

function useHeaderState() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  return { open, setOpen, scrolled, isActive };
}

function SkipLink() {
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
      Skip to content
    </a>
  );
}

function MenuButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative z-[60] flex h-11 w-11 items-center justify-center xl:hidden"
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? "Close menu" : "Open menu"}
    >
      <span className="relative block h-3.5 w-7">
        <span className={cn("absolute left-0 top-0 h-0.5 w-full bg-ink transition-all duration-300", open && "top-1.5 rotate-45 bg-primary")} />
        <span className={cn("absolute bottom-0 right-0 h-0.5 bg-ink transition-all duration-300", open ? "bottom-1.5 w-full -rotate-45 bg-primary" : "w-2/3")} />
      </span>
    </button>
  );
}

function MobileMenu({
  open,
  nav,
  isActive,
  cta,
  secondary,
  footer,
}: {
  open: boolean;
  nav: readonly NavItem[];
  isActive: (href: string) => boolean;
  cta: NavItem;
  secondary?: NavItem;
  footer?: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper xl:hidden"
          initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
          exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reduce ? 0.15 : 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div aria-hidden className="glow-primary pointer-events-none absolute -bottom-1/4 -right-1/4 h-2/3 w-full" />
          <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center gap-0.5 pb-6 pt-28">
            {nav.map((item, i) => (
              <motion.div
                key={item.href}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "group flex items-baseline gap-4 py-1.5 display text-[clamp(2rem,8.5vw,3.6rem)] transition-colors",
                    isActive(item.href) ? "text-primary" : "text-ink hover:text-primary"
                  )}
                >
                  <span className="font-sans text-xs font-bold tracking-widest text-ink/30">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </nav>
          <motion.div
            className="container-x relative flex flex-col gap-4 border-t hairline py-6 sm:flex-row sm:items-center sm:justify-between"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href={cta.href}>
                  {cta.label} <ArrowUpRight />
                </Link>
              </Button>
              {secondary && (
                <Button asChild size="lg" variant="outline">
                  <Link href={secondary.href}>{secondary.label}</Link>
                </Button>
              )}
            </div>
            {footer}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------------------------------------------------------- */
/* Fit For Purpose (parent)                                          */
/* ---------------------------------------------------------------- */

export function FfpHeader({
  logo,
  nav,
  cta,
  secondary,
  strapline,
}: {
  logo: React.ReactNode;
  nav: readonly NavItem[];
  cta: NavItem;
  secondary: NavItem;
  strapline: string;
}) {
  const { open, setOpen, scrolled, isActive } = useHeaderState();
  const desktop = nav.filter((n) => n.href !== "/" && n.href !== "/contact");
  const contact = nav.find((n) => n.href === "/contact");

  return (
    <>
      <SkipLink />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo",
          scrolled || open ? "border-b hairline bg-paper/90 backdrop-blur-xl" : "bg-paper/0"
        )}
      >
        <div className={cn("hidden overflow-hidden border-b hairline transition-all duration-500 md:block", scrolled ? "max-h-0 border-transparent" : "max-h-10")}>
          <div className="container-x flex h-9 items-center justify-between text-xs text-ink/60">
            <p>{strapline}</p>
            <div className="flex items-center gap-6">
              <Link href="/burnitup" className="hover:text-primary">Home of BURN IT UP!</Link>
              {contact && <Link href={contact.href} className="hover:text-primary">{contact.label}</Link>}
              <Link href={secondary.href} className="font-semibold text-ink hover:text-primary">{secondary.label}</Link>
            </div>
          </div>
        </div>
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="relative z-[60] shrink-0 text-ink" aria-label="Home">
            {logo}
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 xl:flex 2xl:gap-8">
            {desktop.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn("relative whitespace-nowrap text-[0.84rem] font-medium transition-colors hover:text-primary", isActive(item.href) ? "text-ink" : "text-ink/65")}
              >
                {item.label}
                {isActive(item.href) && <motion.span layoutId="ffp-nav-underline" className="absolute -bottom-2 left-0 h-px w-full bg-primary" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
            <MenuButton open={open} onClick={() => setOpen((v) => !v)} />
          </div>
        </div>
      </header>
      <MobileMenu open={open} nav={nav} isActive={isActive} cta={cta} secondary={secondary} />
    </>
  );
}

/* ---------------------------------------------------------------- */
/* BURN IT UP! (programme)                                           */
/* ---------------------------------------------------------------- */

export function BurnHeader({
  logo,
  nav,
  instagramUrl,
  instagramHandle,
  parentName,
}: {
  logo: React.ReactNode;
  nav: readonly NavItem[];
  instagramUrl: string;
  instagramHandle: string;
  parentName: string;
}) {
  const { open, setOpen, scrolled, isActive } = useHeaderState();
  const cta = { href: "/community#join", label: "Join the movement" };

  return (
    <>
      <SkipLink />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo",
          scrolled || open ? "border-b hairline bg-paper/85 backdrop-blur-xl" : "bg-gradient-to-b from-paper/70 to-transparent"
        )}
      >
        <div className={cn("overflow-hidden border-b hairline transition-all duration-500", scrolled ? "max-h-0 border-transparent" : "max-h-10")}>
          <div className="container-x flex h-8 items-center justify-between gap-4">
            <p className="eyebrow truncate text-[0.6rem] text-ink/60">A {parentName} initiative</p>
            <Link href="/" className="inline-flex shrink-0 items-center gap-1.5 eyebrow text-[0.6rem] text-ink/60 transition-colors hover:text-primary">
              <ArrowLeft className="size-3" /> <span className="hidden sm:inline">Visit</span> Fit For Purpose
            </Link>
          </div>
        </div>
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Link href="/burnitup" className="relative z-[60] shrink-0" aria-label="BURN IT UP! home">
            {logo}
          </Link>

          <nav aria-label="BURN IT UP!" className="hidden items-center gap-7 xl:flex">
            {nav.slice(1, -1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative text-[0.78rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:text-ink",
                  isActive(item.href) ? "text-ink" : "text-ink/60"
                )}
              >
                {item.label}
                {isActive(item.href) && <motion.span layoutId="burn-nav-underline" className="absolute -bottom-2 left-0 h-0.5 w-full bg-primary" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/contact" className="hidden text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-ink/60 hover:text-ink xl:block">
              Contact
            </Link>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
            <MenuButton open={open} onClick={() => setOpen((v) => !v)} />
          </div>
        </div>
      </header>
      <MobileMenu
        open={open}
        nav={[...nav, { href: "/", label: "Fit For Purpose" }]}
        isActive={isActive}
        cta={cta}
        footer={
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-ink/60 hover:text-ink">
            <InstagramIcon /> {instagramHandle}
          </a>
        }
      />
    </>
  );
}
