"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { joinCommunity } from "@/app/actions";
import { Field, Honeypot, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { INTERESTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { err, useFormFeedback } from "./use-form-feedback";

export function JoinForm({ defaultInterest }: { defaultInterest?: string }) {
  const [state, action] = useActionState(joinCommunity, null);
  const formRef = useFormFeedback(state, { toastOnSuccess: false });

  if (state?.ok) {
    return (
      <div role="status" className="border border-primary/40 bg-primary/10 p-8">
        <CheckCircle2 className="size-10 text-primary" />
        <p className="display mt-5 text-5xl">Welcome to the community.</p>
        <p className="mt-3 text-ink/70">{state.message}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} noValidate className="relative space-y-7">
      <Honeypot />
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Full name" name="full_name" required error={err(state, "full_name")}>
          <Input id="full_name" name="full_name" autoComplete="name" required aria-invalid={Boolean(err(state, "full_name"))} />
        </Field>
        <Field label="Email" name="email" required error={err(state, "email")}>
          <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(err(state, "email"))} />
        </Field>
        <Field label="Phone" name="phone" error={err(state, "phone")}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" aria-invalid={Boolean(err(state, "phone"))} />
        </Field>
        <Field label="City" name="city">
          <Input id="city" name="city" autoComplete="address-level2" placeholder="e.g. Ota, Lagos, Abeokuta" />
        </Field>
      </div>
      <Field label="Where are you on your journey?" name="fitness_level">
        <Select id="fitness_level" name="fitness_level" defaultValue="">
          <option value="">Choose one</option>
          <option>Just starting out</option>
          <option>Getting back into it</option>
          <option>Training regularly</option>
          <option>Athlete or coach</option>
        </Select>
      </Field>
      <fieldset>
        <legend className="eyebrow mb-4 text-ink/55">What are you into?</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} defaultChecked={defaultInterest === i} className="peer sr-only" />
              <span className={cn("inline-block border hairline px-3.5 py-2 text-sm text-ink/70 transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary hover:border-ink/40")}>
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {state && !state.ok && !state.fieldErrors && <p role="alert" className="border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm">{state.message}</p>}
      <SubmitButton size="lg" pendingText="Joining">Join our community</SubmitButton>
    </form>
  );
}
