import { test, expect } from "@playwright/test";

for (const width of [320, 390, 1280]) {
  test("footer links and layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await footer.scrollIntoViewIfNeeded();
    await expect(
      footer.getByRole("link", { name: "Let’s connect" }),
    ).toHaveAttribute("href", "/contact");
    await expect(footer.locator('a[href^="mailto:"]')).toBeVisible();
    await expect(footer.locator(".socials a").first()).toBeVisible();
    expect(await footer.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await page.mouse.move(width * 0.58, 690);
    await footer.screenshot({ path: "test-results/footer-" + width + ".png" });
    await footer.getByRole("link", { name: "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });
}
