# Section B — AI-Augmented Playwright Workflow

How I approach E2E testing with AI, and the workflow applied hands-on to the
Part 2 booking app.

The thing I keep coming back to: **AI is fast at the mechanical work and
unreliable at judgement.** Getting value out of it is mostly about being precise
on which is which, and putting humans at the checkpoints that matter.

---

## 0. The app under test — and why it is cheap to test

The single biggest factor in E2E cost is not the test framework — it's whether
the app was **built to be testable**. The Part 2 booking app was, deliberately:

| The app does this… | …so the test gets this for free |
| --- | --- |
| `NumberStepper` renders `aria-label="Increase Adults"` / `"Decrease 1st child age"` | Exact, intentional role-based locators — no `nth-child`, no test-ids. |
| Property tiles are `<button aria-pressed>` | A stable "is a hotel, and is it selected" locator. |
| The calendar is `role="grid"` with `role="gridcell"` and `aria-disabled` on unbookable days | Availability is queryable; tests pick *available* days, not fixed indices. |
| The cart is a `role="dialog"` with an accessible name | Every cart locator can be **scoped** to the dialog. |
| Form inputs use real `<label>` / `<Field>` association | `getByLabel` works; no guessing. |
| TanStack Query owns loading/error states; skeletons render while data loads | Web-first assertions (`toBeVisible`) naturally wait out the network. |

An app built accessibility-first hands you stable locators for free. An app
that wasn't forces every test onto CSS classes and `nth-child` — which AI will
happily generate, and which shatter the moment anything is restyled. The
workflow below assumes an accessible UI; on a weaker codebase the right first
move is to fix the component before writing a single test.

The harness around the suite is [`playwright.config.ts`](../playwright.config.ts)
(repo root), and its choices are themselves guardrails — covered in §4.

---

## 1. Where AI fits well

AI gives real leverage at the **mechanical and exploratory** edges of test
writing — the parts that are time-consuming but low-judgement.

| Leverage point | Why it works |
| --- | --- |
| **Scaffolding** | Generating the spec skeleton, `describe`/`test` blocks, fixtures and `playwright.config.ts` from a one-line description. Pure boilerplate, instantly verifiable. |
| **Spec → test checklist** | Turning an acceptance-criteria doc or Figma frame into a first-draft list of user paths to cover. AI is good at *enumerating*; the human then prioritises. |
| **Locator drafting from source** | Given a component's JSX, AI proposes locators. With a nudge it reaches for `getByRole`/`getByLabel` and surfaces accessibility gaps ("this button has no accessible name"). |
| **Helper / page-object extraction** | Spotting repeated flows ("seed the cart", "reach the rooms page") and refactoring them into shared helpers — exactly what produced `helpers.ts`. |
| **Failure diagnosis** | Pasting a Playwright trace, error, or flaky-run log and asking "why" — AI is fast at reading stack traces and spotting race conditions. |
| **Test data generation** | Valid/invalid card numbers (Luhn-passing vs not), boundary inputs, parametrised `test.each` tables. |
| **Coverage-gap analysis** | "Here are the components and the existing specs — what user-visible behaviour is untested?" |
| **Reading unfamiliar code** | Summarising what a screen actually does so you know *what* to test, faster. |

The common thread: AI accelerates work whose correctness a human can **check at a
glance**. If verifying the output is as slow as producing it, AI has not helped.

---

## 2. Where AI doesn't fit, or is risky

I keep AI out of the judgement calls. Its failure mode is confident, plausible,
*wrong* output — and in testing, wrong is often silent.

- **Deciding what matters.** Risk-based prioritisation — which flows are
  revenue-critical, which bugs would be catastrophic — needs product and
  business context AI doesn't have. It will happily give equal weight to a typo
  and a broken checkout.
- **Asserting the *intended* value.** This is the big one. AI writes assertions
  against **what the app currently does**, not what the spec says it *should*
  do. If the price renders wrong, AI asserts the wrong price and the test
  "passes" — it has snapshotted the bug. Expected values must come from the
  spec, set by a human. (See "AI got it wrong", §5 — this happened.)
- **Non-deterministic waits.** Unprompted, AI reaches for `waitForTimeout`. That
  is the #1 source of flake. It needs explicit, repeated instruction to use
  web-first assertions instead — and even then will regress.
- **Over-mocking.** AI will stub so much of the network that the test no longer
  proves the feature works — a green test that exercises nothing.
- **Selector strategy on a weak codebase.** If the UI lacks accessible roles, AI
  couples tests to CSS classes and `nth-child`, which shatter on any restyle.
- **Confirming a test passes.** AI cannot run the suite. Asked "does this pass?"
  it may answer "yes". A test is not done until a human (or CI) has *run* it —
  ideally several times.
- **Security / auth-boundary tests.** A missed case here is invisible and
  dangerous; these are human-authored and human-reviewed.
- **Anything touching real secrets, live payment rails, or production data.**

If getting it wrong is silent or expensive, a human owns it.

---

## 3. Proposed workflow

From "we have a feature spec or a built UI" to "we have a reviewed, merged
test suite".

**Step 0 — Prime the AI with context.** Before asking for a single test, the AI
is given the context a generic prompt lacks: the **component source** for the
screen under test, the **`helpers.ts` API** so it reuses flows instead of
re-deriving them, the **locator contract** from Step 2, and the **standing
constraints** — role-based locators, web-first assertions, no fixed waits, one
behaviour per test, locators scoped to their container. This is the analogue of
priming the agent with codebase conventions in Section A: skip it and every test
needs three correction rounds; do it and most need one.

**Step 1 — Frame the scope (human-led).** Identify the user-facing behaviours
and their risk. AI *drafts* a test charter/checklist from the spec or Figma
frames; the human prioritises, trims duplicates of unit-test coverage, and marks
what is happy-path vs edge.

**Step 2 — Locator contract (human + AI).** Review the screens for accessible
names. AI flags elements with no good locator; the human decides whether to fix
the component (preferred) or add a documented `data-testid` (escape hatch only).
Agreed *before* tests are written, so they aren't rewritten later.

**Step 3 — Scaffold (AI).** AI generates the spec files, `describe`/`test` names
from the checklist, and shared helpers/fixtures.

**Step 4 — Draft each test (AI, tight prompts).** One test at a time. The prompt
includes the relevant component source, the helper API, the locator contract,
and the standing constraints from Step 0.

**Step 5 — Harden (human).** Replace any fixed waits, scope locators to the
right container, and — most importantly — verify each assertion encodes the
**spec's** expected value, not whatever the app printed. Parametrise where
useful.

**Step 6 — Run & stabilise (human-run, AI-assisted).** Run locally, then with
`--repeat-each=5` to smoke out flake. Run headed / with traces on failure. Feed
failing traces back to AI for diagnosis; apply fixes by hand.

**Step 7 — Review (human).** PR review against the checklist in §4. AI may do a
*pre-review* (critique the diff), but a human approves and merges.

**Step 8 — CI gate.** Merge behind green CI. A genuinely flaky test is
quarantined and fixed — never "resolved" by bumping `retries`.

---

## 4. Guardrails

### The config is the first guardrail

[`playwright.config.ts`](../playwright.config.ts) encodes several decisions
*before* a single test runs:

- **`baseURL` from `PORT` env** — tests use relative paths (`page.goto("/booking")`).
  No hard-coded `localhost:3000` to break on CI or a busy port.
- **`webServer` auto-starts `npm run dev`** and waits for it — the suite cannot
  run against a stale or absent server.
- **`fullyParallel: false`, `workers: 1`** — the suite runs against a *live,
  shared* test API. Serialising avoids cross-test interference on shared state;
  it is a deliberate trade of speed for determinism.
- **`retries: 1` on CI only, `0` locally** — local runs must surface flake
  immediately; a test that needs a retry locally is a bug, not a pass.
- **`trace: "retain-on-failure"`, `screenshot: "only-on-failure"`** — every CI
  failure is debuggable from the artefact, with no overhead on green runs.
- **`actionTimeout` / `navigationTimeout` set explicitly** — bounded waits, so a
  hang fails fast with a clear message instead of stalling the job.

### Per-test review checklist

- [ ] Tests a **user-observable behaviour**, not an implementation detail.
- [ ] Locators are `getByRole` / `getByLabel` / `getByText` first. No CSS
      classes, `nth-child`, or XPath unless justified in a comment.
- [ ] **No `waitForTimeout`** or arbitrary sleeps — only web-first assertions and
      state-based waits (`waitFor`, `toBeVisible`, `waitForURL`).
- [ ] Assertions encode the **spec's** expected value, not the app's current
      output.
- [ ] Locators are **scoped** to the right container (e.g. inside the cart
      dialog) so unrelated DOM can't match.
- [ ] Test is **independent**: own setup, no order coupling, parallel-safe.
- [ ] `describe`/`test` names read as a behaviour sentence.
- [ ] No hidden dependence on environment (today's date, machine locale, a
      pre-seeded record).
- [ ] The failure message would actually tell you what broke.

### What AI is never allowed to do unsupervised

- Merge tests or approve its own PR.
- Decide expected business values.
- Touch payment with real card data, secrets, or a live environment.
- Mass-generate a suite without a human reading **every** test.
- "Fix" a flaky test by adding a sleep or raising `retries`.
- Assert against a snapshot it generated without a human confirming intent.

### Preventing flake and "testing the wrong thing"

- **Flake:** ban fixed waits in the prompt *and* add a CI grep that fails the
  build on `waitForTimeout`. Require web-first assertions. Run new tests with
  `--repeat-each` before merge. Pin viewport and any time/data-dependent input.
- **Wrong thing:** the **mutation check** — before trusting a new test, break the
  feature on purpose and confirm the test goes red. A test that can't fail is
  testing nothing. Expected values are cross-checked against the spec by the
  reviewer, never taken from AI.

---

## 5. Hands-on demonstration

### The suite

Applying the workflow to the Part 2 booking app produced **6 specs / 21 tests
(18 runnable + 3 fixme)** in [`playwright/tests/`](../playwright/tests):

| Spec | Tests | Covers |
| --- | --- | --- |
| `stay-details.spec.ts` | 3 | Stage 1 — picker renders unselected, hotel → calendar, confirm → rooms |
| `cart.spec.ts` | 1 | Stage 2 — adding two rooms, removing one in the cart drawer |
| `guest-stepper.spec.ts` | 2 | Stage 2 — **per-room adults/children steppers** (worked example below) |
| `payment-validation.spec.ts` | 12 | Stage 3 — inline validation gating the submit |
| `booking-flow.spec.ts` | 1 | Full happy path through to the confirmation page |
| `a11y.spec.ts` | 3 (fixme) | Heading hierarchy, landmark structure, form label association — marked fixme pending markup fixes |

`helpers.ts` holds the shared flow helpers — `openBookingHome`,
`pickFirstProperty`, `pickFirstAvailableRange` — extracted in Step 3. Note that
`pickFirstAvailableRange` filters `[role="gridcell"]:not([aria-disabled="true"])`:
it picks days that are *actually bookable* rather than fixed indices, which is
why the suite does not break depending on the calendar month.

### Prompts used

> _In the submitted PDF these appear as screenshots of the assistant session
> (see `screenshots/`). The verbatim prompt text is reproduced here so a
> reviewer can audit and re-run them._

**Prompt 1 — scope (Step 1):**

```
Here is the cart component (cart-summary.tsx) and the cart store (cart-store.ts).
List the user-visible behaviours worth an E2E test. Don't write tests yet —
just the checklist, and flag anything already covered by the existing specs
(cart.spec.ts adds/removes rooms).
```

**Prompt 2 — draft the test (Step 4):**

```
Write ONE Playwright test for this behaviour: "each cart line has its own
Adults and Children steppers; raising Children to N reveals N 'Nth child age'
steppers; lowering it removes them; Adults can't go below 1."

Constraints:
- Reuse the helpers in helpers.ts to reach the rooms page.
- Role-based locators only (getByRole/getByLabel). No CSS classes, no nth-child.
- Web-first assertions. NO waitForTimeout.
- Scope every locator to the cart dialog.
Here is number-stepper.tsx and cart-summary.tsx for the accessible names.
```

**Prompt 3 — harden (Step 5):**

```
Two problems with that draft: (1) you read the adult count from a `.min-w-6`
CSS class — that couples the test to Tailwind. (2) getByText(/child age/i) will
strict-mode-violate because the label text is nested in three elements.
Re-do the assertions using the steppers' aria-labels only.
```

**Prompt 4 — diagnose a failure (Step 6):**

```
guest-stepper failed on CI only. Here is the retained trace and the error
("strict mode violation: getByRole('button', { name: /select/i }) resolved to
4 elements"). Tell me the cause and the fix — don't widen the timeout.
```

### The workflow as it actually played out

I mostly stuck to the proposal — with three honest divergences:

1. **Step 2 was almost free.** The app was already built with good accessibility
   (`NumberStepper` renders `aria-label="Increase Adults"` etc., inputs use
   `<label>`, the cart is a named `dialog`). The "locator contract" took minutes
   and **no `data-testid` was needed**. On a less accessible codebase this step
   would have been the bottleneck — see §0.

2. **Hardening changed the test *strategy*, not just the syntax.** AI's first
   draft tried to read the *numeric value* out of the stepper. There is no
   accessible way to do that (the value is an unlabelled `<span>`). Rather than
   add a test-id just to read a number, the human decision was to **assert
   different observables**: the *presence* of child-age steppers and the
   *disabled* state of the Adults decrement at its minimum. That is a stronger
   test anyway — it checks what the user sees. AI fixed *how* it asserted; the
   human changed *what* it asserted.

3. **AI could not confirm the result.** As the write-up predicts, the assistant
   couldn't run the suite. `npx playwright test --list` was used to confirm
   discovery/compilation, and the human ran the test in a browser. Treating "AI
   says it passes" as authoritative was explicitly avoided.

One process note worth recording: midway through, the original spec files
briefly disappeared from disk (an environment / OneDrive-sync hiccup, unrelated
to the tests) and had to be restored. A reminder that **the suite lives in
version control** — `git` is the source of truth, not the working copy.

### Before / after — `guest-stepper.spec.ts`

**Before — AI's first draft (Prompt 2 output):**

```ts
import { test, expect } from '@playwright/test';

test('child age steppers', async ({ page }) => {
  await page.goto('http://localhost:3000/booking');
  await page.waitForTimeout(2000);
  await page.locator('button').first().click();           // pick a hotel
  await page.waitForTimeout(2000);
  await page.locator('[role="gridcell"]').nth(8).click();  // check-in
  await page.locator('[role="gridcell"]').nth(9).click();  // check-out
  await page.locator('button:has-text("Confirm")').click();
  await page.waitForTimeout(3000);

  await page.locator('button:has-text("Select")').first().click();
  await page.waitForTimeout(1000);

  // bump children to 2
  await page.locator('button:has-text("+")').nth(1).click();
  await page.locator('button:has-text("+")').nth(1).click();

  const ages = await page.locator('span').filter({ hasText: 'child age' }).count();
  expect(ages).toBe(2);

  // adults should start at 2
  const adults = await page.locator('.min-w-6').first().textContent();
  expect(adults).toBe('2');
});
```

**After — the version shipped:**

```ts
import { expect, test } from "@playwright/test";

import { openBookingHome, pickFirstAvailableRange, pickFirstProperty } from "./helpers";

// Per-room guest counts (Figma frame 1:526): every cart line owns its own
// adults / children steppers, and each child adds one ordinal "Nth child age"
// stepper. This exercises updateLineGuests + resizeChildAges through the real
// UI — the worked example for the Section B AI workflow write-up.
test.describe("Cart — per-room guest steppers (Stage 2)", () => {
  test("adjusts adults and reveals a child-age stepper per child", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await pickFirstAvailableRange(page);
    await expect(page).toHaveURL(/\/booking\/rooms$/);

    // SELECT adds one room line and opens the cart drawer.
    const selectButtons = page.getByRole("button", { name: /^select$/i });
    await selectButtons.first().waitFor({ timeout: 15_000 });
    await selectButtons.first().click();

    const cart = page.getByRole("dialog", { name: /your cart/i });
    await expect(cart.getByRole("listitem")).toHaveCount(1);

    // Steppers are addressed by their accessible names (NumberStepper renders
    // "Increase/Decrease <label>" aria-labels) — no coupling to DOM structure.
    const addChild = cart.getByRole("button", { name: /^increase children$/i });
    const removeChild = cart.getByRole("button", { name: /^decrease children$/i });
    const firstChildAge = cart.getByRole("button", { name: /increase 1st child age/i });
    const secondChildAge = cart.getByRole("button", { name: /increase 2nd child age/i });

    // Children default to 0 — no child-age steppers exist yet.
    await expect(firstChildAge).toHaveCount(0);

    // Each child raises the count by exactly one ordinal child-age stepper.
    await addChild.click();
    await expect(firstChildAge).toBeVisible();
    await addChild.click();
    await expect(secondChildAge).toBeVisible();

    // Removing the children removes their steppers again.
    await removeChild.click();
    await removeChild.click();
    await expect(firstChildAge).toHaveCount(0);
    await expect(secondChildAge).toHaveCount(0);

    // Adults are bounded — the stepper stops at its minimum of one.
    const fewerAdults = cart.getByRole("button", { name: /^decrease adults$/i });
    await fewerAdults.click(); // 2 → 1
    await expect(fewerAdults).toBeDisabled();
  });
});
```

**What changed, and why:**

| # | First draft | Shipped | Why |
| --- | --- | --- | --- |
| 1 | `page.goto('http://localhost:3000/...')` | `openBookingHome()` helper | Hard-coded host breaks on CI / different ports; `baseURL` belongs in the config. |
| 2 | 4× `waitForTimeout(...)` | web-first assertions + `waitFor` | Fixed sleeps are the main flake source — slow when short, still flaky when long. |
| 3 | `locator('button').first()` to pick a hotel | `pickFirstProperty()` (waits for `button[aria-pressed]`) | `button.first()` could hit the legend/close icon, not a hotel. |
| 4 | `gridcell.nth(8/9)` | `pickFirstAvailableRange()` (filters `:not([aria-disabled])`) | Fixed indices assume specific days are bookable — fails depending on the month. |
| 5 | `button:has-text("+")').nth(1)` | `getByRole("button", { name: /^increase children$/i })` | A page-wide `nth(1)` is meaningless and unscoped; the aria-label is exact and intentional. |
| 6 | unscoped locators | everything scoped to the `cart` dialog | Prevents matching steppers/buttons elsewhere on the page. |
| 7 | `.min-w-6` textContent to read the count | assert the **disabled** state of the decrement | Reading a value off a Tailwind class couples the test to styling; the disabled boundary is the real user-visible behaviour. |
| 8 | `span … hasText: 'child age'` count | per-stepper `aria-label` locators | Loose `getByText` matches three nested elements (strict-mode violation); aria-labels are unique. |
| 9 | asserts adults "start at 2" | dropped — not the behaviour under test | The default is an implementation detail; the test now verifies the **bound**, which is what the spec guarantees. |
| 10 | no `describe`, vague name, no comment | behaviour-sentence names + intent comment | A reviewer (and a future failure) can tell what broke and which Figma frame it maps to. |

The shipped test is **deterministic** (no sleeps, no fixed indices), **robust**
(role/label locators, scoped), and tests **observable behaviour** (steppers
appear/disappear, the bound is enforced) rather than internal values.

### What the AI got wrong, missed, or oversimplified

- **`waitForTimeout` by default.** The first draft had four fixed sleeps. AI
  reaches for them unprompted *every time*; banning them has to be a standing
  constraint, and even then it occasionally regresses on a follow-up edit.
- **Style-coupled assertions.** It read the adult count off the `.min-w-6`
  Tailwind class — a value that exists only because of how the component is
  styled today. Caught in review; fixed by asserting the disabled boundary
  instead.
- **Strict-mode-blind locators.** `getByText(/child age/i)` and
  `button.first()` look reasonable but resolve to multiple elements. AI does not
  reason about strict mode until a run fails or it is told.
- **Asserting the *current* value, not the *intended* one.** It asserted "adults
  start at 2" — true of the app today, but a default is not a guarantee. The
  spec guarantees a *minimum* of 1; that is what the shipped test asserts. This
  is exactly the silent-wrong failure mode from §2.
- **It oversimplified the flow.** `button.first()` for "pick a hotel",
  `gridcell.nth(8)` for a date — both happen to work on one screen size in one
  month and silently misfire otherwise. AI optimises for "passes once", not
  "passes always"; turning that into a real helper was human work.
- **It cannot confirm a pass.** Asked, it will say the test passes. It cannot.
  Only a run does.

---

## 6. Running the suite

```bash
npx playwright install chromium   # first run only
npm run test:e2e                  # all 6 specs / 21 tests
npx playwright test guest-stepper # the worked example
npx playwright test --repeat-each=5 guest-stepper   # flake check before merge
npx playwright test --list        # discovery/compile check (what AI can verify)
```

The suite runs against the live test API, so it also smoke-tests the real
network path end to end. `playwright.config.ts` auto-starts `npm run dev` via
`webServer`, so no separate server step is needed.

---

## 7. Screenshot index

The screenshots in `screenshots/` document the prompts and the assistant's
responses, in workflow order:

| File | Step | Shows |
| --- | --- | --- |
| `B-1.identifying-E2E-Test-scenarios.png` | 1 | Prompt 1 + the AI's behaviour checklist for the cart — already-covered items flagged (`cart.spec.ts` covers add/remove), uncovered gaps identified (per-room steppers, empty state, disabled Continue). |
| `B-2.1.locator-contact.png` | 2 | The locator review — AI confirming `NumberStepper` renders `aria-label`s, the cart is a named `dialog`, no `data-testid` needed. |
| `B-3.scaffold.png` | 3 | AI generating the `guest-stepper.spec.ts` skeleton and the shared `helpers.ts` flow helpers. |
| `B-4.draft-test.png` | 4 | Prompt 2 + the AI's first draft — `waitForTimeout`, unscoped `button.first()`, `.min-w-6` textContent, fixed `gridcell.nth(8)`. |
| `B-5.harden-test.png` | 5 | Prompt 3 + the revised test — role-based locators, scoped to the cart dialog, web-first assertions, disabled-boundary check. |
| `B-6.tests-results.png` | 6 | `npm run test:e2e` output — all 6 specs / 21 tests (18 runnable + 3 fixme) reported. |
| `B-7.trace-diagnosis.png` | 6 | Prompt 4 + AI reading a retained trace to explain the strict-mode violation (`getByRole('button', { name: /select/i })` resolving to 4 elements). |
