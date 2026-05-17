"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Calendar, Legend } from "@/components/booking/calendar";
import { PropertyListSkeleton } from "@/components/booking/skeletons/property-list-skeleton";
import { Modal } from "@/components/ui/modal";
import { useProperties } from "@/hooks/use-properties";
import { addDays, formatDateShort, fromIsoDate, toIsoDate } from "@/lib/format";
import { useCartStore } from "@/store/cart-store";
import type { IsoDate, PropertySummary } from "@/types/api";

type Step = "accommodation" | "dates";


export function LandingView() {
  const router = useRouter();
  const storedStay = useCartStore((state) => state.stay);
  const setStay = useCartStore((state) => state.setStay);

  const [property, setProperty] = useState<{ id: string; name: string } | null>(null);
  const [checkin, setCheckin] = useState<IsoDate | null>(null);
  const [nights, setNights] = useState<number>(1);
  const [step, setStep] = useState<Step>("accommodation");
  const [legendOpen, setLegendOpen] = useState(false);

  useEffect(() => {
    if (storedStay) {
      setProperty({ id: storedStay.propertyId, name: storedStay.propertyName });
      setCheckin(storedStay.checkin);
      setNights(storedStay.nights);
      setStep("dates");
    }
  }, [storedStay]);

  const handlePropertyChosen = (next: PropertySummary) => {
    setProperty({ id: next.id, name: next.name });
    setStep("dates");
  };

  const handleDatesConfirmed = ({
    checkin: nextCheckin,
    nights: nextNights,
  }: {
    checkin: IsoDate;
    nights: number;
  }) => {
    if (!property) return;
    setCheckin(nextCheckin);
    setNights(nextNights);
    setStay({
      propertyId: property.id,
      propertyName: property.name,
      checkin: nextCheckin,
      nights: nextNights,
    });
    router.push("/booking/rooms");
  };

  return (
    <>
      {/* Desktop */}
      <section className="relative hidden h-[100dvh] min-h-[820px] w-full md:block">
        <video
          src="/assets/videos/Hvar.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-overlay" aria-hidden="true" />
        <div className="relative z-10 flex h-full items-center justify-center px-6 py-10">
          <div className="flex max-h-full w-full max-w-modal flex-col overflow-hidden bg-white shadow-card">
            <CardHeader
              step={step}
              onBack={() => setStep("accommodation")}
            />
            <div className="flex flex-1 flex-col overflow-y-auto">
              {step === "accommodation" ? (
                <PropertyList
                  orientation="grid"
                  selectedId={property?.id}
                  onSelect={handlePropertyChosen}
                />
              ) : (
                <Calendar
                  propertyId={property?.id}
                  initialCheckin={checkin ?? undefined}
                  initialNights={nights}
                  onConfirm={handleDatesConfirmed}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile*/}
      <section className="mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col bg-white md:hidden">
        <div className="flex flex-1 flex-col">
        {/* Header — frame 2:10971 */}
        <header className="flex items-center gap-3 border-b border-line bg-white/90 pb-2 pl-6 pr-4 pt-6">
          <button
            type="button"
            onClick={() => setLegendOpen(true)}
            aria-label="Show calendar legend"
            className="grid size-6 shrink-0 place-items-center text-ink hover:opacity-70"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="8" r="1.1" fill="currentColor" />
              <path
                d="M12 11.5v5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <h1 className="flex-1 text-center text-[13px] font-semibold leading-4 tracking-[0.2px] text-muted">
            SEARCH
          </h1>
          <button
            type="button"
            aria-label="Exit search"
            onClick={() => router.push("/")}
            className="grid size-6 shrink-0 place-items-center text-ink hover:opacity-70"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 5l14 14M19 5L5 19"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        {/* Tabs — frame 2:10975 */}
        <div className="flex items-stretch" role="tablist">
          <TabButton
            active={step === "accommodation"}
            onClick={() => setStep("accommodation")}
            label="ACCOMMODATION"
            value={property?.name}
          />
          <TabButton
            active={step === "dates"}
            onClick={() => setStep("dates")}
            label="DATES"
            value={
              checkin
                ? `${formatDateShort(checkin)} — ${formatDateShort(
                    toIsoDate(addDays(fromIsoDate(checkin), nights)),
                  )}`
                : undefined
            }
          />
        </div>
        <div className="flex flex-1 flex-col">
          {step === "accommodation" ? (
            <PropertyList
              orientation="stack"
              selectedId={property?.id}
              onSelect={handlePropertyChosen}
            />
          ) : (
            <Calendar
              propertyId={property?.id}
              initialCheckin={checkin ?? undefined}
              initialNights={nights}
              onConfirm={handleDatesConfirmed}
              compact
            />
          )}
        </div>
        </div>
      </section>

      <Modal
        open={legendOpen}
        title="Date legend"
        onClose={() => setLegendOpen(false)}
        className="w-full max-w-[430px]"
      >
        <Legend align="between" />
      </Modal>
    </>
  );
}

// ---------- Pieces --------------------------------------------------------

function CardHeader({ step, onBack }: { step: Step; onBack: () => void }) {
  return (
    <header className="flex items-center border-b border-line py-6 pl-12 pr-4">
      <span aria-hidden="true" className="size-6" />
      <h1 className="flex-1 text-center text-eyebrow uppercase text-muted tracking-[0.2px]">
        {step === "dates" ? "Dates" : "Accommodation"}
      </h1>
      {step === "dates" ? (
        <button
          type="button"
          aria-label="Close dates and return to accommodation"
          onClick={onBack}
          className="grid size-6 place-items-center text-muted transition-colors hover:text-ink"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 5l14 14M19 5L5 19"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : (
        <span aria-hidden="true" className="size-6" />
      )}
    </header>
  );
}

function TabButton({
  active,
  onClick,
  label,
  value,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  value?: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={[
        "flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-2 py-2",
        active ? "border-b-2 border-ink" : "border-b-2 border-line",
      ].join(" ")}
    >
      <span
        className={[
          "text-[13px] leading-4 tracking-[0.2px]",
          active ? "font-semibold text-ink" : "font-normal text-muted",
        ].join(" ")}
      >
        {label}
      </span>
      {value ? (
        <span className="max-w-full truncate text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-muted">
          {value}
        </span>
      ) : null}
    </button>
  );
}

interface PropertyListProps {
  orientation: "grid" | "stack";
  selectedId?: string;
  onSelect: (property: PropertySummary) => void;
}

function PropertyList({ orientation, selectedId, onSelect }: PropertyListProps) {
  const { data, isLoading, isError, refetch } = useProperties();

  if (isLoading) {
    return <PropertyListSkeleton orientation={orientation} />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
        <p className="text-body text-ink">We couldn't load the hotels.</p>
        <button type="button" onClick={() => void refetch()} className="text-eyebrow underline">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className={orientation === "grid" ? "flex flex-wrap" : "flex flex-col"}>
      {data?.properties.map((property) => {
        const selected = selectedId === property.id;
        return (
          <button
            key={property.id}
            type="button"
            onClick={() => onSelect(property)}
            aria-pressed={selected}
            className={[
              "flex flex-col items-start gap-1 border border-line px-6 py-4 text-left transition-colors md:px-10",
              orientation === "grid" ? "w-1/2" : "w-full",
              selected ? "bg-neutral-100" : "bg-white hover:bg-neutral-100",
            ].join(" ")}
          >
            <span className="font-serif text-display text-ink">{property.name}</span>
            <span className="text-body text-ink">{readableType(property.type)}</span>
          </button>
        );
      })}
    </div>
  );
}

function readableType(type: string): string {
  return type
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}
