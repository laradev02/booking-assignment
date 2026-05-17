"use client";

import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { BookingTopBar } from "@/components/booking/booking-top-bar";
import { FlowStepper } from "@/components/booking/flow-stepper";
import { ReservationSummary } from "@/components/booking/reservation-summary";
import { PaymentSkeleton } from "@/components/booking/skeletons/payment-skeleton";
import { AcceptedCards } from "@/components/booking/views/accepted-cards";
import { GuestDetailsForm, type GuestState } from "@/components/booking/views/guest-details-form";
import { PaymentMethodForm, type PaymentState } from "@/components/booking/views/payment-method-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Modal } from "@/components/ui/modal";
import { useCreateBooking } from "@/hooks/use-create-booking";
import { formatPrice } from "@/lib/format";
import {
  digitsOnly,
  validateGuestForm,
  validatePaymentForm,
  type GuestFormErrors,
  type PaymentFormErrors,
} from "@/lib/payment-validation";
import { cartTotal, useCartStore } from "@/store/cart-store";
import { useBookingResultStore } from "@/store/booking-result-store";

const EMPTY_GUEST: GuestState = {
  email: "",
  firstName: "",
  lastName: "",
  countryCode: "+385",
  phone: "",
  comments: "",
};

const EMPTY_PAYMENT: PaymentState = {
  cardNumber: "",
  expiration: "",
  cvv: "",
  holderFirst: "",
  holderLast: "",
};

export function PaymentView() {
  const router = useRouter();
  const stay = useCartStore((state) => state.stay);
  const lines = useCartStore((state) => state.lines);
  const resetCart = useCartStore((state) => state.reset);
  const setResult = useBookingResultStore((state) => state.setResult);
  const createBooking = useCreateBooking();

  const [guest, setGuest] = useState<GuestState>(EMPTY_GUEST);
  const [payment, setPayment] = useState<PaymentState>(EMPTY_PAYMENT);
  const [newsletter, setNewsletter] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Guard against landing here without a cart — but once the booking has gone
  // through we clear the cart on purpose, so skip the guard then (otherwise it
  // would race the redirect to the confirmation page and win).
  useEffect(() => {
    if (bookingComplete) return;
    if (!stay) router.replace("/booking");
    else if (lines.length === 0) router.replace("/booking/rooms");
  }, [stay, lines.length, router, bookingComplete]);

  const guestErrors: GuestFormErrors = useMemo(
    () =>
      submitAttempted
        ? validateGuestForm({
            firstName: guest.firstName,
            lastName: guest.lastName,
            email: guest.email,
            countryCode: guest.countryCode,
            phone: guest.phone,
          })
        : {},
    [guest, submitAttempted],
  );

  const paymentErrors: PaymentFormErrors = useMemo(
    () => (submitAttempted ? validatePaymentForm(payment) : {}),
    [payment, submitAttempted],
  );

  const updateGuest = (key: keyof GuestState, value: string) =>
    setGuest((current) => ({ ...current, [key]: value }));
  const updatePayment = (key: keyof PaymentState, value: string) =>
    setPayment((current) => ({ ...current, [key]: value }));

  const handleSubmit = async () => {
    if (!stay) return;
    setSubmitAttempted(true);

    const nextGuestErrors = validateGuestForm({
      firstName: guest.firstName,
      lastName: guest.lastName,
      email: guest.email,
      countryCode: guest.countryCode,
      phone: guest.phone,
    });
    const nextPaymentErrors = validatePaymentForm(payment);
    if (
      Object.keys(nextGuestErrors).length > 0 ||
      Object.keys(nextPaymentErrors).length > 0 ||
      !agreeTerms
    ) {
      return;
    }

    try {
      const confirmation = await createBooking.mutateAsync({
        propertyId: stay.propertyId,
        checkin: stay.checkin,
        nights: stay.nights,
        units: lines.map((line) => ({
          unitId: line.unitId,
          rateId: line.rateId,
          quantity: 1,
        })),
        guest: {
          firstName: guest.firstName.trim(),
          lastName: guest.lastName.trim(),
          email: guest.email.trim(),
          phone: `${guest.countryCode} ${guest.phone.trim()}`.trim(),
        },
        payment: {
          cardNumber: digitsOnly(payment.cardNumber),
          cvv: digitsOnly(payment.cvv),
          expiration: payment.expiration,
          holderFirst: payment.holderFirst.trim(),
          holderLast: payment.holderLast.trim(),
        },
      });

      setResult({
        ...confirmation,
        propertyName: stay.propertyName,
        guestFullName: `${guest.firstName.trim()} ${guest.lastName.trim()}`,
        guestEmail: guest.email.trim(),
        guestPhone: `${guest.countryCode} ${guest.phone.trim()}`.trim(),
        rooms: lines.map((line) => ({
          unitName: line.unitName,
          rateName: line.rateName,
          adults: line.adults,
          children: line.children,
          subtotal: line.totalPrice,
        })),
      });
      setBookingComplete(true);
      resetCart();
      router.push("/booking/confirmation");
    } catch {
      // Surfaced through createBooking.error below.
    }
  };

  if (bookingComplete) return null;
  // No cart yet (or still hydrating) — show the skeleton until the guard
  // above redirects back to the relevant step.
  if (!stay || lines.length === 0) return <PaymentSkeleton />;

  const termsError = submitAttempted && !agreeTerms;
  const submissionBlocked =
    submitAttempted &&
    (Object.keys(guestErrors).length > 0 ||
      Object.keys(paymentErrors).length > 0 ||
      !agreeTerms);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <BookingTopBar backHref="/booking/rooms" />
      <FlowStepper current="payment" />

      <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-10 px-4 pb-16 pt-4 md:px-10 lg:grid-cols-[1fr_360px] lg:px-20">
        <section className="flex flex-col gap-8">
          <h1 className="border-b border-line pb-6 font-serif text-[33px] leading-[38px] tracking-[0.2px] text-ink">
            Payment
          </h1>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <GuestDetailsForm guest={guest} errors={guestErrors} onChange={updateGuest} />
            <PaymentMethodForm payment={payment} errors={paymentErrors} onChange={updatePayment} />
          </div>

          <hr className="border-line" />

          <div className="flex flex-col gap-6 py-6">
            <Checkbox
              checked={newsletter}
              onChange={setNewsletter}
              label="Newsletter / promo"
              description="Sign up to hear about seasonal offers and news from Sunčani Hvar. You can unsubscribe at any time."
            />
            <Checkbox
              checked={agreeTerms}
              onChange={setAgreeTerms}
              label={
                <span>
                  I have read and agree to the{" "}
                  <a href="#terms" className="border-b border-ink">
                    terms of use
                  </a>
                </span>
              }
              error={termsError ? "Please accept the terms of use to continue." : undefined}
            />
          </div>

          {submissionBlocked ? (
            <Alert severity="error" sx={{ borderRadius: 0, fontSize: 13 }}>
              Please complete the highlighted fields and accept the terms of use before confirming.
            </Alert>
          ) : null}

          {createBooking.isError ? (
            <Alert severity="error" sx={{ borderRadius: 0, fontSize: 13 }}>
              We couldn&apos;t complete the reservation: {createBooking.error.message}. Please try
              again.
            </Alert>
          ) : null}

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={createBooking.isPending}
            className="flex w-full items-center justify-center gap-2 bg-ink py-4 text-eyebrow uppercase tracking-[0.2px] text-neutral-100 hover:bg-black disabled:bg-neutral-300"
          >
            {createBooking.isPending ? (
              <>
                <CircularProgress size={14} thickness={5} sx={{ color: "inherit" }} />
                Confirming…
              </>
            ) : (
              "Confirm reservation"
            )}
          </button>

          <AcceptedCards />
        </section>

        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <ReservationSummary />
        </div>
      </div>

      {/* Mobile summary bar  */}
      <button
        type="button"
        onClick={() => setSummaryOpen(true)}
        className="sticky bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-neutral-100 px-4 py-4 text-left lg:hidden"
      >
        <span className="flex flex-col gap-1">
          <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">
            {stay.propertyName} · {lines.length} {lines.length === 1 ? "room" : "rooms"}
          </span>
          <span className="text-eyebrow normal-case text-muted">
            {stay.nights} {stay.nights === 1 ? "night" : "nights"}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span className="flex flex-col items-end">
            <span className="text-eyebrow uppercase tracking-[0.2px] text-muted">Total</span>
            <span className="text-[23px] font-semibold leading-normal tracking-[0.2px] text-black">
              {formatPrice(cartTotal(lines))}
            </span>
          </span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7 14l5-5 5 5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <Modal
        open={summaryOpen}
        title="Reservation summary"
        onClose={() => setSummaryOpen(false)}
        className="w-full max-w-[430px]"
      >
        <ReservationSummary />
      </Modal>
    </div>
  );
}
