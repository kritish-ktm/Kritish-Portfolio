import { test, expect, type Page } from "@playwright/test";
// Only pointer attraction paints a radial gradient. The ambient mesh uses arcs.
async function observePointerGlow(page: Page) {
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas.network")!;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient.bind(ctx);
    ctx.createRadialGradient = (...args) => {
      canvas.dataset.glow = "on";
      canvas.dataset.glowY = String(Math.round(args[1]));
      return gradient(...args);
    };
  });
}
test("public pages and legacy URLs", async ({ page }) => {
  for (const name of [
    "index",
    "about",
    "resume",
    "portfolio",
    "blog",
    "contact",
  ]) {
    const path = name === "index" ? "/" : "/" + name;
    const response = await page.goto(
      name === "blog" ? path : "/" + name + ".html",
    );
    expect(response?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator(".badge")).toHaveCount(name === "index" ? 1 : 0);
  }
  for (const url of ["/missing", "/pp.jpeg", "/hero-bg-1.jpg"])
    expect((await page.goto(url))?.status()).toBe(404);
});
for (const width of [320, 390, 768, 1024, 1440])
  test("logo and card at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const [logo, card, intro] = await Promise.all(
      [".logo", ".badge", ".intro"].map((s) => page.locator(s).boundingBox()),
    );
    if (!logo || !card || !intro) throw Error("Missing hero element");
    expect(
      Math.abs(logo.x + logo.width / 2 - card.x - card.width / 2),
    ).toBeLessThan(1);
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(
      card.y + card.height <= intro.y || card.x + card.width <= intro.x,
    ).toBeTruthy();
    await expect(page.locator(".badge")).toHaveCSS("touch-action", "auto");
    const radar = await page
      .locator(".stage > [aria-hidden] > svg")
      .boundingBox();
    const actions = await page.locator(".introActions").boundingBox();
    if (!radar || !actions) throw Error("Missing radar or home shortcuts");
    expect(
      radar.y + radar.height <= actions.y ||
        radar.y >= actions.y + actions.height ||
        radar.x >= actions.x + actions.width,
    ).toBeTruthy();
    await page.screenshot({ path: "test-results/home-" + width + ".png" });
    if (width < 950) {
      await page.getByRole("button", { name: "Menu" }).click();
      await page.locator("nav").getByText("About").click();
      await expect(page).toHaveURL(/about$/);
    }
  });
test("drag and release", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".badge");
  await expect(card).toHaveCSS("touch-action", "none");
  const start = await card.boundingBox();
  if (!start) throw Error();
  await observePointerGlow(page);
  await page.mouse.move(start.x + 100, start.y + 80);
  await page.mouse.down();
  await page.mouse.move(start.x + 310, start.y + 160, { steps: 10 });
  await expect(page.locator("canvas.network")).not.toHaveAttribute(
    "data-glow",
    "on",
  );
  expect((await card.boundingBox())!.x).toBeGreaterThan(start.x + 120);
  await page.mouse.up();
  await expect
    .poll(async () =>
      Math.abs(
        (await card.boundingBox())!.x -
          (await page.locator(".anchor").boundingBox())!.x +
          108,
      ),
    )
    .toBeLessThan(1);
  await page.mouse.move(640, 350);
  await expect(page.locator("canvas.network")).toHaveAttribute(
    "data-glow",
    "on",
  );
});

test("mobile touch drag and page scrolling outside the card", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 700 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto("http://127.0.0.1:3198/");
  const card = page.locator(".badge");
  await expect(card).toHaveCSS("touch-action", "none");
  const client = await page.context().newCDPSession(page);
  async function swipe(x: number, y: number, dx: number, dy: number) {
    for (let i = 0; i <= 6; i++)
      await client.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: x + (dx * i) / 6, y: y + (dy * i) / 6 }],
      });
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  await observePointerGlow(page);
  await swipe(90, 200, 130, 80);
  await expect(page.locator("canvas.network")).not.toHaveAttribute(
    "data-glow",
    "on",
  );
  expect((await card.boundingBox())!.x).toBeGreaterThan(70);
  await swipe(320, 530, 0, -200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.close();
});

test("quick taps light up the network and a scrolling swipe tracks the finger", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 700 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });
  await page.goto("http://127.0.0.1:3198/");
  const canvas = page.locator("canvas.network");
  await expect(canvas).toBeVisible();
  await observePointerGlow(page);
  await page.touchscreen.tap(310, 470);
  await expect(canvas).toHaveAttribute("data-glow-y", "470");
  const client = await page.context().newCDPSession(page);
  for (const y of [540, 490, 440, 390, 340, 290]) {
    await client.send("Input.dispatchTouchEvent", {
      type: y === 540 ? "touchStart" : "touchMove",
      touchPoints: [{ x: 340, y }],
    });
  }
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-glow-y")))
    .toBeLessThan(305);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.screenshot({ path: "test-results/mobile-network.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toHaveCount(0);
  await page.close();
});

test("network, personalized lanyard and interest icons", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".keyring")).toBeVisible();
  await expect(page.locator(".anchor svg text")).toHaveText([
    "kritish",
    "kritish",
    "kritish",
  ]);
  const network = page.locator("canvas.network");
  await expect(network).toBeVisible();
  await expect(network).toHaveCSS("pointer-events", "none");
  for (const [x, y] of [
    [420, 170],
    [700, 510],
  ]) {
    await page.mouse.move(x, y);
    await expect
      .poll(() =>
        network.evaluate(
          (element, [x, y]) => {
            const canvas = element as HTMLCanvasElement;
            const scale = canvas.width / canvas.clientWidth;
            const pixels = canvas
              .getContext("2d")!
              .getImageData(
                Math.round(x * scale) - 10,
                Math.round(y * scale) - 10,
                20,
                20,
              ).data;
            let bright = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              if (pixels[i + 1] > 210 && pixels[i + 3] > 100) bright++;
            }
            return bright;
          },
          [x, y],
        ),
      )
      .toBeGreaterThan(30);
  }
  await page.screenshot({ path: "test-results/network.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(network).toHaveCount(0);
  await page.goto("/about");
  for (const icon of [
    "camera",
    "wind",
    "tree-fill",
    "code-slash",
    "palette",
    "lightbulb",
    "graph-up",
  ]) {
    await expect(page.locator(".interests .bi-" + icon)).toBeVisible();
  }
});

test("navigation hover, compact desktop layout and mobile keyboard dismissal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 951, height: 820 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const nav = page.getByRole("navigation");
  await expect(nav.getByRole("link")).toHaveCount(6);
  await expect(page.locator(".logo")).toHaveCSS("width", "188px");
  const link = nav.getByRole("link", { name: "Portfolio" });
  await link.hover();
  await expect(link).toHaveCSS("background-color", "rgb(72, 249, 164)");
  await page.screenshot({
    path: "test-results/nav.png",
    clip: { x: 0, y: 0, width: 951, height: 248 },
  });
  await page.setViewportSize({ width: 320, height: 700 });
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  await expect(nav).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
  await nav.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished),
    );
  });
  await page.screenshot({
    path: "test-results/menu.png",
    clip: { x: 0, y: 0, width: 320, height: 266 },
  });
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(nav).toBeHidden();
});
