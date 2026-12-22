import { test, expect } from "@playwright/test";
import { appearance, defaults, fields } from "../app/projects";
test("portfolio rejects invalid URLs, styles and column counts", () => {
  const draft = {
    title: "Test",
    live_url: "",
    github_url: "",
    description: "",
    category: "",
    tools: [],
    featured: false,
    published: false,
  };
  expect(fields.safeParse(draft).success).toBe(true);
  expect(
    fields.safeParse({ ...draft, live_url: "javascript:void(0)" }).success,
  ).toBe(false);
  expect(
    fields.safeParse({ ...draft, github_url: "https://github.com.invalid/" })
      .success,
  ).toBe(false);
  expect(appearance.safeParse(defaults).success).toBe(true);
  for (const invalid of [
    { accent: "red;" },
    { columns: 5 },
    { layout: "unknown" },
  ])
    expect(appearance.safeParse({ ...defaults, ...invalid }).success).toBe(
      false,
    );
});
test("project editor is private and images reject hotlinks", async ({
  page,
  request,
}) => {
  await page.goto("/admin/portfolio");
  await expect(page).toHaveURL(/admin\/login$/);
  const response = await request.get(
    "/media/projects/00000000-0000-4000-8000-000000000000.webp",
    { headers: { "sec-fetch-site": "cross-site" } },
  );
  expect(response.status()).toBe(404);
});
