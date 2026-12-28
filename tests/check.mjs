import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";

const b = await chromium.launch({
  channel: process.env.CHANNEL || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
p.setDefaultTimeout(45000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const click = async (name) =>
  ((await p.locator("dialog").isVisible()) ? p.locator("dialog") : p)
    .getByRole("button", { name, exact: true })
    .first()
    .click();
const wait = (t) => p.waitForTimeout(t);
const shots = [];
const shot = async (name) => {
  await wait(550);
  const path = "docs/" + name + ".jpg";
  await p.screenshot({ path, quality: 86 });
  shots.push(path);
};
const base = "http://localhost:4173";
await p.goto(base);
await p.locator("canvas[data-calls]").waitFor();
const object = async (name) => {
  await p.keyboard.press("h");
  await p.locator("aside").getByRole("button", { name, exact: true }).click();
};
console.log(
  "ready ms, heap bytes, calls, textures",
  await p.evaluate(() => [
    performance.now(),
    performance.memory?.usedJSHeapSize,
    document.querySelector("canvas").dataset.calls,
    document.querySelector("canvas").dataset.textures,
  ]),
);
await wait(1400);
console.log("WebGL", await p.locator("canvas").getAttribute("data-economy"));
await shot("workspace");
const drag = async (x, y, title) => {
  await p.mouse.move(y, 400);
  await p.mouse.down();
  await p.mouse.move(x, 400, { steps: 6 });
  await p.mouse.up();
  await wait(980);
  assert.equal(await p.locator(".title").textContent(), title);
};
await p.evaluate(() => {
  window.times = [];
  function tick(t) {
    times.push(t);
    if (times.length < 180) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
});
await drag(380, 890, "Achievement Wall");
await shot("awards");
await object("INNOVISION 2.0");
const linkedin = p.getByText("Visit LinkedIn profile");
await linkedin.waitFor();
assert.equal(await linkedin.getAttribute("target"), "_blank");
await click("Close");
console.log(
  "frame sample",
  await p.evaluate(() => [
    times.length,
    Math.round((1000 * (times.length - 1)) / (times.at(-1) - times[0])),
  ]),
);
await drag(400, 850, "Skills & Expertise");
await shot("library");
await object("Skills");
await p.locator("dialog h2").waitFor();
await click("Close");
await click("Home");
await wait(1100);
await drag(920, 380, "Project Station");
await shot("projects");
await object("BEAST");
await p.locator('canvas[data-drive="BEAST"]').waitFor();
await shot("connected");
await click("Eject");
await p.locator('canvas[data-drive="empty"]').waitFor();
await object("Project archive");
await p.locator("select").selectOption("Machine Learning");
assert.ok((await p.locator(".row").count()) >= 2);
await click("Close");
await drag(900, 350, "Professional Corner");
await shot("contact");
await click("Home");
await wait(1000);
await p.locator("canvas").click();
await p.locator(".grid").waitFor();
await shot("desktop");
await click("Terminal");
for (const cmd of ["help", "whoami", "cd projects", "cat ."]) {
  await p.locator(".terminal input").fill(cmd);
  await p.keyboard.press("Enter");
}
assert.match(await p.locator("pre").innerText(), /BEAST/);
await shot("terminal");
await click("Back");
await click("Projects");
await p.locator(".row").first().click();
await shot("case");
await click("Close");
await object("Resume");
await p.locator("iframe").waitFor();
assert.equal(await p.locator("iframe").getAttribute("src"), "/AI-ML.pdf");
assert.ok((await p.request.get(base + "/AI-ML.pdf")).ok());
await click("Close");
await click("Rainy night");
await click("Daylight");
await click("Evening");
await shot("rain");
await click("Rainy night");
await shot("day");
await click("Daylight");
for (const q of ["Low", "Ultra"]) {
  await click("Settings");
  await click(q);
  await click("Close");
  await wait(750);
  await shot(q);
}
await p.locator("header .pill").click();
await shot("recruiter");
await click("Close");
for (const [width, height] of [
  [1920, 1080],
  [2560, 1440],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [844, 390],
  [360, 640],
  [390, 844],
]) {
  await p.setViewportSize({ width, height });
  await shot("view" + width);
  assert(await p.locator("canvas").isVisible());
}
await p.locator("canvas").click();
await p.locator(".grid").waitFor();
await shot("mobileDesktop");
await click("Close");
await p.goto(base + "/recruiter/");
await p.locator("select").selectOption("Cybersecurity");
assert.match(await p.locator(".row").first().textContent(), /MOBILESHIELD/);
await shot("mobileRecruiter");
await p.goto(base + "/projects/beast/");
await p.locator("article").waitFor();
await p.addInitScript(() => {
  HTMLCanvasElement.prototype.getContext = () => null;
});
await p.goto(base);
await p.locator("aside").getByText("Open desktop").click();
await click("Contact");
await p.locator('a[href^="mailto"]').waitFor();
await b.close();
await sharp({
  create: {
    width: 1200,
    height: 190 * Math.ceil(shots.length / 4),
    channels: 3,
    background: "black",
  },
})
  .composite(
    await Promise.all(
      shots.map(async (path, i) => ({
        input: await sharp(path)
          .resize(298, 188, { fit: "contain" })
          .toBuffer(),
        left: (i % 4) * 300,
        top: Math.floor(i / 4) * 190,
      })),
    ),
  )
  .jpeg()
  .toFile("docs/review.jpg");
assert.deepEqual(errors, []);
console.log("Verified", shots.length, "views");
