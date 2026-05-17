"use client";

import type { ReactNode } from "react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: string;
  error?: string;
}

// Checkbox row — frame 2:8423. A 24px square with a #c6c6c6 border and a 16px
// gap to the text. When a description is present the label reads as a heading.
export function Checkbox({ checked, onChange, label, description, error }: CheckboxProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex items-start gap-4">
        <span className="relative grid size-6 shrink-0 place-items-center border border-line bg-white">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {checked ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d="M2.5 7.5L6 11l5.5-8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                className="text-ink"
              />
            </svg>
          ) : null}
        </span>
        <span className="flex flex-1 flex-col gap-1">
          <span
            className={[
              "text-body text-ink",
              description ? "font-semibold" : "font-normal",
            ].join(" ")}
          >
            {label}
          </span>
          {description ? (
            <span className="text-[13px] font-normal leading-[18px] tracking-[0.2px] text-ink">
              {description}
            </span>
          ) : null}
        </span>
      </label>
      {error ? (
        <span className="pl-10 text-eyebrow normal-case text-danger">{error}</span>
      ) : null}
    </div>
  );
}
