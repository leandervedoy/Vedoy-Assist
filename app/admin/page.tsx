import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, LayoutDashboard, ShieldCheck } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Administrasjon | Vedøy Assist",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <SiteChrome><main id="main" className="admin-home-page"><section className="container admin-home">
    <div className="admin-home-intro"><div className="booking-success-icon"><ShieldCheck size={35} /></div><span className="eyebrow">Vedøy internt</span><h1>Administrasjon</h1><p>Alt du trenger for å endre kurs, følge opp forespørsler og planlegge avtaler.</p></div>
    <div className="admin-home-grid">
      <Link href="/booking/admin"><span><CalendarDays size={26} /></span><div><small>Bestillinger</small><h2>Kalender og kundetimer</h2><p>Godkjenn forespørsler, velg tidspunkt og legg avtaler i Google Calendar eller Outlook.</p></div><ArrowRight size={20} /></Link>
      <Link href="/courses/setup"><span><BookOpenCheck size={26} /></span><div><small>Kurs</small><h2>Kursoppsett</h2><p>Bygg og endre kurs, oppgaver og virtuelle øvelser fra samme sted.</p></div><ArrowRight size={20} /></Link>
      <Link href="/courses"><span><LayoutDashboard size={26} /></span><div><small>Forhåndsvisning</small><h2>Se kursoversikten</h2><p>Kontroller hvordan kursene ser ut for brukerne etter at du har gjort endringer.</p></div><ArrowRight size={20} /></Link>
    </div>
    <aside className="admin-home-tip"><b>Tips</b><span>Lagre denne siden som bokmerke. Bestillingsdata krever admin-kode, og Kursoppsett krever admin-e-posten din.</span></aside>
  </section></main></SiteChrome>;
}
