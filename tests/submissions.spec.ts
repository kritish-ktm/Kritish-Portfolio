import { test, expect } from "@playwright/test";
import { submission } from "../app/submissions";
test("validation and spam filters", () => {
  const message = {
    name: "Test",
    message: "Question",
    subject: "Subject",
    email: "name@example.com",
    website: "",
  };
  expect(submission.safeParse(message).success).toBe(true);
  for (const field of [
    { name: " " },
    { message: "x".repeat(3001) },
    { subject: "hello\nworld" },
    { website: "spam" },
    { message: "https://".repeat(4) },
  ])
    expect(submission.safeParse({ ...message, ...field }).success).toBe(false);
});
test("inbox requires login and contact form is accessible", async ({
  page,
}) => {
  await page.goto("/admin/inbox");
  await expect(page).toHaveURL(/admin\/login$/);
  await page.goto("/contact");
  await expect(
    page.getByRole("button", { name: "Send message" }),
  ).toBeVisible();
  await expect(page.getByLabel("Subject")).toBeVisible();
});
