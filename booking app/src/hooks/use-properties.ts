"use client";

import { useQuery } from "@tanstack/react-query";

import { bookingApi } from "@/api/endpoints";
import type { PropertiesResponse } from "@/types/api";

export const propertiesQueryKey = ["properties"] as const;

export function useProperties() {
  return useQuery<PropertiesResponse>({
    queryKey: propertiesQueryKey,
    queryFn: ({ signal }) => bookingApi.listProperties(signal),
    staleTime: 10 * 60_000,
  });
}
