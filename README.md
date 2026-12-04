# NutriSync

Nutrition, workout, hydration and progress tracking platform (MERN) with a separate, permission-based admin panel.
Recommendations are rule-based; there are no AI features. Calorie and macro targets are estimates, not medical advice.

**Status:** Phases 1-6 are written in code (docs, backend, customer app, admin app, RBAC, audit log, CMS). Phase 7 (install, build, test, browser check) is not done: nothing here has been installed or run. Fix-ups are expected on first run. See `docs/IMPLEMENTATION_PLAN.md` for the honest status table.

## Stack
Backend: Node 20+, Express 4, Mongoose 8, MongoDB Atlas, JWT in HttpOnly cookies, bcrypt, Helmet, CORS allowlist,
express-rate-limit, Zod. Tests: Vitest, Supertest, mongodb-memory-server.
Frontend/admin (next phase): React, Vite, Tailwind, React Router, Axios, Lucide, Recharts, React Hook Form, Zod, react-hot-toast.
Versions in `backend/package.json` are caret ranges chosen from memory; confirm with `npm outdated` after install.

## Run the backend
```bash
cd backend
cp .env.example .env        # fill in MONGODB_URI and two different 32+ char secrets
npm install
npm run dev                 # http://localhost:5000/api/health
```

## Run the apps
```bash
cd frontend && cp .env.example .env && npm install && npm run dev   # http://localhost:5173
cd admin    && cp .env.example .env && npm install && npm run dev   # http://localhost:5174
```
Start the backend first. Each app's README explains how it talks to the API.

### MongoDB Atlas
Create a free cluster, add a database user, add your IP under Network Access, copy the connection string
(include a database name such as `/nutrisync`) into `MONGODB_URI`.

### First Super Admin (no public signup exists)
```bash
SUPER_ADMIN_EMAIL=you@example.com SUPER_ADMIN_PASSWORD='a-long-password-1' npm run admin:create-super
```
On Windows PowerShell: `$env:SUPER_ADMIN_EMAIL="..."; $env:SUPER_ADMIN_PASSWORD="..."; npm run admin:create-super`.
It refuses to run if a Super Admin already exists.

### Seed data (example content, review before real use)
```bash
cd backend && npm run seed:check      # validates all seed data files, no database needed
cd backend && npm run seed            # adds everything below, published; safe to run again
cd backend && npm run seed -- --draft # same, but saved as drafts to review in the admin panel first
cd backend && npm run seed -- --only=foods,recipes   # run selected steps (foods, recipes, workouts, templates, content)
# or one at a time: seed:foods, seed:recipes, seed:workouts, seed:templates, seed:content
```

### Pictures (local files first, Cloudinary later)
Right now: put pictures by hand in `frontend/public/images/<folder>/<slug>.jpg` and commit them. `frontend/public/images/FILENAMES.csv` lists all 593 names, `npm run images:check` (in `frontend`) checks them, and `frontend/public/images/README.md` explains everything. A picture uploaded in the admin panel (Cloudinary, below) always wins over the local file, so new foods and banners can use Cloudinary while old ones keep their local files. The logo is a placeholder: replace `frontend/public/brand/logo-mark.svg`.

### Pictures (Cloudinary)
Foods, recipes, exercises, workout plans, meal plan templates and the two hero banners (landing page and dashboard) can each have a picture. Items without one simply show no picture.
1. Make a free account at cloudinary.com. Dashboard > API Keys: copy the cloud name, API key and API secret.
2. Put them in `backend/.env` as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, run `npm install` in `backend`, and restart it. The secret stays on the server.
3. **First load, in bulk:**
   ```bash
   cd backend
   npm run seed                      # items must exist first
   npm run seed:images:list          # creates backend/seed-images/<folder>/ and FILENAMES.csv (the exact file names)
   npm run seed:images:download      # optional: finds a stock photo for each item (free Pexels key, see the guide)
   npm run seed:images -- --dry-run  # preview, then run without --dry-run to upload to Cloudinary
   ```
   Or put your own pictures in the folders, named by slug (`foods/roti-whole-wheat-chapati.jpg`). Safe to run again; add `-- --only=foods` to go in batches.
4. **Afterwards, in the admin panel:** open any food, recipe, exercise, workout plan or template and use Upload / Replace / Remove in the Picture box. Hero banners are under Content > Hero banners.
5. If you host the apps behind a Content-Security-Policy, allow `img-src https://res.cloudinary.com`.
Full walkthrough: `docs/IMAGES_AND_SEEDING.md`.

### Tests
```bash
cd backend && npm test
```
The first run downloads a MongoDB binary for the in-memory test database (needs internet once).

## Docs
`docs/IMAGES_AND_SEEDING.md` (step-by-step seeding and picture upload), `docs/ARCHITECTURE.md`, `SYSTEM_DESIGN.md`, `USER_FLOW.md`, `ADMIN_FLOW.md`, `NUTRITION_RULES.md`, `FOOD_DATABASE.md`, `AUTH_AND_RBAC.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `IMPLEMENTATION_PLAN.md`, `UI_NOTES.md`.

## Troubleshooting
- `Missing required environment variables` on start: your `backend/.env` is missing or incomplete.
- `CORS_ORIGIN_DENIED`: the browser origin is not `FRONTEND_URL` or `ADMIN_URL` exactly (check the port, no trailing slash).
- Login works but you are signed out on refresh in production: see cookie notes in `docs/AUTH_AND_RBAC.md`.
- `bcrypt` fails to install: use Node 20 or 22 LTS; it ships prebuilt binaries for those.
