// Prerenders every route of the content registry to static HTML with its full
// <head> (title, description, canonical, hreflang, Open Graph, JSON-LD), then
// writes sitemap.xml with language alternates.
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist/public");
const SITE = "https://acropolis-real-estate.com";

/** "/" → index.html, "/fr" → fr.html, "/fr/blog/x" → fr/blog/x.html (served without .html). */
const fileFor = (urlPath: string) => (urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`);

function inject(baseHtml: string, lang: string, head: string, body: string) {
  return baseHtml
    .replace(/<html lang="[^"]+">/, `<html lang="${lang}">`)
    .replace(/<title>[^<]*<\/title>\s*/, "")
    .replace("</head>", `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

async function main() {
  const baseHtml = fs.readFileSync(path.join(output, "index.html"), "utf8");
  const server = await createServer({ root: path.join(root, "client"), configFile: path.join(root, "vite.config.ts"), server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
  try {
    const { default: App } = await server.ssrLoadModule("/src/App.tsx");
    const { ROUTES } = await server.ssrLoadModule("/src/content/registry.ts");
    const { buildHead, renderHeadHtml } = await server.ssrLoadModule("/src/content/head.ts");
    const { LANGS, LANG_TAG } = await server.ssrLoadModule("/src/content/paths.ts");
    const { missingTranslations } = await server.ssrLoadModule("/src/i18nMissing.ts");

    for (const route of ROUTES) {
      const body = renderToString(React.createElement(App, { ssrPath: route.path }));
      const h1Count = (body.match(/<h1[\s>]/g) ?? []).length;
      if (h1Count !== 1) throw new Error(`${route.path} : ${h1Count} balises H1 (il en faut exactement une)`);
      const head = buildHead(route.path);
      const dest = path.join(output, fileFor(route.path));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, inject(baseHtml, LANG_TAG[route.lang], renderHeadHtml(head), body));
      console.log(`${route.lang}: ${route.path}`);
    }

    const notFound = renderToString(React.createElement(App, { ssrPath: "/404" }));
    fs.writeFileSync(
      path.join(output, "404.html"),
      inject(baseHtml, "en", '<title>Page not found | Acropolis Real Estate</title>\n    <meta name="robots" content="noindex, follow" />', notFound)
    );

    // Every page in every language, each listing all its alternates (Google's recommended format).
    const urls = ROUTES.filter((r: any) => r.doc.data.noindex !== "true").map((r: any) => {
      const lastmod = r.doc.data.updated || r.doc.data.date;
      return [
        "  <url>",
        `    <loc>${SITE}${r.path}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        ...LANGS.map((l: string) => `    <xhtml:link rel="alternate" hreflang="${LANG_TAG[l]}" href="${SITE}${r.alternates[l]}" />`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${r.alternates.en}" />`,
        "  </url>",
      ].join("\n");
    });
    fs.writeFileSync(
      path.join(output, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
    );
    const missing = [...missingTranslations].sort() as string[];
    const missingFr = missing.filter((m) => m.startsWith("fr "));
    const missingZh = missing.filter((m) => m.startsWith("zh "));
    if (missingFr.length) console.warn(`Avertissement : ${missingFr.length} textes français absents (affichés en anglais) :\n- ${missingFr.join("\n- ")}`);
    if (missingZh.length) throw new Error(`Traductions chinoises manquantes (${missingZh.length}) :\n- ${missingZh.join("\n- ")}`);
    // Map of every non-Chinese page to its Chinese version, bundled into the Worker for the language redirect.
    const zhAlternates = Object.fromEntries(ROUTES.filter((r: any) => r.lang !== "zh").map((r: any) => [r.path, r.alternates.zh]));
    fs.writeFileSync(path.join(root, "worker/zh-alternates.generated.json"), JSON.stringify(zhAlternates, null, 1) + "\n");
    console.log(`Prérendu complet : ${ROUTES.length} routes, sitemap de ${urls.length} URL.`);
  } finally {
    await server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
