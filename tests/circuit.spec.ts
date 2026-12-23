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
  await expect(loader.locator('svg[viewBox="0 0 800 480"] path')).toHaveCount(
    16,
  );
  await expect(loader).toContainText("Loading About");
  await expect(loader.getByText("KRITISH")).toBeAttached();
  await page.screenshot({ path: "test-results/circuit.png" });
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

test("phone loader fits the screen and labels its destination", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation").getByText("Resume").click();
  const loader = page.getByRole("status", { name: "Loading page" });
  await expect(loader).toContainText("Loading Resume");
  await expect(loader.locator("svg")).toHaveCount(2);
  expect(await loader.evaluate((el) => el.scrollWidth)).toBe(320);
  await page.screenshot({ path: "test-results/circuit-phone.png" });
});
