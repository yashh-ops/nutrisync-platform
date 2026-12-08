# NutriSync frontend (customer app)

React + Vite + Tailwind. Talks only to the backend REST API; it never connects to MongoDB.

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
npm run build            # production build into dist/
```
The backend must allow this origin (`FRONTEND_URL` in `backend/.env`).

## How it talks to the API
- `src/services/api.js`: one Axios instance (sends the HttpOnly cookie, adds the CSRF header on writes, turns errors into `ApiError`).
- `src/context/AuthContext.jsx`: on load calls `/auth/me` to restore the session; handles expiry and server-down states.
- Design tokens live in `tailwind.config.js`; reusable pieces are in `src/components/ui`.
- Add a page, then add its link to `src/constants/navigation.js` so the menu never links to something unbuilt.
