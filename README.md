# Fitstead

**Train with structure. Progress with purpose.**

Fitstead is a web-first fitness platform for people who want a clear, adaptable way to plan training, complete workouts, and understand their progress across home and gym environments.

## Product direction

Fitstead expands beyond one-off workout generation into an ongoing training workspace: personal training context, structured programmes, an exercise library, workout logging, progress history, and a contextual training assistant.

## Current build status

This repository is the independent Fitstead codebase. The original Repwise repository remains separate and unchanged. Product implementation is being built in deliberate increments; features are not considered complete until connected to persisted data and verified end to end.

## Planned stack

- React, TypeScript, Vite
- Tailwind CSS
- React Router
- Supabase Auth and PostgreSQL with row-level security
- Zod for input and output validation
- Replaceable AI provider interface, initially backed by deterministic mock behaviour
- Vitest and Playwright for automated testing
- Progressive Web App support

## Product principles

- Home and gym training are first-class use cases.
- The product is global, with metric and imperial unit support.
- Planned exercises and actual performance are stored separately.
- Training history remains durable when plans change.
- AI-generated recommendations must use the exercise catalogue and respect the user's stated constraints.
- No live model API, payment processing, social feed, or wearable integration is part of the initial MVP.

## Development

Environment setup and implementation instructions will be documented as the application foundation is added. Never commit Supabase secrets or private environment files.
