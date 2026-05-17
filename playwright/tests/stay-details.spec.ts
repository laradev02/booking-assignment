import { expect, test } from "@playwright/test";

import { openBookingHome, pickFirstAvailableRange, pickFirstProperty } from "./helpers";

test.describe("Landing — accommodation + dates (Stage 1)", () => {
  test("renders the property picker with no hotel pre-selected", async ({ page }) => {
    await openBookingHome(page);
    await expect(
      page.getByRole("heading", { name: /accommodation|search/i }).first(),
    ).toBeVisible();
  });

  test("selecting a hotel swaps the card to the dates calendar", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await expect(page.locator('[role="gridcell"]').first()).toBeVisible({ timeout: 15_000 });
  });

  test("confirming dates moves on to the room selection page", async ({ page }) => {
    await openBookingHome(page);
    await pickFirstProperty(page);
    await pickFirstAvailableRange(page);

    await expect(page).toHaveURL(/\/booking\/rooms$/);
    await expect(page.getByRole("heading", { name: /rooms? available/i })).toBeVisible();
  });
});
