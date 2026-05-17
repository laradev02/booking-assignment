import { expect, test } from "@playwright/test";

import { openBookingHome, pickFirstAvailableRange, pickFirstProperty } from "./helpers";

test.describe("Cart drawer (Stage 2)", () => {
  test("adds two rooms and lets the user remove one", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await pickFirstAvailableRange(page);
    await expect(page).toHaveURL(/\/booking\/rooms$/);

    const selectButtons = page.getByRole("button", { name: /^select$/i });
    await selectButtons.first().waitFor({ timeout: 15_000 });

    // The first SELECT adds the room and opens the cart drawer.
    await selectButtons.nth(0).click();
    const cart = page.getByRole("dialog", { name: /your cart/i });
    await expect(cart.getByRole("listitem")).toHaveCount(1);

    // Close the drawer, then add a second room.
    await cart.getByRole("button", { name: /close cart/i }).click();
    await selectButtons.nth(1).click();
    await expect(cart.getByRole("listitem")).toHaveCount(2);

    // Removing a line drops the count back to one.
    await cart.getByRole("button", { name: /remove/i }).first().click();
    await expect(cart.getByRole("listitem")).toHaveCount(1);
  });
});
