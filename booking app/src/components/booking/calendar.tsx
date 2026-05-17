"use client";

import { useMemo, useState } from "react";

import { CalendarMonth } from "@/components/booking/calendar-month";
import { Legend } from "@/components/booking/calendar-legend";
import {
  addMonths,
  endOfMonth,
  indexDays,
  MOBILE_MONTHS,
  nextDraft,
  startOfMonth,
  type DraftRange,
} from "@/components/booking/calendar-helpers";
import { CalendarSkeleton } from "@/components/booking/skeletons/calendar-skeleton";
import { useCalendar } from "@/hooks/use-calendar";
import {
  addDays,
  formatDateLong,
  fromIsoDate,
  nightsBetween,
  startOfDay,
  toIsoDate,
} from "@/lib/format";
import type { IsoDate } from "@/types/api";

// Re-export so existing callers (landing-view) can keep importing from here.
export { Legend } from "@/components/booking/calendar-legend";

interface CalendarProps {
  propertyId?: string;
  initialCheckin?: IsoDate;
  initialNights?: number;
  onConfirm: (range: { checkin: IsoDate; nights: number }) => void;
  // Compact controls (only Confirm, no Clear button) for tight mobile footers
  compact?: boolean;
}

// Calendar matches Figma frames 2:9119 (desktop, 2 months side-by-side with
// nav arrows) and 2:10969 (mobile, scrollable stack of months without arrows).
// Day cells render the day number plus the cheapest nightly rate (rateFromValue
// from /calendar), centred horizontally and vertically.
export function Calendar({
  propertyId,
  initialCheckin,
  initialNights,
  onConfirm,
  compact = false,
}: CalendarProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const baseAnchor = useMemo(() => startOfMonth(today), [today]);

  const [anchor, setAnchor] = useState<Date>(() =>
    initialCheckin ? startOfMonth(fromIsoDate(initialCheckin)) : baseAnchor,
  );

  const [draft, setDraft] = useState<DraftRange>(() => {
    if (initialCheckin && initialNights && initialNights > 0) {
      return {
        start: initialCheckin,
        end: toIsoDate(addDays(fromIsoDate(initialCheckin), initialNights)),
      };
    }
    return { start: null, end: null };
  });

  // Fetch one window that covers both layouts — mobile shows 6 stacked months
  // from today; desktop shows 2 months from the current anchor and can navigate
  // back to today. Pulling the wider range avoids re-fetching while paging.
  const rangeForQuery = useMemo(() => {
    const earliestMs = Math.min(baseAnchor.getTime(), anchor.getTime());
    const earliest = new Date(earliestMs);
    const mobileEnd = endOfMonth(addMonths(baseAnchor, MOBILE_MONTHS - 1));
    const desktopEnd = endOfMonth(addMonths(anchor, 1));
    const latestMs = Math.max(mobileEnd.getTime(), desktopEnd.getTime());
    return {
      start: toIsoDate(earliest),
      end: toIsoDate(new Date(latestMs)),
    };
  }, [anchor, baseAnchor]);

  const { data, isLoading } = useCalendar(propertyId, propertyId ? rangeForQuery : undefined);
  const dayLookup = useMemo(() => indexDays(data?.days ?? []), [data?.days]);

  const handleDayClick = (date: IsoDate) => {
    setDraft((current) => nextDraft(current, date));
  };

  const nights = draft.start && draft.end ? nightsBetween(draft.start, draft.end) : 0;
  const canConfirm = Boolean(draft.start && draft.end && nights > 0);

  const goPrev = () => {
    const candidate = addMonths(anchor, -1);
    // Don't let the user navigate before the current month.
    if (candidate.getTime() < baseAnchor.getTime()) return;
    setAnchor(candidate);
  };
  const goNext = () => setAnchor(addMonths(anchor, 1));

  const mobileMonths = useMemo(
    () => Array.from({ length: MOBILE_MONTHS }).map((_unused, index) => addMonths(baseAnchor, index)),
    [baseAnchor],
  );

  // First load of /calendar — show the skeleton in place of the month grid.
  if (isLoading) {
    return <CalendarSkeleton compact={compact} />;
  }

  return (
    <div className="flex h-full flex-col">
      {/* Desktop: two months side-by-side with nav arrows */}
      <div className="hidden flex-1 flex-row items-start justify-center gap-2 overflow-y-auto px-4 py-4 md:flex">
        <CalendarMonth
          anchor={anchor}
          dayLookup={dayLookup}
          draft={draft}
          today={today}
          onDayClick={handleDayClick}
          onPrev={goPrev}
          showPrev
        />
        <CalendarMonth
          anchor={addMonths(anchor, 1)}
          dayLookup={dayLookup}
          draft={draft}
          today={today}
          onDayClick={handleDayClick}
          onNext={goNext}
          showNext
        />
      </div>

      {/* Mobile: scrollable stack of months, no nav arrows */}
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 md:hidden">
        {mobileMonths.map((month) => (
          <CalendarMonth
            key={toIsoDate(month)}
            anchor={month}
            dayLookup={dayLookup}
            draft={draft}
            today={today}
            onDayClick={handleDayClick}
          />
        ))}
      </div>

      {/* Inline legend on desktop only — on mobile it opens from the info icon. */}
      {compact ? null : (
        <div className="border-t border-line">
          <Legend />
        </div>
      )}

      <footer className="sticky bottom-0 z-10 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {/* `isLoading` is handled above by CalendarSkeleton, so the readout
            only ever shows the idle prompt or the chosen range. */}
        <DateRangeReadout draft={draft} nights={nights} fallback="Pick check-in and check-out" />
        <div className="flex shrink-0 items-center gap-2">
          {compact ? null : (
            <button
              type="button"
              onClick={() => setDraft({ start: null, end: null })}
              className="inline-flex h-12 items-center justify-center border border-ink px-6 text-eyebrow uppercase tracking-[0.2px] text-ink transition-colors hover:bg-neutral-100"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => {
              if (draft.start && nights > 0) onConfirm({ checkin: draft.start, nights });
            }}
            className="inline-flex h-12 min-w-[140px] items-center justify-center bg-neutral-400 px-8 text-eyebrow uppercase tracking-[0.2px] text-neutral-100 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Confirm
          </button>
        </div>
      </footer>
    </div>
  );
}

// ---------- Date readout (footer) -----------------------------------------

function DateRangeReadout({
  draft,
  nights,
  fallback,
}: {
  draft: DraftRange;
  nights: number;
  fallback: string;
}) {
  if (!draft.start || !draft.end) {
    return <p className="text-eyebrow normal-case text-muted">{fallback}</p>;
  }
  return (
    <div className="flex flex-col">
      <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">
        {nights} {nights === 1 ? "night" : "nights"}
      </span>
      <span className="text-eyebrow normal-case text-muted">
        {formatDateLong(draft.start)} — {formatDateLong(draft.end)}
      </span>
    </div>
  );
}
