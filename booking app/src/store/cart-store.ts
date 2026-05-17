"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { BoardType, IsoDate, RatePlan } from "@/types/api";

export interface StayDetails {
  propertyId: string;
  propertyName: string;
  checkin: IsoDate;
  nights: number;
}

export interface CartLine {
  lineId: string;
  unitId: string;
  unitName: string;
  unitImage: string;
  rateId: string;
  rateName: string;
  boardType: BoardType;
  pricePerNight: number;
  totalPrice: number;
  adults: number;
  children: number;
  // One age per child — drives the "Nth Child age" steppers (frame 1:526).
  childAges: number[];
}

const DEFAULT_ADULTS = 2;
const DEFAULT_CHILDREN = 0;

interface CartState {
  stay: StayDetails | null;
  lines: CartLine[];
  setStay: (stay: StayDetails) => void;
  clearStay: () => void;
  addLine: (line: Omit<CartLine, "lineId" | "adults" | "children" | "childAges">) => string;
  removeLine: (lineId: string) => void;
  updateLineGuests: (lineId: string, guests: { adults?: number; children?: number }) => void;
  updateChildAge: (lineId: string, index: number, age: number) => void;
  updateLineRate: (lineId: string, rate: RatePlan) => void;
  reset: () => void;
}

function generateLineId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `line_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// Grow or shrink the per-child age list to match the children count.
function resizeChildAges(ages: number[], count: number): number[] {
  if (count === ages.length) return ages;
  if (count < ages.length) return ages.slice(0, count);
  return [...ages, ...Array.from({ length: count - ages.length }, () => 0)];
}

// Each SELECT adds a distinct line — booking two of the same room shows two
// rows, each with its own guest counts (matches Figma frame 2:8528 / 1:526).
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      stay: null,
      lines: [],
      setStay: (stay) => set({ stay }),
      clearStay: () => set({ stay: null, lines: [] }),
      addLine: (line) => {
        const lineId = generateLineId();
        set((state) => ({
          lines: [
            ...state.lines,
            {
              ...line,
              lineId,
              adults: DEFAULT_ADULTS,
              children: DEFAULT_CHILDREN,
              childAges: [],
            },
          ],
        }));
        return lineId;
      },
      removeLine: (lineId) =>
        set((state) => ({ lines: state.lines.filter((item) => item.lineId !== lineId) })),
      updateLineGuests: (lineId, guests) =>
        set((state) => ({
          lines: state.lines.map((item) => {
            if (item.lineId !== lineId) return item;
            const nextChildren = guests.children ?? item.children;
            return {
              ...item,
              adults: guests.adults ?? item.adults,
              children: nextChildren,
              childAges: resizeChildAges(item.childAges, nextChildren),
            };
          }),
        })),
      updateChildAge: (lineId, index, age) =>
        set((state) => ({
          lines: state.lines.map((item) =>
            item.lineId === lineId
              ? {
                  ...item,
                  childAges: item.childAges.map((value, position) =>
                    position === index ? age : value,
                  ),
                }
              : item,
          ),
        })),
      updateLineRate: (lineId, rate) =>
        set((state) => ({
          lines: state.lines.map((item) =>
            item.lineId === lineId
              ? {
                  ...item,
                  rateId: rate.rateId,
                  rateName: rate.rateName,
                  boardType: rate.boardType,
                  pricePerNight: rate.pricePerNight,
                  totalPrice: rate.totalPrice,
                }
              : item,
          ),
        })),
      reset: () => set({ stay: null, lines: [] }),
    }),
    {
      // The "-v2" suffix retires carts persisted under the old line shape
      // (which had `quantity` instead of `adults` / `children` / `childAges`).
      name: "suncani-hvar-cart-v2",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ stay: state.stay, lines: state.lines }),
    },
  ),
);

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.totalPrice, 0);
}

export function cartRoomCount(lines: CartLine[]): number {
  return lines.length;
}
