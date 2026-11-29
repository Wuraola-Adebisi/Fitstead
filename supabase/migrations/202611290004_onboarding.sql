alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false;

revoke all on function public.handle_new_user() from public, anon, authenticated;
