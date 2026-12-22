import { test, expect } from "@playwright/test";
import { clean } from "../app/blog-html";
import { slugify } from "../app/blog-model";
test("blog sanitizer restricts markup and image paths", () => {
  const img = "blog/00000000-0000-4000-8000-000000000000.webp";
  const result = clean(
    '<h2>Title</h2><strong>safe</strong><script>alert(1)</script><a href="javascript:alert(2)">link</a><img src="https://example.org/a" onerror="bad"><img src="/media/' +
      img +
      '" alt="image"/>',
  );
  expect(result.html).toContain("<strong>safe</strong>");
  expect(result.html).not.toMatch(/script|onerror|alert|example.org/);
  expect(result.images).toEqual([img]);
  expect(slugify(" Café & Design! ")).toBe("cafe-design");
});
test("blog editor is private and unknown posts return 404", async ({
  page,
}) => {
  await page.goto("/admin/blog/new");
  await expect(page).toHaveURL(/admin\/login$/);
  const missing = await page.goto("/blog/missing-qa-post-19");
  expect(missing?.status()).toBe(404);
  await page.goto("/blog");
  await expect(
    page.getByText("Posts are temporarily unavailable."),
  ).toHaveCount(0);
});
