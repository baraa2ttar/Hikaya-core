---
name: OpenAI direct vs integration proxy
description: When to use raw openai SDK vs @workspace/integrations-openai-ai-server
---

Use `import OpenAI from "openai"` with `new OpenAI({ apiKey: process.env["OPENAI_API_KEY"] })` in server routes.

**Why:** The `@workspace/integrations-openai-ai-server` lib reads `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` at startup and throws if they're absent. HikayaCore uses the user's own OPENAI_API_KEY secret, not a Replit integration proxy. Importing from the integrations lib will crash the server.

**How to apply:** Any route that calls OpenAI should import from `"openai"` directly. Remove `@workspace/integrations-openai-ai-server` from package.json dependencies when not using it. Use `gpt-4o` as the model (not invented model names like gpt-5.4).
