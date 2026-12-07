"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSettings } from "@/app/admin/actions";
import { SETTINGS_GROUPS } from "@/lib/admin/resources";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageField } from "./record-form";

const inputCls = "w-full border hairline bg-white/[0.03] px-3 text-sm text-bone focus:border-fire focus:outline-none";

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const [state, action] = useActionState(saveSettings, null);
  const router = useRouter();

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(state.message);
      router.refresh();
    } else toast.error(state.message);
  }, [state, router]);

  return (
    <form action={action} className="space-y-12">
      {SETTINGS_GROUPS.map((g) => (
        <fieldset key={g.title} className="border hairline p-5 md:p-7">
          <legend className="display px-2 text-2xl">{g.title}</legend>
          <div className="mt-2 space-y-6">
            {g.fields.map((f) =>
              f.type === "image" ? (
                <ImageField key={f.key} field={{ name: f.key, label: f.label, hint: f.hint }} value={values[f.key] ?? ""} />
              ) : (
                <div key={f.key}>
                  <label htmlFor={f.key} className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-bone/60">{f.label}</label>
                  {f.type === "textarea" ? (
                    <textarea id={f.key} name={f.key} defaultValue={values[f.key] ?? ""} rows={3} className={`${inputCls} py-2.5`} />
                  ) : (
                    <input id={f.key} name={f.key} type={f.type === "url" ? "url" : "text"} defaultValue={values[f.key] ?? ""} className={`${inputCls} h-11`} />
                  )}
                  {f.hint && <p className="mt-1.5 text-xs text-bone/40">{f.hint}</p>}
                </div>
              )
            )}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-0 -mx-4 flex justify-end border-t hairline bg-ink/95 px-4 py-4 backdrop-blur md:mx-0 md:px-0">
        <SubmitButton pendingText="Saving" icon={false}>Save site content</SubmitButton>
      </div>
    </form>
  );
}
