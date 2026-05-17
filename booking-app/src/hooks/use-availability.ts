"use client";

import { skipToken, useQuery } from "@tanstack/react-query";

import { bookingApi } from "@/api/endpoints";
import type { IsoDate } from "@/types/api";

interface StayRequest {
  propertyId: string;
  checkin: IsoDate;
  nights: number;
}

export function availabilityQueryKey(stay: StayRequest) {
  return ["availability", stay.propertyId, stay.checkin, stay.nights] as const;
}

export function useAvailability(stay: StayRequest | undefined) {
  const ready = Boolean(stay && stay.propertyId && stay.checkin && stay.nights > 0);

  return useQuery({
    queryKey: availabilityQueryKey(stay ?? { propertyId: "", checkin: "", nights: 0 }),
    queryFn:
      ready && stay
        ? ({ signal }) =>
            bookingApi.fetchAvailability(
              stay.propertyId,
              { checkin: stay.checkin, nights: stay.nights },
              signal,
            )
        : skipToken,
    staleTime: 30_000,
  });
}
