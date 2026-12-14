# Quickstart (if terminal commands fail)

## Step 0: Do you have Node.js?

In **any** terminal, run:

```bash
node -v
npm -v
```

- If you see `command not found` → install **Node.js 20+** from https://nodejs.org/ then try again.
- You need **both** `node` and `npm` working before anything below will run.

## Step 1: Open the project folder

You must be inside the folder that contains `backend/`, `frontend/`, and `README.md`.

```bash
cd path/to/your/verifichain-repo
```

If you only have the agent cloud project, sync or clone your repo first so this folder exists on your machine.

## Step 2: One-time setup

```bash
npm install
npm run setup
```

This installs dependencies for the root helper, backend, and frontend.

## Step 3: Start everything (one command)

```bash
npm run dev
```

Leave this terminal **open**. You should see:

- API: `http://127.0.0.1:43124`
- Web: `http://localhost:43123` (use `localhost`, not only `127.0.0.1`, on macOS)

Open the web URL in your browser.

## Step 4: Quick test

```bash
npm test
```

Expect **11 tests passed**.

## Common errors

| Error | Fix |
|--------|-----|
| `ENOENT` / no `package.json` | `cd` into the repo root (see Step 1). |
| `EADDRINUSE` port in use | Stop other apps on 43123/43124 or change `PORT` in `backend/.env` and `frontend/vite.config.js`. |
| `Cannot find module` | Run `npm run setup` again. |
| Blank page | Ensure **both** API and web started (`npm run dev` shows two processes). |
| Login fails / empty data | From repo root: `npm run seed -- --force`, restart `npm run dev`. |

## Demo login

Password for all demo users: `ChangeMe!123`

- Admin: `admin@verifichain.demo`
- Issuer: `issuer@nitdemo.edu`
- Student: `student@example.com`