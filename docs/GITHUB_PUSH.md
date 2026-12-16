# Push VerifiChain to GitHub

All project work is pushed to **Cursor Origin** (your cloud git):

`https://origin.cursor.com/git/pramukh-s-prasad/tmp-1cf443eb1b9904ab.git`  
Branch: **`main`**

On your Mac, always sync first:

```bash
cd ~/Documents/verifichain
git pull origin main
```

GitHub (`github.com`) is a **second remote** you add once, then push.

---

## Option 1 — Cursor “Create repo” (easiest)

If this project was started from **New Project** in Cursor:

1. Open the agent / project in Cursor.
2. Click **Create repo** (pill) if it is still shown, or use the project settings to connect GitHub.
3. Choose your GitHub account and repository name (e.g. `verifichain`).
4. Cursor links Origin and GitHub; future pushes from the agent go to both.

---

## Option 2 — GitHub website + `git push`

1. On [github.com](https://github.com), click **New repository**.
2. Name it `verifichain` (or any name). **Do not** add a README if your local folder already has code.
3. On your Mac:

```bash
cd ~/Documents/verifichain
git pull origin main

# Replace YOUR_GITHUB_USERNAME with your GitHub login
git remote add github https://github.com/YOUR_GITHUB_USERNAME/verifichain.git

# First push
git push -u github main
```

If `github` remote already exists:

```bash
git push -u github main
```

Push **all branches** (optional):

```bash
git push github --all
git push github --tags
```

---

## Option 3 — GitHub CLI (Mac)

```bash
brew install gh          # if needed
gh auth login

cd ~/Documents/verifichain
git pull origin main
bash scripts/push-to-github.sh
```

Or:

```bash
gh repo create verifichain --private --source=. --remote=github --push
```

---

## Option 4 — Cloud agent pushes for you (`GH_TOKEN`)

On this VM, `gh` is **not** logged in until you provide a token.

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**.
2. Generate a token with scope **`repo`** (full control of private repositories).
3. In **Cursor** → your **Cloud Agent / Environment** settings → **Environment variables**, add:
   - Name: `GH_TOKEN`
   - Value: your token (do **not** paste the token in chat).
4. Start a **new agent message**: *“GH_TOKEN is set — push to GitHub.”*

The agent runs:

```bash
bash scripts/push-to-github.sh
```

That creates `verifichain` (private by default) under your GitHub user and pushes `main`.

---

## Verify

```bash
git remote -v
```

You should see at least:

- `origin` → `origin.cursor.com/.../tmp-1cf443eb1b9904ab.git`
- `github` → `github.com/.../verifichain.git`

Open the repo on GitHub and confirm folders `backend/`, `frontend/`, `docs/`, and `docs/VerifiChain_Project_Context.docx` are present.

---

## What is included in the repo

- Full MERN VerifiChain application (API + React UI)
- Documentation (`docs/`), Postman collection, Word report context (`.docx`)
- Seed/migration scripts, tests, README, environment examples

No `.env` secrets are committed (use `backend/.env.example`).