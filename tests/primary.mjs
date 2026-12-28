import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  let p = await b.newPage({ reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  let scale = 1;
  const shots = [];
  async function shot(n) {
    await p.waitForTimeout(700);
    const path = "docs/primary-" + n + ".jpg";
    await p.screenshot({ path, quality: 90 });
    shots.push(path);
  }
  await p.goto("http://localhost:4173/");
  await p.locator("canvas[data-calls]").waitFor();
  for (const [width, height, d] of [
    [1366, 768, 1],
    [1920, 1080, 1],
    [2560, 1440, 1],
    [768, 1024, 2],
    [320, 568, 2],
    [360, 800, 3],
    [375, 812, 2],
    [412, 915, 3],
    [430, 932, 2],
    [390, 844, 3],
  ]) {
    if (d !== scale) {
      await p.close();
      p = await b.newPage({
        viewport: { width, height },
        deviceScaleFactor: d,
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("http://localhost:4173/");
      await p.locator("canvas[data-calls]").waitFor();
      scale = d;
    }
    await p.setViewportSize({ width, height });
    assert.deepEqual(
      await p.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]),
      [width, height, d],
    );
    await shot(width);
    console.log(
      width,
      await p.locator("canvas").evaluate((c) => [c.width, c.height]),
    );
  }
  await p.locator(".locations button").nth(3).click();
  await shot("station-phone");
  await p.locator(".title").click();
  await shot("gallery-phone");
  await p.setViewportSize({ width: 1366, height: 768 });
  await shot("gallery");
  assert.equal(await p.locator(".gallery section").count(), 9);
  await p.locator(".gallery .row").nth(3).click();
  await p.locator("article").waitFor();
  await shot("quant");
  await p.locator("[aria-label=Close]").click();
  await shot("station");
  await p.goto("http://localhost:4173/recruiter/");
  for (const [i, n] of [9, 3, 4, 3, 3].entries()) {
    await p.locator(".careers button").nth(i).click();
    assert.equal(await p.locator(".gallery section").count(), n);
  }
  await p.locator(".gallery .row").first().click();
  await p.goBack();
  await p.goForward();
  assert.deepEqual(errors, []);
  await sharp({
    create: {
      width: 1100,
      height: Math.ceil(shots.length / 4) * 210,
      channels: 3,
      background: "black",
    },
  })
    .composite(
      await Promise.all(
        shots.map(async (path, i) => ({
          input: await sharp(path)
            .resize(273, 208, { fit: "contain" })
            .toBuffer(),
          left: (i % 4) * 275,
          top: Math.floor(i / 4) * 210,
        })),
      ),
    )
    .jpeg()
    .toFile("docs/primary-review.jpg");
} finally {
  await b.close();
}
