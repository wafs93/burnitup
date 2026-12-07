"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteMediaFile, updateAdminRole } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export function AdminRoleSelect({ userId, value }: { userId: string; value: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <select
      defaultValue={value}
      disabled={pending}
      aria-label="Role"
      onChange={(e) => {
        const role = e.target.value;
        const el = e.currentTarget;
        start(async () => {
          try {
            await updateAdminRole(userId, role);
            toast.success("Role updated");
            router.refresh();
          } catch (err) {
            el.value = value;
            toast.error(err instanceof Error ? err.message : "Update failed");
          }
        });
      }}
      className="h-8 border hairline bg-surface-2 px-2 text-xs font-semibold uppercase tracking-wide focus:border-primary focus:outline-none"
    >
      <option value="owner">Owner</option>
      <option value="editor">Editor</option>
    </select>
  );
}

export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          toast.error("Could not copy. Select the text and copy it manually.");
        }
      }}
      className={cn("inline-flex items-center gap-1.5 border hairline bg-surface-2 px-2.5 py-1.5 text-xs text-ink/70 hover:border-primary hover:text-ink", className)}
    >
      {done ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />} {done ? "Copied" : label}
    </button>
  );
}

export function DeleteMediaButton({ path }: { path: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Delete this file permanently? Any page still using it will show an empty image.")) return;
        start(async () => {
          try {
            await deleteMediaFile(path);
            toast.success("File deleted");
            router.refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Delete failed");
          }
        });
      }}
      className="inline-flex items-center gap-1.5 border hairline px-2.5 py-1.5 text-xs text-ink/60 hover:border-primary hover:text-primary disabled:opacity-50"
    >
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />} Delete
    </button>
  );
}
