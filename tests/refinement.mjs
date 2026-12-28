import { chromium } from "playwright";
import assert from "node:assert/strict";
const before = process.argv.includes("--before"),
  dir = "docs/" + (before ? "original" : "refined") + "/";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://localhost:4173/");
  await p.locator("canvas[data-calls]").waitFor();
  const shot = async (name) => {
    await p.waitForTimeout(600);
    await p.screenshot({ path: dir + name + ".jpg", quality: 91 });
  };
  const close = () => p.locator("dialog [aria-label=Close]").click();
  const zone = async (i) => {
    await p.locator(".locations button").nth(i).click();
    await p.waitForTimeout(700);
  };
  await shot("workstation");
  await p.screenshot({
    path: dir + "laptop.jpg",
    clip: { x: 95, y: 340, width: 370, height: 330 },
  });
  await p.mouse.click(285, 470);
  await p.locator("dialog[open]").waitFor();
  await shot("profile");
  if (!before) await p.getByText("Beyond Code", { exact: true }).click();
  await close();
  await zone(0);
  await shot("map");
  await p.mouse.click(748, 198);
  await p.locator("dialog[open]").waitFor();
  await shot("branch");
  if (!before) {
    await p
      .locator("dialog")
      .getByText("MEDICARE", { exact: false })
      .first()
      .click();
    await p.locator("article").waitFor();
    await p.keyboard.press("Escape");
    await p.getByText("Back to all skills").click();
    assert.equal(await p.locator(".mapChoice").count(), 8);
  }
  await close();
  await zone(3);
  await p.locator(".title").click();
  await shot("archive");
  if (!before) assert.equal(await p.locator(".row").count(), 12);
  await close();
  await p.locator(".pill").click();
  await shot("recruiter");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
