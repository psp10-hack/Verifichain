# MongoDB + Postman setup (Cursor / VS Code plugins)

Use this after VerifiChain runs with `npm run dev`. Plugins let you **see MongoDB data** and **call REST APIs** from the editor beside your code.

---

## Part A — MongoDB plugin (“MongoDB for VS Code”)

### 1. Install

1. Open **Extensions** in Cursor (`Cmd+Shift+X`).
2. Search: **MongoDB for VS Code** (publisher: **MongoDB**).
3. Install.

Official page: https://www.mongodb.com/products/tools/vs-code

### 2. Run MongoDB on your Mac

Compass/server must be running, or the plugin cannot connect.

- **Compass** often installs MongoDB locally, or install Community Server:  
  https://www.mongodb.com/try/download/community  
- Start service (Homebrew example):

```bash
brew services start mongodb-community
```

### 3. Point VerifiChain at MongoDB (not in-memory)

Edit `backend/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/verifichain
SEED_ON_START=true
CORS_ORIGIN=http://localhost:43123
PUBLIC_APP_URL=http://localhost:43123
```

Restart the API (stop `npm run dev`, start again). Seed if empty:

```bash
cd ~/Documents/verifichain
npm run reseed
```

(or `cd backend && npm run seed -- --force`)

### 4. Connect in the MongoDB plugin

1. Click the **MongoDB** leaf icon in the left sidebar.
2. **Add connection** → paste:

```text
mongodb://127.0.0.1:27017
```

3. Connect → expand **`verifichain`** database.
4. Browse collections:

| Collection | Demo document |
|------------|----------------|
| `certificates` | `certificateId: "VC-DEMO-VALID-001"` |
| `users` | `admin@verifichain.demo` |
| `institutions` | `status: "approved"` |
| `auditlogs` | newest `VERIFICATION_REQUEST` |

### 5. What to say in viva

“The React UI talks to Express; Mongoose writes these documents. The MongoDB plugin shows the **data layer** — the same records the API returns in JSON.”

### 6. Plugin tips

- **Refresh** collection after issuing a cert in the browser or Postman.
- **Filter** in plugin query bar: `{ "certificateId": "VC-DEMO-VALID-001" }`
- If `verifichain` is missing: API not using `MONGODB_URI` (still in-memory) or seed not run.

---

## Part B — Postman plugin / Postman app

You can use **either** (or both):

| Option | Best for |
|--------|----------|
| **Postman Desktop** + imported collection | Full viva demo (GET/POST/PATCH) |
| **Postman VS Code extension** | Send requests inside Cursor |

### Option 1 — Postman Desktop (recommended for demo)

1. Download: https://www.postman.com/downloads/
2. **Import** from your repo folder:
   - `docs/postman/VerifiChain.postman_collection.json`
   - `docs/postman/VerifiChain.local.postman_environment.json`
3. Environment (top-right): **VerifiChain Local**
4. Start app: `npm run dev`
5. Run in order:
   - `1 — Public` → **GET Health**
   - `2 — Auth` → **POST Login Admin**
   - `3 — Admin` → **GET Dashboard**, etc.

Details: `docs/POSTMAN_DEMO.md`

### Option 2 — Postman extension in Cursor

1. Extensions → search **Postman** (official Postman extension) OR use **REST Client** / **Thunder Client** if you prefer staying in-editor.
2. Sign in to Postman account if the extension requires it.
3. Sync or import the same collection JSON from `docs/postman/`.

**If the extension only supports cloud collections:** import the JSON in Postman Desktop once, sync workspace, then open in extension.

### Postman connection settings

| Setting | Value |
|---------|--------|
| Base URL | `http://localhost:43124` |
| Web app | `http://localhost:43123` |
| Admin login body | `{"email":"admin@verifichain.demo","password":"ChangeMe!123"}` |

After **POST Login Admin**, the collection saves `token` for Bearer auth on other requests.

---

## Part C — One demo table (3 tools)

| Step | MongoDB plugin | Postman | Browser |
|------|----------------|---------|---------|
| 1 | Connect `verifichain` | GET `/api/health` | Open `/demo` |
| 2 | Open `certificates` | GET `/api/verify/VC-DEMO-VALID-001` | `/verify/VC-DEMO-VALID-001` |
| 3 | Watch `auditlogs` grow | POST login | Login as admin |
| 4 | See new cert row | POST issue certificate | Issuer UI issue |
| 5 | See `status: revoked` | POST revoke | Public verify REVOKED |

---

## Part D — Troubleshooting

| Problem | Fix |
|---------|-----|
| No `verifichain` DB | Set `MONGODB_URI`, restart API, run seed |
| Plugin connection refused | Start MongoDB (`brew services start mongodb-community`) |
| Postman 401 | Run **POST Login Admin** first |
| Postman “Could not send” | `npm run dev` running, port 43124 free |
| Plugin vs Compass | Same connection string; both are MongoDB clients |

---

## Quick links

- MongoDB Compass (alternative GUI): https://www.mongodb.com/try/download/compass  
- Connection string: `mongodb://127.0.0.1:27017`  
- Postman download: https://www.postman.com/downloads/  
- API docs in repo: `docs/API_DOCUMENTATION.md`