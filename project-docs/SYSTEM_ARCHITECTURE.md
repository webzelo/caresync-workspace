# CareSync — System Architecture

> Stage 1 planning document. Source of truth: `references/Assignment-10_CAT_0001.pdf`.

## 1. Architecture Goals

- Satisfy all mandatory CareSync features and all 4 technical challenges.
- Keep client and server as separate deployable repositories.
- Make Better Auth the sole auth authority while supporting secure API authorization.
- Protect sensitive healthcare/payment operations with server-side validation.
- Keep code modular, testable, and maintainable.

## 2. High-Level Architecture

```mermaid
flowchart LR
  U[User Browser] --> C[caresync-workspace\nNext.js App Router]
  C -->|HTTPS JSON / cookies| S[caresync-workspace-server\nExpress + TypeScript]
  C -->|ImgBB upload via server or signed flow| I[ImgBB API]
  S --> DB[(MongoDB Atlas)]
  S --> BA[Better Auth\n+ MongoDB Adapter\n+ JWT Plugin/JWKS]
  BA --> DB
  S --> SS[SSLCommerz Sandbox]
  S --> GM[Google Gemini API]
  S --> IMG[ImgBB API]
  S --> GO[Google OAuth Provider via Better Auth]
  SS -->|success/fail/cancel/IPN| S
```

### Deployment Topology
- **Frontend:** Vercel (`caresync-workspace`).
- **Backend:** Render or Vercel (`caresync-workspace-server`).
- **Database:** MongoDB Atlas.
- **External services:** SSLCommerz Sandbox, Google Gemini API, ImgBB, Google OAuth.

## 3. Repository Structure

```text
C:\Programming Hero Batch 14\
  caresync-workspace/         # Next.js frontend / client git repo
    AGENTS.md
    references/
    project-docs/
  caresync-workspace-server/  # Express.js backend / server git repo
```

## 4. Frontend Architecture (Next.js App Router + TS)

### 4.1 App Router Organization

```text
caresync-workspace/src/
  app/
    (public)/
      page.tsx                    # Home
      doctors/page.tsx            # All Doctors / Find Specialists
      departments/page.tsx        # Clinics & Departments
      how-it-works/page.tsx
      ai-assistant/page.tsx
      about/page.tsx
      contact/page.tsx
      doctors/[doctorId]/page.tsx
    (auth)/
      login/page.tsx
      register/page.tsx
    (dashboard)/
      dashboard/
        admin/...
        operator/...
        patient/...
      profile/page.tsx
    layout.tsx
    globals.css
  components/
    ui/                           # shadcn/ui
    layout/                       # Navbar, Footer, DashboardShell
    common/                       # Cards, badges, loaders, empty states
    forms/
    charts/
  features/                       # domain UI (auth, doctors, slots, bookings, payments, ai)
  services/ or lib/api/           # centralized API client
  hooks/
  types/
  validators/                     # Zod client schemas
  lib/
    auth-client.ts                # Better Auth client
    utils.ts
    constants.ts
  config/
```

### 4.2 Frontend Rules
- Server Components by default; Client Components for forms, chat, dashboards interactions, animations, browser APIs.
- Centralized API client (`fetch` wrapper) handles base URL, credentials/cookies, JSON parsing, error normalization.
- Route groups/layouts for public, auth, and dashboard surfaces.
- Role-based dashboard navigation rendered from authenticated role; server-side/API still authoritative.
- Loading/error/not-found states via App Router conventions and component-level states.
- Sonner for notifications; no browser alerts.
- Framer Motion used sparingly for hero/cards/transitions.
- ImgBB upload handled through a controlled client flow (prefer server-mediated or protected endpoint) with type/size validation.

## 5. Backend Architecture (Express + TS)

### 5.1 Modular Structure

```text
caresync-workspace-server/src/
  server.ts
  app.ts
  config/
    env.ts
    db.ts
    auth.ts
    sslcommerz.ts
    gemini.ts
  modules/
    auth/
    users/
    doctors/
    departments/
    slots/
    appointments/
    payments/
    analytics/
    ai/
    reviews/ (if used for ratings)
    contact/ (support tickets)
  middlewares/
    auth.middleware.ts            # JWT/JWKS verification
    authorize.middleware.ts       # role guard
    validate.middleware.ts        # Zod
    error.middleware.ts
    notFound.middleware.ts
    rateLimit.middleware.ts
  utils/
    ApiError.ts
    ApiResponse.ts
    catchAsync.ts
    pagination.ts
    queryBuilder.ts
  types/
```

### 5.2 Layer Responsibilities
- **Route:** endpoint + middleware chain.
- **Controller:** request parsing, invoke service, send response.
- **Service:** business rules, DB access, external integrations, transactions.
- **Model:** Mongoose schema/indexes/statics/hooks (minimal).
- **Validator:** Zod schemas.
- **Middleware:** authn/authz/validation/errors/security.

## 6. Authentication & Authorization Architecture

### 6.1 Better Auth Placement
- Better Auth is mounted on the Express backend (e.g., `/api/auth/*`).
- Better Auth uses the **official MongoDB adapter** for auth-related collections.
- Google OAuth is configured through Better Auth.
- Better Auth remains the only auth authority.

### 6.2 Token Verification for APIs
- Better Auth JWT plugin issues/verifies JWTs.
- Protected Express routes use JWT verification middleware.
- JWT signatures are verified using the appropriate **JWKS** configuration (not by trusting unsigned/decoded payloads).
- Middleware attaches verified identity (`sub/userId`, email, role, session metadata as available) to `req.user`.

### 6.3 Authorization
- `authorize(...roles)` middleware checks verified role.
- Resource ownership checks in services (patient owns appointment/payment/profile data; operator owns slots/queue).
- Admin-only routes under `/api/admin/*` plus explicit role guards.
- Never trust client-submitted role/userId/doctorId for privileged actions.

### 6.4 Auth Flow (simplified)

```mermaid
sequenceDiagram
  participant B as Browser (Next.js)
  participant A as Express + Better Auth
  participant D as MongoDB
  B->>A: Register/Login/OAuth
  A->>D: Better Auth adapter read/write
  A-->>B: Session/JWT (secure cookies / auth response)
  B->>A: API request with auth credentials
  A->>A: Verify JWT via JWKS + load/confirm role
  A->>A: Role/ownership guard
  A-->>B: Authorized response
```

## 7. Core Domain Flows

### 7.1 Doctor Verification Flow
1. Operator registers (role Operator) and completes profile/license data.
2. Profile enters `PENDING` verification state.
3. Admin reviews license/certificates and approves/rejects/suspends.
4. Only approved/active operators appear as bookable (and receive verification badge).

### 7.2 Slot & Booking Flow (Collision-Safe)

```mermaid
sequenceDiagram
  participant P as Patient
  participant API as Express API
  participant DB as MongoDB
  P->>API: POST /api/appointments (slotId/doctorId)
  API->>API: Auth + role(User) + Zod validate
  API->>DB: Begin transaction / atomic check
  API->>DB: Verify slot exists, active, future, not reserved/conflicting
  API->>DB: Create appointment (PENDING_PAYMENT) + reserve slot
  API->>DB: Commit
  API-->>P: Appointment created, payment initiation data
```

Collision controls:
- Unique/compound indexes (e.g., doctor+date+startTime for slots; slot/appointment conflict guard).
- Atomic conditional update (`findOneAndUpdate` with status/availability predicate) or transaction.
- Reject conflicts with `409 Conflict`.

### 7.3 SSLCommerz Payment Flow (Server-Verified)

```mermaid
sequenceDiagram
  participant P as Patient
  participant C as Client
  participant S as Server
  participant G as SSLCommerz
  participant DB as MongoDB
  P->>C: Click Pay
  C->>S: POST /api/payments/initiate
  S->>DB: Validate appointment ownership + amount + pending state
  S->>G: Create payment session
  S->>DB: Store payment INITIATED + tran_id
  S-->>C: Gateway URL
  C->>G: Redirect to SSLCommerz
  G->>S: success/fail/cancel/IPN callback
  S->>G: Server-side validation API (val_id/tran_id)
  S->>DB: Idempotent update payment + appointment status
  S-->>C: Redirect to client result page
  C->>S: GET payment/appointment status (source of truth)
```

Rules:
- Mark `Paid`/`Confirmed` only after server-side SSLCommerz validation success.
- Never trust client redirect/callback body alone.
- Idempotency key: transaction ID + gateway validation state.

### 7.4 AI Assistant Flow
1. Client sends chat message/symptom prompt to backend.
2. Backend validates/authenticates (and rate-limits) request.
3. Backend builds safe prompt with system instructions + disclaimer policy + optional platform specialty context.
4. Backend calls Gemini API.
5. Backend returns structured response (guidance, suggested department, suggested specialists, disclaimer).
6. No Gemini key exposed to client.

## 8. Data & Integration Boundaries

| Concern | Owner |
|---|---|
| Auth users/sessions/accounts | Better Auth MongoDB adapter |
| Application profiles/doctors/slots/appointments/payments/reviews/tickets | Mongoose models |
| Image binary upload | ImgBB (URL stored in DB) |
| Payment processing/verification | SSLCommerz Sandbox |
| AI triage generation | Gemini API (server-side) |

## 9. Security Architecture

- **Transport:** HTTPS in production; secure cookies.
- **CORS:** explicit allowlist for client origin(s).
- **Headers:** Helmet/security headers.
- **Validation:** Zod on params/query/body.
- **Rate limiting:** auth, booking, payment, AI, contact endpoints.
- **AuthZ:** JWT verification + role guard + ownership checks.
- **Data protection:** least-privilege queries, field projection, no sensitive logs.
- **Payments:** server-side verification, idempotency, audit records.
- **Errors:** centralized handler, safe messages, no stack traces in prod.
- **Secrets:** env vars only; `.env.example` committed, `.env` ignored.

## 10. Observability & Quality

- Request logging (safe/redacted).
- Health endpoint (`GET /api/health`).
- Consistent error codes/messages.
- TypeScript strict + ESLint + tests + build checks.
- Audit fields/timestamps for critical entities.

## 11. Key Architectural Decisions

1. **Better Auth on Express backend** — single auth authority for both apps.
2. **MongoDB adapter for auth + Mongoose for app data** — clear ownership, avoids custom auth tables.
3. **JWT plugin + JWKS verification** — stateless, verifiable API auth.
4. **Server-side payment truth** — prevents spoofed payment success.
5. **Atomic booking guards** — prevents double-booking/race conditions.
6. **Centralized API layer in frontend** — consistent auth/error handling.
7. **Modular backend domains** — supports maintainability and testing.

## 12. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Double booking under concurrency | Unique indexes + atomic conditional update/transaction + 409 response |
| Fake payment success | Server-side SSLCommerz validation + idempotent state machine |
| Privilege escalation | Backend role/ownership checks; never trust client role/userId |
| Auth/session confusion across apps | Better Auth as sole authority; clear cookie/JWT/JWKS config |
| Sensitive data leak | Ownership filters, DTO projection, redacted logs |
| External API failure (Gemini/SSLCommerz/ImgBB) | Timeouts, retries where safe, graceful errors, pending states |
| MongoDB transaction unavailable | Atomic single-document guards + compensating/idempotent logic |
