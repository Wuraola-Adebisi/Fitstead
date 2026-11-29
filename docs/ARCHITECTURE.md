# Architecture

React, TypeScript and Vite client with Supabase Auth and PostgreSQL. Keep domain logic out of page components and isolate AI behaviour behind provider interfaces.

## Planned feature modules
- Auth: session, sign-in, sign-up, password reset and route guards.
- Onboarding: fitness profile capture and validation.
- Exercises: catalogue, search, filters and detail.
- Workouts: builder, execution and actual set logging.
- Programmes: plans, weeks, days and planned prescriptions.
- Progress: history, volume, frequency and trends.
- Assistant: conversations and contextual recommendations.

## Core data model
profiles, fitness_profiles, fitness_goals, exercises, training_plans, plan_weeks, plan_days, planned_exercises, workouts, workout_exercises, exercise_sets, ai_conversations, ai_messages, ai_generations and user_settings.

## Modelling rules
- planned_exercises stores intended work; exercise_sets stores actual performance.
- Completed workouts retain snapshots so history survives plan or catalogue edits.
- Use timestamptz for events and store an IANA timezone preference.
- Keep canonical measurement values and convert at the UI boundary.
- Enable RLS on all user-owned tables. Every user-owned row has user_id.
- Never expose a Supabase service-role key in the browser.

## AI boundary
Define an AIProvider interface for workout generation, programme generation, substitutions and assistant replies. Initial provider is deterministic mock behaviour. Validate output against schemas and resolve exercises to catalogue IDs. No live model API is configured in the initial MVP.
