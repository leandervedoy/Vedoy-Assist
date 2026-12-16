import { z } from "zod";
import { databaseConfigured } from "@/lib/db";
import { setCourseAudience } from "@/lib/academyRepository";

const inputSchema = z.object({
  courseId: z.string().uuid(),
  visibility: z.enum(["all", "private", "groups"]),
  groupIds: z.array(z.string().uuid()).max(100).default([]),
});

export async function PUT(request: Request) {
  const token = request.headers.get("x-vedoy-admin-token");
  if (!process.env.ADMIN_API_TOKEN || token !== process.env.ADMIN_API_TOKEN) {
    return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  }
  if (!databaseConfigured()) return Response.json({ error: "Academy-databasen er ikke konfigurert ennå." }, { status: 503 });
  try {
    const input = inputSchema.parse(await request.json());
    await setCourseAudience(input.courseId, input.visibility, input.groupIds);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Ugyldig kurs- eller gruppeoppsett." }, { status: 400 });
  }
}
