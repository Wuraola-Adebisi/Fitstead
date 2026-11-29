create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create index if not exists planned_exercises_exercise_idx
  on public.planned_exercises(exercise_id);

create index if not exists workout_exercises_exercise_idx
  on public.workout_exercises(exercise_id);

create index if not exists workouts_plan_day_idx
  on public.workouts(plan_day_id);
