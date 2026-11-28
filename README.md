# Odoo SaaS Platform + EduSaaS (Education)

One repository for the whole product:

| Folder | What it is |
| --- | --- |
| `odoo_saas_manager/`, `odoo_saas_website/` | SaaS management platform and marketing website (Odoo 19) |
| `sector_addons/` | Sector add-ons (construction, real estate, HR, 3PL ...) |
| `education/` | EduSaaS education product (moved from the Replit project `Edu-Center-OS`) |
| `education/odoo-addons/` | Odoo 19 modules: `edusaas`, `edusaas_education`, `edusaas_payments`, `edusaas_attendance`, `edusaas_ai`, `edusaas_marketing`, `edusaas_website` |
| `education/artifacts/` | Reference web app (React), mobile app (Expo), API server (Express), pitch deck |
| `education/lib/` | Shared DB schema (Drizzle), OpenAPI spec and generated clients |
| `deployment/` | Docker deployment helpers (also deploy the education addons) |

Education modules: payments (card/wallet/InstaPay review/cash with shift closing), student barcode + gate page + attendance, and AI (exam generator, parent reports, receipt reader).
Install guide (Arabic): `education/odoo-addons/دليل_التركيب.md`.
The React/Expo/Express code in `education/` is kept as a feature reference; the build target is the Odoo 19 modules.

---

# Odoo SaaS Platform

Multi-database Odoo SaaS management platform with an interactive marketing website.

## Addons

### `odoo_saas_manager`

Install in the **Master Database** to manage:

- Tenants and isolated databases
- SaaS plans
- Subscriptions and payments
- Provisioning logs
- User limits
- Onboarding imports
- Token-protected API endpoints

### `odoo_saas_website`

Install in the database hosting the public Odoo Website.

Public presentation URL:

```text
/saas-platform
```

The website includes sector features, Saudi Riyal prices, and an interactive SaaS backend preview.

Sector demo database setup:

```text
docs/sector_demo_databases.md
```

Server deployment helper:

```bash
bash deployment/deploy_addons_to_docker.sh
```

Bootstrap a ready sector demo database:

```bash
bash deployment/bootstrap_sector_demo.sh construction
```

Check master/template/demo database readiness:

```bash
bash deployment/check_demo_databases.sh
```

## Standalone Previews

- `outputs/marketing_site/`
- `outputs/demo_hub/`

## Version Notes

- SaaS Manager and Website bridge target Odoo 19.
- 3PL source targets Odoo 18.
- Construction source targets Odoo 19.
- Legacy Real Estate and Saudi HR sources require compatibility review before production deployment.

## Security

Never commit database dumps, filestores, `.env` files, SSH keys, API tokens, or production credentials.
