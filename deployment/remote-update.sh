#!/usr/bin/env bash
# Runs ON the server (as the deploy user). Copies staged addons into the Odoo
# container, backs up the database, updates installed modules, restarts Odoo.
set -euo pipefail

: "${ODOO_CONTAINER:?}" "${ODOO_DB:?}"
EXTRA="${EXTRA_ADDONS_PATH:-/mnt/extra-addons}"
STAGE="$HOME/staging"
BACKUPS="$HOME/backups"
mkdir -p "$BACKUPS"

DB_EXISTS=1
if [ -n "${POSTGRES_CONTAINER:-}" ]; then
  PGU="${PGUSER:-odoo}"
  found="$(docker exec "$POSTGRES_CONTAINER" psql -U "$PGU" -d postgres -tAc "select 1 from pg_database where datname='$ODOO_DB'" || true)"
  if [ "$found" != "1" ]; then
    DB_EXISTS=0
    echo "Database '$ODOO_DB' does not exist yet: only copying addons (install modules first)."
  else
    f="$BACKUPS/${ODOO_DB}_$(date +%Y%m%d_%H%M%S).sql.gz"
    docker exec "$POSTGRES_CONTAINER" pg_dump -U "$PGU" "$ODOO_DB" | gzip > "$f"
    echo "Backup: $f ($(du -h "$f" | cut -f1))"
    ls -1t "$BACKUPS"/*.sql.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
  fi
else
  echo "WARNING: POSTGRES_CONTAINER not set -> no automatic backup before update"
fi

copy_addon() {
  local src="$1" name; name="$(basename "$src")"
  [ -f "$src/__manifest__.py" ] || return 0
  docker exec -u 0 "$ODOO_CONTAINER" rm -rf "${EXTRA:?}/$name"
  docker cp "$src" "$ODOO_CONTAINER:$EXTRA/"
  docker exec -u 0 "$ODOO_CONTAINER" chown -R odoo:root "$EXTRA/$name"
}

# education addons only: never touch other projects' addons in the shared folder
for d in "$STAGE"/education/edusaas*/; do
  [ -d "$d" ] && copy_addon "${d%/}"
done

if [ "$DB_EXISTS" = "0" ]; then
  echo "Addons copied. Deploy finished (no update performed)."
  exit 0
fi

if [ -n "${MODULES:-}" ]; then
  UPDATE="$MODULES"
else
  UPDATE="$(ls -1 "$STAGE"/education | grep '^edusaas' | paste -sd, -)"
fi
echo "Updating: $UPDATE"

# only update modules that are already installed in this database
INSTALLED="$(docker exec -i "$ODOO_CONTAINER" sh -c 'odoo shell -d "$0" --no-http --db_host=$HOST --db_user=$USER --db_password=$PASSWORD' "$ODOO_DB" 2>/dev/null <<PY | tr -d '\r' | grep '^OK:' | sed 's/^OK://'
names = "$UPDATE".split(",")
mods = env["ir.module.module"].search([("name", "in", names), ("state", "=", "installed")])
print("OK:" + ",".join(mods.mapped("name")))
PY
)"
if [ -z "$INSTALLED" ]; then
  echo "No installed modules among: $UPDATE (install them first from Apps)."
else
  docker exec "$ODOO_CONTAINER" sh -c 'odoo -d "$0" -u "$1" --stop-after-init --db_host=$HOST --db_user=$USER --db_password=$PASSWORD' "$ODOO_DB" "$INSTALLED"
fi
docker restart "$ODOO_CONTAINER"
echo "Deploy finished."
