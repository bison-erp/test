import React from "react";
import { Link as WouterLink } from "wouter";
import { useLanguage } from "../contexts/LanguageContext";
import { linkTitleFor } from "@/content/registry";
import { langOfPath, localizePath } from "@/content/paths";

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: React.ReactNode;
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

/**
 * Internal links: adds the language prefix (/fr, /zh) and a descriptive
 * title attribute (the target page's title) unless one is given.
 */
export function Link({ href, children, title, ...props }: LinkProps) {
  const { language } = useLanguage();

  if (isExternal(href)) {
    const external = href.startsWith("http");
    return (
      <a
        href={href}
        title={title}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }

  // Paths are written in English; prefix them with the current language unless already localized.
  const targetHref =
    href.startsWith("#") || langOfPath(href) !== "en" ? href : localizePath(href, language);

  return (
    <WouterLink href={targetHref} title={title ?? linkTitleFor(targetHref)} {...props}>
      {children}
    </WouterLink>
  );
}
