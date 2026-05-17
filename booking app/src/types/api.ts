export type IsoDate = string; // YYYY-MM-DD

export interface PropertySummary {
  id: string;
  name: string;
  type: string;
}

export interface PropertiesResponse {
  properties: PropertySummary[];
}

export interface OccupancyRange {
  min: number;
  max: number;
}

export interface Unit {
  id: string;
  name: string;
  occupancy: OccupancyRange;
  image: string;
}

export interface UnitsResponse {
  propertyId: string;
  units: Unit[];
}

export interface CalendarDay {
  date: IsoDate;
  available: boolean;
  rateFromValue: number | null;
}

export interface CalendarResponse {
  propertyId: string;
  days: CalendarDay[];
}

export type BoardType = "BB" | "HB" | "FB" | "AI" | "RO";

export interface RatePriceBreakdown {
  date: IsoDate;
  price: number;
}

export interface RatePlan {
  rateId: string;
  rateName: string;
  boardType: BoardType;
  pricePerNight: number;
  totalPrice: number;
  breakdown: RatePriceBreakdown[];
}

export interface AvailableUnit {
  unitId: string;
  unitsAvailable: number;
  occupancy: OccupancyRange;
  rates: RatePlan[];
}

export interface AvailabilityRequest {
  checkin: IsoDate;
  nights: number;
}

export interface AvailabilityResponse {
  propertyId: string;
  checkin: IsoDate;
  nights: number;
  units: AvailableUnit[];
}

export interface BookingGuest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface BookingPayment {
  cardNumber: string;
  cvv: string;
  expiration: string; // MM/YY
  holderFirst: string;
  holderLast: string;
}

export interface BookingUnitSelection {
  unitId: string;
  rateId: string;
  quantity: number;
}

export interface CreateBookingRequest {
  propertyId: string;
  checkin: IsoDate;
  nights: number;
  units: BookingUnitSelection[];
  guest: BookingGuest;
  payment: BookingPayment;
}

export type BookingStatus = "confirmed" | "pending" | "failed";

export interface BookingConfirmation {
  bookingId: string;
  status: BookingStatus;
  totalPrice: number;
  checkin: IsoDate;
  nights: number;
}

export interface ApiError {
  error: string;
  message: string;
}
