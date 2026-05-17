"use client";

import { skipToken, useQuery } from "@tanstack/react-query";

import { bookingApi } from "@/api/endpoints";

export function unitsQueryKey(propertyId: string) {
  return ["units", propertyId] as const;
}

export function useUnits(propertyId: string | undefined) {
  return useQuery({
    queryKey: unitsQueryKey(propertyId ?? ""),
    queryFn: propertyId
      ? ({ signal }) => bookingApi.listUnits(propertyId, signal)
      : skipToken,
    staleTime: 5 * 60_000,
  });
}
