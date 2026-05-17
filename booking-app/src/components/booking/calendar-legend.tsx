import { CellFill, DayContent } from "@/components/booking/calendar-day";
import type { CellState } from "@/components/booking/calendar-helpers";

type LegendPreview = "available" | "unavailable" | "checkin" | "checkout" | "checkout-only";

export function Legend({ align = "center" }: { align?: "center" | "between" }) {
  return (
    <div
      className={[
        "flex items-start px-4 py-4",
        align === "between" ? "justify-between gap-1" : "flex-wrap justify-center gap-6",
      ].join(" ")}
    >
      <LegendItem label="Available" preview="available" />
      <LegendItem label="Unavailable" preview="unavailable" />
      <LegendItem label="Check-in" preview="checkin" />
      <LegendItem label="Check-out" preview="checkout" />
      <LegendItem label="Check-out only" preview="checkout-only" />
    </div>
  );
}

function LegendItem({ label, preview }: { label: string; preview: LegendPreview }) {
  const cellState: CellState =
    preview === "unavailable"
      ? "unavailable"
      : preview === "checkin"
        ? "checkin"
        : preview === "checkout"
          ? "checkout"
          : "available";

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <div className="relative h-10 w-14 overflow-hidden">
        {preview === "checkout-only" ? (
          // Half-day glyph: a circle filled on the lower-left diagonal only —
          // the day is open for departure but not for a new arrival.
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-1/2 size-10 -translate-x-1/2 rounded-full bg-[linear-gradient(45deg,#F3F3F3_0%,#F3F3F3_50%,#FFFFFF_50%,#FFFFFF_100%)]"
          />
        ) : (
          <CellFill state={cellState} hasEnd={preview === "checkin"} />
        )}
        <DayContent
          day={1}
          rate={100}
          state={preview === "checkout-only" ? "unavailable" : cellState}
        />
      </div>
      <span className="max-w-[68px] text-center text-eyebrow normal-case leading-[18px] text-ink">
        {label}
      </span>
    </div>
  );
}
