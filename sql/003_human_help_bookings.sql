-- Human help bookings for Vedøy Assist.
-- Run once in Supabase SQL Editor. Requests are written by the server through DATABASE_URL.
create extension if not exists pgcrypto;

create table if not exists human_help_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  service text not null check (service in ('online', 'phone', 'home', 'public')),
  name text not null,
  email text not null,
  phone text not null,
  preferred_date date not null,
  time_window text not null check (time_window in ('morning', 'day', 'evening')),
  address text,
  meeting_place text check (meeting_place is null or meeting_place in ('library', 'cafe', 'decide_later')),
  problem text not null,
  locale text not null default 'nb' check (locale in ('nb', 'en')),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled')),
  appointment_at timestamptz,
  admin_notes text,
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists human_help_bookings_status_date_idx
  on human_help_bookings (status, preferred_date, created_at);

alter table human_help_bookings enable row level security;
