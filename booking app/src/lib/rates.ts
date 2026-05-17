import type { RatePlan } from "@/types/api";

// Returns the lowest-priced rate plan in the list, or null when there are none.
// Shared by the room card (mobile "Total price from") and the room-selection
// view (mobile SELECT adds the cheapest rate).
export function pickCheapestRate(rates: RatePlan[]): RatePlan | null {
  if (rates.length === 0) return null;
  return rates.reduce((cheapest, current) =>
    current.totalPrice < cheapest.totalPrice ? current : cheapest,
  );
}
