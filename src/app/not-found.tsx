import Link from "next/link";
import { Button } from "@/components/ui/button";
import { OrgLogo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div data-brand="ffp">
      <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
        <div aria-hidden className="glow-primary pointer-events-none absolute inset-0" />
        <Link href="/" className="relative mb-12 text-ink" aria-label="Home"><OrgLogo /></Link>
        <p className="display relative text-[clamp(6rem,24vw,14rem)] leading-[0.85] text-primary">404</p>
        <h1 className="display relative mt-6 text-4xl md:text-5xl">We can&apos;t find that page.</h1>
        <p className="relative mt-4 max-w-md text-ink/65">The page you are looking for doesn&apos;t exist or has moved.</p>
        <div className="relative mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/">Back home</Link></Button>
          <Button asChild variant="outline"><Link href="/events">See events</Link></Button>
        </div>
      </main>
    </div>
  );
}
