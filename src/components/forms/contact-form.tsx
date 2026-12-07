"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitContact } from "@/app/actions";
import { Field, Honeypot, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ENQUIRY_OPTIONS } from "@/lib/constants";
import { err, useFormFeedback } from "./use-form-feedback";

export function ContactForm({ defaultType = "general", compact = false }: { defaultType?: string; compact?: boolean }) {
  const [state, action] = useActionState(submitContact, null);
  const formRef = useFormFeedback(state);

  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-7">
      <Honeypot />
      {state?.ok && (
        <div role="status" className="flex items-start gap-3 border border-primary/40 bg-primary/10 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
          {state.message}
        </div>
      )}
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Name" name="name" required error={err(state, "name")}>
          <Input id="name" name="name" autoComplete="name" required aria-invalid={Boolean(err(state, "name"))} />
        </Field>
        <Field label="Email" name="email" required error={err(state, "email")}>
          <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(err(state, "email"))} />
        </Field>
        <Field label="Phone" name="phone" error={err(state, "phone")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" aria-invalid={Boolean(err(state, "phone"))} />
        </Field>
        <Field label="Organisation" name="organisation" hint={compact ? undefined : "For partnership and sponsorship enquiries"}>
          <Input id="organisation" name="organisation" autoComplete="organization" />
        </Field>
      </div>
      <Field label="Enquiry type" name="enquiry_type" required error={err(state, "enquiry_type")}>
        <Select id="enquiry_type" name="enquiry_type" defaultValue={defaultType}>
          {ENQUIRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Select>
      </Field>
      <Field label="Message" name="message" required error={err(state, "message")}>
        <Textarea id="message" name="message" required rows={compact ? 4 : 6} aria-invalid={Boolean(err(state, "message"))} />
      </Field>
      <SubmitButton size="lg" pendingText="Sending">Send message</SubmitButton>
    </form>
  );
}
