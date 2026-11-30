import { useLocation } from "wouter";
import { Link } from "./Link";
import { NAVIGATION_LINKS } from "@shared/const";
import { IMAGES } from "@shared/images";
import { Button } from "@/components/ui/button";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { alternatePath } from "@/content/registry";
import { LANG_TAG, localizePath, tr, type Lang } from "@/content/paths";

const LANG_SWITCH: { lang: Lang; short: string; name: string; flag: string; title: string }[] = [
  { lang: "en", short: "EN", name: "English", flag: "🇬🇧", title: "English version" },
  { lang: "fr", short: "FR", name: "Français", flag: "🇫🇷", title: "Version française" },
  { lang: "zh", short: "中文", name: "中文", flag: "🇨🇳", title: "中文版" },
];

export default function Header() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { language, setLanguage } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Close the language menu on outside click or Escape.
  useEffect(() => {
    if (!langOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!langMenuRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLangOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white border-b border-border/40 py-2 shadow-md"
          : "bg-white/90 backdrop-blur-sm border-b border-border/20 py-3"
      }`}
    >
      <div className="container flex items-center justify-between">
        {/* Logo Section - beautifully sized, enlarged and visible */}
        <Link href="/">
          <div className="flex items-center cursor-pointer group shrink-0">
            <div className="relative h-14 w-32 lg:h-16 lg:w-36 transition-transform duration-300 group-hover:scale-105">
              <img
                src={IMAGES.logo}
                alt={tr(language, { en: "Acropolis Real Estate Logo", fr: "Logo Acropolis Real Estate", zh: "Acropolis Real Estate 标志" })}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </Link>

        {/* Desktop Navigation - Clean, spaced, high contrast - visible from md (tablet/laptop) and up */}
        <nav className="hidden xl:flex items-center justify-center space-x-4 2xl:space-x-7 flex-1 px-3 2xl:px-4">
          {NAVIGATION_LINKS.map((link) => {
            const targetHref = link.href;
            const isActive = location === localizePath(link.href, language);
            const label = tr(language, { en: link.label, fr: link.labelFr, zh: link.labelZh });
            return (
              <Link key={link.href} href={targetHref}>
                <span
                  className={`font-sans-modern text-[11px] 2xl:text-xs tracking-[0.12em] 2xl:tracking-[0.2em] uppercase cursor-pointer transition-all duration-300 hover:text-accent whitespace-nowrap pb-1 border-b-2 ${
                    isActive
                      ? "text-accent font-bold border-accent"
                      : "text-primary font-medium border-transparent hover:border-accent/40"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Language Switcher & Call To Action - visible from md and up */}
        <div className="hidden xl:flex items-center space-x-3 2xl:space-x-4 shrink-0">
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((open) => !open)}
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-label={tr(language, { en: "Choose language", fr: "Choisir la langue", zh: "选择语言" })}
              className="flex items-center gap-1.5 font-sans-modern text-[11px] 2xl:text-xs tracking-widest uppercase text-primary hover:text-accent transition-colors py-2 px-2 cursor-pointer"
            >
              <Globe className="h-4 w-4" aria-hidden />
              <span className="font-bold">{LANG_SWITCH.find((item) => item.lang === language)!.short}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${langOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {/* Always rendered (crawlable hreflang links), shown on click. */}
            <div
              className={`absolute right-0 top-full mt-2 min-w-40 bg-white border border-border shadow-lg py-1 z-50 ${langOpen ? "block" : "hidden"}`}
            >
              {LANG_SWITCH.map((item) => (
                <a
                  key={item.lang}
                  href={alternatePath(location, item.lang)}
                  hrefLang={LANG_TAG[item.lang]}
                  title={item.title}
                  onClick={(e) => {
                    e.preventDefault();
                    setLangOpen(false);
                    setLanguage(item.lang);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 font-sans-modern text-sm transition-colors hover:bg-primary/5 ${
                    language === item.lang ? "text-accent font-bold" : "text-primary"
                  }`}
                >
                  <span>{item.flag}</span>
                  <span>{item.name}</span>
                </a>
              ))}
            </div>
          </div>
          <Link href="/contact-newsletter">
            <Button
              className="font-sans-modern text-[11px] 2xl:text-xs tracking-[0.12em] 2xl:tracking-[0.2em] uppercase whitespace-nowrap px-4 2xl:px-6 py-5 2xl:py-6 rounded-none transition-all duration-300 bg-primary text-primary-foreground hover:bg-accent hover:text-primary"
            >
              {tr(language, { en: "Private Consultation", fr: "Consultation Privée", zh: "私人咨询" })}
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button - visible on screens smaller than md */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="xl:hidden transition-colors focus:outline-none p-2 text-primary"
          aria-label={tr(language, { en: "Toggle navigation menu", fr: "Ouvrir ou fermer le menu", zh: "打开或关闭菜单" })}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {isOpen && (
        <div className="xl:hidden absolute top-full left-0 right-0 bg-white border-b border-border py-6 px-6 shadow-lg animate-in fade-in slide-in-from-top-5 duration-300 max-h-[80vh] overflow-y-auto">
          <nav className="flex flex-col space-y-3">
            {NAVIGATION_LINKS.map((link) => {
              const targetHref = link.href;
              const isActive = location === localizePath(link.href, language);
              const label = tr(language, { en: link.label, fr: link.labelFr, zh: link.labelZh });
              return (
                <Link key={link.href} href={targetHref} onClick={() => setIsOpen(false)}>
                  <span
                    className={`font-sans-modern text-sm tracking-widest uppercase cursor-pointer block py-3 border-b border-border/40 ${
                      isActive ? "text-accent font-bold" : "text-primary font-semibold"
                    }`}
                  >
                    {label}
                  </span>
                </Link>
              );
            })}
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-center space-x-6 py-4 border-t border-b border-border/40">
              {LANG_SWITCH.map((item) => (
                <a
                  key={item.lang}
                  href={alternatePath(location, item.lang)}
                  hrefLang={LANG_TAG[item.lang]}
                  title={item.title}
                  onClick={(e) => {
                    e.preventDefault();
                    setLanguage(item.lang);
                    setIsOpen(false);
                  }}
                  className={`flex items-center space-x-1.5 font-sans-modern text-xs tracking-widest uppercase cursor-pointer ${
                    language === item.lang ? "text-accent font-bold" : "text-primary/60 font-semibold"
                  }`}
                >
                  <span className="text-sm">{item.flag}</span>
                  <span>{item.name}</span>
                </a>
              ))}
            </div>
            <Link href="/contact-newsletter" onClick={() => setIsOpen(false)}>
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-accent hover:text-primary font-sans-modern text-xs tracking-widest uppercase py-6 rounded-none transition-all duration-300"
              >
                {tr(language, { en: "Private Consultation", fr: "Consultation Privée", zh: "私人咨询" })}
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
