-- Vedøy Academy: PostgreSQL schema for organizations, groups, course visibility and scores.
-- Run this once in Supabase SQL Editor. Requires PostgreSQL 14+.
create extension if not exists pgcrypto;

create type academy_course_visibility as enum ('all', 'private', 'groups');
create type academy_course_status as enum ('draft', 'published', 'archived');
create type academy_enrollment_status as enum ('assigned', 'in_progress', 'completed', 'passed', 'failed');

create table academy_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table academy_users (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references academy_organizations(id) on delete cascade,
  auth_subject text unique,
  email text not null unique,
  display_name text,
  role text not null default 'learner' check (role in ('owner', 'admin', 'manager', 'learner')),
  created_at timestamptz not null default now()
);

create table academy_groups (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references academy_organizations(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table academy_group_members (
  group_id uuid not null references academy_groups(id) on delete cascade,
  user_id uuid not null references academy_users(id) on delete cascade,
  primary key (group_id, user_id)
);

create table academy_courses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references academy_organizations(id) on delete cascade,
  owner_id uuid references academy_users(id) on delete set null,
  slug text not null unique,
  title text not null,
  description text not null default '',
  level text not null default 'Nybegynner',
  status academy_course_status not null default 'draft',
  visibility academy_course_visibility not null default 'all',
  pass_score integer check (pass_score between 0 and 100),
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table academy_course_groups (
  course_id uuid not null references academy_courses(id) on delete cascade,
  group_id uuid not null references academy_groups(id) on delete cascade,
  primary key (course_id, group_id)
);

create table academy_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references academy_courses(id) on delete cascade,
  title text not null,
  position integer not null,
  unique (course_id, position)
);

create table academy_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references academy_modules(id) on delete cascade,
  title text not null,
  content text not null default '',
  duration_minutes integer,
  position integer not null,
  unique (module_id, position)
);

create table academy_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references academy_courses(id) on delete cascade,
  user_id uuid not null references academy_users(id) on delete cascade,
  assigned_by uuid references academy_users(id) on delete set null,
  status academy_enrollment_status not null default 'assigned',
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (course_id, user_id)
);

create table academy_lesson_progress (
  lesson_id uuid not null references academy_lessons(id) on delete cascade,
  user_id uuid not null references academy_users(id) on delete cascade,
  completed_at timestamptz,
  score numeric(5,2),
  primary key (lesson_id, user_id)
);

create table academy_course_results (
  course_id uuid not null references academy_courses(id) on delete cascade,
  user_id uuid not null references academy_users(id) on delete cascade,
  score numeric(5,2) check (score between 0 and 100),
  passed boolean,
  updated_at timestamptz not null default now(),
  primary key (course_id, user_id)
);

create index academy_courses_visibility_idx on academy_courses (visibility, status);
create index academy_enrollments_user_idx on academy_enrollments (user_id, status);
create index academy_lesson_progress_user_idx on academy_lesson_progress (user_id);
