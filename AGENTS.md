# CareSync — Root Agent Instructions (AGENTS.md)

> Permanent development manual for AI-assisted work in the CareSync workspace.
> **Read this file before every task.** Follow it unless the user gives an explicit, higher-priority instruction.

## 1. Project Snapshot

- **Project:** CareSync — Next-Gen Telehealth & Specialist Care Booking Platform.
- **Goal:** Full-stack, role-based healthcare booking and telehealth management ecosystem connecting patients with verified medical specialists/private clinics/diagnostic centers, with AI-assisted health triage.
- **Client repository root:** `C:\Programming Hero Batch 14\caresync-workspace`
- **Server repository root:** `C:\Programming Hero Batch 14\caresync-workspace-server`
- **Primary requirement source (source of truth):** `references/Assignment-10_CAT_0001.pdf` (Assignment-10_CAT_0001). Do not omit, reinterpret, or "simplify away" mandatory assignment requirements.
- **Supporting docs:** `project-docs/` (planning/notes). If docs conflict, prefer the assignment PDF for required behavior and this AGENTS.md for engineering rules; ask for clarification when material.

### Core Roles
- **Admin** — verifies doctors, manages users/categories, oversees bookings/transactions, views platform analytics.
- **Operator** (Doctor/Clinic/Specialist provider) — manages profile, availability slots, patient queue, prescriptions/notes, earnings analytics.
- **User** (Patient) — searches specialists, books slots, pays, tracks appointments, uses AI health assistant, manages profile.

## 2. Workspace & Repository Structure

This workspace will contain **two separate projects/repositories** (separate Git histories, separate deploys):

```text
C:\Programming Hero Batch 14\
  caresync-workspace/         # Next.js frontend / client git repo
    AGENTS.md
    references/
    project-docs/
  caresync-workspace-server/  # Express.js backend / server git repo
```

**Rules**
- Keep client and server code isolated; no cross-imports between repos.
- Do not create nested Git repos inside an existing repo without explicit instruction.
- Do not initialize Git, install dependencies, or generate app scaffolding unless the current task explicitly requests it.
- When reporting work, identify which repo (`client` or `server`) each change belongs to.

## 3. Approved Technology Stack (No Unauthorized Substitutions)

| Area | Approved choice |
|---|---|
| Frontend | Next.js (App Router), TypeScript (strict), Tailwind CSS v4, shadcn/ui, Framer Motion, Lucide React |
| Backend | Node.js, Express.js, TypeScript (strict) |
| Database | MongoDB Atlas; **Mongoose** for application data; **official Better Auth MongoDB adapter** for auth data |
| Auth | **Better Auth** (authority), Better Auth JWT plugin, Google OAuth, role-based authorization |
| Validation | Zod (client input validation where useful; **server-side validation mandatory**) |
| Payments | SSLCommerz Sandbox (server-verified) |
| AI | Google Gemini API (backend-only integration) |
| Media | ImgBB API (avatar/image uploads) |
| Notifications | Sonner (no browser `alert/confirm/prompt`) |
| Deployment | Vercel (frontend); Render or Vercel (backend) |

**Stack notes (assignment alignment):** The assignment lists recommended options (e.g., Stripe/SSLCommerz, multiple AI SDKs, JWT/BetterAuth). The approved choices above are the project's selected implementation. Do not swap them without explicit approval. If a mandatory assignment behavior requires a capability, implement it using the approved stack.

## 4. Architecture Rules

### 4.1 Frontend (Next.js App Router)
- Use App Router conventions (`app/` routes, layouts, loading/error/not-found where appropriate).
- Prefer **Server Components** by default; use Client Components only for interactivity/state/effects/browser APIs.
- Separate concerns: `app/` (routes), `components/` (UI), `hooks/`, `services/` or `lib/api/` (API calls), `types/`, `lib/`/`utils/`, `validators/`.
- Keep API communication in a **centralized API/service layer** (no scattered raw `fetch` calls in UI components when avoidable).
- Use reusable components; keep components focused and composable.
- Handle loading, empty, error, and unauthorized states explicitly.
- Protect private/dashboard routes; preserve auth state on refresh (no auth loss on reload).
- Never expose server secrets or privileged logic to the client.

### 4.2 Backend (Express + TypeScript)
- Use a modular, layered structure:

```text
src/
  app.ts / server.ts
  config/
  modules/ (or features/)  # route/controller/service/model/validator per domain
  middlewares/
  utils/
  types/
```

- **Routes**: define endpoints and middleware only.
- **Controllers**: parse/validate input boundary, call services, return responses; **no business logic**.
- **Services**: business logic, DB operations, integrations.
- **Models**: Mongoose schemas/models and indexes.
- **Validators**: Zod schemas for params/query/body.
- **Middlewares**: auth/JWT verification, role guard, validation, error handling, rate limiting, security.
- Use centralized error handling and consistent response helpers.
- Keep integrations (SSLCommerz, Gemini, ImgBB where server-side) behind service wrappers.

## 5. Coding Standards

- Clean, readable, maintainable TypeScript; **strict mode**; avoid unnecessary `any` (use `unknown` + narrowing when needed).
- Meaningful names; small focused functions; no duplicated logic (extract only when justified).
- Prefer explicit types for public APIs, service inputs/outputs, and DB models.
- No dead code, unused imports/vars, commented-out blocks, or debug logs left behind.
- No hardcoded credentials/URLs/secrets; use environment variables.
- Do not suppress TS/ESLint errors (`@ts-ignore`, `eslint-disable`, `any`) without a documented, justified reason.
- Add comments only when they clarify non-obvious intent/risk.
- Keep dependencies minimal; do not add packages without clear need.
- Match existing project conventions when modifying code; do not reformat unrelated files.

## 6. Authentication & Security Rules

- **Better Auth is the sole authentication authority.** Never build a competing custom auth system.
- Use **Better Auth JWT plugin** for API token verification; verify JWT signatures using the appropriate JWKS configuration.
- Never trust client-submitted `userId`, `role`, email ownership claims, or payment status.
- Enforce **Admin / Operator / User** permissions on the backend for every protected action.
- Prevent privilege escalation (role changes/admin actions must be admin-only and server-validated).
- Protect sensitive patient data (medical history/symptoms/prescriptions/notes/appointments): authorize by role and ownership.
- Validate all incoming data (body, params, query) with Zod before use.
- Apply security middleware appropriately: CORS allowlist, Helmet (or equivalent), rate limiting (especially auth/booking/payment/AI endpoints), payload limits, sanitized logging.
- Never expose stack traces/secrets/internal errors to clients; return safe error messages.
- Never commit `.env` files, API keys, tokens, or credentials. Provide `.env.example` only.
- OAuth: support Google login via Better Auth configuration.

## 7. Database Rules

- **Mongoose** for application collections; **official Better Auth MongoDB adapter** for auth collections.
- Use clear collection/model naming; define schemas with required fields, enums, timestamps, and sensible defaults.
- Add indexes for real query patterns (e.g., doctor lookup/filter fields, slot doctor+date+time, appointment uniqueness/collision checks, transaction IDs).
- Prevent duplicates/invalid states with unique/compound indexes and service-level checks.
- Use atomic operations for state transitions where needed.
- Use MongoDB transactions for multi-document critical flows when supported/required (e.g., booking + slot state + payment linkage); design for safe fallback/compensation where transaction support is constrained.
- Never rely on frontend validation alone.
- Keep payment/booking records auditable (transaction IDs, references, timestamps, status).

## 8. Core Business Logic Rules (High Risk)

### Doctor/Operator Verification
- Doctor/Operator accounts may register, but public listing/booking eligibility must respect admin verification status.
- Store and review submitted credentials/license/certificate data as required by the feature.
- Admin actions: approve/reject, toggle verification badge, suspend/reactivate, manage roles.

### Appointments & Slots
- Slots are created by Operators; required inputs include date, start/end time, consultation fee, mode (In-Person/Online). Doctor identity/clinic affiliation/name must be derived from the authenticated session/token (never trusted from client payload).
- Prevent overlapping/duplicate slot creation for the same doctor/time window.
- Before confirming/creating a booking, verify the requested doctor, date, and time slot is not already booked with a conflicting/`Confirmed` (or otherwise occupied) status.
- Reject collisions with a clear, consistent error response (no silent overwrites).
- Handle concurrent booking attempts safely (atomic check/update or transaction-backed guard).
- Appointment statuses must follow a defined lifecycle (e.g., `Pending`, `Confirmed`, `Completed`, `Cancelled`; Operator queue may include `In-Progress` where specified). Only valid transitions allowed.

### Payments (SSLCommerz Sandbox)
- Create payment sessions server-side; store pending transaction/booking records.
- **Payment status is updated only after successful server-side SSLCommerz transaction validation/verification.**
- Never trust frontend success redirect, client callback payload alone, or client-submitted payment status.
- Handle success/fail/cancel/ipn (as applicable) idempotently; duplicate callbacks must not double-confirm or corrupt state.
- Persist transaction ID, booking reference, amount/currency as applicable, payment status (`Paid`/`Unpaid` or defined enum), gateway response metadata (safe subset), and timestamps.

### AI Health Assistant
- Gemini integration runs on the backend; API keys never reach the client.
- Provide symptom/health-question chat, triage guidance, department recommendations, and relevant specialist suggestions from platform data where possible.
- Always include a clear safety disclaimer: AI guidance is informational and **not** a substitute for professional medical diagnosis or emergency care.
- Apply rate limiting and input/output safety handling; do not log sensitive patient prompts unnecessarily.

### Privacy & Ownership
- Patients can view only their own appointments/payments/profile data.
- Operators can view only their own slots/queue/earnings and patients associated with their appointments.
- Admins have platform-wide access only through authorized admin endpoints.

## 9. API Standards

- RESTful, resource-oriented endpoints under a consistent base (e.g., `/api/v1/...`).
- Use correct HTTP methods and status codes (`200/201/400/401/403/404/409/422/500` as appropriate).
- Validate params, query, and body with Zod; return actionable validation errors.
- Consistent JSON response shape (e.g., `success`, `message`, `data`, `meta`/`error` as project convention dictates).
- Implement server-side pagination, filtering, sorting, and search for list endpoints (do not rely on client-only filtering for large datasets).
- Use compound filtering for doctor search (department, min/max fee, location, etc.) as required.
- Document important endpoints (method, path, auth, request/response, errors) in README or API docs.
- Handle CORS, 404, and 500s cleanly; no unhandled promise rejections.

## 10. Frontend UI/UX Standards

- Professional healthcare SaaS visual language: clean, trustworthy, calm, accessible.
- Consistent typography, spacing, color system, and component styling (Tailwind + shadcn/ui).
- Fully responsive (mobile/tablet/desktop); no broken layouts or overflow.
- Accessibility: semantic HTML, labels, keyboard/focus states, contrast, alt text, ARIA where needed.
- Use Framer Motion for meaningful, subtle animations only.
- Use Lucide React icons consistently.
- Use Sonner for success/error/info feedback; **never** `alert()`, `confirm()`, or `prompt()`.
- No lorem ipsum or placeholder/demo content; use realistic medical/domain-appropriate data.
- Consistent card heights/media handling; proper visual hierarchy.
- All buttons/links/forms/navigation must work or be honestly disabled with explanation.
- Deployed UX: no CORS/404/504 on refresh of valid routes; private-route refresh preserves auth state.

## 11. Assignment Feature Checklist (Must Be Covered)

### Mandatory Platform Scope
- **Navbar:** CareSync logo/health icon; links to Home, Find Specialists, Clinics & Departments, How It Works, AI Health Assistant; unauthenticated Login/Register; authenticated avatar+name+role badge with Dashboard (role-specific), My Appointments/Schedule Queue, Profile Settings, Logout (clears session + toast).
- **Footer:** logo, health disclaimer, copyright, quick links, social links including modern X logo.
- **Auth:** BetterAuth/JWT+role middleware (implemented via approved Better Auth); roles Admin/Operator/User; register (name, email, password, role Patient or Doctor/Operator, profile image URL) + login (email/password + Google OAuth); password rule: min 6 chars, at least one uppercase and one lowercase.
- **Home/Landing:** animated hero with quick specialist search (specialty/city); dynamic Featured Medical Specialists (from DB); dynamic Browse by Department/Specialty; How CareSync Works (4 steps: Find Doctor -> Pick Slot -> Instant Payment -> Get Consultation); Trust Metrics & Patient Feedback (metrics + testimonial slider).
- **Key pages:** All Doctors (catalog, search, department filter, pricing filters, instant booking links); About Us; Contact (form + hotlines/emergency details + interactive map + support ticket submission); My Profile (update personal info/bio/phone/avatar upload via ImgBB).
- **Patient dashboard:** My Appointments (upcoming/completed, status badges Pending/Confirmed/Completed/Cancelled), Payment History (records/receipts), Cancel Appointment (pending only, real-time backend update).
- **Operator dashboard:** Manage Schedule & Slots (create/edit/remove; prevent slot collision at same time; inputs: date, start/end, fee, mode In-Person/Online; doctor identity injected from session); My Patients Queue (patient list, symptom/medical history access, attendance, status updates Pending -> In-Progress -> Completed, digital prescriptions, downloadable consultation notes); Analytics & Earnings (MongoDB aggregation: appointments, revenue, feedback scores).
- **Admin dashboard:** Doctor Verification & Management (review applications, inspect license/certificates, approve/reject, toggle verification badge, suspend/reactivate, manage roles); Global Overview Analytics (revenue, users, active appointments, top specialties); Transaction Audit (all SSLCommerz records).
- **Payment:** SSLCommerz sandbox; secure server-side flow; handle success/fail/cancel smoothly; store transaction IDs, booking refs, status, timestamps in MongoDB.
- **AI Assistant:** Gemini-powered backend chat; symptom/health questions; triage guidance; department/specialist recommendations; safety disclaimer.

### Mandatory Technical Challenges (All 4)
1. **MongoDB Aggregation Pipeline** — `GET /api/analytics/operator` (or approved equivalent) using `$match`, `$group`, `$project` for total revenue, monthly appointment volume, average patient ratings per doctor.
2. **Slot Collision & Double-Booking Prevention** — verify doctor ID + date + time slot not already booked/conflicting before save; reject with clean error.
3. **Role-Based Token Middleware** — secure protected routes (appointments, slots, admin, etc.) with JWT verification via Better Auth JWKS/JWT plugin; return proper `401/403`.
4. **Compound Query, Pagination & Filtering** — doctor search API supporting multi-field filters (department, min/max fee, location), sorting, server-side `.skip()` and `.limit()` pagination.

### Optional (Distinction) — Implement Only When Requested/Approved
- Dark/Light theme toggle with persistent preference.
- Downloadable PDF consultation invoice (appointment details, doctor registration number, fee breakdown, payment confirmation).
- Saved Specialists / Wishlist for authenticated patients.

## 12. Testing & Quality Assurance

Before considering a stage complete, run what applies and report results honestly:

- **TypeScript:** `tsc --noEmit` (or project equivalent) passes.
- **Lint:** ESLint passes.
- **Tests:** run relevant automated tests; add tests for critical logic when practical.
- **Build:** production build passes for affected app (`next build` / server build).
- **Manual verification:** verify affected flows end-to-end.

**High-priority test areas (minimum):**
- Auth/session: register, login, Google OAuth, logout, refresh persistence, role claims.
- Authorization: Admin/Operator/User route and API access; 401/403 behavior; no privilege escalation.
- Slot/booking: slot creation validation, overlap prevention, double-booking race/collision handling.
- Payments: server-side verification only, idempotent callbacks, fail/cancel handling, no trust of frontend redirect.
- Sensitive data: patient history/symptoms/prescriptions visible only to authorized roles/owners.
- Search/filter/pagination: compound filters, sorting, pagination correctness.
- UI: no console errors, no broken links/buttons/forms, responsive layout, no browser alerts.

**Rule:** Never claim a feature works without testing it. If something cannot be tested, state exactly what was not verified and why.

## 13. Git, Commits & Delivery Rules

Assignment minimums (non-negotiable):
- **Client repo:** at least **20 meaningful commits**.
- **Server repo:** at least **12 meaningful commits**.
- Separate Git histories for client and server.

Commit discipline:
- Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:` etc.).
- Each commit should represent a distinct, working/logical change.
- No empty/artificial commits; no padding history.
- Never commit secrets, `.env` files, build artifacts, or `node_modules`.
- Do not rewrite existing Git history without explicit permission.
- When asked for commit count, report the **actual** count.

Required README content (each repo as applicable): project name, clear summary, live deployment URL, test credentials (Admin, Doctor/Operator, Patient), local setup guide, key features. Also include env var setup notes (no secrets).

Submission fields to prepare (per assignment):
- Admin Email: `admin@caresync.com`
- Admin Password: `Admin@1234` (use for assignment/demo environment only; never hardcode in source)
- Live Site Link
- Public GitHub Client repo link
- Public GitHub Server repo link

## 14. OpenCode Working Behavior (Mandatory Workflow)

For every development task:
1. Read this `AGENTS.md`.
2. Inspect the relevant existing code/files before modifying anything.
3. Review relevant `project-docs/` and the assignment PDF section for the feature.
4. Confirm the requested stage/scope; identify mandatory vs optional items.
5. Implement **only** the requested scope.
6. Preserve existing working functionality; avoid unnecessary file changes.
7. Run appropriate checks/tests/builds.
8. Report: changed files, what was done, test/check results, and outstanding issues/risks.

**Guardrails**
- Do not start application development when the task is planning/documentation.
- Do not implement multiple future stages without explicit approval.
- Do not make major architectural assumptions when requirements are ambiguous — ask.
- Do not delete/overwrite unfamiliar files without investigating.
- Treat the assignment PDF as the source of truth for required behavior.

## 15. Environment & Safety Notes

- Store secrets in environment variables (`.env.local` / `.env`); commit only `.env.example`.
- Required secret classes (as applicable): MongoDB URI, Better Auth secret/config, Google OAuth credentials, JWT/JWKS config, SSLCommerz store credentials, Gemini API key, ImgBB API key, client/server URLs.
- Use safe demo/test data; no real patient PII.
- Keep health disclaimers visible where medical/AI guidance is shown.

## 16. Known Clarifications / Decisions to Confirm Before Implementation

These items should be confirmed when the relevant stage begins (do not guess silently):
- **Role naming in DB/UI:** use `Admin | Operator | User` consistently in auth/DB, while UI labels may display "Doctor/Specialist/Clinic Provider" for Operator.
- **"Clinics & Departments" page:** confirm whether clinics are a first-class entity or represented through operator profiles + department taxonomy.
- **Appointment status model:** assignment shows `Pending/Confirmed/Completed/Cancelled` badges and also Operator queue transitions `Pending -> In-Progress -> Completed`; define a single canonical enum and UI mapping.
- **"Instant booking"/payment flow:** confirm whether booking is created before payment (Pending/Unpaid) then confirmed after server verification (recommended for SSLCommerz).
- **Consultation notes/prescription PDFs:** confirm format/storage (generated PDF vs stored text + downloadable PDF) and where files are stored.
- **License/certificate upload:** confirm storage mechanism (ImgBB URL vs other) and required fields.
- **MongoDB transactions:** confirm Atlas/runtime supports transactions for the deployment; otherwise use atomic guards + compensating logic.
- **Rate limiting scope:** confirm limits for auth, booking, payment, and AI endpoints.
- **Maps/support ticket:** confirm provider for interactive map and whether support tickets are stored in DB or emailed.

---
*This AGENTS.md is the baseline instruction set. Update it only when project decisions are explicitly approved.*

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

