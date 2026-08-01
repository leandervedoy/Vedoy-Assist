-- Days when an employee cannot accept bookings.
-- Run once after 005_booking_staff.sql.
create table if not exists staff_unavailability (
  id uuid primary key default gen_random_uuid(),
  staff_member_id uuid not null references staff_members(id) on delete cascade,
  unavailable_date date not null,
  note text,
  created_at timestamptz not null default now(),
  unique (staff_member_id, unavailable_date)
);

create index if not exists staff_unavailability_date_idx
  on staff_unavailability (unavailable_date, staff_member_id);

alter table staff_unavailability enable row level security;
