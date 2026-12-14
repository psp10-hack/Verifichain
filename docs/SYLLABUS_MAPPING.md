# Syllabus Mapping — VerifiChain (FSD / Full Stack Development)

## Scope of this document

This repository **does not include an official FSD (Full Stack Development) syllabus file**. No `SYLLABUS.md`, curriculum PDF, or institution-specific unit list is present in the workspace. The table below maps **typical FSD programme units** (as commonly taught in Indian university BCA/MCA and diploma FSD courses) to **VerifiChain** implementation evidence in `backend/src` and `frontend/src`.

Coverage status meanings:

| Status | Meaning |
|--------|---------|
| **fully** | Implemented in running code with automated or manual evidence |
| **partial** | Core behaviour exists but scope is limited (e.g. API-only, no dedicated UI) |
| **documented** | Described in project docs only; not fully exercised in code |

---

## Mapping table

| Syllabus unit | Concept | VerifiChain implementation | Module | Evidence | Status |
|---------------|---------|------------------------------|--------|----------|--------|
| Software Development Life Cycle (SDLC) | Requirements → design → build → test → deploy | Monorepo with separate `frontend/` (SPA) and `backend/` (REST API); `docs/` academic artefacts | Project structure | `backend/src/app.js`, `frontend/src/App.jsx`, `docs/` | documented |
| Requirements engineering | Functional & non-functional requirements | Role-based certificate lifecycle: institutions, issuance, student wallet, public verify, admin governance | Domain model | `docs/REQUIREMENTS.md`, Mongoose models in `backend/src/models/` | documented |
| System analysis & design | Use cases, class model, sequence flows | UML-style Mermaid sources under `docs/diagrams/` | Design | `docs/SYSTEM_DESIGN.md`, `docs/diagrams/*.mmd` | documented |
| UI/UX & front-end | SPA, routing, protected views | React 19 + Vite; React Router; `AuthContext`, `ProtectedRoute`, role dashboards | `frontend/src` | Pages under `frontend/src/pages/`, `frontend/src/components/` | fully |
| Back-end services | REST API, layered architecture | Express 5 app: routes → controllers → services → models | `backend/src` | `createApp()` mounts `/api/*` routers | fully |
| Database management | ER modelling, CRUD, indexing | MongoDB via Mongoose schemas: User, Institution, Certificate, AuditLog | `backend/src/models/` | `docs/DATABASE_DESIGN.md`, compound indexes on hot fields | fully |
| Authentication & authorization | Login, sessions, RBAC | JWT in httpOnly cookie or `Authorization: Bearer`; `authenticate`, `requireRoles('admin'|'issuer'|'student')` | `backend/src/middleware/auth.js` | Login/register in `authController.js`; route guards on admin/issuer/student routers | fully |
| Security (application) | Password hashing, HTTP hardening, rate limits | bcrypt (cost 12), Helmet, CORS, login & verify rate limiters | Middleware & config | `helmet`, `loginLimiter`, `verifyLimiter`, `env.jwtSecret` | partial |
| Cryptography & integrity | Tamper detection (not blockchain) | SHA-256 over canonical JSON of certificate fields; stored as `integrityHash` | `cryptoService.js`, `verificationService.js` | Vitest case alters hash → `TAMPERED` outcome | fully |
| QR codes & document generation | Shareable verify links, PDF export | `qrcode` data URLs; PDFKit landscape certificate with embedded QR | `qrService.js`, `pdfService.js` | Issuer/student PDF download endpoints | fully |
| Testing | Integration/API testing | Vitest + Supertest against in-process `createApp()`; seed fixtures | `backend/tests/api.test.js` | `npm test` in `backend/` | fully |
| Deployment & ops | Multi-tier hosting | Three-tier logical model: browser → API → MongoDB (see `docs/ARCHITECTURE.md`) | Config | `env.js`, `PUBLIC_APP_URL`, `MONGODB_URI` | documented |
| Audit & compliance | Traceability of actions | `AuditLog` collection; `logAudit()` on login, issue, revoke, verify | `auditService.js`, `AuditLog.js` | Admin `GET /api/admin/audit-logs`; `frontend/src/pages/admin/AuditLogs.jsx` | fully |
| Public verification | Unauthenticated read path | `GET /api/verify/:certificateId` with outcome precedence | `verifyController.js` | `frontend/src/pages/Verify.jsx` | fully |
| Institution onboarding | Workflow & approval | Public `POST /api/institutions/register` (pending); admin approve/reject/suspend | `institutionController.js`, `adminController.js` | Admin Institutions UI | fully |
| Student self-service | Registration & portfolio | `POST /api/auth/register`; certificates matched by `recipientEmail` | `studentController.js` | `Register.jsx`, `StudentDashboard.jsx` | fully |
| Error handling & API contract | Consistent JSON responses | `{ success, data }` / `{ success, false, message }` | `apiResponse.js`, `errorHandler.js` | All controllers | fully |
| Validation | Input rules | Required-field checks in controllers; password length ≥ 8 | Controllers | Partial use of `express-validator` in dependencies only | partial |
| Blockchain / distributed ledger | *(Often misaligned with project name)* | **Not implemented.** Name reflects *verification chain of checks*, not a blockchain. | N/A | `verificationService.js` documents hash + status checks only | documented |

---

## Module index (quick reference)

| Layer | Path | Responsibility |
|-------|------|----------------|
| Presentation | `frontend/src/pages/*`, `frontend/src/context/AuthContext.jsx` | Role UIs, public verify |
| API gateway | `backend/src/app.js` | CORS, Helmet, JSON body, route mounting |
| Routing | `backend/src/routes/*.js` | URL namespaces under `/api` |
| Controllers | `backend/src/controllers/*.js` | Request validation, HTTP status codes |
| Services | `backend/src/services/*.js` | Crypto, verify logic, PDF, QR, audit |
| Persistence | `backend/src/models/*.js`, `backend/src/config/db.js` | Mongoose models & connection |
| Cross-cutting | `backend/src/middleware/*` | Auth, errors, rate limits |

---

## Honest gaps (suitable for viva / project review)

1. **No formal syllabus file** — mapping above is inferred from standard FSD topics, not supplied by the institution.
2. **No blockchain** — integrity is database-stored SHA-256; tampering in DB is detected at verify time, not prevented by immutability on a ledger.
3. **Limited automated front-end tests** — only backend API tests exist.
4. **`express-validator`** is listed in `package-lock.json` but validators are not wired uniformly in routes.
5. **Production hardening** — `secure: false` on auth cookies in `authController.js` (appropriate for local HTTP dev only).

For deeper technical detail, see `docs/ARCHITECTURE.md`, `docs/REQUIREMENTS.md`, and `docs/TESTING.md`.