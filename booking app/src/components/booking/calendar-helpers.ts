import { addDays, toIsoDate } from "@/lib/format";
import type { CalendarDay, IsoDate } from "@/types/api";

export interface DraftRange {
  start: IsoDate | null;
  end: IsoDate | null;
}

export type CellState =
  | "out-of-month"
  | "unavailable"
  | "available"
  | "checkin"
  | "in-range"
  | "checkout";

export interface DayCellMeta {
  key: string;
  date: Date;
  iso: IsoDate;
  inMonth: boolean;
}

export const DAY_NAMES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const MOBILE_MONTHS = 6;

export function nextDraft(current: DraftRange, date: IsoDate): DraftRange {
  if (!current.start || (current.start && current.end)) {
    return { start: date, end: null };
  }
  if (date <= current.start) {
    return { start: date, end: null };
  }
  return { start: current.start, end: date };
}

export function indexDays(days: CalendarDay[]): Map<IsoDate, CalendarDay> {
  const map = new Map<IsoDate, CalendarDay>();
  for (const day of days) map.set(day.date, day);
  return map;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

export function buildMonthCells(anchor: Date): DayCellMeta[] {
  const start = startOfMonth(anchor);
  // Calendar starts on Monday per the Figma "isSundayFirst=No" variant.
  const offset = (start.getDay() + 6) % 7;
  const firstCellDate = addDays(start, -offset);

  const cells: DayCellMeta[] = [];
  for (let index = 0; index < 42; index += 1) {
    const date = addDays(firstCellDate, index);
    cells.push({
      key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      date,
      iso: toIsoDate(date),
      inMonth: date.getMonth() === start.getMonth(),
    });
  }
  return cells;
}
