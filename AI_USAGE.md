# AI Usage

How AI assistance was used while building this assignment — the booking app
(Part 2), the Figma-to-code work (Section A), and the Playwright/QA write-up
(Section B). **AI did a lot of the typing and none of the deciding.** Every
architectural call, every expected value, and every "is this actually correct"
judgement in this repo is mine. The sections below show where the line sat and
why I drew it there.

---

## Tools used

| Tool | What I used it for |
| --- | --- |
| **Claude (via Claude Code)** | The main pair-programmer. Scaffolding the Next.js App Router structure, the typed API client (`src/api/`), and the TanStack Query hooks; refactors — extracting the `components/ui/` primitives, the `useOverlayDismiss` hook, replacing unsafe casts with TanStack Query's `skipToken`; generating the Playwright spec skeletons and the shared `helpers.ts`; drafting the Section B write-up; and rubber-ducking APIs I don't touch daily — `skipToken`, Zustand's `persist` middleware, the MUI App Router cache provider. |
| **Figma Dev Mode MCP server** | Section A demonstration. Wired `mcp.figma.com` into the agent to pull frame `2:8273` (the Payment screen) — `get_metadata`, `get_screenshot`, `get_design_context` — and convert the Reservation Summary into a token-driven, data-bound component. The MCP *extracts*; the agent *converts*; I *review*. |
| **Editor inline completion** | Autocomplete-level only — finishing obvious lines, JSX prop names, import statements. Nothing I didn't already have in my head. |
| **Playwright `--list` + Trace Viewer** | Not AI, but this is *how* I verified AI's test output instead of trusting it. `--list` for discovery/compile checks; the Trace Viewer for reading failures frame-by-frame. AI cannot run a suite — these close that gap. |

The split I held to throughout: **AI drafts, I decide.** Anything where a wrong
answer is *silent* (a validator that green-lights bad input) or *expensive* (a
design decision baked into twenty files) stayed manual or got reviewed
line-by-line. The rest — boilerplate, scaffolding, enumeration — I delegated
freely, because for that work I can verify the output at a glance.

---

## Prompts I was proudest of

**1 — Designing the API layer around the CORS constraint**

> The test booking API sends no CORS headers, so I can't call it from the
> browser. I'm on Next.js 15 (App Router). I want: typed endpoint functions,
> one `fetch` wrapper that normalises every failure into a single error type,
> and the upstream URL never shipped in the client bundle. Propose the layering
> *before* writing code — where the proxy lives, what's server-only, what the
> browser actually hits.

Why it worked: I handed it the **hard constraint** *and* the **failure mode**,
then explicitly asked for the design *before* any code. That one instruction —
"propose the layering first" — is the difference between getting an architecture
I can argue with and getting a wall of code I'd have to reverse-engineer. The
result is the design now in the repo: the browser hits same-origin
`/api/booking/*`, a Next.js `rewrites()` rule forwards it server-side, and
`src/api/http.ts` flips its `baseUrl` on `typeof window` so the upstream URL
never reaches the client bundle. `BookingApiError` collapses every failure path
— non-2xx, empty body, non-JSON body — into one typed error the Query hooks can
handle uniformly. I could critique that plan in plain English before a single
line was written; that is what made it cheap to get right.

**2 — Forcing one component for two Figma frames**

> Here are two Figma frames for the cart: a 400px right-hand drawer on desktop
> (2:8528) and a full-screen bottom sheet on mobile (1:526). Build it as ONE
> component with a single source of truth for state — not two — switching
> layout with Tailwind breakpoints. Call out anything in the frames that
> genuinely can't share markup.

Why it worked: left to itself, AI sees two frames and ships two near-duplicate
components — and the duplication is invisible until they drift apart in a later
edit. Naming the anti-pattern up front ("ONE component", "single source of
truth") *and* asking it to **surface the genuine divergences** rather than
paper over them kept the result honest: the cart state lives once in the Zustand
store, and `CartDrawer`/`CartSummary` only branch on layout. This is the same
discipline as Section A's "this is one component, rendered twice" — the reusable
-vs-duplicated call is mine to make; the prompt just makes the AI execute it
instead of quietly deciding otherwise.

**3 — Turning a screen into a test checklist (Section B, workflow step 1)**

> Here's `cart-summary.tsx` and `cart-store.ts`. List the user-visible
> behaviours worth an E2E test — just the checklist, not code — and flag
> anything `cart.spec.ts` already covers.

Why it worked: enumeration is AI's strength; prioritisation is mine. Scoping the
prompt to one area, **banning code**, and pointing at existing coverage gave me
a clean gap list instead of a redundant pile of tests — and that list is exactly
how `guest-stepper.spec.ts` came to exist (the per-room steppers were the one
behaviour `cart.spec.ts` didn't touch). A good prompt here is mostly about
*constraining* the AI to the part it's reliably good at.

---

## When AI got it wrong

**The prompt:**

> Add a guard to the payment page: if there's no stay or no rooms in the cart,
> redirect back to the appropriate step.

**The bad output:** a `useEffect` that did exactly, and only, that —

```ts
useEffect(() => {
  if (!stay) router.replace("/booking");
  else if (lines.length === 0) router.replace("/booking/rooms");
}, [stay, lines.length, router]);
```

It looks correct. For the state it was shown, it *is* correct. What AI couldn't
know — because nothing in the prompt told it — is the **transition** on a
successful booking: in `handleSubmit` I call `resetCart()` (which empties
`lines`) and then `router.push("/booking/confirmation")`. The guard's effect
re-ran the instant `lines` went empty, saw an empty cart, and fired
`router.replace("/booking/rooms")` — racing the confirmation push, and winning.

**How I caught it:** running the happy path by hand. You complete a booking, the
confirmation screen flashes for a single frame, and then you're bounced back to
room selection. No error, no console warning — just a wrong destination. This is
the textbook AI failure mode: code that is correct for the *snapshot* it was
given and blind to a *state change* it was never told about. It's also precisely
why `booking-flow.spec.ts` asserts that the confirmation URL **sticks**, not
just that it appears.

**How I fixed it:** a `bookingComplete` flag, set *before* `resetCart()`, that
short-circuits the guard (`if (bookingComplete) return;`). The component also
returns `null` once `bookingComplete` is true, so nothing renders during the
redirect. The comment above the effect in `payment-view.tsx` documents the race
in plain language, so the next person — AI or human — doesn't "simplify" the
flag away. The lesson I took: guards, cleanup logic, and effects are exactly
where "correct for the snapshot, wrong for the transition" bites, and they
deserve a manual walk-through of the *flow*, not just the state.

---

## What I deliberately didn't delegate

**The payment validation logic** (`src/lib/payment-validation.ts`) — the Luhn
checksum, the expiry check, the field regexes. I wrote these by hand, on
purpose:

- It is the closest thing to security-sensitive code in the app. A validator
  that is *silently* wrong is worse than no validator at all — it passes bad
  input with a green light, and nobody notices until a real card is rejected or
  a junk one accepted.
- Luhn specifically is a classic AI near-miss. It will produce something that
  *looks* right but doubles digits from the wrong end, or mishandles the parity
  toggle, or gets the 13–19 length bounds wrong. The version I shipped walks the
  digits **right-to-left** with an explicit `shouldDouble` toggle — I can defend
  every line of it in review, which I could not do for a plausible-looking
  generated one without auditing it digit by digit anyway. Writing it correctly
  once was cheaper than trusting-then-verifying.
- It is ~20 lines. The whole point of delegation is leverage; there is none here.

I'd also call out the **design-token layer** — `tailwind.config.ts` and
`src/styles/_tokens.scss`. These two files mirror the Figma variables and **must
agree with each other**; nothing enforces that but discipline. Every hex,
spacing step and type value was read off the frames and written by hand. I kept
it manual deliberately: token drift is invisible until someone notices the brand
colour is subtly off across half the app, and "the AI guessed `#1e1e1e` for
`#1F1F1F`" is exactly the kind of error that survives a casual review. The tokens
are the contract the rest of the styling depends on — that contract is human-owned.

---

## Reflection

**The architecture would have been identical.** This is the part worth being
clear about, because it is easy to assume AI shaped the design — it did not. The
decisions that define this app were made before any code was generated, and they
were mine: proxying the booking API through a Next.js rewrite instead of fighting
the missing CORS headers; modelling the cart as **one line per `SELECT`** so two
of the same room are two independently-editable rows; giving each line its own
`childAges` array that grows and shrinks with the child count; collapsing every
API failure into a single typed `BookingApiError`; keeping MUI to a scalpel-thin
role and hand-rolling the design-system primitives in Tailwind. Hand me an
offline editor and no AI, and I produce the same `src/api/` layering, the same
`cart-store.ts` shape, the same component boundaries. AI is a faster way to
*reach* a design; it is not where the design came from.

**What would have changed is where the hours went.** Building this without AI,
the bulk of the clock would have been spent *typing things I already knew how to
type* — and that is the genuinely useful thing to be precise about:

- **The boilerplate tax.** The typed endpoint wrappers, the `fetch` wrapper with
  its query-string builder and JSON-or-text fallback, the eight TanStack Query
  hooks with their `queryKey` conventions, the five skeleton components, the
  responsive scaffolding for every screen, the Playwright config and helpers —
  none of this is *hard*, but all of it is *slow*. Hours of mechanical work
  whose correctness I can verify in seconds. That is the ideal thing to
  delegate, and delegating it is what freed the time for the parts that
  genuinely needed thought.
- **The recall tax.** A handful of APIs I don't touch weekly — TanStack Query
  v5's `skipToken`, Zustand's `persist` with `partialize` and a versioned
  storage key, the MUI App Router cache provider for SSR-safe Emotion. Without
  AI I would have got each of these right eventually, by reading docs and
  trial-and-error. AI turned each twenty-minute detour into a two-minute
  confirmation. It did not teach me anything I couldn't have looked up; it
  removed the *latency* of looking it up.
- **The friction tax on testing.** This one had a knock-on effect on quality.
  When scaffolding a Playwright spec is a chore, there is always an excuse to
  skip "one more" edge case. When scaffolding is cheap, that excuse evaporates —
  so I wrote *more* tests than I would have under time pressure without AI. The
  per-room stepper coverage in `guest-stepper.spec.ts` is a flow I might have
  let slide on a manual timeline; AI made covering it nearly free.

**So the net effect was not "AI built it for me" — it was a reallocation.** The
mechanical hours shrank, and that time moved onto the work that actually decides
whether the app is good: the API boundary, the cart data model, the redirect
race, the test strategy. I spent *more* of my attention on the hard 20%, not
less — because AI absorbed the easy 80%.

**The honest cost.** AI is a fast, confident generator, and confidence is not
correctness — the redirect-race bug in the section above is the proof. So a
larger share of my effort shifted into **review**, and review of AI output is a
specific, deliberate discipline, not a glance: reading every diff line by line;
checking that each test assertion encodes the *intended* behaviour from the spec
rather than the app's *current* output; walking user flows by hand to catch
transition bugs that look correct in any single snapshot; and breaking features
on purpose to watch the tests go red before I trust them green. Building without
AI, more of my time is *writing* and less is *auditing*. Building with it, the
balance flips — and that is a fair trade only as long as the auditing is real.

AI made me faster and broader on this assignment. It did so only because the
judgement  what to build, what to test, what to trust stayed mine.
