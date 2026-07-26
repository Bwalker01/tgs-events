# The Grand Strategium — Events & Bookings

Booking system for a game store's weekly game nights and special events:
public calendar, self-serve signup, self-serve manage/cancel, a shop-owner
admin (games + organiser links), and a per-game organiser admin (events +
signups). Built from the design prototype at `uploads/Booking Prototype.dc.html`
and the spec in `uploads/game-store-booking-system-design-doc.md`.

## Structure

An npm-workspaces monorepo split into a frontend and a backend that never
share a database connection:

```
apps/web      Next.js (App Router, TypeScript) — no DB access at all.
              Every page fetches from apps/api over HTTP.
apps/api      Express + TypeScript — owns Prisma/PostgreSQL exclusively.
              All business logic and auth checks live here.
packages/shared   Pure formatting helpers + API types used by both.
```

In dev, `apps/web`'s `next.config.ts` proxies `/api/*` to the backend
(`BACKEND_URL`, default `http://localhost:4000`), so the browser only ever
talks to one origin (`:3000`) — cookies stay simple `httpOnly`/`SameSite=Lax`
with no CORS. Deploy both the same way: behind one domain, frontend at `/`
and the API reverse-proxied at `/api`.

### Admin auth

`/admin` (shop-owner login) is enforced entirely server-side, with no
client-side bypass: `apps/web/src/app/admin/page.tsx` asks the backend
whether the request's session cookie is valid *before* building any admin
markup — an unauthenticated request gets back HTML containing only the
login form, never the dashboard or its data. The backend
(`apps/api/src/routes/admin.ts`) independently re-checks every
`/api/admin/*` call against a real, expiring `AdminSession` row in Postgres
(not a static password-derived cookie), so a request that bypassed the
frontend entirely still gets a 401.

## Getting started

1. Have a Postgres instance reachable locally (any running server works —
   Postgres.app, Docker, a native install, etc.).
2. Set `apps/api/.env`: `DATABASE_URL` (connection string) and
   `ADMIN_PASSWORD` (change the dev default before deploying anywhere real).
   `apps/web/.env` already points `BACKEND_URL` at `http://localhost:4000`.
3. Install dependencies and start both apps:

   ```bash
   npm install
   npm run dev
   ```

   `npm install` generates the Prisma client for `apps/api`; `npm run dev`
   starts both apps together (via `concurrently`) — the API applies any
   pending migrations first (`predev`, safe to run every time). Open
   [http://localhost:3000](http://localhost:3000) for the public calendar.
   `/admin` is the shop-owner login; each game's organiser link
   (`/organise/<token>`) is generated when the game is created and shown
   (with a copy button) in `/admin`.

   If the database is brand new (no tables yet), create the first migration
   by hand once — `predev` only *applies* existing migrations, it doesn't
   create one:

   ```bash
   cd apps/api && npx prisma migrate dev --name init && cd ../..
   npm run db:seed   # optional: sample games, events, signups
   ```

Other useful commands (all proxy to `apps/api`):

```bash
npm run db:seed     # (re-)populate sample data — safe to run on an empty DB
npm run db:studio   # browse/edit the database in Prisma Studio
```

## Payments

Real card payments go through SumUp's Hosted Checkout. No SumUp credentials
are configured yet, so "Pay now" falls back to a mock checkout at
`/pay/[token]` (served by `apps/web`) that simulates a successful payment
without touching real card data. To go live, set `SUMUP_API_KEY` and
`SUMUP_MERCHANT_CODE` in `apps/api/.env` and wire up signature verification
in `apps/api/src/routes/webhooks.ts` — see the comments in
`apps/api/src/sumup.ts` for the integration points.

## Data model

See `apps/api/prisma/schema.prisma`. Spaces are a fixed reference list
seeded once; games hold a shared unguessable organiser token; both
recurring (weekly, open-seating) and special (capacity + optional price)
events live in one `Event` table, matching the design doc's model.
`AdminSession` backs the shop-owner login (see Admin auth above).
