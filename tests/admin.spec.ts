import { test, expect } from "@playwright/test";
test("admin requires authentication", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(
    page.getByRole("heading", { name: "Owner login" }),
  ).toBeVisible();
  await expect(page.getByText("Publish changes")).toHaveCount(0);
  await expect(page.getByText(/sign up|register/i)).toHaveCount(0);
});
import { schema, initial } from "../app/site";
test("editor validates content and links", () => {
  expect(schema.safeParse(initial).success).toBe(true);
  for (const replacement of [
    { hero: [] },
    { socials: [["link", "javascript:void(0)"]] },
    { contact: { email: "invalid", phone: "1234567" } },
  ])
    expect(schema.safeParse({ ...initial, ...replacement }).success).toBe(
      false,
    );
});
