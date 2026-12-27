"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitVolunteer } from "@/app/actions";
import { Field, Honeypot, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { VOLUNTEER_ROLES } from "@/lib/constants";
import { err, useFormFeedback } from "./use-form-feedback";

export function VolunteerForm() {
  const [state, action] = useActionState(submitVolunteer, null);
  const formRef = useFormFeedback(state, { toastOnSuccess: false });

  if (state?.ok) {
    return (
      <div role="status" className="bg-accent p-8 text-ink md:p-10">
        <CheckCircle2 className="size-10" />
        <p className="display mt-5 text-5xl">Thank you.</p>
        <p className="mt-3 text-lg">{state.message}</p>
      </div>
    );
  }

  const roleError = err(state, "roles");
  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-7">
      <Honeypot />
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Full name" name="name" required error={err(state, "name")}>
          <Input id="name" name="name" autoComplete="name" required aria-invalid={Boolean(err(state, "name"))} />
        </Field>
        <Field label="Email" name="email" required error={err(state, "email")}>
          <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(err(state, "email"))} />
        </Field>
        <Field label="Phone or WhatsApp" name="phone" required error={err(state, "phone")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" required aria-invalid={Boolean(err(state, "phone"))} />
        </Field>
        <Field label="City" name="city" required error={err(state, "city")}>
          <Input id="city" name="city" autoComplete="address-level2" required aria-invalid={Boolean(err(state, "city"))} />
        </Field>
      </div>
      <fieldset aria-describedby={roleError ? "roles-error" : undefined}>
        <legend className="eyebrow mb-4 text-ink/70">How would you like to help?</legend>
        <div className="flex flex-wrap gap-2">
          {VOLUNTEER_ROLES.map((r) => (
            <label key={r} className="cursor-pointer">
              <input type="checkbox" name="roles" value={r} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center border border-ink/25 px-4 text-sm font-medium text-ink/80 transition-colors hover:border-ink peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                {r}
              </span>
            </label>
          ))}
        </div>
        {roleError && <p id="roles-error" role="alert" className="mt-3 text-sm font-semibold text-red-700">{roleError}</p>}
      </fieldset>
      <Field label="When are you usually free?" name="availability">
        <Select id="availability" name="availability" defaultValue="">
          <option value="">Choose one</option>
          <option>Weekends</option>
          <option>Weekdays</option>
          <option>Weekday evenings</option>
          <option>Special events only</option>
        </Select>
      </Field>
      <Field label="Anything you would like us to know?" name="message">
        <Textarea id="message" name="message" rows={4} maxLength={2000} />
      </Field>
      {state && !state.ok && !state.fieldErrors && <p role="alert" className="border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm">{state.message}</p>}
      <p className="text-sm text-ink/70">We use these details only to contact you about volunteering.</p>
      <SubmitButton size="lg" pendingText="Sending">Offer to help</SubmitButton>
    </form>
  );
}
