FROM oven/bun:1.3.10-slim

WORKDIR /app

# Copy monorepo root config
COPY package.json bun.lock turbo.json ./

# Copy shared packages
COPY packages/ ./packages/

# Copy API app
COPY apps/api/ ./apps/api/

# Copy Firebase service account (required by Firebase Admin SDK)
COPY apps/api/service-account.json ./apps/api/service-account.json

# Install all workspace dependencies
RUN bun install

# Generate Prisma client
RUN cd packages/db && bunx prisma generate

EXPOSE 3001

WORKDIR /app/apps/api

CMD ["bun", "run", "src/index.ts"]
