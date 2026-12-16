# MongoDB account collections

Login credentials are **not** stored in one mixed `users` collection. Each role has its own collection in the `verifichain` database:

| Collection | Role | Typical fields |
|------------|------|----------------|
| `admin_accounts` | Platform admin | email, passwordHash, fullName, isActive |
| `issuer_accounts` | Institution issuer | email, passwordHash, fullName, institutionId, jobTitle, issuerApprovalStatus, isActive |
| `student_accounts` | Student / recipient login | email, passwordHash, fullName, isActive |

Other collections: `institutions`, `certificates`, `auditlogs`.

## Existing database with legacy `users`

If you still have an old `users` collection:

```bash
cd backend
npm run migrate-accounts
```

Then verify logins and optionally drop `users` in Compass.

Fresh demo data:

```bash
npm run reseed
```

`GET /api/health` (development) reports counts per collection, including `users_legacy` if the old collection remains.