import { describe, expect, it } from "vitest";
import { isCourseDraft } from "@/lib/courseBuilder";

describe("course builder data", () => {
  it("accepts an expandable course draft", () => {
    expect(isCourseDraft({
      id: "course-1",
      title: "PC-kurs",
      description: "Grunnkurs",
      level: "Nybegynner",
      status: "draft",
      visibility: "groups",
      groupNames: ["Support"],
      updatedAt: "2026-07-30T00:00:00.000Z",
      modules: [{ id: "module-1", title: "Start", lessons: [] }],
    })).toBe(true);
  });

  it("rejects malformed uploaded course data", () => {
    expect(isCourseDraft({ id: "course-1", title: "Mangler moduler" })).toBe(false);
  });
});
