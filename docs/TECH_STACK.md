# Technology Stack — VerifiChain

This document lists the technologies used in the repository and explains why each was chosen for a university **Full Stack Development** project focused on certificate lifecycle management.

---

## Stack summary

| Layer | Technology | Version (from lockfiles) |
|-------|------------|---------------------------|
| UI framework | React | ^19.3.1 |
| UI bundler | Vite | ^8.4.3 |
| Client routing | React Router DOM | ^7.18.7 |
| API runtime | Node.js (ES modules) | — |
| Web framework | Express | ^5.3.0 |
| Database | MongoDB | (external server) |
| ODM | Mongoose | ^9.13.4 |
| Auth token | JSON Web Token (`jsonwebtoken`) | ^9.0.3 |
| Password hashing | bcrypt (`bcryptjs`) | ^3.0.3 |
| Integrity hash | Node `crypto` SHA-256 | built-in |
| QR codes | `qrcode` | ^1.5.4 |
| PDF generation | PDFKit | ^0.21.0 |
| HTTP hardening | Helmet | ^9.0.0 |
| Rate limiting | `express-rate-limit` | ^8.7.6 |
| API testing | Vitest + Supertest | ^5.1.2 / ^7.3.2 |

---

## Front end: React + Vite

**React** provides a component-based UI suitable for multiple role dashboards (admin, issuer, student) sharing layout and auth context. **Vite** offers fast development feedback (HMR) and a production build pipeline without the complexity of a full meta-framework.

**Justification for FSD learning:**

- Demonstrates SPA routing (`react-router-dom`), conditional rendering, and lifted state (`AuthContext`).
- `frontend/src/api/client.js` illustrates separation of UI from HTTP details.
- Vite `proxy` configuration (see `frontend/vite.config.js`) teaches same-origin API access during development.

---

## Back end: Node.js + Express

**Express 5** is a minimal, widely documented HTTP framework. The project uses explicit **routes → controllers → services → models**, which maps cleanly to textbook layered architecture.

**Justification:**

- Single language (JavaScript) across stack lowers cognitive load for student projects.
- `createApp()` factory pattern enables **integration tests** without starting a separate server process.
- Middleware pipeline demonstrates cross-cutting concerns: CORS, Helmet, authentication, rate limits.

**Supporting packages:**

| Package | Role |
|---------|------|
| `cors` | Restrict browser origins while allowing credentials |
| `cookie-parser` | Read JWT from httpOnly cookies |
| `morgan` | Development HTTP logging |
| `dotenv` | Load `MONGODB_URI`, secrets from `.env` |

---

## Database: MongoDB + Mongoose

**MongoDB** stores flexible documents for certificates and institutions. **Mongoose** adds schema validation, enums (roles, statuses), references (`institutionId`, `issuedByUserId`), and indexes.

**Justification:**

- Certificate records are document-shaped (nested metadata, variable optional fields).
- University FSD syllabi commonly include NoSQL alongside SQL; this project exercises **document modelling**, **indexing**, and **population** (`populate('institutionId')`).
- **Trade-off (document explicitly):** relational reporting and multi-document ACID transactions are not the primary focus; integrity is enforced at application layer via hashes and audits.

---

## Security: JWT

**jsonwebtoken** signs payloads containing user id (`sub`), `role`, and `institutionId` with 8-hour expiry.

**Justification:**

- Industry-standard pattern for SPA + API authentication.
- Combined with **httpOnly** cookies reduces XSS token theft risk compared to `localStorage` (production should set `secure: true` behind HTTPS).

---

## Security: bcrypt (bcryptjs)

Passwords are hashed with **bcrypt** at cost **12** before persistence (`passwordHash` field only).

**Justification:**

- Adaptive hashing resists brute-force attacks better than fast hashes (SHA-256 alone on passwords would be incorrect).
- Meets typical NFR for credential storage in academic security units.

---

## Integrity: SHA-256 (Node `crypto`)

`cryptoService.js` builds a **canonical JSON** string from certificate fields and computes **SHA-256**. The digest is stored as `integrityHash`.

**Justification:**

- Teaches cryptographic hashing for **integrity verification**, distinct from password hashing.
- **Not blockchain:** there is no distributed consensus or immutable ledger; tampering the database changes the stored hash unless an attacker also recomputes it—verify step still detects inconsistency between fields and hash.

Optional **HMAC** helper `signVerificationToken()` exists for server-side signing patterns (`env.hmacSecret`).

---

## QR codes: `qrcode`

Generates **data URLs** for UI display and **buffers** embedded in PDFs. Encodes `${PUBLIC_APP_URL}/verify/{certificateId}`.

**Justification:**

- Bridges physical/digital credentials (printed PDF → mobile verify).
- Simple dependency with no client-side secret exposure.

---

## PDF export: PDFKit

**PDFKit** streams an A4 landscape certificate with typography, institution name, dates, certificate ID, verify URL, and embedded QR image.

**Justification:**

- Server-side generation ensures consistent layout for all users.
- Demonstrates binary HTTP responses (`Content-Type: application/pdf`) alongside JSON APIs.

---

## Testing: Vitest + Supertest

**Vitest** runs `backend/tests/api.test.js` against `createApp()`. **Supertest** simulates HTTP without manual port binding.

**Justification:**

- Fulfils syllabus testing unit with **automated API regression** for auth, RBAC, issuance, and verification outcomes.

---

## What we deliberately did not use

| Technology | Reason |
|------------|--------|
| Blockchain (Ethereum, Hyperledger, etc.) | Out of scope; hash-in-database satisfies academic integrity discussion without ledger ops |
| GraphQL | REST is sufficient and clearer for FSD API documentation |
| ORM for SQL | Project standardizes on Mongoose + MongoDB |
| React meta-framework (Next.js) | Vite keeps front-end concerns minimal and visible |

---

## Environment variables (reference)

Defined in `backend/src/config/env.js`:

| Variable | Purpose |
|----------|---------|
| `PORT` | API listen port (default 43124) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing key |
| `HMAC_SECRET` | Optional HMAC for verification tokens |
| `PUBLIC_APP_URL` | Base URL for QR/PDF verify links |
| `CORS_ORIGIN` | Allowed browser origin |
| `NODE_ENV` | Environment name |
| `SEED_ON_START` | Optional auto-seed on boot |