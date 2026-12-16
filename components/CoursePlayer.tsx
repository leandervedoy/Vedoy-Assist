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
  const isVirtualPcCourse = course.slug === "trygg-pc-start";
  const canComplete = !isVirtualPcCourse || labComplete || completed.includes(active);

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
          {isVirtualPcCourse && <>
            <div className="course-part-label"><span>Virtuell del {active + 1}</span><strong>Alle oppgavene gjøres på øvelses-PC-en</strong></div>
            <FakePCSimulator key={`${course.slug}-${active}`} lessonIndex={active} onComplete={() => setLabComplete(true)} />
          </>}
          {course.slug === "iphone-grunnkurs" && active === 0 && <MobileSimulator platform="iphone" />}
          {course.slug === "android-grunnkurs" && active === 0 && <MobileSimulator platform="android" />}
          {!isVirtualPcCourse && <>
            <div className="course-part-label" id="lesson-practice"><span>Øv selv</span><strong>Prøv dette i rolig tempo</strong></div>
            <div className="lesson-steps">
              {lesson.steps.map((step, index) => <div key={step}><span>{index + 1}</span><p>{step}</p></div>)}
            </div>
          </>}
          <aside className="lesson-tip"><span>Vedøy-tips</span><p>{lesson.tip}</p></aside>
          <button disabled={!canComplete} className={completed.includes(active) ? "complete-lesson completed" : "complete-lesson"} onClick={() => toggleComplete(active)}>
            <CheckCircle2 size={19} /> {completed.includes(active) ? "Leksjonen er fullført" : canComplete ? "Marker leksjonen som fullført" : "Fullfør oppgavene på den virtuelle PC-en"}
          </button>
          <div className="lesson-navigation">
            <button onClick={() => selectLesson(active - 1)} disabled={active === 0}><ArrowLeft size={17} /> Forrige</button>
            {active < course.lessons.length - 1
              ? <button className="next" disabled={!canComplete} onClick={completeAndContinue}>Fullfør og gå til neste <ArrowRight size={17} /></button>
              : <button className="next" disabled={!canComplete} onClick={() => { if (!completed.includes(active)) toggleComplete(active); window.location.href = "/courses"; }}>Fullfør kurset <Check size={17} /></button>}
          </div>
        </article>
      </div>
    </main>
  );
}
