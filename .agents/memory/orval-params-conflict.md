---
name: Orval TS2308 path+query params conflict
description: Endpoints with BOTH path params AND query params generate duplicate Params types, causing TS2308.
---

## Rule
Do NOT add query params to OpenAPI endpoints that already have path params. Orval generates a `*Params` type in both `api.ts` and the `types/` directory, then re-exports both from `index.ts`, causing TS2308 "duplicate export" errors after codegen.

**Fix:** Remove the query param from the spec and filter on the client side instead.

## Why
Orval's code generation path for endpoints with only path params vs. path+query params differs. The combined params type ends up in two output files.

## How to apply
When adding new endpoints to `lib/api-spec/openapi.yaml`:
- If endpoint has path params → query params are fine ONLY if there are NO path params, OR strip query params and filter client-side.
- After any schema change, run `pnpm --filter @workspace/api-spec run codegen` and check for TS2308 errors.
