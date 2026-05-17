"use client";

import type { CalendarDay, IsoDate } from "@/types/api";

import type { CellState, DayCellMeta, DraftRange } from "@/components/booking/calendar-helpers";

interface DayCellProps {
  cell: DayCellMeta;
  dayLookup: Map<IsoDate, CalendarDay>;
  draft: DraftRange;
  today: Date;
  onClick: (date: IsoDate) => void;
}

export function DayCell({ cell, dayLookup, draft, today, onClick }: DayCellProps) {
  const info = dayLookup.get(cell.iso);
  const isPast = cell.date.getTime() < today.getTime();
  const isUnavailable = !cell.inMonth || isPast || !(info?.available ?? false);

  const isCheckin = draft.start === cell.iso;
  const isCheckout = draft.end === cell.iso;
  const isInRange =
    draft.start && draft.end && cell.iso > draft.start && cell.iso < draft.end ? true : false;

  const state: CellState = !cell.inMonth
    ? "out-of-month"
    : isCheckin
      ? "checkin"
      : isCheckout
        ? "checkout"
        : isInRange
          ? "in-range"
          : isUnavailable
            ? "unavailable"
            : "available";

  const disabled = !cell.inMonth || (isUnavailable && !isCheckin && !isCheckout);

  return (
    <button
      type="button"
      role="gridcell"
      onClick={() => !disabled && onClick(cell.iso)}
      disabled={disabled}
      aria-disabled={disabled}
      aria-selected={isCheckin || isCheckout}
      className="relative h-10 w-full overflow-hidden disabled:cursor-not-allowed"
    >
      <CellFill state={state} hasEnd={Boolean(draft.end)} />
      <DayContent day={cell.date.getDate()} rate={info?.rateFromValue ?? null} state={state} />
    </button>
  );
}

// Renders the coloured backgrounds for a cell. Check-in extends a dark stripe
// to the right (which seamlessly meets the in-range cells next door); check-out
// mirrors that, with the stripe on the left.
export function CellFill({ state, hasEnd }: { state: CellState; hasEnd: boolean }) {
  if (state === "unavailable") {
    return <span aria-hidden="true" className="absolute inset-0 bg-neutral-100" />;
  }
  if (state === "in-range") {
    return <span aria-hidden="true" className="absolute inset-0 bg-black" />;
  }
  if (state === "checkin") {
    return (
      <>
        {hasEnd ? (
          <span aria-hidden="true" className="absolute inset-y-0 right-0 w-1/2 bg-black" />
        ) : null}
        <span aria-hidden="true" className="absolute inset-y-0 left-1/2 grid w-10 -translate-x-1/2 place-items-center">
          <span className="block size-10 rounded-full bg-black" />
        </span>
      </>
    );
  }
  if (state === "checkout") {
    return (
      <>
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/2 bg-black" />
        <span aria-hidden="true" className="absolute inset-y-0 left-1/2 grid w-10 -translate-x-1/2 place-items-center">
          <span className="block size-10 rounded-full bg-black" />
        </span>
      </>
    );
  }
  return null;
}

export function DayContent({
  day,
  rate,
  state,
}: {
  day: number;
  rate: number | null;
  state: CellState;
}) {
  const textColor =
    state === "checkin" || state === "checkout" || state === "in-range"
      ? "text-neutral-100"
      : state === "unavailable"
        ? "text-muted opacity-70"
        : state === "out-of-month"
          ? "text-muted opacity-30"
          : "text-ink";

  return (
    <span
      className={`relative z-10 flex h-full flex-col items-center justify-center text-center ${textColor}`}
    >
      <span className="text-[13px] font-semibold leading-[16px] tracking-[0.2px]">{day}</span>
      {rate != null ? (
        <span className="text-[9px] leading-none tracking-[0.2px]">{rate}€</span>
      ) : null}
    </span>
  );
}
