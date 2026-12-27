import { createServer } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { createElement as h } from "react";
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
const { projects, url, profile } =
  await server.ssrLoadModule("/src/content.ts");
const { Portfolio, Study } = await server.ssrLoadModule("/src/Portfolio.tsx");
const base = (process.env.SITE_URL || "").replace(/\/$/, "");
const template = readFileSync("dist/index.html", "utf8");
const paths = ["/", "/recruiter/", ...projects.map(url)];
for (const path of paths) {
  const item = projects.find((i) => url(i) === path);
  const title =
    (item?.name || (path === "/" ? "Personal Workspace" : "Recruiter Mode")) +
    " | Varun U S";
  const markup = renderToString(
    h(
      "main",
      { className: "static" },
      h(
        "a",
        { href: path === "/" ? "/recruiter/" : "/" },
        path === "/" ? "Recruiter mode" : "Workspace",
      ),
      item ? h(Study, { item }) : h(Portfolio),
    ),
  );
  mkdirSync("dist" + path, { recursive: true });
  writeFileSync(
    "dist" + path + "index.html",
    template
      .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
      .replace(
        "</head>",
        (path === "/"
          ? '<link rel="preload" as="image" href="/dusk-low.webp"><style>@media(scripting:enabled){#root>.static{display:none}body{background:#15120f url(/dusk-low.webp) center/cover fixed!important}}</style>'
          : "") +
          `<meta property="og:title" content="${title}"><meta property="og:image" content="${base}/dusk.webp"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: profile.name, sameAs: [profile.links.GitHub, profile.links.LinkedIn] })}</script></head>`,
      )
      .replace('<div id="root"></div>', '<div id="root">' + markup + "</div>"),
  );
}
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\n" +
    (base ? "Sitemap: " + base + "/sitemap.xml" : ""),
);
writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => "<url><loc>" + base + p + "</loc></url>").join("") +
    "</urlset>",
);
await server.close();
