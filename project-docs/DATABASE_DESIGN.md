# CareSync — Database Design

> Stage 1 planning document. DB: MongoDB Atlas. App data: Mongoose. Auth data: Better Auth official MongoDB adapter.

## 1. Design Principles

- Better Auth adapter owns auth collections; do not duplicate auth source-of-truth in app models.
- Mongoose models own application/business collections.
- Validate at API (Zod) and schema (Mongoose) layers; never rely on frontend only.
- Index for real queries: doctor discovery, slot lookup, collision checks, dashboards, audits.
- Use enums for roles/statuses/modes; timestamps on all business records.
- Prefer atomic conditional updates; use transactions for multi-document critical flows when supported.
- Store auditable payment/booking records; never store secrets or raw gateway secrets.

## 2. Collection Map

### 2.1 Auth Collections (Managed by Better Auth MongoDB Adapter)
> Exact names/fields follow Better Auth adapter defaults/config. Do not manually redesign; only extend via Better Auth-supported mechanisms.

| Collection (typical) | Purpose |
|---|---|
| `user` | Auth user identity (name, email, image, emailVerified, etc.) |
| `session` | Active sessions |
| `account` | Credential/OAuth provider accounts (Google) |
| `verification` | Verification tokens |
| `jwks` (plugin-related, as configured) | JWT/JWKS key material as required by plugin/config |

**Project extension (via Better Auth user fields/config):**
- `role`: `"ADMIN" | "OPERATOR" | "USER"` (canonical)
- `isActive`: boolean (for suspend/reactivate)
- `profileCompleted`: boolean (optional)

> Decision needed: confirm exact Better Auth schema extension mechanism (additional fields) during implementation.

### 2.2 Application Collections (Mongoose)

| Collection | Purpose |
|---|---|
| `doctorProfiles` | Operator/doctor professional profile, verification, clinic/department info |
| `departments` | Medical specialties/departments (Cardiology etc.) |
| `slots` | Doctor availability slots |
| `appointments` | Booking records + consultation lifecycle |
| `payments` | SSLCommerz transaction/audit records |
| `prescriptions` | Digital prescriptions issued by operator |
| `consultationNotes` | Consultation notes/attachments metadata |
| `reviews` | Patient feedback/ratings for doctors/appointments |
| `supportTickets` | Contact/support ticket submissions |
| `savedDoctors` | Patient wishlist/saved specialists (optional feature) |

## 3. Entity Definitions (Mongoose)

### 3.1 `doctorProfiles`
Represents an Operator's public/provider profile (1:1 with auth user where role=OPERATOR).

| Field | Type | Required | Notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | |
| `userId` | string/ObjectId ref | yes | Better Auth user id (unique) |
| `name` | string | yes | display name |
| `email` | string | yes | indexed |
| `phone` | string | no | |
| `profileImageUrl` | string | no | ImgBB URL |
| `bio` | string | no | |
| `departmentId` | ObjectId ref `departments` | yes | primary specialty |
| `specialties` | string[] | no | secondary tags/conditions |
| `qualifications` | string[] | no | |
| `licenseNumber` | string | yes | |
| `licenseDocumentUrl` | string | yes | uploaded doc/certificate URL (ImgBB/cloud URL) |
| `clinicName` | string | no | clinic affiliation |
| `clinicAddress` | string | no | |
| `location` | string | yes | city/area for search |
| `consultationFee` | number | yes | >= 0 |
| `consultationModes` | enum[] | yes | `IN_PERSON`, `ONLINE` |
| `experienceYears` | number | no | |
| `verificationStatus` | enum | yes | `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED` |
| `isVerifiedBadge` | boolean | yes | default false (admin toggle) |
| `verificationNote` | string | no | admin reason |
| `ratingAverage` | number | no | denormalized, default 0 |
| `ratingCount` | number | no | default 0 |
| `isActive` | boolean | yes | default true |
| `createdAt/updatedAt` | Date | yes | timestamps |

**Indexes:** `{ userId: 1 } unique`, `{ verificationStatus: 1, isActive: 1 }`, `{ departmentId: 1, verificationStatus: 1 }`, `{ location: 1 }`, `{ consultationFee: 1 }`, text/index for name/specialties/clinicName as needed.

### 3.2 `departments`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `name` | string | yes | unique (Cardiology...) |
| `slug` | string | yes | unique |
| `description` | string | no | |
| `icon` | string | no | lucide/icon key |
| `isActive` | boolean | yes | default true |
| timestamps | Date | yes | |

**Indexes:** `{ slug: 1 } unique`, `{ name: 1 } unique`.

### 3.3 `slots`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `doctorId` | ObjectId ref `doctorProfiles` | yes | owner operator |
| `doctorUserId` | string | yes | auth user id for ownership checks |
| `date` | string (YYYY-MM-DD) or Date-only | yes | normalized |
| `startTime` | string (HH:mm) | yes | |
| `endTime` | string (HH:mm) | yes | |
| `startAt` | Date | yes | computed UTC datetime for overlap/sort |
| `endAt` | Date | yes | computed UTC datetime |
| `consultationFee` | number | yes | snapshot/slot fee |
| `mode` | enum | yes | `IN_PERSON`, `ONLINE` |
| `status` | enum | yes | `AVAILABLE`, `RESERVED`, `BOOKED`, `CANCELLED` |
| `appointmentId` | ObjectId ref `appointments` | no | when reserved/booked |
| `createdAt/updatedAt` | Date | yes | |

**Indexes:** 
- `{ doctorId: 1, startAt: 1, endAt: 1 }`
- **Collision guard:** unique/partial strategy for active slots per doctor+startAt (finalized in implementation; e.g. unique `{ doctorId, startAt }` for non-cancelled). 
- `{ doctorId: 1, date: 1, status: 1 }` for availability queries.

### 3.4 `appointments`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `appointmentRef` | string | yes | human-friendly unique ref |
| `patientId` | string | yes | Better Auth user id |
| `patientName` | string | yes | snapshot |
| `patientEmail` | string | yes | snapshot |
| `doctorId` | ObjectId ref `doctorProfiles` | yes | |
| `doctorUserId` | string | yes | operator auth id |
| `slotId` | ObjectId ref `slots` | yes | unique for active booking |
| `departmentId` | ObjectId ref | yes | snapshot |
| `date` | string/Date | yes | |
| `startTime/endTime` | string | yes | |
| `mode` | enum | yes | `IN_PERSON`, `ONLINE` |
| `consultationFee` | number | yes | snapshot |
| `status` | enum | yes | see status model |
| `paymentStatus` | enum | yes | `UNPAID`, `PAID`, `FAILED`, `CANCELLED`, `REFUNDED` (as needed) |
| `symptoms` | string | no | patient-provided |
| `medicalHistoryNote` | string | no | optional |
| `attendanceStatus` | enum | no | `NOT_MARKED`, `PRESENT`, `ABSENT` |
| `cancelReason` | string | no | |
| `cancelledBy` | string | no | userId/admin/system |
| `confirmedAt/completedAt/cancelledAt` | Date | no | |
| timestamps | Date | yes | |

**Proposed canonical status enum (needs approval):**
- `PENDING_PAYMENT` — booking created, slot reserved, awaiting payment.
- `CONFIRMED` — payment verified server-side.
- `IN_PROGRESS` — operator started consultation.
- `COMPLETED` — consultation completed.
- `CANCELLED` — cancelled before completion.

**UI mapping:**
- Patient badges: Pending (`PENDING_PAYMENT`), Confirmed (`CONFIRMED`), Completed (`COMPLETED`), Cancelled (`CANCELLED`); `IN_PROGRESS` may display as Confirmed/In Progress per approved UX.
- Operator queue transition: Pending/Confirmed -> In-Progress -> Completed.

**Indexes:** `{ slotId: 1 } unique` (for active/non-cancelled appointments via partial index where supported), `{ patientId: 1, createdAt: -1 }`, `{ doctorUserId: 1, date: 1, status: 1 }`, `{ status: 1, paymentStatus: 1 }`, `{ appointmentRef: 1 } unique`.

### 3.5 `payments`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `transactionId` | string | yes | SSLCommerz tran_id (unique) |
| `valId` | string | no | SSLCommerz val_id |
| `appointmentId` | ObjectId ref | yes | |
| `patientId` | string | yes | |
| `doctorId` | ObjectId ref | yes | |
| `amount` | number | yes | |
| `currency` | string | yes | `BDT` (sandbox default) |
| `status` | enum | yes | `INITIATED`, `VALIDATION_PENDING`, `PAID`, `FAILED`, `CANCELLED` |
| `gateway` | enum | yes | `SSLCOMMERZ` |
| `gatewaySessionKey` | string | no | safe metadata |
| `gatewayResponse` | object | no | sanitized subset only |
| `paidAt` | Date | no | |
| `failedAt/cancelledAt` | Date | no | |
| `idempotencyProcessedAt` | Date | no | |
| timestamps | Date | yes | |

**Indexes:** `{ transactionId: 1 } unique`, `{ appointmentId: 1 }`, `{ patientId: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`.

### 3.6 `prescriptions`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `appointmentId` | ObjectId ref | yes | indexed |
| `doctorId` | ObjectId ref | yes | |
| `patientId` | string | yes | |
| `diagnosis` | string | no | |
| `medications` | array | no | `{ name, dosage, duration, instruction }` |
| `advice` | string | no | |
| `followUpDate` | Date | no | |
| `issuedAt` | Date | yes | |
| timestamps | Date | yes | |

### 3.7 `consultationNotes`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `appointmentId` | ObjectId ref | yes | |
| `doctorId` | ObjectId ref | yes | |
| `patientId` | string | yes | |
| `note` | string | no | |
| `attachmentUrl` | string | no | downloadable note/report URL |
| `attachmentName` | string | no | |
| timestamps | Date | yes | |

### 3.8 `reviews`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `appointmentId` | ObjectId ref | yes | unique (one review per appointment) |
| `doctorId` | ObjectId ref | yes | |
| `patientId` | string | yes | |
| `rating` | number | yes | 1-5 |
| `comment` | string | no | |
| `isVisible` | boolean | yes | default true |
| timestamps | Date | yes | |

**Indexes:** `{ appointmentId: 1 } unique`, `{ doctorId: 1, createdAt: -1 }`.

### 3.9 `supportTickets`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `name` | string | yes | |
| `email` | string | yes | |
| `subject` | string | yes | |
| `message` | string | yes | |
| `status` | enum | yes | `OPEN`, `IN_REVIEW`, `RESOLVED` |
| `source` | string | no | contact page |
| timestamps | Date | yes | |

### 3.10 `savedDoctors` (Optional)

| Field | Type | Required | Notes |
|---|---|---:|---|
| `patientId` | string | yes | |
| `doctorId` | ObjectId ref | yes | |
| timestamps | Date | yes | |

**Index:** `{ patientId: 1, doctorId: 1 } unique`.

## 4. Relationships

```mermaid
erDiagram
  USER ||--o| DOCTOR_PROFILE : "operator has"
  DEPARTMENT ||--o{ DOCTOR_PROFILE : categorizes
  DOCTOR_PROFILE ||--o{ SLOT : offers
  USER ||--o{ APPOINTMENT : books
  DOCTOR_PROFILE ||--o{ APPOINTMENT : receives
  SLOT ||--o| APPOINTMENT : reserved_for
  APPOINTMENT ||--o{ PAYMENT : has
  APPOINTMENT ||--o{ PRESCRIPTION : produces
  APPOINTMENT ||--o{ CONSULTATION_NOTE : has
  APPOINTMENT ||--o| REVIEW : receives
  USER ||--o{ SAVED_DOCTOR : saves
  DOCTOR_PROFILE ||--o{ SAVED_DOCTOR : saved
```

Notes:
- `USER` is Better Auth-managed user.
- `doctorProfiles.userId`, `appointments.patientId/doctorUserId`, `payments.patientId` reference Better Auth user IDs.

## 5. Data Integrity & Concurrency

### Slot collision / double booking
- Validate slot ownership/date/time window on create/update.
- Disallow overlapping active slots for same doctor (`startAt < other.endAt && endAt > other.startAt`).
- Booking uses atomic guard:
  - find slot by `_id + doctorId + status=AVAILABLE` and update to `RESERVED`/`BOOKED` conditionally; fail if no match.
  - create appointment with unique slot constraint.
  - create pending payment.
- Use MongoDB transaction when replica set/Atlas supports it; fallback to atomic conditional writes + compensating cleanup.

### Payment idempotency
- `transactionId` unique.
- Callback/IPN handler checks current payment status before transition.
- Only transition `INITIATED/VALIDATION_PENDING/FAILED?` -> `PAID` after server-side SSLCommerz validation.
- Repeated success callbacks return success without double-updating appointment.

### Status transition rules
- Appointment: `PENDING_PAYMENT -> CONFIRMED -> IN_PROGRESS -> COMPLETED`; `PENDING_PAYMENT/CONFIRMED -> CANCELLED` (policy-defined).
- Payment: `INITIATED -> VALIDATION_PENDING -> PAID|FAILED|CANCELLED`.
- Slot: `AVAILABLE -> RESERVED -> BOOKED` (or direct booked) / `AVAILABLE -> CANCELLED`.

## 6. Privacy & Access Rules (Data-level)

- Patients can query only their own `appointments/payments/prescriptions/notes/reviews`.
- Operators can query only appointments/slots tied to their doctor profile/user ID.
- Operators can view patient medical history/symptoms only for their own appointments.
- Admins can query platform-wide records.
- API projections exclude sensitive/internal fields (gateway raw secrets, unnecessary personal data).

## 7. Migration/Seed Plan

- Seed departments (6 required specialties).
- Seed admin account (`admin@caresync.com` / `Admin@1234`) for assignment demo.
- Seed realistic doctors, slots, testimonials/metrics source data as needed.
- Provide seed script in server repo (no secrets committed).

## 8. Open Decisions

- Canonical appointment status enum and UI mapping for `IN_PROGRESS`.
- Slot reservation expiry for unpaid `PENDING_PAYMENT` bookings.
- Whether clinics are a separate collection or represented in `doctorProfiles`.
- Where license/certificate files are stored (ImgBB URL vs dedicated file storage).
- Prescription/note downloadable format (PDF generated on demand vs stored file URL).
- Review/rating creation flow (post-completed appointment) — needed for "average patient ratings" aggregation.
