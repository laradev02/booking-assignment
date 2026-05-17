"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "underline";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: Variant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-ink text-neutral-100 px-4 py-2 text-eyebrow uppercase tracking-[0.2px] hover:bg-black/85 disabled:bg-neutral-300 disabled:cursor-not-allowed transition-colors",
  ghost:
    "border border-ink text-ink px-4 py-2 text-eyebrow uppercase tracking-[0.2px] hover:bg-neutral-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors",
  underline:
    "border-b border-ink text-ink text-eyebrow uppercase tracking-[0.2px] pb-0.5 hover:opacity-70 transition-opacity",
};

export function Button({ variant = "primary", className, children, type, ...rest }: ButtonProps) {
  const classes = [VARIANT_CLASSES[variant], className].filter(Boolean).join(" ");
  return (
    <button type={type ?? "button"} className={classes} {...rest}>
      {children}
    </button>
  );
}
