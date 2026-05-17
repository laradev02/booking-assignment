"use client";

import Image from "next/image";
import { useState } from "react";

import { RateCard } from "@/components/booking/rate-card";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { pickCheapestRate } from "@/lib/rates";
import type { AvailableUnit, RatePlan, Unit } from "@/types/api";

interface RoomCardProps {
  unit: Unit;
  availability: AvailableUnit;
  nights: number;
  // Desktop: picks a specific rate inline. Mobile: opens the rate picker.
  onSelectRate: (rate: RatePlan) => void;
  onRequestRates: () => void;
}

const INITIAL_RATES_VISIBLE = 2;

export function RoomCard({
  unit,
  availability,
  nights,
  onSelectRate,
  onRequestRates,
}: RoomCardProps) {
  const [showAll, setShowAll] = useState(false);

  const cheapestRate = pickCheapestRate(availability.rates);
  const visibleRates =
    showAll || availability.rates.length <= INITIAL_RATES_VISIBLE
      ? availability.rates
      : availability.rates.slice(0, INITIAL_RATES_VISIBLE);

  const roomsLeftPill =
    availability.unitsAvailable <= 5 ? (
      <div className="self-start bg-neutral-100 px-2 py-2">
        <span className="text-eyebrow uppercase tracking-[0.2px] text-danger">
          {availability.unitsAvailable}{" "}
          {availability.unitsAvailable === 1 ? "room left" : "rooms left"}
        </span>
      </div>
    ) : null;

  return (
    <section className="flex flex-col border border-line bg-white">
      {/* Mobile: vertical layout */}
      <div className="flex flex-col md:hidden">
        <div className="relative h-[273px] w-full">
          <Image src={unit.image} alt={unit.name} fill sizes="100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-4 p-4">
          {roomsLeftPill}
          <h2 className="text-display font-serif text-ink">{unit.name}</h2>
          <p className="text-eyebrow normal-case text-muted">
            Sleeps {unit.occupancy.min}–{unit.occupancy.max} guests
          </p>
          {cheapestRate ? (
            <div className="flex items-stretch border border-line bg-neutral-100">
              <div className="flex flex-1 flex-col justify-center px-4 py-2">
                <span className="text-[9px] uppercase tracking-[0.2px] text-ink">
                  Total price from
                </span>
                <span className="text-base font-semibold leading-6 text-ink">
                  {formatPrice(cheapestRate.totalPrice)}
                </span>
              </div>
              <button
                type="button"
                onClick={onRequestRates}
                className="bg-ink px-4 py-4 text-base text-neutral-100 hover:bg-black"
              >
                SELECT
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden md:block">
        <div className="flex gap-4">
          <div className="relative h-[318px] flex-1">
            <Image
              src={unit.image}
              alt={unit.name}
              fill
              sizes="(max-width: 1280px) 50vw, 520px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col justify-between gap-4 px-4 py-6">
            <header className="flex flex-col gap-4">
              <h2 className="text-display font-serif text-ink">{unit.name}</h2>
              <p className="text-body text-muted">
                Sleeps {unit.occupancy.min}–{unit.occupancy.max} guests
              </p>
            </header>
            {roomsLeftPill}
          </div>
        </div>
        <div className="flex flex-col gap-4 p-4">
          {visibleRates.map((rate) => (
            <RateCard
              key={rate.rateId}
              rate={rate}
              guests={unit.occupancy.max}
              nights={nights}
              onSelect={() => onSelectRate(rate)}
            />
          ))}
          {availability.rates.length > INITIAL_RATES_VISIBLE && !showAll ? (
            <div className="flex justify-center">
              <Button variant="underline" onClick={() => setShowAll(true)}>
                Load more
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
