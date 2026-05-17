import type { IsoDate } from "@/types/api";

const EUR_FORMATTER = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatPrice(value: number | null | undefined): string {
  if (value == null) return "—";
  return EUR_FORMATTER.format(value);
}

export function formatDateLong(date: IsoDate | Date, locale = "en-GB"): string {
  const parsed = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;
  return parsed.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateShort(date: IsoDate | Date, locale = "en-GB"): string {
  const parsed = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;
  return parsed.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  });
}

export function toIsoDate(date: Date): IsoDate {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromIsoDate(value: IsoDate): Date {
  return new Date(`${value}T00:00:00`);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

// Midnight of the given day, with the time component stripped — used for
// inclusive date comparisons that must ignore the current time of day.
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function nightsBetween(start: IsoDate, end: IsoDate): number {
  const startDate = fromIsoDate(start).getTime();
  const endDate = fromIsoDate(end).getTime();
  return Math.max(0, Math.round((endDate - startDate) / 86_400_000));
}
