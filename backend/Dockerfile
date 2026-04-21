# ── Stage 1: dependencies ──────────────────────────────────────────
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ── Stage 2: runtime ───────────────────────────────────────────────
FROM node:18-alpine AS runtime
WORKDIR /app

# Non-root user for security
RUN addgroup -S petrotrack && adduser -S petrotrack -G petrotrack

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN chown -R petrotrack:petrotrack /app
USER petrotrack

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "src/index.js"]
