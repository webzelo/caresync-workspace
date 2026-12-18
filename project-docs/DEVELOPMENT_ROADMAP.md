# CareSync — Development Roadmap

> Stage 1 planning document. No application code in this stage. This roadmap is for execution after approval.

## 1. Delivery Strategy

- Build in vertical slices that produce deployable, testable increments.
- Keep `caresync-workspace` and `caresync-workspace-server` as separate repos with separate commits.
- Implement mandatory requirements first; optional features only after core is stable and approved.
- Prioritize security-critical flows: auth/RBAC, booking collision, payment verification.

## 2. Stage Plan

### Stage 0 — Planning & Alignment (current)
**Goal:** finalize scope, architecture, schema, API contracts, and decisions.
**Outputs:** 6 planning docs.
**Exit criteria:** user approval of plan + ambiguity decisions.

### Stage 1 — Workspace/Repo Foundation
**Goal:** create separate client/server projects and baseline tooling.
**Tasks:**
- Initialize `caresync-workspace` (Next.js App Router, TS, Tailwind v4, shadcn/ui, Framer Motion, Lucide, Sonner, Zod).
- Initialize `caresync-workspace-server` (Express, TS, ESLint, Zod, env config).
- Configure env loading, `.env.example`, lint/format/tsconfig strict.
- Add base folder structure and health route.
- Setup separate Git repos and initial commits.
**Dependencies:** approved plan.
**Tests:** `tsc`, lint, dev boot, health endpoint.

### Stage 2 — Auth & Identity (Better Auth)
**Goal:** establish sole auth authority.
**Tasks:**
- Configure Better Auth on Express with MongoDB adapter.
- Configure Google OAuth.
- Configure JWT plugin and JWKS verification middleware.
- Implement role model (`ADMIN/OPERATOR/USER`) and guards.
- Seed admin user.
- Client auth pages (register/login/logout), session handling, protected routes.
**Dependencies:** Stage 1, MongoDB/Google credentials.
**Tests:** register/login/logout, Google OAuth, JWT verification, 401/403, refresh persistence.

### Stage 3 — Core Data & Public Discovery
**Goal:** deliver public-facing catalog.
**Tasks:**
- Mongoose models: departments, doctorProfiles.
- Admin/seed departments.
- Doctor profile creation (operator) + admin verification APIs.
- Public doctors/departments endpoints with compound search/filter/pagination (Challenge 4).
- Client pages: Home, Find Specialists/All Doctors, Clinics & Departments, doctor detail.
**Dependencies:** Stage 2.
**Tests:** search/filter/sort/pagination, only approved doctors public, profile CRUD.

### Stage 4 — Slots & Booking Engine
**Goal:** safe scheduling and booking.
**Tasks:**
- Slot model/APIs (create/edit/delete/list mine).
- Appointment model/APIs (book/cancel/list/detail/queue).
- Collision prevention and atomic reservation (Challenge 2).
- Role/ownership enforcement (Challenge 3).
- Client: slot management UI, booking UI, patient appointments, operator queue.
**Dependencies:** Stage 3.
**Tests:** overlap rejection, concurrent booking attempts, role/ownership checks, cancellation rules.

### Stage 5 — Payments (SSLCommerz)
**Goal:** secure verified payments.
**Tasks:**
- Payment model/service.
- Initiate SSLCommerz session.
- Success/fail/cancel/IPN handlers with server-side validation.
- Idempotent status transitions.
- Client payment flow and result pages; payment history.
**Dependencies:** Stage 4, SSLCommerz sandbox creds.
**Tests:** sandbox success/fail/cancel, callback replay/idempotency, no frontend-trust path.

### Stage 6 — Dashboards & Consultation Workflow
**Goal:** complete role-based operations.
**Tasks:**
- Patient dashboard: appointments, payment history, cancel.
- Operator dashboard: slots, queue, attendance/status, prescriptions/notes, earnings.
- Admin dashboard: verification, users/roles, transactions, overview.
- Profile page with ImgBB upload.
**Dependencies:** Stages 2-5.
**Tests:** role-specific access, data ownership, status transitions, uploads.

### Stage 7 — AI Assistant & Supporting Pages
**Goal:** complete mandatory AI and content pages.
**Tasks:**
- Gemini backend chat endpoint with safety prompt/disclaimer.
- AI Health Assistant UI.
- About, Contact (form + map + support ticket), How It Works, footer/navbar polish.
**Dependencies:** Stage 2/3 (specialist suggestions need doctor data).
**Tests:** AI response handling/errors/rate limit, contact submission, responsive UX.

### Stage 8 — Analytics, Hardening & Deployment
**Goal:** satisfy challenges and production readiness.
**Tasks:**
- Operator analytics aggregation endpoint (Challenge 1).
- Admin overview aggregation.
- Security hardening (rate limits, headers, CORS, logs, audit fields).
- Performance/index tuning.
- Vercel/Render deployment, env setup, CORS/domain config.
- README files and submission artifacts.
**Dependencies:** all prior.
**Tests:** aggregation correctness, production builds, deployed smoke tests, refresh/auth persistence.

### Stage 9 — Optional Enhancements (after approval)
- Dark/light theme toggle.
- PDF consultation invoice.
- Saved specialists/wishlist.

## 3. Cross-Cutting Workstream

Applied in every stage:
- Zod validation at boundaries.
- Centralized error handling.
- Consistent API response format.
- No secrets in code/git.
- Accessibility/responsive checks.
- Conventional commits per meaningful change.
- Update docs/README when behavior changes.

## 4. Dependency Graph (Simplified)

```mermaid
flowchart TD
  S0[Stage 0 Planning] --> S1[Stage 1 Foundation]
  S1 --> S2[Stage 2 Auth]
  S2 --> S3[Stage 3 Discovery]
  S3 --> S4[Stage 4 Slots/Booking]
  S4 --> S5[Stage 5 Payments]
  S2 --> S6[Stage 6 Dashboards]
  S4 --> S6
  S5 --> S6
  S3 --> S7[Stage 7 AI/Pages]
  S6 --> S8[Stage 8 Analytics/Deploy]
  S7 --> S8
  S8 --> S9[Stage 9 Optional]
```

## 5. Testing & QA Plan

### Automated/command checks per stage
- Client: `pnpm lint`, `pnpm typecheck` (or `tsc --noEmit`), `pnpm build`.
- Server: `pnpm lint`, `pnpm typecheck`, tests (`pnpm test`) where present, build/start check.

### Mandatory manual QA scenarios
- Auth: register/login/logout/Google OAuth/refresh persistence.
- RBAC: Admin/Operator/User allowed+denied paths (401/403).
- Booking: create slot, prevent overlap, book slot, concurrent collision.
- Payment: initiate, success verify, fail, cancel, IPN replay/idempotency.
- Data privacy: patient cannot access others' appointments/history.
- AI: symptom prompt returns guidance + disclaimer; handles API failure.
- UI: responsive, no broken links/forms, no browser alerts, Sonner toasts.

## 6. Git & Commit Strategy

### Repositories
- `caresync-workspace` (public) — minimum 20 meaningful commits.
- `caresync-workspace-server` (public) — minimum 12 meaningful commits.

### Commit practice
- Conventional Commits.
- One logical change per commit; commit working increments.
- Suggested early client sequence: scaffold, layout/nav/footer, auth pages, home sections, doctors catalog, booking UI, dashboards, AI page, polish.
- Suggested early server sequence: scaffold, auth/config, doctor/department APIs, slots/booking, payment verification, analytics/admin, hardening.
- Never commit `.env`, secrets, `node_modules`, build artifacts.

## 7. Risks & Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Better Auth + Express + JWT/JWKS integration complexity | Auth delays | Implement early (Stage 2), verify with smoke tests before feature work |
| Payment callback/idempotency bugs | Wrong payment state | Server-side validation only; unique transaction IDs; idempotent handlers |
| Booking race conditions | Double-booked slots | Atomic DB guard/transaction + conflict tests |
| Role/ownership leaks | Sensitive data exposure | Central middleware + service-level ownership filters |
| External API instability (Gemini/SSLCommerz/ImgBB) | Feature failures | Timeouts, safe errors, retries where safe, sandbox testing |
| Deployment CORS/refresh issues | Broken demo | Configure env origins early; test deployed refresh/private routes |

## 8. Definition of Done (Project)

- All mandatory features implemented and working in deployment.
- All 4 technical challenges implemented.
- No critical TS/lint/build errors.
- Auth/RBAC/booking/payment/privacy flows tested.
- READMEs complete with credentials/setup/features/live links.
- Commit minimums met in both repos.
- Submission fields prepared.

## 9. Immediate Next Step (after approval)

1. Confirm ambiguity decisions in `ASSIGNMENT_CHECKLIST.md`.
2. Initialize `caresync-workspace` and `caresync-workspace-server` repos (Stage 1).
3. Implement Stage 2 auth foundation before business features.
