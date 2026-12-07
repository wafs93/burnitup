"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DeleteButton({ action, label }: { action: () => Promise<void>; label: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="danger"
      size="sm"
      className="mt-3"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Delete this permanently? This cannot be undone.")) return;
        start(async () => {
          try {
            await action();
          } catch (e) {
            // redirect() throws a special error that Next handles; only toast real failures
            if (e instanceof Error && !e.message.includes("NEXT_REDIRECT")) toast.error(e.message);
            else throw e;
          }
        });
      }}
    >
      {pending ? <Loader2 className="animate-spin" /> : <Trash2 />} {label}
    </Button>
  );
}
