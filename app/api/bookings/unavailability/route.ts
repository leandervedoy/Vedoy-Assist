import { z } from "zod";
import { databaseConfigured } from "@/lib/db";
import { listStaffUnavailability, setStaffUnavailable } from "@/lib/bookingRepository";

const updateSchema = z.object({
  staffMemberId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  unavailable: z.boolean(),
});

function isAdmin(request: Request) {
  const token = request.headers.get("x-vedoy-admin-token");
  return Boolean(process.env.ADMIN_API_TOKEN && token === process.env.ADMIN_API_TOKEN);
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  return Response.json({ unavailability: await listStaffUnavailability() });
}

export async function PUT(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const input = updateSchema.parse(await request.json());
    await setStaffUnavailable(input.staffMemberId, input.date, input.unavailable);
    return Response.json({ ok: true, unavailability: await listStaffUnavailability() });
  } catch (error) {
    console.error("Staff availability update failed", error);
    return Response.json({ error: "Kunne ikke oppdatere tilgjengeligheten." }, { status: 400 });
  }
}
