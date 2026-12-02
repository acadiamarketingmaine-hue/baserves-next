# Generic Next.js → Fly.io image for Acadia client sites (standalone output).
# Build args: NODE_VERSION (default 20), plus any NEXT_PUBLIC_* the site needs at build time.
ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 CI=1
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN --mount=type=cache,target=/root/.npm if [ -f pnpm-lock.yaml ]; then corepack enable && pnpm install --frozen-lockfile; \
    elif [ -f yarn.lock ]; then corepack enable && yarn install --frozen-lockfile; \
    else npm ci --no-audit --no-fund; fi
COPY . .
# Build-time public env (Vercel exposed these at build; pass the same via --build-arg)
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
ARG NEXT_DEPLOYMENT_ID
ENV NEXT_DEPLOYMENT_ID=$NEXT_DEPLOYMENT_ID
# NEXT_DEPLOYMENT_ID (?dpl= skew guard) must never be the 'dev' fallback: scripts/deploy-fly.sh
# passes the deployed commit's short sha; a plain deploy gets a unique per-build id instead.
RUN --mount=type=cache,target=/app/.next/cache set -eu; \
    DEPLOYMENT_ID="${NEXT_DEPLOYMENT_ID:-}"; \
    case "$DEPLOYMENT_ID" in ""|dev) DEPLOYMENT_ID="auto-$(date +%s)";; esac; \
    export NEXT_DEPLOYMENT_ID="$DEPLOYMENT_ID"; \
    if [ -f pnpm-lock.yaml ]; then pnpm run build; elif [ -f yarn.lock ]; then yarn build; else npm run build; fi

FROM node:${NODE_VERSION}-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY .prev-next-static.tgz /tmp/prev-next-static.tgz
RUN mkdir -p /tmp/prev-unpack \
    && tar -xzf /tmp/prev-next-static.tgz -C /tmp/prev-unpack \
    && if [ -d /tmp/prev-unpack/static ]; then cp -an /tmp/prev-unpack/static/. ./.next/static/; fi \
    && rm -rf /tmp/prev-unpack /tmp/prev-next-static.tgz \
    && chown -R node:node ./.next/static
COPY --from=build --chown=node:node /app/public ./public
COPY --chown=node:node scripts/static-skew-guard.mjs ./static-skew-guard.mjs
USER node
EXPOSE 3000
CMD ["node", "static-skew-guard.mjs"]
