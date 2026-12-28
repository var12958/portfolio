import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    hasTouch: true,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://localhost:4173/");
  await p.locator("canvas[data-calls]").waitFor();
  for (const [width, height] of [
    [390, 844],
    [360, 640],
  ]) {
    await p.setViewportSize({ width, height });
    for (const [zone, action] of [
      [2, "About Me"],
      [0, "Machine Learning"],
    ]) {
      await p.locator(".locations button").nth(zone).tap();
      await p.waitForTimeout(550);
      await p.locator(".explore").tap();
      await p.locator("aside").getByText(action, { exact: true }).tap();
      const d = p.locator("dialog[open]");
      await d.waitFor();
      if (zone === 2) {
        await d.getByText("Connect", { exact: true }).tap();
        await d.locator("a[download]").waitFor();
      } else {
        await d.getByText("MEDICARE", { exact: false }).first().tap();
        await d.locator("article").waitFor();
        await d.locator("[aria-label=Back]").tap();
      }
      await p.screenshot({
        path: "docs/refined/" + width + "-" + zone + ".jpg",
      });
      await d.locator("[aria-label=Close]").tap();
    }
  }
  assert.deepEqual(errors, []);
  console.log("Profile and skill touch flows passed");
} finally {
  await browser.close();
}
