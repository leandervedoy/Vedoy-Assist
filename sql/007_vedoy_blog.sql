-- Database-backed Vedøy blog. Run once in Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.vedoy_blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  cover_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  author_id uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists vedoy_blog_posts_public_idx on public.vedoy_blog_posts (status,published_at desc);
alter table public.vedoy_blog_posts enable row level security;
drop policy if exists "Anyone can read published Vedøy posts" on public.vedoy_blog_posts;
create policy "Anyone can read published Vedøy posts" on public.vedoy_blog_posts for select using (status='published');
