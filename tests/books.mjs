import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  const base = "http://localhost:4173";
  await p.goto(base);
  await p.locator("canvas[data-calls]").waitFor();
  await p.locator(".locations button").first().click();
  await p.waitForTimeout(700);
  for (const [x, name] of [
    [1004, "Programming"],
    [1045, "Programming"],
    [1114, "Databases"],
  ]) {
    await p.mouse.click(x, 513);
    await p.locator(".notes h2").waitFor();
    assert.equal(await p.locator(".notes h2").innerText(), name);
    await p.locator(".rubber").click();
    assert.equal(await p.locator(".mapChoice").count(), 8);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
  }
  for (const slug of ["toeval", "beast-agentic-software"]) {
    await p.goto(base + "/projects/" + slug + "/");
    await p.waitForURL("**/recruiter/#projects");
    assert.equal(await p.locator("#projects .row").count(), 12);
  }
  console.log("Books, reset and old URLs passed");
} finally {
  await b.close();
}
