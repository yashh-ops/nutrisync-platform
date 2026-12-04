# Architecture

Three independent apps share one REST API.

```
frontend (React, :5173) ──┐
                          ├──> backend (Express, :5000) ──> MongoDB Atlas
admin (React, :5174) ─────┘
```
Neither React app touches the database. All data, validation and authorization live in the backend.

## Backend layers
`routes/` define URLs -> `middleware/` (auth, permissions, validation) -> `controllers/` (request/response)
-> `services/` (reusable logic) -> `models/` (Mongoose). Errors from any layer go to `middleware/errorHandler.js`.

## Response format
Success: `{ "success": true, "message": "...", "data": { ... } }` (lists add `pagination`).
Error: `{ "success": false, "message": "...", "code": "NOT_FOUND", "details"?: [...] }`.
Status codes used: 400, 401, 403, 404, 409, 413, 422, 429, 500.

## Key decisions
- Separate `Admin` collection; customers can never become admins.
- Separate cookies and JWT secrets for customer and admin sessions.
- `createApp()` factory so tests can build apps with custom rate limits.
- Zod for validation on both backend and frontend (one mental model).
