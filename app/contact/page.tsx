import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
export default function Contact(){return <LegalPage title="Kontakt Vedøy"><p>Trenger du et menneske? Vi hjelper med PC, mobil, TV, Wi-Fi og digital sikkerhet.</p><p><Link className="course-primary" href="/booking">Bestill personlig hjelp</Link></p><h2>E-post</h2><p><a href="mailto:support@vedoy.no">support@vedoy.no</a></p><h2>Før du tar kontakt</h2><p>Skriv hvilken enhet du bruker, hva du prøvde å gjøre og den nøyaktige feilmeldingen. Ikke send passord, koder eller betalingsinformasjon.</p></LegalPage>}
