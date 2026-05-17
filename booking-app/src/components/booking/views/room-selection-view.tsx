"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CartDrawer } from "@/components/booking/cart/cart-drawer";
import { FlowStepper } from "@/components/booking/flow-stepper";
import { RoomCard } from "@/components/booking/room-card";
import { RoomListSkeleton } from "@/components/booking/skeletons/room-list-skeleton";
import { StayHeader } from "@/components/booking/stay-header";
import { useAvailability } from "@/hooks/use-availability";
import { useUnits } from "@/hooks/use-units";
import { cartRoomCount, cartTotal, useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/format";
import { pickCheapestRate } from "@/lib/rates";
import type { AvailableUnit, RatePlan, Unit } from "@/types/api";

interface BookableUnit {
  unit: Unit;
  availability: AvailableUnit;
}

export function RoomSelectionView() {
  const router = useRouter();
  const stay = useCartStore((state) => state.stay);
  const lines = useCartStore((state) => state.lines);
  const addLine = useCartStore((state) => state.addLine);

  const updateLineRate = useCartStore((state) => state.updateLineRate);

  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (!stay) router.replace("/booking");
  }, [stay, router]);

  const unitsQuery = useUnits(stay?.propertyId);
  const availabilityQuery = useAvailability(
    stay
      ? { propertyId: stay.propertyId, checkin: stay.checkin, nights: stay.nights }
      : undefined,
  );

  const isLoading = unitsQuery.isLoading || availabilityQuery.isLoading;
  const isError = unitsQuery.isError || availabilityQuery.isError;
  const nights = stay?.nights ?? 0;

  const bookableUnits = mergeUnitsAndAvailability(
    unitsQuery.data?.units ?? [],
    availabilityQuery.data?.units ?? [],
  );

  const addToCart = (unit: Unit, rate: RatePlan): string =>
    addLine({
      unitId: unit.id,
      unitName: unit.name,
      unitImage: unit.image,
      rateId: rate.rateId,
      rateName: rate.rateName,
      boardType: rate.boardType,
      pricePerNight: rate.pricePerNight,
      totalPrice: rate.totalPrice,
    });

  // Desktop: a rate is picked from the inline list — add it and open the cart.
  const handleSelectRate = (unit: Unit, rate: RatePlan) => {
    addToCart(unit, rate);
    setCartOpen(true);
  };

  // Mobile: SELECT adds the room with its cheapest rate, then opens the cart —
  // the "Choose rate" picker lets the guest switch the package from there.
  const handleRequestRates = (bookable: BookableUnit) => {
    const cheapest = pickCheapestRate(bookable.availability.rates);
    if (!cheapest) return;
    addToCart(bookable.unit, cheapest);
    setCartOpen(true);
  };

  // The "Choose rate" section always reflects the most-recently-added room, so
  // the rate picker is available whenever the mobile cart is open.
  const lastLine = lines.length > 0 ? lines[lines.length - 1] : undefined;
  const lastLineRates = lastLine
    ? bookableUnits.find((bookable) => bookable.unit.id === lastLine.unitId)?.availability.rates
    : undefined;
  const pendingRoom =
    lastLine && lastLineRates
      ? {
          unitName: lastLine.unitName,
          rates: lastLineRates,
          selectedRateId: lastLine.rateId,
        }
      : null;

  const handlePickRate = (rate: RatePlan) => {
    if (lastLine) updateLineRate(lastLine.lineId, rate);
  };

  const closeCart = () => setCartOpen(false);

  if (!stay) return null;

  const roomCount = cartRoomCount(lines);
  const grandTotal = cartTotal(lines);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <FlowStepper current="accommodation" />
      <StayHeader stay={stay} />

      <div className="flex flex-col gap-6 px-4 pb-32 pt-6 md:px-6 lg:px-[200px]">
        <header className="flex items-center justify-center">
          <h1 className="text-base font-semibold tracking-[0.2px] text-ink">
            {bookableUnits.length}{" "}
            {bookableUnits.length === 1 ? "ROOM AVAILABLE" : "ROOMS AVAILABLE"}
          </h1>
        </header>

        {isLoading ? <RoomListSkeleton /> : null}
        {isError ? <ErrorBlock onRetry={() => void availabilityQuery.refetch()} /> : null}
        {!isLoading && !isError && bookableUnits.length === 0 ? <EmptyBlock /> : null}

        {bookableUnits.map((bookable) => (
          <RoomCard
            key={bookable.unit.id}
            unit={bookable.unit}
            availability={bookable.availability}
            nights={nights}
            onSelectRate={(rate) => handleSelectRate(bookable.unit, rate)}
            onRequestRates={() => handleRequestRates(bookable)}
          />
        ))}
      </div>

      {/* Cart trigger — floating button (desktop) / sticky bar (mobile) */}
      {lines.length > 0 && !cartOpen ? (
        <>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="fixed bottom-6 right-6 z-40 hidden items-center gap-3 bg-ink px-5 py-3 text-neutral-100 shadow-card hover:bg-black md:flex"
          >
            <span className="text-eyebrow uppercase tracking-[0.2px]">
              Cart · {roomCount} {roomCount === 1 ? "room" : "rooms"}
            </span>
            <span className="text-base font-semibold leading-6">{formatPrice(grandTotal)}</span>
          </button>

          <div className="sticky bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-ink px-4 py-4 text-neutral-100 md:hidden">
            <div className="flex flex-col">
              <span className="text-eyebrow uppercase tracking-[0.2px]">
                Total ({roomCount} {roomCount === 1 ? "room" : "rooms"})
              </span>
              <span className="text-base font-semibold leading-6">{formatPrice(grandTotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="bg-white px-4 py-2 text-eyebrow uppercase tracking-[0.2px] text-ink hover:bg-neutral-100"
            >
              View cart
            </button>
          </div>
        </>
      ) : null}

      <CartDrawer
        open={cartOpen}
        onClose={closeCart}
        onAddMore={closeCart}
        onCheckout={() => router.push("/booking/payment")}
        pendingRoom={pendingRoom}
        onPickRate={handlePickRate}
      />
    </div>
  );
}

function mergeUnitsAndAvailability(
  units: Unit[],
  availability: AvailableUnit[],
): BookableUnit[] {
  const lookup = new Map(availability.map((entry) => [entry.unitId, entry]));
  const merged: BookableUnit[] = [];
  for (const unit of units) {
    const entry = lookup.get(unit.id);
    if (entry && entry.rates.length > 0 && entry.unitsAvailable > 0) {
      merged.push({ unit, availability: entry });
    }
  }
  return merged;
}

function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 border border-line p-8">
      <p className="text-body text-ink">We couldn't load rooms for those dates.</p>
      <button type="button" className="text-eyebrow underline" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

function EmptyBlock() {
  return (
    <div className="flex flex-col items-center gap-2 border border-line p-8">
      <p className="text-body text-ink">No rooms available for those dates.</p>
      <p className="text-body text-muted">Try a different date range or another hotel.</p>
    </div>
  );
}
