# Fitstead

**Train with structure. Progress with purpose.**

Fitstead is a web-first fitness platform for people who want a clear, adaptable way to plan training, complete workouts, and understand their progress across home and gym environments.

## Product direction

Fitstead expands beyond one-off workout generation into an ongoing training workspace: personal training context, structured programmes, an exercise library, workout logging, progress history, and a contextual training assistant.

## Repository status

This is the independent Fitstead codebase. The original Repwise repository remains separate and unchanged. The current commit establishes the product shell, initial visual system, starter exercise catalogue, PWA manifest, product/architecture notes, and the first Supabase schema and seed migrations. The application is not yet a complete MVP: authentication, persisted user workflows, workout execution, programme generation and progress analytics remain on the roadmap.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS 4
- React Router
- Supabase Auth and PostgreSQL with row-level security
- Zod for future boundary validation
- Replaceable AI provider interface, initially deterministic mock behaviour
- Vitest; end-to-end coverage to be added

## Local development

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and anon key after creating the project and applying the migrations.
5. Run `npm run dev`.

Apply SQL files in `supabase/migrations` in filename order using the Supabase CLI or SQL editor. Never put a service-role key in a browser environment variable.

## Product principles

- Home and gym training are first-class use cases.
- The product is global, with metric and imperial unit support.
- Planned exercises and actual performance are stored separately.
- Historical workout records remain durable when plans change.
- AI-generated recommendations must use the exercise catalogue and respect the user's stated constraints.
- No live model API, payment processing, social network, or wearable integration is part of the initial MVP.
