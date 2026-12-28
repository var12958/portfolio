import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await p.goto("http://localhost:4173");
  await p.locator("canvas[data-calls]").waitFor();
  const jump = async (i) => {
    await p.locator(".locations button").nth(i).click();
    await p.waitForTimeout(2500);
  };
  const pick = async (x, y, title) => {
    await p.mouse.move(x, y);
    await p.locator(".tip").waitFor({ timeout: 4500 });
    const label = await p.locator(".tip").textContent();
    assert(label.includes(title), label + " should contain " + title);
    await p.mouse.click(x, y);
  };
  await jump(3);
  await pick(390, 210, "BEAST");
  await p.locator('canvas[data-drive="loading"]').waitFor({ state: "attached" });
  await p.keyboard.press("Escape");
  await p.locator('canvas[data-drive="empty"]').waitFor();
  await pick(390, 210, "BEAST");
  await p.getByText("Eject", { exact: true }).click();
  await p.locator('canvas[data-drive="empty"]').waitFor();
  await jump(1);
  await pick(560, 242, "INNOVISION");
  await p.getByText("Visit LinkedIn profile").waitFor();
  await p.keyboard.press("Escape");
  await jump(2);
  await pick(216, 187, "Desk lamp");
  await pick(666, 354, "Open desktop");
  await p.locator(".grid").waitFor();
  console.log(
    "Raycast selection, interruption, ejection and camera return passed",
  );
} finally {
  await browser.close();
}
