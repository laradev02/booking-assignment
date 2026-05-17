"use client";

import { useMemo } from "react";

import { DayCell } from "@/components/booking/calendar-day";
import {
  buildMonthCells,
  DAY_NAMES,
  type DraftRange,
} from "@/components/booking/calendar-helpers";
import type { CalendarDay, IsoDate } from "@/types/api";

interface CalendarMonthProps {
  anchor: Date;
  dayLookup: Map<IsoDate, CalendarDay>;
  draft: DraftRange;
  today: Date;
  onDayClick: (date: IsoDate) => void;
  showPrev?: boolean;
  onPrev?: () => void;
  showNext?: boolean;
  onNext?: () => void;
}

export function CalendarMonth({
  anchor,
  dayLookup,
  draft,
  today,
  onDayClick,
  showPrev,
  onPrev,
  showNext,
  onNext,
}: CalendarMonthProps) {
  const monthName = anchor.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const cells = useMemo(() => buildMonthCells(anchor), [anchor]);
  const hasNav = Boolean(showPrev || showNext);

  return (
    <div className="flex w-full max-w-[430px] flex-col items-stretch gap-2">
      <header className={hasNav ? "flex items-center justify-between" : "flex items-center justify-center"}>
        {showPrev ? (
          <button
            type="button"
            aria-label="Previous month"
            onClick={onPrev}
            className="grid size-6 place-items-center text-muted hover:text-ink"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
        ) : hasNav ? (
          <span aria-hidden="true" className="size-6" />
        ) : null}
        <p className="text-body font-semibold text-ink">{monthName}</p>
        {showNext ? (
          <button
            type="button"
            aria-label="Next month"
            onClick={onNext}
            className="grid size-6 place-items-center text-muted hover:text-ink"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
        ) : hasNav ? (
          <span aria-hidden="true" className="size-6" />
        ) : null}
      </header>

      <div className="grid grid-cols-7" role="grid" aria-label={monthName}>
        {DAY_NAMES.map((name) => (
          <div
            key={name}
            className="flex h-7 items-center justify-center text-eyebrow normal-case text-muted"
          >
            {name}
          </div>
        ))}
        {cells.map((cell) => (
          <DayCell
            key={cell.key}
            cell={cell}
            dayLookup={dayLookup}
            draft={draft}
            today={today}
            onClick={onDayClick}
          />
        ))}
      </div>
    </div>
  );
}
