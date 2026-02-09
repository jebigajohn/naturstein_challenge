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

- **Booking page:** [http://localhost:3000](http://localhost:3000) — Public multi-step booking form
- **Admin panel:** [http://localhost:3000/admin](http://localhost:3000/admin) — CRUD management for categories & services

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

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Prisma 7** ORM with MariaDB driver adapter
- **MariaDB 10.11** via Docker
- **Tailwind CSS 4** for styling
