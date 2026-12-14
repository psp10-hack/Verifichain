# Postman API demonstration (GET, POST, PATCH)

VerifiChain is a **REST API**. Postman shows each **HTTP method**, URL, body, status code, and JSON response — ideal for viva beside the React UI and MongoDB Compass.

**Note:** This project intentionally uses **GET, POST, and PATCH** only. There is **no DELETE** (certificates are revoked, not deleted). There is **no PUT** (updates use **PATCH**).

---

## Setup (once)

1. Start the app: `npm run dev` (API on **localhost:43124**).
2. Install **Postman** (desktop): https://www.postman.com/downloads/
3. **Import** into Postman:
   - `docs/postman/VerifiChain.postman_collection.json`
   - `docs/postman/VerifiChain.local.postman_environment.json`
4. Top-right environment dropdown → select **VerifiChain Local**.
5. Postman **Settings** → enable **Cookies** (so login session works).

---

## How to read Postman UI (what to point at)

| Postman area | What to say |
|--------------|-------------|
| Method dropdown (GET / POST / PATCH) | “REST verb — read vs create vs partial update” |
| URL bar `{{baseUrl}}/api/...` | “Resource path on Express server” |
| **Body** tab (POST/PATCH) | “JSON payload — validated on server” |
| **Send** | Executes real request (not mock) |
| **Status** (200, 401, 403) | “HTTP result + our `success` JSON” |
| **Cookies** (after login) | “JWT in httpOnly cookie — same as browser” |

---

## Recommended demo order (15 minutes)

Run requests **top to bottom** inside each folder.

### Folder: `1 — Public (no login)`

| Request | Method | What it proves |
|---------|--------|----------------|
| Health | **GET** | API alive |
| Verify certificate | **GET** | Public read + integrity logic |
| Register institution (public) | **POST** | Create pending institution |

### Folder: `2 — Auth`

| Request | Method | What it proves |
|---------|--------|----------------|
| Register student | **POST** | Create user (bcrypt hash in DB) |
| Login Admin | **POST** | Saves `token` variable + cookie |
| Get current user | **GET** | Auth middleware (`/auth/me`) |
| Update profile | **PATCH** | Partial update |
| Logout | **POST** | End session |

**After Login Admin:** all Admin folder requests work.

### Folder: `3 — Admin` (login as admin first)

| Request | Method |
|---------|--------|
| Dashboard stats | **GET** |
| List institutions | **GET** |
| Register institution | **POST** |
| Approve institution | **PATCH** |
| Create issuer | **POST** |
| List users | **GET** |
| Deactivate user | **PATCH** |
| List all certificates | **GET** |
| Audit logs | **GET** |

Copy an institution `_id` from **List institutions** into environment variable `institutionId` for PATCH approve (or use collection after list).

### Folder: `4 — Issuer`

Run **Login Issuer** first (POST), then:

| Request | Method |
|---------|--------|
| Issuer dashboard | **GET** |
| Issue certificate | **POST** |
| List institution certificates | **GET** |
| Get one certificate | **GET** |
| Revoke certificate | **POST** |

Revoke is **POST** (action), not DELETE — explain revocation policy.

### Folder: `5 — Student`

**Login Student** (POST), then GET dashboard / certificates / PDF.

---

## Show GET vs POST vs PATCH vs “no DELETE”

| Method | Used in VerifiChain for |
|--------|-------------------------|
| **GET** | Read health, verify, dashboards, lists, PDF download |
| **POST** | Login, register, issue cert, revoke, create issuer |
| **PATCH** | Institution status, user active flag, profile fields |
| **PUT** | Not used |
| **DELETE** | Not used — revocation keeps audit history |

**Viva line:** “We follow REST conventions; destructive delete is avoided for certificates so audit and integrity history remain.”

---

## Tie Postman to UI + MongoDB

1. **POST** Issue certificate in Postman → copy `certificateId` from response.
2. **GET** Verify in Postman → `VALID`.
3. Browser → `/verify/<same-id>` → same outcome.
4. Compass → `certificates` collection → same document.

---

## Common errors in Postman

| Status | Cause |
|--------|--------|
| 401 | Run **Login** for that role first |
| 403 | Wrong role (e.g. student calling admin URL) |
| Could not send | API not running — `npm run dev` |

---

## Full endpoint list

See `docs/API_DOCUMENTATION.md`.