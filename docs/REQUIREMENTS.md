# Requirements Specification — VerifiChain

**Product:** VerifiChain — digital certificate issuance and public verification platform  
**Version:** 1.0 (aligned with repository implementation)  
**Platform:** Web application (React SPA + Node.js REST API + MongoDB)

## 1. Introduction

### 1.1 Purpose

VerifiChain allows **educational institutions** to register, obtain administrator approval, and **issue tamper-evident digital certificates** to learners. **Students** view certificates issued to their email. **Employers and the public** verify authenticity via certificate ID or QR-linked URL without logging in. **Platform administrators** govern institutions, issuers, users, and audit visibility.

### 1.2 Scope boundaries

- Integrity protection uses **SHA-256 hashing** of canonical certificate fields stored in MongoDB. This is **not** a blockchain or distributed ledger system.
- PDF certificates and QR codes are generated server-side on demand.

### 1.3 User classes

| Role | Description |
|------|-------------|
| **admin** | Platform operator; approves institutions, creates issuers, views global data |
| **issuer** | Institution staff; issues and revokes certificates for an approved institution |
| **student** | Self-registered learner; views/downloads own certificates |
| **public verifier** | Anonymous user; verifies via `/verify/:certificateId` |

---

## 2. Functional requirements

### Authentication & profile

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-01** | The system shall allow students to self-register with email, password (≥ 8 characters), and full name. | Must |
| **FR-02** | The system shall reject duplicate student registration for the same email (HTTP 409). | Must |
| **FR-03** | The system shall authenticate users via email/password and issue a JWT session (httpOnly cookie and/or token in response body). | Must |
| **FR-04** | The system shall enforce rate limiting on login attempts (20 per 15 minutes per client). | Should |
| **FR-05** | The system shall provide logout clearing the session cookie. | Must |
| **FR-06** | Authenticated users shall retrieve their profile via `/api/auth/me`. | Must |
| **FR-07** | Authenticated users shall update full name, phone, and job title. | Should |
| **FR-08** | The system shall reject login for deactivated accounts (`isActive: false`). | Must |

### Institution lifecycle

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-10** | Any visitor shall submit a public institution registration request (status `pending`). | Must |
| **FR-11** | Administrators shall list all institutions and change status: `pending`, `approved`, `rejected`, `suspended`. | Must |
| **FR-12** | Administrators shall register institutions directly via admin API (logged-in admin). | Should |
| **FR-13** | Only **approved** institutions may issue certificates through linked issuers. | Must |

### Issuer & certificate management

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-20** | Administrators shall create issuer accounts bound to an approved institution. | Must |
| **FR-21** | Issuers shall issue certificates with recipient name, recipient email, title, issue date; optional description, course info, expiry date. | Must |
| **FR-22** | Each issued certificate shall receive a unique ID prefixed `VC-` and a computed `integrityHash`. | Must |
| **FR-23** | Upon issuance, the API shall return verification URL and QR code data URL. | Must |
| **FR-24** | Issuers shall list and search certificates for their institution only. | Must |
| **FR-25** | Issuers shall revoke active certificates with an optional reason. | Must |
| **FR-26** | Issuers shall download a PDF representation including QR and verify link. | Must |

### Student wallet

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-30** | Students shall see certificates where `recipientEmail` matches their account email. | Must |
| **FR-31** | Students shall open certificate detail with QR and verify URL. | Must |
| **FR-32** | Students shall download PDF for their own certificates. | Must |
| **FR-33** | Students shall not access certificates issued to other emails. | Must |

### Public verification

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-40** | The system shall expose unauthenticated verification by certificate ID. | Must |
| **FR-41** | Verification shall evaluate outcomes in order: not found → tampered (hash mismatch) → revoked → expired → issuer not approved → valid. | Must |
| **FR-42** | Successful verification responses shall include a reduced public certificate view (no internal ObjectIds). | Must |
| **FR-43** | Verification requests shall be rate limited (60 per minute per client). | Should |

### Administration & audit

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-50** | Administrators shall view dashboard counts (institutions, users, certificates, audit events, pending institutions). | Must |
| **FR-51** | Administrators shall list users (excluding password hash) and activate/deactivate accounts. | Must |
| **FR-52** | Administrators shall list certificates globally (search, limit 200). | Must |
| **FR-53** | The system shall record audit log entries for security-relevant actions (login, issue, revoke, verify, institution changes). | Must |
| **FR-54** | Administrators shall query recent audit logs (limit ≤ 500). | Must |

### API health

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-60** | The API shall expose `GET /api/health` returning service status. | Should |

---

## 3. Non-functional requirements

### Performance & scalability

| ID | Requirement |
|----|-------------|
| **NFR-01** | API JSON body size shall be limited to 1 MB. |
| **NFR-02** | Certificate list endpoints shall use indexed MongoDB queries on `institutionId`, `recipientEmail`, `certificateId`, and `status`. |
| **NFR-03** | Admin certificate listing shall cap results at 200 records per request. |

### Security

| ID | Requirement |
|----|-------------|
| **NFR-10** | Passwords shall never be stored in plain text; bcrypt with cost factor 12. |
| **NFR-11** | JWT secret and HMAC secret shall be configurable via environment variables. |
| **NFR-12** | HTTP security headers shall be applied via Helmet on all API responses. |
| **NFR-13** | CORS shall allow only configured origin with credentials. |
| **NFR-14** | Role-based access control shall deny cross-role access (HTTP 403). |
| **NFR-15** | Failed login attempts shall be audit-logged without revealing which field was wrong. |

### Reliability & maintainability

| ID | Requirement |
|----|-------------|
| **NFR-20** | API responses shall follow a consistent envelope: `{ success, data }` or `{ success: false, message }`. |
| **NFR-21** | Unhandled errors shall pass through centralized error handler middleware. |
| **NFR-22** | Backend shall be testable via injected `createApp()` without binding a network port. |

### Usability

| ID | Requirement |
|----|-------------|
| **NFR-30** | Front-end shall provide distinct navigation for admin, issuer, and student roles. |
| **NFR-31** | Public verify page shall accept certificate ID via route parameter or form input. |
| **NFR-32** | PDF and QR outputs shall embed the public verification URL derived from `PUBLIC_APP_URL`. |

### Portability & deployment

| ID | Requirement |
|----|-------------|
| **NFR-40** | Default API port 43124 and dev front-end proxy to `/api` (Vite) shall support local development. |
| **NFR-41** | MongoDB connection URI shall be externalized (`MONGODB_URI`). |

---

## 4. Traceability note

Functional requirements map to route modules as documented in `docs/API_DOCUMENTATION.md` and to UI routes in `frontend/src/App.jsx`.