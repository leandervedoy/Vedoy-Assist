"use client";

import Link from "next/link";
import { BookOpenCheck, LoaderCircle, LockKeyhole, UserPlus } from "lucide-react";

export function CourseAccessWall({ loading = false, next = "/courses" }: { loading?: boolean; next?: string }) {
  return <main id="main" className="course-access-page"><section className="course-access-card">
    <div className="course-access-icon">{loading ? <LoaderCircle className="spin" size={30} /> : <LockKeyhole size={30} />}</div>
    <span className="eyebrow">Vedøy-kurs</span>
    <h1>{loading ? "Sjekker tilgangen din …" : "Registrer deg for å starte"}</h1>
    <p>{loading ? "Dette tar vanligvis bare et øyeblikk." : "Opprett en gratis Vedøy-konto for å få tilgang til kurs, lagre fremdriften din og fortsette der du slapp."}</p>
    {!loading && <div className="course-access-actions"><Link className="course-primary" href={`/login?mode=register&next=${encodeURIComponent(next)}`}><UserPlus size={18} /> Registrer gratis</Link><Link className="course-secondary" href={`/login?next=${encodeURIComponent(next)}`}><BookOpenCheck size={18} /> Jeg har allerede konto</Link></div>}
  </section></main>;
}
