import { handleContact } from "./contact.js";
import ZH_ALTERNATES from "./zh-alternates.generated.json";

// Visitors who did not pick a language and whose browser prefers Chinese (or who
// browse from mainland China, Hong Kong, Macao or Taiwan without preferring
// French/English) land on the Chinese version. Crawlers are never redirected, so
// Google indexes every language through hreflang.
const CHINESE_REGIONS = new Set(["CN", "HK", "MO", "TW"]);
const BOT = /bot|crawl|spider|slurp|baidu|bing|google|yandex|duckduck|facebookexternalhit|preview|lighthouse|headless/i;

function prefersChinese(request) {
  const accept = (request.headers.get("Accept-Language") || "").toLowerCase();
  const first = accept.split(",")[0].trim();
  if (first.startsWith("zh")) return true;
  const country = request.cf?.country;
  return CHINESE_REGIONS.has(country) && !/^(fr|en)/.test(first);
}

function chineseRedirect(request, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  if (/(^|;\s*)lang=/.test(request.headers.get("Cookie") || "")) return null;
  if (BOT.test(request.headers.get("User-Agent") || "")) return null;
  if (!(request.headers.get("Accept") || "").includes("text/html")) return null;
  const target = ZH_ALTERNATES[url.pathname.replace(/\/+$/, "") || "/"];
  if (!target || !prefersChinese(request)) return null;
  return new Response(null, {
    status: 302,
    headers: { Location: target + url.search, Vary: "Accept-Language", "Cache-Control": "private, no-store" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
      return handleContact(request, env);
    }
    return chineseRedirect(request, url) ?? env.ASSETS.fetch(request);
  },
};
