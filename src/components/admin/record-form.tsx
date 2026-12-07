"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, X } from "lucide-react";
import type { FieldDef } from "@/lib/admin/resources";
import type { ActionState } from "@/lib/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

export type RefOptions = Record<string, { value: string; label: string }[]>;

const inputCls =
  "w-full border hairline bg-ink/[0.03] px-3 text-sm text-ink placeholder:text-ink/30 focus:border-primary focus:outline-none disabled:opacity-60 aria-[invalid=true]:border-primary";

export function RecordForm({
  fields,
  values,
  refOptions,
  action,
  submitLabel,
}: {
  fields: FieldDef[];
  values: Record<string, unknown>;
  refOptions: RefOptions;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state && !state.ok) toast.error(state.message);
  }, [state]);

  const editable = fields.some((f) => !f.readOnly);

  return (
    <form action={formAction} className="grid gap-x-6 gap-y-7 md:grid-cols-2" noValidate>
      {fields.map((f) => (
        <div key={f.name} className={cn(f.half ? "md:col-span-1" : "md:col-span-2")}>
          <FieldInput field={f} value={values[f.name]} options={refOptions[f.name] ?? f.options} error={state && !state.ok ? state.fieldErrors?.[f.name] : undefined} />
        </div>
      ))}
      {state && !state.ok && (
        <p role="alert" className="border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm md:col-span-2">{state.message}</p>
      )}
      {editable && (
        <div className="sticky bottom-0 -mx-4 flex justify-end border-t hairline bg-paper/95 px-4 py-4 backdrop-blur md:col-span-2 md:mx-0 md:px-0">
          <SubmitButton pendingText="Saving" icon={false}>{submitLabel}</SubmitButton>
        </div>
      )}
    </form>
  );
}

function Label({ field }: { field: FieldDef }) {
  return (
    <label htmlFor={field.name} className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/60">
      {field.label}
      {field.required && <span className="ml-1 text-primary">*</span>}
    </label>
  );
}

function Help({ field, error }: { field: FieldDef; error?: string }) {
  if (error) return <p role="alert" className="mt-1.5 text-xs text-primary">{error}</p>;
  if (field.hint) return <p className="mt-1.5 text-xs text-ink/40">{field.hint}</p>;
  return null;
}

function FieldInput({ field, value, options, error }: { field: FieldDef; value: unknown; options?: { value: string; label: string }[]; error?: string }) {
  const str = value == null ? "" : String(value);
  const common = { id: field.name, name: field.name, disabled: field.readOnly, "aria-invalid": Boolean(error) };

  if (field.readOnly) {
    return (
      <div>
        <Label field={field} />
        <div className={cn("whitespace-pre-wrap border hairline bg-ink/[0.02] px-3 py-2.5 text-sm text-ink/85", !str && "text-ink/30")}>
          {field.type === "ref" ? options?.find((o) => o.value === str)?.label ?? str : str || "Not provided"}
        </div>
      </div>
    );
  }

  switch (field.type) {
    case "textarea":
    case "longtext":
      return (
        <div>
          <Label field={field} />
          <textarea {...common} defaultValue={str} rows={field.type === "longtext" ? 9 : 4} placeholder={field.placeholder} className={cn(inputCls, "py-2.5 leading-relaxed")} />
          <Help field={field} error={error} />
        </div>
      );
    case "boolean":
      return (
        <div>
          <label className="flex cursor-pointer items-center gap-3 border hairline px-3 py-3">
            <input type="checkbox" name={field.name} defaultChecked={Boolean(value)} className="peer sr-only" />
            <span className="relative h-5 w-9 shrink-0 rounded-full bg-ink/15 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-ink after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary" />
            <span className="text-sm">{field.label}</span>
          </label>
          <Help field={field} error={error} />
        </div>
      );
    case "select":
    case "ref":
      return (
        <div>
          <Label field={field} />
          <select {...common} defaultValue={str} className={cn(inputCls, "h-11 bg-surface-2")}>
            {(field.type === "ref" || !field.required) && <option value="">{field.required ? "Choose" : field.emptyLabel ?? (field.type === "ref" ? "None" : "Choose")}</option>}
            {options?.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <Help field={field} error={error} />
        </div>
      );
    case "multi":
      return <MultiField field={field} value={(value as string[]) ?? []} options={options ?? []} />;
    case "image":
      return <ImageField field={field} value={str} error={error} />;
    default:
      return (
        <div>
          <Label field={field} />
          <input
            {...common}
            type={field.type === "number" ? "number" : field.type === "datetime" ? "datetime-local" : field.type === "url" ? "url" : field.type === "email" ? "email" : "text"}
            defaultValue={str}
            placeholder={field.placeholder}
            className={cn(inputCls, "h-11")}
          />
          <Help field={field} error={error} />
        </div>
      );
  }
}

function MultiField({ field, value, options }: { field: FieldDef; value: string[]; options: { value: string; label: string }[] }) {
  return (
    <fieldset>
      <legend className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/60">{field.label}</legend>
      {options.length ? (
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o.value} className="cursor-pointer">
              <input type="checkbox" name={field.name} value={o.value} defaultChecked={value.includes(o.value)} className="peer sr-only" />
              <span className="inline-block border hairline px-3 py-1.5 text-sm text-ink/70 transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary">
                {o.label}
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink/40">Nothing to choose from yet.</p>
      )}
    </fieldset>
  );
}

export function ImageField({ field, value, error }: { field: Pick<FieldDef, "name" | "label" | "required" | "hint">; value: string; error?: string }) {
  const [preview, setPreview] = useState<string>(value);
  const [cleared, setCleared] = useState(false);

  return (
    <div>
      <Label field={field as FieldDef} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative h-28 w-full shrink-0 overflow-hidden border hairline bg-surface-2 sm:w-44">
          {preview && !cleared ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-ink/30"><ImagePlus className="size-6" /></div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input type="hidden" name={field.name} value={value} />
          <input type="hidden" name={`${field.name}__clear`} value={cleared ? "1" : ""} />
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 border hairline px-4 text-sm hover:border-primary">
            <ImagePlus className="size-4 text-primary" /> {preview && !cleared ? "Replace image" : "Upload image"}
            <input
              type="file"
              name={`${field.name}__file`}
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setPreview(URL.createObjectURL(f));
                  setCleared(false);
                }
              }}
            />
          </label>
          {preview && !cleared && (
            <button type="button" onClick={() => setCleared(true)} className="inline-flex items-center gap-1 self-start text-xs text-ink/50 hover:text-primary">
              <X className="size-3" /> Remove image
            </button>
          )}
        </div>
      </div>
      <Help field={field as FieldDef} error={error} />
    </div>
  );
}
