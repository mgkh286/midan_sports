# MIDAN — Database ERD

The executable source of truth is [`prisma/schema.prisma`](../prisma/schema.prisma)
(30+ models — RBAC, catalog, booking, payments, attendance, CMS, audit).
This doc is the readable map of the core booking flow — the part that
must be correct for the platform to be trustworthy.

```mermaid
erDiagram
    USER ||--o{ DEPENDENT : "guardian of"
    USER ||--o{ BOOKING : makes
    USER }o--o{ ROLE : "has (via UserRole)"
    TRAINER ||--o{ SESSION : leads
    TRAINER }o--o{ SPORT : "specializes in"
    SPORT ||--o{ ACTIVITY : categorizes
    BRANCH ||--o{ VENUE : contains
    VENUE ||--o{ SESSION : hosts
    ACTIVITY ||--o{ SESSION : "occurs as"
    SESSION ||--o{ BOOKING : "booked via"
    SESSION ||--o{ WAITLIST : "overflow to"
    BOOKING ||--o{ BOOKING_PARTICIPANT : includes
    BOOKING_PARTICIPANT }o--o| DEPENDENT : "is (optional)"
    BOOKING ||--o{ PAYMENT : "paid via"
    BOOKING ||--o| INVOICE : produces
    BOOKING }o--o| COUPON : "discounted by"
    SESSION ||--o{ ATTENDANCE : records
    BOOKING_PARTICIPANT ||--o{ ATTENDANCE : "attends as"
    BOOKING ||--o{ REVIEW : "reviewed after completion"
```

## Cardinality notes that matter operationally

- **Activity → Session is 1‑to‑many.** A course date is never a text
  field on Activity — it's a real row with its own `capacity`,
  `bookedSeats`, `venue`, and `trainer`, so a single Activity ("Beginner
  Swimming") can run many independently-scheduled Sessions.
- **Session.bookedSeats is only ever mutated inside a DB transaction**
  that re-checks `bookedSeats + requested <= capacity` under a row lock —
  see `docs/ARCHITECTURE.md §4`. This is the one invariant the whole
  booking system depends on.
- **BookingParticipant.userId XOR dependentId**: a participant is either
  the account holder or one of their registered `Dependent` children —
  enforced in the validation layer (`src/server/validation`), since a
  child cannot itself hold payment or a login.
- **Payment is 1‑to‑many off Booking** (not 1‑to‑1) to support partial
  refunds and retried failed payments without losing the audit trail;
  `Payment.idempotencyKey` is unique to make webhook replays safe.
- **Coupon usage** is tracked per-user (`CouponUsage`, unique per
  booking) so `usagePerUser` limits are enforceable without recounting
  bookings.
- **Attendance is unique per (session, participant)** — one status per
  person per session, with `method` (`qr`/`manual`) and `recordedByUserId`
  kept for the audit trail.

## Everything else

RBAC (`Role`, `Permission`, `RolePermission`, `UserRole`), catalog
(`Sport`, `Category`, `Trainer`, `TrainerQualification`, `Branch`,
`Venue`), commerce (`Coupon`, `CouponUsage`, `Invoice`, `InvoiceItem`,
`Refund`), engagement (`Review`, `Favorite`, `RecentlyViewed`,
`Notification`, `NotificationPreference`), and platform (`Setting`,
`Page`, `Media`, `ContactMessage`, `AuditLog`, `Consent`) are all defined
in the schema with proper foreign keys and indexes — no JSON-blob
modeling of relational data.
