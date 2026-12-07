"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "@/components/brand/social-icons";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { NAV } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function SiteHeader({ logoUrl, instagramUrl }: { logoUrl?: string; instagramUrl: string }) {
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
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-fire focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo",
          scrolled || open ? "border-b hairline bg-ink/85 backdrop-blur-xl" : "bg-gradient-to-b from-ink/70 to-transparent"
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="relative z-[60] shrink-0" aria-label="BURN IT UP! home">
            <Logo src={logoUrl} />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 xl:flex">
            {NAV.slice(0, 7).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative text-[0.78rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:text-bone",
                  isActive(item.href) ? "text-bone" : "text-bone/60"
                )}
              >
                {item.label}
                {isActive(item.href) && <motion.span layoutId="nav-underline" className="absolute -bottom-2 left-0 h-0.5 w-full bg-fire" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/contact" className="hidden text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-bone/60 hover:text-bone xl:block">
              Contact
            </Link>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/community#join">Join the movement</Link>
            </Button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative z-[60] flex h-11 w-11 items-center justify-center xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className="relative block h-3.5 w-7">
                <span className={cn("absolute left-0 top-0 h-0.5 w-full bg-bone transition-all duration-300", open && "top-1.5 rotate-45 bg-fire")} />
                <span className={cn("absolute bottom-0 right-0 h-0.5 bg-bone transition-all duration-300", open ? "bottom-1.5 w-full -rotate-45 bg-fire" : "w-2/3")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink xl:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-1/4 -right-1/4 h-2/3 w-full"
              style={{ background: "radial-gradient(45% 45% at 60% 60%, rgba(232,35,26,0.35), transparent 70%)" }}
            />
            <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center gap-1 pt-20">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "group flex items-baseline gap-4 py-1.5 display text-[clamp(2.4rem,10vw,4rem)] transition-colors",
                      isActive(item.href) ? "text-fire" : "text-bone hover:text-fire"
                    )}
                  >
                    <span className="font-sans text-xs font-bold tracking-widest text-bone/30">0{i + 1}</span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div
              className="container-x relative flex flex-col gap-4 border-t hairline py-6 sm:flex-row sm:items-center sm:justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Button asChild size="lg">
                <Link href="/community#join">
                  Join the movement <ArrowUpRight />
                </Link>
              </Button>
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-bone/60 hover:text-bone">
                <InstagramIcon /> @burnitup_ng
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
