import { test, expect } from "@playwright/test";
test("circuit runs for 2.5 seconds only when changing pages", async ({
  page,
}) => {
  await page.goto("/");
  const loader = page.getByRole("status", { name: "Loading page" });
  await expect(loader).toHaveCount(0);
  const nav = page.getByRole("navigation");
  await nav.getByText("Home", { exact: true }).click();
  await expect(loader).toHaveCount(0);
  await page.evaluate(() => {
    const times: number[] = [];
    const observer = new MutationObserver(() => {
      const active = !!document.querySelector('[aria-label="Loading page"]');
      if (active === (times.length % 2 === 0)) times.push(performance.now());
      document.body.dataset.loaderTimes = times.join(",");
    });
    observer.observe(document.body, { childList: true });
  });
  await nav.getByText("About", { exact: true }).click();
  await expect(loader).toBeVisible();
  await expect(loader.locator("path")).toHaveCount(16);
  await expect(loader).toHaveCount(0, { timeout: 4500 });
  const [start, end] = (await page
    .locator("body")
    .getAttribute("data-loader-times"))!
    .split(",")
    .map(Number);
  expect(end - start).toBeGreaterThanOrEqual(2000);
  expect(end - start).toBeLessThan(3000);
  await page.goBack();
  await expect(loader).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(loader).toHaveCount(0);
  await nav.getByText("Blog", { exact: true }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(loader).toHaveCount(0);
});
