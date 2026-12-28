# syntax=docker/dockerfile:1
# OMlocal! CMS POC – Payload 3 / Next.js 16 / Node 22
# Multi-Stage: deps -> builder -> runner. Datenbank kommt aus ENV DATABASE_URI
# (postgres://... in Compose, sonst SQLite-Fallback file:./omlocal-cms.db).

# ---------- 1. Dependencies ----------
FROM node:22-bookworm-slim AS deps
WORKDIR /app
# sharp braucht auf linux-x64 die vorcompilierten Binaries; ca-certificates fuer TLS.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --include=optional

# ---------- 2. Build ----------
FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--no-deprecation
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-Zeit-Platzhalter: die Config wirft ohne PAYLOAD_SECRET, braucht aber keine DB.
ARG PAYLOAD_SECRET=build-time-placeholder-not-a-secret
ARG DATABASE_URI=file:./omlocal-cms.db
ENV PAYLOAD_SECRET=$PAYLOAD_SECRET \
    DATABASE_URI=$DATABASE_URI
# Schema vor dem Build pushen: das Frontend prerendert Seiten und braucht die
# Globals-Tabellen (header_nav_children, footer_*), die erst durch den Push entstehen.
RUN npm run bootstrap:db
RUN npm run build

# ---------- 3. Runner ----------
FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS=--no-deprecation
# Komplette App inkl. node_modules/.next/src (tsx + bootstrap-db.ts brauchen die TS-Quellen).
COPY --from=builder /app ./
RUN mkdir -p /app/media
EXPOSE 3000
# Schema-Push (Payload pusht nur ausserhalb von NODE_ENV=production), dann next start.
CMD ["sh", "-c", "npm run bootstrap:db && npm run start:prod"]
