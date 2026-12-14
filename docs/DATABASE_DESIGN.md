# Database Design — VerifiChain

**Database engine:** MongoDB  
**Access layer:** Mongoose 9.x (`backend/src/models/`)

Collections map 1:1 to Mongoose models: `users`, `institutions`, `certificates`, `auditlogs` (default pluralization).

---

## 1. Entity-relationship diagram

```mermaid
erDiagram
  USER ||--o{ CERTIFICATE : "issues (issuedByUserId)"
  USER }o--|| INSTITUTION : "belongs to (institutionId, issuers)"
  INSTITUTION ||--{ CERTIFICATE : "owns (institutionId)"
  USER ||--o{ AUDIT_LOG : "performs (userId, optional)"
  CERTIFICATE ||--o{ AUDIT_LOG : "referenced by (certificateId string)"

  USER {
    ObjectId _id PK
    string email UK
    string passwordHash
    string role "admin|issuer|student"
    string fullName
    ObjectId institutionId FK
    boolean isActive
    string phone
    string jobTitle
    datetime createdAt
    datetime updatedAt
  }

  INSTITUTION {
    ObjectId _id PK
    string name
    string registrationNumber
    string contactEmail
    string address
    string website
    string status "pending|approved|rejected|suspended"
    string statusReason
    ObjectId registeredByUserId FK
    datetime createdAt
    datetime updatedAt
  }

  CERTIFICATE {
    ObjectId _id PK
    string certificateId UK
    string recipientName
    string recipientEmail
    string title
    string description
    string courseInfo
    ObjectId institutionId FK
    ObjectId issuedByUserId FK
    date issueDate
    date expiryDate
    string integrityHash
    string status "active|revoked|expired"
    datetime revokedAt
    string revocationReason
    ObjectId revokedByUserId FK
    datetime createdAt
    datetime updatedAt
  }

  AUDIT_LOG {
    ObjectId _id PK
    ObjectId userId FK
    string action
    string certificateId
    ObjectId institutionId FK
    object details
    string ipAddress
    datetime createdAt
  }
```

---

## 2. Relationships (narrative)

| From | To | Cardinality | Join field | Notes |
|------|-----|-------------|------------|-------|
| User | Institution | N:1 (optional) | `User.institutionId` | Issuers must have institution; students/admins typically null |
| Institution | Certificate | 1:N | `Certificate.institutionId` | All certificates scoped to one institution |
| User (issuer) | Certificate | 1:N | `Certificate.issuedByUserId` | Issuance attribution |
| User | AuditLog | 1:N | `AuditLog.userId` | Nullable for anonymous verify/register events |
| Certificate | AuditLog | 1:N | `AuditLog.certificateId` | Stores public `VC-...` string, not ObjectId |

**Student ↔ Certificate:** There is no foreign key from User to Certificate. Students are linked implicitly when `Certificate.recipientEmail` equals `User.email` (case-normalized lowercase in schema).

---

## 3. Data dictionary

### 3.1 User (`users`)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | PK | MongoDB identifier |
| `email` | String | required, unique, lowercase | Login identity |
| `passwordHash` | String | required | bcrypt hash, never returned in list APIs |
| `role` | String | enum: `admin`, `issuer`, `student` | RBAC role |
| `fullName` | String | required | Display name |
| `institutionId` | ObjectId | ref Institution, default null | Issuer's institution |
| `isActive` | Boolean | default true | Soft disable |
| `phone` | String | default `""` | Profile |
| `jobTitle` | String | default `""` | Profile (issuers) |
| `createdAt` / `updatedAt` | Date | timestamps | Audit |

**Indexes:** `{ role: 1 }`, `{ institutionId: 1 }`

---

### 3.2 Institution (`institutions`)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | PK | |
| `name` | String | required | Legal or brand name |
| `registrationNumber` | String | optional | Govt / accreditation ID |
| `contactEmail` | String | required, lowercase | Primary contact |
| `address` | String | optional | |
| `website` | String | optional | |
| `status` | String | enum, default `pending` | Approval workflow |
| `statusReason` | String | optional | Admin notes |
| `registeredByUserId` | ObjectId | ref User | Set when admin registers |
| `createdAt` / `updatedAt` | Date | timestamps | |

**Indexes:** `{ status: 1 }`, `{ name: 1 }`

---

### 3.3 Certificate (`certificates`)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | PK | Internal id |
| `certificateId` | String | required, unique | Public id, format `VC-{HEX}` |
| `recipientName` | String | required | Printed name |
| `recipientEmail` | String | required, lowercase | Wallet join key |
| `title` | String | required | Award title |
| `description` | String | default `""` | Longer text |
| `courseInfo` | String | default `""` | Programme/course line |
| `institutionId` | ObjectId | required, ref Institution | Issuing org |
| `issuedByUserId` | ObjectId | required, ref User | Issuer user |
| `issueDate` | Date | required | |
| `expiryDate` | Date | default null | Optional validity end |
| `integrityHash` | String | required | SHA-256 hex of canonical payload |
| `status` | String | enum, default `active` | `revoked` set on revoke |
| `revokedAt` | Date | default null | |
| `revocationReason` | String | default `""` | |
| `revokedByUserId` | ObjectId | ref User | |
| `createdAt` / `updatedAt` | Date | timestamps | |

**Indexes:** `{ recipientEmail: 1 }`, `{ institutionId: 1 }`, `{ status: 1 }`

**Integrity payload fields** (hashed, not stored separately): `certificateId`, `recipientName`, `recipientEmail`, `institutionId`, `title`, `description`, `courseInfo`, `issueDate`, `expiryDate` — see `cryptoService.canonicalCertificatePayload()`.

---

### 3.4 AuditLog (`auditlogs`)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `_id` | ObjectId | PK | |
| `userId` | ObjectId | ref User, optional | Actor |
| `action` | String | required | e.g. `LOGIN_SUCCESS`, `CERTIFICATE_ISSUED` |
| `certificateId` | String | optional | Public certificate id |
| `institutionId` | ObjectId | ref Institution, optional | |
| `details` | Mixed | default `{}` | Structured metadata |
| `ipAddress` | String | default `""` | From `req.ip` |
| `createdAt` | Date | createdAt only | Immutable log row |

**Indexes:** `{ action: 1, createdAt: -1 }`, `{ userId: 1 }`

---

## 4. Sample audit `action` values

| Action | Typical trigger |
|--------|-----------------|
| `STUDENT_REGISTERED` | Student sign-up |
| `LOGIN_SUCCESS` / `LOGIN_FAILED` | Authentication |
| `INSTITUTION_REGISTERED` | Admin creates institution |
| `INSTITUTION_REGISTRATION_REQUEST` | Public institution form |
| `INSTITUTION_APPROVED` / `_REJECTED` / `_SUSPENDED` | Admin status change |
| `ISSUER_CREATED` | Admin creates issuer account |
| `CERTIFICATE_ISSUED` | Issuer issuance |
| `CERTIFICATE_REVOKED` | Issuer revocation |
| `CERTIFICATE_DOWNLOAD` | PDF download |
| `VERIFICATION_REQUEST` | Public verify API |
| `USER_STATUS_CHANGED` | Admin activates/deactivates user |

---

## 5. Seeding & demo data

`backend/scripts/seed.js` populates demo users and certificates including:

- `VC-DEMO-VALID-001` — valid verification fixture
- `VC-DEMO-REVOKED-001` — revoked status
- `VC-DEMO-EXPIRED-001` — past expiry date

Used by Vitest suite (`runSeed({ force: true })`).

---

## 6. Physical design notes

- **Collation:** email fields normalized to lowercase at schema level.
- **Search:** issuer/admin list endpoints use case-insensitive regex on `certificateId`, `recipientName`, `title` (consider text indexes for large deployments).
- **Retention:** audit logs have no TTL index in current code; production would define archival policy.