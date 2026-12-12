# AI University Study Assistant

An academic workspace for organizing course materials, asking grounded study questions, and tracking progress.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/study-assistant` — React/Vite student experience and route-level UI.
- `artifacts/api-server` — Express API routes.
- `lib/api-spec/openapi.yaml` — source of truth for API contracts.
- `lib/db/src/schema` — Drizzle PostgreSQL schema.

## Architecture decisions

- The API contract is OpenAPI-first; generated React Query hooks and Zod schemas are used by the frontend and backend.
- The first slice uses the managed PostgreSQL database for course and material persistence; AI/RAG and identity are subsequent phases.
- The student interface is route-based and responsive, with the dashboard optimized for a fast daily study check-in.

## Product

The current slice includes a live dashboard, course CRUD, course material views, assistant suggestions, progress overview, settings, and styled auth entry screens. Planned phases add secure identity, uploads, document extraction, embeddings, RAG answers with sources, quizzes, flashcards, study plans, and admin analytics.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`.
- Use the shared proxy paths (`/api/...`) when checking API routes.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
