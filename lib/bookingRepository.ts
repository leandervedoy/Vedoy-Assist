import "server-only";
import { db } from "@/lib/db";
import type { BookingInput, BookingStatus } from "@/lib/bookings";

export type HumanBooking = {
  id: string;
  reference: string;
  service: BookingInput["service"];
  name: string;
  email: string;
  phone: string;
  preferred_date: string;
  time_window: BookingInput["timeWindow"];
  address: string | null;
  meeting_place: string | null;
  problem: string;
  locale: "nb" | "en";
  status: BookingStatus;
  appointment_at: string | null;
  admin_notes: string | null;
  created_at: string;
};

export async function createHumanBooking(reference: string, input: BookingInput) {
  const sql = db();
  const [booking] = await sql<HumanBooking[]>`
    insert into human_help_bookings (
      reference, service, name, email, phone, preferred_date, time_window,
      address, meeting_place, problem, locale, consent_at
    ) values (
      ${reference}, ${input.service}, ${input.name}, ${input.email}, ${input.phone},
      ${input.preferredDate}, ${input.timeWindow}, ${input.address || null},
      ${input.meetingPlace || null}, ${input.problem}, ${input.locale}, now()
    )
    returning *
  `;
  return booking;
}

export async function listHumanBookings(limit = 100) {
  return db()<HumanBooking[]>`
    select * from human_help_bookings
    order by
      case status when 'requested' then 0 when 'confirmed' then 1 else 2 end,
      preferred_date asc,
      created_at desc
    limit ${limit}
  `;
}

export async function updateHumanBooking(id: string, status: BookingStatus, appointmentAt?: string | null, adminNotes?: string) {
  const [booking] = await db()<HumanBooking[]>`
    update human_help_bookings
    set status = ${status},
        appointment_at = ${appointmentAt || null},
        admin_notes = ${adminNotes?.trim() || null},
        updated_at = now()
    where id = ${id}
    returning *
  `;
  return booking;
}
