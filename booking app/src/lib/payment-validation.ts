// Client-side payment form validation. The API accepts raw card data for dev
// only — production must swap this for a tokenized provider (Stripe, Adyen…).

export interface PaymentFormValues {
  holderFirst: string;
  holderLast: string;
  cardNumber: string;
  expiration: string; // MM/YY
  cvv: string;
}

export interface PaymentFormErrors {
  holderFirst?: string;
  holderLast?: string;
  cardNumber?: string;
  expiration?: string;
  cvv?: string;
}

const NAME_PATTERN = /^[A-Za-zÀ-ÿ' -]{2,}$/;
const DIGITS_ONLY = /^\d+$/;
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/;

export function digitsOnly(value: string): string {
  return value.replace(/\D+/g, "");
}

export function formatCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiration(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// Luhn checksum — every issuer-network PAN passes it. Catches typos before
// we waste a round trip to the payments stub.
export function passesLuhn(cardNumber: string): boolean {
  const digits = digitsOnly(cardNumber);
  if (digits.length < 13 || digits.length > 19) return false;

  let total = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let value = Number(digits.charAt(i));
    if (shouldDouble) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    total += value;
    shouldDouble = !shouldDouble;
  }
  return total % 10 === 0;
}

export function isFutureExpiry(expiration: string): boolean {
  if (!EXPIRY_PATTERN.test(expiration)) return false;
  const [monthPart, yearPart] = expiration.split("/");
  const month = Number(monthPart);
  const year = 2000 + Number(yearPart);
  const now = new Date();
  const lastDay = new Date(year, month, 0, 23, 59, 59);
  return lastDay.getTime() >= now.getTime();
}

export function validatePaymentForm(values: PaymentFormValues): PaymentFormErrors {
  const errors: PaymentFormErrors = {};

  if (!NAME_PATTERN.test(values.holderFirst.trim())) {
    errors.holderFirst = "Enter the first name as it appears on the card.";
  }
  if (!NAME_PATTERN.test(values.holderLast.trim())) {
    errors.holderLast = "Enter the last name as it appears on the card.";
  }
  if (!passesLuhn(values.cardNumber)) {
    errors.cardNumber = "Card number doesn't look right — double-check the digits.";
  }
  if (!EXPIRY_PATTERN.test(values.expiration)) {
    errors.expiration = "Expiration must be in MM/YY format.";
  } else if (!isFutureExpiry(values.expiration)) {
    errors.expiration = "This card has expired.";
  }
  const cvv = digitsOnly(values.cvv);
  if (!DIGITS_ONLY.test(cvv) || cvv.length < 3 || cvv.length > 4) {
    errors.cvv = "CVV must be 3 or 4 digits.";
  }

  return errors;
}

export interface GuestFormValues {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phone: string;
}

export type GuestFormErrors = Partial<Record<keyof GuestFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Local part: digits, spaces, hyphens, parentheses only — no leading +
const LOCAL_PHONE_PATTERN = /^[0-9()\s-]+$/;

// Expected local-part digit counts per dialling code.
// Ranges are intentionally wide to cover both landlines and mobiles.
const COUNTRY_PHONE_RULES: Record<string, { min: number; max: number }> = {
  "+385": { min: 7, max: 9 },   // HR
  "+386": { min: 7, max: 8 },   // SI
  "+39":  { min: 6, max: 11 },  // IT
  "+43":  { min: 4, max: 13 },  // AT
  "+49":  { min: 3, max: 12 },  // DE
  "+44":  { min: 7, max: 10 },  // GB
  "+33":  { min: 9, max: 9 },   // FR
  "+1":   { min: 10, max: 10 }, // US / CA
};

export function formatPhoneInput(value: string): string {
  // Keep only digits, spaces, hyphens, parens — strip anything else.
  return value.replace(/[^0-9()\s-]/g, "");
}

export function validateGuestForm(values: GuestFormValues): GuestFormErrors {
  const errors: GuestFormErrors = {};
  if (!NAME_PATTERN.test(values.firstName.trim())) {
    errors.firstName = "First name is required.";
  }
  if (!NAME_PATTERN.test(values.lastName.trim())) {
    errors.lastName = "Last name is required.";
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email so we can send the confirmation.";
  }

  const localPart = values.phone.trim();
  const digitCount = digitsOnly(localPart).length;
  const rule = COUNTRY_PHONE_RULES[values.countryCode];

  if (localPart.length === 0 || !LOCAL_PHONE_PATTERN.test(localPart)) {
    errors.phone = "Enter a contact phone number (digits only, no country code).";
  } else if (rule && (digitCount < rule.min || digitCount > rule.max)) {
    const range =
      rule.min === rule.max ? `${rule.min}` : `${rule.min}–${rule.max}`;
    errors.phone = `Phone number for ${values.countryCode} should be ${range} digits.`;
  }

  return errors;
}
