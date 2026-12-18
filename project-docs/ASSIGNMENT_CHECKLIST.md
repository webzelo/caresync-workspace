# CareSync — Assignment Checklist & Ambiguity Log

> Stage 1 planning document. Source of truth: `references/Assignment-10_CAT_0001.pdf`.  
> Legend: `[ ]` pending, `[x]` planned/covered in docs, `[!]` needs confirmation.

## 1. Mandatory Submission / Process Requirements

| Status | Requirement | Planning coverage |
|---|---|---|
| [x] | Minimum 20 meaningful commits on client repo | Roadmap + AGENTS rules |
| [x] | Minimum 12 meaningful commits on server repo | Roadmap + AGENTS rules |
| [x] | Separate public GitHub repositories (client/server) | Architecture/roadmap |
| [x] | Client README: project name, summary, live URL, test credentials (Admin/Doctor/Operator/Patient), local setup, key features | Overview/roadmap/AGENTS |
| [x] | Environment security: DB/JWT/payment/AI keys in env vars | All docs + AGENTS |
| [x] | Design standards: hierarchy, contrast, whitespace, typography, consistent card heights | UI standards in AGENTS/overview |
| [x] | Zero lorem ipsum and no browser alert/confirm/prompt | AGENTS/overview/checklist |
| [x] | Deploy live on Vercel/Render with zero CORS/404/504 on reload; private-route refresh preserves auth | Architecture/roadmap |
| [x] | Submission fields prepared (admin creds, live link, client repo, server repo) | Overview |

## 2. Approved Stack Compliance

| Status | Requirement | Decision |
|---|---|---|
| [x] | Next.js App Router + TypeScript | Approved |
| [x] | Tailwind CSS v4 + shadcn/ui | Approved |
| [x] | Framer Motion + Lucide React | Approved |
| [x] | Node.js + Express.js + TypeScript | Approved |
| [x] | MongoDB Atlas + Mongoose | Approved |
| [x] | Better Auth + JWT plugin | Approved; runs on Express backend |
| [x] | Better Auth MongoDB adapter for auth | Approved |
| [x] | SSLCommerz Sandbox | Approved |
| [x] | Google Gemini API | Approved |
| [x] | ImgBB API | Approved |
| [x] | Zod + Sonner | Approved |
| [x] | Vercel frontend; Render or Vercel backend | Approved |

## 3. Functional Requirements Checklist

### 3.1 Layout & Public Pages
- [x] Navbar: logo/icon, links (Home, Find Specialists, Clinics & Departments, How It Works, AI Health Assistant), Login/Register, authenticated avatar+name+role badge dropdown (role dashboard, My Appointments/Schedule Queue, Profile Settings, Logout + toast).
- [x] Footer: logo, health disclaimer, copyright, quick links, social links incl. modern X logo.
- [x] Home: animated hero with quick specialist search (specialty/city).
- [x] Home: Featured Medical Specialists dynamic from MongoDB.
- [x] Home: Browse by Department/Specialty interactive cards (6 listed specialties).
- [x] Home: How CareSync Works 4-step workflow.
- [x] Home: Trust Metrics & Patient Feedback (metrics + testimonial slider).
- [x] All Doctors page: catalog, search, department filter, pricing filters, instant booking links.
- [x] About Us page: vision, mission, advisory team, partner medical centers, clinical standards.
- [x] Contact page: form (Name/Email/Subject/Message), support hotlines, emergency helpline, interactive map, support ticket submission.
- [x] My Profile page: update personal info/bio/phone/avatar upload via ImgBB.

### 3.2 Authentication & Authorization
- [x] Better Auth / JWT and role-based middleware (implemented as Better Auth authority + JWT plugin + middleware).
- [x] Roles: Admin, Operator (Doctor/Clinic), User (Patient).
- [x] Registration: Name, Email, Password, Role (Patient or Doctor/Operator), Profile Image URL.
- [x] Login: Email/Password + Google OAuth.
- [x] Password validation: min 6 chars, at least 1 uppercase, 1 lowercase.
- [x] Auth state persists on refresh; private route reload safe.

### 3.3 Patient Dashboard (`/dashboard/patient`)
- [x] My Appointments: upcoming/completed, status badges Pending/Confirmed/Completed/Cancelled.
- [x] Payment History: transaction records and downloadable receipts.
- [x] Cancel Appointment: pending appointments only, real-time backend update.

### 3.4 Operator Dashboard (`/dashboard/operator`)
- [x] Manage Schedule & Slots: create/edit/remove; prevent multiple slot creation in same time space.
- [x] Slot fields: date, start/end time, consultation fee, mode (In-Person/Online).
- [x] Doctor ID/clinic affiliation/doctor name auto-injected from active session token.
- [x] My Patients Queue: patient list, medical history/symptom logs, attendance, status updates Pending -> In-Progress -> Completed, digital prescriptions, downloadable consultation notes.
- [x] Analytics & Earnings: MongoDB aggregation stats (total appointments, revenue, patient feedback scores).

### 3.5 Admin Dashboard (`/dashboard/admin`)
- [x] Doctor Verification & Management: review pending applications, inspect license documents/certificates, approve/reject, toggle verification badge, suspend/reactivate, manage user roles.
- [x] Global Overview Analytics: total revenue, total users, active appointments, top specialties.
- [x] Transaction Audit: monitor all SSLCommerz/Stripe records (SSLCommerz selected).

### 3.6 Payment (SSLCommerz)
- [x] Secure payment gateway for confirming appointment bookings.
- [x] Sandbox configuration on Express backend and Next.js client.
- [x] Handle success/fail/cancel callback redirects smoothly.
- [x] Save transaction IDs, booking references, payment status (Paid/Unpaid), timestamp in MongoDB.
- [x] Server-side verification before marking paid (security rule).

### 3.7 AI Assistant
- [x] Gemini API SDK on backend (approved stack).
- [x] Interactive chat interface for symptoms/health questions.
- [x] Initial health triage guidance, department recommendation, relevant specialist suggestions.
- [x] Safety disclaimer: not a replacement for professional medical advice.

## 4. Mandatory Technical Challenges

| Status | Challenge | Planned implementation |
|---|---|---|
| [x] | 1. MongoDB Aggregation Pipeline | `GET /api/v1/analytics/operator` uses `$match`, `$group`, `$project` for total revenue, monthly appointment volume, average patient ratings per doctor |
| [x] | 2. Slot Collision & Double-Booking Prevention | Validate doctor/date/time slot before save; atomic guard/transaction; reject conflicts with clean 409 error |
| [x] | 3. Role-Based Token Middleware | JWT verification via Better Auth JWKS + role/ownership guards on appointments/slots/admin routes; 401/403 |
| [x] | 4. Compound Query, Pagination & Filtering | Doctor search with department/minFee/maxFee/location/search/sort + server-side `.skip()`/`.limit()` |

## 5. Optional Requirements (Distinction)

| Status | Requirement | Note |
|---|---|---|
| [ ] | Dark/Light theme toggle with persistent preference | Implement only after core + approval |
| [ ] | Downloadable PDF consultation invoice | Implement only after core + approval |
| [ ] | Saved Specialists / Wishlist | Implement only after core + approval |

## 6. Security & Integrity Checklist

- [x] Better Auth is sole auth authority.
- [x] Better Auth MongoDB adapter used for auth collections.
- [x] JWT plugin + JWKS verification for API auth.
- [x] Never trust client-submitted user IDs/roles/payment status.
- [x] Zod validation on all external inputs.
- [x] RBAC + ownership checks on backend.
- [x] SSLCommerz server-side validation + idempotency.
- [x] Sensitive patient data protected.
- [x] Rate limiting/security middleware planned.
- [x] No secrets committed; `.env.example` only.

## 7. Ambiguities / Decisions Requiring Approval

| ID | Ambiguity | Recommended default | Impact |
|---|---|---|---|
| A1 | Canonical role values in DB/auth | `ADMIN`, `OPERATOR`, `USER`; UI labels show Doctor/Specialist/Clinic Provider for Operator | Auth schema, guards, UI |
| A2 | "Clinics & Departments" page model | Departments are first-class; clinics represented as operator profile fields (`clinicName`, `clinicAddress`) in v1 | Data model, pages, admin CRUD |
| A3 | Appointment status enum vs assignment text | Canonical: `PENDING_PAYMENT`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`; map patient badge "Pending" to `PENDING_PAYMENT` | Booking/payment/status UI |
| A4 | Booking + payment flow | Create appointment + reserve slot as `PENDING_PAYMENT/UNPAID`, initiate SSLCommerz, confirm only after server validation | Payments, collision logic |
| A5 | Unpaid reservation timeout | Auto-release reserved slot after configurable timeout (e.g., 15 min) if unpaid | Cron/job design, slot availability |
| A6 | Slot collision definition | Block any overlapping active slot for same doctor; booking checks active/reserved/confirmed conflicts | Slot/booking validation |
| A7 | License/certificate fields at registration/profile | Operator registers basic account, completes doctor profile with license number + certificate/document URL before admin review | Registration UX, verification flow |
| A8 | Prescription/consultation notes "downloadable" | Store structured prescription/note records; provide downloadable PDF/document endpoint (PDF optional feature can cover invoice first) | Operator queue, storage |
| A9 | Contact map provider | Use embeddable Google Map (no key if possible) or static map embed; store support tickets in MongoDB | Contact page, backend |
| A10 | AI chat access | Public access with strict rate limiting + optional auth context; no sensitive data stored by default | Abuse/cost/privacy |
| A11 | MongoDB transactions availability | Use transactions on Atlas replica set; fallback to atomic conditional updates if unavailable | Booking/payment integrity |
| A12 | "Find Specialists" vs "All Doctors" | One catalog page (`/doctors`) with nav label "Find Specialists" and All Doctors content | Routing/UI |
| A13 | Explanation video file | `caresync-explanation-video.mp4` referenced by PDF but not present in `references/`; confirm if it will be provided | Requirement traceability |

## 8. Approval Gate

Before Stage 1 implementation starts, confirm:
- [ ] Planning docs approved.
- [ ] Ambiguities A1-A13 resolved (or defaults accepted).
- [ ] Stack/architecture decisions accepted (Better Auth on Express, MongoDB adapter, JWT+JWKS, Mongoose app data, SSLCommerz server verification).
- [ ] Optional features deferred unless explicitly requested.

**No coding started. Awaiting approval.**
