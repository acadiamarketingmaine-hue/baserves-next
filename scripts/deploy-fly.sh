#!/bin/sh
# Release this app to Fly with a unique Next.js deployment id (?dpl= cache busting).
#
# Stamps NEXT_DEPLOYMENT_ID = short sha of HEAD into fly.toml [env] (keeps the
# committed fallback fresh) and passes it as a Docker build arg, so the id in
# every asset URL equals the commit being deployed. Extra args go to fly deploy.
#
# Usage: scripts/deploy-fly.sh [extra fly deploy args]
set -eu
cd "$(dirname "$0")/.."

SHA="$(git rev-parse --short HEAD)"

# Keep the committed fly.toml [env] stamp on the deployed commit (uncommitted
# working-tree edit only; the build arg below is what the image actually uses).
sed -i '' -E 's/^([[:space:]]*NEXT_DEPLOYMENT_ID[[:space:]]*=[[:space:]]*)"[^"]*"/\1"'"$SHA"'"/' fly.toml

FLOCK="${FLOCK:-$HOME/.local/bin/flock}"
LOCK="${FLOCK_LOCK:-$HOME/.config/limn-lead/fly-deploy.lock}"

exec "$FLOCK" "$LOCK" \
  fly deploy --remote-only --yes --strategy bluegreen \
  --build-arg "NEXT_DEPLOYMENT_ID=$SHA" "$@"
