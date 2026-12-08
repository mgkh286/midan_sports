# MIDAN — Product & Software Architecture (Phase 1)

## 1. Product summary

MIDAN (ميدان) is a Qatar-first sports booking platform — not a landing page.
It manages activities, sessions, trainers, branches/venues, bookings,
payments, invoices, waitlists, attendance, notifications, and reviews, for
three actors: **Customer** (and their **Dependents**), **Trainer**, and
**Admin/Staff** (role-based).

The brand name, market (country/currency/timezone/phone code/tax) and
provider integrations (payment/SMS/email/maps) are **data, not code** — see
§6 Settings — so the same codebase can be re-branded or re-pointed at a
different Gulf market without a rebuild.

## 2. User roles

| Role | Access |
|---|---|
| `super_admin` | Full access, including Settings and Roles & Permissions |
| `admin` | Operational access to all modules except system-level settings |
| `manager` | Branch/venue scoped operational access |
| `trainer` | Own sessions, own participants, own attendance, own reviews only |
| `finance` | Payments, invoices, refunds, financial reports |
| `receptionist` | Bookings, attendance, front-desk actions |
| `customer` | Self-service: browse, book, pay, manage own bookings/dependents |

Permissions are granular (`activities.view`, `bookings.manage`,
`payments.refund`, ...) and stored in the DB (`Role`, `Permission`,
`RolePermission`), never inferred from the frontend. Every server action
re-checks authorization — hiding a button is not access control.

## 3. User journeys (validated against §83 of the brief)

1. **Guest → free booking**: search → activity detail → register → instant
   `Booking(status=confirmed)`, no checkout.
2. **Customer → paid booking**: activity → checkout (summary, promo code,
   payment method) → Payment Provider → webhook confirms → `Booking`
   flips to `confirmed` → `Invoice` generated.
3. **Full session → waitlist**: session `bookedSeats == capacity` → user
   joins `Waitlist`; a cancellation can notify the next person in line.
4. **Admin → publish**: create `Activity` → add one or more `Session`s →
   assign trainer/venue → status `draft → published`.
5. **Trainer → attendance**: trainer dashboard → today's session →
   participant list → mark `present/absent/late/excused` (QR or manual).
6. **Customer → review**: only after a session's `endAt` has passed AND
   the user has a `confirmed`/`completed` booking for it.

## 4. Booking safety (critical path)

Capacity is enforced **inside a database transaction**, not in the UI:

```
BEGIN
  SELECT session FOR UPDATE  -- row lock
  IF bookedSeats + requestedSeats > capacity → abort, offer waitlist
  INSERT booking, booking_participants
  UPDATE session.bookedSeats += requestedSeats
COMMIT
```

This prevents two users from taking the last seat simultaneously
(race condition / overbooking). Payment confirmation is equally
server-authoritative: a paid booking is only marked `confirmed` after a
verified webhook from the Payment Provider, never from a client-side
"success" redirect alone. Every payment write is idempotent (unique
`idempotencyKey` on `Payment`) to reject webhook/duplicate-request replays.

## 5. Layering (clean architecture)

```
src/app/            Next.js routes (UI + route handlers) — thin
src/components/      Presentational + composed UI (design system)
src/server/services/     Business logic (BookingService, PaymentService, ...)
src/server/repositories/ Data access (wraps Prisma; the only layer that queries the DB)
src/server/validation/   Zod schemas — the single source of truth for input shape
src/lib/             Cross-cutting: prisma client, settings, auth, cache
src/config/          Static fallback config (see §6)
src/types/           Shared TypeScript types
prisma/              Schema (ERD), migrations, seed
docs/                This documentation set
```

Rule: route handlers/Server Actions call **services**; services call
**repositories**; repositories are the only code that imports `prisma`
directly. Payment/SMS/Email/Maps are each behind a provider **interface**
(`src/server/services/payment/PaymentProvider.ts` etc., built out in later
phases) so swapping a vendor never touches booking/domain logic.

## 6. Settings (why the brand/market is reconfigurable)

`Setting { key, value: Json, group }` backs Admin > Settings. Examples
seeded for Qatar:

| key | value |
|---|---|
| `general.platformNameAr` | `ميدان` |
| `general.platformNameEn` | `MIDAN` |
| `general.country` | `QA` |
| `general.currency` | `QAR` |
| `general.timezone` | `Asia/Qatar` |
| `general.phoneCountryCode` | `+974` |
| `invoice.tax` | `{ enabled: false, label: null, rate: 0 }` |
| `payment.provider` | `mock` |

`src/lib/settings.ts` reads these at runtime with `src/config/site.ts` as
fallback only. No component should hardcode "MIDAN", "QAR", or "+974" —
they read through settings/config so a future rebrand or expansion to
another Gulf market is a data change, not a refactor.

## 7. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) + TypeScript | SSR/SEO for public pages, Server Actions for mutations, one codebase for site + dashboards |
| Styling | Tailwind CSS + CSS variable design tokens | Fast, consistent, brand fully swappable via `tokens.css` |
| Database | PostgreSQL | Relational integrity for bookings/payments/capacity — no ad-hoc JSON modeling |
| ORM | Prisma | Type-safe queries, migrations, matches the ERD in `schema.prisma` |
| Auth | NextAuth (credentials now, Google/Apple OAuth-ready) | Secure sessions, server-verified, extensible |
| Cache/Queue/Rate-limit | Redis (Phase 6+) | Reminders, notification queue, rate limiting on auth/booking endpoints |
| Object storage | S3-compatible (local disk in dev) | Activity images, invoice PDFs, media library |
| Payments | Provider-abstracted (`mock` in dev) | Qatar-available gateway (e.g. a PCI-compliant aggregator) pluggable without touching booking code; card data never touches our DB (tokenization only) |
| Background jobs | Queue worker (Phase 6+) | Reminders, emails, SMS, webhook retries |
| Testing | Vitest (unit/integration) + Playwright (E2E, later phase) | Critical paths: auth, booking, capacity, payment, coupons, permissions, cancellation |

## 8. Security posture (applies from Phase 1 onward)

- Passwords hashed with bcrypt; never logged.
- All authorization checks happen server-side (services), independent of
  what the UI renders.
- Input validated with Zod at every boundary (forms, route handlers).
- No secrets in source; `.env.example` documents required vars, actual
  values stay in `.env.local` / the hosting platform's secret store.
- Health/medical fields on `Dependent`/`BookingParticipant` are optional,
  collected only when an `Activity` is configured to require them, and are
  a separate, narrowly-scoped column — not bundled into a generic profile
  blob.
- `AuditLog` records who changed what (price, refund, capacity, user
  status, schedule) with old/new values, IP, and timestamp.
- `Consent` records privacy/terms/marketing acceptance with a version and
  timestamp, so policy changes don't retroactively misrepresent consent.

## 9. Scalability to mobile (iOS/Android)

Business logic lives in `src/server/services`, independent of the Next.js
route layer. Phase 8+ can expose the same services through a versioned
REST/JSON API consumed by native apps, without re-implementing booking,
capacity, or payment logic.
