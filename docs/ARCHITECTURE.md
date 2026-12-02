# homly — Initial architecture

## Guiding approach
Start with a modular monolith: one web application and a clearly separated domain layer. This keeps the MVP fast to build without blocking future service separation.

## Proposed stack
- **Web:** Next.js App Router + TypeScript.
- **UI:** Tailwind CSS with reusable, accessible components.
- **Validation:** Zod at application boundaries.
- **Database:** PostgreSQL.
- **Data access:** typed server-side data layer; avoid direct database access from client components.
- **Authentication:** select a provider after confirming account, role, and launch-market requirements.
- **File storage:** private-by-default object storage for host uploads, with controlled delivery for approved listing media.
- **Payments:** select a marketplace-capable provider after validating country support, onboarding, refunds, and payouts.
- **Testing:** unit tests for domain rules and integration/e2e tests for search and booking flows.

These are proposed defaults, not production integrations. Validate providers before introducing credentials or payment data.

## Domain modules
- **Identity:** users, sessions, roles, host/guest profiles.
- **Listings:** properties, rooms, amenities, media, policies, location.
- **Availability:** calendars, blocked dates, capacity.
- **Pricing:** nightly rates, fees, taxes, discounts, quote snapshots.
- **Bookings:** reservation lifecycle and immutable price snapshots.
- **Payments:** payment intents, refunds, host payouts, reconciliation.
- **Reviews:** eligible post-stay reviews.
- **Operations:** moderation, support, audit events.

## Important data rules
- Store timestamps in UTC; render them in the property's local timezone.
- Store money as integer minor units plus ISO currency code. Never use floating-point arithmetic for money.
- A booking retains a price snapshot so later listing-price changes do not rewrite historical reservations.
- Availability checks and reservation creation must be transaction-safe to prevent double booking.
- Enforce authorization on the server for every host, guest, and admin operation.
- Keep secrets in environment variables; commit only placeholder values in `.env.example`.
- Record sensitive administrative actions in an audit log.

## Initial project structure
```text
homly/
  docs/
    ARCHITECTURE.md
    BRAND.md
    PRODUCT_BRIEF.md
  src/
    app/
    components/
    features/
    lib/
  public/
  .env.example
  README.md
```

## Suggested implementation sequence
1. App scaffold, global styles, responsive shell, and design tokens.
2. Landing page and reusable navigation/search components using mock data.
3. Search results and property detail pages.
4. Authentication and guest/host roles.
5. Listing management and availability.
6. Booking quote and reservation lifecycle.
7. Payment integration after marketplace and compliance review.
8. Admin operations, monitoring, and production hardening.

## Security baseline
Validate untrusted input on the server; use least-privilege access and role checks; never expose service-role keys or payment secrets to the browser; rate-limit authentication and booking endpoints; avoid storing raw card details; and define privacy, retention, and deletion policies before public launch.
