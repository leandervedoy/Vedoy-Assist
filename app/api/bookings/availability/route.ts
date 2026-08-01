import { z } from "zod";
import { databaseConfigured } from "@/lib/db";
import { listAvailableStaff } from "@/lib/bookingRepository";
import { validateBookingDate } from "@/lib/bookings";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export async function GET(request: Request) {
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  const date = new URL(request.url).searchParams.get("date") || "";
  if (!dateSchema.safeParse(date).success || !validateBookingDate(date)) {
    return Response.json({ error: "Ugyldig dato." }, { status: 400 });
  }
  const staff = await listAvailableStaff(date);
  return Response.json({ staff: staff.map(({ id, name, role, color }) => ({ id, name, role, color })) });
}
