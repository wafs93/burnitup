"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { OrgLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured) return setError("Supabase is not configured. Add the environment variables first.");
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    if (error) {
      setError(error.message === "Invalid login credentials" ? "Incorrect email or password." : error.message);
      setLoading(false);
      return;
    }
    const next = params.get("next");
    router.replace(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-5">
      <div>
        <label htmlFor="email" className="eyebrow text-ink/55">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full border hairline bg-ink/[0.03] px-4 focus:border-primary focus:outline-none" />
      </div>
      <div>
        <label htmlFor="password" className="eyebrow text-ink/55">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-2 h-12 w-full border hairline bg-ink/[0.03] px-4 focus:border-primary focus:outline-none" />
      </div>
      {error && <p role="alert" className="border-l-2 border-primary bg-primary/10 px-3 py-2 text-sm">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="animate-spin" /> : <Lock />} Sign in
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <main data-brand="ffp" className="relative flex min-h-[100svh] bg-paper text-ink items-center justify-center overflow-hidden px-5">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(40% 40% at 50% 30%, color-mix(in srgb, var(--brand-primary) calc(25% * var(--glow-strength)), transparent), transparent 70%)" }} />
      <div className="relative w-full max-w-sm">
        <OrgLogo />
        <h1 className="display mt-10 text-5xl">Team dashboard</h1>
        <p className="mt-2 text-sm text-ink/55">Fit For Purpose Wellness Initiative. Sign in to manage events, programmes, enquiries and site content.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
