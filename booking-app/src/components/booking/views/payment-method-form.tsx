"use client";

import { Field } from "@/components/ui/field";
import {
  formatCardNumber,
  formatExpiration,
  type PaymentFormErrors,
} from "@/lib/payment-validation";

export interface PaymentState {
  cardNumber: string;
  expiration: string;
  cvv: string;
  holderFirst: string;
  holderLast: string;
}

interface PaymentMethodFormProps {
  payment: PaymentState;
  errors: PaymentFormErrors;
  onChange: (key: keyof PaymentState, value: string) => void;
}

export function PaymentMethodForm({ payment, errors, onChange }: PaymentMethodFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-eyebrow uppercase tracking-[0.2px] text-muted md:text-left">
        Payment method
      </h2>
      <Field
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="Enter your credit card number"
        value={payment.cardNumber}
        onChange={(event) => onChange("cardNumber", formatCardNumber(event.target.value))}
        error={errors.cardNumber}
      />
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Expiration date"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={payment.expiration}
          onChange={(event) => onChange("expiration", formatExpiration(event.target.value))}
          error={errors.expiration}
        />
        <Field
          label="CVV"
          inputMode="numeric"
          autoComplete="cc-csc"
          maxLength={4}
          placeholder="---"
          value={payment.cvv}
          onChange={(event) => onChange("cvv", event.target.value.replace(/\D/g, "").slice(0, 4))}
          error={errors.cvv}
        />
      </div>
      <Field
        label="Card holder first name"
        autoComplete="cc-given-name"
        placeholder="Enter your card holder first name"
        value={payment.holderFirst}
        onChange={(event) => onChange("holderFirst", event.target.value)}
        error={errors.holderFirst}
      />
      <Field
        label="Card holder last name"
        autoComplete="cc-family-name"
        placeholder="Enter your card holder last name"
        value={payment.holderLast}
        onChange={(event) => onChange("holderLast", event.target.value)}
        error={errors.holderLast}
      />
    </div>
  );
}
