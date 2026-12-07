"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitTestimonial } from "@/app/actions";
import { Field, Honeypot, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { err, useFormFeedback } from "./use-form-feedback";

export function TestimonialForm() {
  const [state, action] = useActionState(submitTestimonial, null);
  const formRef = useFormFeedback(state, { toastOnSuccess: false });

  if (state?.ok) {
    return (
      <div role="status" className="flex items-start gap-3 border border-primary/40 bg-primary/10 p-5 text-sm">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
        {state.message}
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-6">
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" name="t_name" required error={err(state, "name")}>
          <Input id="t_name" name="name" autoComplete="name" required aria-invalid={Boolean(err(state, "name"))} />
        </Field>
        <Field label="Event or session" name="context" hint="Optional">
          <Input id="context" name="context" placeholder="e.g. Christmas Edition" />
        </Field>
      </div>
      <Field label="Your experience" name="quote" required error={err(state, "quote")}>
        <Textarea id="quote" name="quote" rows={4} required maxLength={600} aria-invalid={Boolean(err(state, "quote"))} placeholder="What has the community meant to you?" />
      </Field>
      <SubmitButton variant="outline" pendingText="Sending">Share my story</SubmitButton>
    </form>
  );
}
