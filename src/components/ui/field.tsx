import * as React from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full rounded-none border-0 border-b bg-transparent px-0 py-3 text-base text-ink placeholder:text-ink/30 transition-colors focus:outline-none focus:border-primary hairline aria-[invalid=true]:border-primary";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(base, "h-12", className)} {...props} />
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(base, "min-h-32 resize-y", className)} {...props} />
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select ref={ref} className={cn(base, "h-12 appearance-none pr-8 [&>option]:bg-surface-2", className)} {...props}>
        {children}
      </select>
      <span aria-hidden className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-ink/50">
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" /></svg>
      </span>
    </div>
  )
);
Select.displayName = "Select";

export function Field({
  label,
  name,
  error,
  hint,
  required,
  className,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("block", className)}>
      <label htmlFor={name} className="eyebrow text-ink/55">
        {label}
        {required && <span className="ml-1 text-primary">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="mt-2 text-sm text-primary">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-ink/40">{hint}</p>
      ) : null}
    </div>
  );
}

/** Hidden field that bots fill in and humans never see. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
