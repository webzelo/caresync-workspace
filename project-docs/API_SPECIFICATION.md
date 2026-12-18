# CareSync — API Specification

> Stage 1 planning document. Backend: Node.js + Express.js + TypeScript. Auth: Better Auth (Express) + MongoDB adapter + JWT plugin (JWKS verification). Validation: Zod. DB: Mongoose.

## 1. API Conventions

- **Base URL:** `/api/v1` (application routes). Better Auth handler mounted at `/api/auth/*`.
- **Content-Type:** `application/json` unless file upload/multipart is explicitly needed.
- **Auth:** Better Auth session/JWT. Protected routes require verified JWT (signature checked via JWKS). Role/ownership enforced server-side.
- **Validation:** Zod for `params`, `query`, `body`. Invalid input returns `400/422` with field errors.
- **Pagination:** `page` (default 1), `limit` (default 10/12, max capped), server-side `.skip()` + `.limit()`.
- **Sorting:** `sortBy`, `sortOrder=asc|desc` (whitelisted fields only).
- **Filtering:** whitelisted query params only.

### Standard Success Response
```json
{
  "success": true,
  "message": "Human readable message",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

### Standard Error Response
```json
{
  "success": false,
  "message": "Human readable error",
  "error": { "code": "ERROR_CODE", "details": [] }
}
```

### Status Codes
`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `422 Unprocessable Entity`, `429 Too Many Requests`, `500 Internal Server Error`.

## 2. Authentication & Identity

### 2.1 Better Auth (Authority) — `/api/auth/*`
Handled by Better Auth Express integration (not custom auth logic).
- Register (email/password) with role selection (Patient/Operator).
- Login (email/password).
- Google OAuth.
- Session management / logout.
- JWT plugin endpoints/JWKS as configured by Better Auth.

**Registration rules (enforced):** name, email, password, role (`USER` or `OPERATOR` only; no self-admin), profile image URL. Password min 6, 1 uppercase, 1 lowercase.

### 2.2 App Auth/Profile Endpoints

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/me` | Yes | Any | Current user profile + role + verification state |
| PATCH | `/api/v1/me` | Yes | Any | Update profile (name, phone, bio, avatarUrl etc.) |
| POST | `/api/v1/uploads/image` | Yes | Any | Upload image to ImgBB (validated) and return URL (or server-mediated upload) |
| PATCH | `/api/v1/admin/users/:userId/role` | Yes | Admin | Change user role (no self-demotion safeguards) |
| PATCH | `/api/v1/admin/users/:userId/status` | Yes | Admin | Suspend/reactivate user |

## 3. Public/Discovery Endpoints

### 3.1 Departments

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/departments` | No | Public | List active departments/specialties |
| GET | `/api/v1/departments/:slug` | No | Public | Department detail |
| POST | `/api/v1/admin/departments` | Yes | Admin | Create department |
| PATCH | `/api/v1/admin/departments/:id` | Yes | Admin | Update department |

### 3.2 Doctors / Specialists (Mandatory compound search)

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/doctors` | No | Public | Search/list doctors (compound filter + pagination) |
| GET | `/api/v1/doctors/featured` | No | Public | Featured verified doctors for home |
| GET | `/api/v1/doctors/:doctorId` | No | Public | Doctor profile detail |
| GET | `/api/v1/doctors/:doctorId/slots` | No | Public | Available slots for doctor (date range filter) |

**GET `/api/v1/doctors` query params (Challenge 4):**
- `search` (name/specialty/condition/clinic keyword)
- `department` (slug or id)
- `location`
- `minFee`, `maxFee`
- `mode` (`IN_PERSON`/`ONLINE`) (optional)
- `sortBy` (`fee`, `rating`, `experience`, `createdAt`)
- `sortOrder` (`asc`/`desc`)
- `page`, `limit`

**Implementation note:** server-side compound MongoDB query with whitelisted filters, sorting, `.skip((page-1)*limit)`, `.limit(limit)`, and total count. Only approved/active doctors are publicly listed.

## 4. Doctor/Operator Profile & Verification

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/operator/profile` | Yes | Operator | Create/complete doctor profile |
| GET | `/api/v1/operator/profile/me` | Yes | Operator | Own profile + verification status |
| PATCH | `/api/v1/operator/profile/me` | Yes | Operator | Update own profile |
| GET | `/api/v1/admin/doctors` | Yes | Admin | List doctor applications/profiles (filter by verificationStatus) |
| GET | `/api/v1/admin/doctors/:doctorId` | Yes | Admin | View doctor details + license/certificates |
| PATCH | `/api/v1/admin/doctors/:doctorId/verification` | Yes | Admin | Approve/reject/toggle badge/suspend/reactivate |

**Verification payload example:**
```json
{ "verificationStatus": "APPROVED", "isVerifiedBadge": true, "verificationNote": "License verified" }
```

## 5. Slots (Operator) — Protected

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/slots` | Yes | Operator (verified/active) | Create slot |
| GET | `/api/v1/slots/mine` | Yes | Operator | List own slots (filters: date/status) |
| PATCH | `/api/v1/slots/:slotId` | Yes | Operator (owner) | Edit own slot (if not booked/conflicting) |
| DELETE | `/api/v1/slots/:slotId` | Yes | Operator (owner) | Remove/cancel own unbooked slot |

**Create slot body (Zod):**
```json
{
  "date": "2026-12-20",
  "startTime": "10:00",
  "endTime": "10:30",
  "consultationFee": 1200,
  "mode": "ONLINE"
}
```
Server injects `doctorId`, `doctorUserId`, `clinicName/affiliation` from verified session/profile. Reject overlaps/duplicates with `409`.

## 6. Appointments / Bookings — Protected

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/appointments` | Yes | User | Create booking (pending payment) with collision check |
| GET | `/api/v1/appointments/mine` | Yes | User | Patient's appointments (filter/status/pagination) |
| GET | `/api/v1/appointments/operator/queue` | Yes | Operator | Operator's patient queue/schedule |
| GET | `/api/v1/appointments/:appointmentId` | Yes | Owner/Operator/Admin | Appointment detail (role-filtered fields) |
| PATCH | `/api/v1/appointments/:appointmentId/cancel` | Yes | User (owner) / Admin | Cancel pending appointment |
| PATCH | `/api/v1/appointments/:appointmentId/status` | Yes | Operator (owner) | Update progress (Confirmed->In Progress->Completed) |
| PATCH | `/api/v1/appointments/:appointmentId/attendance` | Yes | Operator (owner) | Mark attendance |
| GET | `/api/v1/admin/appointments` | Yes | Admin | All appointments (filters/pagination) |

**Create booking body:**
```json
{ "slotId": "...", "symptoms": "Chest discomfort and shortness of breath" }
```
Server derives patient identity from token, validates slot availability, prevents collision/double-booking, creates appointment + pending payment intent.

**Collision rule (Challenge 2):** before save, verify requested doctor ID/date/time slot is not already booked with conflicting/confirmed/reserved status; reject with `409`.

## 7. Prescriptions & Consultation Notes

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/appointments/:appointmentId/prescription` | Yes | Operator (owner) | Create/issue digital prescription |
| GET | `/api/v1/appointments/:appointmentId/prescription` | Yes | Patient owner/Operator owner/Admin | View prescription |
| POST | `/api/v1/appointments/:appointmentId/notes` | Yes | Operator (owner) | Add consultation note/attachment metadata |
| GET | `/api/v1/appointments/:appointmentId/notes` | Yes | Patient owner/Operator owner/Admin | List notes |
| GET | `/api/v1/appointments/:appointmentId/invoice` | Yes | Patient owner/Admin | Download/generate PDF invoice (optional feature) |

## 8. Payments (SSLCommerz Sandbox)

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/payments/initiate` | Yes | User | Create SSLCommerz session for owned appointment |
| POST | `/api/v1/payments/sslcommerz/success` | Gateway callback | Public (verified server-side) | Handle success callback |
| POST | `/api/v1/payments/sslcommerz/fail` | Gateway callback | Public (verified server-side) | Handle fail callback |
| POST | `/api/v1/payments/sslcommerz/cancel` | Gateway callback | Public (verified server-side) | Handle cancel callback |
| POST | `/api/v1/payments/sslcommerz/ipn` | Gateway callback | Public (verified server-side) | Idempotent server-to-server confirmation |
| GET | `/api/v1/payments/mine` | Yes | User | Patient payment history |
| GET | `/api/v1/payments/:transactionId` | Yes | Owner/Admin | Payment detail/receipt data |
| GET | `/api/v1/admin/payments` | Yes | Admin | Transaction audit (filters/pagination) |

**Payment rules:**
- Initiation uses server-calculated amount from slot/appointment.
- Store `transactionId`, booking reference, status, timestamps.
- Success redirect never marks paid by itself; server validates with SSLCommerz validation API using `val_id`/`tran_id`.
- Only server-side validation success sets payment `PAID` and appointment `CONFIRMED`.
- Idempotent updates for repeated callbacks/IPN.

## 9. AI Health Assistant

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/ai/chat` | Optional auth (recommended) | Public/User | Send symptom/question, receive triage guidance |
| GET | `/api/v1/ai/suggestions` | No | Public | Optional starter prompts/departments |

**Request:**
```json
{ "message": "I have chest pain and dizziness", "history": [] }
```
**Response data (example):**
```json
{
  "reply": "...",
  "recommendedDepartment": "Cardiology",
  "suggestedDoctors": [],
  "disclaimer": "This is general guidance and not a medical diagnosis. For emergencies, seek immediate medical care."
}
```
Server-side Gemini call; rate limited; no API key exposure.

## 10. Reviews / Feedback

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/reviews` | Yes | User (completed appointment owner) | Submit rating/review |
| GET | `/api/v1/doctors/:doctorId/reviews` | No | Public | Doctor reviews |
| GET | `/api/v1/reviews/testimonials` | No | Public | Homepage testimonials/metrics source |

## 11. Contact / Support

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/contact` | No | Public (rate-limited) | Submit contact/support ticket |
| GET | `/api/v1/admin/support-tickets` | Yes | Admin | View/manage tickets |

## 12. Analytics (Mandatory Challenge 1)

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| GET | `/api/v1/analytics/operator` | Yes | Operator | Operator analytics (own data) |
| GET | `/api/v1/admin/analytics/overview` | Yes | Admin | Platform-wide overview |

**`GET /api/v1/analytics/operator`** (required):
- Uses MongoDB aggregation pipeline with `$match`, `$group`, `$project`.
- Scoped to authenticated operator's doctor profile/user.
- Returns: total revenue, monthly appointment volume, average patient ratings per doctor (and supporting totals).

**Example response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 125000,
    "totalAppointments": 84,
    "averageRating": 4.8,
    "monthlyAppointments": [
      { "month": "2026-10", "count": 12, "revenue": 18000 }
    ]
  }
}
```

## 13. Saved Specialists (Optional)

| Method | Path | Auth | Role | Purpose |
|---|---|---|---|---|
| POST | `/api/v1/saved-doctors/:doctorId` | Yes | User | Save specialist |
| DELETE | `/api/v1/saved-doctors/:doctorId` | Yes | User | Remove saved specialist |
| GET | `/api/v1/saved-doctors` | Yes | User | List saved specialists |

## 14. Middleware & Security Matrix (Challenge 3)

| Route group | Auth | Roles | Notes |
|---|---|---|---|
| `/api/auth/*` | Better Auth | Public/Auth | Better Auth handler |
| `/api/v1/doctors`, `/departments`, public reads | No | Public | Only approved/active public data |
| `/api/v1/appointments/*` | JWT required | User/Operator/Admin by endpoint | Ownership checks |
| `/api/v1/slots/*` | JWT required | Operator/Admin by endpoint | Owner checks |
| `/api/v1/admin/*` | JWT required | Admin | Strict role guard |
| `/api/v1/payments/*` | Mixed | User callbacks/public+verification; reads protected | Never trust callback payload |
| `/api/v1/ai/chat` | Optional/required (decision) | Public/User | Rate limited |

**JWT middleware behavior:** missing/invalid token -> `401`; valid token but insufficient role/ownership -> `403`.

## 15. Error Codes (app-level)

`AUTH_UNAUTHORIZED`, `AUTH_FORBIDDEN`, `VALIDATION_ERROR`, `RESOURCE_NOT_FOUND`, `SLOT_CONFLICT`, `SLOT_UNAVAILABLE`, `APPOINTMENT_NOT_CANCELLABLE`, `PAYMENT_VERIFICATION_FAILED`, `PAYMENT_ALREADY_PROCESSED`, `DOCTOR_NOT_VERIFIED`, `RATE_LIMITED`, `INTERNAL_ERROR`.

## 16. Open Decisions

- Exact Better Auth route mount path and cookie/session vs bearer token transport for frontend-backend calls.
- Whether AI chat requires login (recommended to reduce abuse) or is public with strict rate limiting.
- Appointment creation returns payment URL directly or separate initiate step (recommended: create booking + initiate payment endpoint).
- IPN/callback final redirect URLs and client result pages.
- Invoice PDF generation endpoint scope (optional feature).
