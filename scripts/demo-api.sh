#!/usr/bin/env bash
# VerifiChain — narrated API demo (run while API is on :43124)
set -e
API="${API_URL:-http://127.0.0.1:43124}"
COOKIE="$(mktemp)"

say() { echo ""; echo "=== $* ==="; }

say "1) Health — API is running"
curl -s "$API/api/health" | python3 -m json.tool 2>/dev/null || curl -s "$API/api/health"
echo ""

say "2) Public verify VALID (reads MongoDB certificates + institutions)"
curl -s "$API/api/verify/VC-DEMO-VALID-001" | python3 -m json.tool 2>/dev/null || true

say "3) Public verify REVOKED"
curl -s "$API/api/verify/VC-DEMO-REVOKED-001" | python3 -m json.tool 2>/dev/null || true

say "4) Login admin (bcrypt check + JWT cookie)"
curl -s -X POST "$API/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@verifichain.demo","password":"ChangeMe!123"}' \
  -c "$COOKIE" | python3 -m json.tool 2>/dev/null || true

say "5) Admin dashboard (RBAC — needs admin cookie)"
curl -s "$API/api/admin/dashboard" -b "$COOKIE" | python3 -m json.tool 2>/dev/null || true

say "6) Student blocked from admin (403)"
curl -s -X POST "$API/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"ChangeMe!123"}' \
  -c "${COOKIE}.student" | python3 -m json.tool 2>/dev/null || true
curl -s "$API/api/admin/dashboard" -b "${COOKIE}.student" | python3 -m json.tool 2>/dev/null || true

say "Done — compare auditlogs in Compass after verify/login"
rm -f "$COOKIE" "${COOKIE}.student"