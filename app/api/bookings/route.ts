import { z } from "zod";
import { bookingSchema, bookingStatuses, checkBookingRateLimit, createBookingReference, validateBookingDate } from "@/lib/bookings";
import { createHumanBooking, listHumanBookings, updateHumanBooking } from "@/lib/bookingRepository";
import { databaseConfigured } from "@/lib/db";

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(bookingStatuses),
  appointmentAt: z.string().datetime().nullable().optional(),
  adminNotes: z.string().max(1000).optional(),
});

function isAdmin(request: Request) {
  const token = request.headers.get("x-vedoy-admin-token");
  return Boolean(process.env.ADMIN_API_TOKEN && token === process.env.ADMIN_API_TOKEN);
}

function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[character] || character);
}

async function notifyHuman(reference: string, input: z.infer<typeof bookingSchema>) {
  if (!process.env.RESEND_API_KEY || !process.env.BOOKING_NOTIFY_EMAIL || !process.env.BOOKING_FROM_EMAIL) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.BOOKING_FROM_EMAIL,
      to: [process.env.BOOKING_NOTIFY_EMAIL],
      subject: `Ny bestilling ${reference}: ${input.name}`,
      html: `<h1>Ny bestilling ${escapeHtml(reference)}</h1><p><b>Hjelpetype:</b> ${escapeHtml(input.service)}</p><p><b>Ønsket dato:</b> ${escapeHtml(input.preferredDate)} (${escapeHtml(input.timeWindow)})</p><p><b>Kunde:</b> ${escapeHtml(input.name)} – ${escapeHtml(input.phone)} – ${escapeHtml(input.email)}</p><p><b>Problem:</b><br>${escapeHtml(input.problem).replaceAll("\n", "<br>")}</p>`,
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
  return true;
}

export async function POST(request: Request) {
  if (!checkBookingRateLimit(clientKey(request))) {
    return Response.json({ error: "For mange bestillingsforsøk. Vent litt og prøv igjen." }, { status: 429 });
  }
  try {
    const input = bookingSchema.parse(await request.json());
    if (!validateBookingDate(input.preferredDate)) {
      return Response.json({ error: "Velg en dato fra i dag og inntil seks måneder frem." }, { status: 400 });
    }
    const reference = createBookingReference();
    let saved = false;
    if (databaseConfigured()) {
      await createHumanBooking(reference, input);
      saved = true;
    }
    let notified = false;
    try {
      notified = await notifyHuman(reference, input);
    } catch (error) {
      console.error("Booking notification failed", error);
    }
    if (!saved && !notified) {
      return Response.json({ error: "Bestillingstjenesten er ikke ferdig konfigurert. Kontakt Vedøy direkte." }, { status: 503 });
    }
    return Response.json({ ok: true, reference });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Kontroller kontaktinformasjon, dato og problembeskrivelse." }, { status: 400 });
    }
    console.error("Booking creation failed", error);
    return Response.json({ error: "Vi kunne ikke lagre bestillingen akkurat nå. Prøv igjen senere." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  return Response.json({ bookings: await listHumanBookings() });
}

export async function PATCH(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const input = updateSchema.parse(await request.json());
    const booking = await updateHumanBooking(input.id, input.status, input.appointmentAt, input.adminNotes);
    if (!booking) return Response.json({ error: "Bestillingen finnes ikke." }, { status: 404 });
    return Response.json({ booking });
  } catch {
    return Response.json({ error: "Ugyldig oppdatering." }, { status: 400 });
  }
}
