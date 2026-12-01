import { z } from "zod";
import { databaseConfigured } from "@/lib/db";
import { listAvailableStaff } from "@/lib/bookingRepository";
import { validateBookingDate } from "@/lib/bookings";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

function daysInMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return Array.from({ length: new Date(year, monthNumber, 0).getDate() }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`);
}

export async function GET(request: Request) {
  try {
    return await getAvailability(request);
  } catch {
    return Response.json({ error: "Kunne ikke laste kalenderen." }, { status: 503 });
  }
}

async function getAvailability(request: Request) {
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  const url = new URL(request.url);
  const month = url.searchParams.get("month") || "";
  if (month) {
    if (!monthSchema.safeParse(month).success) return Response.json({ error: "Ugyldig måned." }, { status: 400 });
    const dates = daysInMonth(month).filter(date => validateBookingDate(date));
    const entries = await Promise.all(dates.map(async date => [date, await listAvailableStaff(date)] as const));
    return Response.json({ availability: Object.fromEntries(entries.map(([date, staff]) => [date, staff.map(({ id, name, role, color }) => ({ id, name, role, color }))])) });
  }
  const date = url.searchParams.get("date") || "";
  if (!dateSchema.safeParse(date).success || !validateBookingDate(date)) {
    return Response.json({ error: "Ugyldig dato." }, { status: 400 });
  }
  const staff = await listAvailableStaff(date);
  return Response.json({ staff: staff.map(({ id, name, role, color }) => ({ id, name, role, color })) });
}
