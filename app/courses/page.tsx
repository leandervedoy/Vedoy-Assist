"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock3, ExternalLink, GraduationCap, LayoutDashboard, LockKeyhole, LogOut, Play, Plus, Trash2, Upload } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";

type Course = {
  id: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  url: string;
  cover?: string;
  slug?: string;
};

const ADMIN_EMAIL = "leander@vedoy.store";
const STORAGE_KEY = "vedoy-assist-courses-v1";
const DEFAULT_COURSES: Course[] = [
  { id: "pc-rolig", slug: "trygg-pc-start", title: "Kom trygt i gang med PC", description: "Lær mapper, nettleser, e-post og de viktigste sikkerhetsvanene – forklart i rolig tempo.", level: "Nybegynner", duration: "35 min", url: "" },
  { id: "iphone-grunnkurs", slug: "iphone-grunnkurs", title: "iPhone – kom trygt i gang", description: "Øv på hjemskjermen, Innstillinger, Wi‑Fi og bilder på en interaktiv iPhone.", level: "Nybegynner", duration: "30 min", url: "" },
  { id: "android-grunnkurs", slug: "android-grunnkurs", title: "Android – kom trygt i gang", description: "Lær apper, hurtiginnstillinger, Wi‑Fi og bilder på en interaktiv Android-mobil.", level: "Nybegynner", duration: "30 min", url: "" },
  { id: "nettsvindel", slug: "unngaa-nettsvindel", title: "Unngå svindel på nett", description: "Gjenkjenn falske meldinger, sikre kontoene dine og vit hva du skal gjøre hvis noe virker mistenkelig.", level: "Alle nivåer", duration: "22 min", url: "" },
];

function readCourses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_COURSES;
    const courses = JSON.parse(saved) as Course[];
    return courses.map(course => ({ ...course, slug: course.slug || DEFAULT_COURSES.find(item => item.id === course.id)?.slug }));
  } catch {
    return DEFAULT_COURSES;
  }
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [cover, setCover] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setCourses(readCourses()), []);

  function save(next: Course[]) {
    setCourses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const accepted = email.trim().toLowerCase() === ADMIN_EMAIL;
    setIsAdmin(accepted);
    setEmailError(accepted ? "" : "Denne e-postadressen har ikke admin-tilgang.");
  }

  function addCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next: Course = {
      id: crypto.randomUUID(),
      title: String(form.get("title") || "").trim(),
      description: String(form.get("description") || "").trim(),
      level: String(form.get("level") || "Nybegynner"),
      duration: String(form.get("duration") || "").trim(),
      url: String(form.get("url") || "").trim(),
      cover,
    };
    save([next, ...courses]);
    event.currentTarget.reset();
    setCover("");
  }

  function uploadCover(file?: File) {
    if (!file) return;
    if (file.size > 1_500_000) {
      alert("Bildet er for stort. Velg et bilde under 1,5 MB.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCover(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  return (
    <SiteChrome>
      <main id="main" className="courses-page">
        <section className="course-hero container reveal">
          <div className="course-hero-copy">
            <span className="eyebrow"><GraduationCap size={16} /> Vedøy læring</span>
            <h1>Teknologi blir enklere når du lærer <em>ett steg av gangen.</em></h1>
            <p>Korte, trygge kurs for PC, mobil, TV, Wi-Fi og sikkerhet – laget for vanlige mennesker, uten vanskelige fagord.</p>
            <a className="course-primary" href="#kurs"><BookOpen size={19} /> Se alle kurs</a>
          </div>
          <div className="course-robot" aria-hidden="true">
            <div className="course-orbit" />
            <Image src="/vedoy-robot-cutout.png" alt="" width={500} height={620} priority />
          </div>
        </section>

        <section id="kurs" className="container course-library">
          <div className="section-heading">
            <div><span className="eyebrow">Kursbibliotek</span><h2>Lær i ditt eget tempo</h2></div>
            <span className="course-count">{courses.length} kurs</span>
          </div>
          <div className="course-grid">
            {courses.map((course, index) => (
              <article className="course-card" key={course.id}>
                <div className="course-cover">
                  {course.cover ? <img src={course.cover} alt="" /> : <><span>0{index + 1}</span><BookOpen size={40} /></>}
                </div>
                <div className="course-body">
                  <div className="course-meta"><span>{course.level}</span><span><Clock3 size={14} /> {course.duration}</span></div>
                  <h3>{course.title}</h3><p>{course.description}</p>
                  {course.slug ? <Link className="course-watch" href={`/courses/${course.slug}`}><Play size={16} fill="currentColor" /> Start kurset</Link> : course.url ? <a className="course-watch" href={course.url} target="_blank" rel="noreferrer"><Play size={16} fill="currentColor" /> Start kurset <ExternalLink size={14} /></a> : <span className="course-soon">Kommer snart</span>}
                  {isAdmin && <button className="delete-course" onClick={() => save(courses.filter(item => item.id !== course.id))} aria-label={`Slett ${course.title}`}><Trash2 size={16} /> Slett</button>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="container admin-area">
          {!isAdmin ? (
            <div className="admin-login">
              <div className="admin-icon"><LockKeyhole size={24} /></div>
              <div><span className="eyebrow">For kursansvarlig</span><h2>Administrer kurs</h2><p>Logg inn med admin-e-post for å legge til kurs i denne nettleseren.</p></div>
              <form onSubmit={unlock}><label htmlFor="admin-email">E-post</label><div><input id="admin-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="navn@vedoy.store" required /><button type="submit">Åpne admin</button></div>{emailError && <p className="form-error" role="alert">{emailError}</p>}</form>
            </div>
          ) : (
            <div className="admin-panel">
              <div className="admin-panel-head"><div><span className="admin-status"><span /> Admin aktiv</span><h2>Legg til et nytt kurs</h2><p>Kurset lagres lokalt i denne nettleseren.</p></div><div className="admin-panel-actions"><Link className="course-setup-link" href="/courses/setup"><LayoutDashboard size={16} /> Åpne Kursoppsett</Link><button className="admin-logout" onClick={() => { setIsAdmin(false); setEmail(""); }}><LogOut size={16} /> Logg ut</button></div></div>
              <form className="course-form" onSubmit={addCourse}>
                <label>Kurstitel<input name="title" required placeholder="For eksempel: Lær iPhone på 30 minutter" /></label>
                <label className="form-wide">Kort beskrivelse<textarea name="description" required rows={3} placeholder="Hva lærer deltakeren?" /></label>
                <label>Nivå<select name="level"><option>Nybegynner</option><option>Litt øvet</option><option>Alle nivåer</option></select></label>
                <label>Varighet<input name="duration" required placeholder="30 min" /></label>
                <label className="form-wide">Lenke til kursvideo eller kursplattform<input name="url" type="url" placeholder="https://..." /></label>
                <label className="upload-field"><Upload size={19} /><span>{cover ? "Forsidebilde klart" : "Last opp forsidebilde (maks 1,5 MB)"}</span><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => uploadCover(event.target.files?.[0])} /></label>
                <button className="add-course" type="submit"><Plus size={18} /> Publiser kurs lokalt</button>
              </form>
              <aside className="admin-notice"><LockKeyhole size={18} /><p><strong>Dette er en lokal admin-demo.</strong> Før publisering må den kobles til ekte innlogging og en database. E-postkontrollen alene er ikke sikker.</p></aside>
            </div>
          )}
        </section>
      </main>
    </SiteChrome>
  );
}
