import { expect, test } from "@playwright/test";

import {
  openBookingHome,
  openCartWithOneRoom,
  pickFirstAvailableRange,
  pickFirstProperty,
} from "./helpers";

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

  test("per-line steppers: children reveal/hide ordinal age steppers; adults bounded at 1", async ({
    page,
  }) => {
    const cart = await openCartWithOneRoom(page);

    // All locators use the aria-label strings that NumberStepper renders:
    //   `Increase ${label}` / `Decrease ${label}`
    // No CSS selectors, no text-content matching.
    const addChild    = cart.getByRole("button", { name: "Increase Children" });
    const removeChild = cart.getByRole("button", { name: "Decrease Children" });
    const decAdults   = cart.getByRole("button", { name: "Decrease Adults" });

    // Children default to 0 — the "1st child age" stepper must not exist yet.
    await expect(cart.getByRole("button", { name: "Increase 1st child age" })).toHaveCount(0);

    // Each increment reveals exactly one new ordinal age stepper.
    await addChild.click(); // 0 → 1
    await expect(cart.getByRole("button", { name: "Increase 1st child age" })).toBeVisible();

    await addChild.click(); // 1 → 2
    await expect(cart.getByRole("button", { name: "Increase 2nd child age" })).toBeVisible();

    await addChild.click(); // 2 → 3
    await expect(cart.getByRole("button", { name: "Increase 3rd child age" })).toBeVisible();

    // Decrement one step at a time — each step removes only the last stepper.
    await removeChild.click(); // 3 → 2
    await expect(cart.getByRole("button", { name: "Increase 3rd child age" })).toHaveCount(0);
    await expect(cart.getByRole("button", { name: "Increase 2nd child age" })).toBeVisible();

    await removeChild.click(); // 2 → 1
    await expect(cart.getByRole("button", { name: "Increase 2nd child age" })).toHaveCount(0);
    await expect(cart.getByRole("button", { name: "Increase 1st child age" })).toBeVisible();

    await removeChild.click(); // 1 → 0
    await expect(cart.getByRole("button", { name: "Increase 1st child age" })).toHaveCount(0);

    // Adults default to 2; one click reaches the minimum (1) and disables the button.
    await decAdults.click(); // 2 → 1
    await expect(decAdults).toBeDisabled();
  });
});
