# REST API Documentation — VerifiChain

**Base URL (development):** `http://127.0.0.1:43124`  
**API prefix:** `/api`  
**Default response shape:**

```json
{ "success": true, "data": { } }
```

Error:

```json
{ "success": false, "message": "Human-readable error" }
```

**Authentication:** Most protected routes accept either:

- Cookie: `token=<JWT>` (httpOnly, set on login), or
- Header: `Authorization: Bearer <JWT>`

---

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/health` | None | Service liveness check |

**Response `data`:** `{ "status": "ok", "service": "verifichain-api" }`

---

## Auth — `/api/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/register` | None | Student self-registration |
| `POST` | `/api/auth/login` | None | Login (rate limited) |
| `POST` | `/api/auth/logout` | None | Clears session cookie |
| `GET` | `/api/auth/me` | User | Current profile |
| `PATCH` | `/api/auth/profile` | User | Update profile fields |

### `POST /api/auth/register`

**Body:**

```json
{
  "email": "student@example.com",
  "password": "minimum8chars",
  "fullName": "Student Name"
}
```

**Success:** `201` — `data`: `{ id, email, fullName, role: "student" }`  
**Errors:** `409` duplicate email; `400` validation

### `POST /api/auth/login`

**Body:** `{ "email", "password" }`  
**Success:** `200` — `data`: `{ token, user: { id, email, fullName, role, institutionId } }` + `Set-Cookie: token=...`  
**Errors:** `401` invalid credentials; `403` inactive account; `429` rate limit

### `POST /api/auth/logout`

**Success:** `200` — `data`: `{ loggedOut: true }`

### `GET /api/auth/me`

**Success:** `200` — user profile including `phone`, `jobTitle`

### `PATCH /api/auth/profile`

**Body (all optional):** `{ "fullName", "phone", "jobTitle" }`

---

## Institutions — `/api/institutions`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/institutions/register` | None | Public institution application (`pending`) |

### `POST /api/institutions/register`

**Body:**

```json
{
  "name": "Institution Name",
  "contactEmail": "contact@inst.edu",
  "registrationNumber": "",
  "address": "",
  "website": ""
}
```

**Success:** `201` — `data`: `{ message, institutionId, status: "pending" }`

---

## Admin — `/api/admin`

**All routes require:** `authenticate` + role `admin`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/admin/dashboard` | Aggregate counts |
| `GET` | `/api/admin/institutions` | List institutions |
| `POST` | `/api/admin/institutions` | Create institution (pending) |
| `PATCH` | `/api/admin/institutions/:id/status` | Update institution status |
| `POST` | `/api/admin/issuers` | Create issuer user for institution |
| `GET` | `/api/admin/users` | List users (no password hash) |
| `PATCH` | `/api/admin/users/:id/active` | Set `isActive` |
| `GET` | `/api/admin/certificates` | List certificates (`?q=` search, max 200) |
| `GET` | `/api/admin/audit-logs` | Audit trail (`?limit=` max 500) |

### `GET /api/admin/dashboard`

**`data`:** `{ institutions, users, certificates, auditEvents, pendingInstitutions }`

### `POST /api/admin/institutions`

**Body:** `{ name, contactEmail, registrationNumber?, address?, website? }`  
**Success:** `201` — institution document

### `PATCH /api/admin/institutions/:id/status`

**Body:** `{ "status": "approved"|"rejected"|"suspended"|"pending", "statusReason"?: "" }`

### `POST /api/admin/issuers`

**Body:**

```json
{
  "email": "issuer@inst.edu",
  "password": "secret",
  "fullName": "Issuer Name",
  "institutionId": "<ObjectId>",
  "jobTitle": "Certificate Issuer"
}
```

**Precondition:** institution `status === "approved"`  
**Success:** `201`

### `PATCH /api/admin/users/:id/active`

**Body:** `{ "isActive": true|false }`

### `GET /api/admin/certificates`

**Query:** `q` — optional search on id, recipient name, title

### `GET /api/admin/audit-logs`

**Query:** `limit` — default 100, max 500

---

## Issuer — `/api/issuer`

**All routes require:** `authenticate` + role `issuer`  
**Business rule:** issuer's institution must be `approved`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/issuer/dashboard` | Institution stats |
| `POST` | `/api/issuer/certificates` | Issue certificate |
| `GET` | `/api/issuer/certificates` | List institution certificates (`?q=`) |
| `GET` | `/api/issuer/certificates/:certificateId` | Certificate detail |
| `POST` | `/api/issuer/certificates/:certificateId/revoke` | Revoke certificate |
| `GET` | `/api/issuer/certificates/:certificateId/pdf` | Download PDF |

### `GET /api/issuer/dashboard`

**`data`:** `{ institution, stats: { total, active, revoked } }`

### `POST /api/issuer/certificates`

**Body:**

```json
{
  "recipientName": "Recipient",
  "recipientEmail": "recipient@example.com",
  "title": "Certificate Title",
  "description": "",
  "courseInfo": "",
  "issueDate": "2025-06-01",
  "expiryDate": null
}
```

**Success:** `201` — `data`: `{ certificate, verifyUrl, qrCodeDataUrl }`

### `POST /api/issuer/certificates/:certificateId/revoke`

**Body:** `{ "reason"?: "text" }`

### `GET /api/issuer/certificates/:certificateId/pdf`

**Success:** binary PDF (`application/pdf`)

---

## Student — `/api/student`

**All routes require:** `authenticate` + role `student`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/student/dashboard` | Count + certificates for logged-in email |
| `GET` | `/api/student/certificates` | List (`?q=`) |
| `GET` | `/api/student/certificates/:certificateId` | Detail + QR |
| `GET` | `/api/student/certificates/:certificateId/pdf` | Download PDF |

### `GET /api/student/dashboard`

**`data`:** `{ count, certificates[] }` — certificates populated with `institutionId` name/status

### `GET /api/student/certificates/:certificateId`

**`data`:** `{ certificate, verifyUrl, qrCodeDataUrl }`

---

## Verify — `/api/verify`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/verify/:certificateId` | None | Public verification (rate limited) |

### `GET /api/verify/:certificateId`

**Success:** `200`

```json
{
  "success": true,
  "data": {
    "outcome": "VALID",
    "message": "Certificate is authentic and active.",
    "certificate": {
      "certificateId": "VC-...",
      "title": "",
      "courseInfo": "",
      "recipientName": "",
      "issueDate": "",
      "expiryDate": null,
      "institutionName": "",
      "status": "active"
    }
  }
}
```

**Possible `outcome` values:**

- `VALID`
- `INVALID / NOT FOUND`
- `TAMPERED`
- `REVOKED`
- `EXPIRED`
- `ISSUER UNVERIFIED`

`certificate` may be `null` when not found.

---

## HTTP status codes (common)

| Code | Usage |
|------|--------|
| 200 | Success |
| 201 | Created (register, issue, institution) |
| 400 | Validation / business rule |
| 401 | Missing or invalid authentication |
| 403 | Wrong role or inactive / unapproved issuer |
| 404 | Resource not found |
| 409 | Duplicate email |
| 429 | Rate limit exceeded |
| 500 | Unhandled server error |

---

## Front-end proxy note

In development, the React app calls `/api/...` relative URLs; Vite proxies to the backend (`frontend/vite.config.js`). Production typically uses a reverse proxy or shared origin.