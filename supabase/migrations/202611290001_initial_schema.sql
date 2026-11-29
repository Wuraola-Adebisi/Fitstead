create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fitness_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  goal text not null default 'build-consistency' check (goal in ('build-muscle','get-stronger','improve-fitness','lose-fat','build-consistency')),
  location text not null default 'both' check (location in ('gym','home','both')),
  experience text not null default 'beginner' check (experience in ('beginner','intermediate','advanced')),
  days_per_week smallint not null default 3 check (days_per_week between 1 and 7),
  session_minutes smallint not null default 45 check (session_minutes between 10 and 180),
  equipment text[] not null default '{}',
  unit_system text not null default 'metric' check (unit_system in ('metric','imperial')),
  updated_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id text primary key,
  name text not null,
  muscle_group text not null,
  equipment text not null,
  locations text[] not null default '{gym,home}',
  level text not null check (level in ('beginner','intermediate','advanced')),
  description text not null,
  instructions text[] not null default '{}',
  is_seeded boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.training_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  goal text,
  duration_weeks smallint not null default 4 check (duration_weeks between 1 and 52),
  status text not null default 'draft' check (status in ('draft','active','completed','archived')),
  starts_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plan_weeks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.training_plans(id) on delete cascade,
  week_number smallint not null check (week_number > 0),
  unique(plan_id, week_number)
);

create table if not exists public.plan_days (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.plan_weeks(id) on delete cascade,
  day_number smallint not null check (day_number between 1 and 7),
  title text not null,
  focus text,
  unique(week_id, day_number)
);

create table if not exists public.planned_exercises (
  id uuid primary key default gen_random_uuid(),
  plan_day_id uuid not null references public.plan_days(id) on delete cascade,
  exercise_id text not null references public.exercises(id),
  position smallint not null check (position > 0),
  sets smallint not null check (sets between 1 and 20),
  rep_min smallint check (rep_min between 1 and 100),
  rep_max smallint check (rep_max between 1 and 100),
  rest_seconds smallint not null default 90 check (rest_seconds between 0 and 900),
  notes text,
  unique(plan_day_id, position),
  check (rep_min is null or rep_max is null or rep_max >= rep_min)
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_day_id uuid references public.plan_days(id) on delete set null,
  title text not null,
  status text not null default 'planned' check (status in ('planned','in-progress','completed','skipped')),
  started_at timestamptz,
  completed_at timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_id text references public.exercises(id) on delete set null,
  exercise_name_snapshot text not null,
  muscle_group_snapshot text,
  position smallint not null check (position > 0),
  prescribed_sets smallint,
  prescribed_reps text,
  unique(workout_id, position)
);

create table if not exists public.exercise_sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises(id) on delete cascade,
  set_number smallint not null check (set_number > 0),
  reps smallint check (reps is null or reps >= 0),
  weight_kg numeric(8,2) check (weight_kg is null or weight_kg >= 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  distance_m numeric(10,2) check (distance_m is null or distance_m >= 0),
  completed boolean not null default false,
  unique(workout_exercise_id, set_number)
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Training conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  provider text not null default 'mock',
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  notifications_enabled boolean not null default true,
  unit_system text not null default 'metric' check (unit_system in ('metric','imperial')),
  timezone text not null default 'UTC',
  updated_at timestamptz not null default now()
);

create index if not exists training_plans_user_status_idx on public.training_plans(user_id, status);
create index if not exists workouts_user_completed_idx on public.workouts(user_id, completed_at desc);
create index if not exists plan_weeks_plan_idx on public.plan_weeks(plan_id);
create index if not exists plan_days_week_idx on public.plan_days(week_id);
create index if not exists planned_exercises_day_idx on public.planned_exercises(plan_day_id);
create index if not exists workout_exercises_workout_idx on public.workout_exercises(workout_id);
create index if not exists ai_conversations_user_idx on public.ai_conversations(user_id, updated_at desc);
create index if not exists ai_messages_conversation_idx on public.ai_messages(conversation_id, created_at);

do $$
declare t text;
begin
  foreach t in array array['profiles','training_plans','ai_conversations'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
  drop trigger if exists set_updated_at on public.fitness_profiles;
  create trigger set_updated_at before update on public.fitness_profiles for each row execute function public.set_updated_at();
  drop trigger if exists set_updated_at on public.user_settings;
  create trigger set_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  insert into public.fitness_profiles (user_id) values (new.id);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.fitness_profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.training_plans enable row level security;
alter table public.plan_weeks enable row level security;
alter table public.plan_days enable row level security;
alter table public.planned_exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.exercise_sets enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.user_settings enable row level security;

create policy "Users manage their profile" on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Users manage their fitness profile" on public.fitness_profiles for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Authenticated users read exercise catalogue" on public.exercises for select to authenticated using (true);
create policy "Users manage their plans" on public.training_plans for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users manage plan weeks" on public.plan_weeks for all to authenticated using (exists (select 1 from public.training_plans p where p.id = plan_id and p.user_id = (select auth.uid()))) with check (exists (select 1 from public.training_plans p where p.id = plan_id and p.user_id = (select auth.uid())));
create policy "Users manage plan days" on public.plan_days for all to authenticated using (exists (select 1 from public.plan_weeks w join public.training_plans p on p.id = w.plan_id where w.id = week_id and p.user_id = (select auth.uid()))) with check (exists (select 1 from public.plan_weeks w join public.training_plans p on p.id = w.plan_id where w.id = week_id and p.user_id = (select auth.uid())));
create policy "Users manage planned exercises" on public.planned_exercises for all to authenticated using (exists (select 1 from public.plan_days d join public.plan_weeks w on w.id = d.week_id join public.training_plans p on p.id = w.plan_id where d.id = plan_day_id and p.user_id = (select auth.uid()))) with check (exists (select 1 from public.plan_days d join public.plan_weeks w on w.id = d.week_id join public.training_plans p on p.id = w.plan_id where d.id = plan_day_id and p.user_id = (select auth.uid())));
create policy "Users manage their workouts" on public.workouts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users manage workout exercises" on public.workout_exercises for all to authenticated using (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = (select auth.uid()))) with check (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = (select auth.uid())));
create policy "Users manage exercise sets" on public.exercise_sets for all to authenticated using (exists (select 1 from public.workout_exercises e join public.workouts w on w.id = e.workout_id where e.id = workout_exercise_id and w.user_id = (select auth.uid()))) with check (exists (select 1 from public.workout_exercises e join public.workouts w on w.id = e.workout_id where e.id = workout_exercise_id and w.user_id = (select auth.uid())));
create policy "Users manage their AI conversations" on public.ai_conversations for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users manage messages in their conversations" on public.ai_messages for all to authenticated using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid()))) with check (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "Users manage their settings" on public.user_settings for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
