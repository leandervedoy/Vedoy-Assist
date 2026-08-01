-- Add the "proposal sent" state used by the booking admin.
-- Safe to run once after 003_human_help_bookings.sql.
alter table human_help_bookings
  drop constraint if exists human_help_bookings_status_check;

alter table human_help_bookings
  add constraint human_help_bookings_status_check
  check (status in ('requested', 'proposed', 'confirmed', 'completed', 'cancelled'));
