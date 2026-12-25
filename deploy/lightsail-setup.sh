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
#   8. Sets up deploys from GitHub Actions: installs /usr/local/bin/rush-deploy and a
#      deploy key that can only run that command (printed once, for a GitHub secret).
#      See what's running at http://<server>/api/version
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
ROTATE_DEPLOY_KEY="${ROTATE_DEPLOY_KEY:-no}"  # "yes" makes a new GitHub deploy key (prints it once)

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
apt-get install -y ca-certificates curl git nginx certbot python3-certbot-nginx ufw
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

step "8/8 Deploys from GitHub Actions"
# the one command GitHub Actions may run on this server
cat > /usr/local/bin/rush-deploy <<'DEPLOY'
#!/usr/bin/env bash
# Pull the latest code and restart the backend. Run by GitHub Actions over SSH (the
# deploy key is locked to this command), or by hand. Log: ~/deploy.log
main() {
  set -euo pipefail
  export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"
  local app_dir="${APP_DIR:-$HOME/rush_2027}" branch="${BRANCH:-main}"
  ts() { date -u '+%Y-%m-%dT%H:%M:%SZ'; }
  log() { echo "$(ts) $*" | tee -a "$HOME/deploy.log"; }

  exec 9>"/tmp/rush-deploy.lock"
  flock -w 300 9 || { log "another deploy is still running - gave up waiting"; exit 1; }

  cd "$app_dir"
  git fetch --quiet origin "$branch"
  local current target
  current="$(git rev-parse HEAD)"; target="$(git rev-parse "origin/$branch")"

  if [ "$current" != "$target" ]; then
    log "deploying ${current:0:7} -> ${target:0:7} ($(git log -1 --format=%s "$target"))"
    local deps_changed=no
    git diff --quiet "$current" "$target" -- backend/package.json backend/package-lock.json || deps_changed=yes
    git reset --quiet --hard "$target"
    if [ "$deps_changed" = yes ]; then
      log "dependencies changed - running npm ci"
      (cd backend && npm ci --omit=dev --no-audit --no-fund --loglevel=error)
    fi
    pm2 restart rush-backend --update-env >/dev/null
  else
    log "already at ${target:0:7} - restarting anyway"
    pm2 restart rush-backend --update-env >/dev/null
  fi

  local port; port="$(grep -E '^PORT=' backend/.env 2>/dev/null | cut -d= -f2)"; port="${port:-5000}"
  local running=""
  for _ in $(seq 1 30); do
    running="$(curl -fsS "http://127.0.0.1:${port}/api/version" 2>/dev/null | sed -n 's/.*"commit":"\([0-9a-f]*\)".*/\1/p')" || true
    [ -n "$running" ] && break
    sleep 1
  done
  if [ -z "$running" ]; then
    log "ERROR: backend didn't come back after the restart - check: pm2 logs rush-backend"
    exit 1
  fi
  log "live at ${running:0:7}"
  echo "DEPLOYED_COMMIT=${running}"
}
main "$@"
exit
DEPLOY
chmod 755 /usr/local/bin/rush-deploy

# a deploy key for GitHub Actions, allowed to run only rush-deploy
SSH_DIR="${APP_HOME}/.ssh"; AUTH_KEYS="${SSH_DIR}/authorized_keys"
install -d -m 700 -o "$APP_USER" -g "$APP_USER" "$SSH_DIR"
touch "$AUTH_KEYS"; chown "$APP_USER:$APP_USER" "$AUTH_KEYS"; chmod 600 "$AUTH_KEYS"
if [ "$ROTATE_DEPLOY_KEY" = "yes" ] || ! grep -q 'rush-github-deploy' "$AUTH_KEYS"; then
  KEY_TMP="$(mktemp -d)"
  ssh-keygen -q -t ed25519 -N '' -C rush-github-deploy -f "${KEY_TMP}/key"
  grep -v 'rush-github-deploy' "$AUTH_KEYS" > "${KEY_TMP}/auth" || true
  echo "command=\"/usr/local/bin/rush-deploy\",no-port-forwarding,no-X11-forwarding,no-agent-forwarding,no-pty $(cat "${KEY_TMP}/key.pub")" >> "${KEY_TMP}/auth"
  cat "${KEY_TMP}/auth" > "$AUTH_KEYS"
  ok "new deploy key installed (it can only run rush-deploy)"
  printf '\n\033[1;36m%s\033[0m\n' "ADD THIS TO GITHUB - repo Settings -> Secrets and variables -> Actions -> New repository secret"
  printf '\033[1;36m%s\033[0m\n' "Name: LIGHTSAIL_SSH_KEY     Value: everything between the two lines below (including BEGIN/END)"
  echo "----------------------------------------------------------------------"
  cat "${KEY_TMP}/key"
  echo "----------------------------------------------------------------------"
  printf '\033[1;36m%s\033[0m\n\n' "This is shown only once and is not saved on the server. Lost it? Re-run with ROTATE_DEPLOY_KEY=yes"
  rm -rf "$KEY_TMP"
else
  ok "deploy key already installed (re-run with ROTATE_DEPLOY_KEY=yes for a new one)"
fi

step "Done"
echo "  Health check:  http://${MY_IP:-<server-ip>}/api/health"
echo "  Running code:  http://${MY_IP:-<server-ip>}/api/version"
echo "  Logs:          pm2 logs rush-backend"
echo "  Settings:      nano ${ENV_FILE}   then   pm2 restart rush-backend"
echo "  Deploy now:    rush-deploy   (GitHub Actions runs this on every push to main)"
echo "  Deploy log:    tail -f ${APP_HOME}/deploy.log"
