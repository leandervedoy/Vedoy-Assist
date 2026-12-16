import { z } from "zod";
import { createStaffMember, listStaffMembers, updateStaffMember } from "@/lib/bookingRepository";
import { databaseConfigured } from "@/lib/db";

const memberSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  role: z.string().trim().min(2).max(80),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
const updateSchema = memberSchema.extend({ id: z.string().uuid(), active: z.boolean() });

function isAdmin(request: Request) {
  const token = request.headers.get("x-vedoy-admin-token");
  return Boolean(process.env.ADMIN_API_TOKEN && token === process.env.ADMIN_API_TOKEN);
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  return Response.json({ staff: await listStaffMembers() });
}

export async function POST(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const input = memberSchema.parse(await request.json());
    return Response.json({ member: await createStaffMember(input.name, input.email, input.role, input.color) });
  } catch (error) {
    console.error("Staff creation failed", error);
    return Response.json({ error: "Kunne ikke legge til den ansatte. Kontroller at e-posten ikke allerede brukes." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const input = updateSchema.parse(await request.json());
    const member = await updateStaffMember(input.id, input.name, input.email, input.role, input.color, input.active);
    if (!member) return Response.json({ error: "Den ansatte finnes ikke." }, { status: 404 });
    return Response.json({ member });
  } catch (error) {
    console.error("Staff update failed", error);
    return Response.json({ error: "Kunne ikke oppdatere den ansatte." }, { status: 400 });
  }
}
