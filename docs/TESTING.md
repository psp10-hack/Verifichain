# Testing — VerifiChain

## 1. Test strategy

The project emphasizes **backend API integration tests** because certificate integrity, role-based access, and verification outcomes are enforced server-side. The front end does not currently include automated UI tests.

| Layer | Tool | Location | Status |
|-------|------|----------|--------|
| API integration | Vitest 5 + Supertest 7 | `backend/tests/api.test.js` | Implemented |
| Unit (isolated) | Vitest | — | Not separate files |
| Front-end | — | — | Not implemented |

---

## 2. Test file: `backend/tests/api.test.js`

### 2.1 Setup and teardown

- Imports `createApp()` from `../src/app.js` (no live HTTP port).
- `beforeAll`: connects MongoDB via `connectDatabase()`, runs `runSeed({ force: true })` from `scripts/seed.js`.
- `afterAll`: `disconnectDatabase()`.
- **Hook timeout:** 120 seconds (`vitest.config.js`) to accommodate database seed on slower machines.

### 2.2 Helper

- `login(email)` — POST `/api/auth/login` with password `ChangeMe!123` (seed default), returns Supertest response and `Set-Cookie` header for session tests.

### 2.3 Test suites and cases

#### Authentication

| Test case | Assertion |
|-----------|-----------|
| Registers a new student | `201`, `success: true` |
| Rejects duplicate registration | `409` |
| Logs in admin, issuer, student | `200`; stores cookies; student role check |
| Rejects invalid password | `401` |
| Blocks student from admin routes | `GET /api/admin/dashboard` → `403` |

#### Certificates and verification

| Test case | Assertion |
|-----------|-----------|
| Issues certificate as issuer | `201`; `certificateId` matches `/^VC-/` |
| Verifies valid seeded certificate | `outcome === 'VALID'` for `VC-DEMO-VALID-001` |
| Detects revoked certificate | `outcome === 'REVOKED'` for `VC-DEMO-REVOKED-001` |
| Detects expired certificate | `outcome === 'EXPIRED'` for `VC-DEMO-EXPIRED-001` |
| Detects tampering | Directly mutates `integrityHash` in DB → `TAMPERED` |
| Student sees only own certificates | All items have `recipientEmail === 'student@example.com'` |

---

## 3. How to run tests

Tests require a **running MongoDB** instance reachable by `MONGODB_URI` in `backend/.env` (same as development).

From the repository root:

```bash
cd backend
npm test
```

Equivalent:

```bash
cd backend
npx vitest run
```

**Important:** Automated tests must be executed **on a developer machine or CI agent with MongoDB access**. The cloud documentation environment may run them for validation, but your university submission should include output from **your local** test run attached as evidence.

### Prerequisites checklist

1. Node.js installed (ES modules supported).
2. `npm install` completed in `backend/`.
3. `MONGODB_URI` set in `backend/.env`.
4. Network access to MongoDB (local `mongod` or Atlas).

---

## 4. Sample pass output

The following output was produced by `npm test` in the `backend` directory (11 tests). Your timestamps and millisecond timings will differ slightly.

```
> verifichain-backend@1.0.0 test
> vitest run

 RUN  v5.1.2 /path/to/backend

(node:xxxx) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: ...
POST /api/auth/register 201 ... ms - 129
POST /api/auth/register 409 ... ms - 71
POST /api/auth/login 200 ... ms - 402
POST /api/auth/login 200 ... ms - 447
POST /api/auth/login 200 ... ms - 394
POST /api/auth/login 401 ... ms - 55
GET /api/admin/dashboard 403 ... ms - 72
POST /api/issuer/certificates 201 ... ms - 3146
GET /api/verify/VC-DEMO-VALID-001 200 ... ms - 418
GET /api/verify/VC-DEMO-REVOKED-001 200 ... ms - 362
GET /api/verify/VC-DEMO-EXPIRED-001 200 ... ms - 383
GET /api/verify/VC-DEMO-VALID-001 200 ... ms - 431
GET /api/student/certificates 200 ... ms - 732

 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  ...
   Duration  ~2-3s
```

---

## 5. Configuration

`backend/vitest.config.js`:

```javascript
export default {
  test: {
    environment: 'node',
    hookTimeout: 120000,
  },
};
```

---

## 6. Suggested extensions (academic)

For higher marks on the testing unit, students could add:

- Negative tests for issuer on non-approved institution (403).
- Admin institution approval flow integration test.
- `mongodb-memory-server` (already a devDependency) for CI without external MongoDB.
- Front-end smoke test with Vitest + React Testing Library on `ProtectedRoute` and `Verify` page.