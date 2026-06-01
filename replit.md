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

- **Stack is Replit-native and stays that way.** The product runs on React+Vite (web), Expo (mobile), Express (API), and PostgreSQL+Drizzle (DB). The owner reviewed and explicitly chose to keep building on this stack.
- **The attached "Enterprise Architecture" doc (Odoo Community 19 + Flutter + FastAPI + AWS/K8s/Cloudflare) is a FEATURE REFERENCE ONLY, not a build target.** Do NOT re-platform to Odoo/Flutter/AWS. Mine it for product ideas (teacher AI, question banks, live classes, revenue sharing) and implement them on the current stack. Odoo could be embedded later via iframe if an ERP need arises — that would be a separate project.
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
