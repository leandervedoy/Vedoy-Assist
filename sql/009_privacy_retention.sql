-- Run in the primary Supabase database after 002_vedi_billing.sql and 008_question_offer.sql.
-- Daily usage and one-day offer decisions are needed only briefly to enforce limits.
-- This intentionally leaves credits, transactions, subscriptions and bookings untouched.
create extension if not exists pg_cron with schema extensions;

create or replace function public.purge_expired_vedi_daily_data()
returns void
language plpgsql
set search_path = public
as $$
begin
  delete from public.vedi_chat_usage where usage_date < current_date - 31;
  delete from public.vedi_question_offers where offer_date < current_date - 31;
end;
$$;

select cron.schedule(
  'vedoy-assist-daily-data-retention',
  '15 3 * * *',
  $$select public.purge_expired_vedi_daily_data();$$
);
