#!/usr/bin/env bash
#
# Auto-deploy for the RUSH backend on Lightsail. Cron runs this every minute
# (installed by lightsail-setup.sh). If the tracked branch on GitHub has a new
# commit, it pulls it, reinstalls dependencies when they changed, and restarts
# the backend. Check what's running at  http://<server>/api/version
#
# Log: ~/deploy.log

# Everything sits in main(), so bash reads the whole file before running it:
# a pull that changes this very file can't break a run that is in progress.
main() {
  set -euo pipefail
  export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"

  local app_dir="${APP_DIR:-$HOME/rush_2027}"
  local branch="${BRANCH:-main}"
  ts() { date -u '+%Y-%m-%dT%H:%M:%SZ'; }

  # one run at a time
  exec 9>"/tmp/rush-auto-update.lock"
  flock -n 9 || exit 0

  cd "$app_dir"
  git fetch --quiet origin "$branch"

  local current target
  current="$(git rev-parse HEAD)"
  target="$(git rev-parse "origin/$branch")"
  [ "$current" = "$target" ] && exit 0

  echo "$(ts) deploying ${current:0:7} -> ${target:0:7} ($(git log -1 --format=%s "$target"))"

  local deps_changed=no
  if ! git diff --quiet "$current" "$target" -- backend/package.json backend/package-lock.json; then
    deps_changed=yes
  fi

  git reset --quiet --hard "$target"

  if [ "$deps_changed" = yes ]; then
    echo "$(ts) dependencies changed - running npm ci"
    (cd backend && npm ci --omit=dev --no-audit --no-fund --loglevel=error)
  fi

  pm2 restart rush-backend --update-env >/dev/null

  # confirm the new code is up
  local port; port="$(grep -E '^PORT=' backend/.env 2>/dev/null | cut -d= -f2)"; port="${port:-5000}"
  for _ in $(seq 1 20); do
    if curl -fsS "http://127.0.0.1:${port}/api/health" >/dev/null 2>&1; then
      echo "$(ts) live at ${target:0:7}"
      exit 0
    fi
    sleep 1
  done
  echo "$(ts) WARNING: backend didn't answer after restart - check: pm2 logs rush-backend"
  exit 1
}

main "$@"
exit
