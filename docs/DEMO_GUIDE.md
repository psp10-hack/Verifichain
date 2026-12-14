# VerifiChain — Full demonstration guide (Compass + API + UI)

Use this script for **viva / project demo**. You need **three things on screen** (switch between them or use two monitors):

1. **Browser** — VerifiChain UI (`http://127.0.0.1:43123`)
2. **MongoDB Compass** — raw database
3. **Terminal** or **Postman** — API requests (optional; the in-app **Demo lab** page also shows live API responses)

---

## Part 0 — One-time setup on your Mac

### A. Real MongoDB (required for Compass)

1. Install **MongoDB Community** and **MongoDB Compass**: https://www.mongodb.com/try/download/compass  
2. Start MongoDB (Homebrew example):

```bash
brew services start mongodb-community
```

3. Edit `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/verifichain
SEED_ON_START=true
```

4. From project root:

```bash
npm run setup
npm run dev
```

5. Seed (if empty):

```bash
npm run seed -- --force
```

### B. Connect Compass

1. Open Compass → **New connection** → paste: `mongodb://127.0.0.1:27017`
2. Connect → database **`verifichain`** → collections: `users`, `institutions`, `certificates`, `auditlogs`

---

## Part 1 — Explain the three layers (2 min)

| Layer | Tool | What you show |
|-------|------|----------------|
| Presentation | React (`frontend/`) | Login, dashboards, Verify page |
| Application | Express (`backend/src/`) | REST `/api/*`, JSON responses |
| Data | MongoDB | Compass collections |

**Say:** “The browser never talks to MongoDB directly. It calls the API; Mongoose reads/writes documents.”

Open in browser: **Demo lab** → `http://127.0.0.1:43123/demo`

---

## Part 2 — Public verification flow (Compass + API + UI)

### Step 1 — UI

1. Go to **Verify** or `/verify/VC-DEMO-VALID-001`
2. Result: **VALID**

### Step 2 — API (same moment)

**Demo lab** → click **Run verify** for `VC-DEMO-VALID-001`, **or** terminal:

```bash
curl -s http://127.0.0.1:43124/api/verify/VC-DEMO-VALID-001 | python3 -m json.tool
```

Point at JSON: `outcome`, `certificate`, no secrets.

**Backend path:** `GET /api/verify/:certificateId` → `verifyController.js` → `verificationService.js` → reads `certificates` + `institutions`.

### Step 3 — Compass

1. Collection **`certificates`** → find `certificateId: "VC-DEMO-VALID-001"`
2. Show fields: `recipientName`, `integrityHash`, `status: "active"`
3. Collection **`institutions`** → find linked `institutionId` → `status: "approved"`

**Say:** “The API loads this document, recomputes SHA-256 from canonical fields, compares to `integrityHash`, then checks revoked/expired/institution.”

### Step 4 — Other outcomes (quick)

| Certificate ID | UI/API outcome | Compass hint |
|----------------|----------------|--------------|
| `VC-DEMO-REVOKED-001` | REVOKED | `status: "revoked"` |
| `VC-DEMO-EXPIRED-001` | EXPIRED | `expiryDate` in the past |
| Invalid ID | NOT FOUND | no document |

After each verify, refresh **`auditlogs`** — new `VERIFICATION_REQUEST` entry.

---

## Part 3 — Login + JWT + bcrypt (Compass + API + UI)

### UI

1. **Login** as `admin@verifichain.demo` / `ChangeMe!123`
2. Admin dashboard loads

### API

Demo lab → **Login API** snippet, or:

```bash
curl -s -X POST http://127.0.0.1:43124/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@verifichain.demo","password":"ChangeMe!123"}' \
  -c cookies.txt | python3 -m json.tool
```

Show: `user.role`, cookie/token (httpOnly cookie in browser).

### Compass

1. **`users`** → admin row → `passwordHash` (long hash, **not** `ChangeMe!123`)
2. **`auditlogs`** → `LOGIN_SUCCESS`

**Code pointers:** `authController.js` (bcrypt), `middleware/auth.js` (JWT).

---

## Part 4 — Issue certificate (issuer)

### UI

1. Log in as `issuer@nitdemo.edu` / `ChangeMe!123`
2. **Issue certificate** → new recipient → submit
3. Note new **certificate ID** and QR

### Compass

1. Refresh **`certificates`** → newest document
2. Show new `integrityHash`, `institutionId`, `issuedByUserId`
3. **`auditlogs`** → `CERTIFICATE_ISSUED`

### API (while logged in as issuer — use browser Network tab or Postman)

`POST /api/issuer/certificates` with JSON body (requires auth cookie/token).

---

## Part 5 — Student + PDF

### UI

1. `student@example.com` / `ChangeMe!123`
2. **My certificates** → open → **Download PDF**

### API

`GET /api/student/certificates/:id/pdf` (authenticated)

### Compass

`certificates` filtered by `recipientEmail: "student@example.com"`

---

## Part 6 — Revoke

### UI

Issuer → certificate details → **Revoke** → verify public page → **REVOKED**

### Compass

Same cert: `status` → `"revoked"`, `revokedAt`, `revocationReason`

---

## Part 7 — Automated proof

```bash
npm test
```

**11 tests passed** — mention in viva: auth, RBAC, integrity, revocation.

---

## What to open in IDE (if asked “show code”)

| Topic | File |
|-------|------|
| Routes | `backend/src/app.js`, `backend/src/routes/*` |
| Verify logic | `backend/src/services/verificationService.js` |
| SHA-256 | `backend/src/services/cryptoService.js` |
| Models | `backend/src/models/*.js` |
| Frontend API | `frontend/src/api/client.js` |

---

## Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@verifichain.demo | ChangeMe!123 |
| Issuer | issuer@nitdemo.edu | ChangeMe!123 |
| Student | student@example.com | ChangeMe!123 |

---

## Import API collection (Postman UI)

See **`docs/POSTMAN_DEMO.md`** — full walkthrough for GET / POST / PATCH in Postman.

Import:

- `docs/postman/VerifiChain.postman_collection.json`
- `docs/postman/VerifiChain.local.postman_environment.json`

Base URL: `http://localhost:43124`