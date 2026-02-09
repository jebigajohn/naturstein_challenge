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
npx prisma db seed                             # Seed categories & services

# Development
npm run dev                                    # Start dev server (localhost:3000)
npm run build                                  # Production build
npm run lint                                   # ESLint
```

## Architecture

**Stack**: Next.js 16 (App Router) / React 19 / Prisma 7 / MariaDB 10.11 / Tailwind CSS 4

**Data flow**: All pages are `"use client"` components that fetch from API routes. No server components or server actions are used.

**Database connection** uses Prisma 7's driver adapter pattern — `PrismaMariaDb` from `@prisma/adapter-mariadb` takes a `mariadb://` connection string. The singleton in `src/lib/prisma.ts` is the single import point for all API routes.

**Two database URLs are required**: `DATABASE_URL` (mysql:// scheme, for Prisma Migrate CLI) and `MARIADB_URL` (mariadb:// scheme, for the runtime driver adapter).

### Key paths

- `src/lib/prisma.ts` — Prisma singleton (import `prisma` from here)
- `src/generated/prisma/` — Generated Prisma client (gitignored, regenerate with `npx prisma generate`)
- `prisma/schema.prisma` — Three models: Category → Service → Appointment (cascade deletes)
- `src/app/api/` — REST routes for categories and services (GET/POST on collection, GET/PUT/DELETE on `[id]`)
- `src/app/page.tsx` — Public 4-step booking wizard
- `src/app/admin/page.tsx` — Admin dashboard with category/service management

## Prisma 7 Specifics

- Schema uses `provider = "mysql"` with no `url` in datasource block (URL comes from `prisma.config.ts`)
- Import PrismaClient from `../generated/prisma/client` (no `.js` extension, not from `@prisma/client`)
- The adapter class is `PrismaMariaDb` (lowercase 'b' in Db)
- Migrations require root DB credentials for shadow database creation
- Seed script uses `node --import tsx` (configured in `prisma.config.ts`)
- Next.js 16 dynamic route params must be awaited: `const { id } = await params`
