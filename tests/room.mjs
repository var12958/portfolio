import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 960, height: 600 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://localhost:4173/");
  await p.locator("canvas[data-calls]").waitFor();
  const dialog = p.locator("dialog[open]");
  const close = async () => {
    await dialog.getByRole("button", { name: "Close" }).click();
    await dialog.waitFor({ state: "hidden" });
  };
  const cycle = async (index) => {
    await p.locator(".locations button").nth(index).click();
    await p.waitForTimeout(550);
    await p.keyboard.press("h");
    const items = await p.locator("aside button").allTextContents();
    assert(items.length >= 5);
    console.log("Zone", index, items);
    for (let i = 0; i < items.length; i++) {
      if (i) await p.locator("header .explore").click();
      await p.locator("aside button").nth(i).click();
      if (items[i] === "Desk lamp") continue;
      await dialog.waitFor();
      if (index === 3 && i > 0 && i < 10) {
        await p.locator('canvas[data-drive="' + items[i] + '"]').waitFor();
        assert.equal(await dialog.locator("article h1").innerText(), items[i]);
        await dialog.getByText("Eject").click();
        await p.locator('canvas[data-drive="empty"]').waitFor();
        continue;
      }
      if (index === 0 && !i) {
        assert.equal(await dialog.locator(".mapChoice").count(), 8);
      }
      if (index === 1)
        assert.match(
          await dialog.getByText("Visit LinkedIn profile").getAttribute("href"),
          /linkedin.com\/in\/varun-umashankar/,
        );
      if (items[i] === "Resume") {
        const download = p.waitForEvent("download");
        await dialog.getByText("Download", { exact: true }).click();
        assert.equal((await download).suggestedFilename(), "AI-ML.pdf");
      }
      await close();
    }
  };
  await cycle(2);
  await cycle(3);
  await cycle(4);
  await cycle(1);
  await cycle(0);
  assert.deepEqual(errors, []);
  console.log("All object directory actions passed");
} finally {
  await browser.close();
}
