"use client";

import { boardTypeLabel } from "@/lib/board-type";
import {
  addDays,
  formatDateShort,
  formatPrice,
  fromIsoDate,
  toIsoDate,
} from "@/lib/format";
import { cartTotal, useCartStore } from "@/store/cart-store";

// Right-hand summary on the payment page
export function ReservationSummary() {
  const stay = useCartStore((state) => state.stay);
  const lines = useCartStore((state) => state.lines);

  if (!stay) return null;

  const checkout = toIsoDate(addDays(fromIsoDate(stay.checkin), stay.nights));
  const total = cartTotal(lines);

  return (
    <aside className="flex max-h-[calc(100dvh-7rem)] flex-col bg-neutral-100 lg:sticky lg:top-4">
      <div className="flex shrink-0 flex-col gap-3 p-4">
        <p className="text-eyebrow uppercase tracking-[0.2px] text-muted">Reservation summary</p>
        <div className="flex flex-col gap-1">
          <h2 className="text-display font-serif text-ink">{stay.propertyName}</h2>
          <p className="text-body text-muted">
            {formatDateShort(stay.checkin)} — {formatDateShort(checkout)}
          </p>
        </div>
      </div>

      <ul className="scrollbar-thin flex flex-1 flex-col gap-3 overflow-y-auto px-4 min-h-[200px]">
        {lines.map((line, index) => (
          <li key={line.lineId} className="flex flex-col gap-3 bg-white p-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-base text-ink">
                <span className="font-normal">Room {index + 1}: </span>
                <span className="font-semibold">{line.unitName}</span>
              </h3>
              <p className="text-eyebrow normal-case font-semibold text-muted">{line.rateName}</p>
              <p className="text-eyebrow normal-case text-muted">
                {boardTypeLabel(line.boardType)}
              </p>
            </div>

            <div className="flex gap-4 border-t border-line pt-3 text-body text-ink">
              <span>Adults: {line.adults}</span>
              <span>Children: {line.children}</span>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3 text-eyebrow normal-case text-muted">
              <span>Room price</span>
              <span className="text-ink">{formatPrice(line.totalPrice)}</span>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">Total</span>
              <span className="text-base font-semibold leading-6 text-ink">
                {formatPrice(line.totalPrice)}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex shrink-0 items-center justify-between border-t border-line bg-neutral-100 p-4">
        <span className="text-[23px] font-normal leading-normal tracking-[0.2px] text-black">
          Total
        </span>
        <span className="text-[23px] font-semibold leading-normal tracking-[0.2px] text-black">
          {formatPrice(total)}
        </span>
      </div>
    </aside>
  );
}
