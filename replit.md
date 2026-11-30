# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Chat API configuration

The frontend development server proxies `/api` requests to `http://localhost:8081` by default. Set `API_SERVER_URL` in the frontend environment to use a different local API server. For a separately hosted API, set the public `VITE_API_BASE_URL` in the frontend environment.

Configure provider credentials only in the API server environment: `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` for OpenAI, and `GEMINI_API_KEY` for Gemini. Do not expose provider keys through `VITE_` variables.

The protected API also requires Clerk server credentials (`CLERK_SECRET_KEY` and `CLERK_PUBLISHABLE_KEY`) in the API server environment. Without the secret key, health checks remain available and protected endpoints return a configuration error; authentication is never bypassed.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
