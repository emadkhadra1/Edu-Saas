#!/usr/bin/env bash
# Run ONCE on the Hetzner server as root (via Hetzner Console or existing SSH):
#   bash bootstrap-server.sh [--lock-ssh] [--firewall]
# Creates a limited 'deploy' user, firewall, fail2ban, auto security updates.
# --lock-ssh disables password/root SSH login: use ONLY after testing that the
# deploy user can log in with the key from a second terminal.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "run as root"; exit 1; }
# usage: bash bootstrap-server.sh [--lock-ssh]
# The deploy PUBLIC key is read from deployment/deploy-key.pub in the repo (public info).
LOCK=""; FW=""
for a in "$@"; do [ "$a" = "--lock-ssh" ] && LOCK=$a; [ "$a" = "--firewall" ] && FW=$a; done
PUBKEY="$(curl -fsSL https://raw.githubusercontent.com/emadkhadra1/Edu-Saas/main/deployment/deploy-key.pub)"
case "$PUBKEY" in ssh-ed25519\ *) ;; *) echo "deploy-key.pub missing or invalid"; exit 1;; esac

id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
grep -qxF "$PUBKEY" /home/deploy/.ssh/authorized_keys 2>/dev/null || echo "$PUBKEY" >> /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys; chmod 600 /home/deploy/.ssh/authorized_keys
# deploy needs docker to copy addons / restart Odoo (docker group == root-equivalent: use a dedicated key only)
getent group docker >/dev/null && usermod -aG docker deploy

apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y ufw fail2ban unattended-upgrades rsync curl
if [ "$FW" = "--firewall" ]; then
  # opt-in: the server already hosts other apps (e.g. direct port 8069) - review before enabling
  ufw default deny incoming; ufw default allow outgoing
  ufw allow 22/tcp; ufw allow 80/tcp; ufw allow 443/tcp; ufw allow 8069/tcp
  ufw --force enable
fi
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades || true

if [ "$LOCK" = "--lock-ssh" ]; then
  cat > /etc/ssh/sshd_config.d/99-hardening.conf <<'C'
PermitRootLogin no
PasswordAuthentication no
C
  sshd -t && systemctl reload ssh
  echo "SSH locked: key-only, no root login."
else
  echo "SSH not locked yet. Test: ssh deploy@<server>, then rerun with --lock-ssh."
fi
echo "Known hosts line for GitHub secret SERVER_KNOWN_HOSTS:"
ssh-keyscan -t ed25519 localhost 2>/dev/null | sed "s/^localhost/$(curl -s4 ifconfig.me || echo SERVER_IP)/" || true
echo "Done."
