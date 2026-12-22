import { test, expect } from "@playwright/test";
test("public indexing and photo headers", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/blog</loc>");
  expect(xml).not.toContain("/admin");
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Disallow: /admin",
  );
  const response = await request.get("/images/portrait.webp", {
    headers: { "sec-fetch-site": "cross-site" },
  });
  expect(response.status()).toBe(404);
});
test("reduced motion keeps content visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await expect(page.locator("main .section")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.getByRole("heading", { name: "Skills" })).toBeVisible();
});
