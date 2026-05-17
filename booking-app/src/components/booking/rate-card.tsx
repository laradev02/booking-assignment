"use client";

import { Button } from "@/components/ui/button";
import { boardTypeLabel } from "@/lib/board-type";
import { formatPrice } from "@/lib/format";
import type { RatePlan } from "@/types/api";

interface RateCardProps {
  rate: RatePlan;
  guests: number;
  nights: number;
  onSelect: () => void;
}

// Inner card inside each room. Matches Figma 1:366 (Best Available Rate) and

export function RateCard({ rate, guests, nights, onSelect }: RateCardProps) {
  const passengerText = guests === 1 ? "person" : "persons";
  const nightText = nights === 1 ? "night" : "nights";

  return (
    <article className="flex items-end gap-2 border border-line p-4">
      <div className="flex flex-1 flex-col gap-2">
        <h3 className="text-base font-semibold leading-6 text-ink">{rate.rateName}</h3>
        <div className="flex flex-col gap-0 text-eyebrow normal-case leading-[18px] text-muted">
          <span>{boardTypeLabel(rate.boardType)}</span>
          <span>Pay at the property</span>
          <span>Free cancellation 7 days prior to arrival date</span>
        </div>
      </div>
      <div className="flex h-full flex-col items-end justify-between gap-4">
        <div className="flex flex-col items-end">
          <span className="text-base font-semibold leading-6 text-ink">
            {formatPrice(rate.totalPrice)}
          </span>
          <span className="text-eyebrow normal-case text-muted">
            {guests} {passengerText}, {nights} {nightText}
          </span>
        </div>
        <Button variant="primary" onClick={onSelect}>
          Select
        </Button>
      </div>
    </article>
  );
}
