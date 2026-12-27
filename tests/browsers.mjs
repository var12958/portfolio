import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
for (const [engine, channel] of [
  [chromium, "chrome"],
  [chromium, "msedge"],
  [firefox],
  [webkit],
]) {
  if (process.env.ENGINE && process.env.ENGINE !== (channel || engine.name()))
    continue;
  let browser;
  try {
    browser = await engine.launch({ channel });
    const page = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(30000);
    await page.goto("http://localhost:4173");
    await page.locator('.room[data-ready="true"]').waitFor();
    if (channel) {
      const session = await page.context().newCDPSession(page);
      for (const [type, x] of [
        ["touchStart", 310],
        ["touchMove", 160],
        ["touchEnd", 0],
      ])
        await session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y: 300 }] : [],
        });
      await page.waitForTimeout(500);
      assert.equal(
        await page.locator(".title").textContent(),
        "Achievement Wall",
      );
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(450);
    }
    if (await page.locator("aside").count())
      await page.getByText("Open desktop").tap();
    else await page.locator("canvas").tap();
    await page.locator(".grid button").first().tap();
    await page.locator("dialog h1").waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".grid").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("header a").tap();
    await page.locator("select").waitFor();
    console.log(channel || engine.name(), "passed");
  } catch (e) {
    console.error(channel || engine.name(), e.message.slice(0, 450));
    process.exitCode = 1;
  } finally {
    await Promise.race([
      browser?.close(),
      new Promise((r) => setTimeout(r, 3500)),
    ]);
  }
}
