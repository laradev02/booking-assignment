"use client";

import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
} from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: ReactNode;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedById = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  const inputClasses = [
    "border border-line bg-white px-4 py-3 text-body text-ink placeholder:text-muted",
    "focus:outline-none focus:ring-2 focus:ring-ink/30",
    error ? "border-danger" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className="flex flex-col gap-2.5" htmlFor={inputId}>
      {/* Small/Semibold/Sans, Neutrals-400 */}
      <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">{label}</span>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedById}
        className={inputClasses}
        {...rest}
      />
      {error ? (
        <span id={`${inputId}-error`} className="text-eyebrow normal-case text-danger">
          {error}
        </span>
      ) : hint ? (
        <span id={`${inputId}-hint`} className="text-eyebrow normal-case text-muted">
          {hint}
        </span>
      ) : null}
    </label>
  );
});
