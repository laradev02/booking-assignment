"use client";

import { useState } from "react";

import { NumberStepper } from "@/components/ui/number-stepper";
import { boardTypeLabel } from "@/lib/board-type";
import {
  addDays,
  formatDateShort,
  formatPrice,
  fromIsoDate,
  toIsoDate,
} from "@/lib/format";
import { cartTotal, useCartStore } from "@/store/cart-store";
import type { RatePlan } from "@/types/api";

export interface PendingRoom {
  unitName: string;
  rates: RatePlan[];
  selectedRateId: string;
}

interface CartSummaryProps {
  onCheckout: () => void;
  onAddMore: () => void;
  onClose?: () => void;

  pendingRoom?: PendingRoom | null;
  onPickRate?: (rate: RatePlan) => void;
}

const RATE_PERKS = [
  "Pay at the property",
  "Free cancellation 7 days prior to arrival date",
  "Rate includes 50 euro credit for bars and restaurants",
];

export function CartSummary({
  onCheckout,
  onAddMore,
  onClose,
  pendingRoom,
  onPickRate,
}: CartSummaryProps) {
  const stay = useCartStore((state) => state.stay);
  const lines = useCartStore((state) => state.lines);
  const removeLine = useCartStore((state) => state.removeLine);
  const updateLineGuests = useCartStore((state) => state.updateLineGuests);
  const updateChildAge = useCartStore((state) => state.updateChildAge);
  const total = cartTotal(lines);
  const nights = stay?.nights ?? 1;

  return (
    <aside className="flex h-full flex-col bg-white">
      <header className="flex items-start justify-between gap-3 border-b border-line bg-neutral-100 px-4 py-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h2 className="text-display font-serif text-ink">
              {stay?.propertyName ?? "Your cart"}
            </h2>
            <span
              aria-hidden="true"
              className="grid size-5 place-items-center rounded-full border border-line text-[10px] text-muted"
            >
              i
            </span>
          </div>
          {stay ? (
            <p className="text-body text-muted">
              {formatDateShort(stay.checkin)} —{" "}
              {formatDateShort(toIsoDate(addDays(fromIsoDate(stay.checkin), stay.nights)))} (
              {stay.nights} {stay.nights === 1 ? "night" : "nights"})
            </p>
          ) : null}
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="grid size-8 shrink-0 place-items-center text-muted hover:text-ink"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M4 4l10 10M14 4L4 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        ) : null}
      </header>

      <div className="scrollbar-thin flex flex-1 flex-col overflow-y-auto">
        {pendingRoom && onPickRate ? (
          <div className="md:hidden">
            <ChooseRateSection
              pendingRoom={pendingRoom}
              nights={nights}
              onPickRate={onPickRate}
            />
          </div>
        ) : null}

        <section className="flex flex-col">
          <h3 className="border-b border-line px-4 py-3 text-center text-eyebrow uppercase tracking-[0.2px] text-ink">
            Selected room(s)
          </h3>
          {lines.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <p className="text-body text-muted">No rooms selected yet.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4 p-4">
              {lines.map((line) => (
                <li key={line.lineId} className="flex flex-col border border-line">
                  {/* Identity */}
                  <div className="flex items-start justify-between gap-2 p-4">
                    <div className="flex flex-1 flex-col">
                      <h4 className="text-base font-semibold leading-6 text-ink">
                        {line.unitName}
                      </h4>
                      <p className="text-eyebrow normal-case text-muted">{line.rateName}</p>
                      <p className="text-eyebrow normal-case text-muted">
                        {boardTypeLabel(line.boardType)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(line.lineId)}
                      aria-label={`Remove ${line.unitName}`}
                      className="grid size-6 place-items-center text-muted hover:text-ink"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                        <path
                          d="M3 3l8 8M11 3l-8 8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Guests */}
                  <div className="flex flex-col gap-3 border-t border-line p-4">
                    <NumberStepper
                      label="Adults"
                      value={line.adults}
                      min={1}
                      max={9}
                      onChange={(value) => updateLineGuests(line.lineId, { adults: value })}
                    />
                    <NumberStepper
                      label="Children"
                      description="less than 18 y.o."
                      value={line.children}
                      min={0}
                      max={6}
                      onChange={(value) => updateLineGuests(line.lineId, { children: value })}
                    />
                    {(line.childAges ?? []).map((age, index) => (
                      <NumberStepper
                        key={`${line.lineId}-child-${index}`}
                        label={`${ordinal(index + 1)} child age`}
                        value={age}
                        min={0}
                        max={17}
                        onChange={(value) => updateChildAge(line.lineId, index, value)}
                      />
                    ))}
                  </div>

                  {/* Total + rate details */}
                  <div className="flex flex-col gap-1 border-t border-line p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold leading-6 text-ink">Total</span>
                      <span className="text-base font-semibold leading-6 text-ink">
                        {formatPrice(line.totalPrice)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="self-end text-eyebrow normal-case text-muted underline hover:text-ink"
                    >
                      Rate details
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-center px-4 pb-4">
            <button
              type="button"
              onClick={onAddMore}
              className="font-sans text-base font-bold leading-6 text-black not-italic hover:opacity-70"
            >
              <span className="border-b border-ink pb-0.5">ADD MORE ROOMS +</span>
            </button>
          </div>
        </section>
      </div>

      <footer className="shrink-0 border-t border-line p-4">
        <button
          type="button"
          onClick={onCheckout}
          disabled={lines.length === 0}
          className="flex w-full items-center justify-between gap-4 bg-ink px-6 py-4 text-neutral-100 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="flex items-center gap-1">
            <span className="text-base leading-6 tracking-[0.2px]">Total:</span>
            <span className="text-base font-semibold leading-6">{formatPrice(total)}</span>
          </span>
          <span className="text-base leading-6 tracking-[0.2px]">CONTINUE</span>
        </button>
      </footer>
    </aside>
  );
}

// ---------- Choose rate ---------------------------------------------------

interface ChooseRateSectionProps {
  pendingRoom: PendingRoom;
  nights: number;
  onPickRate: (rate: RatePlan) => void;
}

function ChooseRateSection({ pendingRoom, nights, onPickRate }: ChooseRateSectionProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpanded = (rateId: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(rateId)) next.delete(rateId);
      else next.add(rateId);
      return next;
    });
  };

  return (
    <section className="flex flex-col gap-3 border-b border-line px-4 py-4">
      <h3 className="text-center text-eyebrow uppercase tracking-[0.2px] text-ink">
        Choose rate
      </h3>
      {pendingRoom.rates.map((rate) => {
        const selected = rate.rateId === pendingRoom.selectedRateId;
        const showDetails = selected || expanded.has(rate.rateId);
        return (
          <div
            key={rate.rateId}
            className={[
              "flex flex-col gap-2 border p-3",
              selected ? "border-ink" : "border-line",
            ].join(" ")}
          >
            <button
              type="button"
              onClick={() => onPickRate(rate)}
              className="flex items-start gap-3 text-left"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-ink"
              >
                {selected ? <span className="size-2 rounded-full bg-ink" /> : null}
              </span>
              <span className="flex flex-1 items-start justify-between gap-3">
                <span className="text-base font-semibold leading-6 text-ink">
                  {rate.rateName}
                </span>
                <span className="flex flex-col items-end">
                  <span className="text-base font-semibold leading-6 text-ink">
                    {formatPrice(rate.totalPrice)}
                  </span>
                  <span className="text-eyebrow normal-case text-muted">
                    2 persons, {nights} {nights === 1 ? "night" : "nights"}
                  </span>
                </span>
              </span>
            </button>

            {showDetails ? (
              <div className="flex flex-col pl-7 text-eyebrow normal-case leading-[18px] text-muted">
                <span>{boardTypeLabel(rate.boardType)}</span>
                {RATE_PERKS.map((perk) => (
                  <span key={perk}>{perk}</span>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => toggleExpanded(rate.rateId)}
                className="flex items-center gap-1 pl-7 text-eyebrow normal-case text-muted hover:text-ink"
              >
                Show rate details
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 3.5L5 6.5l3-3" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}

function ordinal(value: number): string {
  const suffixes: Record<number, string> = { 1: "st", 2: "nd", 3: "rd" };
  const suffix = value >= 11 && value <= 13 ? "th" : (suffixes[value % 10] ?? "th");
  return `${value}${suffix}`;
}
