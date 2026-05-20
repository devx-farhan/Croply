# Croply API

Express.js REST API running on the [Bun](https://bun.sh) runtime. Handles authentication (JWT), booking management, payments (Razorpay), phone call masking (Twilio), email (Zoho SMTP), file storage (Cloudflare R2), and push notifications (Firebase Cloud Messaging).

- **Port:** `3001`
- **Runtime:** Bun ≥ 1.3
- **Database:** PostgreSQL via Prisma (schema in `packages/db`)

---

## Prerequisites

- [Bun](https://bun.sh) ≥ 1.3 — `curl -fsSL https://bun.sh/install | bash`
- [Docker](https://docker.com) — to run local PostgreSQL
- Accounts/credentials for the external services listed below

---

## External services

| Service | Purpose | Required for local dev? |
|---|---|---|
| **Firebase** | Push notifications | Yes — needs `service-account.json` |
| **Twilio** | Phone number masking for call bookings | Optional (set `SKIP_TWILIO_VALIDATION=true`) |
| **Razorpay** | Payment gateway | Yes (test keys work) |
| **Zoho SMTP** | Transactional email | Optional (email features won't work without it) |
| **Cloudflare R2** | File/image storage (S3-compatible) | Optional (uploads won't work without it) |
| **Google Maps API** | Distance calculation for field visits | Yes (booking creation uses it) |

**Firebase service account:**  
Download `service-account.json` from the Firebase console (Project settings → Service accounts → Generate new private key) and place it at `apps/api/service-account.json`. This file is gitignored — never commit it.

---

## Environment variables

Copy the example file and fill in your values:

```bash
cd apps/api
cp .env.example .env
```

| Variable | Description |
|---|---|
| `ADMIN_EMAIL` | Seed admin account email |
| `ADMIN_PASSWORD` | Seed admin account password |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `PORT` | API listen port (default `3001`) |
| `API_BASE_URL` | Public base URL of the API (used in Twilio callbacks and emails) |
| `R2_ACCOUNT_ID` | Cloudflare account ID |
| `R2_ACCESS_KEY_ID` | R2 access key |
| `R2_SECRET_ACCESS_KEY` | R2 secret key |
| `R2_BUCKET_NAME` | R2 bucket name |
| `R2_PUBLIC_URL` | Public CDN URL for the R2 bucket |
| `ZOHO_SMTP_HOST` | SMTP host (e.g. `smtp.zoho.in`) |
| `ZOHO_SMTP_PORT` | SMTP port (e.g. `587`) |
| `ZOHO_SMTP_USER` | SMTP login email |
| `ZOHO_SMTP_PASS` | SMTP app password |
| `ZOHO_SMTP_FROM` | Sender address |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key (Distance Matrix) |
| `COST_PER_KM` | Travel cost per km for field visits (e.g. `3`) |
| `TWILIO_ACCOUNT_SID` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Twilio auth token |
| `TWILIO_PHONE_NUMBER` | Twilio phone number (E.164 format, e.g. `+91XXXXXXXXXX`) |
| `SKIP_TWILIO_VALIDATION` | Set `true` in local dev to bypass webhook signature checks |

---

## Local dev setup

```bash
# 1. From the repo root — start local PostgreSQL
docker compose -f docker/docker-compose.yml up -d
# Postgres: postgresql://croply:croply@localhost:5432/croply

# 2. Run database migrations
cd packages/db
npm run db:migrate

# 3. (Optional) Seed the database
cd apps/api
npm run db:seed

# 4. Start the API in watch mode
cd apps/api
bun run dev
# → http://localhost:3001
```

> **Twilio webhooks locally:** Call-booking webhooks require a publicly reachable URL. Use [ngrok](https://ngrok.com) (`ngrok http 3001`) and point `API_BASE_URL` to the ngrok HTTPS URL. Or set `SKIP_TWILIO_VALIDATION=true` to bypass signature validation entirely during development.

---

## Scripts

| Script | Description |
|---|---|
| `bun run dev` | Start with hot reload (`--watch`) |
| `bun run build` | Type-check only (`tsc --noEmit`) |
| `bun run start` | Start without watch |
| `npm run db:seed` | Seed the database |

---

## Project structure

```
apps/api/src/
├── index.ts          # Express app setup, middleware, route registration
├── controllers/      # Request handlers (account, booking, expert, farmer, …)
├── routes/           # Express route definitions
├── services/         # Business logic
├── middleware/        # Auth (JWT), Twilio signature validation
├── validators/        # Zod validation schemas
├── lib/              # External clients: Firebase, JWT, mailer, Razorpay, Twilio
└── seed.ts           # Database seed script
```

---

## Docker

The `docker/` directory at the repo root contains:

- `docker-compose.yml` — local PostgreSQL (user: `croply`, password: `croply`, db: `croply`, port: `5432`)
- `api/Dockerfile` — production image based on `oven/bun:1.3.10-slim`

Production deployments are handled by `.github/workflows/api-cd.yml` (builds Docker image → pushes to Docker Hub → deploys to EC2 via SSH).
