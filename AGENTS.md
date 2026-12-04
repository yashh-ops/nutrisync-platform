# Instructions for coding agents

- Keep the agreed architecture: `backend/` (Express MVC), `frontend/` and `admin/` (separate React + Vite apps), `docs/`.
- JavaScript and JSX only. No TypeScript. ES modules (`import`/`export`) everywhere.
- Follow the supplied UI template. Anything not in the template is "extrapolated" and must be listed in `docs/UI_NOTES.md`.
- Keep controllers and components small and readable; this is a learning project.
- Never bypass backend authorization. Every protected endpoint checks auth and permissions on the server.
- Never trust role/permission values sent by the browser. Validation schemas use `.strict()` to block mass assignment.
- Never commit secrets or `.env` files. Nothing secret in `VITE_*` variables.
- No fake data presented as live data. No AI features (suggestions are rule-based).
- Update `docs/API_DOCUMENTATION.md` and `docs/DATABASE_SCHEMA.md` whenever endpoints or schemas change.
- Run `npm test` in `backend/` after backend changes. Do not claim tests pass unless you ran them.
- Do not add dependencies without a clear reason.
- Track unfinished work in `docs/IMPLEMENTATION_PLAN.md`.
