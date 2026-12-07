"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { ActionState } from "@/lib/types";

/** Shows toasts for a server action result and resets the form on success. */
export function useFormFeedback(state: ActionState, opts: { resetOnSuccess?: boolean; toastOnSuccess?: boolean } = {}) {
  const formRef = useRef<HTMLFormElement>(null);
  const { resetOnSuccess = true, toastOnSuccess = true } = opts;

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      if (toastOnSuccess) toast.success(state.message);
      if (resetOnSuccess) formRef.current?.reset();
    } else {
      toast.error(state.message);
      const firstError = state.fieldErrors && Object.keys(state.fieldErrors)[0];
      if (firstError) formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
    }
  }, [state, resetOnSuccess, toastOnSuccess]);

  return formRef;
}

export function err(state: ActionState, key: string) {
  return state && !state.ok ? state.fieldErrors?.[key] : undefined;
}
