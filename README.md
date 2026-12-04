# Collegegram

An Instagram-style social media platform (posts, stories, follows, comments, chat and more), built as a full-stack TypeScript monorepo.

**Live demo:** https://collegegram.ir

Built by team **Tangerines** during Rahnema College's Software Development Bootcamp, working in Agile/Scrum sprints under senior mentorship.

## Features

- **Authentication:** registration with email verification, password login (JWT), email-OTP login, password reset
- **Profiles:** edit profile and avatar, private accounts, 5 profile views for other users (public, followed, close friend, private, blocked)
- **Posts:** multi-image posts (up to 10 images), hashtags, editing, saving, sharing
- **Stories:** auto-expiring stories with viewer lists and close-friends visibility
- **Engagement:** likes and comments with replies, comment likes, option to disable comments
- **Social graph:** follow requests, followers/following lists, close friends, block/unblock
- **Discovery:** home feed with infinite scroll, explore grid, hashtag pages, search history
- **Notifications:** follows, requests, likes, comments and replies
- **Chat:** 1:1 messaging with text, images, shared posts and unread counts (updated via polling)

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, React Hook Form, Zod, Tailwind CSS |
| Backend | Node.js, Express 5, TypeScript, Zod, JWT, Multer, Nodemailer, express-rate-limit |
| Database | PostgreSQL 16, Drizzle ORM (SQL migrations) |
| Testing | Vitest, Supertest |
| DevOps | Docker, Docker Compose, Nginx, GitLab CI |
| API docs | OpenAPI / Swagger UI |

## Architecture

```
apps/
├── api/   Express API: routes → services → repositories (Drizzle + PostgreSQL)
└── web/   React single-page app, served by Nginx in production
```

- **Layered backend:** routes handle HTTP and validation, services hold business rules (visibility, blocking, access control), repositories hold the SQL.
- **Database:** 19 tables managed with versioned Drizzle migrations in `apps/api/drizzle`.
- **Docker Compose services:** `db` (PostgreSQL), `mailpit` (local mail inbox), `migrate` (runs migrations once), `api`, `web` (Nginx serving the app and proxying `/api`).
- **Production deployment:** `scripts/deploy.sh` builds the images, waits for the database, creates a verified backup, runs migrations, and checks container health.

## Security Highlights

- OTP codes are generated with `crypto.randomInt`, stored as HMAC-SHA256, compared in constant time, limited to 5 attempts, and single-use.
- Rate limiting on login, OTP and other sensitive endpoints.
- Request validation with Zod; upload type and size checks.
- Nginx security headers (CSP, `X-Frame-Options`, `nosniff`); containers run with dropped capabilities and a read-only web filesystem.

## Getting Started

### Option 1: Docker (recommended)

Requires Docker with Docker Compose.

```bash
git clone https://github.com/mjavad-dev/collegegram.git
cd collegegram

cp deploy.env.example .env
# edit .env: set POSTGRES_PASSWORD, JWT_SECRET, OTP_SECRET (replace every CHANGE_ME)
# and set APP_URL (e.g. http://localhost)

docker compose up -d --build
```

- App: http://localhost (change the port with `WEB_PORT` in `.env`)
- Mailpit (verification and OTP emails): http://localhost:8025

Migrations run automatically through the `migrate` service. The Swagger UI is disabled behind Nginx; use the local setup below to browse it.

### Option 2: Local development

Requires Node.js 22+ and a running PostgreSQL instance.

```bash
# API
cd apps/api
cp .env.example .env     # adjust DATABASE_URL and secrets
npm ci
npm run db:migrate
npm run dev              # http://localhost:4000, Swagger UI at /api/docs

# Web (in a second terminal)
cd apps/web
cp .env.example .env
npm ci
npm run dev              # http://localhost:5173 (proxies /api to port 4000)
```

To receive emails locally, run Mailpit (`docker run -p 1025:1025 -p 8025:8025 axllent/mailpit`) and open http://localhost:8025.

## Scripts

| Location | Command | Purpose |
| --- | --- | --- |
| `apps/api` | `npm run dev` | Start the API with hot reload |
| `apps/api` | `npm test` | Run the test suite (needs PostgreSQL and the env vars from `.env.example`) |
| `apps/api` | `npm run typecheck` | TypeScript type check |
| `apps/api` | `npm run db:generate` / `db:migrate` | Generate / apply Drizzle migrations |
| `apps/web` | `npm run dev` | Start the Vite dev server |
| `apps/web` | `npm run lint` / `npm run build` | Lint and production build |

## Testing and CI

The API has 130+ automated tests (Vitest and Supertest) covering authentication, OTP, registration, follow and block rules, chat, and post sharing. The GitLab CI pipeline runs migrations, type checks and tests for the API, plus lint and build for the web app.

## Team

- Mohammad Javad Rezaei ([@mjavad-dev](https://github.com/mjavad-dev))
- Sahar Khamseh
- Reyhaneh Ranjbar
- Mozhdeh Firoozbakht
