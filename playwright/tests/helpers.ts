import { expect, type Locator, type Page } from "@playwright/test";

export async function openBookingHome(page: Page) {
  await page.goto("/booking");
  await expect(
    page.getByRole("heading", { name: /accommodation|search/i }).first(),
  ).toBeVisible();
}

export async function pickFirstProperty(page: Page): Promise<string> {
  const tile = page.locator("button[aria-pressed]").first();
  await tile.waitFor({ state: "visible", timeout: 30_000 });
  const name = (await tile.locator("span").first().textContent()) ?? "";
  await tile.click();
  return name.trim();
}

// Picks two adjacent available days and confirms. Confirming the date range
// commits the stay and navigates straight to the room selection page.
export async function pickFirstAvailableRange(page: Page): Promise<void> {
  const cells = page.locator(`[role="gridcell"]:not([aria-disabled="true"])`);
  await cells.first().waitFor({ state: "visible", timeout: 15_000 });
  await cells.nth(0).click();
  await cells.nth(1).click();
  await page.getByRole("button", { name: /^confirm$/i }).first().click();
  await page.waitForURL(/\/booking\/rooms$/, { timeout: 15_000 });
}

// Runs the full pre-cart flow and adds one room. Returns the cart dialog
// locator, already confirmed to contain exactly one line.
export async function openCartWithOneRoom(page: Page): Promise<Locator> {
  await openBookingHome(page);
  await pickFirstProperty(page);
  await pickFirstAvailableRange(page);
  const selectButtons = page.getByRole("button", { name: /^select$/i });
  await selectButtons.first().waitFor({ timeout: 15_000 });
  await selectButtons.first().click();
  const cart = page.getByRole("dialog", { name: /your cart/i });
  await expect(cart.getByRole("listitem")).toHaveCount(1);
  return cart;
}
