"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div data-brand="ffp">
      <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow text-primary">Something went wrong</p>
        <h1 className="display mt-4 text-5xl">Let&apos;s take a breather.</h1>
        <p className="mt-4 max-w-md text-ink/65">We hit a problem loading this page. Please try again.</p>
        <Button className="mt-8" onClick={reset}>Try again</Button>
      </main>
    </div>
  );
}
