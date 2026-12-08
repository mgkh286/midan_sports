# MIDAN — Development Roadmap

Each phase below was verified before moving on: `tsc --noEmit` clean,
`next build` clean, and the phase's critical path exercised against the
real seeded database (either via the actual HTTP flow with cookies, or
via a direct service-layer check for logic that's hard to drive through
Next.js Server Actions from the command line — e.g. the concurrent
overbooking test). See [`tests/`](../tests) for the committed suite.

- [x] **Phase 1 — Architecture, Database, Design System**
      Prisma ERD (30+ models), RBAC schema, Settings-driven config, Qatar
      seed data, Tailwind design tokens, brand concept, sitemap.
- [x] **Phase 2 — Public Website UI**
      Homepage (hero, sports grid, upcoming/most-booked/kids rails,
      trainers, branches, how-it-works, testimonials, stats, CTA),
      header/footer/mobile nav, real Unsplash imagery with alt text.
- [x] **Phase 3 — Authentication + User Account**
      NextAuth credentials sign-up/sign-in, account dashboard, profile,
      guardian/dependent (child profile) management, notifications center.
- [x] **Phase 4 — Activities, Search & Filters**
      `/activities` with sport/city/skill-level/free-only filters, sort,
      pagination, all backed by real Prisma queries (no mock data).
- [x] **Phase 5 — Booking System, Capacity, Waitlist**
      Transactional, row-locked booking (`SELECT ... FOR UPDATE`),
      verified against a 5-requests-for-3-seats race condition. Free
      activities confirm instantly; paid activities go to checkout.
      Waitlist join for full sessions.
- [x] **Phase 6 — Checkout, Payment Architecture, Invoices**
      `PaymentProvider` interface + mock adapter, idempotent payment
      processing (re-payment is a no-op, verified), coupon engine
      (percentage/fixed, usage limits, min purchase, max discount),
      invoice generation with configurable (off-by-default) tax.
- [x] **Phase 7 — Trainer Dashboard + Attendance**
      Trainer-scoped session/participant queries (a trainer can only see
      their own), present/absent/late/excused attendance marking.
- [x] **Phase 8 — Admin Dashboard**
      KPI dashboard with charts, activities CRUD with session management
      (create → add sessions → assign trainer → publish, verified
      end-to-end with audit trail), bookings/users lists, settings tied
      to the `Setting` table, audit log viewer.
- [x] **Phase 9 — Notifications, Reviews, Reports**
      In-app notification center, review submission gated to
      completed-and-owned bookings, admin financial report with CSV
      export.
- [x] **Phase 10 — Security, Tests, Optimization, Deployment**
      Security headers, rate limiting on auth/booking, audit logging,
      committed Vitest suite (12 tests against a real database covering
      capacity/coupons/payment-idempotency/authorization), Dockerfile +
      docker-compose, deployment/migration/backup guidance in the README.

## What's intentionally out of scope in this pass

Built honestly rather than padded: the following brief items are **not**
implemented yet, tracked here rather than silently skipped.

- **Admin UI** for: trainers, branches/venues, coupons, media library,
  CMS pages, roles & permissions editor, attendance (admin-side),
  review moderation, messages/contact inbox, notification composer.
  The data model and services for most of these exist (`Branch`,
  `Venue`, `Coupon`, `Page`, `Media`, `ContactMessage` are all real
  Prisma models); only the admin screens are missing.
- **Real payment gateway.** Only the `mock` provider is implemented;
  `PaymentProvider` is designed so a Qatar-available gateway adapter
  slots in without touching booking/checkout code.
- **Redis** — the rate limiter and any future caching/queue/reminder
  system currently run in-process; fine for one instance, not for a
  scaled-out deployment.
- **Background jobs** for scheduled reminders (24h/2h before an
  activity) and outbound email/SMS — the `Notification` model and
  in-app channel work; email/SMS provider adapters and a job scheduler
  are not wired up.
- **Locale-prefixed English routes** (`/en/...`) — Arabic RTL is the
  implemented default; the data model carries English fields
  everywhere (`titleEn`, `nameEn`, ...) but there's no English route
  tree yet.
- **PWA manifest/icons**, **native map embed** (branch pages don't
  render an interactive map yet, though lat/lng are stored), **social
  share buttons**, **QR-camera scanning UI** for trainer attendance
  (the QR token and lookup-by-token exist; only the camera-scan UI is
  missing — manual marking works today).
- **Playwright E2E** — the 6 user flows in the brief's §83 were
  verified manually against the real running app + database during
  development; they are not yet automated as Playwright specs.

## Next steps, roughly in priority order

1. Branches/venues admin CRUD (public branch pages already read real
   data; only admin editing is missing).
2. A real payment gateway adapter behind the existing interface.
3. Redis-backed rate limiting + a background job runner for reminders.
4. Playwright specs for the six flows in brief §83.
