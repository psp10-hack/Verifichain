# VerifiChain — Full project context for academic report writing

**How to use this file:** Copy the entire document (or paste it into ChatGPT / another AI) with a prompt such as:

> *Using only the information below, write a complete Final Year / FSD project report for **VerifiChain** including: title page outline, abstract, introduction, problem statement, objectives, literature review (brief), system analysis, requirement specification, system design (architecture, database, modules), implementation, testing, results, security analysis, user manual summary, conclusion, limitations, and future scope. Use formal academic tone. Add suggested diagrams (describe what to draw).*

---

## 1. Project identity

| Field | Value |
|--------|--------|
| **Project name** | VerifiChain |
| **Tagline** | A Secure Digital Certificate Issuance and Verification Platform |
| **Type** | Full-stack web application (academic / FSD software engineering project) |
| **Trust model** | **Centralized** — approved institutions issue records in MongoDB; integrity via **SHA-256** hashing; **not** blockchain or Web3 |
| **Primary users** | Platform administrator, institution issuers, students (recipients), public verifiers (employers, HR, anyone) |

---

## 2. Problem statement

Educational institutions and training organizations issue certificates on paper or as unverified PDFs. Forgery, loss of records, slow manual verification, and inconsistent branding are common. Employers cannot easily confirm that a PDF was issued by a real institution and not altered after issue.

**VerifiChain** centralizes the certificate lifecycle: institutions register and get approved; authorized issuers create credentials with a tamper-evident integrity hash; students access credentials linked to their email; anyone can verify by certificate ID, QR payload, or uploaded file without creating an account.

---

## 3. Objectives

1. Provide **role-based access** for admin, issuer, and student accounts.
2. Allow **institution onboarding** with administrator approval before issuers can log in.
3. Enable issuers to **issue**, **list**, **preview**, and **revoke** certificates for their institution only.
4. Generate **PDF certificates** with institution logo, customizable font, double border design, embedded **QR code** (encoding certificate ID), and human-readable certificate ID under the QR.
5. Offer **public verification** (no login): by ID, PDF upload, or image upload; return outcomes VALID, REVOKED, EXPIRED, TAMPERED, NOT FOUND, or ISSUER UNVERIFIED.
6. Maintain an **audit log** of security-relevant actions (login, issuance, verification, approvals, revocations).
7. Expose a **REST API** documented for Postman and viva demonstration.
8. Use a modern **MERN-style** stack suitable for demonstration, testing, and syllabus mapping (FSD).

---

## 4. Technology stack

| Layer | Technology | Notes |
|-------|------------|--------|
| Frontend | **React 19**, **Vite 8**, **React Router 7** | SPA on port **43123**; proxies `/api` to backend |
| Backend | **Node.js**, **Express 5** | REST API on port **43124** |
| Database | **MongoDB** via **Mongoose** | Database name `verifichain`; optional in-memory Mongo if `MONGODB_URI` unset |
| Auth | **JWT** in **httpOnly cookie** + optional `Authorization: Bearer` | Passwords hashed with **bcrypt** (12 rounds) |
| PDF | **PDFKit** | Landscape A4, branding, QR image buffer |
| QR | **qrcode** library | PNG; payload is **certificate ID only** (not a long URL required for verification) |
| Upload verify | **Multer** (memory), **pdf-parse**, **jimp**, **jsQR** | Extract ID from PDF text or QR in uploaded image/PDF |
| Security HTTP | **helmet**, **cors**, **express-rate-limit** on login and verify routes | |
| Tests | **Vitest**, **supertest** | API integration tests in `backend/tests/` |
| UI design | Cairn-inspired theme (`cairn-theme.css`): fog palette, serif display type, vista imagery | Optional full Cairn reference page at `/reference/cairn` |

---

## 5. System architecture (three-tier)

```
[Browser] → React SPA (presentation)
         → HTTP/JSON + cookies
         → Express API (application): routes → controllers → services
         → Mongoose models
         → MongoDB (data)
```

**Backend layers:**

- **Routes** — mount paths under `/api/*`
- **Controllers** — validate input, call services, HTTP responses
- **Services** — crypto, verification logic, PDF/QR, audit, issuer access rules
- **Middleware** — `authenticate`, role guards, upload handlers, error handler
- **Models** — Mongoose schemas

**No microservices.** Single monolithic API and single SPA.

---

## 6. Database design (MongoDB collections)

### 6.1 Account segregation (not one generic `users` table)

| Collection | Purpose | Key fields |
|------------|---------|------------|
| `admin_accounts` | Platform admins | email, passwordHash, fullName, isActive, phone |
| `issuer_accounts` | Institution staff who issue certs | email, passwordHash, fullName, institutionId, jobTitle, issuerApprovalStatus (`pending`/`approved`/`rejected`), isActive |
| `student_accounts` | Recipients who log in to view certs | email, passwordHash, fullName, isActive, phone |

Email is **globally unique** across all three collections (login searches all three).

Legacy migration: script `npm run migrate-accounts` splits old `users` collection if present.

### 6.2 `institutions`

| Field | Description |
|-------|-------------|
| name, contactEmail, registrationNumber, address, website | Organization profile |
| status | `pending`, `approved`, `rejected`, `suspended` |
| statusReason | Admin notes |
| registeredByUserId | Reference to `IssuerAccount` who applied (public registration) |
| logoContentType, logoData (binary, not selected by default) | College logo for PDF and preview |

### 6.3 `certificates`

| Field | Description |
|-------|-------------|
| certificateId | Unique public ID, e.g. `VC-DEMO-VALID-001` or generated `VC-<hex>` |
| recipientName, recipientEmail | Holder |
| title, description, courseInfo, eventCourse | Credential content |
| mobile, fontStyle | Optional metadata included in integrity hash |
| institutionId, issuedByUserId | Issuing org and issuer account |
| issueDate, expiryDate | Validity window |
| integrityHash | SHA-256 of canonical JSON of fields |
| status | `active`, `revoked`, `expired` |
| revokedAt, revocationReason, revokedByUserId | Revocation audit trail |

### 6.4 `auditlogs`

| Field | Description |
|-------|-------------|
| userId, accountType | Who acted (if logged in) |
| action | e.g. `LOGIN_SUCCESS`, `VERIFICATION_REQUEST`, `INSTITUTION_APPROVED`, `CERTIFICATE_ISSUED` |
| certificateId, institutionId | Context |
| details | JSON metadata (passwords/tokens stripped) |
| ipAddress, timestamps | |

---

## 7. Security and integrity

### 7.1 Passwords

- Stored as **bcrypt** hashes only; never returned in API responses.
- Minimum 8 characters on registration.

### 7.2 JWT session

- Issued on login; contains user id (`sub`) and `role`.
- Sent as httpOnly cookie `token` (8-hour max age in demo config).
- Middleware `authenticate` loads account from correct collection by id + role.

### 7.3 Issuer dual-gate (cannot log in until)

1. Linked **institution** `status === 'approved'`
2. Issuer’s own **`issuerApprovalStatus === 'approved'`** and `isActive`

Enforced in `issuerAccessService.js` at login.

### 7.4 Certificate integrity (SHA-256)

- On issuance, server builds **canonical JSON** of defined fields (certificateId, names, emails, institutionId, titles, dates, fontStyle, etc.).
- `integrityHash = SHA256(canonical)`.
- On verification, hash is **recomputed** and compared; mismatch → outcome **TAMPERED**.
- This detects post-issuance tampering of stored fields, not aesthetic PDF edits unless they imply different underlying data.

### 7.5 Authorization rules (summary)

| Role | Scope |
|------|--------|
| Admin | Full platform: institutions, issuers, all certificates, audit logs, revoke any cert |
| Issuer | Own **approved** institution only: issue, list, revoke, PDF, team issuer requests |
| Student | Certificates where `recipientEmail` matches student login email |
| Guest | Public verify + download PDF for valid/expired outcomes only |

### 7.6 Rate limiting

- Login and public verify endpoints rate-limited to reduce abuse.

---

## 8. Verification logic (public)

**Entry points:**

1. `GET /api/verify/:certificateId` — lookup by ID (case-insensitive normalized).
2. `POST /api/verify/upload` — multipart file (PDF or image, max 8 MB).

**Evaluation order** (`verificationService.js`):

1. Certificate not found → **INVALID / NOT FOUND**
2. Recompute integrity hash → mismatch → **TAMPERED**
3. Status revoked → **REVOKED**
4. Expired (status or past expiryDate) → **EXPIRED**
5. Institution not approved → **ISSUER UNVERIFIED**
6. Else → **VALID**

Each verification request is **audited** (`VERIFICATION_REQUEST`).

**Upload path:** extract certificate ID from PDF text patterns or decode QR from image; then same evaluation as ID lookup.

---

## 9. Certificate issuance flow (issuer)

1. Issuer logs in (approved institution + approved issuer account).
2. Opens **Issue certificate** form:
   - Recipient name, email, title, description
   - Event/course from predefined list or **custom** event/course string
   - Issue/expiry dates
   - **Font style** with live browser preview
   - Optional **institution logo** upload (PNG/JPEG/WebP, max 2 MB) — stored on institution, embedded in PDF
3. Server generates unique `certificateId`, computes `integrityHash`, saves document, logs audit event.
4. QR code generated with payload = `certificateId` only.
5. PDF built via PDFKit: double gold/navy borders, logo, formatted text, QR, label **SCAN FOR ID** and ID text below QR.

---

## 10. Institution and issuer onboarding

### 10.1 Public registration (home page)

- **Not sign-in** — sign-**up** for institution + primary issuer in one form.
- Creates `institution` with `status: pending`.
- Creates `issuer_accounts` with `issuerApprovalStatus: pending`, `isActive: false`.
- Admin must approve institution (and issuers for that institution get updated on institution approval).

### 10.2 Additional issuers (issuer team)

- Approved issuers can request **team issuer** accounts for same institution.
- New issuer rows start as `pending` until **admin** approves in **Issuers** screen.

### 10.3 Registration status page

- Public `GET /api/institutions/registration-status?email=` tells applicant if institution/issuer approved and whether login is allowed.

---

## 11. Complete feature list by module

### 11.1 Public (no login)

- Landing page: product overview, institution register form, links to verify/login
- Verify by certificate ID
- Verify by PDF/image upload
- Download public PDF (valid/expired)
- View QR as PNG via API
- Student self-registration (`POST /api/auth/register`)
- Institution registration (`POST /api/institutions/register`)
- Institution registration status check
- Demo lab page (explains API flows for viva / MongoDB Compass)
- Optional Cairn reference landing (`/reference/cairn`) — design reference only

### 11.2 Student portal

- Dashboard: count of certificates linked to email
- List all certificates
- **Search** certificates by ID, title, event/course, recipient name (case-insensitive)
- Certificate detail view with preview component
- Download PDF for own certificates

### 11.3 Issuer portal

- Dashboard: institution stats, recent certificates, preview
- Issue certificate (custom event, fonts, logo)
- List/search institution certificates
- Certificate detail, revoke with reason
- Download PDF
- **Issuer team**: list team members, submit new issuer for admin approval
- Institution branding API (logo get/upload)

### 11.4 Admin portal

- **Dashboard** with **live data** (not placeholders): counts, pending institution queue, pending issuer queue, recent verifications, recent issuance, recent audit snippets
- Institutions: list, approve/reject/suspend
- Issuers: list, approve/reject pending, create issuer manually
- Certificates: system-wide list/search, download PDF, revoke
- Audit logs: list with filters (e.g. `verification_request`, pending approval actions)
- Users: list segregated `{ admins, issuers, students }`, activate/deactivate accounts
- Profile page (all roles share profile update)

### 11.5 Cross-cutting

- Audit logging for auth, issuance, verification, approvals, revocations
- Automatic expiry job logic when verifying (may mark cert expired)
- Environment-based MongoDB (persistent or in-memory)
- Seed script with demo data
- Postman collection under `docs/postman/` (baseUrl must be `http://localhost:43124` without typos)
- Health endpoint with collection counts in development

---

## 12. REST API endpoint catalog

**Base:** `http://127.0.0.1:43124/api`

### Auth — `/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | None | Student register |
| POST | `/auth/login` | None | Login |
| POST | `/auth/logout` | None | Logout |
| GET | `/auth/me` | JWT | Profile |
| PATCH | `/auth/profile` | JWT | Update profile |

### Institutions — `/institutions`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/institutions/register` | None | Public institution + issuer signup |
| GET | `/institutions/registration-status` | None | Check approval by email |

### Verify — `/verify`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/verify/:certificateId` | None | Verify by ID |
| POST | `/verify/upload` | None | Verify by file |
| GET | `/verify/:certificateId/pdf` | None | Public PDF download |
| GET | `/verify/:certificateId/qr.png` | None | QR image |

### Student — `/student` (JWT, role student)

| GET | `/student/dashboard` | | Summary + cert list |
| GET | `/student/certificates` | | List/search (`?q=`) |
| GET | `/student/certificates/:id` | | Detail |
| GET | `/student/certificates/:id/pdf` | | PDF |

### Issuer — `/issuer` (JWT, role issuer)

| GET | `/issuer/dashboard` | | Stats + recent |
| GET | `/issuer/certificate-options` | | Form dropdowns |
| GET/POST | `/issuer/institution/branding`, `/logo` | | Logo |
| POST | `/issuer/certificates` | | Issue |
| GET | `/issuer/certificates` | | List |
| GET | `/issuer/certificates/:id` | | Detail |
| POST | `/issuer/certificates/:id/revoke` | | Revoke |
| GET | `/issuer/certificates/:id/pdf` | | PDF |
| GET/POST | `/issuer/team-issuers` | | Team issuers |

### Admin — `/admin` (JWT, role admin)

| GET | `/admin/dashboard` | | Live stats/queues |
| GET/POST/PATCH | `/admin/institutions` | | CRUD + status |
| GET/POST/PATCH | `/admin/issuers` | | Issuers + approval |
| GET/PATCH | `/admin/users` | | Account lists / active flag |
| GET | `/admin/certificates` | | All certs |
| GET | `/admin/certificates/:id/pdf` | | PDF |
| POST | `/admin/certificates/:id/revoke` | | Revoke |
| GET | `/admin/audit-logs` | | Filtered audit |

### Health

| GET | `/health` | None | Liveness + DB counts (dev) |

Full detail: `docs/API_DOCUMENTATION.md`.

---

## 13. Frontend routes (UI map)

| Route | Page | Who |
|-------|------|-----|
| `/` | Landing + institution register | Public |
| `/verify`, `/verify/:certificateId` | Verification | Public |
| `/login`, `/register` | Auth | Public |
| `/institution-status` | Registration status | Public |
| `/demo` | Demo lab / API help | Public |
| `/reference/cairn` | Design reference | Public |
| `/admin/*` | Admin dashboard, institutions, issuers, certificates, audit, profile | Admin |
| `/issuer/*` | Dashboard, issue, certificates, team, profile | Issuer |
| `/student/*` | Dashboard, certificate detail, profile | Student |

---

## 14. Demo data (after seed)

**Password for all demo accounts:** `ChangeMe!123`

| Role | Email |
|------|--------|
| Admin | admin@verifichain.demo |
| Issuer (NIT Demo) | issuer@nitdemo.edu |
| Issuer (Global Skills) | issuer@globalskills.demo |
| Student | student@example.com |
| Student 2 | arjun@example.com |

**Sample certificate IDs:**

| ID | Status |
|----|--------|
| VC-DEMO-VALID-001 | active |
| VC-DEMO-REVOKED-001 | revoked |
| VC-DEMO-EXPIRED-001 | expired |

---

## 15. How to run the project (developer / viva)

```bash
cd verifichain
git pull
npm run setup          # install backend + frontend deps
npm run repair-hashes  # optional once if old certs fail verify
npm run dev            # starts API :43124 and UI :43123
```

**If MongoDB already has data** and startup seed skips or warns: use `npm run reseed` for fresh demo, or `npm run migrate-accounts` if legacy `users` collection exists.

**MongoDB Compass:** connect to `mongodb://127.0.0.1:27017`, database `verifichain`, inspect collections listed in section 6.

**Postman:** import `docs/postman/VerifiChain.postman_collection.json`; set environment `baseUrl` to `http://localhost:43124` (no extra `}` characters). Use Postman Console to see JSON responses.

---

## 16. Viva demonstration script (step-by-step)

1. **Public verify** — Open Verify, enter `VC-DEMO-VALID-001` → show VALID, institution name, download PDF.
2. **Tamper narrative** — Explain SHA-256 hash; if DB record edited, outcome becomes TAMPERED.
3. **Revoked** — Verify `VC-DEMO-REVOKED-001` → REVOKED.
4. **Expired** — Verify `VC-DEMO-EXPIRED-001` → EXPIRED.
5. **Upload** — Upload a downloaded PDF on Verify page → same result via extracted ID.
6. **Institution flow** — Show home register form → explain pending state → Admin approves institution in Institutions UI.
7. **Issuer login** — issuer@nitdemo.edu → Issue certificate → show custom event, font preview, logo → generate ID and QR.
8. **Student** — student@example.com → My certificates → search by ID → download PDF.
9. **Revoke** — Issuer revokes a cert → verify again shows REVOKED.
10. **Admin** — Dashboard queues, Audit log filter `verification_request`, show segregated accounts in MongoDB Compass.
11. **API** — Demo lab or Postman: `GET /api/verify/:id`, `POST /api/auth/login`.

---

## 17. Testing

- Location: `backend/tests/api.test.js`
- Run: `cd backend && npm test`
- Covers: student registration, login (admin/issuer/student), issuer issue certificate, public verify VALID/REVOKED, institution-scoped access expectations.

Document: `docs/TESTING.md`.

---

## 18. Project folder structure

```
verifichain/
├── backend/
│   ├── src/
│   │   ├── controllers/    # HTTP handlers
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express routers
│   │   ├── services/         # Business logic
│   │   ├── middleware/       # auth, upload, errors
│   │   └── app.js, index.js
│   ├── scripts/seed.js, migrateLegacyUsers.js, repairIntegrityHashes.js
│   └── tests/
├── frontend/
│   ├── src/pages/            # Screens per role
│   ├── src/components/       # Forms, preview, layout, cairn UI
│   └── vite.config.js        # proxy /api → backend
├── docs/                     # API, architecture, roles, this file
└── package.json              # npm run dev runs both servers
```

Additional docs: `ARCHITECTURE.md`, `TECH_STACK.md`, `USER_GUIDE.md`, `REQUIREMENTS.md`, `SYLLABUS_MAPPING.md`, `DATABASE_ACCOUNTS.md`, `PLUGINS_SETUP.md`.

---

## 19. Design decisions (for “why not blockchain?” section)

- **Centralized ledger** in MongoDB is simpler for academic scope, faster queries, and institution-controlled governance.
- **SHA-256 integrity** gives tamper evidence without cryptocurrency infrastructure.
- **Institution approval** models real-world trust (accredited orgs) rather than anonymous global consensus.
- Trade-off: trust depends on platform operator and DB security; not censorship-resistant like public blockchain.

---

## 20. Limitations (honest)

- Single-server monolith; not horizontally scaled in project scope.
- PDF template is code-driven, not drag-and-drop designer.
- Email delivery to students on issuance not implemented (future work).
- In-memory MongoDB resets on restart unless `MONGODB_URI` set.
- Demo passwords are weak by design for classrooms.

---

## 21. Future enhancements (from project docs)

- Email notifications on issuance
- Bulk CSV import for institutions
- MFA for admins
- Object storage for PDF archives
- Mobile app or PWA for QR scan-to-verify with deep link

---

## 22. Suggested report diagrams (describe to draw)

1. **Context diagram** — VerifiChain between Institutions, Students, Employers, Administrator.
2. **Three-tier architecture** — Browser, Express API, MongoDB (see section 5).
3. **Use case diagram** — Actors: Admin, Issuer, Student, Guest; use cases per section 11.
4. **ER diagram** — institutions, issuer_accounts, student_accounts, admin_accounts, certificates, auditlogs with relationships.
5. **Sequence diagram** — Issue certificate (issuer → API → DB → PDF).
6. **Sequence diagram** — Public verify by upload.
7. **State diagram** — Certificate: active → revoked / expired.
8. **Activity diagram** — Institution registration → admin approval → issuer login.

---

## 23. Sample abstract (AI may adapt)

VerifiChain is a web-based digital certificate management system that enables approved educational institutions to issue tamper-evident credentials, allows students to access and download verifiable PDF documents, and provides employers with a public portal to validate certificate authenticity using unique identifiers, QR codes, or file upload. The system implements role-based access control, segregated account storage, SHA-256 integrity hashing, revocation and expiry handling, and comprehensive audit logging. Built with React, Node.js, Express, and MongoDB, VerifiChain demonstrates a practical centralized alternative to blockchain-based credential systems while meeting core security and usability goals for academic deployment.

---

## 24. Keywords for report

Digital certificates; credential verification; SHA-256 integrity; QR code; MERN stack; role-based access control; MongoDB; Express REST API; React; institution onboarding; audit trail; tamper detection; revocation; academic project; FSD.

---

## 25. Capability matrix (quick reference)

| Action | Guest | Student | Issuer | Admin |
|--------|-------|---------|--------|-------|
| Verify by ID / upload | Yes | Yes | Yes | Yes |
| Download PDF (public valid/expired) | Yes | Yes | Yes | Yes |
| Student register / login | Register | — | — | — |
| Issue certificate | No | No | Yes (own inst.) | No |
| Revoke certificate | No | No | Yes (own inst.) | Yes (all) |
| Approve institution/issuer | No | No | No | Yes |
| Audit logs | No | No | No | Yes |
| View own certificates | No | Yes | No | No |

---

*End of VerifiChain report context. Source repository: VerifiChain FSD project; documentation generated for academic report preparation.*