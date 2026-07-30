"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, ListChecks, RotateCcw, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReadyCourse } from "@/lib/readyCourses";
import { FakePCSimulator } from "@/components/FakePCSimulator";
import { MobileSimulator } from "@/components/MobileSimulator";

export function CoursePlayer({ course }: { course: ReadyCourse }) {
  const storageKey = `vedoy-course-${course.slug}`;
  const [active, setActive] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [labComplete, setLabComplete] = useState(false);
  const lesson = course.lessons[active];
  const progress = Math.round((completed.length / course.lessons.length) * 100);

  useEffect(() => {
    try { setCompleted(JSON.parse(localStorage.getItem(storageKey) || "[]")); } catch { setCompleted([]); }
  }, [storageKey]);

  function toggleComplete(index: number) {
    const next = completed.includes(index) ? completed.filter(item => item !== index) : [...completed, index];
    setCompleted(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  function selectLesson(index: number) {
    setActive(index);
    setLabComplete(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function completeAndContinue() {
    if (!completed.includes(active)) {
      const next = [...completed, active];
      setCompleted(next);
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
    if (active < course.lessons.length - 1) selectLesson(active + 1);
  }

  return (
    <main id="main" className="lesson-page">
      <header className="lesson-hero">
        <div className="container">
          <Link className="lesson-back" href="/courses"><ArrowLeft size={17} /> Alle kurs</Link>
          <div className="lesson-title-row">
            <div><span className="eyebrow"><ShieldCheck size={16} /> Ferdig kurs</span><h1>{course.title}</h1><p>{course.description}</p></div>
            <div className="progress-card"><strong>{progress}%</strong><span>fullført</span><div className="progress-track"><i style={{ width: `${progress}%` }} /></div></div>
          </div>
        </div>
      </header>

      <div className="container lesson-layout">
        <aside className="lesson-sidebar">
          <div className="lesson-sidebar-head"><ListChecks size={19} /><div><strong>Kursinnhold</strong><span>{course.lessons.length} leksjoner · {course.duration}</span></div></div>
          <nav aria-label="Kursleksjoner">
            {course.lessons.map((item, index) => (
              <button key={item.title} className={active === index ? "active" : ""} onClick={() => selectLesson(index)}>
                <span className={completed.includes(index) ? "lesson-number done" : "lesson-number"}>{completed.includes(index) ? <Check size={14} /> : index + 1}</span>
                <span><strong>{item.title}</strong><small><Clock3 size={12} /> {item.time}</small></span>
              </button>
            ))}
          </nav>
          {completed.length > 0 && <button className="reset-progress" onClick={() => { setCompleted([]); localStorage.removeItem(storageKey); }}><RotateCcw size={14} /> Nullstill fremdrift</button>}
        </aside>

        <article className="lesson-content">
          <div className="lesson-kicker">Leksjon {active + 1} av {course.lessons.length}</div>
          <h2>{lesson.title}</h2>
          <p className="lesson-intro">{lesson.intro}</p>
          {course.slug === "trygg-pc-start" && active === 0 && <>
            <div className="course-part-label"><span>Del 1</span><strong>Trygg øvelse på den virtuelle PC-en</strong></div>
            <FakePCSimulator onComplete={() => setLabComplete(true)} />
            {labComplete && <button className="continue-course-part" onClick={() => document.getElementById("lesson-practice")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              Fortsett til del 2 <ArrowRight size={17} />
            </button>}
          </>}
          {course.slug === "iphone-grunnkurs" && active === 0 && <MobileSimulator platform="iphone" />}
          {course.slug === "android-grunnkurs" && active === 0 && <MobileSimulator platform="android" />}
          <div className="course-part-label" id="lesson-practice"><span>{course.slug === "trygg-pc-start" && active === 0 ? "Del 2" : "Øv selv"}</span><strong>Prøv dette i rolig tempo</strong></div>
          <div className="lesson-steps">
            {lesson.steps.map((step, index) => <div key={step}><span>{index + 1}</span><p>{step}</p></div>)}
          </div>
          <aside className="lesson-tip"><span>Vedøy-tips</span><p>{lesson.tip}</p></aside>
          <button className={completed.includes(active) ? "complete-lesson completed" : "complete-lesson"} onClick={() => toggleComplete(active)}>
            <CheckCircle2 size={19} /> {completed.includes(active) ? "Leksjonen er fullført" : "Marker leksjonen som fullført"}
          </button>
          <div className="lesson-navigation">
            <button onClick={() => selectLesson(active - 1)} disabled={active === 0}><ArrowLeft size={17} /> Forrige</button>
            {active < course.lessons.length - 1
              ? <button className="next" onClick={completeAndContinue}>Fullfør og gå til neste <ArrowRight size={17} /></button>
              : <Link className="next" href="/courses" onClick={() => { if (!completed.includes(active)) toggleComplete(active); }}>Fullfør kurset <Check size={17} /></Link>}
          </div>
        </article>
      </div>
    </main>
  );
}
