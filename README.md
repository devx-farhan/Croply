# Croply

Croply is a farmer-expert marketplace for on-demand agricultural consultations — farmers can book field visits or phone calls with verified agricultural experts, with integrated payments, push notifications, and call recording.

---

### Apps

| App | Description |
|---|---|
| [`apps/api`](apps/api/README.md) | Express.js REST API (Bun runtime) — auth, bookings, payments, notifications |
| [`apps/web`](apps/web/README.md) | Next.js app — public landing site + user dashboard |
| [`apps/expert`](apps/expert/README.md) | Expo (React Native) mobile app for agricultural experts |
| [`apps/farmer`](apps/farmer/README.md) | Expo (React Native) mobile app for farmers |

### Packages

| Package | Description |
|---|---|
| `packages/db` | Shared Prisma schema + generated client (PostgreSQL) |
| `packages/eslint-config` | Shared ESLint configs (`base`, `next-js`, `react-internal`) |
| `packages/typescript-config` | Shared `tsconfig.json` presets (`base`, `nextjs`, `react-library`) |

---

## Prerequisites

Make sure you have the following installed before starting:

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | ≥ 18 | Required for all apps |
| [npm](https://npmjs.com) | ≥ 10 | Comes with Node 18+ |
| [Bun](https://bun.sh) | ≥ 1.3 | Required for the API (`apps/api`) only |
| [Docker](https://docker.com) | any | Used to run local PostgreSQL |
| [Expo CLI](https://docs.expo.dev/more/expo-cli/) | latest | Required for mobile apps |

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install Expo CLI
npm install -g expo-cli eas-cli
```

---

## Getting started

```bash
# 1. Clone the repo
git clone https://github.com/elvish-ishaan/croply.git
cd croply

# 2. Install all dependencies
npm install

# 3. Start local PostgreSQL
docker compose -f docker/docker-compose.yml up -d

# 4. Set up environment variables
#    See each app's README for the required vars:
#    → apps/api/.env.example     (copy to apps/api/.env)
#    → apps/web/.env.local       (create manually or copy from a teammate)
#    → apps/expert/.env          (set EXPO_PUBLIC_API_URL)
#    → apps/farmer/.env          (set EXPO_PUBLIC_API_URL)

# 5. Set the database URL in packages/db/.env
#    Default for local Docker:
echo 'DATABASE_URL="postgresql://croply:croply@localhost:5432/croply"' > packages/db/.env

# 6. Run database migrations
cd packages/db && npm run db:migrate && cd ../..

# 7. Start all apps
npm run dev
```

> **Tip:** You don't have to run all apps at once. See each app's README for how to run it individually.

---

## Root scripts

Run these from the **repo root** via `npm run <script>`:

| Script | Description |
|---|---|
| `dev` | Start all apps in parallel (Turborepo) |
| `build` | Build all apps |
| `lint` | Lint all apps |
| `check-types` | TypeScript type-check all apps |
| `format` | Format all files with Prettier |

---

## Database commands

Run these from `packages/db`:

```bash
cd packages/db

npm run db:generate   # Regenerate the Prisma client after schema changes
npm run db:migrate    # Run pending migrations (creates migration files)
npm run db:push       # Push schema to DB without a migration file (dev only)
```

> After any schema change in `packages/db/prisma/schema.prisma`, run `db:generate` so all apps pick up the updated types.

---

## Contributing

### Branch strategy

| Branch | Purpose |
|---|---|
| `main` | Production — protected, never commit directly |
| `stagging` | Staging — all work merges here first |
| `feat/<name>` | New feature |
| `fix/<name>` | Bug fix |
| `chore/<name>` | Maintenance, deps, refactors |
| `docs/<name>` | Documentation only |

### Workflow

1. Branch off `stagging`:
   ```bash
   git checkout stagging && git pull
   git checkout -b feat/my-feature
   ```
2. Make your changes, then open a PR **targeting `dev`**.
3. Once reviewed and merged, the staging CI/CD pipeline deploys automatically.
4. Staging is promoted to `main` when it's ready for production.

### Commit style

Use [Conventional Commits](https://www.conventionalcommits.org):

```
feat: add booking cancellation endpoint
fix: resolve payment webhook race condition
chore: upgrade prisma to 6.1
docs: update API README with new env vars
```
