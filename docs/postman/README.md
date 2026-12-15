# Postman — import & see JSON responses

## Import

1. **VerifiChain.postman_collection.json** — all API requests  
2. **VerifiChain.local.postman_environment.json** — local URLs  

Postman → **Import** → both files → pick environment **VerifiChain Local** (top-right).

## Fix “Port should be … `43124}`” error

Your `baseUrl` has an **extra `}`**.

1. Environment (**VerifiChain Local**) → edit **baseUrl**  
2. Value must be exactly: `http://localhost:43124`  
   - No trailing `}`  
   - No quotes in the value field  
3. Request URL should look like: `{{baseUrl}}/api/health`  
   - Not `{{baseUrl}}/api/...` with a broken variable inside the port

Start API first: from project root, `npm run dev` (API on **43124**).

## How to see JSON output

| What you want | Where to look |
|---------------|----------------|
| **Latest response body** | Main pane → **Body** → **JSON** (pretty) |
| **Status / headers** | **Body** tab header, or **Headers** (e.g. `200 OK`) |
| **All requests log** | **View → Show Postman Console** (or footer **Console**) |
| **Login token in console** | After **POST Login Admin** / student login, open Console; test scripts also run `console.log(pm.response.json())` if you add them |

Typical flow:

1. **GET Health** — no auth → JSON `{ "success": true, "data": { ... } }`  
2. **POST Login Admin** → copy `data.token` or let the collection test script set `{{token}}`  
3. **GET Student dashboard** — only after **POST Login** as a **student** (not admin) with Bearer `{{token}}`

## Student APIs in Postman

1. Run **POST Register student** (folder **2 — Auth**) or use seed `student@demo.test`  
2. Run **POST Login** with that email / `ChangeMe!123`  
3. Folder **5 — Student** → **GET Student dashboard** or **GET My certificates?q=VC-DEMO**

Search query: `GET {{baseUrl}}/api/student/certificates?q=VALID`

## Issuer / logo / issue

- Login as `issuer@nitdemo.edu` / `ChangeMe!123` (after seed)  
- **GET** `/api/issuer/certificate-options`  
- **POST** `/api/issuer/institution/logo` — form-data key `logo`, file type image  
- **POST** `/api/issuer/certificates` — JSON body with `eventCourse`, `fontStyle`, etc.

More: `../MONGODB_POSTMAN_QUICKSTART.md`