"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitCorporateEnquiry } from "@/app/actions";
import { Field, Honeypot, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { err, useFormFeedback } from "./use-form-feedback";

export function CorporateForm({ programmeTypes }: { programmeTypes: string[] }) {
  const [state, action] = useActionState(submitCorporateEnquiry, null);
  const formRef = useFormFeedback(state, { toastOnSuccess: false });

  if (state?.ok) {
    return (
      <div role="status" className="border border-primary/40 bg-primary/[0.07] p-8">
        <CheckCircle2 className="size-10 text-primary" />
        <p className="display mt-5 text-4xl md:text-5xl">Enquiry received.</p>
        <p className="mt-3 max-w-lg text-ink/75">{state.message}</p>
      </div>
    );
  }

  const options = [...programmeTypes, "Not sure yet"];

  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-7" aria-label="Corporate wellness enquiry">
      <Honeypot />
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Organisation name" name="organisation_name" required error={err(state, "organisation_name")}>
          <Input id="organisation_name" name="organisation_name" autoComplete="organization" required aria-invalid={Boolean(err(state, "organisation_name"))} />
        </Field>
        <Field label="Contact person" name="contact_name" required error={err(state, "contact_name")}>
          <Input id="contact_name" name="contact_name" autoComplete="name" required aria-invalid={Boolean(err(state, "contact_name"))} />
        </Field>
        <Field label="Work email" name="email" required error={err(state, "email")}>
          <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(err(state, "email"))} />
        </Field>
        <Field label="Phone" name="phone" error={err(state, "phone")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" aria-invalid={Boolean(err(state, "phone"))} />
        </Field>
        <Field label="Programme type" name="programme_type" required error={err(state, "programme_type")}>
          <Select id="programme_type" name="programme_type" defaultValue="" required aria-invalid={Boolean(err(state, "programme_type"))}>
            <option value="" disabled>Choose one</option>
            {options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </Select>
        </Field>
        <Field label="Team size" name="team_size" hint="Optional, e.g. 40 or 100 to 250" error={err(state, "team_size")}>
          <Input id="team_size" name="team_size" inputMode="numeric" aria-invalid={Boolean(err(state, "team_size"))} />
        </Field>
      </div>
      <Field label="What would you like to achieve?" name="message" required error={err(state, "message")}>
        <Textarea id="message" name="message" required rows={5} aria-invalid={Boolean(err(state, "message"))} placeholder="Tell us about your team, goals, preferred dates and location." />
      </Field>
      {state && !state.ok && !state.fieldErrors && (
        <p role="alert" className="border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm">{state.message}</p>
      )}
      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs text-ink/55">We use these details only to respond to your enquiry.</p>
        <SubmitButton size="lg" pendingText="Sending">Send enquiry</SubmitButton>
      </div>
    </form>
  );
}
