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

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Prisma 7** ORM with MariaDB driver adapter
- **MariaDB 10.11** via Docker
- **Tailwind CSS 4** for styling

## Deployment (Vercel + Railway)

### Railway (Database)

1. Create a MySQL service on Railway
2. Note the connection details (host, user, password, database, port)

### Vercel (App)

1. Push to GitHub and connect the repo to Vercel
2. Set environment variables in Vercel project settings:
   - `DATABASE_URL` — `mysql://user:pass@host:port/db` (for Prisma Migrate)
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — individual connection params
3. Run `npx prisma migrate deploy` to apply migrations to production
4. Deploy — Vercel auto-detects Next.js
