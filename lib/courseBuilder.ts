export type BuilderLesson = {
  id: string;
  title: string;
  duration: string;
  content: string;
  resources: string[];
};

export type BuilderModule = {
  id: string;
  title: string;
  lessons: BuilderLesson[];
};

export type CourseDraft = {
  id: string;
  title: string;
  description: string;
  level: string;
  status: "draft" | "published";
  visibility: "all" | "private" | "groups";
  groupNames: string[];
  cover?: string;
  updatedAt: string;
  modules: BuilderModule[];
};

export const COURSE_DRAFTS_KEY = "vedoy-course-builder-v1";

export function newLesson(title = "Ny leksjon"): BuilderLesson {
  return { id: crypto.randomUUID(), title, duration: "5 min", content: "", resources: [] };
}

export function newModule(title = "Ny modul"): BuilderModule {
  return { id: crypto.randomUUID(), title, lessons: [newLesson()] };
}

export function newCourseDraft(): CourseDraft {
  return {
    id: crypto.randomUUID(),
    title: "Nytt Vedøy-kurs",
    description: "Skriv en kort beskrivelse av hva deltakeren skal lære.",
    level: "Nybegynner",
    status: "draft",
    visibility: "all",
    groupNames: [],
    updatedAt: new Date().toISOString(),
    modules: [newModule("Kom i gang")],
  };
}

export function isCourseDraft(value: unknown): value is CourseDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as CourseDraft;
  return typeof draft.id === "string" && typeof draft.title === "string" && Array.isArray(draft.modules);
}
