import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const read = (path) => readFileSync("dist/" + path + "index.html", "utf8");
const home = read(""),
  recruiter = read("recruiter/");
for (const html of [home, recruiter]) {
  assert(html.includes("Coimbatore Institute of Technology"));
  assert(
    html.includes("https://www.linkedin.com/in/varun-umashankar-266221320/"),
  );
  assert(html.includes("mailto:vrun2805@gmail.com"));
  assert(html.includes('href="/AI-ML.pdf"'));
  assert(!html.includes("+91"));
  assert(html.includes("application/ld+json"));
}
for (const slug of readdirSync("dist/projects")) {
  const path = "projects/" + slug + "/";
  assert(recruiter.includes("/" + path));
  const code = read(path);
  assert(code.includes("<article>"));
  if (slug !== "quantresearch")
    assert(code.includes("https://github.com/var12958/"));
  else assert(code.includes("Holm"));
  assert(readFileSync("dist/sitemap.xml", "utf8").includes(path));
}
console.log("Static content, project links and sitemap passed");
