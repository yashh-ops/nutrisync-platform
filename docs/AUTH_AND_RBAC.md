# Authentication and RBAC

## Sessions
- Login sets a signed JWT in an **HttpOnly** cookie (`Secure` in production). JavaScript cannot read it, and nothing is kept in localStorage.
- Customer session: cookie `ns_session`, 7 days. Admin session: cookie `ns_admin_session`, 8 hours. Different secrets.
- No refresh tokens (kept simple). When the session expires the API returns `SESSION_EXPIRED` and the app sends the user to sign in.
- **Revocation:** each account has a `tokenVersion` stored in the JWT. Changing the password, "sign out everywhere" or deactivating an admin increments it, so old tokens stop working immediately.
- Logout clears the cookie.

## CSRF
Cookies are sent automatically by browsers, so every non-GET request must also send `X-CSRF-Token`.
The token is created at login, stored inside the signed JWT, and returned in the JSON body (and by `GET /auth/me`).
The React app keeps it **in memory** and calls `/auth/me` on page load to get it back. A malicious site can trigger a
request with the cookie but cannot read the token. CORS also rejects unknown origins.

## Cross-site deployment note
Best: host the apps and API under one parent domain (`app.example.com`, `admin.example.com`, `api.example.com`) and use `COOKIE_SAMESITE=lax`.
Different registrable domains need `COOKIE_SAMESITE=none` (HTTPS only) and may break in browsers that block third-party cookies.

## Passwords
bcrypt (cost 12). Users: 8-72 chars with a letter and a number. Admins: 12-72 chars. Unknown-email logins still run a dummy hash so timing does not reveal accounts.
Registration returns `EMAIL_TAKEN` (needed for usability); login does not reveal which part was wrong.

## Roles and permissions
Permission ids are in `backend/config/permissions.js`. Roles: `super_admin`, `nutrition_admin`, `workout_admin`.

**Effective permissions = (role defaults + individually granted) - individually revoked.** Revoked beats granted.
Super Admin always has everything; overrides are ignored for it. Permissions are recomputed from the database on every request,
so a change applies on the next request, not the next login. Frontend menus/buttons will only hide things; the backend always enforces.

## Anti-escalation rules (enforced in `adminManagementController.js`)
1. Nobody can change their own role, permissions or active status.
2. Only a Super Admin can modify or create a Super Admin.
3. A non-Super-Admin can only give permissions they hold themselves (compared before vs after the change).
4. At least one active Super Admin must remain (known gap: two Super Admins demoting each other at the exact same moment could race).

Creating an admin needs both `admins.create` and `admins.assign_roles`. Admins are deactivated, never deleted, to keep audit history meaningful.

## Super Admin provisioning
Only via `npm run admin:create-super` (see README). There is no public endpoint.

## Audit log
Written for admin login, password change, create, update, access change, deactivate/reactivate and bootstrap. Never stores passwords or tokens.
Mongoose blocks updates/deletes on this collection, but that is app-level only. In production also use a database user that has no update/delete rights on `auditlogs`.

## Content permissions
`content.view` (list/read, held by Nutrition and Workout admins by default), `content.update` (create, edit, delete drafts; Super Admin only by default),
`content.publish` (publish, unpublish, delete live content). Grant them individually on the admin detail screen.
