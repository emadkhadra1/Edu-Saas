#!/usr/bin/env bash
# Runs ON the server as root (Hetzner console). Publishes EduSaaS on a sub-domain
# with HTTPS, without touching existing sites. Usage: bash add-domain.sh [domain]
set -euo pipefail
DOMAIN="${1:-edu.lastemaar.sa}"
OLD_DB="${OLD_DB:-edusaas.localhost}"
ODOO="${ODOO_CONTAINER:-odoo19}"
PGC="${POSTGRES_CONTAINER:-odoo19-db}"
[ "$(id -u)" = 0 ] || { echo "Run as root"; exit 1; }

echo "1/6 checking DNS for $DOMAIN"
MYIP="$(curl -fsS4 https://api.ipify.org || true)"
DNSIP="$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}' || true)"
echo "   server IP: $MYIP   domain IP: ${DNSIP:-none}"
[ -n "$DNSIP" ] && [ "$DNSIP" = "$MYIP" ] || { echo "DNS for $DOMAIN does not point to this server yet. Add the A record, wait a few minutes, rerun."; exit 1; }

echo "2/6 backing up nginx config"
tar czf "/root/nginx-backup-$(date +%Y%m%d_%H%M%S).tgz" /etc/nginx

echo "3/6 nginx site for $DOMAIN (new file only)"
CONF="/etc/nginx/sites-available/edusaas.conf"
cat > "$CONF" <<NG
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    client_max_body_size 200m;
    proxy_read_timeout 720s;
    location / {
        proxy_pass http://127.0.0.1:8069;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
NG
ln -sf "$CONF" /etc/nginx/sites-enabled/edusaas.conf
nginx -t
systemctl reload nginx

echo "4/6 HTTPS certificate"
command -v certbot >/dev/null || { apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y certbot python3-certbot-nginx; }
certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect
nginx -t
systemctl reload nginx

echo "5/6 renaming database '$OLD_DB' -> '$DOMAIN' (Odoo restarts ~30 seconds)"
PGU="$(docker exec "$ODOO" sh -c 'echo $USER')"
if [ "$(docker exec "$PGC" psql -U "$PGU" -d postgres -tAc "select 1 from pg_database where datname='$DOMAIN'")" = "1" ]; then
  echo "   database $DOMAIN already exists: skipping rename"
else
  [ "$(docker exec "$PGC" psql -U "$PGU" -d postgres -tAc "select 1 from pg_database where datname='$OLD_DB'")" = "1" ] || { echo "database $OLD_DB not found"; exit 1; }
  docker exec "$PGC" pg_dump -U "$PGU" "$OLD_DB" | gzip > "/root/${OLD_DB}-before-rename-$(date +%Y%m%d_%H%M%S).sql.gz"
  docker stop "$ODOO"
  docker exec "$PGC" psql -U "$PGU" -d postgres -c "select pg_terminate_backend(pid) from pg_stat_activity where datname='$OLD_DB'" >/dev/null
  docker exec "$PGC" psql -U "$PGU" -d postgres -c "ALTER DATABASE \"$OLD_DB\" RENAME TO \"$DOMAIN\""
  docker run --rm --volumes-from "$ODOO" busybox sh -c "[ -d /var/lib/odoo/filestore/$OLD_DB ] && mv /var/lib/odoo/filestore/$OLD_DB /var/lib/odoo/filestore/$DOMAIN || true"
  docker start "$ODOO"
  sleep 20
fi

echo "6/6 setting base URL"
docker exec "$PGC" psql -U "$PGU" -d "$DOMAIN" -c "update ir_config_parameter set value='https://$DOMAIN' where key='web.base.url'; insert into ir_config_parameter(key,value,create_date,write_date) select 'web.base.url.freeze','True',now(),now() where not exists (select 1 from ir_config_parameter where key='web.base.url.freeze');"
echo
echo "DONE: https://$DOMAIN"
