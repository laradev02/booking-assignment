"use client";

import Link from "next/link";

import type { Route } from "next";

export type FlowStep = "accommodation" | "payment" | "confirmation";

interface StepDescriptor {
  key: FlowStep;
  label: string;
  href: Route;
}

const STEPS: readonly StepDescriptor[] = [
  { key: "accommodation", label: "ACCOMMODATION", href: "/booking" },
  { key: "payment", label: "PAYMENT", href: "/booking/payment" },
  { key: "confirmation", label: "CONFIRMATION", href: "/booking/confirmation" },
] as const;

interface FlowStepperProps {
  current: FlowStep;
}

export function FlowStepper({ current }: FlowStepperProps) {
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <nav aria-label="Booking progress" className="flex items-center justify-center gap-2 py-4">
      {STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isComplete = index < currentIndex;
        const isReachable = isCurrent || isComplete;

        return (
          <div key={step.key} className="flex items-center gap-2">
            <StepBadge
              number={index + 1}
              label={step.label}
              isCurrent={isCurrent}
              isComplete={isComplete}
              href={isReachable ? step.href : undefined}
            />
            {index < STEPS.length - 1 ? <span className="h-px w-8 bg-line" aria-hidden="true" /> : null}
          </div>
        );
      })}
    </nav>
  );
}

interface StepBadgeProps {
  number: number;
  label: string;
  isCurrent: boolean;
  isComplete: boolean;
  href?: Route;
}

function StepBadge({ number, label, isCurrent, isComplete, href }: StepBadgeProps) {
  const badgeClasses = [
    "grid h-[22px] w-[22px] place-items-center rounded-full border text-[9px] font-semibold leading-[14px] tracking-[0.2px]",
    isCurrent ? "bg-ink text-white border-ink" : "border-ink text-ink",
  ].join(" ");

  const indicator = isComplete ? (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8.25" stroke="currentColor" strokeWidth="1.25" className="text-ink" />
      <path
        d="M7.5 11.25l2.25 2.25L14.5 8.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-ink"
      />
    </svg>
  ) : (
    <span className={badgeClasses} aria-hidden="true">
      {number}
    </span>
  );

  const content = (
    <span className="flex items-center gap-2">
      {indicator}
      <span className="text-[9px] font-semibold tracking-[0.2px] text-ink">{label}</span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-current={isCurrent ? "step" : undefined}
        className="flex items-center hover:opacity-80"
      >
        {content}
      </Link>
    );
  }

  return (
    <span aria-current={isCurrent ? "step" : undefined} className="flex items-center opacity-60">
      {content}
    </span>
  );
}
