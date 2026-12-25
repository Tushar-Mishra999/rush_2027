#!/usr/bin/env bash
#
# One-time (and re-runnable) setup of the RUSH backend on an AWS Lightsail
# Ubuntu 24.04 server. Run it from Lightsail's browser SSH window:
#
#   curl -fsSL https://raw.githubusercontent.com/Tushar-Mishra999/rush_2027/main/deploy/lightsail-setup.sh -o setup.sh && sudo bash setup.sh
#
# What it does:
#   1. Installs Node.js 24 LTS, Git, Nginx, Certbot and PM2
#   2. Clones (or updates) this repo into /home/ubuntu/rush_2027 and installs the backend
#   3. Creates backend/.env from a template if it doesn't exist (you fill in the keys)
#   4. Runs the backend with PM2 so it restarts on crash and on reboot
#   5. Puts Nginx in front of it for api.rush.iimranchi.ac.in (and the raw IP)
#   6. Turns on the server firewall (SSH + web only)
#   7. Gets a free HTTPS certificate, but only once the DNS record points here
#   8. Turns on auto-deploy: every minute the server checks GitHub and deploys new commits
#      (deploy/auto-update.sh). See what's running at http://<server>/api/version
#
# Safe to run again: it updates the code and skips steps that are already done.

set -euo pipefail

DOMAIN="${DOMAIN:-api.rush.iimranchi.ac.in}"
FRONTEND_ORIGIN="${FRONTEND_ORIGIN:-https://rush.iimranchi.ac.in}"
REPO_URL="${REPO_URL:-https://github.com/Tushar-Mishra999/rush_2027.git}"
BRANCH="${BRANCH:-main}"
APP_USER="${APP_USER:-ubuntu}"
APP_HOME="/home/${APP_USER}"
APP_DIR="${APP_HOME}/rush_2027"
PORT="${PORT:-5000}"
NODE_MAJOR="${NODE_MAJOR:-24}"     # the Supabase client needs Node 22 or newer
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"   # optional: expiry notices from Let's Encrypt
AUTO_DEPLOY="${AUTO_DEPLOY:-yes}"    # set to "no" to deploy only by re-running this script

step() { printf '\n\033[1;33m==> %s\033[0m\n' "$*"; }
ok()   { printf '\033[1;32m    %s\033[0m\n' "$*"; }
warn() { printf '\033[1;31m    %s\033[0m\n' "$*"; }
as_app() { sudo -u "$APP_USER" -H bash -lc "$*"; }

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this with sudo (see the usage line at the top of the script)." >&2
  exit 1
fi
export DEBIAN_FRONTEND=noninteractive
export NEEDRESTART_MODE=a   # Ubuntu 24.04: restart services without asking

step "1/8 Installing system packages"
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl git nginx certbot python3-certbot-nginx ufw cron
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt "$NODE_MAJOR" ]; then
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" -o /tmp/nodesource_setup.sh
  bash /tmp/nodesource_setup.sh
  apt-get install -y nodejs
fi
command -v pm2 >/dev/null || npm install -g pm2
ok "node $(node -v), npm $(npm -v), pm2 $(pm2 -v 2>/dev/null | tail -1)"

step "2/8 Getting the code (${BRANCH})"
if [ -d "${APP_DIR}/.git" ]; then
  as_app "cd '${APP_DIR}' && git fetch --quiet origin '${BRANCH}' && git checkout --quiet '${BRANCH}' && git reset --quiet --hard 'origin/${BRANCH}'"
else
  as_app "git clone --quiet --branch '${BRANCH}' '${REPO_URL}' '${APP_DIR}'"
fi
install_deps() { as_app "cd '${APP_DIR}/backend' && npm ci --omit=dev --no-audit --no-fund"; }
deps_ok() { as_app "cd '${APP_DIR}/backend' && node -e \"require('express');require('@supabase/supabase-js');require('dotenv');require('cors');require('helmet')\"" >/dev/null 2>&1; }
install_deps || true
if ! deps_ok; then
  warn "npm install didn't finish cleanly - retrying once"
  install_deps || true
fi
if ! deps_ok; then
  warn "The backend's libraries failed to install. See the npm output above."
  exit 1
fi
ok "code at ${APP_DIR} ($(as_app "cd '${APP_DIR}' && git log --oneline -1"))"

step "3/8 Backend settings (backend/.env)"
ENV_FILE="${APP_DIR}/backend/.env"
if [ ! -f "$ENV_FILE" ]; then
  cat > "$ENV_FILE" <<EOF
NODE_ENV=production
PORT=${PORT}
CORS_ORIGIN=${FRONTEND_ORIGIN}

# Fill these in (Supabase -> Project Settings -> API), then run: pm2 restart rush-backend
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
EOF
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
  ok "created ${ENV_FILE} - add your Supabase keys to it"
else
  ok "kept your existing ${ENV_FILE}"
fi
chmod 600 "$ENV_FILE"

step "4/8 Running the backend with PM2"
if as_app "pm2 describe rush-backend >/dev/null 2>&1"; then
  as_app "cd '${APP_DIR}/backend' && pm2 restart rush-backend --update-env"
else
  as_app "cd '${APP_DIR}/backend' && pm2 start src/server.js --name rush-backend"
fi
as_app "pm2 save"
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$APP_USER" --hp "$APP_HOME" >/dev/null
for _ in $(seq 1 15); do
  curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 && break
  sleep 1
done
if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
  ok "backend answers on port ${PORT}"
else
  warn "backend isn't answering yet - check: pm2 logs rush-backend"
fi

step "5/8 Nginx in front of the backend"
SITE=/etc/nginx/sites-available/rush-backend
if ! grep -q "ssl_certificate" "$SITE" 2>/dev/null; then
  PUBLIC_IP="$(curl -fsS -4 --max-time 5 https://checkip.amazonaws.com || true)"
  LISTEN_V6=""
  [ -s /proc/net/if_inet6 ] && LISTEN_V6="    listen [::]:80;"
  cat > "$SITE" <<EOF
server {
    listen 80;
${LISTEN_V6}
    server_name ${DOMAIN} ${PUBLIC_IP};

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
  ln -sf "$SITE" /etc/nginx/sites-enabled/rush-backend
  rm -f /etc/nginx/sites-enabled/default
else
  ok "kept the existing Nginx site (it already has HTTPS)"
fi
nginx -t
systemctl enable --now nginx >/dev/null
systemctl reload nginx
ok "Nginx forwards ${DOMAIN} to the backend"

step "6/8 Server firewall"
ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null
ok "$(ufw status | head -1) - SSH and web only"

step "7/8 HTTPS for ${DOMAIN}"
MY_IP="$(curl -fsS -4 --max-time 5 https://checkip.amazonaws.com || true)"
DNS_IP="$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)"
if [ -n "$MY_IP" ] && [ "$DNS_IP" = "$MY_IP" ]; then
  if [ -n "$CERTBOT_EMAIL" ]; then EMAIL_ARGS=(-m "$CERTBOT_EMAIL"); else EMAIL_ARGS=(--register-unsafely-without-email); fi
  certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --redirect "${EMAIL_ARGS[@]}"
  ok "HTTPS is on: https://${DOMAIN}/api/health (renews automatically)"
else
  warn "Skipped: ${DOMAIN} points to '${DNS_IP:-nothing yet}', this server is ${MY_IP:-unknown}."
  warn "Once college IT adds the DNS record, run this script again to get HTTPS."
fi

step "8/8 Auto-deploy from GitHub (${BRANCH})"
UPDATER="${APP_DIR}/deploy/auto-update.sh"
CRON_LINE="* * * * * [ -f ${UPDATER} ] && BRANCH=${BRANCH} bash ${UPDATER} >> ${APP_HOME}/deploy.log 2>&1"
CURRENT_CRON="$(crontab -u "$APP_USER" -l 2>/dev/null | grep -v 'auto-update.sh' || true)"
if [ "$AUTO_DEPLOY" = "yes" ]; then
  printf '%s\n%s\n' "$CURRENT_CRON" "$CRON_LINE" | sed '/^$/d' | crontab -u "$APP_USER" -
  systemctl enable --now cron >/dev/null 2>&1 || true
  if [ -f "$UPDATER" ]; then
    ok "on: new commits on ${BRANCH} go live within about a minute (log: ~/deploy.log)"
  else
    warn "scheduled, but ${BRANCH} doesn't have deploy/auto-update.sh yet - it starts once that file is on ${BRANCH}"
  fi
else
  printf '%s\n' "$CURRENT_CRON" | sed '/^$/d' | crontab -u "$APP_USER" -
  ok "off (AUTO_DEPLOY=no): re-run this script to deploy"
fi

step "Done"
echo "  Health check:  http://${MY_IP:-<server-ip>}/api/health"
echo "  Running code:  http://${MY_IP:-<server-ip>}/api/version"
echo "  Logs:          pm2 logs rush-backend"
echo "  Settings:      nano ${ENV_FILE}   then   pm2 restart rush-backend"
echo "  Update code:   automatic within a minute of a push (or run this script again)"
echo "  Deploy log:    tail -f ${APP_HOME}/deploy.log"
