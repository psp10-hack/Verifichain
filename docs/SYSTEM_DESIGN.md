# System Design — VerifiChain

## 1. Design overview

VerifiChain is modeled as a **role-based certificate management system** with a clear separation between:

- **Governance** (admin + institution approval),
- **Issuance** (issuer tied to one institution),
- **Ownership view** (student matched by email),
- **Trust checking** (public verifier + cryptographic hash).

Design artefacts use **Mermaid** sources stored under `docs/diagrams/` so they can be rendered in documentation tools or VS Code Mermaid previews.

---

## 2. UML / diagram references

| Diagram type | File | Description |
|--------------|------|-------------|
| **Use case** | [`docs/diagrams/use-case.mmd`](diagrams/use-case.mmd) | Actors: Admin, Issuer, Student, Public verifier; major use cases |
| **Class diagram** | [`docs/diagrams/class.mmd`](diagrams/class.mmd) | Domain entities and key service classes (logical UML) |
| **Sequence — verify** | [`docs/diagrams/sequence-verify.mmd`](diagrams/sequence-verify.mmd) | Public verification flow |
| **Deployment** | [`docs/diagrams/deployment.mmd`](diagrams/deployment.mmd) | Runtime nodes: browser, API server, database |

To render locally, open any `.mmd` file in an editor with Mermaid support, or embed in Markdown:

````markdown
```mermaid
%% paste contents of use-case.mmd
```
````

---

## 3. Module decomposition

### 3.1 Back-end modules

```mermaid
mindmap
  root((VerifiChain API))
    config
      env.js
      db.js
    middleware
      auth.js
      errorHandler.js
      rateLimit.js
    routes
      auth
      admin
      issuer
      student
      verify
      institutions
    controllers
      per route namespace
    services
      cryptoService
      verificationService
      pdfService
      qrService
      auditService
    models
      User
      Institution
      Certificate
      AuditLog
    utils
      certificateId
      apiResponse
```

| Module | Files | Design responsibility |
|--------|-------|------------------------|
| **Configuration** | `config/env.js`, `config/db.js` | Centralize environment and Mongo connection lifecycle |
| **Authentication** | `middleware/auth.js`, `controllers/authController.js` | JWT issuance/validation; role gates |
| **Administration** | `adminRoutes.js`, `adminController.js` | Cross-tenant operations |
| **Institution** | `institutionRoutes.js`, `institutionController.js` | Public onboarding pipeline |
| **Issuance** | `issuerRoutes.js`, `issuerController.js` | Certificate CRUD within institution scope |
| **Student portfolio** | `studentRoutes.js`, `studentController.js` | Email-scoped read and PDF |
| **Verification** | `verifyRoutes.js`, `verifyController.js`, `verificationService.js` | Public trust decisions |
| **Integrity** | `cryptoService.js` | Canonical JSON + SHA-256 |
| **Document export** | `pdfService.js`, `qrService.js` | Human-readable certificate artefacts |
| **Audit** | `auditService.js`, `AuditLog.js` | Non-repudiation support (server-side) |

### 3.2 Front-end modules

| Module | Path | Design responsibility |
|--------|------|------------------------|
| **Routing shell** | `App.jsx` | Role-based route trees |
| **Auth state** | `context/AuthContext.jsx` | Session user, login/logout |
| **Access control** | `components/ProtectedRoute.jsx` | Redirect unauthenticated / wrong role |
| **Layout** | `components/Layout.jsx` | Public vs app chrome, nav links |
| **API adapter** | `api/client.js` | Uniform `fetch` wrapper |
| **Admin UI** | `pages/admin/*` | Institutions, issuers, certificates, audit |
| **Issuer UI** | `pages/issuer/*` | Dashboard, issue form, list, detail |
| **Student UI** | `pages/student/*` | Dashboard, certificate detail |
| **Public** | `Landing.jsx`, `Verify.jsx`, `Login.jsx`, `Register.jsx` | Marketing and verify entry points |

---

## 4. Key design decisions

| Decision | Rationale |
|----------|-----------|
| **MongoDB document store** | Certificate + institution documents fit flexible schema; indexes support search by ID, email, institution |
| **Email as student join key** | Students self-register; certificates issued to `recipientEmail` appear in wallet without pre-provisioning student accounts |
| **Institution approval gate** | Prevents unvetted issuers; surfaced as `ISSUER UNVERIFIED` at verify time |
| **Hash over canonical JSON** | Deterministic tamper detection without claiming blockchain immutability |
| **JWT in httpOnly cookie** | SPA simplicity with `credentials: 'include'`; optional Bearer for API clients |
| **Server-side PDF/QR** | Consistent branding and correct `PUBLIC_APP_URL` in all artefacts |

---

## 5. State machines (logical)

### 5.1 Institution status

```mermaid
stateDiagram-v2
  [*] --> pending: register (public or admin)
  pending --> approved: admin approve
  pending --> rejected: admin reject
  approved --> suspended: admin suspend
  suspended --> approved: admin reinstate
  rejected --> [*]
```

### 5.2 Certificate status

```mermaid
stateDiagram-v2
  [*] --> active: issue
  active --> revoked: issuer revoke
  active --> expired: expiryDate passed (verify evaluation)
  revoked --> [*]
  expired --> [*]
```

Note: `expired` may remain stored as `active` in DB; `verificationService` computes **EXPIRED** at read time.

---

## 6. Interface contracts

- **REST JSON** under `/api` — see `docs/API_DOCUMENTATION.md`
- **Response envelope** — `utils/apiResponse.js`
- **Front-end routes** — documented in `docs/USER_GUIDE.md`

---

## 7. Future design extensions (not in current code)

Listed for academic completeness only:

- Email notifications on institution approval / certificate issuance
- Formal request validation layer using `express-validator` on all POST bodies
- Front-end component tests (Vitest + Testing Library)
- Object storage for PDF archives instead of on-the-fly generation