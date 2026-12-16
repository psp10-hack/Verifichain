#!/usr/bin/env bash
# Requires: GH_TOKEN env var OR `gh auth login` completed on this machine.
set -euo pipefail
cd "$(dirname "$0")/.."

GH="${GH_BIN:-/exec-daemon/gh}"
REPO_NAME="${GITHUB_REPO_NAME:-verifichain}"
VISIBILITY="${GITHUB_VISIBILITY:-private}"

if ! "$GH" auth status >/dev/null 2>&1; then
  if [ -z "${GH_TOKEN:-}" ]; then
    echo "GitHub CLI is not authenticated and GH_TOKEN is empty."
    echo "Add a Personal Access Token (repo scope) as GH_TOKEN in Cursor Cloud Agent environment variables, then re-run:"
    echo "  bash scripts/push-to-github.sh"
    exit 1
  fi
  export GH_TOKEN
fi

git fetch origin main
git checkout main
git pull origin main

OWNER="$("$GH" api user -q .login)"
echo "GitHub user: $OWNER"
echo "Repository: $OWNER/$REPO_NAME ($VISIBILITY)"

if "$GH" repo view "$OWNER/$REPO_NAME" >/dev/null 2>&1; then
  echo "Repo exists — pushing main"
else
  echo "Creating repo $REPO_NAME..."
  "$GH" repo create "$REPO_NAME" --"$VISIBILITY" --description "VerifiChain — digital certificate issuance and verification (FSD project)"
fi

if git remote get-url github >/dev/null 2>&1; then
  git remote set-url github "https://github.com/$OWNER/$REPO_NAME.git"
else
  git remote add github "https://github.com/$OWNER/$REPO_NAME.git"
fi

git push -u github main
echo "Done: https://github.com/$OWNER/$REPO_NAME"