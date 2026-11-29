-- Add scheduling and workout-detail support for Fitstead's first full product pass.
alter table public.workouts
  add column if not exists planned_date date;

create index if not exists workouts_user_planned_date_idx
  on public.workouts(user_id, planned_date);

-- Keep the exercise catalogue readable to signed-in accounts only.
-- Existing RLS policies continue to protect all user-owned records.
