# CareSync Client

Next.js App Router frontend for CareSync, a role-based telehealth and specialist care booking platform.

## Current Stage

Repository foundation only. Authentication, database access, and business features are intentionally not implemented yet.

## Stack

- Next.js 16 (App Router)
- TypeScript strict mode
- Tailwind CSS v4
- ESLint
- Zod environment validation

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The app expects the API at `NEXT_PUBLIC_API_URL`; the default is `http://localhost:4000`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run check` | Run typecheck and lint together |

## Environment

Copy `.env.example` to `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Never commit `.env.local` or files containing secrets.

## Source Structure

```text
src/
  app/          App Router routes and global styles
  components/   Reusable UI and layout components
  config/       Client configuration
  hooks/        Shared React hooks
  lib/          Utilities
  services/     Centralized API communication
  types/        Shared TypeScript types
  validators/   Zod validation schemas
```
