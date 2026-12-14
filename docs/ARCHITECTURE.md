# Architecture — VerifiChain

## 1. Architectural style

VerifiChain follows a **classic three-tier web architecture**:

1. **Presentation tier** — React single-page application (`frontend/`), served as static assets (Vite dev server or production build).
2. **Application tier** — Node.js **Express 5** REST API (`backend/src`), stateless except for JWT/session cookies.
3. **Data tier** — **MongoDB** accessed through **Mongoose** ODM.

There is **no blockchain node** or smart contract layer. Certificate trust is established by server-side checks: issuer approval status, record status, expiry, and **SHA-256 integrity hash** recomputation.

---

## 2. Three-tier deployment view

```mermaid
flowchart TB
  subgraph presentation["Presentation tier"]
    Browser["Web browser"]
    SPA["React SPA (Vite build)"]
    Browser --> SPA
  end

  subgraph application["Application tier"]
    API["Express API :43124"]
    AuthMW["Middleware: helmet, cors, auth, rate limit"]
    API --> AuthMW
  end

  subgraph data["Data tier"]
    Mongo["MongoDB"]
    Models["Mongoose models"]
    Models --> Mongo
  end

  SPA -->|"HTTPS/HTTP JSON + cookies"| API
  AuthMW --> Models
```

---

## 3. Backend internal layering

```mermaid
flowchart LR
  subgraph routes["Routes"]
    R1["authRoutes"]
    R2["adminRoutes"]
    R3["issuerRoutes"]
    R4["studentRoutes"]
    R5["verifyRoutes"]
    R6["institutionRoutes"]
  end

  subgraph controllers["Controllers"]
    C["auth / admin / issuer / student / verify / institution"]
  end

  subgraph services["Services"]
    S1["cryptoService"]
    S2["verificationService"]
    S3["pdfService"]
    S4["qrService"]
    S5["auditService"]
  end

  subgraph persistence["Persistence"]
    M["User, Institution, Certificate, AuditLog"]
  end

  routes --> controllers
  controllers --> services
  controllers --> M
  services --> M
```

| Layer | Responsibility | Key files |
|-------|----------------|-----------|
| **Entry** | HTTP server bootstrap, DB connect | `index.js`, `config/db.js` |
| **App factory** | Mount middleware & routers | `app.js` → `createApp()` |
| **Routes** | URL namespaces, middleware stacks | `routes/*.js` |
| **Controllers** | Parse input, HTTP codes, orchestration | `controllers/*.js` |
| **Services** | Domain logic reusable across controllers | `services/*.js` |
| **Models** | Schema, validation, indexes | `models/*.js` |

---

## 4. Front-end structure

```mermaid
flowchart TB
  main["main.jsx"] --> App["App.jsx"]
  App --> AuthProvider["AuthContext"]
  App --> Router["React Router"]
  Router --> Public["PublicLayout: Landing, Login, Register, Verify"]
  Router --> Admin["ProtectedRoute admin → AppLayout"]
  Router --> Issuer["ProtectedRoute issuer → AppLayout"]
  Router --> Student["ProtectedRoute student → AppLayout"]
  Admin --> AdminPages["admin/* pages"]
  Issuer --> IssuerPages["issuer/* pages"]
  Student --> StudentPages["student/* pages"]
  AuthProvider --> Client["api/client.js → fetch /api"]
```

The Vite dev server proxies API calls to the backend; the client uses `credentials: 'include'` for cookie-based JWT.

---

## 5. Data flow — certificate issuance

```mermaid
sequenceDiagram
  participant I as Issuer browser
  participant API as Express API
  participant Crypto as cryptoService
  participant DB as MongoDB

  I->>API: POST /api/issuer/certificates (JWT cookie)
  API->>API: ensureApprovedIssuer()
  API->>API: generateCertificateId()
  API->>Crypto: computeIntegrityHash(fields)
  Crypto-->>API: SHA-256 hex
  API->>DB: Certificate.create(...)
  API->>API: generateQrDataUrl()
  API->>API: logAudit(CERTIFICATE_ISSUED)
  API-->>I: certificate, verifyUrl, qrCodeDataUrl
```

---

## 6. Data flow — public verification

```mermaid
sequenceDiagram
  participant P as Public user
  participant API as Express API
  participant VS as verificationService
  participant DB as MongoDB

  P->>API: GET /api/verify/:certificateId
  API->>DB: find certificate + populate institution
  API->>VS: evaluateCertificate(cert)
  VS->>VS: recompute hash; check status, expiry, institution
  VS-->>API: outcome + message
  API->>API: logAudit(VERIFICATION_REQUEST)
  API-->>P: outcome, public certificate view
```

See also standalone diagram: `docs/diagrams/sequence-verify.mmd`.

---

## 7. Security boundaries

```mermaid
flowchart TB
  subgraph public_zone["Public zone (no JWT)"]
    V["GET /api/verify/:id"]
    IR["POST /api/institutions/register"]
    SR["POST /api/auth/register"]
    LG["POST /api/auth/login"]
    HC["GET /api/health"]
  end

  subgraph auth_zone["Authenticated zone"]
    ME["GET/PATCH /api/auth/*"]
    ST["/api/student/*"]
    IS["/api/issuer/*"]
    AD["/api/admin/*"]
  end

  subgraph trust["Trust mechanisms"]
    JWT["JWT in httpOnly cookie / Bearer"]
    RBAC["requireRoles middleware"]
    RL["rateLimit on login & verify"]
    BC["bcrypt password hashes"]
    HASH["SHA-256 integrityHash"]
  end

  public_zone --> API["Express"]
  auth_zone --> API
  API --> JWT
  API --> RBAC
  API --> RL
  API --> BC
  API --> HASH
```

### Boundary rules

| Zone | Endpoints | Controls |
|------|-----------|----------|
| **Public read/write (limited)** | Verify, institution register, student register, login | Rate limits; no PII beyond verify view |
| **Authenticated** | Student, issuer, profile | `authenticate` middleware |
| **Admin-only** | `/api/admin/*` | `authenticate` + `requireRoles('admin')` |
| **Issuer-only** | `/api/issuer/*` | `authenticate` + `requireRoles('issuer')` + institution approval |
| **Student-only** | `/api/student/*` | `authenticate` + `requireRoles('student')` + email match on certificates |

**Secrets** (`JWT_SECRET`, `HMAC_SECRET`, `MONGODB_URI`) remain on the server. Integrity hashes and audit logs are server-written; clients cannot set `integrityHash` via public APIs.

---

## 8. Verification outcome precedence

Implemented in `verificationService.js`:

1. Certificate missing → `INVALID / NOT FOUND`
2. Hash mismatch → `TAMPERED`
3. `status === 'revoked'` → `REVOKED`
4. `expiryDate` in the past → `EXPIRED`
5. Institution not `approved` → `ISSUER UNVERIFIED`
6. Otherwise → `VALID`

---

## 9. Cross-cutting concerns

| Concern | Implementation |
|---------|----------------|
| Logging | `morgan('dev')` HTTP logs |
| Audit trail | `AuditLog` collection + `logAudit()` |
| Errors | `errorHandler.js` after routes |
| 404 | JSON `{ success: false, message: 'Route not found' }` |
| CORS | `env.corsOrigin`, credentials enabled |

---

## 10. Related documents

- `docs/SYSTEM_DESIGN.md` — module breakdown and UML references  
- `docs/DATABASE_DESIGN.md` — entity relationships  
- `docs/API_DOCUMENTATION.md` — REST catalogue  
- `docs/diagrams/deployment.mmd` — deployment diagram source