"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSettings } from "@/app/admin/actions";
import { getSettingsTab, type SettingField } from "@/lib/admin/resources";
import { SubmitButton } from "@/components/ui/submit-button";
import { ImageField } from "./record-form";

const inputCls = "w-full border hairline bg-ink/[0.03] px-3 text-sm text-ink focus:border-primary focus:outline-none";

export function SettingsForm({ tabKey, values }: { tabKey: string; values: Record<string, string> }) {
  const tab = getSettingsTab(tabKey);
  const [state, action] = useActionState(saveSettings.bind(null, tab.key), null);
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
      {tab.sections.map((g) => (
        <fieldset key={g.title} className="border hairline p-5 md:p-7">
          <legend className="display px-2 text-2xl">{g.title}</legend>
          <div className="mt-2 space-y-6">
            {g.fields.map((f) =>
              f.type === "image" ? (
                <ImageField key={f.key} field={{ name: f.key, label: f.label, hint: f.hint }} value={values[f.key] ?? ""} />
              ) : (
                <div key={f.key}>
                  <label htmlFor={f.key} className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/60">{f.label}</label>
                  {f.type === "textarea" ? (
                    <textarea id={f.key} name={f.key} defaultValue={values[f.key] ?? ""} rows={4} className={`${inputCls} py-2.5 leading-relaxed`} />
                  ) : f.type === "color" ? (
                    <ColorInput field={f} value={values[f.key] ?? ""} />
                  ) : (
                    <input id={f.key} name={f.key} type={f.type === "url" ? "url" : "text"} defaultValue={values[f.key] ?? ""} className={`${inputCls} h-11`} />
                  )}
                  {f.hint && <p className="mt-1.5 text-xs text-ink/40">{f.hint}</p>}
                </div>
              )
            )}
          </div>
        </fieldset>
      ))}
      <div className="sticky bottom-0 -mx-4 flex justify-end border-t hairline bg-paper/95 px-4 py-4 backdrop-blur md:mx-0 md:px-0">
        <SubmitButton pendingText="Saving" icon={false}>Save {tab.title.toLowerCase()}</SubmitButton>
      </div>
    </form>
  );
}

function ColorInput({ field, value }: { field: SettingField; value: string }) {
  const [v, setV] = useState(value);
  const valid = /^#[0-9a-f]{6}$/i.test(v);
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        aria-label={`${field.label} picker`}
        value={valid ? v : "#888888"}
        onChange={(e) => setV(e.target.value)}
        className="h-11 w-14 shrink-0 cursor-pointer border hairline bg-transparent p-1"
      />
      <input id={field.key} name={field.key} value={v} onChange={(e) => setV(e.target.value.trim())} placeholder="Blank keeps the temporary palette" className={`${inputCls} h-11 font-mono`} />
      {v && (
        <button type="button" onClick={() => setV("")} className="shrink-0 text-xs text-ink/50 hover:text-primary">Clear</button>
      )}
    </div>
  );
}
