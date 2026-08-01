-- Shared identity and roles for all Vedøy projects using this Supabase project.
-- Run once in the Supabase SQL Editor. Supabase Auth owns auth.users.
create table if not exists public.vedoy_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member' check (role in ('member', 'staff', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.vedoy_profiles enable row level security;
create policy "Users can read their own Vedøy profile" on public.vedoy_profiles for select using (auth.uid() = id);
create policy "Users can update their own Vedøy profile" on public.vedoy_profiles for update using (auth.uid() = id);

create or replace function public.create_vedoy_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.vedoy_profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_vedoy_profile on auth.users;
create trigger on_auth_user_created_vedoy_profile after insert on auth.users
for each row execute procedure public.create_vedoy_profile();

-- Run this once after your first login to make yourself administrator:
-- update public.vedoy_profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';
