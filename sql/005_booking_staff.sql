-- Staff directory and booking assignment for the Vedøy admin calendar.
-- Run once after 003_human_help_bookings.sql.
create table if not exists staff_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null default 'Teknologihjelper',
  color text not null default '#5f8f5c' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table human_help_bookings
  add column if not exists staff_member_id uuid references staff_members(id) on delete set null;

create index if not exists human_help_bookings_staff_time_idx
  on human_help_bookings (staff_member_id, appointment_at);

alter table staff_members enable row level security;
