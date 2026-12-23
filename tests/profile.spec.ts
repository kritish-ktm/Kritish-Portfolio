import { test, expect } from "@playwright/test";
for (const width of [320, 1280]) {
  test("profile skills and timeline at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    for (const [route, selector] of [
      ["about", ".skillGrid li"],
      ["resume", ".timeline article"],
    ]) {
      await page.goto("/" + route);
      const item = page.locator(selector).first();
      await item.scrollIntoViewIfNeeded();
      await expect(item).toHaveClass(/revealed/);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(item).toHaveCSS("animation-name", "none");
      await page.screenshot({ path: "test-results/" + route + width + ".png" });
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }
  });
}
