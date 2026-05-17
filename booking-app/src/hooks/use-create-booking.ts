"use client";

import { useMutation } from "@tanstack/react-query";

import { bookingApi } from "@/api/endpoints";
import type { BookingConfirmation, CreateBookingRequest } from "@/types/api";

export function useCreateBooking() {
  return useMutation<BookingConfirmation, Error, CreateBookingRequest>({
    mutationFn: (payload) => bookingApi.createBooking(payload),
  });
}
