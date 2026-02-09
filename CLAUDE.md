# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Appointment booking system for Naturstein Valentin (gravestone/memorial company). German-language UI with admin CRUD backend and public multi-step booking frontend.

## Commands

```bash
# Database
docker compose up -d                           # Start MariaDB
DATABASE_URL="mysql://root:rootpassword@localhost:3306/naturstein" npx prisma migrate dev  # Run migrations (requires root)
npx prisma generate                            # Generate Prisma client (required before dev)
npx prisma db seed                             # Seed categories, services & employees

# Development
npm run dev                                    # Start dev server (localhost:3000)
npm run build                                  # Production build
npm run lint                                   # ESLint

# Testing
npm test                                       # Run Playwright tests (headless)
npm run test:ui                                # Run Playwright tests with UI
```

## Architecture

**Stack**: Next.js 16 (App Router) / React 19 / Prisma 7 / MariaDB 10.11 / Tailwind CSS 4

**Data flow**: All pages are `"use client"` components that fetch from API routes. No server components or server actions are used.

**Database connection** uses Prisma 7's driver adapter pattern — `PrismaMariaDb` from `@prisma/adapter-mariadb`. The singleton in `src/lib/prisma.ts` builds the connection string from `MARIADB_URL` or individual `DB_*` env vars (with local defaults).

**Environment variables**:
- `DATABASE_URL` (mysql:// scheme) — used by Prisma Migrate CLI
- `MARIADB_URL` (mariadb:// scheme) — runtime driver adapter (preferred)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — fallback individual params for deployment

### Key paths

- `src/lib/prisma.ts` — Prisma singleton (import `prisma` from here)
- `src/generated/prisma/` — Generated Prisma client (gitignored, regenerate with `npx prisma generate`)
- `prisma/schema.prisma` — Four models: Category → Service → Appointment ← Employee (cascade deletes on service, SetNull on employee)
- `src/app/api/` — REST routes for categories, services, employees, and appointments
- `src/app/page.tsx` — Public 5-step booking wizard (Category → Service → Employee → Date/Time → Confirmation)
- `src/app/admin/page.tsx` — Admin dashboard with category/service management

### Booking Flow

1. Select category → 2. Select service → 3. Select employee (or "Keine Präferenz") → 4. Pick date/time (blocked slots shown) → 5. Confirmation
- Appointments are saved with status `"confirmed"` via POST `/api/appointments`
- Conflict detection prevents double-booking the same employee at overlapping times
- Blocked slots are fetched via GET `/api/appointments?date=YYYY-MM-DD&employeeId=N`

## Prisma 7 Specifics

- Schema uses `provider = "mysql"` with no `url` in datasource block (URL comes from `prisma.config.ts`)
- Import PrismaClient from `../generated/prisma/client` (no `.js` extension, not from `@prisma/client`)
- The adapter class is `PrismaMariaDb` (lowercase 'b' in Db)
- Migrations require root DB credentials for shadow database creation
- Seed script uses `node --import tsx` (configured in `prisma.config.ts`)
- Next.js 16 dynamic route params must be awaited: `const { id } = await params`

## Testing

Playwright E2E tests in `tests/` directory. Tests run against a local dev server (auto-started).

- `tests/api.spec.ts` — API route tests (categories, employees, appointments CRUD, conflict detection)
- `tests/booking-flow.spec.ts` — Full booking wizard UI tests (5-step flow, back navigation, slot blocking)

Tests use far-future dates to avoid conflicts. The local database must be running and seeded.

## Deployment (Railway)

The app and database are both hosted on Railway, connected via GitHub repo.

- **App service**: Auto-detected as Next.js, builds with `npm run build` (includes `prisma generate`)
- **Database service**: MySQL on Railway

### Required env vars on Railway app service

- `DATABASE_URL` — `mysql://user:pass@host:port/db` (for Prisma Migrate)
- `MARIADB_URL` — `mariadb://user:pass@host:port/db` (for runtime adapter)

Or use individual params: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

The `@prisma/adapter-mariadb` is MySQL-compatible and works with Railway MySQL.
