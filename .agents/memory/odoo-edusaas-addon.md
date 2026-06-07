---
name: Odoo EduSaaS addon conventions
description: Conventions + Odoo-19 gotchas for the edusaas Odoo addon(s); read before adding new Odoo modules/phases.
---

# Odoo EduSaaS addon conventions

Custom Odoo Community **19** addons live in `odoo-addons/<module>/`. They are NOT Replit artifacts — Odoo does not run in Replit, there is no preview/runtime here. Validation in-repo is limited to `python3 -m py_compile` on models + XML well-formedness parse + architect review. Real testing is on the owner's external Odoo 19 server (`-i <module>`).

**Why:** owner re-platformed the product to Odoo 19 (June 2026); agent only generates/validates addon source, owner installs it.

**How to apply (Odoo 19 gotchas to keep consistent across phases):**
- Use `<list>` for list views, NOT legacy `<tree>` (renamed in Odoo 17).
- `attrs=` and `states=` are REMOVED (Odoo 17+). Use expression-style attributes directly, e.g. `invisible="user_type != 'teacher'"`, `required="..."`.
- `ir.model.access.csv`: model external id is `model_<name_with_underscores>` (e.g. `edusaas.subscription.plan` → `model_edusaas_subscription_plan`). Every model needs ACL rows or it's inaccessible.
- Don't set `web_icon` to a static path unless the icon file actually exists — a missing file errors on install.
- Arabic-only product: all user-facing `string=`/labels/menus in Arabic; field names + selection keys + brand "EduSaaS" + "EGP" stay Latin.
- Polymorphic links (e.g. subscription `user_type` + teacher/center/student m2o): enforce consistency with an `@api.constrains`, not just UI `required`/`invisible` (UI doesn't block RPC/import).
- Phase 0 module = `edusaas` (core models: center, teacher, student, parent, group, enrollment, subscription, subscription.plan + security groups user/manager).
- Each later phase = a SEPARATE addon that `depends: ["edusaas"]`, NOT new models bolted onto core. So the owner installs incrementally without touching what's already installed.
- Cross-module reuse pattern: reference core security groups in ACL csv as `edusaas.group_edusaas_user` / `edusaas.group_edusaas_manager`; parent new menus under `edusaas.menu_edusaas_root`. No new groups per phase unless a phase truly needs them.
- Phase 1 module = `edusaas_education` (models: lesson, exam, exam.result, assignment, live.session). Each model links teacher_id (required) + optional group_id; counts use related to `group_id.students_count`.
- Phase 2 module = `edusaas_payments` (marketplace: platform collects then disburses). Models: edusaas.payment (checkout, ir.sequence ref, method card/vodafone_cash/fawry/meeza, commission+net computed-stored, action_mark_paid→creates payout), edusaas.payout (ledger "محفظة المستحقات", status pending/settled, unique(payment_id)). Inherits edusaas.teacher + edusaas.center (same module) to add commission_rate default 15.0 + non-stored earnings summary; wallet computes MUST filter payout_ids by beneficiary_type (teacher vs center) or totals cross-count.
- A phase addon CAN extend core models via `_inherit` in its own models/ + inherited views via xpath (ref core view xmlid e.g. `edusaas.view_edusaas_teacher_form`). Core teacher/center forms have a direct `<group>` under `<sheet>` so xpath `//sheet/group` matches.
- `_ensure_payout` idempotency: don't rely only on stored m2o; also `search([('payment_id','=',id)])` before create, and back the rule with a `_sql_constraints` unique.
- Phase 3 module = `edusaas_website` (depends edusaas + Community `website`). Public profile pages /teachers /teacher/<slug> /centers /center/<slug> via http.Controller. Adds SEO/publishing to teacher+center by multi-`_inherit` with `website.published.mixin` + `website.seo.metadata`; override `_compute_website_url` + `_default_website_meta` (keys default_opengraph/default_twitter/default_meta_description; OG img via `env['website'].image_url(rec,field)`).
- Odoo slug API moved over versions: use `env['ir.http']._slug(rec)` if present, else fall back to `from odoo.addons.http_routing.models.ir_http import slug` INSIDE a try (never top-level — a bad import breaks install). Route converter `<model("edusaas.teacher"):teacher>` parses slugs itself, no import needed.
- Public web access to backend models: add READ-only ACL rows for `base.group_public` + `base.group_portal` (model id `edusaas.model_edusaas_*`) AND ir.rule limiting them to published records, or the `<model(...)>` converter raises AccessError for anonymous visitors. Also guard detail controllers with `request.not_found()` for unpublished (managers can preview).
- XML `noupdate`: put it on a `<data noupdate="1">` wrapper inside `<odoo>`, not on `<odoo noupdate="1">` (root attr not reliably honored). QWeb image from binary field: `image_data_uri(rec.field)`.
- Phase 4 module = `edusaas_marketing` (depends edusaas + mail; FINAL phase). Custom FB Page + IG Business posting/scheduling via Meta Graph API because Odoo's Social Marketing is Enterprise-only on Community. Models: edusaas.social.account (token, page_id, ig_user_id, api_version) + edusaas.social.post (state draft/scheduled/posted/failed, _publish dispatches FB feed|photos / IG 2-step media→media_publish). ir.cron every 15min `_cron_publish_due` with per-record cr.commit/rollback so one failure doesn't abort batch. Owner still needs Meta Business app + review approval (external/slow) before real posting works.
- Sensitive field pattern: gate token with `groups="edusaas.group_edusaas_manager"` on the FIELD def (field-level security) — keeps the model readable by users so m2o resolves, but hides value. Also gate any UI action that READS that field (e.g. "Post Now" button) to the same group, else non-managers get a confusing "no token" error.
- `requests` is bundled with Odoo — safe to import at top of a model; still declare `external_dependencies: {python: ["requests"]}` in manifest. ir.cron Odoo 19 fields: model_id ref, state=code, code, interval_number/type, active (no legacy numbercall/doall needed).

