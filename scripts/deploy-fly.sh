#!/bin/sh
# Release BAServes. Since Dec 3 2026 a push to origin/fly deploys automatically from GitHub Actions
# (.github/workflows/deploy-fly.yml: Depot build, bluegreen, NEXT_DEPLOYMENT_ID = commit sha).
# This script just pushes HEAD to fly (fast-forward only) and waits for that run.
#
# Escape hatch: LOCAL_FLY_DEPLOY=1 scripts/deploy-fly.sh [fly deploy args] deploys from this Mac,
# under a per-app lock (never the old global fly-deploy.lock).
set -eu
cd "$(dirname "$0")/.."

SHA="$(git rev-parse --short HEAD)"

if [ "${LOCAL_FLY_DEPLOY:-0}" = "1" ]; then
  sed -i '' -E 's/^([[:space:]]*NEXT_DEPLOYMENT_ID[[:space:]]*=[[:space:]]*)"[^"]*"/\1"'"$SHA"'"/' fly.toml
  FLOCK="${FLOCK:-$HOME/.local/bin/flock}"
  LOCK="${FLOCK_LOCK:-$HOME/.config/limn-lead/locks/fly-baserves-next.lock}"
  mkdir -p "$(dirname "$LOCK")"
  exec "$FLOCK" "$LOCK" \
    fly deploy --remote-only --yes --strategy bluegreen \
    --build-arg "NEXT_DEPLOYMENT_ID=$SHA" "$@"
fi

git fetch -q origin "+refs/heads/fly:refs/remotes/origin/fly"
if ! git merge-base --is-ancestor origin/fly HEAD; then
  echo "Refusing: HEAD ($SHA) does not contain origin/fly; releasing it would drop published commits. Merge or rebase first." >&2
  exit 3
fi
FULL="$(git rev-parse HEAD)"
git push origin "HEAD:refs/heads/fly"
echo "Pushed $SHA to origin/fly; waiting for the GitHub Actions deploy."
RUN=""
for i in 1 2 3 4 5 6 7 8 9 10; do
  RUN="$(gh run list --workflow deploy-fly.yml --commit "$FULL" --json databaseId --jq '.[0].databaseId' 2>/dev/null || true)"
  [ -n "$RUN" ] && break
  sleep 3
done
[ -n "$RUN" ] || { echo "No Actions run found for $SHA; check: gh run list --workflow deploy-fly.yml" >&2; exit 1; }
exec gh run watch "$RUN" --exit-status --interval 30
