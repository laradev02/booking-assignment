import type { ApiError } from "@/types/api";

// Same-origin path — Next.js rewrites forward this to the upstream API
// server-side, which sidesteps the upstream's missing CORS headers.
const BROWSER_BASE = "/api/booking";

// On the server we hit the upstream directly to skip the rewrite hop.
const SERVER_BASE =
  process.env.BOOKING_API_UPSTREAM ?? "https://test-booking-api.bid.workers.dev";

const baseUrl = typeof window === "undefined" ? SERVER_BASE : BROWSER_BASE;

export class BookingApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, body: ApiError | { message?: string }) {
    super(body.message ?? `Booking API error (${status})`);
    this.name = "BookingApiError";
    this.status = status;
    this.code = "error" in body && typeof body.error === "string" ? body.error : "unknown";
  }
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
  query?: Record<string, string | number | undefined>;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const cleanedBase = baseUrl.replace(/\/$/, "");
  const cleanedPath = path.startsWith("/") ? path : `/${path}`;
  const search = new URLSearchParams();
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        search.set(key, String(value));
      }
    }
  }
  const queryString = search.toString();
  return queryString
    ? `${cleanedBase}${cleanedPath}?${queryString}`
    : `${cleanedBase}${cleanedPath}`;
}

export async function request<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? "GET",
    headers: options.body
      ? { "content-type": "application/json", accept: "application/json" }
      : { accept: "application/json" },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
    cache: "no-store",
  });

  const payload = await readJson(response);

  if (!response.ok) {
    throw new BookingApiError(response.status, (payload ?? {}) as ApiError);
  }

  return payload as TResponse;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text };
  }
}
