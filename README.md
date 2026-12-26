# Cinematic Travels — Full-Stack Travel Management Web Application

Cinematic Travels is a full-stack travel management platform built by upgrading the original static HTML/CSS/JS website while strictly preserving its dark cinematic navy-blue UI/UX (`#050B18` / `#0B1628`), typography, glassmorphism, animations, and scroll-controlled background video engine.

## Architecture

- **Frontend (`frontend/`)**: Next.js 15 (App Router), React 19, TypeScript, TanStack Query, React Hook Form + Zod, Axios, and the original `styles.css` + `ScrollProgressAndVideo` engine.
- **Backend (`backend/`)**: NestJS 11, TypeScript, Prisma ORM, PostgreSQL, Argon2 password hashing, HTTP-only JWT cookies + RBAC guards, Helmet, Throttler rate limiting, Nodemailer notifications, Redis cache (with graceful in-memory fallback), and Swagger/OpenAPI.
- **Original Static Reference**: Original `index.html`, `css/`, `js/`, `assets/`, and `Source/` are preserved untouched at the repository root.

## Project Structure

```text
Travel Website/
├── frontend/                  # Next.js App Router + React + TypeScript
│   ├── app/                   # /, /login, /register, /destinations/[slug], /packages, /packages/[slug], /profile, /admin
│   ├── components/            # Landing sections, Navbar, Footer, Video engine, Admin panels
│   ├── hooks/                 # AuthContext & hooks
│   ├── services/              # REST API client wrappers
│   ├── lib/                   # Axios config, media URL resolver, smooth scroll helper
│   ├── types/                 # Shared TypeScript interfaces
│   ├── public/                # Preserved images & scroll-controlled video asset
│   └── styles/                # Original styles.css + app-pages.css
├── backend/                   # NestJS + Prisma + PostgreSQL
│   ├── prisma/                # schema.prisma (12 models), migrations, seed.ts
│   └── src/                   # auth, users, destinations, packages, bookings, payments, inquiries, reviews, notifications, content, admin, common, prisma
├── .github/workflows/ci.yml   # GitHub Actions CI
├── docker-compose.yml         # PostgreSQL, Redis, NestJS backend, Next.js frontend
└── README.md
```

## Prerequisites

- Node.js LTS (`>= 20`) and `npm`
- PostgreSQL (`>= 15`) running locally (or Docker Desktop)
- Optional: Redis and SMTP credentials

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure:

- `DATABASE_URL`: PostgreSQL connection string (`postgresql://postgres:postgres@localhost:5432/cinematic_travels?schema=public`)
- `JWT_SECRET`: Strong secret for JWT signing
- `FRONTEND_URL`: `http://localhost:3000`
- `DEFAULT_PAYMENT_PROVIDER`: `STRIPE` or `PAYHERE`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`: Optional Stripe test keys
- `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_SANDBOX`: Optional PayHere sandbox keys
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: Optional Nodemailer SMTP credentials
- `ENABLE_REDIS`, `REDIS_URL`: Optional Redis cache toggle

### Frontend (`frontend/.env.local`)

- `NEXT_PUBLIC_API_URL=http://localhost:4000/api`

## Local Setup & Execution

1. **Backend setup & database migration**:

   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run prisma:seed
   npm run start:dev
   ```

   API runs at `http://localhost:4000/api` and Swagger docs at `http://localhost:4000/api/docs`.

2. **Frontend setup**:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Website runs at `http://localhost:3000`.

### Default Seeded Accounts

- **Admin**: `admin@cinematictravels.com` / `Admin@12345`
- **Customer**: `customer@cinematictravels.com` / `Customer@12345`

## Testing

```bash
# Backend unit tests
cd backend && npm test

# Backend production build
cd backend && npm run build

# Frontend typecheck & production build
cd frontend && npm run typecheck && npm run build
```

## Docker Deployment

```bash
docker compose up --build -d
```

This builds and starts PostgreSQL (`5432`), Redis (`6379`), NestJS backend (`4000`, automatically running `prisma migrate deploy`), and Next.js frontend (`3000`), with persistent volumes for PostgreSQL data and uploaded media (`uploads/`).
