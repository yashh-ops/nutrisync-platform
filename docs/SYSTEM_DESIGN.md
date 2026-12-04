# System design

## Goals
One platform for food, water, workouts and goals, with a separate permission-based admin panel. Rule-based, no AI. Targets are estimates, not medical advice.

## Components
- `frontend/` customer app (React + Vite + Tailwind), `admin/` admin app (separate build, separate origin), `backend/` Express REST API, MongoDB (Atlas).
- Apps only talk to the API. The API validates every input (Zod, `.strict()`), checks auth and permissions on every protected route, and writes an append-only audit entry for admin actions.

## Data flow (example: logging a meal)
Browser form (client validation for speed) -> `POST /api/meals` with cookie + `X-CSRF-Token` -> `requireUser` -> Zod validation -> service computes nutrition from the food and serving
-> MealLog stores a **snapshot** of the numbers (later food edits do not rewrite history) -> response -> UI refreshes daily totals computed against the target that applied that day.

## Key design decisions
- **Snapshots and dated targets** keep history stable (meal entries, nutrition targets, hydration targets).
- **Derived, not stored:** goal progress, streaks, totals and charts are computed on read from real records. No fake or placeholder data.
- **Publishing:** foods, recipes, exercises, plans and content items are drafts until someone with the publish permission publishes them.
- **Settings:** only settings that change behaviour exist (registration, default water target, public browsing), cached 15 s per server.
- **Content (CMS):** one `ContentItem` collection; text only; links restricted to site paths or https; schedules for banners and announcements; public endpoint cached 30 s.
  SEO text is applied in the browser after load (`document.title`, meta description). Crawlers that do not run JavaScript will not see it; server-side rendering or prerendering would be needed for that (not built).
- **Privacy:** admins never see meal contents, weights or measurements; users can export and delete their data.

## Scaling notes
Rate-limit counters are in memory (use a shared store such as Redis with several instances). Settings/content caches are per instance and may lag by up to their TTL on other instances.
