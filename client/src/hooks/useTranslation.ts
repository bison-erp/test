import { useLanguage } from "../contexts/LanguageContext";
import { reportMissing } from "../i18nMissing";

// Translations are bundled at build time so every language is present on first render.
// English lives in the components (fallbacks), French in translations/<Page>.json,
// Chinese in translations/zh/<Page>.json.
const translationModules = import.meta.glob<{ default: Record<string, any> }>(
  ["../translations/*.json", "../translations/zh/*.json"],
  { eager: true }
);

export function useTranslation(pageName: string) {
  const { language } = useLanguage();
  const file = language === "zh" ? `../translations/zh/${pageName}.json` : `../translations/${pageName}.json`;
  const translations = translationModules[file]?.default ?? null;
  const t = (path: string, fallback: string = ""): string => {
    if (language === "en") return fallback;
    const entries = translations?.[language] ?? translations ?? {};
    if (Object.prototype.hasOwnProperty.call(entries, path)) return entries[path];
    const value = path.split(".").reduce<any>((item, key) => item?.[key], entries);
    if (typeof value === "string") return value;
    reportMissing(language, pageName, path);
    return fallback;
  };
  return { t, loading: false, translations };
}
