# MyDocSecure — build all-in-one (Next.js + PostgreSQL local via PGlite)
FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- Dependências ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/package.json
COPY packages/database/package.json ./packages/database/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/config/package.json ./packages/config/package.json
RUN npm ci --no-audit --no-fund

# ---- Build ----
FROM deps AS build
COPY . .
# dirs de dados usados pelo instrumentation hook durante o build
RUN mkdir -p /tmp/mds-build-data/pglite /tmp/mds-build-data/storage
ENV PGLITE_DATA_DIR=/tmp/mds-build-data/pglite
ENV STORAGE_DIR=/tmp/mds-build-data/storage
RUN npm run build

# ---- Runtime ----
FROM base AS runner
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
# PostgreSQL local (PGlite) + storage de arquivos — sem serviços externos
ENV PGLITE_DATA_DIR=/app/data/pglite
ENV STORAGE_DIR=/app/data/storage

COPY --from=build /app ./

RUN mkdir -p /app/data/pglite /app/data/storage
VOLUME ["/app/data"]

EXPOSE 3000
CMD ["npm", "start"]
