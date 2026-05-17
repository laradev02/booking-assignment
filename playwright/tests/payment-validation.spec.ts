import { expect, test } from "@playwright/test";

import { openBookingHome, pickFirstAvailableRange, pickFirstProperty } from "./helpers";

// Verifies that payment is gated behind validation. We seed the cart via the
// real UI rather than through localStorage, so this also doubles as a smoke
// test of the full happy path up to (but not including) the API submit.
test.describe("Payment form (Stage 3)", () => {
  test("rejects invalid card details and shows inline errors", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await pickFirstAvailableRange(page);
    await expect(page).toHaveURL(/\/booking\/rooms$/);

    const selectButtons = page.getByRole("button", { name: /^select$/i });
    await selectButtons.first().waitFor({ timeout: 15_000 });

    // SELECT opens the cart drawer; Continue moves to payment.
    await selectButtons.first().click();
    const cart = page.getByRole("dialog", { name: /your cart/i });
    await cart.getByRole("button", { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/booking\/payment$/);

    await page.getByRole("button", { name: /confirm reservation/i }).click();
    await expect(page.getByText("First name is required.")).toBeVisible();
    await expect(page.getByText(/card number doesn't look right/i)).toBeVisible();
    await expect(page.getByText(/expiration must be in mm\/yy format/i)).toBeVisible();
    await expect(page.getByText(/cvv must be 3 or 4 digits/i)).toBeVisible();
  });
});
