import { expect, test } from "@playwright/test";

import { openBookingHome, pickFirstAvailableRange, pickFirstProperty } from "./helpers";

// Full happy path: landing → rooms → cart → payment → confirmation. This
// books against the real test API, so it also proves the POST /bookings call
// and the redirect to the success page work end to end.
test.describe("Booking happy path", () => {
  test("completes a reservation and lands on the confirmation page", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await pickFirstAvailableRange(page);
    await expect(page).toHaveURL(/\/booking\/rooms$/);

    const selectButtons = page.getByRole("button", { name: /^select$/i });
    await selectButtons.first().waitFor({ timeout: 15_000 });
    await selectButtons.first().click();

    const cart = page.getByRole("dialog", { name: /your cart/i });
    await cart.getByRole("button", { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/booking\/payment$/);

    await page.getByLabel("E-mail").fill("test.guest@example.com");
    await page.getByLabel("First name", { exact: true }).fill("Test");
    await page.getByLabel("Last name", { exact: true }).fill("Guest");
    await page.getByPlaceholder("Enter phone number").fill("91 234 5678");

    await page.getByLabel("Card number").fill("4111111111111111");
    await page.getByLabel("Expiration date").fill("1230");
    await page.getByLabel("CVV").fill("123");
    await page.getByLabel("Card holder first name").fill("Test");
    await page.getByLabel("Card holder last name").fill("Guest");

    await page.getByRole("checkbox", { name: /terms of use/i }).check();
    await page.getByRole("button", { name: /confirm reservation/i }).click();

    await expect(page).toHaveURL(/\/booking\/confirmation$/, { timeout: 25_000 });
    await expect(page.getByText(/your reservation is confirmed/i)).toBeVisible();
  });
});
