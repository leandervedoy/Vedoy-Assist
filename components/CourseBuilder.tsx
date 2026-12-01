"use client";

import Link from "next/link";
import {
  ArrowLeft, BookOpen, Check, ChevronDown, ChevronUp, Download, Eye, FilePlus2,
  GripVertical, ImagePlus, Layers3, LockKeyhole, LogOut, Plus, Save, Trash2, Upload, X,
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  COURSE_DRAFTS_KEY, type BuilderLesson, type CourseDraft, isCourseDraft, newCourseDraft, newLesson, newModule,
} from "@/lib/courseBuilder";

const ADMIN_EMAIL = "leander@vedoy.store";

function loadDrafts() {
  try {
    const value = JSON.parse(localStorage.getItem(COURSE_DRAFTS_KEY) || "[]");
    return Array.isArray(value) ? value.filter(isCourseDraft).map(draft => ({
      ...draft,
      visibility: draft.visibility || "all",
      groupNames: Array.isArray(draft.groupNames) ? draft.groupNames : [],
    })) : [];
  } catch {
    return [];
  }
}

export function CourseBuilder({ preauthorized = false }: { preauthorized?: boolean }) {
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState<CourseDraft[]>([]);
  const [draft, setDraft] = useState<CourseDraft>(() => newCourseDraft());
  const [selected, setSelected] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [draggedModule, setDraggedModule] = useState<string | null>(null);
  const [draggedLesson, setDraggedLesson] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [groupName, setGroupName] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = loadDrafts();
    setDrafts(stored);
    if (stored[0]) {
      setDraft(stored[0]);
      const first = stored[0].modules[0]?.lessons[0];
      if (first) setSelected({ moduleId: stored[0].modules[0].id, lessonId: first.id });
    } else {
      setSelected({ moduleId: draft.modules[0].id, lessonId: draft.modules[0].lessons[0].id });
    }
    setAuthorized(preauthorized || sessionStorage.getItem("vedoy-course-admin") === ADMIN_EMAIL);
  }, [preauthorized]);

  const selectedLesson = useMemo(() => {
    if (!selected) return null;
    return draft.modules.find(module => module.id === selected.moduleId)?.lessons.find(lesson => lesson.id === selected.lessonId) || null;
  }, [draft, selected]);

  function authenticate(event: FormEvent) {
    event.preventDefault();
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setError("Denne e-postadressen har ikke tilgang til Kursoppsett.");
      return;
    }
    sessionStorage.setItem("vedoy-course-admin", ADMIN_EMAIL);
    setAuthorized(true);
    setError("");
  }

  function persist(nextDraft: CourseDraft, message = true) {
    const saved = { ...nextDraft, updatedAt: new Date().toISOString() };
    const next = [saved, ...drafts.filter(item => item.id !== saved.id)];
    localStorage.setItem(COURSE_DRAFTS_KEY, JSON.stringify(next));
    setDraft(saved);
    setDrafts(next);
    if (message) setError("Lagret lokalt i denne nettleseren.");
  }

  function updateLesson(patch: Partial<BuilderLesson>) {
    if (!selected) return;
    setDraft(current => ({
      ...current,
      modules: current.modules.map(module => module.id !== selected.moduleId ? module : {
        ...module,
        lessons: module.lessons.map(lesson => lesson.id === selected.lessonId ? { ...lesson, ...patch } : lesson),
      }),
    }));
  }

  function addModule() {
    const newCourseModule = newModule(`Modul ${draft.modules.length + 1}`);
    setDraft(current => ({ ...current, modules: [...current.modules, newCourseModule] }));
    setSelected({ moduleId: newCourseModule.id, lessonId: newCourseModule.lessons[0].id });
  }

  function addLesson(moduleId: string) {
    const lesson = newLesson();
    setDraft(current => ({ ...current, modules: current.modules.map(module => module.id === moduleId ? { ...module, lessons: [...module.lessons, lesson] } : module) }));
    setSelected({ moduleId, lessonId: lesson.id });
  }

  function deleteLesson(moduleId: string, lessonId: string) {
    setDraft(current => ({ ...current, modules: current.modules.map(module => module.id === moduleId ? { ...module, lessons: module.lessons.filter(lesson => lesson.id !== lessonId) } : module) }));
    if (selected?.lessonId === lessonId) setSelected(null);
  }

  function moveModule(targetId: string) {
    if (!draggedModule || draggedModule === targetId) return;
    setDraft(current => {
      const modules = [...current.modules];
      const from = modules.findIndex(module => module.id === draggedModule);
      const to = modules.findIndex(module => module.id === targetId);
      const [item] = modules.splice(from, 1);
      modules.splice(to, 0, item);
      return { ...current, modules };
    });
    setDraggedModule(null);
  }

  function moveLesson(targetModuleId: string, targetLessonId: string) {
    if (!draggedLesson) return;
    setDraft(current => {
      const moving = current.modules.find(module => module.id === draggedLesson.moduleId)?.lessons.find(lesson => lesson.id === draggedLesson.lessonId);
      if (!moving) return current;
      const modules = current.modules.map(module => ({ ...module, lessons: module.lessons.filter(lesson => lesson.id !== moving.id) }));
      const target = modules.find(module => module.id === targetModuleId);
      if (!target) return current;
      const targetIndex = target.lessons.findIndex(lesson => lesson.id === targetLessonId);
      target.lessons.splice(Math.max(0, targetIndex), 0, moving);
      return { ...current, modules };
    });
    setSelected({ moduleId: targetModuleId, lessonId: draggedLesson.lessonId });
    setDraggedLesson(null);
  }

  function uploadCover(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 1_500_000) {
      setError("Velg et bilde under 1,5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setDraft(current => ({ ...current, cover: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  function addResources(files: FileList | null) {
    if (!files) return;
    updateLesson({ resources: [...(selectedLesson?.resources || []), ...Array.from(files).map(file => file.name)] });
  }

  function importCourse(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (!isCourseDraft(imported)) throw new Error();
        const safeDraft = { ...imported, id: crypto.randomUUID(), status: "draft" as const, updatedAt: new Date().toISOString() };
        setDraft(safeDraft);
        persist(safeDraft);
      } catch {
        setError("Filen er ikke et gyldig Vedøy-kurs.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function exportCourse() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${draft.title.toLowerCase().replace(/[^a-z0-9æøå]+/gi, "-") || "vedoy-kurs"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function addGroup() {
    const name = groupName.trim();
    if (!name || (draft.groupNames || []).some(group => group.toLowerCase() === name.toLowerCase())) return;
    setDraft(current => ({ ...current, groupNames: [...(current.groupNames || []), name], visibility: "groups" }));
    setGroupName("");
  }

  if (!authorized) {
    return <main id="main" className="builder-login-page"><section className="builder-login">
      <div className="admin-icon"><LockKeyhole size={25} /></div>
      <span className="eyebrow">Vedøy administrasjon</span>
      <h1>Kursoppsett</h1>
      <p>Bygg moduler og leksjoner, flytt innhold med dra-og-slipp og klargjør kurs for publisering.</p>
      <form onSubmit={authenticate}><label htmlFor="builder-email">Admin-e-post</label><div><input id="builder-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required placeholder="navn@vedoy.store" /><button>Åpne Kursoppsett</button></div></form>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Link href="/courses"><ArrowLeft size={16} /> Tilbake til kursene</Link>
      <aside><strong>Grunnmur:</strong> Dagens lagring er lokal. Strukturen er klargjort for senere database, filarkiv og sikker serverinnlogging.</aside>
    </section></main>;
  }

  return <main id="main" className="course-builder-page">
    <header className="builder-topbar">
      <div><Link href="/courses"><ArrowLeft size={16} /> Kurs</Link><span>Kursoppsett</span><i>{draft.status === "published" ? "Publisert" : "Utkast"}</i></div>
      <div>
        <input ref={importRef} hidden type="file" accept=".json,application/json" onChange={importCourse} />
        <button onClick={() => importRef.current?.click()}><Upload size={16} /> Last opp kurs</button>
        <button onClick={exportCourse}><Download size={16} /> Eksporter</button>
        <button className="builder-save" onClick={() => persist(draft)}><Save size={16} /> Lagre</button>
        <button aria-label="Logg ut" onClick={() => { sessionStorage.removeItem("vedoy-course-admin"); setAuthorized(false); }}><LogOut size={16} /></button>
      </div>
    </header>

    <section className="builder-course-meta">
      <div>
        <label>Kurstittel<input value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label>
        <label>Beskrivelse<textarea rows={2} value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} /></label>
      </div>
      <label>Nivå<select value={draft.level} onChange={event => setDraft({ ...draft, level: event.target.value })}><option>Nybegynner</option><option>Litt øvet</option><option>Alle nivåer</option></select></label>
      <label className="builder-cover"><input ref={coverRef} hidden type="file" accept="image/*" onChange={event => uploadCover(event.target.files?.[0])} /><button onClick={() => coverRef.current?.click()}>{draft.cover ? <img src={draft.cover} alt="" /> : <><ImagePlus size={22} /> Forsidebilde</>}</button></label>
    </section>

    <section className="builder-visibility" aria-labelledby="visibility-title">
      <div><span className="eyebrow">Tilgang</span><h2 id="visibility-title">Hvem kan se dette kurset?</h2><p>Velg synlighet før kurset publiseres. Gruppevalg blir lagret i kursmodellen og klargjort for SQL-databasen.</p></div>
      <div className="visibility-options">
        <label className={draft.visibility === "all" ? "active" : ""}><input type="radio" name="visibility" checked={draft.visibility === "all"} onChange={() => setDraft({ ...draft, visibility: "all" })} /><span><strong>Alle</strong><small>Synlig i kursbiblioteket for alle brukere.</small></span></label>
        <label className={draft.visibility === "private" ? "active" : ""}><input type="radio" name="visibility" checked={draft.visibility === "private"} onChange={() => setDraft({ ...draft, visibility: "private" })} /><span><strong>Privat</strong><small>Kun synlig for personer som blir tildelt kurset.</small></span></label>
        <label className={draft.visibility === "groups" ? "active" : ""}><input type="radio" name="visibility" checked={draft.visibility === "groups"} onChange={() => setDraft({ ...draft, visibility: "groups" })} /><span><strong>Legg til gruppe</strong><small>Del med valgte team, avdelinger eller kunder.</small></span></label>
      </div>
      {draft.visibility === "groups" && <div className="group-picker"><div><input value={groupName} onChange={event => setGroupName(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addGroup(); } }} placeholder="For eksempel: Haugesund-kontoret" /><button onClick={addGroup}><Plus size={16} /> Legg til gruppe</button></div><ul>{(draft.groupNames || []).map(group => <li key={group}><Check size={14} /> {group}<button aria-label={`Fjern ${group}`} onClick={() => setDraft(current => ({ ...current, groupNames: (current.groupNames || []).filter(item => item !== group) }))}><X size={14} /></button></li>)}</ul></div>}
    </section>

    <div className="builder-workspace">
      <aside className="builder-outline">
        <div className="builder-panel-title"><div><Layers3 size={18} /><strong>Kursinnhold</strong></div><button onClick={addModule}><Plus size={15} /> Modul</button></div>
        <p>Dra moduler og leksjoner til ønsket rekkefølge.</p>
        <div className="builder-modules">
          {draft.modules.map((module, moduleIndex) => <section key={module.id} draggable onDragStart={() => setDraggedModule(module.id)} onDragOver={event => event.preventDefault()} onDrop={() => moveModule(module.id)}>
            <header><GripVertical size={17} /><span>Modul {moduleIndex + 1}</span><input value={module.title} onChange={event => setDraft(current => ({ ...current, modules: current.modules.map(item => item.id === module.id ? { ...item, title: event.target.value } : item) }))} /></header>
            <div>
              {module.lessons.map((lesson, lessonIndex) => <button key={lesson.id} draggable onDragStart={event => { event.stopPropagation(); setDraggedLesson({ moduleId: module.id, lessonId: lesson.id }); }} onDragOver={event => event.preventDefault()} onDrop={event => { event.stopPropagation(); moveLesson(module.id, lesson.id); }} className={selected?.lessonId === lesson.id ? "selected" : ""} onClick={() => setSelected({ moduleId: module.id, lessonId: lesson.id })}>
                <GripVertical size={14} /><span>{lessonIndex + 1}</span><strong>{lesson.title || "Uten tittel"}</strong><small>{lesson.duration}</small>
              </button>)}
            </div>
            <button className="builder-add-lesson" onClick={() => addLesson(module.id)}><Plus size={14} /> Ny leksjon</button>
          </section>)}
        </div>
      </aside>

      <section className="builder-editor">
        {selectedLesson && selected ? <>
          <div className="builder-panel-title"><div><FilePlus2 size={18} /><strong>Rediger leksjon</strong></div><button className="danger" onClick={() => deleteLesson(selected.moduleId, selected.lessonId)}><Trash2 size={15} /> Slett</button></div>
          <label>Leksjonstittel<input value={selectedLesson.title} onChange={event => updateLesson({ title: event.target.value })} /></label>
          <label>Varighet<input value={selectedLesson.duration} onChange={event => updateLesson({ duration: event.target.value })} placeholder="5 min" /></label>
          <label>Innhold<textarea rows={13} value={selectedLesson.content} onChange={event => updateLesson({ content: event.target.value })} placeholder="Skriv forklaring, oppgave eller manus. Markdown støttes i neste publiseringslag." /></label>
          <label className="builder-resource"><Upload size={18} /><span>Last opp video, PDF, bilde eller arbeidsark</span><input type="file" multiple accept="video/*,image/*,.pdf,.doc,.docx,.ppt,.pptx" onChange={event => addResources(event.target.files)} /></label>
          {selectedLesson.resources.length > 0 && <ul className="builder-resource-list">{selectedLesson.resources.map((resource, index) => <li key={`${resource}-${index}`}><Check size={14} /> {resource}<button onClick={() => updateLesson({ resources: selectedLesson.resources.filter((_, itemIndex) => itemIndex !== index) })}><Trash2 size={13} /></button></li>)}</ul>}
        </> : <div className="builder-empty"><BookOpen size={35} /><h2>Velg en leksjon</h2><p>Velg en leksjon til venstre eller opprett en ny.</p></div>}
      </section>

      <aside className="builder-preview">
        <div className="builder-panel-title"><div><Eye size={18} /><strong>Forhåndsvisning</strong></div></div>
        {draft.cover && <img className="builder-preview-cover" src={draft.cover} alt="" />}
        <span>{draft.level} · {draft.visibility === "all" ? "Alle" : draft.visibility === "private" ? "Privat" : `${(draft.groupNames || []).length} grupper`}</span><h2>{draft.title}</h2><p>{draft.description}</p>
        <div className="builder-preview-progress"><i /><span>0% fullført</span></div>
        {draft.modules.map((module, index) => <details key={module.id} open={index === 0}><summary>{module.title}<ChevronDown size={15} /></summary>{module.lessons.map(lesson => <div key={lesson.id}><BookOpen size={14} /><span>{lesson.title}</span><small>{lesson.duration}</small></div>)}</details>)}
        <button className="builder-publish" onClick={() => persist({ ...draft, status: draft.status === "published" ? "draft" : "published" }, false)}>
          {draft.status === "published" ? <><ChevronUp size={16} /> Sett tilbake til utkast</> : <><Check size={16} /> Merk klar for publisering</>}
        </button>
        {error && <p className="builder-message">{error}</p>}
      </aside>
    </div>
  </main>;
}
