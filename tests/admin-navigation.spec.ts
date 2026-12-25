import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { defaultPages } from "../app/page-model";

// Keep sign-in and logout entirely on loopback. Never use a real owner's credentials.
test("owner stays in admin across routes and reloads until sign out", async ({
  page,
}) => {
  test.setTimeout(60000);
  const owner = {
    id: randomUUID(),
    email: "owner@example.test",
    role: "authenticated",
    factors: [{ id: randomUUID(), factor_type: "totp", status: "verified" }],
  };
  const password = randomUUID();
  const encode = (v: object) =>
    Buffer.from(JSON.stringify(v)).toString("base64url");
  const token = [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: owner.id, exp: Math.floor(Date.now() / 1000) + 3600 }),
    Buffer.from(randomUUID()).toString("base64url"),
  ].join(".");
  let signedIn = false;
  let mfa = false;
  let active = false;
  const browserKey = randomUUID().replaceAll("-", "").repeat(2);
  let pages = [...defaultPages];
  let report = "";
  let resolved = false;
  const reportId = randomUUID();
  const api = createServer(async (req, res) => {
    const path = req.url?.split("?")[0];
    const valid = signedIn && req.headers.authorization === "Bearer " + token;
    function send(data: unknown, status = 200) {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    }
    if (path === "/rest/v1/messages" && valid && active) {
      if (req.method === "GET")
        return send(
          report && req.url?.includes("not.is.null")
            ? [
                {
                  id: reportId,
                  report_path: report,
                  message: "Link missing",
                  resolved,
                  created_at: new Date().toISOString(),
                },
              ]
            : [],
        );
      if (req.method === "DELETE") report = "";
      else {
        let raw = "";
        for await (const part of req) raw += part;
        resolved = JSON.parse(raw).resolved;
      }
      return send({ id: reportId });
    }
    if (path === "/rest/v1/site_pages") {
      if (req.method === "GET")
        return send(pages.filter((p) => valid || p.enabled));
      if (!valid || !active) return send({}, 403);
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const row = raw ? JSON.parse(raw) : null;
      const slug =
        row?.slug ??
        new URL(req.url!, "http://localhost").searchParams
          .get("slug")
          ?.slice(3);
      pages = pages.filter((p) => p.slug !== slug);
      if (row) pages.push(row);
      return send({ slug });
    }
    if (path === "/rest/v1/rpc/receive_submission") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      report = JSON.parse(raw).payload.report;
      return send(true);
    }
    if (path === "/auth/v1/token") {
      let text = "";
      for await (const part of req) text += part;
      const body = JSON.parse(text);
      if (body.email !== owner.email || body.password !== password)
        return send({ message: "Invalid login" }, 400);
      signedIn = true;
      return send({
        access_token: token,
        refresh_token: randomUUID(),
        expires_in: 3600,
        token_type: "bearer",
        user: owner,
      });
    }
    if (path === "/auth/v1/user" && valid) return send(owner);
    if (valid && path?.endsWith("/challenge"))
      return send({ id: randomUUID(), type: "totp" });
    if (valid && path?.endsWith("/verify")) {
      let raw = "";
      for await (const part of req) raw += part;
      if (JSON.parse(raw).code !== "123456")
        return send({ message: "Invalid code" }, 400);
      mfa = true;
      return send({
        access_token: token,
        refresh_token: randomUUID(),
        expires_in: 3600,
        token_type: "bearer",
        user: owner,
      });
    }
    if (valid && path === "/rest/v1/rpc/admin_device") {
      let raw = "";
      for await (const part of req) raw += part;
      const { device, op } = JSON.parse(raw);
      if (device !== browserKey) return send("unknown");
      if (op === "activate" && mfa) active = true;
      return send(active ? "active" : "trusted");
    }
    if (path === "/auth/v1/logout" && valid) {
      signedIn = false;
      return send({});
    }
    if (path === "/rest/v1/rpc/is_portfolio_owner")
      return send(valid && active);
    if (
      path === "/rest/v1/sections" ||
      (valid && path?.startsWith("/rest/v1/"))
    )
      return send([]);
    send({ message: "Unauthorized" }, 401);
  });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  const addr = api.address();
  if (!addr || typeof addr === "string") throw Error("Test server unavailable");
  const app = spawn(
    process.execPath,
    [
      require.resolve("next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "0",
    ],
    {
      env: {
        ...process.env,
        SUPABASE_URL: "http://127.0.0.1:" + addr.port,
        SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
        SUBMISSION_SECRET: randomUUID(),
        VERCEL: "0",
      },
      windowsHide: true,
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  try {
    let output = "";
    app.stdout.on("data", (chunk) => (output += chunk));
    await expect
      .poll(() => output, { timeout: 15000 })
      .toMatch(/http:\/\/127\.0\.0\.1:\d+/);
    const base = output.match(/http:\/\/127\.0\.0\.1:\d+/)![0];
    await page.goto(base + "/admin/login");
    await page.getByLabel("Email").fill(owner.email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Approve this browser")).toBeVisible();
    await page.goto(base + "/admin/inbox");
    await expect(page.getByText("Approve this browser")).toBeVisible();
    await page.context().addCookies([
      {
        url: base,
        name: "portfolio-device",
        value: browserKey,
        httpOnly: true,
      },
    ]);
    await page.goto(base + "/admin/portfolio");
    await expect(page).toHaveURL(base + "/admin/login");
    const code = page.getByLabel("Six-digit authenticator code");
    await code.fill("000000");
    await page.getByText("Verify and continue").click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Code not accepted" }),
    ).toBeVisible();
    await code.fill("123456");
    await page.getByText("Verify and continue").click();
    await expect(page).toHaveURL(base + "/admin");
    const nav = page.getByRole("navigation", { name: "Admin" });
    await nav.getByText("Pages").click();
    await page.getByText("+ Create page").click();
    const create = page.locator(".pagePanel[open]");
    await create.getByLabel("URL slug").fill("notes");
    await create.getByLabel("Page title").fill("Notes");
    await create.getByLabel("Page content").fill("Public notebook");
    await create.getByRole("button", { name: "Create page" }).click();
    const panel = page.locator(".pagePanel").filter({ hasText: "Notes" });
    await expect(panel.locator("summary")).toContainText("Off");
    await panel.locator("summary").click();
    await panel.getByLabel("Visible").check();
    await panel.getByLabel("Page title").fill("Notes archive");
    await panel.getByText("Save changes").click();
    await expect(panel.locator("summary")).toContainText("Live");
    await page.goto(base + "/notes?private=1");
    await expect(
      page.getByRole("heading", { name: "Notes archive" }),
    ).toBeVisible();
    await page.getByText("Report a problem").first().click();
    await page.getByLabel("What went wrong?").fill("Link missing");
    await page.getByText("Send report").click();
    await expect(page.getByText("Report received. Thank you!")).toBeVisible();
    expect(report).toBe("/notes");
    await page.goto(base + "/admin/inbox");
    await expect(page.getByText("Link missing")).toBeVisible();
    await page.getByText("Mark resolved").click();
    await page.getByText("Reopen").click();
    await expect(page.getByText("Mark resolved")).toBeVisible();
    await page.getByText("Delete report").click();
    await page.getByText("Confirm deletion").click();
    await expect(page.getByText("Link missing")).toHaveCount(0);
    expect(report).toBe("");
    await page.goto(base + "/admin/pages");
    await panel.locator("summary").click();
    await panel.getByLabel("Visible").uncheck();
    await panel.getByText("Save changes").click();
    await expect(panel.locator("summary")).toContainText("Off");
    await page.goto(base + "/notes");
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await page.goto(base + "/admin/pages");
    await panel.locator("summary").click();
    page.once("dialog", (dialog) => dialog.accept());
    await panel.getByText("Delete page").click();
    await expect(panel).toHaveCount(0);
    for (const section of ["Portfolio", "Blog", "Inbox", "Site editor"]) {
      await nav.getByRole("link", { name: section }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: section }),
      ).toBeVisible();
      await expect(nav.getByText(section)).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(page.locator("#nav,footer")).toHaveCount(0);
      await expect(page.getByText("View site")).toHaveAttribute(
        "target",
        "_blank",
      );
    }
    await page.goto(base + "/admin/login");
    await expect(page).toHaveURL(base + "/admin");
    await page.setViewportSize({ width: 320, height: 740 });
    await nav.getByText("Blog").click();
    await page.getByText("+ New post").click();
    await expect(page).toHaveURL(base + "/admin/blog/new");
    await page.reload();
    await expect(nav.getByText("Blog")).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(page.getByRole("heading", { name: "New post" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(base + "/admin/login");
    expect(signedIn).toBe(false);
    await expect(nav).toHaveCount(0);
    await page.goto(base + "/admin/portfolio");
    await expect(page).toHaveURL(base + "/admin/login");
  } finally {
    app.kill();
    api.close();
    api.closeAllConnections();
  }
});
