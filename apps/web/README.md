# Croply Web

Next.js app serving both the **public marketing/landing site** and the **user-facing dashboard**. Uses MDX for content-heavy pages (blog, docs-style content).

- **Port:** `3000`
- **Framework:** Next.js 16.2 (App Router), React 19
- **Styling:** Tailwind CSS 4

---

## Tech stack

| Library | Purpose |
|---|---|
| Next.js 16.2 | Framework (App Router) |
| React 19 | UI |
| Tailwind CSS 4 + PostCSS | Styling |
| MDX (`@next/mdx`) | Content pages |
| Recharts | Charts/data visualization |
| Lucide React | Icons |
| gray-matter | Markdown front-matter parsing |
| react-device-mockup | Device frame mockups for landing pages |

---

## Environment variables

Create `apps/web/.env.local` with the following:

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Croply API | `http://localhost:3001` |

```bash
# Local dev (pointing to local API)
echo 'NEXT_PUBLIC_API_URL=http://localhost:3001' > apps/web/.env.local
```

---

## Local dev setup

From the repo root (dependencies already installed via `npm install`):

```bash
cd apps/web
npm run dev
# → http://localhost:3000
```

Or run it alongside all other apps from the repo root:

```bash
# In repo root
npm run dev
```

---

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (strict — `--max-warnings 0`) |
| `npm run check-types` | TypeScript type-check |

---

## Project structure

```
apps/web/
├── app/              # Next.js App Router pages and layouts
├── components/       # Shared React components
├── content/          # MDX content files (blog posts, static pages)
├── lib/              # Utilities and helpers
├── public/           # Static assets
├── next.config.js    # Next.js config (MDX + image domains)
└── middleware.ts     # Next.js middleware
```
