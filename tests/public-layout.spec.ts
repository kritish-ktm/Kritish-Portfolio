import { test, expect } from "@playwright/test";
for (const width of [320, 1280]) {
  test("public layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of ["blog", "contact", "portfolio"]) {
      await page.goto("/" + route);
      await expect(page.locator("main h1")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      if (route === "blog") {
        const post = page.locator(".posts .postRow").first();
        if (await post.count())
          await expect(post).toHaveAttribute("href", /^\/blog\//);
      }
      if (route === "contact")
        await expect(
          page.getByRole("button", { name: "Send message" }),
        ).toBeEnabled();
      await expect(page.locator('main a[href=""]')).toHaveCount(0);
      await page.screenshot({ path: "test-results/" + route + width + ".png" });
    }
  });
}
