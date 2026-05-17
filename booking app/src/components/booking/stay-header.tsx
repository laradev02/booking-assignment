"use client";

import Link from "next/link";

import { addDays, formatDateShort, fromIsoDate, toIsoDate } from "@/lib/format";
import type { StayDetails } from "@/store/cart-store";

interface StayHeaderProps {
  stay: StayDetails;
}

// Sticky bar shown on the room selection page 
export function StayHeader({ stay }: StayHeaderProps) {
  const checkout = toIsoDate(addDays(fromIsoDate(stay.checkin), stay.nights));

  return (
    <div className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-8 place-items-center text-muted">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <div className="flex flex-col">
          <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">
            {stay.propertyName}
          </span>
          <span className="text-eyebrow normal-case text-muted">
            {formatDateShort(stay.checkin)} — {formatDateShort(checkout)} ({stay.nights}{" "}
            {stay.nights === 1 ? "night" : "nights"})
          </span>
        </div>
      </div>
      <Link
        href="/booking"
        className="border-b border-ink pb-0.5 text-eyebrow uppercase tracking-[0.2px] text-ink hover:opacity-70"
      >
        Edit
      </Link>
    </div>
  );
}
