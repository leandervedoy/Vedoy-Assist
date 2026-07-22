"use client";

import Image from "next/image";
import Link from "next/link";
import { Languages, Moon, Sun, Type } from "lucide-react";
import { useEffect, useState } from "react";

const BOOKING_URL = "https://vedoy.com";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [large, setLarge] = useState(false);

  useEffect(() => {
    setDark(localStorage.theme === "dark");
    setLarge(localStorage.largeText === "true");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("large-text", large);
    localStorage.theme = dark ? "dark" : "light";
    localStorage.largeText = String(large);
  }, [dark, large]);

  return (
    <div className="shell">
      <a className="skip" href="#main">Hopp til innhold</a>
      <header className="topbar">
        <div className="container nav">
          <Link className="brand" href="/">
            <Image src={dark ? "/vedoy-logo-light.png" : "/vedoy-logo-dark.png"} alt="Vedøy" width={110} height={40} priority />
            <span>Assist</span>
          </Link>
          <nav className="links" aria-label="Hovedmeny">
            <Link href="/">Hjem</Link>
            <Link href="/#chat">Få hjelp</Link>
            <Link href="/#tema">Enkle guider</Link>
            <Link href="/courses">Kurs</Link>
            <a href={BOOKING_URL}>Bestill IT-hjelp</a>
          </nav>
          <nav className="mobile-main-nav" aria-label="Hurtigmeny">
            <Link href="/">Hjem</Link>
            <Link href="/courses">Kurs</Link>
          </nav>
          <div className="tools">
            <button className="icon-button" onClick={() => setLarge(!large)} aria-pressed={large} title="Stor tekst"><Type size={18} /></button>
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label={dark ? "Bytt til lys visning" : "Bytt til mørk visning"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="pill" title="Norsk og engelsk"><Languages size={17} /><span className="label"> NB / EN</span></button>
          </div>
        </div>
      </header>
      {children}
      <footer className="footer">
        <div className="container footer-inner">
          <div><b>Vedøy Assist</b><div style={{ color: "var(--muted)", fontSize: 14 }}>Teknologihjelp, forklart enkelt.</div></div>
          <nav className="footer-nav">
            <Link href="/courses">Kurs</Link>
            <Link href="/privacy">Personvern</Link>
            <Link href="/terms">Vilkår</Link>
            <Link href="/contact">Kontakt</Link>
            <a href={BOOKING_URL}>Bestill hjelp</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
