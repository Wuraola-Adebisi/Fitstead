# Fitstead

**Train with structure. Progress with purpose.**

Fitstead is a global, web-first fitness workspace for planning training, building programmes, completing workouts, logging performance, and understanding progress across home and gym environments.

## Product scope

- Public marketing site with product-specific metadata and legal pages.
- Supabase email/password authentication, session handling, and first-run fitness onboarding.
- Editable fitness profile and onboarding baseline.
- Exercise catalogue with search, location filters, and exercise detail views.
- Workout builder, scheduling, execution, set logging, and workout history.
- Four-week programme scaffolding and training schedule.
- Progress summaries based on completed sessions.
- Contextual deterministic mock training assistant behind a replaceable provider interface (no live model calls).
- Responsive layouts and PWA manifest.

## Stack

React 19, TypeScript, Vite, React Router, Tailwind CSS 4, Supabase Auth/PostgreSQL/RLS, Lucide icons, and Vitest.

## Setup

1. Use Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The legacy `VITE_SUPABASE_ANON_KEY` is also accepted.
5. Apply every SQL migration in `supabase/migrations` in filename order.
6. Enable email/password sign-in in Supabase Auth and configure the site's allowed redirect URLs.
7. Run `npm run dev`.

Never expose a Supabase service-role or secret key in browser environment variables.

## Stock photography

The public site uses remote Pexels image assets. Pexels permits commercial website use under its license; do not imply that any depicted person endorses Fitstead. See https://www.pexels.com/license. If the product's permanent domain changes, update the canonical and Open Graph URLs in `index.html`.

## Important implementation notes

- The public marketing pages work without Supabase credentials. Account creation and the authenticated workspace require a configured Supabase project.
- The five database migrations are applied to the Fitstead Free project in the London region. The database has 13 public tables, row-level security enabled on all 13, and 12 seeded exercises. End-to-end signup, email delivery, password recovery, and browser-based account workflows still need a deployed app origin and a real user test.
- The training assistant is a deterministic mock provider, not a live AI integration.
- Programme creation currently creates a four-week programme with a weekly day structure. Assigning generated workout templates to individual programme days remains a follow-on workflow.
- Progress metrics are derived from saved workout records; there are no wearable integrations or external health-data imports.
- The original Repwise repository remains independent and unchanged.
