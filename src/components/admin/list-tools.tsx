"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { updateField } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export type FilterBarItem = { param: string; label: string; options: { value: string; label: string }[] };

export function FilterBar({ filters = [] }: { filters?: FilterBarItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function push(key: string, value: string) {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    p.delete("page");
    p.delete("saved");
    p.delete("deleted");
    router.push(`${pathname}?${p.toString()}`);
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <form
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          push("q", String(new FormData(e.currentTarget).get("q") ?? ""));
        }}
      >
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
        <input
          name="q"
          defaultValue={params.get("q") ?? ""}
          placeholder="Search"
          aria-label="Search"
          className="h-10 w-full border hairline bg-ink/[0.03] pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
        />
      </form>
      {filters.map((f) => (
        <select
          key={f.param}
          aria-label={f.label}
          value={params.get(f.param) ?? ""}
          onChange={(e) => push(f.param, e.target.value)}
          className="h-10 border hairline bg-surface-2 px-3 text-sm focus:border-primary focus:outline-none sm:w-56"
        >
          <option value="">{f.label}</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}

export function InlineSelect({
  resource,
  id,
  field,
  value,
  options,
}: {
  resource: string;
  id: string;
  field: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <select
      defaultValue={value}
      disabled={pending}
      aria-label={field}
      onChange={(e) => {
        const v = e.target.value;
        start(async () => {
          try {
            await updateField(resource, id, field, v);
            toast.success("Updated");
            router.refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Update failed");
          }
        });
      }}
      className={cn(
        "h-8 border hairline bg-surface-2 px-2 text-xs font-semibold uppercase tracking-wide focus:border-primary focus:outline-none",
        value === "attended" && "text-green-500",
        (value === "cancelled" || value === "closed" || value === "archived") && "text-ink/40",
        (value === "new" || value === "postponed") && "text-primary",
        value === "confirmed" && "text-green-500"
      )}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function FlashToast() {
  const params = useSearchParams();
  useEffect(() => {
    if (params.get("saved")) toast.success("Saved. The website is updated.");
    if (params.get("deleted")) toast.success("Deleted.");
  }, [params]);
  return null;
}
