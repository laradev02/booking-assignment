"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { BookingConfirmation } from "@/types/api";

interface ConfirmationSnapshot extends BookingConfirmation {
  propertyName: string;
  guestEmail: string;
  guestFullName: string;
  guestPhone: string;
  rooms: {
    unitName: string;
    rateName: string;
    adults: number;
    children: number;
    subtotal: number;
  }[];
}

interface BookingResultState {
  result: ConfirmationSnapshot | null;
  setResult: (result: ConfirmationSnapshot) => void;
  clear: () => void;
}

// Separate store so the confirmation page can survive a refresh without
// holding stale cart data.
export const useBookingResultStore = create<BookingResultState>()(
  persist(
    (set) => ({
      result: null,
      setResult: (result) => set({ result }),
      clear: () => set({ result: null }),
    }),
    {
      name: "suncani-hvar-last-booking-v2",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export type { ConfirmationSnapshot };
