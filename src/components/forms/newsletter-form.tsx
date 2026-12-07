"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/app/actions";
import { Honeypot } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function NewsletterForm() {
  const [state, action] = useActionState(subscribeNewsletter, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message);
      ref.current?.reset();
    } else toast.error(state.message);
  }, [state]);

  return (
    <form ref={ref} action={action} className="relative" noValidate>
      <Honeypot />
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={Boolean(state?.fieldErrors?.email)}
          className="h-12 w-full min-w-0 border sm:flex-1 hairline bg-ink/[0.03] px-4 text-ink placeholder:text-ink/35 focus:border-primary focus:outline-none"
        />
        <SubmitButton pendingText="Joining">Subscribe</SubmitButton>
      </div>
      {state && !state.ok && state.fieldErrors?.email && <p className="mt-2 text-sm text-primary">{state.fieldErrors.email}</p>}
    </form>
  );
}
