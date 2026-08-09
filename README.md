# SVK ERP

Trading / wholesale ERP for SVK Enterprises (MongoDB + Prisma + Next.js).

## Setup

```bash
npm install
# set DATABASE_URL + AUTH_SECRET in .env.local (see .env.example)
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Seeded logins**

| Email | Password | Role |
| --- | --- | --- |
| `superadmin@svk.local` | `superadmin123` | SUPER_ADMIN |
| `admin@svk.local` | `admin123` | ADMIN |

## Vercel

1. Set env vars: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`
2. Allow Vercel IPs (or `0.0.0.0/0` for demos) in Atlas → Network Access
3. Deploy — `npm run build` runs Prisma generate + **seed** (upserts demo users) + Next build

If an old preview was deployed before users existed, redeploy or run:

```bash
npm run db:seed
```

against the same `DATABASE_URL` as Vercel.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Generate client, seed users, production build |
| `npm run db:seed` | Upsert admin users + sample materials |
| `npm run db:check` | Verify DB connection + list users |
| `npm run db:studio` | Prisma Studio |
