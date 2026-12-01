import { z } from "zod";
import { bookingSchema, bookingStatuses, checkBookingRateLimit, createBookingReference, validateBookingDate } from "@/lib/bookings";
import { createHumanBooking, findHumanBooking, isStaffAvailable, listHumanBookings, listStaffMembers, listStaffUnavailability, updateHumanBooking } from "@/lib/bookingRepository";
import { databaseConfigured } from "@/lib/db";

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(bookingStatuses),
  appointmentAt: z.string().datetime().nullable().optional(),
  adminNotes: z.string().max(1000).optional(),
  staffMemberId: z.string().uuid().nullable().optional(),
  sendProposal: z.boolean().optional().default(false),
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

async function notifyHuman(reference: string, input: z.infer<typeof bookingSchema>, saved: boolean) {
  if (!process.env.RESEND_API_KEY || !process.env.BOOKING_NOTIFY_EMAIL || !process.env.BOOKING_FROM_EMAIL) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.BOOKING_FROM_EMAIL,
      to: [process.env.BOOKING_NOTIFY_EMAIL],
      subject: `Ny forespørsel ${reference}`,
      html: saved
        ? `<h1>Ny forespørsel ${escapeHtml(reference)}</h1><p>Åpne bestillingsoversikten i Vedøy Assist for å lese forespørselen.</p>`
        : `<h1>Ny forespørsel ${escapeHtml(reference)}</h1><p><b>Hjelpetype:</b> ${escapeHtml(input.service)}</p><p><b>Ønsket dato:</b> ${escapeHtml(input.preferredDate)} (${escapeHtml(input.timeWindow)})</p><p><b>Kunde:</b> ${escapeHtml(input.name)} – ${escapeHtml(input.phone)} – ${escapeHtml(input.email)}</p><p><b>Problem:</b><br>${escapeHtml(input.problem).replaceAll("\n", "<br>")}</p>`,
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
  return true;
}

function appointmentText(value: string, locale: "nb" | "en") {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "nb-NO", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Oslo",
  }).format(new Date(value));
}

function osloDate(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Oslo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  const part = (type: string) => parts.find(item => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

async function sendTimeProposal(booking: Awaited<ReturnType<typeof updateHumanBooking>>) {
  if (!booking?.appointment_at || !process.env.RESEND_API_KEY || !process.env.BOOKING_FROM_EMAIL) return false;
  const norwegian = booking.locale !== "en";
  const when = appointmentText(booking.appointment_at, booking.locale);
  const subject = norwegian ? `Forslag til tidspunkt fra Vedøy · ${booking.reference}` : `Suggested appointment from Vedøy · ${booking.reference}`;
  const intro = norwegian ? `Hei ${escapeHtml(booking.name)}!` : `Hi ${escapeHtml(booking.name)}!`;
  const copy = norwegian
    ? `Vi foreslår <b>${escapeHtml(when)}</b> for teknologihjelpen din. Svar gjerne om tidspunktet passer. Du får omfang, totalpris og vilkår skriftlig før du eventuelt takker ja til en avtale.`
    : `We suggest <b>${escapeHtml(when)}</b> for your technology help. Please reply to let us know if the time suits you. We will send the scope, total price and terms in writing before you decide whether to accept an offer.`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.BOOKING_FROM_EMAIL,
      to: [booking.email],
      reply_to: process.env.BOOKING_REPLY_TO_EMAIL || process.env.BOOKING_NOTIFY_EMAIL,
      subject,
      html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#20251f"><h1 style="font-size:24px">${intro}</h1><p style="line-height:1.65">${copy}</p><p style="padding:14px;border-radius:10px;background:#eef5ec"><b>${escapeHtml(when)}</b><br>${escapeHtml(serviceNames[booking.service] || booking.service)} · ${escapeHtml(booking.reference)}</p><p style="line-height:1.65">${norwegian ? "Vennlig hilsen Vedøy Assist" : "Kind regards, Vedøy Assist"}</p></div>`,
    }),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}`);
  return true;
}

const serviceNames: Record<string, string> = { online: "Nett", phone: "Telefon", home: "Hjemmebesøk", public: "Kafé/bibliotek" };

export async function POST(request: Request) {
  if (!checkBookingRateLimit(clientKey(request))) {
    return Response.json({ error: "For mange bestillingsforsøk. Vent litt og prøv igjen." }, { status: 429 });
  }
  try {
    const input = bookingSchema.parse(await request.json());
    if (!validateBookingDate(input.preferredDate)) {
      return Response.json({ error: "Velg en dato fra i dag og inntil seks måneder frem." }, { status: 400 });
    }
    if (databaseConfigured() && input.staffMemberId && !await isStaffAvailable(input.staffMemberId, input.preferredDate)) {
      return Response.json({ error: "Den valgte ansatte er ikke tilgjengelig denne dagen. Velg en annen ansatt eller dato." }, { status: 409 });
    }
    const reference = createBookingReference();
    let saved = false;
    if (databaseConfigured()) {
      await createHumanBooking(reference, input);
      saved = true;
    }
    let notified = false;
    try {
      notified = await notifyHuman(reference, input, saved);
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
    console.error("Booking creation failed");
    return Response.json({ error: "Vi kunne ikke lagre bestillingen akkurat nå. Prøv igjen senere." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const [bookings, staff, unavailability] = await Promise.all([listHumanBookings(), listStaffMembers(), listStaffUnavailability()]);
    return Response.json({ bookings, staff, unavailability });
  } catch (error) {
    console.error("Booking admin load failed", error);
    return Response.json({ error: "Kunne ikke koble til databasen. Kontroller DATABASE_URL i Vercel og prøv igjen." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Ikke autorisert." }, { status: 401 });
  if (!databaseConfigured()) return Response.json({ error: "Databasen er ikke konfigurert." }, { status: 503 });
  try {
    const input = updateSchema.parse(await request.json());
    if (input.sendProposal && (!input.appointmentAt || input.status !== "proposed" || !input.staffMemberId)) {
      return Response.json({ error: "Velg et tidspunkt før du sender forslaget." }, { status: 400 });
    }
    const existing = await findHumanBooking(input.id);
    if (!existing) return Response.json({ error: "Bestillingen finnes ikke." }, { status: 404 });
    if (input.staffMemberId && ["requested", "proposed", "confirmed"].includes(input.status)) {
      const assignmentDate = input.appointmentAt ? osloDate(input.appointmentAt) : existing.preferred_date;
      if (!await isStaffAvailable(input.staffMemberId, assignmentDate, input.id)) {
        return Response.json({ error: "Den ansatte er ikke tilgjengelig denne dagen. Velg en annen ansatt eller flytt tidspunktet." }, { status: 409 });
      }
    }
    const booking = await updateHumanBooking(input.id, input.status, input.appointmentAt, input.adminNotes, input.staffMemberId);
    let proposalSent = false;
    if (input.sendProposal) {
      try {
        proposalSent = await sendTimeProposal(booking);
      } catch (error) {
        console.error("Booking proposal email failed", error);
      }
    }
    return Response.json({ booking, proposalSent, warning: input.sendProposal && !proposalSent ? "Tidspunktet ble lagret, men e-posten kunne ikke sendes. Kontroller Resend-oppsettet." : undefined });
  } catch {
    return Response.json({ error: "Ugyldig oppdatering." }, { status: 400 });
  }
}
