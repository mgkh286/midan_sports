# MIDAN (ميدان) — Qatar Sports Booking Platform

A Web Application for booking sports courses, activities, and workshops
in Qatar — activities, sessions, trainers, branches/venues, bookings,
payments, invoices, waitlists, attendance, and reviews, across three
surfaces: the public site, a customer account, a trainer dashboard, and
an admin dashboard.

See [`docs/ROADMAP.md`](docs/ROADMAP.md) for phase-by-phase status and
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for how it's built.

## Stack

Next.js 14 (App Router, TypeScript, Server Actions) · Tailwind CSS ·
PostgreSQL · Prisma · NextAuth · Vitest

## Getting started

```bash
cp .env.example .env.local     # fill in DATABASE_URL at minimum
npm install
npm run db:generate            # generate the Prisma client
npm run db:push                # create the schema in your Postgres DB
npm run db:seed                # Qatar demo data: sports, branches, trainers, activities
npm run dev                    # http://localhost:3000
```

Requires a local or remote PostgreSQL instance. `DATABASE_URL` in
`.env.local` follows `postgresql://user:password@host:5432/db`.

### Demo accounts (seeded)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@midan.qa` | `ChangeMe123!` |
| Trainer | `ahmed.trainer@midan.qa` | `Trainer123!` |
| Customer | `sara.almansoori@example.qa` | `Customer123!` |

Change or remove these before any non-local deployment.

## Environment variables

See [`.env.example`](.env.example) — every integration (payments, email,
SMS, storage, maps) is provider-abstracted and configured via env vars;
no vendor credentials are ever hardcoded in source.

## Database

- Schema/ERD: [`prisma/schema.prisma`](prisma/schema.prisma), narrated in [`docs/DATABASE_ERD.md`](docs/DATABASE_ERD.md)
- Seed data (Qatar): [`prisma/seed.ts`](prisma/seed.ts)
- Migrations: `npm run db:migrate` (dev) — creates a migration file under
  `prisma/migrations/` and applies it. Use `prisma migrate deploy` in
  production instead of `db push`.

## Testing

```bash
npm test
```

Runs against a real Postgres database (`DATABASE_URL`), not mocks —
each test builds its own isolated fixtures (`tests/helpers/fixtures.ts`)
and cleans up after itself, so it's safe to run against the same
database as `npm run dev`. Covers the critical paths called out in the
brief: transactional booking capacity (including a concurrent-request
overbooking check), free vs. paid booking status, coupon math (including
`maxDiscount`/`minPurchase` edge cases), payment idempotency and decline
handling, and the review/authorization boundaries (own-booking-only,
completed-only, trainer-scoped queries).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / run |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:studio` | Prisma Studio (visual DB browser) |
| `npm test` | Vitest, against a real database |

## Project structure

```
src/app/                 Routes (App Router) — (public), account, trainer, admin, auth, checkout
src/components/          UI components (design system + feature components)
src/server/services/     Business logic (booking, payment, coupon, invoice, audit, review)
src/server/repositories/ Data access (Prisma lives only here)
src/server/validation/   Zod schemas
src/lib/                 prisma client, settings resolver, auth, session helpers, rate limiter
src/config/              Static fallback config (brand/market defaults)
prisma/                  Schema, migrations, seed
tests/                   Vitest suite + fixtures
docs/                    Architecture, sitemap, brand, roadmap, image prompts
```

## Market configuration

Default market is **Qatar**: currency `QAR`, timezone `Asia/Qatar`, phone
country code `+974`. These are **Settings data** (`Setting` table,
editable from Admin > Settings → General), not hardcoded — see
[`docs/ARCHITECTURE.md §6`](docs/ARCHITECTURE.md#6-settings-why-the-brandmarket-is-reconfigurable).

## Security

- Passwords hashed with bcrypt; sessions via NextAuth JWT.
- Every authorization check happens server-side (`requireUser`/`requireRole`
  in `src/lib/session.ts`, plus repository queries scoped by the actor's
  own id — e.g. a trainer's session queries are filtered by their own
  `trainerId`), never inferred from what the UI hides.
- Input validated with Zod at every form/action boundary.
- In-memory rate limiting on sign-in, sign-up, and booking creation
  (`src/lib/rate-limit.ts`) — noted in-code as needing a Redis-backed
  implementation for a multi-instance deployment.
- Security headers set in `next.config.mjs` (frame/content-type/referrer/
  permissions policy).
- Sensitive admin actions (price changes, status changes, session
  delete, settings updates) are recorded in `AuditLog` with old/new
  values — viewable at `/admin/audit-logs`.
- Card numbers are never stored — the `PaymentProvider` abstraction
  (`src/server/services/payment/`) returns only a provider reference.

## Deployment

### Docker

```bash
cp .env.example .env        # NEXTAUTH_SECRET is required
docker compose up --build
```

`docker-compose.yml` runs Postgres + the app (multi-stage `Dockerfile`,
Next.js `output: "standalone"`). Run migrations once against the
container's database with `DATABASE_URL` pointed at it:
`npx prisma migrate deploy && npx tsx prisma/seed.ts` (seed is optional).

### Migration strategy

Use `prisma migrate dev` locally to generate migration files, commit
them, and run `prisma migrate deploy` in CI/CD before starting the new
app version — never `db push` against a production database (it can't
be reviewed as a diff and doesn't track history).

### Backup strategy

Take a `pg_dump` (or your hosting provider's managed Postgres backup)
on a schedule that matches your recovery-point tolerance — daily at
minimum, since bookings/payments are the source of truth for money
already collected. Test the restore path, not just the backup job.

### Media/object storage

`STORAGE_PROVIDER` in `.env.example` is provider-abstracted (`local` for
dev). Point it at S3/R2 in production so uploaded activity images and
generated invoice PDFs survive container restarts/redeploys.

### Logging

Server-side errors are currently `console.error`'d at the call site
(searchable in your platform's log aggregator — e.g. `docker logs`,
or your host's log stream). For production, pipe stdout/stderr to a log
aggregator (or add a structured logger) rather than relying on raw
console output.

## Docs

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — architecture, roles, journeys, booking-safety, stack, security
- [`docs/SITEMAP.md`](docs/SITEMAP.md) — full route map
- [`docs/DATABASE_ERD.md`](docs/DATABASE_ERD.md) — entity relationships and the invariants that matter
- [`docs/BRAND.md`](docs/BRAND.md) — brand concept, logo, design tokens
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phased delivery plan and current scope
- [`docs/image-prompts/`](docs/image-prompts) — generation prompts for logo/hero/activity imagery
