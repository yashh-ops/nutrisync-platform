# NutriSync admin panel

Separate React + Vite app with its own login, routes and styling. It only talks to the backend API (`/api/admin/...`); it never connects to MongoDB.

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5174
```
The backend must allow this origin (`ADMIN_URL` in `backend/.env`) and a Super Admin must exist (`npm run admin:create-super` in `backend/`).

## Permissions in the UI
`AuthContext` exposes `can('module.action')`, based on `effectivePermissions` calculated by the backend. Menus, routes and buttons use it to hide what you cannot use.
That is cosmetic only: every API route re-checks permissions, so changes made by a Super Admin apply on the next request.
Add a page, then add it to `src/constants/navigation.js` with the permission it needs.
