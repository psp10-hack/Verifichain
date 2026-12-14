# User Guide — VerifiChain

VerifiChain is a web application for issuing, holding, and verifying digital certificates. This guide describes tasks by **role**. Default demo accounts are created by `backend/scripts/seed.js` (password `ChangeMe!123` unless changed).

---

## 1. Roles at a glance

| Role | Login required | Primary URLs |
|------|----------------|--------------|
| **Public verifier** | No | `/verify`, `/verify/:certificateId` |
| **Student** | Yes | `/student`, `/register`, `/login` |
| **Issuer** | Yes | `/issuer/*` |
| **Administrator** | Yes | `/admin/*` |

After login, visiting `/dashboard` redirects to the home page for your role.

---

## 2. Public verifier

Anyone can confirm whether a certificate ID is authentic.

### Steps

1. Open the site landing page and choose **Verify**, or navigate directly to `/verify`.
2. Enter a certificate ID (format `VC-` followed by hexadecimal characters), or open a shared link `/verify/VC-XXXXXXXX`.
3. Review the **outcome**:
   - **VALID** — Hash, status, expiry, and institution approval all pass.
   - **REVOKED** — Issuer revoked the credential.
   - **EXPIRED** — Past expiry date.
   - **TAMPERED** — Stored data does not match integrity hash.
   - **ISSUER UNVERIFIED** — Institution not approved.
   - **INVALID / NOT FOUND** — Unknown ID.

### QR codes

Printed or PDF certificates include a QR code encoding the public verify URL. Scanning opens the same verification page.

**Note:** Verification does not require an account and is rate-limited to protect the API.

---

## 3. Student

Students **self-register**; the platform does not issue login credentials by email automatically.

### Registration

1. Go to **Register** (`/register`).
2. Provide email, password (minimum 8 characters), and full name.
3. Submit. You can then log in.

### Viewing certificates

Certificates appear when an issuer sets **recipient email** to match your account email.

1. Log in and open **My certificates** (`/student`).
2. Click a certificate to view details, QR code, and verification link.
3. Use **Download PDF** to save a copy for sharing (employers can verify via ID or QR).

### Profile

Open **Profile** from the student navigation (`/student/profile`) to update name, phone, or job title.

---

## 4. Issuer (institution staff)

Issuers are **created by administrators** and linked to one institution. The institution must be **approved** before issuance is allowed.

### Dashboard

After login, `/issuer` shows your institution summary and counts of total, active, and revoked certificates.

### Issue a certificate

1. Navigate to **Issue certificate** (`/issuer/issue`).
2. Fill in recipient name, recipient email, title, issue date.
3. Optionally add description, course information, and expiry date.
4. Submit. The system displays the new **certificate ID**, **verify URL**, and **QR code** image.

Share the ID or PDF with the recipient. If the recipient registers with the same email, the certificate appears in their student dashboard.

### Manage certificates

- **Certificates** (`/issuer/certificates`) — search and open records for your institution only.
- **Certificate detail** — view metadata; revoke if needed with an optional reason.
- **Download PDF** — generate an official PDF with QR and verify link.

### Revocation

Revoking marks the certificate as untrusted for future verifications (`REVOKED` outcome). This cannot be undone in the current version.

---

## 5. Administrator (platform operator)

Administrators govern institutions, users, and global visibility.

### Dashboard (`/admin`)

View counts of institutions, users, certificates, audit events, and pending institution applications.

### Institutions (`/admin/institutions`)

- Review pending registrations from public `/api/institutions/register`.
- Approve, reject, suspend, or return institutions to pending.
- Add institutions manually when needed.

Only **approved** institutions may have active issuers and valid verification outcomes for new certificates.

### Issuers (`/admin/issuers`)

Create issuer accounts:

- Provide email, temporary password, full name, and target **approved** institution.
- Communicate credentials securely to the institution (out-of-band; not sent by VerifiChain email in v1).

### Certificates (`/admin/certificates`)

Read-only global list with search — useful for support and audits. Revocation is performed by issuers, not admins, in the current build.

### Audit log (`/admin/audit`)

Review recent security and business events: logins, issuance, revocations, verification requests, institution changes.

### Users

User listing and activation is available via API (`GET/PATCH /api/admin/users`); extend UI as needed for your deployment.

### Profile

`/admin/profile` — same profile editor as other roles.

---

## 6. Institution onboarding (non-admin)

An institution representative may submit a **registration request** through the public API (`POST /api/institutions/register`) or any front-end form wired to it. Status remains **pending** until an administrator approves.

After approval:

1. Admin creates at least one **issuer** account for that institution.
2. Issuer logs in and begins issuing certificates.

---

## 7. Tips for demonstrations (viva / project eval)

1. **Show integrity:** Issue a certificate, verify as VALID, then explain SHA-256 hash (optionally demonstrate `TAMPERED` via test suite).
2. **Show governance:** Suspend institution and verify returns `ISSUER UNVERIFIED`.
3. **Show RBAC:** Log in as student; show 403 on admin API or UI redirect.
4. **Clarify naming:** VerifiChain verifies a **chain of checks**; it is not a blockchain application.

---

## 8. Troubleshooting

| Problem | Likely cause |
|---------|----------------|
| Empty student wallet | No certificate with your login email as `recipientEmail` |
| Issuer cannot issue | Institution not `approved` or issuer not linked |
| Verify always fails | Wrong ID, revoked/expired cert, or typo |
| Login fails after many attempts | Rate limit — wait 15 minutes |
| PDF verify link wrong host | Set `PUBLIC_APP_URL` in backend `.env` |

For API details see `docs/API_DOCUMENTATION.md`.