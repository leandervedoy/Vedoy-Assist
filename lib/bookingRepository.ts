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
  staff_member_id: string | null;
  staff_name?: string | null;
  staff_color?: string | null;
  created_at: string;
};

export type StaffMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  color: string;
  active: boolean;
  created_at: string;
};

export type StaffUnavailability = {
  id: string;
  staff_member_id: string;
  unavailable_date: string;
  note: string | null;
  staff_name?: string;
  staff_color?: string;
};

export async function createHumanBooking(reference: string, input: BookingInput) {
  const sql = db();
  const [booking] = await sql<HumanBooking[]>`
    insert into human_help_bookings (
      reference, service, name, email, phone, preferred_date, time_window,
      address, meeting_place, problem, locale, staff_member_id, consent_at
    ) values (
      ${reference}, ${input.service}, ${input.name}, ${input.email}, ${input.phone},
      ${input.preferredDate}, ${input.timeWindow}, ${input.service === "home" ? input.address : null},
      ${input.service === "public" ? input.meetingPlace ?? null : null}, ${input.problem}, ${input.locale}, ${input.staffMemberId || null}, now()
    )
    returning *
  `;
  return booking;
}

export async function listHumanBookings(limit = 100) {
  return db()<HumanBooking[]>`
    select b.*, s.name as staff_name, s.color as staff_color
    from human_help_bookings b
    left join staff_members s on s.id = b.staff_member_id
    order by
      case b.status when 'requested' then 0 when 'proposed' then 1 when 'confirmed' then 2 else 3 end,
      b.preferred_date asc,
      b.created_at desc
    limit ${limit}
  `;
}

export async function updateHumanBooking(id: string, status: BookingStatus, appointmentAt?: string | null, adminNotes?: string, staffMemberId?: string | null) {
  const [booking] = await db()<HumanBooking[]>`
    with updated as (
      update human_help_bookings
      set status = ${status},
          appointment_at = ${appointmentAt || null},
          admin_notes = ${adminNotes?.trim() || null},
          staff_member_id = ${staffMemberId || null},
          updated_at = now()
      where id = ${id}
      returning *
    )
    select updated.*, s.name as staff_name, s.color as staff_color
    from updated
    left join staff_members s on s.id = updated.staff_member_id
  `;
  return booking;
}

export async function listStaffMembers() {
  return db()<StaffMember[]>`select * from staff_members order by active desc, name asc`;
}

export async function createStaffMember(name: string, email: string, role: string, color: string) {
  const [member] = await db()<StaffMember[]>`
    insert into staff_members (name, email, role, color)
    values (${name}, ${email}, ${role}, ${color})
    returning *
  `;
  return member;
}

export async function updateStaffMember(id: string, name: string, email: string, role: string, color: string, active: boolean) {
  const [member] = await db()<StaffMember[]>`
    update staff_members
    set name = ${name}, email = ${email}, role = ${role}, color = ${color}, active = ${active}, updated_at = now()
    where id = ${id}
    returning *
  `;
  return member;
}

export async function listAvailableStaff(date: string) {
  return db()<StaffMember[]>`
    select s.*
    from staff_members s
    where s.active = true
      and not exists (
        select 1 from staff_unavailability u
        where u.staff_member_id = s.id and u.unavailable_date = ${date}
      )
      and not exists (
        select 1 from human_help_bookings b
        where b.staff_member_id = s.id
          and b.status in ('requested', 'proposed', 'confirmed')
          and (
            (b.appointment_at is not null and (b.appointment_at at time zone 'Europe/Oslo')::date = ${date})
            or (b.appointment_at is null and b.preferred_date = ${date})
          )
      )
    order by s.name asc
  `;
}

export async function isStaffAvailable(staffMemberId: string, date: string, excludeBookingId?: string) {
  const [row] = await db()<Array<{ available: boolean }>>`
    select exists (
      select 1 from staff_members s
      where s.id = ${staffMemberId}
        and s.active = true
        and not exists (
          select 1 from staff_unavailability u
          where u.staff_member_id = s.id and u.unavailable_date = ${date}
        )
        and not exists (
          select 1 from human_help_bookings b
          where b.staff_member_id = s.id
            and b.status in ('requested', 'proposed', 'confirmed')
            and (${excludeBookingId || null}::uuid is null or b.id <> ${excludeBookingId || null}::uuid)
            and (
              (b.appointment_at is not null and (b.appointment_at at time zone 'Europe/Oslo')::date = ${date})
              or (b.appointment_at is null and b.preferred_date = ${date})
            )
        )
    ) as available
  `;
  return Boolean(row?.available);
}

export async function findHumanBooking(id: string) {
  const [booking] = await db()<HumanBooking[]>`
    select * from human_help_bookings where id = ${id}
  `;
  return booking;
}

export async function listStaffUnavailability() {
  return db()<StaffUnavailability[]>`
    select u.*, s.name as staff_name, s.color as staff_color
    from staff_unavailability u
    join staff_members s on s.id = u.staff_member_id
    order by u.unavailable_date asc, s.name asc
  `;
}

export async function setStaffUnavailable(staffMemberId: string, date: string, unavailable: boolean) {
  if (!unavailable) {
    await db()`delete from staff_unavailability where staff_member_id = ${staffMemberId} and unavailable_date = ${date}`;
    return null;
  }
  const [entry] = await db()<StaffUnavailability[]>`
    insert into staff_unavailability (staff_member_id, unavailable_date)
    values (${staffMemberId}, ${date})
    on conflict (staff_member_id, unavailable_date) do update set unavailable_date = excluded.unavailable_date
    returning *
  `;
  return entry;
}
