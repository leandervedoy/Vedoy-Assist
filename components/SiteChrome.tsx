"use client";

import Image from "next/image";
import Link from "next/link";
import { Languages, LogIn, Menu, Moon, Sun, Type, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthRedirectFallback } from "@/components/AuthRedirectFallback";
import { SessionModeGuard } from "@/components/SessionModeGuard";
import { supabaseBrowser } from "@/lib/supabase/client";

const BOOKING_URL = "/booking";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [large, setLarge] = useState(false);
  const [locale, setLocale] = useState<"nb" | "en">("nb");
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const text = locale === "nb" ? {
    skip: "Hopp til innhold", home: "Hjem", help: "Få hjelp", guides: "Enkle guider",
    courses: "Kurs", blog: "Blogg", book: "Bestill IT-hjelp", large: "Stor tekst",
    theme: dark ? "Bytt til lys visning" : "Bytt til mørk visning",
    language: "Bytt til engelsk", tagline: "Teknologihjelp, forklart enkelt.",
    privacy: "Personvern", terms: "Vilkår", contact: "Kontakt", bookShort: "Bestill hjelp", admin: "Admin", status: "Status", login: "Logg inn", account: "Logget inn",
  } : {
    skip: "Skip to content", home: "Home", help: "Get help", guides: "Simple guides",
    courses: "Courses", blog: "Blog", book: "Book IT help", large: "Large text",
    theme: dark ? "Switch to light mode" : "Switch to dark mode",
    language: "Switch to Norwegian", tagline: "Technology help, explained simply.",
    privacy: "Privacy", terms: "Terms", contact: "Contact", bookShort: "Book help", admin: "Admin", status: "Status", login: "Sign in", account: "Signed in",
  };

  useEffect(() => {
    setDark(localStorage.theme === "dark");
    setLarge(localStorage.largeText === "true");
    setLocale(localStorage.getItem("vedoy-locale") === "en" ? "en" : "nb");
  }, []);

  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session?.user)));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("large-text", large);
    localStorage.theme = dark ? "dark" : "light";
    localStorage.largeText = String(large);
  }, [dark, large]);

  useEffect(() => {
    const syncLanguage = (event: Event) => {
      const next = (event as CustomEvent<"nb" | "en">).detail;
      if (next === "nb" || next === "en") setLocale(next);
    };
    window.addEventListener("vedoy-language-change", syncLanguage);
    return () => window.removeEventListener("vedoy-language-change", syncLanguage);
  }, []);

  function chooseLanguage(next: "nb" | "en") {
    setLocale(next);
    localStorage.setItem("vedoy-locale", next);
    document.documentElement.lang = next === "nb" ? "nb" : "en";
    window.dispatchEvent(new CustomEvent("vedoy-language-change", { detail: next }));
  }

  return (
    <div className="shell">
      <AuthRedirectFallback />
      <SessionModeGuard />
      <a className="skip" href="#main">{text.skip}</a>
      <header className="topbar">
        <div className="container nav">
          <Link className="brand" href="/">
            <Image src={dark ? "/vedoy-logo-light.png" : "/vedoy-logo-dark.png"} alt="Vedøy" width={110} height={40} priority />
            <span>Assist</span>
          </Link>
          <nav className="links" aria-label={locale === "nb" ? "Hovedmeny" : "Main menu"}>
            <Link href="/">{text.home}</Link>
            <Link href="/#chat">{text.help}</Link>
            <Link href="/#tema">{text.guides}</Link>
            <Link href="/courses">{text.courses}</Link>
            <Link href="/blog">{text.blog}</Link>
            <Link href="/credits">Spørsmål</Link>
            <Link href={BOOKING_URL}>{text.book}</Link>
            <Link className={signedIn ? "signed-in-link" : ""} href={signedIn ? "/account" : "/login"}>{signedIn && <span className="signed-in-dot" />}{signedIn ? text.account : text.login}</Link>
          </nav>
          <div className="tools">
            <button className="icon-button" onClick={() => setLarge(!large)} aria-pressed={large} title={text.large}><Type size={18} /></button>
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label={text.theme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="pill" onClick={() => chooseLanguage(locale === "nb" ? "en" : "nb")} aria-label={text.language} title={text.language}>
              <Languages size={17} /><span className="label"> {locale === "nb" ? "NB" : "EN"}</span>
            </button>
            <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="mobile-main-nav" aria-label={menuOpen ? "Lukk meny" : "Åpne meny"}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <nav id="mobile-main-nav" className={`mobile-main-nav ${menuOpen ? "open" : ""}`} aria-label={locale === "nb" ? "Hurtigmeny" : "Quick menu"}>
          <Link href="/" onClick={() => setMenuOpen(false)}>{text.home}</Link>
          <Link href="/#chat" onClick={() => setMenuOpen(false)}>{text.help}</Link>
          <Link href="/courses" onClick={() => setMenuOpen(false)}>{text.courses}</Link>
          <Link href="/blog" onClick={() => setMenuOpen(false)}>{text.blog}</Link>
          <Link href="/credits" onClick={() => setMenuOpen(false)}>Spørsmål</Link>
          <Link href={BOOKING_URL} onClick={() => setMenuOpen(false)}>{text.book}</Link>
          <Link className={signedIn ? "signed-in-link" : ""} href={signedIn ? "/account" : "/login"} onClick={() => setMenuOpen(false)}>{signedIn ? <UserRound size={16} /> : <LogIn size={16} />}{signedIn ? text.account : text.login}</Link>
        </nav>
      </header>
      {children}
      <footer className="footer">
        <div className="container footer-inner">
          <div><b>Vedøy Assist</b><div style={{ color: "var(--muted)", fontSize: 14 }}>{text.tagline}</div></div>
          <nav className="footer-nav">
            <Link href="/courses">{text.courses}</Link>
            <Link href="/blog">{text.blog}</Link>
            <Link href="/privacy">{text.privacy}</Link>
            <Link href="/terms">{text.terms}</Link>
            <Link href="/contact">{text.contact}</Link>
            <Link href={BOOKING_URL}>{text.bookShort}</Link>
            <Link href="/status">{text.status}</Link>
            <Link className={signedIn ? "signed-in-link" : ""} href={signedIn ? "/account" : "/login"}>{signedIn ? <UserRound size={14} /> : <LogIn size={14} />} {signedIn ? text.account : text.login}</Link>
            <Link href="/admin">{text.admin}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
