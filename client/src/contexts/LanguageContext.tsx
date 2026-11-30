import React, { createContext, useContext, useEffect, useState } from "react";
import { alternatePath } from "@/content/registry";
import { LANG_TAG, langOfPath, type Lang } from "@/content/paths";

export type Language = Lang;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: React.ReactNode;
  initialPath?: string;
}

/** Remembers an explicit language choice so the Worker stops auto-redirecting. */
export const LANG_COOKIE = "lang";

export function LanguageProvider({ children, initialPath }: LanguageProviderProps) {
  // The URL prefix (/fr, /zh) is the single source of truth for the language.
  const [language, setLanguageState] = useState<Language>(() =>
    langOfPath(initialPath ?? (typeof window !== "undefined" ? window.location.pathname : "/"))
  );

  const setLanguage = (lang: Language) => {
    if (typeof window === "undefined") return;
    document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
    setLanguageState(lang);
    document.documentElement.lang = LANG_TAG[lang];

    // Same page in the chosen language (blog slugs differ between languages).
    const pathname = window.location.pathname;
    const newPathname = alternatePath(pathname, lang);
    if (newPathname !== pathname) {
      window.history.pushState({}, "", window.location.origin + newPathname + window.location.search);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  useEffect(() => {
    document.documentElement.lang = LANG_TAG[language];
  }, [language]);

  // Keep the language in sync with the URL (links, back/forward buttons).
  useEffect(() => {
    const handleUrlChange = () => {
      const current = langOfPath(window.location.pathname);
      if (current !== language) setLanguageState(current);
    };
    window.addEventListener("popstate", handleUrlChange);
    const originalPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handleUrlChange();
    };
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
      window.history.pushState = originalPushState;
    };
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
}
