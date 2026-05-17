import { request } from "./http";
import type {
  AvailabilityRequest,
  AvailabilityResponse,
  BookingConfirmation,
  CalendarResponse,
  CreateBookingRequest,
  IsoDate,
  PropertiesResponse,
  UnitsResponse,
} from "@/types/api";

export const bookingApi = {
  listProperties(signal?: AbortSignal): Promise<PropertiesResponse> {
    return request<PropertiesResponse>("/properties", { signal });
  },

  listUnits(propertyId: string, signal?: AbortSignal): Promise<UnitsResponse> {
    return request<UnitsResponse>(`/properties/${propertyId}/units`, { signal });
  },

  fetchCalendar(
    propertyId: string,
    range: { start: IsoDate; end: IsoDate },
    signal?: AbortSignal,
  ): Promise<CalendarResponse> {
    return request<CalendarResponse>(`/properties/${propertyId}/calendar`, {
      query: range,
      signal,
    });
  },

  fetchAvailability(
    propertyId: string,
    payload: AvailabilityRequest,
    signal?: AbortSignal,
  ): Promise<AvailabilityResponse> {
    return request<AvailabilityResponse>(`/properties/${propertyId}/availability`, {
      method: "POST",
      body: payload,
      signal,
    });
  },

  createBooking(payload: CreateBookingRequest, signal?: AbortSignal): Promise<BookingConfirmation> {
    return request<BookingConfirmation>("/bookings", {
      method: "POST",
      body: payload,
      signal,
    });
  },
};
