# ============================================================
# Inventory AI — Dockerfile
# Multi-stage build for ARM64 (Raspberry Pi 5) + amd64
# ============================================================

# ---- Stage 1: Install deps & Build ----
FROM node:22-alpine AS builder

WORKDIR /app

# Install build deps for native modules (sharp, bcrypt)
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Stage 2: Production runtime ----
FROM node:22-alpine AS runner

WORKDIR /app

# pg_dump for backup feature
RUN apk add --no-cache postgresql-client

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY ./docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV POSTGRES_USER=${POSTGRES_USER:-inventory}
ENV POSTGRES_DB=${POSTGRES_DB:-inventory}

CMD ["./docker-entrypoint.sh"]
