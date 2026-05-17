# Booking App

Next.js 15 booking flow built for the B.I.D. GRUPA frontend assignment (Part 2).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 — App Router, React 19, Server Components by default |
| Language | TypeScript — `strict` + `noUncheckedIndexedAccess` |
| Styling | Tailwind 3.4 with custom design tokens (`tailwind.config.ts`) + SCSS mirror (`src/styles/_tokens.scss`) |
| Component library | Hand-rolled Tailwind primitives in `components/ui/`. MUI used narrowly: `AppRouterCacheProvider` (SSR-safe Emotion), `Skeleton`, `Alert`, `CircularProgress`. |
| Server state | TanStack Query v5 |
| Client state | Zustand v5 with `persist` middleware |

## Getting started

```bash
npm install
npm run dev       # http://localhost:3000
```

The app proxies the booking API through a Next.js rewrite — no CORS setup needed.
The upstream URL stays server-side only; the browser hits `/api/booking/*`.

## Key env var

```
NEXT_PUBLIC_BOOKING_API_URL=https://test-booking-api.bid.workers.dev
```

Copy `.env.local.example` or create `.env.local` with the line above.

## Booking flow

| Route | Stage |
| --- | --- |
| `/booking` | Stage 1 — property + date selection |
| `/booking/rooms` | Stage 2 — room selection, guest counts, cart |
| `/booking/payment` | Stage 3 — guest details + payment form |
| `/booking/confirmation` | Confirmation screen |

## Project structure

```
src/
├── api/            Typed fetch wrapper + endpoint functions (server-side proxy)
├── app/            Next.js App Router pages and layouts
├── components/
│   ├── booking/    Feature components (calendar, cart, room card, skeletons…)
│   │   ├── cart/   Cart drawer + summary
│   │   ├── skeletons/
│   │   └── views/  Full-screen views (landing, rooms, payment, confirmation)
│   └── ui/         Design-system primitives (Button, Field, Checkbox, Modal…)
├── hooks/          TanStack Query hooks
├── lib/            Pure utilities (format, validation, rates…)
├── store/          Zustand stores (cart, booking result)
├── styles/         globals.scss + _tokens.scss
└── types/          API response types
```
