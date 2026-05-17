"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { FlowStepper } from "@/components/booking/flow-stepper";
import { ConfirmationSkeleton } from "@/components/booking/skeletons/confirmation-skeleton";
import { addDays, formatPrice, fromIsoDate, startOfDay } from "@/lib/format";
import { useBookingResultStore } from "@/store/booking-result-store";

// Confirmation screen — frames 2:9150 (desktop) and 2:13999 (mobile). The
// hero sits beside the green success panel on desktop and stacks above it on
// mobile; the detail rows wrap to a single column on narrow viewports.
export function ConfirmationView() {
  const router = useRouter();
  const result = useBookingResultStore((state) => state.result);
  const clear = useBookingResultStore((state) => state.clear);

  useEffect(() => {
    if (!result) router.replace("/booking");
  }, [result, router]);

  // No booking result yet (or still hydrating) — show the skeleton until the
  // guard above redirects back to the start of the flow.
  if (!result) return <ConfirmationSkeleton />;

  const checkinDate = fromIsoDate(result.checkin);
  const checkoutDate = addDays(checkinDate, result.nights);
  const daysUntilArrival = Math.max(
    0,
    Math.round((checkinDate.getTime() - startOfDay(new Date()).getTime()) / 86_400_000),
  );
  const adults = result.rooms.reduce((sum, room) => sum + room.adults, 0);
  const children = result.rooms.reduce((sum, room) => sum + room.children, 0);

  const goHome = () => {
    clear();
    router.push("/booking");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <FlowStepper current="confirmation" />

      <div className="flex justify-center px-[10px] py-10">
        <div className="flex w-full max-w-[640px] flex-col border border-line">
          {/* Hero + success panel */}
          <div className="flex flex-col md:flex-row md:items-stretch">
            <div className="relative h-[214px] w-full md:w-[233px] md:shrink-0">
              <Image
                src="/assets/images/confirmation-hero.jpg"
                alt="A sea-view suite at Sunčani Hvar"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 233px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col items-center gap-4 bg-success-light px-6 py-6 text-center">
              <div className="flex max-w-[346px] flex-col items-center gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-success" />
                  <span className="text-body text-success">Your reservation is confirmed!</span>
                </div>
                <p className="font-serif text-display text-success">
                  Congratulations on your choice, {daysUntilArrival}{" "}
                  {daysUntilArrival === 1 ? "day" : "days"} until your arrival.
                </p>
              </div>
              <div className="flex flex-col text-body text-success">
                <span>Reservation number</span>
                <span className="font-semibold">{result.bookingId}</span>
              </div>
            </div>
          </div>

          {/* Guest details */}
          <section className="flex flex-col gap-6 border-t border-line p-6">
            <h2 className="text-eyebrow uppercase tracking-[0.2px] text-muted">Guest details</h2>
            <div className="flex flex-col gap-4 md:flex-row md:gap-10">
              <DetailItem label="Guest" value={result.guestFullName} />
              <DetailItem label="E-mail" value={result.guestEmail} />
              <DetailItem label="Contact number" value={result.guestPhone} />
            </div>
          </section>

          {/* Reservation details */}
          <section className="flex flex-col gap-6 border-t border-line p-6">
            <h2 className="text-eyebrow uppercase tracking-[0.2px] text-muted">
              Reservation details
            </h2>
            <div className="flex flex-wrap gap-6 md:gap-10">
              <DetailItem label="Check-in" value={formatFullDate(checkinDate)} />
              <DetailItem label="Check-out" value={formatFullDate(checkoutDate)} />
              <DetailItem
                label="Number of nights"
                value={`${result.nights} ${result.nights === 1 ? "night" : "nights"}`}
              />
            </div>
            <div className="flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-10">
              <DetailItem label="Hotel" value={result.propertyName} />
              {result.rooms.map((room, index) => (
                <DetailItem
                  key={`${room.unitName}-${index}`}
                  label={`Room ${index + 1}`}
                  value={room.unitName}
                />
              ))}
            </div>
            <DetailItem
              label="Number of guests"
              value={`${adults} ${adults === 1 ? "adult" : "adults"}, ${children} ${
                children === 1 ? "child" : "children"
              }`}
            />
            <DetailItem label="Total" value={formatPrice(result.totalPrice)} />
          </section>

          {/* Action */}
          <div className="flex justify-center p-6">
            <button
              type="button"
              onClick={goHome}
              className="flex h-14 w-full items-center justify-center bg-ink px-4 text-body text-neutral-100 hover:bg-black md:w-auto"
            >
              Go back to homepage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      {/* Field label: Roboto Regular 13/18, Neutrals-300 — frame 2:9150 */}
      <span className="text-[13px] font-normal uppercase leading-[18px] tracking-[0.2px] text-muted">
        {label}
      </span>
      <span className="text-body text-ink">{value}</span>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 12.5l2.5 2.5L16 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
