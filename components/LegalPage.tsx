"use client";

import { useEffect, useState, type ReactNode } from "react";
import { assistBusiness } from "@/lib/assistBusiness";
import { SiteChrome } from "./SiteChrome";

type Locale = "nb" | "en";
type LocalizedContent = { title: string; body: ReactNode };

export function BusinessIdentity({ locale }: { locale: Locale }) {
  return (
    <address className="business-identity">
      <strong>{assistBusiness.name}</strong><br />
      <a href={assistBusiness.registryUrl}>
        {locale === "nb" ? "Org.nr." : "Norwegian company registration no."} {assistBusiness.organizationNumber}
      </a><br />
      {assistBusiness.address}{locale === "en" ? ", Norway" : ""}<br />
      <a href={`mailto:${assistBusiness.email}`}>{assistBusiness.email}</a><br />
      <a href={assistBusiness.phoneHref}>+47 {assistBusiness.phone}</a>
    </address>
  );
}

export function LegalPage({ nb, en }: { nb: LocalizedContent; en: LocalizedContent }) {
  const [locale, setLocale] = useState<Locale>("nb");

  useEffect(() => {
    setLocale(localStorage.getItem("vedoy-locale") === "en" ? "en" : "nb");
    function syncLanguage(event: Event) {
      setLocale((event as CustomEvent<Locale>).detail === "en" ? "en" : "nb");
    }
    window.addEventListener("vedoy-language-change", syncLanguage);
    return () => window.removeEventListener("vedoy-language-change", syncLanguage);
  }, []);

  const content = locale === "en" ? en : nb;

  return (
    <SiteChrome>
      <main id="main" className="container legal">
        <article lang={locale}>
          <h1>{content.title}</h1>
          {content.body}
        </article>
      </main>
    </SiteChrome>
  );
}
