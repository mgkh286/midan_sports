# MIDAN — Sitemap

## Public (SSR, SEO-indexed)

```
/                                   Homepage
/activities                         All activities (search + filters + sort)
/activities/[slug]                  Activity detail
/sports                             All sports
/sports/[slug]                      Activities within a sport
/trainers                           All trainers
/trainers/[slug]                    Public trainer profile
/branches                           All branches/venues
/branches/[slug]                    Branch detail + venues + map
/about
/contact
/privacy-policy
/terms
/refund-policy
/cancellation-policy
/faq
```

## Auth

```
/auth/sign-up
/auth/sign-in
/auth/forgot-password
/auth/reset-password
/auth/verify-email
```

## Customer account (`/account`, auth required)

```
/account                            Overview
/account/bookings                   Upcoming / past / cancelled / waitlist
/account/bookings/[id]               Booking detail + QR
/account/payments
/account/invoices
/account/invoices/[id]
/account/reviews
/account/dependents                 Guardian: manage child profiles
/account/favorites
/account/notifications
/account/profile
/account/settings                   Password, consent, notification prefs
```

## Checkout

```
/checkout/[bookingId]
/checkout/[bookingId]/confirmation
```

## Trainer dashboard (`/trainer`, role = trainer)

```
/trainer                            Overview
/trainer/sessions                   Upcoming sessions
/trainer/calendar
/trainer/sessions/[id]/participants
/trainer/sessions/[id]/attendance
/trainer/reviews
/trainer/profile
```

## Admin dashboard (`/admin`, role-gated per §28 of the brief)

```
/admin                              KPIs, charts, alerts
/admin/activities            (list, create, edit, duplicate, archive)
/admin/activities/[id]/sessions
/admin/sports
/admin/categories
/admin/calendar
/admin/bookings
/admin/waitlist
/admin/users
/admin/trainers
/admin/branches
/admin/venues
/admin/payments
/admin/invoices
/admin/coupons
/admin/attendance
/admin/reviews
/admin/notifications
/admin/messages                     Contact form submissions
/admin/reports
/admin/media
/admin/pages                        CMS
/admin/settings                     General / Booking / Payment / Invoice / SEO / Legal
/admin/roles
/admin/audit-logs
```

## Utility

```
/404
/500
/maintenance
/api/webhooks/payment
/api/og/[type]/[id]                 Dynamic Open Graph images
```

## URL conventions

- Clean, slugged, human-readable: `/activities/beginner-swimming-doha`,
  never `/activity?id=1234`.
- Arabic is default (`/`), English is `?lang=en`-negotiated in Phase 1 via
  `Accept-Language`/user preference; a locale-prefixed route
  (`/en/activities/...`) is the planned Phase-2+ approach once i18n
  routing is wired up, to keep canonical URLs stable per locale.
