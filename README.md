# CareSync Client

Next.js App Router frontend for CareSync, a role-based telehealth and specialist care booking platform.

## Current Stage

Stage 12 admin dashboard is implemented. The client includes public specialist browsing/booking, authentication with role-based redirects, patient dashboard, operator dashboard, and a responsive admin control center with overview analytics, doctor verification, user/role management, appointment monitoring, transaction auditing, and department/clinic management.

## Key features

- Public landing with 15 featured specialists, a `/specialists` directory with URL-backed filters/sorting/pagination, doctor detail pages with slot booking, and department/clinic browsing.
- Better Auth email/password and Google OAuth login flow with JWT storage and role-based redirect.
- Patient dashboard: overview, appointment statuses, cancellation, payment history/receipts, profile settings.
- Operator dashboard: protected overview, schedule filters, patient queue, attendance, status transitions, consultation notes, digital prescriptions, downloadable consultation documents, earnings/statistics, and feedback.
- Admin dashboard: responsive sidebar, aggregated overview, doctor verification/license review, suspension and reactivation, user role/status management, appointment monitoring, SSLCommerz transaction audit, and paginated department/clinic tables with confirmation dialogs.
- Centralized API client, Sonner feedback, loading/empty/error states, and reusable status/helper utilities.

## Deployment

Live deployment URL: not configured in this workspace yet. Add the Vercel URL here before assignment submission.

## Demo accounts

- Admin: `admin@caresync.com` / `Admin@1234` (assignment/demo environment only).
- Operator and patient accounts are created through `/register` with the appropriate role. Add deployed demo credentials here before submission.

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
  app/(public)/       Landing and public pages
  app/(dashboard)/    Role-specific protected dashboards
  app/login/          Authentication flow
  components/ui/      shadcn/ui primitives
  components/dashboard/ Shared dashboard components
  components/admin/   Reusable admin tables, filters, and dialogs
  hooks/              Shared client data hooks
  lib/api/            Centralized API client
  lib/auth/           JWT token helpers
  lib/admin/          Admin types, helpers, and mutation utilities
  lib/operator/       Operator types and helpers
  types/              Shared TypeScript types
  validators/         Zod validation schemas
```
