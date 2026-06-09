---
name: Zod schema naming from codegen
description: How Orval names generated Zod schemas — full endpoint names, not model names
---

Orval generates Zod schemas named after the full operation context, not bare model names.

Example: for a `GET /characters/:id` endpoint that returns a character object, the schema is `GetCharacterResponse`, not `Character`. For episodes: `GetEpisodeResponse`, not `Episode`.

**Why:** Orval maps each response schema uniquely per endpoint to avoid conflicts. The generated file is at `lib/api-zod/src/generated/api.ts` — always grep exports there to confirm the exact name before importing.

**How to apply:** When writing server route handlers that need to validate/parse response shapes, grep the generated file first: `grep "^export const" lib/api-zod/src/generated/api.ts`.
