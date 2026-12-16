# VerifiChain

**A Secure Digital Certificate Issuance and Verification Platform**

VerifiChain is a full-stack academic software engineering project (FSD) that provides centralized digital certificate lifecycle management: approved institutions issue tamper-evident credentials, recipients access them online, and third parties verify authenticity via certificate ID or QR code—without blockchain or Web3.

## Problem

Paper and manual verification are slow, loss-prone, and vulnerable to forgery. VerifiChain centralizes issuance, storage, integrity checking (SHA-256), revocation, and public verification.

## Architecture

Traditional **three-tier** monolith:

- **Presentation:** React + Vite (`frontend/`)
- **Application:** Node.js + Express REST API (`backend/`)
- **Data:** MongoDB via Mongoose (in-memory MongoDB when `MONGODB_URI` is unset—suitable for local demo)

See `docs/ARCHITECTURE.md` for diagrams and `docs/TECH_STACK.md` for technology choices.

## Prerequisites

- Node.js 20+ (22 recommended)
- npm 10+
- Optional: MongoDB 6+ for persistent data (`MONGODB_URI`)

## Editor plugins (MongoDB + Postman)

See **`docs/PLUGINS_SETUP.md`** — connect MongoDB for VS Code to `mongodb://127.0.0.1:27017/verifichain` and import Postman collection from `docs/postman/`.

## Quick start

From the **project folder only** (e.g. `cd ~/Documents/verifichain` — one path, no extra words on the same line):

```bash
git pull
npm run setup          # installs backend + frontend (multer, pdf-parse, etc.)
npm run repair-hashes  # once after pull — fixes verify/download for existing certs
npm run dev            # API :43124 + UI :43123
```

Or two terminals:

```bash
cd backend && npm install && npm start    # http://127.0.0.1:43124
cd frontend && npm install && npm run dev # http://127.0.0.1:43123
```

On first startup with `SEED_ON_START=true`, demo users and sample certificates are created automatically.

### Demo credentials (development only)

| Role    | Email                     | Password        |
|---------|---------------------------|-----------------|
| Admin   | `admin@verifichain.demo`  | `ChangeMe!123`  |
| Issuer  | `issuer@nitdemo.edu`      | `ChangeMe!123`  |
| Student | `student@example.com`     | `ChangeMe!123`  |

Change all passwords before any real deployment.

**Full role matrix** (verify, upload PDF, issue, revoke, download): see [`docs/ROLES_AND_CREDENTIALS.md`](docs/ROLES_AND_CREDENTIALS.md).

**MongoDB account collections** (`admin_accounts`, `issuer_accounts`, `student_accounts`): see [`docs/DATABASE_ACCOUNTS.md`](docs/DATABASE_ACCOUNTS.md).

**UI** takes visual inspiration from [Cairn Agents Landing](frontend/src/components/cairn-agents-landing/README.md) (fog palette, serif headlines, vista frames, pill buttons) across the app via `frontend/src/styles/cairn-theme.css`. The full upstream Cairn demo is optional at `http://localhost:43123/reference/cairn`.

### Sample certificate IDs (after seed)

- **VALID:** `VC-DEMO-VALID-001`
- **REVOKED:** `VC-DEMO-REVOKED-001`
- **EXPIRED:** `VC-DEMO-EXPIRED-001`

Public verification: open the app → **Verify** → enter an ID, upload a PDF/image, or visit `/verify/VC-DEMO-VALID-001`. Each certificate QR encodes **only its unique ID** (e.g. `VC-…`); scan with a phone and paste that ID on Verify.

## Database seeding

```bash
cd backend
npm run seed           # skip if data exists
npm run seed -- --force   # reset and re-seed
```

## Tests

```bash
cd backend
npm test
```

Documentation: `docs/TESTING.md`.

**Full context for writing project reports (paste into ChatGPT):** [`docs/REPORT_CONTEXT_FOR_AI.md`](docs/REPORT_CONTEXT_FOR_AI.md).

**Downloadable Word document (share with your team):** [`docs/VerifiChain_Project_Context.docx`](docs/VerifiChain_Project_Context.docx) — regenerate with `python3 docs/scripts/build_report_docx.py` after editing the markdown source.

**Push to GitHub.com:** code is on Cursor Origin `main` already; to mirror to GitHub, follow [`docs/GITHUB_PUSH.md`](docs/GITHUB_PUSH.md).

## API documentation

`docs/API_DOCUMENTATION.md` — all `/api/*` endpoints.

## Demo workflow (viva / presentation)

1. **Admin** — log in → Institutions → approve pending (seed already includes approved schools) → Issuers (create if needed).
2. **Issuer** — log in → Issue certificate → note certificate ID and QR.
3. **Student** — log in → open certificate → download PDF.
4. **Public verifier** — Verify page → enter ID or scan QR → see VALID / REVOKED / EXPIRED / TAMPERED.
5. **Issuer** — revoke a certificate → verify again shows **REVOKED**.
6. **Admin** — Audit log → show issuance, login, verification events.

Full role guide: `docs/USER_GUIDE.md`.

## Project structure

```
backend/          Express API, models, services, tests
frontend/         React UI
docs/             Requirements, design, API, testing, syllabus mapping, diagrams
```

## Security notes

- Passwords hashed with **bcrypt**; certificate integrity uses **SHA-256** over canonical JSON (not encryption).
- JWT in httpOnly cookie plus optional Bearer token for API clients.
- Institution-scoped access for issuers; email-scoped access for students.
- Never commit `.env` or production secrets.

## Limitations

- Centralized trust model (institution approval), not a public ledger.
- In-memory MongoDB resets when the API process restarts unless `MONGODB_URI` points to a real server.
- PDF layout is functional, not a branded template designer.

## Future enhancements

- Email notifications to recipients on issuance
- Bulk CSV import for institutions
- Multi-factor authentication for admins
- Object storage for generated PDFs

## Academic alignment

No official FSD syllabus file was found in this repository. `docs/SYLLABUS_MAPPING.md` maps typical FSD syllabus units to VerifiChain modules with honest implementation status.