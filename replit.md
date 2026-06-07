# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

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

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

- **DIRECTION CHANGE (June 2026): owner chose to re-platform the whole product to Odoo Community 19.** This OVERRIDES the earlier "stay Replit-native" decision. New work = custom Odoo 19 addon modules (Python + XML) that the OWNER downloads and installs on their OWN external server.
  - Odoo does **NOT** run inside Replit — there is **no live preview here**. The agent's role is generating (and optionally validating) addon source code; hosting, installing, configuring, and running the Odoo server is on the owner's infrastructure, outside the agent's reach.
  - The existing React+Vite (web), Expo (mobile), Express (API), PostgreSQL+Drizzle (DB) code stays in the repo as a feature/reference source but is no longer the build target.
- **Odoo Community 19 caveats (remember these):** the official **Social Marketing** module (Facebook/Instagram posting & scheduling) is **Enterprise-only** — on Community it needs custom or OCA modules **plus** Meta Business API approval (an app-review process on Meta's side that takes time and is outside our control). Website **SEO** basics (meta title/description, OG tags, sitemap, friendly URLs) ARE available in Community's `website` module.
- Auth is intentionally lightweight (localStorage-backed sessions, no Clerk/Replit Auth, no password verification) to match the mock-login design. Revisit if real security is required.
- Public teacher/center pages get server-rendered Open Graph/Twitter meta via the API service (crawlers don't run JS); the SPA still boots for browsers.
- **Payment model (owner decision):** the PLATFORM collects the money first, then disburses to the teacher or center (marketplace / revenue-share, not direct teacher payout). All payment methods desired (Visa, Vodafone Cash, Fawry, Meeza). Real money movement requires an Egyptian merchant gateway (Paymob/Kashier/Accept) + API keys — Stripe does NOT support Egyptian merchants receiving funds, so the Replit Stripe integration does not apply here. Until a merchant account exists, build the full checkout UX + an earnings/payout ledger ("محفظة مستحقات") per teacher/center with manual settlement, ready to connect a real gateway.

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

- User is a non-technical product owner based in Egypt; communicates in Arabic.
- Entire product (platform + pitch deck) is in **Arabic only** (Egyptian-leaning, simple everyday tone). No English UI text and no bilingual "English / العربية" dual labels. Brand "EduSaaS" stays in Latin.
- Localized for the **Egyptian market**: currency is EGP (displayed as "ج.م"), phone numbers `+20`, emails `.edu.eg`, cities/places Egyptian (القاهرة، الإسكندرية، الجيزة، المنصورة). No Saudi/SAR references.
- Both web apps are RTL: `index.html` uses `lang="ar" dir="rtl"`; Arabic font is **Cairo** (loaded via Google Fonts, set as the sans/serif family).

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
