# VerifiChain — Demo credentials & who can do what

**Default password for every demo account:** `ChangeMe!123`

| Role | Email | Login purpose |
|------|--------|----------------|
| **Admin** | `admin@verifichain.demo` | Platform oversight |
| **Issuer (NIT)** | `issuer@nitdemo.edu` | Issue & revoke certs for **National Institute of Technology Demo** |
| **Issuer (Global Skills)** | `issuer@globalskills.demo` | Issue & revoke for **Global Skills Academy** |
| **Student** | `student@example.com` | View/download **own** credentials (e.g. `VC-DEMO-VALID-001`) |
| **Student** | `arjun@example.com` | Second student (expired sample cert) |

**Sample certificate IDs (seed data)**

| ID | Status | Recipient |
|----|--------|-----------|
| `VC-DEMO-VALID-001` | active | Priya Sharma |
| `VC-DEMO-EXPIRED-001` | expired | Arjun Patel |
| `VC-DEMO-REVOKED-001` | revoked | Former Student |

**Newly issued certificates** get a **unique** ID such as `VC-7D87AD9C940317E3BE507E96` (random hex). The QR code encodes **exactly that ID** — one QR per certificate, never reused.

---

## Capability matrix

| Action | Guest (not logged in) | Student | Issuer | Admin |
|--------|----------------------|---------|--------|-------|
| **Verify by ID** (type ID on Verify page) | Yes | Yes | Yes | Yes |
| **Verify by uploading PDF/image** | Yes | Yes | Yes | Yes |
| **View public verify result** (VALID / REVOKED / etc.) | Yes | Yes | Yes | Yes |
| **Download PDF** (public, valid/expired only) | Yes | Yes | Yes | Yes |
| **Register / log in** | Yes | — | — | — |
| **Issue new certificate** | No | No | Yes (own **approved** institution only) | No |
| **List institution certificates** | No | No | Yes (own institution) | No |
| **Certificate details + preview** | No | Own certs only | Yes (own institution) | No |
| **Revoke certificate** | No | No | Yes (own institution) | Yes (any cert) |
| **Approve institutions** | No | No | No | Yes |
| **Manage users / audit logs** | No | No | No | Yes |
| **List all certificates (system)** | No | No | No | Yes |

### Verify & upload (detail)

- **Who:** Anyone — no login required.
- **By ID:** Home → **Verify** → enter ID (or open `/verify/VC-…`) → **Verify Credential**.
- **By upload:** Same page → **Choose PDF / image** → API reads the **certificate ID** from PDF text or QR in the file → shows the same verification result.
- **QR on phone:** Scan the code on the certificate; the phone should display the **certificate ID** (e.g. `VC-DEMO-VALID-001`). Paste that ID on the Verify page. The QR does **not** need to open `localhost` on your phone.

### Issue & QR uniqueness (detail)

- **Who:** `issuer@nitdemo.edu` (or another issuer linked to an **approved** institution).
- **Flow:** **Issue certificate** → fill form → **Generate Certificate**.
- Each issue creates a new `certificateId` via `generateCertificateId()` and a matching integrity hash.
- **QR payload** = that `certificateId` only (backend `qrService.js` and PDF generator use the same rule).

### Download PDF (detail)

Each role downloads from its own dashboard — **no need to use public Verify first**:

| Role | Where in the app | API |
|------|------------------|-----|
| **Issuer** | After issue, Dashboard recent list, **Certificates** → Download / Details | `GET /api/issuer/certificates/:id/pdf` |
| **Student** | **My certificates** card or details | `GET /api/student/certificates/:id/pdf` |
| **Admin** | **Certificates** list → Download PDF | `GET /api/admin/certificates/:id/pdf` |
| **Guest** | **Verify** page (valid/expired only) | `GET /api/verify/:id/pdf` |

### Revoke (detail)

- **Issuer:** **Certificates** → **Details** → **Revoke certificate**, or **Revoke** on the list.
- **Admin:** **Certificates** (admin) → **Revoke** on a row.
- After revoke, public verify shows **REVOKED**; PDF download for that ID is blocked.

---

## API quick reference (by audience)

| Endpoint | Auth | Role |
|----------|------|------|
| `GET /api/verify/:id` | None | Everyone |
| `POST /api/verify/upload` | None | Everyone |
| `GET /api/verify/:id/pdf` | None | Everyone (valid/expired) |
| `POST /api/auth/login` | None | Everyone |
| `POST /api/issuer/certificates` | JWT | Issuer |
| `GET /api/issuer/certificates` | JWT | Issuer |
| `POST /api/issuer/certificates/:id/revoke` | JWT | Issuer (own inst.) |
| `GET /api/student/certificates` | JWT | Student |
| `POST /api/admin/certificates/:id/revoke` | JWT | Admin |
| `GET /api/admin/certificates` | JWT | Admin |

---

## If QR still shows a `localhost` link

1. Run **`git pull`** and restart **`npm run dev`** so QR generation uses certificate ID only.
2. **Re-issue** a new certificate (old PDFs keep whatever was generated when they were created).
3. On scan, read the **text** shown by the camera app — it should be `VC-…`, not a URL.
4. Optional: printed PDFs still include a **human-readable** verify link below the QR for desktop browsers; that link uses `PUBLIC_APP_URL` in `backend/.env` (set to your LAN IP if phones on Wi‑Fi need to open the page — scanning the QR itself only needs the ID).