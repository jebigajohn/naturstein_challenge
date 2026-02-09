import { test, expect } from "@playwright/test";

test.describe("Booking Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows header and categories on load", async ({ page }) => {
    await expect(page.locator("h1")).toHaveText("Naturstein Valentin");
    await expect(page.getByText("Wählen Sie einen Bereich")).toBeVisible();

    // Three categories should be visible
    await expect(page.getByRole("heading", { name: "Beratung" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Gestaltung" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Service" })).toBeVisible();
  });

  test("navigates through full 5-step booking flow", async ({ page }) => {
    // Step 1: Select category
    await page.getByRole("button", { name: /Beratung/ }).click();
    await expect(page.getByText("Wählen Sie eine Dienstleistung")).toBeVisible();

    // Step 2: Select service — pick Reklamation (30 min, less likely to conflict)
    await page.getByText("Zurück").click();
    await page.getByRole("button", { name: /Service/ }).click();
    await page.getByRole("button", { name: /Reklamation/ }).click();
    await expect(page.getByText("Mitarbeiter wählen")).toBeVisible();

    // Step 3: Select employee
    await expect(page.getByText("Keine Präferenz")).toBeVisible();
    await expect(page.getByText("Klaus Steinmeier")).toBeVisible();
    // Use Friedrich (less likely used in other tests)
    await page.getByRole("button", { name: /Friedrich Marbach/ }).click();
    await expect(page.getByText("Termin vereinbaren")).toBeVisible();

    // Step 4: Fill in date/time and contact info
    await expect(page.getByText("mit Friedrich Marbach")).toBeVisible();

    // Use a unique far-future date
    await page.locator('input[type="date"]').fill("2026-10-15");

    // Wait for slots to load, then pick a time
    await page.locator("select").selectOption("16:00");

    // Fill contact info
    await page.getByPlaceholder("Max Mustermann").fill("Test Benutzer");
    await page.getByPlaceholder("max@beispiel.de").fill("test@example.com");
    await page.getByPlaceholder("0123 456789").fill("0171 1234567");

    // Submit
    await page.getByRole("button", { name: /Termin buchen/ }).click();

    // Step 5: Confirmation — wait longer for API response
    await expect(page.getByText("Ihr Termin ist bestätigt")).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Reklamation")).toBeVisible();
    await expect(page.getByText("Friedrich Marbach")).toBeVisible();
    await expect(page.getByText("Test Benutzer")).toBeVisible();
  });

  test("can book without employee preference", async ({ page }) => {
    await page.getByRole("button", { name: /Beratung/ }).click();
    await page.getByRole("button", { name: /Erstberatung/ }).click();

    // Select "Keine Präferenz"
    await page.getByRole("button", { name: /Keine Präferenz/ }).click();
    await expect(page.getByText("Termin vereinbaren")).toBeVisible();
  });

  test("back buttons navigate correctly", async ({ page }) => {
    // Go to step 2
    await page.getByRole("button", { name: /Beratung/ }).click();
    await expect(page.getByText("Wählen Sie eine Dienstleistung")).toBeVisible();

    // Back to step 1
    await page.getByText("Zurück").click();
    await expect(page.getByText("Wählen Sie einen Bereich")).toBeVisible();

    // Go to step 3
    await page.getByRole("button", { name: /Gestaltung/ }).click();
    await page.getByRole("button", { name: /Grabstein gestalten/ }).click();
    await expect(page.getByText("Mitarbeiter wählen")).toBeVisible();

    // Back to step 2
    await page.getByText("Zurück").click();
    await expect(page.getByText("Wählen Sie eine Dienstleistung")).toBeVisible();
  });

  test("new booking button resets the flow", async ({ page }) => {
    // Complete a booking
    await page.getByRole("button", { name: /Service/ }).click();
    await page.getByRole("button", { name: /Pflege/ }).click();
    await page.getByRole("button", { name: /Keine Präferenz/ }).click();

    await page.locator('input[type="date"]').fill("2026-10-20");
    await page.locator("select").selectOption("15:30");
    await page.getByPlaceholder("Max Mustermann").fill("Reset Test");
    await page.getByPlaceholder("max@beispiel.de").fill("reset@test.de");
    await page.getByRole("button", { name: /Termin buchen/ }).click();

    await expect(page.getByText("Ihr Termin ist bestätigt")).toBeVisible({ timeout: 10000 });

    // Click new booking
    await page.getByRole("button", { name: /Neuen Termin buchen/ }).click();
    await expect(page.getByText("Wählen Sie einen Bereich")).toBeVisible();
  });
});

test.describe("Blocked Slots", () => {
  test("booked slot shows as blocked for same employee", async ({ page }) => {
    const dateStr = "2026-10-25";

    // Book a 60-min slot at 14:00 with Renate
    await page.goto("/");
    await page.getByRole("button", { name: /Beratung/ }).click();
    await page.getByRole("button", { name: /Erstberatung/ }).click(); // 60 min
    await page.getByRole("button", { name: /Renate Waldstein/ }).click();
    await page.locator('input[type="date"]').fill(dateStr);
    await page.locator("select").selectOption("14:00");
    await page.getByPlaceholder("Max Mustermann").fill("Slot Test");
    await page.getByPlaceholder("max@beispiel.de").fill("slot@test.de");
    await page.getByRole("button", { name: /Termin buchen/ }).click();
    await expect(page.getByText("Ihr Termin ist bestätigt")).toBeVisible({ timeout: 10000 });

    // Start a new booking with same employee and date
    await page.getByRole("button", { name: /Neuen Termin buchen/ }).click();
    await page.getByRole("button", { name: /Beratung/ }).click();
    await page.getByRole("button", { name: /Erstberatung/ }).click();
    await page.getByRole("button", { name: /Renate Waldstein/ }).click();
    await page.locator('input[type="date"]').fill(dateStr);

    // Wait for blocked slots to load
    await page.waitForTimeout(1000);

    // 14:00 and 14:30 should be disabled (60 min service blocks both)
    await expect(page.locator('option[value="14:00"]')).toBeDisabled();
    await expect(page.locator('option[value="14:30"]')).toBeDisabled();

    // 15:00 should still be available
    await expect(page.locator('option[value="15:00"]')).toBeEnabled();
  });
});
