# MongoDB plugin + Postman — see data & API (quick demo)

Do these steps **in order** on your Mac. Use the **VerifiChain** folder (`~/Documents/verifichain`), not other Node projects.

---

## Step 0 — Start VerifiChain with real MongoDB

**File:** `backend/.env`

```env
MONGODB_URI=mongodb://127.0.0.1:27017/verifichain
SEED_ON_START=true
CORS_ORIGIN=http://localhost:43123
PUBLIC_APP_URL=http://localhost:43123
```

**Terminal:**

```bash
cd ~/Documents/verifichain
npm run dev
```

Keep this running. Open **http://localhost:43123** once to confirm the website loads.

If counts are zero later, run `npm run reseed` and restart `npm run dev`.

---

## Part 1 — MongoDB plugin: see stored data in UI

1. **MongoDB** icon in Cursor left sidebar (leaf).
2. Connection (if not already connected):

```text
mongodb://127.0.0.1:27017
```

3. Expand tree:

```text
localhost:27017
  └── verifichain
        ├── auditlogs
        ├── certificates
        ├── institutions
        └── users
```

4. Click **`certificates`** → open a document → show:
   - `certificateId` (e.g. `VC-DEMO-VALID-001`)
   - `recipientName`, `title`
   - `integrityHash`
   - `status`

5. Click **`users`** → show `email`, `role`, `passwordHash` (not plain password).

6. **Optional — Playground** (button “Create playground”):

```javascript
use('verifichain')
db.certificates.find({}).limit(3).pretty()
db.auditlogs.find({}).sort({ createdAt: -1 }).limit(5).pretty()
```

7. **Refresh** the collection after you login or verify in the browser — `auditlogs` grows.

**If `verifichain` folder is missing:** `MONGODB_URI` not set or API not restarted → fix Step 0.

---

## Part 2 — Postman plugin / app: see API working

### A. Import collection (once)

In **Postman Desktop** (or Postman sidebar in Cursor after sign-in):

1. **Import**
2. Choose files from your repo:

- `docs/postman/VerifiChain.postman_collection.json`
- `docs/postman/VerifiChain.local.postman_environment.json`

3. Top-right environment: **VerifiChain Local**

### B. Run requests (viva order)

| # | Request in collection | Method | You should see |
|---|------------------------|--------|----------------|
| 1 | **GET Health** | GET | `"status":"ok"` and `database.collections` counts **match** MongoDB plugin document counts |
| 2 | **GET Verify certificate** | GET | `"outcome":"VALID"` for `VC-DEMO-VALID-001` |
| 3 | **POST Login Admin** | POST | `"success":true`, `token`, `role":"admin"` |
| 4 | **GET Dashboard stats** | GET | institution/user/certificate numbers |
| 5 | **GET List institutions** | GET | JSON array — same rows as `institutions` in MongoDB |
| 6 | **GET All certificates** | GET | Same data as `certificates` collection |
| 7 | **GET Audit logs** | GET | Same as `auditlogs` collection |

**Admin login body** (already in collection):

```json
{ "email": "admin@verifichain.demo", "password": "ChangeMe!123" }
```

**Base URL:** `http://localhost:43124`

### C. Prove API = MongoDB (say this in viva)

1. Postman **GET All certificates** → note one `certificateId`.
2. MongoDB plugin → `certificates` → find same `certificateId`.
3. Browser → `http://localhost:43123/verify/<that-id>`.

Same record, three views: **REST JSON**, **document DB**, **web UI**.

---

## Part 3 — Website UI (stored info for users)

| Screen | URL | MongoDB collection |
|--------|-----|-------------------|
| Verify | `/verify/VC-DEMO-VALID-001` | `certificates` + `institutions` |
| Admin certificates | Login admin → Certificates | `certificates` |
| Admin audit | Audit log | `auditlogs` |
| Student certs | Login `student@example.com` | `certificates` by email |
| Demo lab | `/demo` | live API calls |

Password for demo users: `ChangeMe!123`

---

## One-screen checklist

- [ ] `npm run dev` running  
- [ ] `curl http://localhost:43124/api/health` shows `database.collections`  
- [ ] MongoDB plugin: `verifichain` → 4 collections with data  
- [ ] Postman: Health 200 → Login Admin 200 → GET certificates 200  
- [ ] Browser: verify page shows VALID  

---

## Links

- Postman download: https://www.postman.com/downloads/  
- MongoDB VS Code: https://www.mongodb.com/products/tools/vs-code  
- Full Postman script: `docs/POSTMAN_DEMO.md`  
- Full plugins doc: `docs/PLUGINS_SETUP.md`