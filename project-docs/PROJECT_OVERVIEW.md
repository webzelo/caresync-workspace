# CareSync — Project Overview

> Stage 1 planning document. Source of truth: `references/Assignment-10_CAT_0001.pdf` (Assignment-10_CAT_0001).  
> This document defines scope and requirements only. No application code is created in this stage.

## 1. Executive Summary

**CareSync** is a full-stack, role-based healthcare booking and telehealth management platform that connects patients with verified medical specialists, private clinics, and diagnostic centers. The platform combines specialist discovery, slot-based appointment booking, secure online payment, role-specific dashboards, and a Gemini-powered AI Health Assistant for initial triage guidance.

The system is delivered as two separate applications/repositories:
- `caresync-workspace` — Next.js (App Router) + TypeScript frontend.
- `caresync-workspace-server` — Node.js + Express.js + TypeScript backend.

## 2. Problem Statement & Product Goal

### Problem
Patients struggle to find verified, specialized medical care with clear schedules, transparent pricing, and trustworthy booking flows. Providers need a structured way to manage availability, consultations, and earnings. Platform operators need verification and oversight controls.

### Goal
Provide a secure, reliable digital healthcare ecosystem where:
- Patients can discover verified specialists, book available slots, pay securely, and track care.
- Operators (doctors/clinics) can manage professional profiles, slots, queues, consultation outputs, and earnings.
- Admins can verify providers, govern platform data, audit payments, and monitor platform health.
- AI assists with initial department/specialist guidance while clearly disclaiming that it is not medical diagnosis.

## 3. Stakeholders & Roles

| Role | Description | Primary outcomes |
|---|---|---|
| **User (Patient)** | End user seeking care | Find specialist, book slot, pay, track appointments, get AI triage guidance |
| **Operator (Doctor/Clinic/Specialist Provider)** | Verified care provider | Manage profile/slots, handle patient queue, issue prescriptions/notes, view earnings |
| **Admin** | Platform administrator | Verify/suspend providers, manage roles/categories, audit transactions, view global analytics |

### Role & Permission Matrix (high level)

| Capability | User | Operator | Admin |
|---|---|---:|---:|---:|
| Register/login (email+password, Google OAuth) | ✅ | ✅ | ✅ (seeded/managed) |
| Browse public doctors/departments/content | ✅ | ✅ | ✅ |
| Manage own profile/avatar | ✅ | ✅ | ✅ |
| Use AI Health Assistant | ✅ | ✅ (optional) | ✅ (optional) |
| Book appointment / pay | ✅ | ❌ | ❌ |
| View own appointments/payment history | ✅ | ❌ | ❌ |
| Cancel own pending appointment | ✅ | ❌ | ❌ |
| Create/edit/delete own slots | ❌ | ✅ (verified) | ❌ |
| View own patient queue / update appointment progress | ❌ | ✅ | ❌ |
| Issue prescription/consultation notes for own appointments | ❌ | ✅ | ❌ |
| View own analytics/earnings | ❌ | ✅ | ❌ |
| Verify/reject/suspend operators, manage roles | ❌ | ❌ | ✅ |
| View global analytics/transaction audit | ❌ | ❌ | ✅ |

> All permissions are enforced server-side. Client UI gating is UX only.

## 4. Functional Requirements

### 4.1 Public Website (Mandatory)
- **Navbar:** CareSync logo/health icon; links: Home, Find Specialists, Clinics & Departments, How It Works, AI Health Assistant; unauthenticated Login/Register; authenticated avatar + name + role badge dropdown (Dashboard role-specific, My Appointments/Schedule Queue, Profile Settings, Logout with session clear + toast).
- **Footer:** brand logo, health disclaimer, copyright, quick navigation links, social links including modern X logo.
- **Home:** animated hero with quick specialist search (specialty/city); dynamic Featured Medical Specialists (from MongoDB); dynamic Browse by Department/Specialty (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine; data-driven); How CareSync Works (4 steps: Find Doctor -> Pick Slot -> Instant Payment -> Get Consultation); Trust Metrics & Patient Feedback (metrics banner e.g. 10,000+ consultations, 98.4% satisfaction + testimonial slider).
- **All Doctors / Find Specialists:** catalog of registered medical specialists with search, department filtering, pricing filters, and instant booking links.
- **Clinics & Departments:** browsable departments/specialties (and clinic/provider context as approved).
- **How It Works:** clear workflow explanation.
- **AI Health Assistant:** interactive chat page.
- **About Us:** vision, mission, healthcare advisory team, partner medical centers, core clinical standards.
- **Contact:** contact form (Name, Email, Subject, Message), support hotlines, emergency helpline details, interactive map, support ticket submission.
- **Auth pages:** Register, Login.
- **My Profile:** update personal info, bio, phone number, avatar image upload via ImgBB.
- **Global UX:** responsive, consistent design, no lorem ipsum, no browser alert/confirm/prompt, toast notifications (Sonner), working links/buttons/forms, proper loading/empty/error states.

### 4.2 Authentication & Authorization (Mandatory)
- Better Auth runs on the Express backend (sole auth authority).
- Better Auth MongoDB adapter for auth collections.
- Better Auth JWT plugin for API token verification; verify JWT signatures via JWKS.
- Email/password registration and login.
- Google OAuth login.
- Roles: `Admin`, `Operator`, `User`.
- Registration fields: Name, Email, Password, Role selection (`Patient` or `Doctor/Operator`), Profile Image URL.
- Password validation: minimum 6 chars, at least one uppercase and one lowercase.
- Role-based middleware/guards on protected API routes.
- Auth state persists on refresh; private-route reload does not break session.
- Logout clears session and shows toast.

### 4.3 Patient (User) Features (Mandatory)
- Search/filter specialists by department, medical condition/specialty context, location, consultation fee.
- View doctor profile details and available slots.
- Book available slot and complete payment via SSLCommerz sandbox.
- Dashboard: My Appointments (upcoming/completed) with status badges `Pending`, `Confirmed`, `Completed`, `Cancelled`.
- Payment History with transaction records and downloadable receipts.
- Cancel pending appointment with real-time backend update.
- Profile management.

### 4.4 Operator (Doctor/Clinic) Features (Mandatory)
- Create/manage professional profile (specialty, qualifications, clinic affiliation, location, fee, bio, image, etc.).
- Manage Schedule & Slots: create, edit, remove slots; prevent multiple slots in same time space.
- Slot input: date, start/end time, consultation fee, mode (`In-Person`/`Online`). Doctor ID/clinic affiliation/doctor name auto-injected from active session token (never trusted from client).
- My Patients Queue: view scheduled patients, access patient medical history/symptom logs, mark attendance, update progress (`Pending -> In-Progress -> Completed`), write/issue digital prescriptions, attach downloadable consultation notes.
- Analytics & Earnings: dynamic MongoDB aggregation stats (total appointments, revenue generated, patient feedback scores).

### 4.5 Admin Features (Mandatory)
- Doctor Verification & Management: review pending doctor applications, inspect submitted medical license documents/certificates, approve/reject listings, toggle verification badge, suspend/reactivate accounts, manage user roles.
- Global Overview Analytics: total platform revenue, total users, active appointments, top specialties.
- Transaction Audit: monitor all SSLCommerz payment records.

### 4.6 Appointment & Slot Management (Mandatory)
- Slot availability is visible and bookable only when valid.
- Booking validates doctor, slot, date/time, and booking eligibility.
- Prevent slot collision and double-booking (including concurrent attempts).
- Appointment lifecycle managed consistently with role permissions.
- Real-time/consistent backend state after booking/cancel/status updates.

### 4.7 Payment Integration (Mandatory)
- SSLCommerz Sandbox end-to-end.
- Secure server-side payment session creation.
- Handle success/fail/cancel callbacks smoothly.
- Server-side transaction validation/verification before marking paid.
- Store transaction ID, booking reference, payment status (`Paid`/`Unpaid`), timestamp in MongoDB.
- Idempotent payment processing.
- Never trust frontend redirect or client-submitted payment status.

### 4.8 AI Health Assistant (Mandatory)
- Gemini API integration on backend (key server-only).
- Interactive chat for symptoms/health questions.
- Initial health triage guidance and department recommendation (e.g., cardiologist suggestion based on symptoms).
- Suggest relevant specialists available on platform.
- Safety disclaimer: AI recommendations do not replace professional medical advice.

### 4.9 Media Upload (Mandatory)
- ImgBB API for profile/avatar image upload.
- Validate file type/size before upload.
- Store resulting image URL in profile.

### 4.10 Mandatory Technical Challenges
1. **MongoDB Aggregation Pipeline:** `GET /api/analytics/operator` using `$match`, `$group`, `$project` for total revenue, monthly appointment volume, average patient ratings per doctor.
2. **Slot Collision & Double-Booking Prevention:** before saving booking verify doctor ID/date/time slot not already booked with conflicting/confirmed status; reject with clean error.
3. **Role-Based Token Middleware:** secure `/api/appointments`, `/api/slots`, `/api/admin/*` (and other protected routes) with JWT; validate identity; return `401/403`.
4. **Compound Query, Pagination & Filtering:** doctor search API with multi-field filtering (department, min/max fee, location), sorting, server-side `.skip()` and `.limit()`.

## 5. Non-Functional Requirements

### Security
- Better Auth sole authority; JWT signature verification via JWKS.
- RBAC enforced on backend for every protected action.
- No trust in client-submitted user IDs/roles/payment status.
- Zod validation on all external inputs.
- Secrets in env vars only; no secrets in git/client bundle.
- CORS allowlist, secure headers, rate limiting, payload limits.
- Sensitive patient data access controlled by role/ownership.
- Safe error responses (no stack traces/secrets).

### Performance & Scalability
- Server-side pagination/filtering/sorting for lists.
- DB indexes for search/filter/collision queries.
- Avoid N+1 patterns; use aggregation where appropriate.
- Next.js Server Components by default to reduce client JS.

### Reliability & Data Integrity
- Atomic/idempotent booking and payment state transitions.
- Transaction-safe multi-document operations where supported.
- Consistent appointment/payment status machine.
- Graceful handling of gateway failures/callback retries.

### Usability & Accessibility
- Professional healthcare SaaS UI, clear hierarchy, consistent components.
- Fully responsive (mobile/tablet/desktop).
- Semantic HTML, labels, keyboard/focus, contrast, alt text.
- Meaningful loading/empty/error states.

### Maintainability
- Strict TypeScript, modular/layered architecture.
- Centralized API client, error handling, validation, config.
- Conventional commits; separate repos.

### Deployment & Operability
- Frontend on Vercel; backend on Render or Vercel.
- Zero CORS/404/504 on route reloads; private-route refresh preserves auth.
- Environment-based configuration; `.env.example` documented.
- Health check endpoint for backend.

## 6. Scope

### In Scope (Mandatory)
All items in Section 4, all four technical challenges, deployment, README requirements, commit minimums, submission credentials/links.

### Optional (Distinction, only when approved)
- Dark/Light theme toggle with persistent preference.
- Downloadable PDF consultation invoice (appointment details, doctor registration number, fee breakdown, payment confirmation).
- Saved Specialists / Wishlist for authenticated patients.

### Out of Scope (unless approved)
- Real-time video calling implementation beyond booking mode/links metadata.
- Real clinical diagnosis/treatment automation.
- Native mobile apps.
- Multi-currency/tax-complex billing beyond assignment needs.
- Unapproved tech substitutions.

## 7. Constraints & Dependencies

- Stack is fixed to approved technologies.
- Assignment PDF is the primary behavior source.
- Better Auth + MongoDB adapter + JWT plugin/JWKS is the auth architecture.
- SSLCommerz sandbox credentials and callback URLs required.
- Gemini API key/quota required.
- ImgBB API key required.
- Google OAuth credentials required.
- MongoDB Atlas cluster/connection string required (transaction support to be confirmed).
- Deployment domains/CORS origins must be configured.

## 8. Deliverables (Stage 1)

- `PROJECT_OVERVIEW.md` (this document)
- `SYSTEM_ARCHITECTURE.md`
- `DATABASE_DESIGN.md`
- `API_SPECIFICATION.md`
- `DEVELOPMENT_ROADMAP.md`
- `ASSIGNMENT_CHECKLIST.md`

## 9. Submission Targets (from Assignment)

- Admin Email: `admin@caresync.com`
- Admin Password: `Admin@1234`
- Live Site Link: Vercel deployment
- Public GitHub Client repo
- Public GitHub Server repo
- Client README: name, summary, live URL, test credentials (Admin/Doctor/Operator/Patient), local setup, key features.
- Minimum commits: 20 client / 12 server.

## 10. Ambiguities / Decisions Needed

1. **Role naming:** store canonical roles as `Admin | Operator | User` and display Operator as Doctor/Specialist/Clinic Provider in UI? (Recommended)
2. **Clinics & Departments page:** clinics as first-class managed entities or derived from operator profiles + department taxonomy?
3. **Appointment status enum:** canonical states must support both patient badges (`Pending/Confirmed/Completed/Cancelled`) and operator queue transition (`Pending -> In-Progress -> Completed`). Proposed: `PENDING_PAYMENT`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` with UI mapping.
4. **Booking/payment flow:** create appointment as pending-unpaid and reserve slot, then confirm paid only after server-side SSLCommerz validation (recommended). Confirm reservation timeout.
5. **Slot collision rule:** exact same start slot vs any overlapping interval? Pending-unpaid reservations block new bookings?
6. **Doctor license/certificates:** required upload fields and storage (ImgBB URL / file URL / metadata). 
7. **Prescription/consultation notes:** stored as structured data and downloadable PDF? storage location?
8. **Contact support ticket + map:** store tickets in DB and/or send email? which map embed/provider?
9. **AI SDK:** approved stack fixes Gemini API — confirm final.
10. **MongoDB transactions:** are Atlas transactions available in target deployment? if not, approve atomic fallback.
11. **Find Specialists vs All Doctors:** single page with aliases or separate pages?
12. **Explanation video:** PDF references `caresync-explanation-video.mp4` but file not present in `references/`; confirm if available.
