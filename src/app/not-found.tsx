import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <main className="grain relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(40% 40% at 50% 60%, rgba(232,35,26,0.3), transparent 70%)" }} />
      <Link href="/" className="relative mb-12"><Logo /></Link>
      <p className="display relative text-[clamp(7rem,30vw,18rem)] leading-[0.8] text-outline-fire">404</p>
      <h1 className="display relative mt-6 text-5xl">This page skipped leg day.</h1>
      <p className="relative mt-4 max-w-md text-bone/60">The page you are looking for doesn&apos;t exist or has moved.</p>
      <div className="relative mt-10 flex flex-wrap justify-center gap-3">
        <Button asChild><Link href="/">Back home</Link></Button>
        <Button asChild variant="outline"><Link href="/events">See events</Link></Button>
      </div>
    </main>
  );
}
