# CareSync Client

Next.js App Router frontend for CareSync, a role-based telehealth and specialist care booking platform.

## Summary

CareSync connects patients with verified specialists for guided booking, secure payments, and coordinated follow-up care. The client includes public discovery, AI-assisted triage, role-based dashboards (Patient/Operator/Admin), booking/payment flows, wishlist, and downloadable paid-invoice PDFs.

## Live deployment

- Live site URL: **set after deployment** (add the Vercel URL here before submission)

## Demo credentials

- Admin: `admin@caresync.com` / `Admin@1234` (demo environment; created via server `npm run db:bootstrap-admin`)
- Operator (seeded demo): `ayesha.rahman@caresync.example` / `Password1!`
- Patient: register at `/register` (or use a demo patient you create, e.g. `patient.demo@caresync.example` / `Password1!`)

> Use demo credentials only in the assignment/demo environment.

## Key features

- Public pages: animated hero with specialist search, 15 featured specialists, department browsing, 4-step workflow, trust metrics, patient testimonials, AI Health Assistant CTA.
- Dedicated pages: `/specialists` (server-side filters/sort/pagination), doctor detail with real slot booking, `/about`, `/contact` (support ticket form, hotlines, emergency helpline, interactive map), `/ai-health-assistant`.
- Auth: Better Auth email/password + Google OAuth, role-based redirect, session persistence, safe logout toast.
- Patient dashboard: appointments with status badges, cancel pending appointments, payment history/receipts, PDF invoice download (paid/verified only), wishlist, profile settings with bio + ImgBB avatar upload.
- Operator dashboard: profile/credentials, schedule/slot management (collision-safe), patient queue, attendance/status transitions, consultation notes, digital prescriptions, downloadable consultation document, earnings/analytics.
- Admin dashboard: doctor verification/license review/badge/suspend/reactivate/role management, overview analytics, transaction audit, department/clinic management, support-ticket visibility via API.
- UX: responsive Tailwind/shadcn UI, Framer Motion reveals, Sonner toasts, loading/empty/error states, dark/light theme toggle (persistent).

## Tech stack

- Next.js 16 (App Router) + React 19
- TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui + Radix UI
- Framer Motion, Lucide React, Sonner, next-themes
- Zod (input validation)

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The app expects the CareSync API at `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

## Environment variables

Copy `.env.example` to `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Never commit `.env.local` or secrets.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Run production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript checks |
| `npm run check` | Typecheck + lint |

## Source structure

```text
src/
  app/(public)/         Public pages (home, specialists, about, contact, AI assistant, payments)
  app/(dashboard)/      Role-protected dashboards (user/operator/admin)
  app/login, register   Auth flows
  components/           UI, layout, public/dashboard components
  hooks/                Shared client hooks
  lib/api/              Centralized API client
  lib/auth/             Token/session helpers
  validators/           Zod schemas
```
