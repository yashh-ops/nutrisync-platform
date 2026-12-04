# Security and privacy notes

This describes what the code actually does today. It is **not** a claim that the project is production-ready:
no penetration test, dependency audit or deployed-configuration test has been done (see "Not done").

## Implemented
**HTTP and API**
- Helmet defaults on the API; `x-powered-by` removed. CORS allows only `FRONTEND_URL` and `ADMIN_URL`; other browser origins get 403.
- JSON bodies limited to 100 kB. One central error handler returns `{success:false, message, code}`; no stack traces outside local development.
- Rate limits (per IP, in memory): 300 requests / 15 min overall; login 10 failed / 15 min (customer and admin separately); register 10 / hour; data export 5 / hour; account deletion attempts 10 failed / 15 min. Exceeding returns 429 `RATE_LIMITED`.
- Every body, query and parameter is validated with Zod. Body schemas are `.strict()`, so unknown fields (for example `role`, `status`, `user`, `nutrition`) are rejected: no mass assignment. IDs are checked as ObjectIds. Search text is escaped before being used in a regular expression; user input never becomes a MongoDB operator (updates are built from validated keys).

**Authentication**
- Passwords: bcrypt (cost 12); never stored or returned in plain text. Login does the same work for unknown emails and returns one generic error (no account enumeration at login).
- Sessions are JWTs in **HttpOnly** cookies (`Secure` in production, configurable SameSite). Customer and admin sessions use different cookies and secrets. Nothing is kept in localStorage.
- CSRF: every non-GET request must send `X-CSRF-Token`, a value inside the signed session that other sites cannot read. Revocation: each account has a `tokenVersion`; password change, "sign out everywhere", suspension and admin deactivation bump it and old sessions stop working immediately.
- Admin accounts are a separate collection; the Super Admin is created only by a script. Permissions are recomputed from the database on every request. Anti-escalation rules (no self-edits, only Super Admin touches Super Admin, only grant what you hold, last Super Admin protected) are tested.

**Data isolation and privacy**
- Every customer query includes the signed-in user's id; other users' records return 404. This is covered by tests per feature.
- Administrators can see account details (name, email, status, join date) and **aggregate activity counts** only. They cannot see weights, body measurements, meal contents or any profile health data. Activity summaries need `analytics.view`; suspending needs `users.suspend`; deleting needs `users.delete`.
- Users can download all their own data and delete their account and everything linked to it (password required). Admin deletion needs the exact email typed. Audit entries store ids and reasons, not emails or health data.
- Data minimisation: profile fields are optional and removable; no tracking or analytics libraries.

**Audit log**: admin logins, password changes, admin/permission changes, content create/update/publish/delete, user suspend/reactivate/delete. Mongoose blocks updates and deletes on the collection (application level only).

**Platform settings**: only three explicit, non-secret settings exist (`config/platformSettings.js`); there is no way to store or show a secret through the admin panel. Changes need `settings.update`, are validated by type and range, and are audited with the old and new value. Settings are cached for 15 seconds per server.

## Not done / to do before any real deployment
- No email verification or password reset (there is no email service). No MFA.
- Rate limits use an in-memory store: with more than one server instance a shared store (for example Redis) is needed.
- The audit log is only protected in application code. Use a database user without update/delete rights on `auditlogs`.
- The React apps need security headers (CSP, `X-Frame-Options`, HSTS) from whatever hosts them; Helmet only covers the API.
- Cross-site cookies: host the three apps under one parent domain (SameSite=Lax) or use SameSite=None over HTTPS, and expect third-party-cookie blocking to break the latter in some browsers.
- Two Super Admins demoting each other at the same instant could leave none (a documented race).
- No file uploads exist, so there is no upload attack surface yet. External demonstration links are https only and shown as links, never embedded.
- `npm audit`, secret scanning, backups, logging/monitoring and a deployed-environment security review have not been done.
