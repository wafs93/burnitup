"use client";

import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "./button";

export function SubmitButton({
  children,
  pendingText = "Sending",
  icon = true,
  ...props
}: ButtonProps & { pendingText?: string; icon?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} {...props}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          {pendingText}
        </>
      ) : (
        <>
          {children}
          {icon && <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />}
        </>
      )}
    </Button>
  );
}
