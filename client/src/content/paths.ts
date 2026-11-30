// Pure helpers shared by the app, the Worker and the Node scripts (no Vite APIs here).

/** Site languages. English is the default (no prefix); others live under /<lang>. */
export const LANGS = ["en", "fr", "zh"] as const;
export type Lang = (typeof LANGS)[number];

/** BCP 47 code used in <html lang>, hreflang and inLanguage. */
export const LANG_TAG: Record<Lang, string> = { en: "en", fr: "fr", zh: "zh-Hans" };
export const OG_LOCALE: Record<Lang, string> = { en: "en_GB", fr: "fr_FR", zh: "zh_CN" };

/** English path → same page in `lang` ("/" → "/fr", "/about" → "/zh/about"). */
export const localizePath = (enPath: string, lang: Lang) =>
  lang === "en" ? enPath : enPath === "/" ? `/${lang}` : `/${lang}${enPath}`;

/** Language of a URL path, from its prefix. */
export function langOfPath(path: string): Lang {
  const first = path.split(/[?#]/)[0].split("/")[1];
  return (LANGS as readonly string[]).includes(first) && first !== "en" ? (first as Lang) : "en";
}

/** Pick the string of the current language: tr(lang, { en: "…", fr: "…", zh: "…" }). */
export const tr = <T,>(lang: Lang, values: Record<Lang, T>): T => values[lang];

export interface Frontmatter {
  [key: string]: string | undefined;
}

/** English path of each page; other languages = "/<lang>" + English path. */
export const PAGE_PATHS = {
  home: "/",
  residentialOffices: "/residential-offices",
  hotelsResorts: "/hotels-resorts",
  residencyVisas: "/residency-visas",
  about: "/about",
  contact: "/contact-newsletter",
  paris: "/real-estate-paris",
  offMarketParis: "/off-market-paris",
  riviera: "/real-estate-french-riviera",
  luxembourg: "/real-estate-luxembourg",
  goldenVisa: "/golden-visa-greece",
  hotelInvestment: "/hotel-investment-greece",
  blog: "/blog",
  privacy: "/privacy-policy",
  legal: "/legal-notice",
  regulatory: "/regulatory-disclosures",
} as const;

export function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const text = raw.replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { data: {}, body: text.trim() };
  const data: Frontmatter = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (/^".*"$/.test(value)) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data, body: text.slice(match[0].length).trim() };
}

export const FAQ_TITLE: Record<Lang, string> = { en: "Frequently asked questions", fr: "Questions fréquentes", zh: "常见问题" };
