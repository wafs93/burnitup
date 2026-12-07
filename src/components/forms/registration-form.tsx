"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { registerForEvent } from "@/app/actions";
import { Field, Honeypot, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { err, useFormFeedback } from "./use-form-feedback";

type Option = { id: string; slug: string; title: string; dateLabel: string };

export function RegistrationForm({ events, defaultEventId }: { events: Option[]; defaultEventId?: string }) {
  const [state, action] = useActionState(registerForEvent, null);
  const formRef = useFormFeedback(state, { resetOnSuccess: false, toastOnSuccess: false });
  const router = useRouter();

  useEffect(() => {
    if (state?.ok && state.data?.reference) {
      const form = formRef.current;
      const eventId = form ? new FormData(form).get("event_id") : defaultEventId;
      const slug = events.find((e) => e.id === eventId)?.slug ?? events[0]?.slug;
      const params = new URLSearchParams({ ref: state.data.reference, name: state.data.name ?? "" });
      if (state.data.already) params.set("already", "1");
      router.push(`/events/${slug}/confirmed?${params.toString()}`);
    }
  }, [state, router, events, defaultEventId, formRef]);

  if (events.length === 0) {
    return <p className="text-ink/60">Registration opens when the next event is announced.</p>;
  }

  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-7">
      <Honeypot />
      <Field label="Event" name="event_id" required error={err(state, "event_id")}>
        <Select id="event_id" name="event_id" defaultValue={defaultEventId ?? events[0].id} aria-invalid={Boolean(err(state, "event_id"))}>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} · {e.dateLabel}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Full name" name="full_name" required error={err(state, "full_name")}>
        <Input id="full_name" name="full_name" autoComplete="name" required placeholder="Your full name" aria-invalid={Boolean(err(state, "full_name"))} />
      </Field>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Email" name="email" required error={err(state, "email")}>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" aria-invalid={Boolean(err(state, "email"))} />
        </Field>
        <Field label="Phone number" name="phone" required error={err(state, "phone")}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="0803 000 0000" aria-invalid={Boolean(err(state, "phone"))} />
        </Field>
      </div>
      {state && !state.ok && !state.fieldErrors && (
        <p role="alert" className="border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm">{state.message}</p>
      )}
      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs text-ink/40">We only use your details to manage your place at this event.</p>
        <SubmitButton size="lg" pendingText="Securing your spot">Register</SubmitButton>
      </div>
    </form>
  );
}
