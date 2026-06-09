# HikayaCore

A children's educational narrative engine — AI-powered story generation with character registry, moral/theme selection, and episode library. Built as an Expo mobile app + Express API backend.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `OPENAI_API_KEY` — OpenAI key for episode generation

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080)
- Mobile: Expo SDK 54, Expo Router, React Native
- DB: PostgreSQL + Drizzle ORM (`lib/db`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)
- AI: OpenAI SDK direct (`gpt-4o`), streaming SSE episodes

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema.ts` — database schema (characters, episodes tables)
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas (run codegen to refresh)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/mobile/app/` — Expo Router screens (tabs + modals)
- `artifacts/mobile/components/` — shared UI components
- `artifacts/mobile/constants/colors.ts` — design tokens (purple theme)

## Architecture decisions

- OpenAI SDK used directly with `OPENAI_API_KEY` (not Replit AI integration proxy) — user's own key
- Episode generation uses streaming SSE; mobile reads with `expo/fetch` streaming reader
- Zod schemas come from codegen (`GetCharacterResponse`, `GetEpisodeResponse`, NOT `Character`/`Episode`)
- Starter characters auto-seeded on first server start (if DB is empty) via `app.ts` → `seed.ts`
- Model is `gpt-4o` (not `gpt-5.4` which doesn't exist)

## Product

- **Character Registry**: Create rich characters (name, species, personality, traits, backstory, tone, catchphrase, avatar emoji)
- **Episode Generation**: Pick a character + moral theme → GPT-4o streams a 600-900 word children's story script
- **Episode Library**: Browse, read, and delete generated episodes
- **16 moral themes** across 5 categories (Character, Relationships, Growth, Learning, World)
- **3 starter characters** seeded: Zara the Explorer (Snow Leopard), Professor Pip (Wise Owl), Milo the Brave (Dragon)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run codegen after changing `openapi.yaml`: `pnpm --filter @workspace/api-spec run codegen`
- Zod schemas are named with full endpoint context (e.g. `GetCharacterResponse` not `Character`)
- The `@workspace/integrations-openai-ai-server` lib requires integration env vars — use raw `openai` SDK instead
- `EXPO_PUBLIC_DOMAIN` env var is set by the mobile workflow; used in `setBaseUrl` and SSE fetch

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
