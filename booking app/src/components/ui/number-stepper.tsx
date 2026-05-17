"use client";

interface NumberStepperProps {
  label: string;
  description?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}

export function NumberStepper({
  label,
  description,
  value,
  min = 0,
  max = 99,
  onChange,
}: NumberStepperProps) {
  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(Math.min(max, value + 1));
  const decrementDisabled = value <= min;
  const incrementDisabled = value >= max;

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-body text-ink">{label}</span>
        {description ? <span className="text-eyebrow text-muted normal-case">{description}</span> : null}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={decrement}
          disabled={decrementDisabled}
          className="grid size-8 place-items-center border border-line text-ink hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span aria-hidden="true">−</span>
        </button>
        <span aria-live="polite" className="min-w-6 text-center text-body text-ink tabular-nums">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={increment}
          disabled={incrementDisabled}
          className="grid size-8 place-items-center border border-line text-ink hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </div>
  );
}
