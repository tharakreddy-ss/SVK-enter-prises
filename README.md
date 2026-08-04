# SVK ERP

Trading / wholesale ERP for SVK Enterprises.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma + SQLite (local)
- Auth.js (credentials)

## Setup

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Seeded login:** `admin@svk.local` / `admin123`

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run migrations |
| `npm run db:seed` | Seed admin + sample materials |
| `npm run db:studio` | Prisma Studio |

## MVP status

- Login + protected shell
- Materials CRUD (list / create / edit / activate)
- Dashboard stats from materials
- Customers, ledger, reports, users, settings — placeholders
