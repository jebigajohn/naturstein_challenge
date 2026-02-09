# Naturstein Valentin — Terminbuchungssystem

Appointment booking system for Naturstein Valentin (gravestone/memorial company). Built with Next.js, Prisma ORM, MariaDB, and Tailwind CSS.

## Prerequisites

- Node.js 18+
- Docker & Docker Compose

## Setup

### 1. Start the database

```bash
docker compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create `.env` file

```env
DATABASE_URL="mysql://naturstein:naturstein@localhost:3306/naturstein"
MARIADB_URL="mariadb://naturstein:naturstein@localhost:3306/naturstein"
```

### 4. Run database migrations

```bash
DATABASE_URL="mysql://root:rootpassword@localhost:3306/naturstein" npx prisma migrate dev
```

> Note: Migrations require root access for shadow database creation.

### 5. Generate Prisma Client & seed data

```bash
npx prisma generate
npx prisma db seed
```

### 6. Start the development server

```bash
npm run dev
```

## Usage

- **Booking page:** [http://localhost:3000](http://localhost:3000) — Public 5-step booking wizard
- **Admin panel:** [http://localhost:3000/admin](http://localhost:3000/admin) — CRUD management for categories & services

## Booking Flow

1. Select a category (Beratung, Gestaltung, Service)
2. Select a service
3. Choose an employee (or "Keine Präferenz")
4. Pick date and time (blocked slots shown as unavailable)
5. Confirmation — appointment is saved as confirmed

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all active categories with services |
| POST | `/api/categories` | Create a new category |
| GET | `/api/categories/[id]` | Get a single category |
| PUT | `/api/categories/[id]` | Update a category |
| DELETE | `/api/categories/[id]` | Delete a category |
| GET | `/api/services` | List services (optional `?categoryId=` filter) |
| POST | `/api/services` | Create a new service |
| GET | `/api/services/[id]` | Get a single service |
| PUT | `/api/services/[id]` | Update a service |
| DELETE | `/api/services/[id]` | Delete a service |
| GET | `/api/employees` | List all active employees |
| GET | `/api/appointments?date=&employeeId=` | Get blocked time slots |
| POST | `/api/appointments` | Create appointment (409 on conflict) |

## Testing

```bash
npm test          # Run Playwright E2E tests (headless)
npm run test:ui   # Run with Playwright UI
```

Tests cover API routes (CRUD, conflict detection) and the full 5-step booking wizard UI.

Requires: local database running and seeded, Chromium installed (`npx playwright install chromium`).

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Prisma 7** ORM with MariaDB driver adapter
- **MariaDB 10.11** via Docker (local) / MySQL on Railway (production)
- **Tailwind CSS 4** for styling
- **Playwright** for E2E testing

## Deployment (Railway)

Both the app and database are hosted on Railway.

### Setup

1. Connect your GitHub repo to Railway
2. Add a **MySQL** service in your Railway project
3. Set these env vars on the **app service** (use the MySQL service's connection details):
   - `DATABASE_URL` — `mysql://user:pass@host:port/db`
   - `MARIADB_URL` — `mariadb://user:pass@host:port/db`
4. Run migrations: `DATABASE_URL=<your-url> npx prisma migrate deploy`
5. Deploy — Railway auto-detects Next.js and runs `npm run build`
