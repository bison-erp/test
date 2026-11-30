// Collects translation keys missing for non-English languages during prerender,
// so the build can fail instead of silently showing English text.
export const missingTranslations = new Set<string>();

export function reportMissing(lang: string, page: string, key: string) {
  missingTranslations.add(`${lang} ${page}: ${key}`);
}
