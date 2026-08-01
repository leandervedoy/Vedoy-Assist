import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, BookOpenCheck, CalendarDays, FileText, LayoutDashboard, ShieldCheck } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";
import { currentAdmin } from "@/lib/adminAuth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Administrasjon | Vedøy Assist", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!await currentAdmin()) redirect("/login?next=/admin");
  return <SiteChrome><main id="main" className="admin-home-page"><section className="container admin-home">
    <div className="admin-home-intro"><div className="booking-success-icon"><ShieldCheck size={35} /></div><span className="eyebrow">Vedøy internt</span><h1>Administrasjon</h1><p>Én startside for å følge opp kunder, teamkalender, kurs og systemstatus. Velg området du vil administrere.</p></div>
    <div className="admin-home-grid">
      <Link href="/booking/admin"><span><CalendarDays size={26} /></span><div><small>Bestillinger</small><h2>Kalender og kundetimer</h2><p>Godkjenn forespørsler, velg tidspunkt og legg avtaler i Google Calendar eller Outlook.</p></div><ArrowRight size={20} /></Link>
      <Link href="/courses/setup"><span><BookOpenCheck size={26} /></span><div><small>Kurs</small><h2>Kursoppsett</h2><p>Bygg og endre kurs, oppgaver og virtuelle øvelser fra samme sted.</p></div><ArrowRight size={20} /></Link>
      <Link href="/courses"><span><LayoutDashboard size={26} /></span><div><small>Forhåndsvisning</small><h2>Se kursoversikten</h2><p>Kontroller hvordan kursene ser ut for brukerne etter at du har gjort endringer.</p></div><ArrowRight size={20} /></Link>
      <Link href="/status"><span><Activity size={26} /></span><div><small>Drift</small><h2>Status og tilkoblinger</h2><p>Se om database, KI og betalingsløsning er tilgjengelige før du feilsøker tall eller bestillinger.</p></div><ArrowRight size={20} /></Link>
      <Link href="/admin/blog"><span><FileText size={26} /></span><div><small>Blogg</small><h2>Skriv og publiser</h2><p>Lag innlegg, lagre utkast og administrer publisert innhold fra databasen.</p></div><ArrowRight size={20} /></Link>
    </div>
    <aside className="admin-home-tip"><b>Tips</b><span>Lagre denne siden som bokmerke. Bestillingsdata krever admin-kode, og Kursoppsett krever admin-e-posten din. Når databasen ikke svarer, vises status i stedet for tomme nulltall.</span></aside>
  </section></main></SiteChrome>;
}
