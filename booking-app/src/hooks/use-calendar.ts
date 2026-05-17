"use client";

import { skipToken, useQuery } from "@tanstack/react-query";

import { bookingApi } from "@/api/endpoints";
import type { IsoDate } from "@/types/api";

interface CalendarRange {
  start: IsoDate;
  end: IsoDate;
}

export function calendarQueryKey(propertyId: string, range: CalendarRange) {
  return ["calendar", propertyId, range.start, range.end] as const;
}

export function useCalendar(propertyId: string | undefined, range: CalendarRange | undefined) {
  return useQuery({
    queryKey: calendarQueryKey(propertyId ?? "", range ?? { start: "", end: "" }),
    queryFn:
      propertyId && range?.start && range.end
        ? ({ signal }) => bookingApi.fetchCalendar(propertyId, range, signal)
        : skipToken,
    staleTime: 60_000,
  });
}
