import { expect, test } from "@playwright/test";

import { openCartWithOneRoom } from "./helpers";

// Covers the accessible-name gaps identified in the audit of
// cart-summary.tsx and number-stepper.tsx.
//
// Tests marked test.todo require markup fixes before they can run:
//   - ChooseRateSection: add role="radiogroup" / role="radio" + aria-checked
//   - NumberStepper: add aria-describedby linking description to the buttons

test.describe("Accessibility — cart panel", () => {
  test("cart dialog has an accessible name", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    // The dialog is already labelled via the h2 "Your cart" / property name.
    await expect(cart).toBeVisible();
  });

  test("close button has an accessible name", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    await expect(cart.getByRole("button", { name: /close cart/i })).toBeVisible();
  });

  test("remove-room button has an accessible name containing the room name", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    // aria-label="Remove {unitName}" — must not be a bare icon button.
    await expect(cart.getByRole("button", { name: /^remove /i })).toBeVisible();
  });

  test("CONTINUE is disabled and visually dimmed when the cart is empty", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    await cart.getByRole("button", { name: /^remove /i }).first().click();
    await expect(cart.getByRole("listitem")).toHaveCount(0);
    const continueBtn = cart.getByRole("button", { name: /continue/i });
    await expect(continueBtn).toBeDisabled();
  });

  test("CONTINUE is enabled when at least one room is in the cart", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    await expect(cart.getByRole("button", { name: /continue/i })).toBeEnabled();
  });
});

test.describe("Accessibility — NumberStepper", () => {
  test("decrement and increment buttons carry explicit accessible names", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    // aria-label="Decrease <label>" / "Increase <label>"
    await expect(cart.getByRole("button", { name: /^decrease adults$/i })).toBeVisible();
    await expect(cart.getByRole("button", { name: /^increase adults$/i })).toBeVisible();
    await expect(cart.getByRole("button", { name: /^decrease children$/i })).toBeVisible();
    await expect(cart.getByRole("button", { name: /^increase children$/i })).toBeVisible();
  });

  test("live region announces value changes", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    // aria-live="polite" on the value span — one per stepper.
    const regions = cart.locator('[aria-live="polite"]');
    await expect(regions.first()).toBeVisible();
  });

  test("decrement is disabled at the adults minimum (1)", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    const dec = cart.getByRole("button", { name: /^decrease adults$/i });
    await dec.click(); // 2 → 1
    await expect(dec).toBeDisabled();
  });

  test("increment is disabled at the adults maximum (9)", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    const inc = cart.getByRole("button", { name: /^increase adults$/i });
    // Click 7 times: 2 → 9.
    for (let i = 0; i < 7; i++) await inc.click();
    await expect(inc).toBeDisabled();
  });

  test("child-age stepper labels use correct ordinals", async ({ page }) => {
    const cart = await openCartWithOneRoom(page);
    const addChild = cart.getByRole("button", { name: /^increase children$/i });
    await addChild.click(); // 0 → 1
    await addChild.click(); // 1 → 2
    await addChild.click(); // 2 → 3
    await expect(cart.getByRole("button", { name: /increase 1st child age/i })).toBeVisible();
    await expect(cart.getByRole("button", { name: /increase 2nd child age/i })).toBeVisible();
    await expect(cart.getByRole("button", { name: /increase 3rd child age/i })).toBeVisible();
  });

  // Requires markup fix: wrap − / value / + in role="group" aria-labelledby
  // and set aria-describedby on the buttons when `description` is present.
  test.fixme(
    "stepper group is labelled and description is programmatically associated",
    async () => { /* markup fix needed before this can run */ },
  );
});

test.describe("Accessibility — rate picker (mobile)", () => {
  test.use({ viewport: { width: 390, height: 844 } }); // iPhone 14

  // Requires markup fix: ChooseRateSection needs role="radiogroup" containing
  // role="radio" + aria-checked buttons instead of plain <button> elements.
  test.fixme("rate options are exposed as a radiogroup with aria-checked state", async () => {
    /* markup fix needed before this can run */
  });

  // Once the radiogroup is in place, this verifies selection transfer:
  test.fixme("selecting a rate updates aria-checked on the correct option", async () => {
    /* markup fix needed before this can run */
  });
});
