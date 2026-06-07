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

