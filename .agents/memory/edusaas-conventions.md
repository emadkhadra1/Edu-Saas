---
name: EduSaaS conventions
description: Non-obvious conventions in the EduSaaS app that look like bugs but are intentional.
---

# Web mock-auth hardcodes ids

Web (`artifacts/edusaas`) has no teacher session lib — only `studentSession.ts` and
`parentSession.ts` in `src/lib/`. Teacher pages (TeacherDashboard, TeacherEarnings,
etc.) hardcode `const teacherId = "t1"`. Mobile (`artifacts/edusaas-mobile`) DOES have
a SessionContext and uses `session.userId`.

**Why:** the project uses an intentionally lightweight mock-auth model (see replit.md
architecture decisions). The web/mobile difference is not a parity bug — do NOT "fix"
the web hardcoding by wiring a session unless the user asks for real teacher auth.

# OpenAPI nullable fields must be honest

The simulated payments/earnings API returns `null` for some fields (`paidAt` on
pending payments; `centerId`/`centerName` when a teacher has no center). These MUST be
declared `nullable: true` in `lib/api-spec/openapi.yaml` and regenerated, otherwise the
generated zod/orval types claim non-null strings and strict consumers break.

**How to apply:** after marking a field nullable + running
`pnpm --filter @workspace/api-spec run codegen`, the type becomes `string | null` —
update consumers (e.g. `value={data.paidAt ?? "—"}`) or the web typecheck fails.

# Mixing public + protected routes in one Express router

When a router has both public and Clerk-protected endpoints, do NOT add `requireAuth`
as per-route middleware (`router.get(path, requireAuth, handler)`). The multi-handler
overload widens `req.params` to `string | string[]` and breaks typecheck (TS2345).

**How to apply:** split the file into a public default router and an exported
`protectedXRouter`. Mount the public one before `router.use(requireAuth)` and the
protected one after, in `api-server/src/routes/index.ts`. The handlers stay
single-argument so param typing stays `string`. (teachers/centers do this: public
listing + `/:id` + `/:id/public` are open; create/edit/stats/students require auth.)

# Clerk arSA leaves form placeholders in English

`@clerk/localizations` `arSA` does not translate input placeholders, so the sign-in
email box renders "Enter your email address" — a regression for this Arabic-only app.
Override `formFieldInputPlaceholder__emailAddress` / `__password` (and username
variants) at the TOP LEVEL of the localization object passed to `<ClerkProvider>`,
not inside `signIn`/`signUp`.

# Checkout idempotency

`POST /payments/checkout` (`artifacts/api-server/src/routes/payments.ts`) returns the
existing receipt (HTTP 200) when the student is already actively enrolled with a paid
payment for that group, instead of creating a duplicate payment + payout entry. This
prevents over-crediting teacher/center wallets on double-submit or (future) gateway
retries. New successful checkouts return 201.
