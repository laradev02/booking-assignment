"use client";

import { Field } from "@/components/ui/field";
import { formatPhoneInput, type GuestFormErrors } from "@/lib/payment-validation";

export interface GuestState {
  email: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  phone: string;
  comments: string;
}

const COUNTRY_CODES = [
  { code: "+385", label: "HR +385" },
  { code: "+386", label: "SI +386" },
  { code: "+39", label: "IT +39" },
  { code: "+43", label: "AT +43" },
  { code: "+49", label: "DE +49" },
  { code: "+44", label: "GB +44" },
  { code: "+33", label: "FR +33" },
  { code: "+1", label: "US +1" },
];

interface GuestDetailsFormProps {
  guest: GuestState;
  errors: GuestFormErrors;
  onChange: (key: keyof GuestState, value: string) => void;
}

export function GuestDetailsForm({ guest, errors, onChange }: GuestDetailsFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-eyebrow uppercase tracking-[0.2px] text-muted md:text-left">
        Guest details
      </h2>
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="Enter your e-mail address"
        value={guest.email}
        onChange={(event) => onChange("email", event.target.value)}
        error={errors.email}
        hint="E-mail confirmation will be sent to this address"
      />
      <Field
        label="First name"
        autoComplete="given-name"
        placeholder="Enter your first name"
        value={guest.firstName}
        onChange={(event) => onChange("firstName", event.target.value)}
        error={errors.firstName}
      />
      <Field
        label="Last name"
        autoComplete="family-name"
        placeholder="Enter your last name"
        value={guest.lastName}
        onChange={(event) => onChange("lastName", event.target.value)}
        error={errors.lastName}
      />

      <div className="flex flex-col gap-2.5">
        <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">Contact number</span>
        <div className="flex">
          <select
            aria-label="Country dialling code"
            value={guest.countryCode}
            onChange={(event) => onChange("countryCode", event.target.value)}
            className="border border-line bg-white px-3 py-3 text-body text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
          >
            {COUNTRY_CODES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.label}
              </option>
            ))}
          </select>
          <input
            type="tel"
            autoComplete="tel"
            placeholder="Enter phone number"
            value={guest.phone}
            onChange={(event) => onChange("phone", formatPhoneInput(event.target.value))}
            aria-invalid={Boolean(errors.phone)}
            className={[
              "flex-1 border border-l-0 border-line bg-white px-4 py-3 text-body text-ink placeholder:text-muted",
              "focus:outline-none focus:ring-2 focus:ring-ink/30",
              errors.phone ? "border-danger" : "",
            ].join(" ")}
          />
        </div>
        {errors.phone ? (
          <span className="text-eyebrow normal-case text-danger">{errors.phone}</span>
        ) : null}
      </div>

      <label className="flex flex-col gap-2.5">
        <span className="text-eyebrow uppercase tracking-[0.2px] text-ink">
          Additional comments
        </span>
        <textarea
          rows={5}
          placeholder="Enter any additional comments"
          value={guest.comments}
          onChange={(event) => onChange("comments", event.target.value)}
          className="resize-y border border-line bg-white px-4 py-3 text-body text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
      </label>
    </div>
  );
}
